// «Mejóralo tú»: al terminar, una sola pregunta para proponer un cambio en GitHub, y los pasos para hacerlo sin
// que el calendario ni los datos del producto de la persona viajen en la propuesta.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { enlaces } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
// Sin las marcas de cita ni los saltos de línea, para buscar frases que en el archivo están partidas.
const plano = (s) => s.replace(/^ *> ?/gm, '').replace(/\s+/g, ' ');
const a = rd('AGENTS.md');
const i = (t) => { const n = a.indexOf(t); assert.ok(n >= 0, `AGENTS.md: falta «${t}»`); return n; };

const FRASE_MEJORA = 'Quiero proponer una mejora a ai-advent';
const PREGUNTA = 'ai-advent es de código abierto. Si al usarlo has echado algo en falta, puedo ayudarte a proponer el cambio en GitHub: lo preparo contigo, te enseño exactamente qué se envía y no mando nada sin tu OK. Necesitas una cuenta de GitHub. ¿Quieres hacerlo o lo dejamos aquí?';
const TEMARIO = enlaces.conUtm('https://www.cardanschool.com/es/full-path-landing#temario', 'asistente');

test('la pregunta va en el último mensaje (paso 7), una vez y antes de la línea del calendario', () => {
  const p = plano(a.slice(i('## 7. Lo que le cuentas al terminar'), i('Lo que no debes hacer:')));
  assert.ok(p.includes(PREGUNTA), 'la pregunta, tal cual');
  assert.equal(plano(a).split(PREGUNTA).length - 1, 1, 'una sola vez en todo AGENTS.md');
  assert.ok(p.indexOf(PREGUNTA) < p.indexOf('Hasta el 25 de diciembre de 2026: «ai-advent es el día 3'), 'antes de la línea del calendario');
  assert.match(p, /no la vuelvas a sacar/);
});

test('la frase de entrada está arriba y lleva al paso 8', () => {
  assert.ok(a.slice(0, i('## 1. Lo que necesitas saber')).includes(`«${FRASE_MEJORA}», ve al paso 8`));
  assert.ok(plano(rd('CONTRIBUTING.md')).includes(`${FRASE_MEJORA} siguiendo github.com/CardanSchool/ai-advent`), 'CONTRIBUTING da la frase entera');
});

test('la sección «Proponer una mejora»: cuatro pasos, sin claves, sin su calendario y con el temario una vez', () => {
  const s = plano(a.slice(i('## 8. Proponer una mejora')));
  for (const t of ['Qué quiere cambiar', 'Copia en su cuenta** (*fork*)', '**Una rama**', '**El cambio.** Enséñale', '**La propuesta** (*pull request*)',
    'gh auth status', 'pasos en la web de GitHub', 'No le pidas instalar `gh`', 'Nunca pidas, leas ni guardes claves, tokens ni contraseñas',
    '**Su calendario no viaja.**', 'nunca en la carpeta de su calendario', 'en una carpeta temporal nueva', 'pide su OK. Si no tiene Node, no le pidas instalarlo',
    'el nombre y el correo de su configuración de git', 'users.noreply.github.com', '**Sin un agente que ejecute** (ChatGPT, claude.ai)', 'no lo vuelvas a sacar']) {
    assert.ok(s.includes(t), `falta «${t}»`);
  }
  assert.ok(s.includes(`«Git, GitHub y Second Brain»: [temario](${TEMARIO})`), 'el temario, con su etiqueta de asistente');
  // Dos veces en todo AGENTS.md: al terminar (paso 7) y aquí; aquí, sin enlace si ya salió en el paso 7.
  assert.equal(a.split(TEMARIO).length - 1, 2, 'el temario sale en el paso 7 y en «Proponer una mejora»');
  assert.ok(s.includes('Si ya diste el temario en el paso 7, sin el enlace'));
  const nodebes = plano(a.slice(i('Lo que no debes hacer:'), i('## 8. Proponer una mejora')));
  assert.ok(nodebes.includes('Tampoco en una propuesta de mejora (paso 8)') && nodebes.includes('La única excepción es la copia del repositorio'));
});

test('CONTRIBUTING.md dice qué se acepta, qué no y quién lo revisa', () => {
  const c = plano(rd('CONTRIBUTING.md'));
  for (const t of ['## Qué aceptamos', '**Arreglos**', '**Textos más claros**', '**Casos que faltan**', '## Qué no', 'formato de `calendario.json`',
    'Dependencias nuevas', 'nada de tu producto o tu público', 'npm test', 'Lo revisa el equipo de Cardan School', 'SECURITY.md']) {
    assert.ok(c.includes(t), `CONTRIBUTING.md: falta «${t}»`);
  }
});
