// Consumo de Claude Code por comando de odd y por rama de spec o fix: tokens por modelo, quién (sesión
// principal o cada agente), minutos activos y, si hay precios, costo estimado. Lee los historiales de
// Claude Code de este equipo (~/.claude/projects/<proyecto>) y no manda nada a ningún lado.
//
// Lo usan los hooks del plugin (scripts/consumo-hook.ts) y también se corre a mano:
//
//   node <plugin>/scripts/consumo.ts --rama spec/006-sincronizacion
//   node <plugin>/scripts/consumo.ts --desde 2026-11-27T15:00:00Z --hasta 2026-11-27T18:00:00Z
//   node <plugin>/scripts/consumo.ts --cerrar          cierra el bloque abierto de la sesión más reciente
//   node <plugin>/scripts/consumo.ts --guardar explorar --sesion <id> --desde <ISO> --hasta <ISO>
//                                                       guarda en docs/consumo.md un comando de antes de los hooks
//
// Opciones: `--carpeta <dir>` (por defecto la carpeta de historiales del directorio actual) y `--sesion <id>`.
// Requiere Node 22.18 o más nuevo (corre TypeScript sin compilar).
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Uso = { entrada: number; escrituraCache: number; lecturaCache: number; salida: number };
export type Mensaje = { id: string; modelo: string; fecha: string; rama: string | null; uso: Uso };
export type Fuente = { quien: string; mensajes: Mensaje[] };
export type Ventana = { desde: string; hasta: string };
/** Precio en USD por millón de tokens, por modelo (o por prefijo del modelo). */
export type Precio = { entrada: number; escrituraCache: number; lecturaCache: number; salida: number };
export type Precios = Record<string, Precio> & { _fecha?: string; _fuente?: string };

const LLAVES = ['entrada', 'escrituraCache', 'lecturaCache', 'salida'] as const;
const cero = (): Uso => ({ entrada: 0, escrituraCache: 0, lecturaCache: 0, salida: 0 });

/** Las respuestas del modelo de un historial JSONL. Cada respuesta se repite por bloque: cuenta una vez por id. */
export function leerMensajes(texto: string): Mensaje[] {
  const porId = new Map<string, Mensaje>();
  for (const linea of texto.split('\n')) {
    if (!linea.trim()) continue;
    let o: Record<string, any>;
    try {
      o = JSON.parse(linea);
    } catch {
      continue;
    }
    const m = o.message;
    if (o.type !== 'assistant' || !m?.id || !m.usage || !m.model || m.model === '<synthetic>') continue;
    if (porId.has(m.id)) continue;
    porId.set(m.id, {
      id: m.id,
      modelo: m.model,
      fecha: o.timestamp,
      rama: o.gitBranch ?? null,
      uso: {
        entrada: m.usage.input_tokens ?? 0,
        escrituraCache: m.usage.cache_creation_input_tokens ?? 0,
        lecturaCache: m.usage.cache_read_input_tokens ?? 0,
        salida: m.usage.output_tokens ?? 0,
      },
    });
  }
  return [...porId.values()];
}

/** La última rama de git que aparece en un historial, o `null`. */
export function ultimaRama(texto: string): string | null {
  const lineas = texto.trimEnd().split('\n');
  for (let i = lineas.length - 1; i >= 0; i--) {
    const r = /"gitBranch":"([^"]+)"/.exec(lineas[i]!);
    if (r) return r[1]!;
  }
  return null;
}

/** Desde la primera hasta la última respuesta con esa rama, o `null` si no hay ninguna. */
export function ventanaDeRama(mensajes: readonly Mensaje[], rama: string): Ventana | null {
  const fechas = mensajes
    .filter((m) => m.rama === rama)
    .map((m) => m.fecha)
    .sort();
  return fechas.length ? { desde: fechas[0]!, hasta: fechas.at(-1)! } : null;
}

export const enVentana = (m: Mensaje, v: Ventana) => m.fecha >= v.desde && m.fecha <= v.hasta;

/** Minutos con trabajo: suma los tramos entre respuestas seguidas, sin las pausas de más de `pausa` minutos. */
export function minutosActivos(mensajes: readonly Mensaje[], pausa = 15): number {
  const t = mensajes.map((m) => Date.parse(m.fecha)).sort((a, b) => a - b);
  let ms = 0;
  for (let i = 1; i < t.length; i++) {
    const d = t[i]! - t[i - 1]!;
    if (d <= pausa * 60_000) ms += d;
  }
  return Math.round(ms / 60_000);
}

/** El precio de un modelo: coincidencia exacta o el prefijo más largo (`claude-opus-5` cubre `claude-opus-5-5`). */
export function precioDe(modelo: string, precios: Precios | null): Precio | null {
  if (!precios) return null;
  if (precios[modelo]) return precios[modelo]!;
  const llave = Object.keys(precios)
    .filter((k) => modelo.startsWith(k))
    .sort((a, b) => b.length - a.length)[0];
  return llave ? precios[llave]! : null;
}

export const costo = (uso: Uso, p: Precio | null): number | null =>
  p ? LLAVES.reduce((s, k) => s + (uso[k] * p[k]) / 1_000_000, 0) : null;

export type Fila = {
  quien: string;
  modelo: string;
  respuestas: number;
  uso: Uso;
  minutos: number;
  costo: number | null;
};

/** Una fila por fuente y modelo, y el total por modelo. */
export function resumir(
  fuentes: readonly Fuente[],
  precios: Precios | null = null,
): { filas: Fila[]; totales: Fila[] } {
  const filas: Fila[] = [];
  const totales = new Map<string, Fila>();
  for (const f of fuentes) {
    const porModelo = new Map<string, Mensaje[]>();
    for (const m of f.mensajes) porModelo.set(m.modelo, [...(porModelo.get(m.modelo) ?? []), m]);
    for (const [modelo, ms] of porModelo) {
      const uso = cero();
      for (const m of ms) for (const k of LLAVES) uso[k] += m.uso[k];
      const p = precioDe(modelo, precios);
      filas.push({
        quien: f.quien,
        modelo,
        respuestas: ms.length,
        uso,
        minutos: minutosActivos(ms),
        costo: costo(uso, p),
      });
      const t = totales.get(modelo) ?? {
        quien: 'Total',
        modelo,
        respuestas: 0,
        uso: cero(),
        minutos: 0,
        costo: p ? 0 : null,
      };
      t.respuestas += ms.length;
      for (const k of LLAVES) t.uso[k] += uso[k];
      t.costo = costo(t.uso, p);
      totales.set(modelo, t);
    }
  }
  return { filas, totales: [...totales.values()] };
}

const n = (x: number) => x.toLocaleString('es-MX');
const usd = (x: number | null) => (x === null ? '—' : `$${x.toFixed(2)}`);

/** Tabla en Markdown. La columna de costo solo aparece si hay precios. */
export function tabla(
  { filas, totales }: { filas: Fila[]; totales: Fila[] },
  conCosto = false,
  fecha?: string,
): string {
  const linea = (f: Fila, conMinutos: boolean) =>
    `| ${f.quien} | ${f.modelo} | ${n(f.respuestas)} | ${n(f.uso.entrada + f.uso.escrituraCache)} | ${n(f.uso.lecturaCache)} | ${n(f.uso.salida)} | ${conMinutos ? n(f.minutos) : ''} |${conCosto ? ` ${usd(f.costo)} |` : ''}`;
  const lineas = [
    `| Quién | Modelo | Respuestas | Entrada (sin caché + escritura) | Lectura de caché | Salida | Minutos activos |${conCosto ? ' Costo estimado (USD) |' : ''}`,
    `| ----- | ------ | ---------- | ------------------------------- | ---------------- | ------ | --------------- |${conCosto ? ' -------------------- |' : ''}`,
    ...filas.map((f) => linea(f, true)),
    ...totales.map((f) => linea({ ...f, quien: '**Total**' }, false)),
  ];
  if (conCosto) {
    const total = totales.reduce<number | null>((s, t) => (s === null || t.costo === null ? null : s + t.costo), 0);
    const de = fecha ? ` del ${fecha}` : '';
    lineas.push('', `**Costo estimado total:** ${usd(total)} (precios${de} de \`.claude/odd-precios.json\`).`);
  }
  return lineas.join('\n');
}

/** `E:\mia-catt-pos` → `~/.claude/projects/E--mia-catt-pos`, como la nombra Claude Code. */
export const carpetaDelProyecto = (cwd: string) =>
  join(homedir(), '.claude', 'projects', cwd.replace(/[^A-Za-z0-9]/g, '-'));

export function leerPrecios(cwd: string): Precios | null {
  const p = join(cwd, '.claude', 'odd-precios.json');
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf8')) as Precios;
  } catch {
    return null;
  }
}

/** Los agentes (subagents/) de una sesión, con su tipo y descripción si están. */
function agentesDe(carpeta: string, sesion: string): Fuente[] {
  const sub = join(carpeta, sesion, 'subagents');
  if (!existsSync(sub)) return [];
  return readdirSync(sub)
    .filter((x) => x.endsWith('.jsonl'))
    .map((a) => {
      const meta = join(sub, a.replace(/\.jsonl$/, '.meta.json'));
      let m: Record<string, any> = {};
      try {
        if (existsSync(meta)) m = JSON.parse(readFileSync(meta, 'utf8'));
      } catch {}
      return {
        quien: `${m.agentType ?? 'agente'}${m.description ? `: ${m.description}` : ''}`,
        mensajes: leerMensajes(readFileSync(join(sub, a), 'utf8')),
      };
    });
}

/**
 * Las fuentes de una rama o de un rango. Con `sesion`, solo esa sesión. Con `modificadosDesde`, solo lee los
 * historiales tocados desde esa fecha (para que el hook no relea todo el proyecto en cada respuesta).
 */
export function fuentesDe(
  carpeta: string,
  filtro: { rama?: string; ventana?: Ventana; sesion?: string; modificadosDesde?: number },
): Fuente[] {
  const sesiones = readdirSync(carpeta)
    .filter((a) => a.endsWith('.jsonl'))
    .filter((a) => !filtro.modificadosDesde || statSync(join(carpeta, a)).mtimeMs >= filtro.modificadosDesde)
    .map((a) => basename(a, '.jsonl'))
    .filter((id) => !filtro.sesion || id === filtro.sesion);
  const principal: Mensaje[] = [];
  const agentes: Fuente[] = [];
  for (const id of sesiones) {
    principal.push(...leerMensajes(readFileSync(join(carpeta, `${id}.jsonl`), 'utf8')));
    agentes.push(...agentesDe(carpeta, id));
  }
  const ventana = filtro.ventana ?? (filtro.rama ? ventanaDeRama(principal, filtro.rama) : null);
  if (!ventana) return [];
  const fuentes: Fuente[] = [];
  const propios = principal.filter((m) => enVentana(m, ventana) && (!filtro.rama || m.rama === filtro.rama));
  if (propios.length) fuentes.push({ quien: 'Sesión principal', mensajes: propios });
  for (const a of agentes) {
    const ms = a.mensajes.filter((m) => enVentana(m, ventana));
    if (ms.length) fuentes.push({ quien: a.quien, mensajes: ms });
  }
  return fuentes;
}

// ---------------------------------------------------------------------------------------------------------
// Bloques: el consumo de un comando de odd (init, explorar, spec mapa, publicar…) desde que empieza hasta que
// empieza otro, se cierra con --cerrar o termina la sesión. Se guarda en docs/consumo.md.

/** `porFin`: lo cerró el fin de la sesión; si la sesión se reanuda, el bloque se reabre. */
export type Bloque = {
  id: string;
  comando: string;
  sesion: string;
  desde: string;
  hasta: string | null;
  porFin?: boolean;
};
export type Estado = { bloques: Bloque[]; ramas: Record<string, string> };

const archivoEstado = (carpeta: string) => join(carpeta, 'odd-consumo.json');

export function leerEstado(carpeta: string): Estado {
  try {
    const e = JSON.parse(readFileSync(archivoEstado(carpeta), 'utf8'));
    return { bloques: e.bloques ?? [], ramas: e.ramas ?? {} };
  } catch {
    return { bloques: [], ramas: {} };
  }
}

export const guardarEstado = (carpeta: string, e: Estado) =>
  writeFileSync(archivoEstado(carpeta), JSON.stringify(e, null, 2));

export const bloqueAbierto = (e: Estado, sesion: string) => e.bloques.find((b) => b.sesion === sesion && !b.hasta);

/** Reemplaza (o agrega al final) el texto entre `<!-- odd-consumo:ID -->` y `<!-- /odd-consumo:ID -->`. */
export function reemplazarSeccion(doc: string, id: string, contenido: string, encabezado: string): string {
  const ini = `<!-- odd-consumo:${id} -->`;
  const fin = `<!-- /odd-consumo:${id} -->`;
  const bloque = `${ini}\n${contenido}\n${fin}`;
  const a = doc.indexOf(ini);
  const b = doc.indexOf(fin);
  if (a >= 0 && b > a) return doc.slice(0, a) + bloque + doc.slice(b + fin.length);
  // Si la plantilla ya trae el encabezado (### Consumo), la tabla va justo debajo, después de su comentario.
  const titulo = encabezado.trim();
  const lineas = doc.split('\n');
  const h = titulo.startsWith('#') ? lineas.findIndex((l) => l.trim() === titulo) : -1;
  if (h >= 0) {
    let i = h + 1;
    while (i < lineas.length && lineas[i]!.trim() === '') i++;
    if (lineas[i]?.trim().startsWith('<!--')) {
      while (i < lineas.length && !lineas[i]!.includes('-->')) i++;
      i++;
    }
    const antes = lineas.slice(0, i).join('\n').trimEnd();
    const despues = lineas.slice(i).join('\n').replace(/^\n+/, '');
    return `${antes}\n\n${bloque}\n${despues ? `\n${despues}` : ''}`;
  }
  return `${doc.trimEnd()}\n\n${encabezado}${bloque}\n`;
}

const CABECERA_LIBRO = `# Consumo

Lo que costó en Claude Code cada comando de odd que no es un spec o un fix (init, explorar, mapa de specs, diseño, publicación…). Lo escriben solos los hooks del plugin al terminar cada respuesta; no se edita a mano. El trabajo en la rama de un spec o de un fix va en la sección **Consumo** de su documento.

Solo cuenta las sesiones de la computadora donde se trabajó. El costo aparece si existe \`.claude/odd-precios.json\`.
`;

/** Escribe o actualiza la tabla de un bloque en docs/consumo.md. */
export function escribirBloque(cwd: string, carpeta: string, b: Bloque, ahora: string): boolean {
  const ventana = { desde: b.desde, hasta: b.hasta ?? ahora };
  const fuentes = fuentesDe(carpeta, { ventana, sesion: b.sesion });
  if (!fuentes.length) return false;
  const precios = leerPrecios(cwd);
  const doc = join(cwd, 'docs', 'consumo.md');
  mkdirSync(dirname(doc), { recursive: true });
  const actual = existsSync(doc) ? readFileSync(doc, 'utf8') : CABECERA_LIBRO;
  const estado = b.hasta ? `de ${b.desde} a ${b.hasta} (UTC)` : `desde ${b.desde} (UTC), en curso`;
  const contenido = `Sesión \`${b.sesion.slice(0, 8)}\`, ${estado}.\n\n${tabla(resumir(fuentes, precios), !!precios, precios?._fecha)}`;
  writeFileSync(doc, reemplazarSeccion(actual, b.id, contenido, `## ${b.comando} — ${b.desde.slice(0, 10)}\n\n`));
  return true;
}

/** El documento de un spec o fix a partir de su rama (`spec/005-ajustes` → `docs/specs/005-ajustes.md`). */
export function documentoDeRama(cwd: string, rama: string): string | null {
  const r = /^(spec|fix)\/(.+)$/.exec(rama);
  if (!r) return null;
  const p = join(cwd, 'docs', r[1] === 'spec' ? 'specs' : 'fixes', `${r[2]}.md`);
  return existsSync(p) ? p : null;
}

/** Escribe la tabla de la rama en la sección Consumo del spec o fix. */
export function escribirRama(cwd: string, carpeta: string, rama: string, e: Estado): boolean {
  const doc = documentoDeRama(cwd, rama);
  if (!doc) return false;
  const conocido = e.ramas[rama];
  const fuentes = fuentesDe(carpeta, {
    rama,
    modificadosDesde: conocido ? Date.parse(conocido) - 60_000 : undefined,
  });
  if (!fuentes.length) return false;
  const desde = fuentes.flatMap((f) => f.mensajes.map((m) => m.fecha)).sort()[0]!;
  if (!conocido || desde < conocido) e.ramas[rama] = desde;
  const precios = leerPrecios(cwd);
  const texto = `Rama \`${rama}\` en este equipo. Lo actualizan solos los hooks de odd al terminar cada respuesta.\n\n${tabla(resumir(fuentes, precios), !!precios, precios?._fecha)}`;
  writeFileSync(doc, reemplazarSeccion(readFileSync(doc, 'utf8'), `rama:${rama}`, texto, '### Consumo\n\n'));
  return true;
}

// ---------------------------------------------------------------------------------------------------------

function opcion(args: string[], nombre: string): string | undefined {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 ? args[i + 1] : undefined;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const cwd = process.cwd();
  const carpeta = opcion(args, 'carpeta') ?? carpetaDelProyecto(cwd);
  if (!existsSync(carpeta)) {
    console.error(`No encuentro los historiales en ${carpeta}. Usa --carpeta.`);
    process.exit(1);
  }
  if (args.includes('--cerrar')) {
    // La sesión más reciente es la que está corriendo este comando.
    const reciente = readdirSync(carpeta)
      .filter((a) => a.endsWith('.jsonl'))
      .map((a) => ({ id: basename(a, '.jsonl'), t: statSync(join(carpeta, a)).mtimeMs }))
      .sort((a, b) => b.t - a.t)[0];
    const e = leerEstado(carpeta);
    const b = reciente && bloqueAbierto(e, opcion(args, 'sesion') ?? reciente.id);
    if (!b) {
      console.log('No hay un comando de odd abierto en esta sesión.');
      process.exit(0);
    }
    b.hasta = new Date().toISOString();
    escribirBloque(cwd, carpeta, b, b.hasta);
    guardarEstado(carpeta, e);
    console.log(`Consumo de "${b.comando}" guardado en docs/consumo.md.`);
    process.exit(0);
  }
  const rama = opcion(args, 'rama');
  const desde = opcion(args, 'desde');
  const hasta = opcion(args, 'hasta');
  if (!rama && !(desde && hasta)) {
    console.error('Indica --rama <rama>, --desde <ISO> --hasta <ISO>, o --cerrar.');
    process.exit(1);
  }
  const guardar = opcion(args, 'guardar');
  if (guardar) {
    // Registro hecho a mano (por ejemplo, un comando que se corrió antes de tener los hooks).
    if (!(desde && hasta && opcion(args, 'sesion'))) {
      console.error('--guardar <comando> necesita --sesion <id>, --desde <ISO> y --hasta <ISO>.');
      process.exit(1);
    }
    const b: Bloque = {
      id: `${guardar.replace(/\s+/g, '-')}:${desde}`,
      comando: guardar,
      sesion: opcion(args, 'sesion')!,
      desde,
      hasta,
    };
    if (!escribirBloque(cwd, carpeta, b, hasta)) {
      console.error('No hay respuestas con ese filtro en este equipo.');
      process.exit(1);
    }
    console.log(`Consumo de "${guardar}" guardado en docs/consumo.md.`);
    process.exit(0);
  }
  const fuentes = fuentesDe(carpeta, {
    rama,
    sesion: opcion(args, 'sesion'),
    ventana: desde && hasta ? { desde, hasta } : undefined,
  });
  if (!fuentes.length) {
    console.error('No hay respuestas con ese filtro en este equipo.');
    process.exit(1);
  }
  const precios = leerPrecios(cwd);
  console.log(tabla(resumir(fuentes, precios), !!precios, precios?._fecha));
}
