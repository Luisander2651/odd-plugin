// Hook de consumo del plugin odd. Claude Code lo llama con un JSON por stdin (hooks/hooks.json):
//
// - UserPromptSubmit: si el usuario escribe `/odd:<comando>`, cierra el bloque abierto de la sesión y abre uno
//   nuevo para ese comando.
// - PostToolUse (Skill): si Claude activa una skill `odd:` sin que el usuario escribiera el comando, abre un
//   bloque solo si la sesión no tiene uno abierto (así `explorar` o `spec mapa` llamados desde `init` cuentan
//   dentro de `init`).
// - Stop: actualiza la tabla del bloque abierto en docs/consumo.md y, si la rama es `spec/…` o `fix/…` y su
//   documento existe, la sección Consumo del spec o fix.
// - SessionEnd: cierra el bloque abierto de la sesión.
//
// Nunca debe estorbar: no imprime nada (lo que imprime UserPromptSubmit entra al contexto) y siempre sale con 0.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  bloqueAbierto,
  escribirBloque,
  escribirRama,
  guardarEstado,
  leerEstado,
  ultimaRama,
  type Bloque,
  type Estado,
} from './consumo.ts';

type Entrada = {
  hook_event_name?: string;
  session_id?: string;
  transcript_path?: string;
  cwd?: string;
  prompt?: string;
  tool_name?: string;
  tool_input?: { skill?: string; args?: string };
};

const MODOS = new Set(['mapa', 'adoptar', 'actualizar', 'importar', 'revertir', '--copiar']);

/** `/odd:spec mapa` → `spec mapa`; `/odd:fix 002` → `fix 002`; `/odd:init quiero una api` → `init`. */
export function comandoDe(texto: string): string | null {
  const r = /^\s*\/?odd:([a-z-]+)(?:\s+([^\s]+))?/i.exec(texto);
  if (!r) return null;
  const segundo = r[2]?.toLowerCase();
  const conserva = segundo && (MODOS.has(segundo) || /^\d{3}/.test(segundo));
  return conserva ? `${r[1]!.toLowerCase()} ${segundo}` : r[1]!.toLowerCase();
}

const esProyectoOdd = (cwd: string) => existsSync(join(cwd, '.claude', 'odd.md'));

function abrir(e: Estado, sesion: string, comando: string, ahora: string): Bloque {
  const b = { id: `${comando.replace(/\s+/g, '-')}:${ahora}`, comando, sesion, desde: ahora, hasta: null };
  e.bloques.push(b);
  return b;
}

export function manejar(x: Entrada, ahora = new Date().toISOString()): void {
  const sesion = x.session_id;
  const cwd = x.cwd;
  if (!sesion || !cwd || !x.transcript_path) return;
  const carpeta = dirname(x.transcript_path);
  const e = leerEstado(carpeta);
  const abierto = bloqueAbierto(e, sesion);
  const evento = x.hook_event_name;

  if (evento === 'UserPromptSubmit') {
    if (!/^\s*\/odd:/i.test(x.prompt ?? '')) {
      // Sesión reanudada (claude --resume o -c): sigue contando el comando que cerró el fin de la sesión.
      const ultimo = e.bloques.filter((b) => b.sesion === sesion).at(-1);
      if (!abierto && ultimo?.porFin) {
        ultimo.hasta = null;
        ultimo.porFin = false;
        guardarEstado(carpeta, e);
      }
      return;
    }
    const comando = comandoDe(x.prompt ?? '');
    if (!comando) return;
    if (!esProyectoOdd(cwd) && !comando.startsWith('init')) return;
    if (abierto) {
      abierto.hasta = ahora;
      escribirBloque(cwd, carpeta, abierto, ahora);
    }
    abrir(e, sesion, comando, ahora);
    guardarEstado(carpeta, e);
    return;
  }

  if (evento === 'PostToolUse' && x.tool_name === 'Skill') {
    const skill = x.tool_input?.skill ?? '';
    if (!skill.startsWith('odd:') || abierto) return;
    const comando = comandoDe(`${skill} ${x.tool_input?.args ?? ''}`);
    if (!comando) return;
    if (!esProyectoOdd(cwd) && !comando.startsWith('init')) return;
    abrir(e, sesion, comando, ahora);
    guardarEstado(carpeta, e);
    return;
  }

  if (evento === 'Stop' || evento === 'SubagentStop') {
    if (evento === 'SubagentStop') return; // el Stop de la sesión principal ya cuenta a los agentes
    if (abierto) escribirBloque(cwd, carpeta, abierto, ahora);
    if (esProyectoOdd(cwd)) {
      const rama = ultimaRama(readFileSync(x.transcript_path, 'utf8'));
      if (rama) escribirRama(cwd, carpeta, rama, e);
    }
    guardarEstado(carpeta, e);
    return;
  }

  if (evento === 'SessionEnd' && abierto) {
    abierto.hasta = ahora;
    abierto.porFin = true;
    escribirBloque(cwd, carpeta, abierto, ahora);
    guardarEstado(carpeta, e);
  }
}

async function leerStdin(): Promise<string> {
  let s = '';
  for await (const c of process.stdin) s += c;
  return s;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    manejar(JSON.parse(await leerStdin()) as Entrada);
  } catch {
    // El consumo nunca bloquea el trabajo.
  }
  process.exit(0);
}
