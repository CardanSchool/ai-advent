// Los textos que ve alguien de fuera: la frase y el repo coinciden en todas partes, y la voz de la marca.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { enlaces, preguntas } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const publicos = () => {
  const out = { 'README.md': rd('README.md'), 'AGENTS.md': rd('AGENTS.md'), 'ejemplo/calendario.json': rd('ejemplo', 'calendario.json'), 'skills/calendario-adviento/SKILL.md': rd('skills', 'calendario-adviento', 'SKILL.md') };
  for (const f of fs.readdirSync(path.join(root, 'prompts'))) out[`prompts/${f}`] = rd('prompts', f);
  for (const f of ['calendario.js', 'crear.js', 'tarjeta.js', 'validar.js', 'preguntas.js', 'publicar.js', 'enlaces.js']) out[`src/app/${f}`] = rd('src', 'app', f);
  for (const f of ['CONTRIBUTING.md', 'SECURITY.md', 'LICENSE']) out[f] = rd(f);
  for (const f of fs.readdirSync(path.join(root, '.github', 'ISSUE_TEMPLATE'))) out[`.github/ISSUE_TEMPLATE/${f}`] = rd('.github', 'ISSUE_TEMPLATE', f);
  return out;
};

test('el README lleva las mismas preguntas frecuentes que la landing y sus datos estructurados', () => {
  for (const q of preguntas) assert.ok(rd('README.md').includes(q.p), `falta en el README: ${q.p}`);
});

test('lo interno no se sube: CLAUDE.md y los calendarios propios están en .gitignore', () => {
  const ignorados = rd('.gitignore').split('\n').map((l) => l.trim());
  for (const f of ['CLAUDE.md', 'calendarios/']) assert.ok(ignorados.includes(f), `${f} tiene que estar en .gitignore`);
  assert.equal(JSON.parse(rd('package.json')).license, 'MIT');
  assert.ok(/^MIT License/.test(rd('LICENSE')));
});

test('la frase y la dirección del repo son las mismas en la página, el README, AGENTS.md y la skill', () => {
  assert.ok(rd('README.md').includes(enlaces.FRASE), 'el README lleva la frase tal cual');
  for (const f of ['README.md', 'AGENTS.md', path.join('skills', 'calendario-adviento', 'SKILL.md')]) {
    const repos = rd(f).match(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+/g) || [];
    assert.ok(repos.length > 0, `${f} nombra el repo`);
    // Los únicos repos ajenos que se enlazan son los de las otras herramientas abiertas de la escuela, y solo en el README.
    const ajenos = f === 'README.md' ? enlaces.OTRAS.map((o) => o.url) : [];
    for (const r of repos) assert.ok([enlaces.REPO, ...ajenos].includes(r), `${f} apunta a otro repo: ${r}`);
  }
  assert.equal(JSON.parse(rd('.claude-plugin', 'plugin.json')).repository, enlaces.REPO);
});

test('el plugin y su marketplace se llaman igual que en las órdenes del README', () => {
  const plugin = JSON.parse(rd('.claude-plugin', 'plugin.json')), market = JSON.parse(rd('.claude-plugin', 'marketplace.json'));
  assert.equal(market.plugins[0].name, plugin.name);
  assert.ok(rd('README.md').includes(`/plugin install ${plugin.name}@${market.name}`));
  assert.ok(rd('README.md').includes(`/${plugin.name}:calendario-adviento`));
  assert.equal(plugin.version, JSON.parse(rd('package.json')).version);
});

// Nombres que no salen en una pieza de la escuela (cardan:brand-guide): otra marca y un dominio antiguo. Van
// codificados para que este archivo, que es público, tampoco los escriba.
const NO_SE_NOMBRAN = ['Y2FyZGFuIGhvdXNl', 'Zm91bmRpbmdwcm9kdWN0ZW5naW5lZXI='].map((b) => Buffer.from(b, 'base64').toString());
test('se ve de quién es: Cardan School y su web, y ninguna otra marca ni dominio antiguo', () => {
  assert.ok(rd('README.md').includes('https://www.cardanschool.com') && rd('README.md').includes('YOUR AI-NATIVE SCHOOL'));
  assert.ok(rd('src', 'app', 'tarjeta.js').includes('www.cardanschool.com'), 'cada tarjeta lleva la web');
  for (const [f, txt] of Object.entries(publicos())) for (const n of NO_SE_NOMBRAN) assert.ok(!txt.toLowerCase().includes(n), `${f}: nombra algo que la marca no nombra`);
});

// Palabras que la marca no usa (cardan:brand-guide). Un criterio repetible, así que es un test.
const VETADAS = /(?<![\p{L}])(fácil(es|mente)?|facilísim[oa]s?|trucos?|hacks?|secretos?|democratiz\p{L}*|disruptiv[oa]s?|revolucionari[oa]s?|atelier|oficios?)(?![\p{L}])/giu;
test('ningún texto público usa las palabras vetadas por la marca', () => {
  for (const [f, txt] of Object.entries(publicos())) {
    const m = txt.match(VETADAS);
    assert.equal(m, null, `${f}: ${m && [...new Set(m)].join(', ')}`);
  }
});

test('no se vende por precio: ni descuentos, ni cuentas atrás, ni plazas', () => {
  const VENTA = /descuento|cuenta atrás|plazas limitadas|últimas plazas|oferta|€|\bgratis\b/i;
  const c = JSON.parse(rd('ejemplo', 'calendario.json'));
  for (const d of c.dias) assert.ok(!VENTA.test(JSON.stringify(d)), `día ${d.dia} del ejemplo`);
});
