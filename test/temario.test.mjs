// El temario del AI Product Engineer Path en el centro: la herramienta lleva al curso que la sigue, y el calendario
// de adviento va detrás. Vale para el README, la página (con JavaScript y sin él), llms.txt, los datos estructurados
// y el último mensaje del asistente (paso 7 de AGENTS.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, ejemplo, enlaces, masLejos, preguntas, llmsTxt } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const plano = (s) => s.replace(/\*\*|`/g, '').replace(/\s+/g, ' ');
const { conUtm, TEMARIO, PATH_ID, ADVIENTO, ADVIENTO_VISIBLE } = enlaces;
const antes = (txt, a, b, donde) => {
  const i = txt.indexOf(a), j = txt.indexOf(b);
  assert.ok(i >= 0 && j >= 0, `${donde}: faltan el temario o el calendario`);
  assert.ok(i < j, `${donde}: el temario va antes que el calendario`);
};

test('el @id del Path es el mismo en todas las herramientas de la escuela', () => {
  assert.equal(TEMARIO, 'https://www.cardanschool.com/es/full-path-landing');
  assert.equal(PATH_ID, 'https://www.cardanschool.com/es/full-path-landing#path');
});

test('datos estructurados: el Path como Course, con el curso que sigue, y la aplicación lo menciona', () => {
  for (const cal of [undefined, { ...ejemplo(), invita: true }]) {
    const grafo = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(buildPage(cal))[1])['@graph'];
    const app = grafo.find((x) => x['@type'] === 'SoftwareApplication'), elPath = grafo.find((x) => x['@id'] === PATH_ID);
    assert.deepEqual(app.mentions, { '@id': PATH_ID });
    assert.equal(elPath['@type'], 'Course');
    assert.equal(elPath.name, 'AI Product Engineer Path');
    assert.equal(elPath.url, TEMARIO);
    assert.equal(elPath.provider.name, 'Cardan School');
    assert.deepEqual(elPath.hasPart.map((c) => c.name), [masLejos.curso]);
    if (!cal) assert.equal(app.isPartOf.url, ADVIENTO, 'el calendario se queda');
  }
  // El calendario de otra persona no lleva nada nuestro
  assert.ok(!buildPage(ejemplo()).split('<!--meta:fin-->')[0].includes(PATH_ID));
});

test('llms.txt: «Para ir más lejos» justo después de la frase, con el temario sin etiqueta, y antes que el calendario', () => {
  const l = llmsTxt();
  assert.equal(l.indexOf('## Para ir más lejos: AI Product Engineer Path'), l.indexOf('\n## ') + 1, 'es la primera sección');
  assert.ok(l.indexOf(enlaces.FRASE) < l.indexOf('## Para ir más lejos'));
  assert.ok(l.includes(`${masLejos.texto}\n\n- [Temario del AI Product Engineer Path](${TEMARIO}#temario)`));
  antes(l, `${TEMARIO}#temario`, `(${ADVIENTO})`, 'llms.txt');
  assert.ok(!llmsTxt(ejemplo()).includes(TEMARIO), 'un calendario ajeno no lleva el temario');
});

test('README y página: el mismo bloque, con el botón del temario, antes de las preguntas y del calendario', () => {
  const r = rd('README.md');
  const i = r.indexOf('## Para ir más lejos'), j = r.indexOf('## Preguntas frecuentes');
  assert.ok(i > 0 && i < j);
  const bloque = r.slice(i, j);
  assert.ok(plano(bloque).includes(masLejos.texto), 'el README dice lo mismo que la página');
  assert.ok(bloque.includes(`[${masLejos.boton}](${conUtm(`${TEMARIO}#temario`, 'readme')})`));
  antes(r, conUtm(`${TEMARIO}#temario`, 'readme'), conUtm(ADVIENTO, 'readme'), 'README');
  const html = buildPage(), est = html.slice(html.indexOf('<body>'), html.indexOf('<script id="datos"'));
  const amp = (u) => u.replace(/&/g, '&amp;');
  antes(est, amp(conUtm(`${TEMARIO}#temario`, 'pagina')), amp(conUtm(ADVIENTO, 'pagina')), 'la página sin JavaScript');
  assert.ok(est.indexOf('<h2>Para ir más lejos</h2>') < est.indexOf('<h2>Preguntas frecuentes</h2>'));
  assert.ok(rd('src', 'app', 'crear.js').includes("fuera(conUtm(`${TEMARIO}#temario`, 'pagina'), MAS_LEJOS.boton, 'boton principal')"), 'la página con JavaScript, con el botón');
});

test('la pregunta frecuente «¿Dónde aprendo…?» responde con el curso', () => {
  const q = preguntas.find((x) => x.p.startsWith('¿Dónde aprendo'));
  assert.ok(q && q.r.startsWith(`En ${masLejos.curso}, uno de los cuatro cursos del AI Product Engineer Path`));
  assert.ok(plano(rd('README.md')).includes(`En ${masLejos.curso}, uno de los cuatro cursos del AI Product Engineer Path`));
});

test('AGENTS.md, paso 7: dos líneas al final, primero el curso y el temario, después el calendario', () => {
  const a = rd('AGENTS.md'), fin = a.slice(a.indexOf('## 7. Lo que le cuentas al terminar'), a.indexOf('## 8. Proponer una mejora'));
  const temario = `[www.cardanschool.com/es/full-path-landing](${conUtm(`${TEMARIO}#temario`, 'asistente')})`;
  assert.ok(fin.includes('dos líneas y en este orden'));
  assert.ok(plano(fin).includes(`se ve en ${masLejos.curso}, uno de los cursos del AI Product Engineer Path`));
  antes(fin, temario, `[${ADVIENTO_VISIBLE}](${conUtm(ADVIENTO, 'asistente')})`, 'AGENTS.md, paso 7');
});
