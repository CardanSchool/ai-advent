// Los enlaces que se pulsan hacia la web de la escuela dicen de dónde vienen (utm_source, utm_medium y
// utm_campaign); los identificadores que leen buscadores y redes, no. Y la web nunca va a secas: acaba en inglés.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, ejemplo, ejemploPublicado, enlaces, llmsTxt, sitemapXml } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const WEB = /https?:\/\/(?:www\.)?cardanschool\.com[^\s"'<>)\]»`\\]*/g;
const { conUtm, webDesde, WEB_ES, ADVIENTO, PAGES } = enlaces;
// Un enlace a la web está bien si va a /es o a /adviento y lleva las tres etiquetas, con un medio de los previstos.
function revisar(url, medios, donde) {
  const u = new URL(url);
  assert.equal(u.origin, enlaces.WEB, `${donde}: la web, con https y www: ${url}`);
  assert.ok(/^\/(es|adviento)(\/|$)/.test(u.pathname), `${donde}: la web a secas acaba en inglés; usa /es o /adviento: ${url}`);
  assert.equal(u.searchParams.get('utm_source'), 'ai-advent', `${donde}: falta utm_source en ${url}`);
  assert.equal(u.searchParams.get('utm_campaign'), 'adviento-2026', `${donde}: falta utm_campaign en ${url}`);
  assert.ok(medios.includes(u.searchParams.get('utm_medium')), `${donde}: utm_medium tiene que ser ${medios.join(' o ')} en ${url}`);
}
// Lo que se lee sin JavaScript: de <body> al calendario que viaja dentro. Y los enlaces que se pulsan ahí.
const estatico = (html) => html.slice(html.indexOf('<body>'), html.indexOf('<script id="datos"'));
const pulsables = (html) => [...estatico(html).matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')).filter((u) => /cardanschool\.com/.test(u) && !u.startsWith(PAGES));
// Tres calendarios: el de otra persona en su web, el de la escuela en la suya y el de la escuela antes de enlazar el repo.
const ajeno = () => ({ ...ejemplo(), enlace: { texto: 'Mi producto', url: 'https://ejemplo.com/' }, web: 'https://ejemplo.com/adviento/', imagen: 'https://ejemplo.com/adviento/portada.png' });
const nuestro = () => ({ ...ejemplo(), invita: true, web: 'https://www.cardanschool.com/adviento/' });
const nuestroSinRepo = () => ({ ...ejemplo(), casa: true });

test('conUtm añade las tres etiquetas, respeta lo que ya lleve la dirección y no admite medios nuevos sin querer', () => {
  assert.equal(conUtm('https://www.cardanschool.com/es', 'readme'), 'https://www.cardanschool.com/es?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026');
  assert.equal(conUtm('https://www.cardanschool.com/adviento?x=1#dia-3', 'pagina'), 'https://www.cardanschool.com/adviento?x=1&utm_source=ai-advent&utm_medium=pagina&utm_campaign=adviento-2026#dia-3');
  assert.deepEqual(enlaces.UTM_MEDIOS, ['readme', 'pagina', 'asistente', 'calendario-ajeno']);
  assert.throws(() => conUtm(WEB_ES, 'correo'));
  assert.equal(WEB_ES, 'https://www.cardanschool.com/es');
});

test('desde dónde se enlaza la web: la herramienta y su ejemplo, el calendario de otra persona y el de la escuela', () => {
  assert.equal(webDesde(), conUtm(WEB_ES, 'pagina'), 'la página de la herramienta');
  assert.equal(webDesde(ejemplo(), true), conUtm(WEB_ES, 'pagina'), '«Ver un ejemplo» en la página de la herramienta');
  assert.equal(webDesde(ejemploPublicado()), conUtm(WEB_ES, 'pagina'), 'el ejemplo publicado junto a la herramienta');
  assert.equal(webDesde(ajeno()), conUtm(WEB_ES, 'calendario-ajeno'), 'el calendario de otra persona: el boca a boca');
  assert.equal(webDesde(ejemplo()), conUtm(WEB_ES, 'calendario-ajeno'), 'también sin dirección publicada');
  // El de la escuela vive en su propia web: es un enlace interno y no se etiqueta.
  for (const c of [nuestro(), nuestroSinRepo()]) assert.equal(webDesde(c), WEB_ES);
});

test('en lo que se lee sin JavaScript, cada enlace a la web lleva la etiqueta de su página', () => {
  const casos = { herramienta: [buildPage(), 'pagina', 3], 'ejemplo publicado': [buildPage(ejemploPublicado()), 'pagina', 1], 'calendario de otra persona': [buildPage(ajeno()), 'calendario-ajeno', 1] };
  for (const [donde, [html, medio, cuantos]] of Object.entries(casos)) {
    // El enlace propio del calendario lo pone su autor (el del ejemplo va a la web de la escuela) y no se toca.
    const propios = pulsables(html).filter((u) => u !== ejemplo().enlace.url);
    assert.equal(propios.length, cuantos, `${donde}: enlaces a la web`);
    for (const u of propios) revisar(u, [medio], donde);
  }
  assert.ok(pulsables(buildPage()).includes(conUtm(ADVIENTO, 'pagina')), 'la línea del calendario de adviento, también');
  for (const c of [nuestro(), nuestroSinRepo()]) assert.deepEqual(pulsables(buildPage(c)).filter((u) => u !== c.enlace.url), [WEB_ES], 'en el de la escuela, a /es y sin etiqueta');
});

test('la página no enlaza la web por su cuenta: siempre pasa por webDesde o conUtm', () => {
  for (const f of ['calendario.js', 'crear.js', 'publicar.js', 'tarjeta.js']) {
    const js = rd('src', 'app', f);
    assert.ok(!/https?:\/\/(www\.)?cardanschool\.com/.test(js), `${f} no lleva la dirección escrita`);
    assert.ok(!/href(="\$\{|: )WEB\b|fuera\(WEB\b|\]\(\$\{WEB\}\)|url: WEB\b/.test(js), `${f} enlaza la web a secas`);
  }
  assert.ok(!/fuera\(ADVIENTO\b|href="\$\{ADVIENTO\}"/.test(rd('src', 'app', 'crear.js') + rd('src', 'app', 'publicar.js')), 'el calendario de adviento, con su etiqueta');
});

test('en el README, AGENTS.md y lo demás del repo, cada enlace a la web lleva su etiqueta', () => {
  const archivos = { 'README.md': ['readme'], 'AGENTS.md': ['asistente'], 'CONTRIBUTING.md': ['readme'], 'SECURITY.md': ['readme'], 'skills/calendario-adviento/SKILL.md': ['readme'] };
  for (const f of fs.readdirSync(path.join(root, 'prompts'))) archivos[`prompts/${f}`] = ['readme'];
  for (const f of fs.readdirSync(path.join(root, '.github', 'ISSUE_TEMPLATE'))) archivos[`.github/ISSUE_TEMPLATE/${f}`] = ['readme'];
  for (const [f, medios] of Object.entries(archivos)) for (const u of rd(...f.split('/')).match(WEB) || []) revisar(u, medios, f);
  assert.equal((rd('README.md').match(WEB) || []).length, 8, 'el README enlaza la web ocho veces: cabecera, temario (bloque y pregunta), quién hay detrás, Radar, webinars, Contexto y calendario');
  assert.equal(rd('AGENTS.md').split(`](${conUtm(ADVIENTO, 'asistente')})`).length - 1, 2, 'la línea del último mensaje, con su enlace en las dos fechas');
});

test('los identificadores no llevan etiquetas ni van a secas: canonical, og, datos estructurados, llms.txt, sitemap y el plugin', () => {
  const sinEtiqueta = (txt, donde) => assert.ok(!/utm_/.test(txt), `${donde} no lleva utm`);
  const sinSecas = (txt, donde) => { for (const u of txt.match(WEB) || []) assert.ok(/cardanschool\.com\/(es|adviento)(\/|$)/.test(u), `${donde}: la web a secas: ${u}`); };
  for (const [donde, cal] of Object.entries({ herramienta: undefined, ejemplo: ejemploPublicado(), ajeno: ajeno(), nuestro: nuestro(), 'nuestro sin repo': nuestroSinRepo() })) {
    const cabeza = buildPage(cal).split('<!--meta:fin-->')[0];
    sinEtiqueta(cabeza, `los metadatos y datos estructurados (${donde})`);
    sinSecas(cabeza.slice(cabeza.indexOf('<!--meta:inicio-->')), `los metadatos y datos estructurados (${donde})`);
    sinEtiqueta(llmsTxt(cal), `llms.txt (${donde})`); sinSecas(llmsTxt(cal), `llms.txt (${donde})`);
  }
  for (const f of ['llms.txt', 'sitemap.xml']) sinEtiqueta(rd('docs', f), `docs/${f}`);
  sinEtiqueta(sitemapXml([PAGES, ejemploPublicado().web]), 'sitemap');
  // Metadatos del plugin: la web en español, sin etiqueta.
  assert.equal(JSON.parse(rd('.claude-plugin', 'plugin.json')).homepage, WEB_ES);
  // El enlace del calendario de ejemplo es de su autor y se imprime en las tarjetas: limpio.
  sinEtiqueta(ejemplo().enlace.url, 'el enlace del ejemplo');
});
