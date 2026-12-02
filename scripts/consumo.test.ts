// node --test scripts/
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { comandoDe, manejar } from './consumo-hook.ts';
import { leerMensajes, minutosActivos, precioDe, reemplazarSeccion, resumir, tabla, ultimaRama } from './consumo.ts';

const linea = (id: string, fecha: string, rama: string, modelo = 'claude-opus-5-5', salida = 10) =>
  JSON.stringify({
    type: 'assistant',
    timestamp: fecha,
    gitBranch: rama,
    message: {
      id,
      model: modelo,
      usage: {
        input_tokens: 100,
        cache_creation_input_tokens: 50,
        cache_read_input_tokens: 1000,
        output_tokens: salida,
      },
    },
  });

test('cuenta cada respuesta una sola vez aunque se repita por bloque', () => {
  const t = [
    linea('a', '2026-12-01T10:00:00Z', 'main'),
    linea('a', '2026-12-01T10:00:00Z', 'main'),
    linea('b', '2026-12-01T10:01:00Z', 'main'),
  ].join('\n');
  assert.equal(leerMensajes(t).length, 2);
});

test('minutos activos sin pausas largas', () => {
  const ms = leerMensajes(
    [
      linea('a', '2026-12-01T10:00:00Z', 'm'),
      linea('b', '2026-12-01T10:05:00Z', 'm'),
      linea('c', '2026-12-01T11:00:00Z', 'm'),
    ].join('\n'),
  );
  assert.equal(minutosActivos(ms), 5);
});

test('precio por prefijo más largo y costo en la tabla', () => {
  const precios = {
    'claude-opus': { entrada: 1, escrituraCache: 1, lecturaCache: 1, salida: 1 },
    'claude-opus-5-5': { entrada: 10, escrituraCache: 10, lecturaCache: 1, salida: 50 },
  };
  assert.equal(precioDe('claude-opus-5-5', precios)?.salida, 50);
  const ms = leerMensajes(linea('a', '2026-12-01T10:00:00Z', 'm', 'claude-opus-5-5', 1000));
  const r = resumir([{ quien: 'Sesión principal', mensajes: ms }], precios);
  // 100*10 + 50*10 + 1000*1 + 1000*50 = 52_500 por millón
  assert.ok(Math.abs(r.totales[0]!.costo! - 0.0525) < 1e-9);
  assert.match(tabla(r, true), /Costo estimado total:\*\* \$0\.05/);
});

test('reemplaza la sección marcada sin tocar el resto', () => {
  const doc = reemplazarSeccion('# Spec\n\nTexto', 'x', 'uno', '### Consumo\n\n');
  const doc2 = reemplazarSeccion(doc, 'x', 'dos', '### Consumo\n\n');
  assert.match(doc2, /### Consumo\n\n<!-- odd-consumo:x -->\ndos\n<!-- \/odd-consumo:x -->/);
  assert.equal(doc2.match(/### Consumo/g)!.length, 1);
});

test('usa el encabezado que ya trae la plantilla', () => {
  const plantilla = '## Notas\n\n### Consumo\n\n<!-- comentario -->\n\n- **Tareas en paralelo:** …\n';
  const doc = reemplazarSeccion(plantilla, 'r', 'TABLA', '### Consumo\n\n');
  assert.equal(doc.match(/### Consumo/g)!.length, 1);
  assert.ok(doc.indexOf('<!-- comentario -->') < doc.indexOf('TABLA'));
  assert.ok(doc.indexOf('TABLA') < doc.indexOf('Tareas en paralelo'));
  assert.equal(reemplazarSeccion(doc, 'r', 'OTRA', '### Consumo\n\n').match(/OTRA/g)!.length, 1);
});

test('lee el comando de /odd y de la skill', () => {
  assert.equal(comandoDe('/odd:spec mapa'), 'spec mapa');
  assert.equal(comandoDe('odd:init quiero una api'), 'init');
  assert.equal(comandoDe('/odd:fix 002'), 'fix 002');
  assert.equal(comandoDe('hola'), null);
  assert.equal(ultimaRama(`${linea('a', 'x', 'main')}\n${linea('b', 'y', 'spec/001-base')}`), 'spec/001-base');
});

test('init: abre el bloque, explorar cuenta dentro, Stop escribe docs/consumo.md y SessionEnd lo cierra', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'odd-'));
  const cwd = join(raiz, 'proyecto');
  const carpeta = join(raiz, 'historial');
  mkdirSync(cwd);
  mkdirSync(carpeta);
  const transcript = join(carpeta, 's1.jsonl');
  const base = { session_id: 's1', cwd, transcript_path: transcript };
  manejar(
    { ...base, hook_event_name: 'UserPromptSubmit', prompt: '/odd:init quiero una api' },
    '2026-12-01T10:00:00.000Z',
  );
  manejar(
    { ...base, hook_event_name: 'PostToolUse', tool_name: 'Skill', tool_input: { skill: 'odd:explorar' } },
    '2026-12-01T10:02:00.000Z',
  );
  writeFileSync(
    transcript,
    [
      linea('a', '2026-12-01T09:59:00Z', 'main'),
      linea('b', '2026-12-01T10:01:00Z', 'main'),
      linea('c', '2026-12-01T10:03:00Z', 'main'),
    ].join('\n'),
  );
  manejar({ ...base, hook_event_name: 'Stop' }, '2026-12-01T10:04:00.000Z');
  let doc = readFileSync(join(cwd, 'docs', 'consumo.md'), 'utf8');
  assert.match(doc, /## init — 2026-12-01/);
  assert.match(doc, /en curso/);
  assert.doesNotMatch(doc, /## explorar/);
  assert.match(doc, /\| Sesión principal \| claude-opus-5-5 \| 2 \|/); // la respuesta de las 9:59 no cuenta
  manejar({ ...base, hook_event_name: 'SessionEnd' }, '2026-12-01T10:05:00.000Z');
  doc = readFileSync(join(cwd, 'docs', 'consumo.md'), 'utf8');
  assert.match(doc, /a 2026-12-01T10:05:00.000Z \(UTC\)/);
  // La sesión se reanuda y el usuario contesta la siguiente ronda: el bloque de init sigue contando.
  manejar({ ...base, hook_event_name: 'UserPromptSubmit', prompt: 'lo que recomiendes' }, '2026-12-01T11:00:00.000Z');
  manejar({ ...base, hook_event_name: 'Stop' }, '2026-12-01T11:01:00.000Z');
  doc = readFileSync(join(cwd, 'docs', 'consumo.md'), 'utf8');
  assert.match(doc, /en curso/);
  assert.equal(doc.match(/## init/g)!.length, 1);
});

test('rama de spec: escribe la sección Consumo del spec', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'odd-'));
  const cwd = join(raiz, 'proyecto');
  const carpeta = join(raiz, 'historial');
  mkdirSync(join(cwd, '.claude'), { recursive: true });
  mkdirSync(join(cwd, 'docs', 'specs'), { recursive: true });
  mkdirSync(carpeta);
  writeFileSync(join(cwd, '.claude', 'odd.md'), '# Perfil');
  writeFileSync(join(cwd, 'docs', 'specs', '001-base.md'), '# Spec 001\n\n## Notas de implementación\n');
  const transcript = join(carpeta, 's1.jsonl');
  writeFileSync(
    transcript,
    [linea('a', '2026-12-01T10:00:00Z', 'main'), linea('b', '2026-12-01T10:01:00Z', 'spec/001-base')].join('\n'),
  );
  manejar({ session_id: 's1', cwd, transcript_path: transcript, hook_event_name: 'Stop' });
  const doc = readFileSync(join(cwd, 'docs', 'specs', '001-base.md'), 'utf8');
  assert.match(doc, /### Consumo/);
  assert.match(doc, /\| Sesión principal \| claude-opus-5-5 \| 1 \|/);
});
