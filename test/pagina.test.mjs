// La página: que no pide nada a internet, qué enlaces lleva, que se lee sin JavaScript y que unos datos raros
// no la rompen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, ejemplo, ejemploPublicado, enlaces, preguntas, llmsTxt, sitemapXml, adviento } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const urlsDe = (html) => html.match(/https?:\/\/[^\s"'<>)`\\«»]+/g) || [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Los únicos enlaces que la página lleva por su cuenta. Los demás son del calendario: los pone su autor.
// Cinco no son enlaces que se pulsen ni se carguen desde la página: los espacios de nombres de los iconos SVG y del
// sitemap, el vocabulario de los datos estructurados, la licencia que citan y la imagen para enlaces de la
// herramienta (solo la leen buscadores y redes).
// El calendario de adviento de la escuela y sus otras herramientas abiertas están en `enlaces.js`, pero solo se
// pintan en la página y en el llms.txt de la herramienta (lo comprueban los dos últimos tests).
// Los enlaces a la web llevan además de dónde vienen (test/utm.test.mjs): en el HTML, con «&amp;».
const etiquetados = [enlaces.conUtm(enlaces.WEB_ES, 'pagina'), enlaces.conUtm(enlaces.WEB_ES, 'calendario-ajeno'), enlaces.conUtm(enlaces.ADVIENTO, 'pagina'), enlaces.conUtm(`${enlaces.TEMARIO}#temario`, 'pagina')];
const PROPIOS = new Set([enlaces.REPO, enlaces.WEB, enlaces.WEB_ES, enlaces.PAGES, `${enlaces.PAGES}img/portada.png`, ...Object.values(enlaces.REDES),
  enlaces.ADVIENTO, enlaces.TEMARIO, enlaces.PATH_ID, ...enlaces.OTRAS.map((o) => o.url), ...etiquetados.map(esc),
  'http://www.w3.org/2000/svg', 'http://www.sitemaps.org/schemas/sitemap/0.9', 'https://schema.org', 'https://opensource.org/licenses/MIT']);
const delCalendario = (c) => new Set([c.web, c.imagen, c.enlace && c.enlace.url, ...c.dias.map((d) => d.regalo && d.regalo.url)].filter(Boolean));
const publicado = () => ({ ...ejemplo(), web: 'https://ejemplo.com/adviento/', imagen: 'https://ejemplo.com/adviento/portada.png', invita: true });
const scriptsQueSeEjecutan = (html) => (html.match(/<script(?![^>]*type="application\/(ld\+)?json")/g) || []).length;
const datosEstructurados = (html) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1]);

test('la página no pide nada a internet: solo lleva enlaces para pulsar, de una lista cerrada', () => {
  const sinEnlace = { ...ejemplo(), enlace: undefined };
  // Con la marca del autor: el logo va incrustado y no añade ninguna dirección.
  const conMarca = { ...ejemplo(), logo: 'data:image/png;base64,iVBORw0KGgo=', color2: '#F4C542', letra: 'sans' };
  for (const [html, extra] of [[buildPage(sinEnlace), new Set()], [buildPage(conMarca), delCalendario(conMarca)], [buildPage(ejemplo()), delCalendario(ejemplo())], [buildPage(), delCalendario(ejemplo())], [buildPage(publicado()), delCalendario(publicado())]]) {
    for (const u of urlsDe(html)) assert.ok(PROPIOS.has(u) || extra.has(u), `enlace fuera de la lista: ${u}`);
    // Los únicos <link> permitidos: el canonical, que no se carga (solo dice cuál es la dirección buena), y el icono,
    // que va incrustado (lo comprueba el test del gimbal).
    assert.ok(!/<link(?![^>]*rel="canonical")(?![^>]*rel="icon")[^>]+href=|<script[^>]+src=|<img[^>]+src="http|<iframe|@import|url\(\s*["']?http|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(html), 'no debe cargar ni enviar nada');
    assert.ok(!/<!--(TITLE|META|ESTATICO|DATOS|EJEMPLO|SCRIPTS)-->|\/\*(FONTS|CSS|GIMBAL)\*\//.test(html), 'no deben quedar huecos sin rellenar');
    assert.equal(scriptsQueSeEjecutan(html), 3, 'la marca de JavaScript, los logos y la aplicación: ni uno más');
  }
});

test('sin JavaScript se lee el calendario entero: el título, la promesa y los 25 días', () => {
  const c = ejemplo(), html = buildPage(c), antes = html.split('<script id="datos"')[0];
  assert.ok(antes.includes(`<h1>${esc(c.titulo)}</h1>`) && antes.includes(esc(c.promesa)));
  for (const d of c.dias) assert.ok(antes.includes(`Día ${d.dia}: ${esc(d.titulo)}`) && antes.includes(esc(d.idea)), `falta el día ${d.dia}`);
  const herramienta = buildPage().split('<script id="datos"')[0];
  assert.ok(herramienta.includes(esc(enlaces.FRASE)) && preguntas.every((q) => herramienta.includes(esc(q.p))), 'la página de la herramienta, con la frase y las preguntas');
});

test('publicado, lleva canonical, vista previa del enlace y datos estructurados que cuadran con el calendario', () => {
  const c = publicado(), html = buildPage(c);
  for (const trozo of [`<link rel="canonical" href="${c.web}">`, `<meta property="og:image" content="${c.imagen}">`, '<meta name="twitter:card" content="summary_large_image">', `<meta name="description" content="${esc(c.promesa)}">`])
    assert.ok(html.includes(trozo), `falta ${trozo}`);
  const grafo = datosEstructurados(html)['@graph'];
  const curso = grafo.find((x) => x['@type'] === 'Course'), faq = grafo.find((x) => x['@type'] === 'FAQPage');
  assert.equal(curso.name, c.titulo); assert.equal(curso.url, c.web); assert.equal(curso.syllabusSections.length, 25);
  assert.equal(curso.hasCourseInstance.startDate, '2026-12-01'); assert.equal(curso.hasCourseInstance.endDate, '2026-12-25');
  assert.equal(faq.mainEntity.length, preguntas.length, 'las preguntas de los datos estructurados son las que se ven');
  assert.ok(grafo.some((x) => x['@type'] === 'SoftwareApplication' && x.url === enlaces.REPO));
  // Sin «invita», no habla de la herramienta: el calendario es de su autor.
  assert.deepEqual(datosEstructurados(buildPage(ejemplo()))['@graph'].map((x) => x['@type']), ['Course']);
});

test('el gimbal va de icono solo en lo de Cardan School: la herramienta y el calendario con «invita»', () => {
  const icono = /<link rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml;base64,/;
  assert.ok(icono.test(buildPage()) && icono.test(buildPage(publicado())));
  assert.ok(!/<link rel="icon"/.test(buildPage(ejemplo()).split('<!--meta:fin-->')[0]), 'un calendario ajeno no lleva nuestro icono');
  assert.ok(buildPage().includes(`<meta property="og:image" content="${enlaces.PAGES}img/portada.png">`), 'la herramienta, con imagen para enlaces');
  for (const f of ['portada.png', 'ejemplo.png', 'repo.png']) assert.ok(fs.existsSync(path.join(root, 'docs', 'img', f)), `falta docs/img/${f}`);
});

test('llms.txt y sitemap.xml, con lo del calendario', () => {
  const c = publicado(), txt = llmsTxt(c);
  assert.ok(txt.startsWith(`# ${c.titulo}\n\n> ${c.promesa}`));
  for (const d of c.dias) assert.ok(txt.includes(`- Día ${d.dia}: ${d.titulo}.`));
  assert.ok(txt.includes(enlaces.FRASE), 'con «invita», cómo hacer el tuyo');
  assert.ok(sitemapXml(c).includes(`<loc>${c.web}</loc>`));
  assert.equal(sitemapXml(['https://a.com/', 'https://a.com/b.html']).match(/<loc>/g).length, 2, 'o una lista de direcciones');
});

test('un día por desvelar no deja su texto en la página, en llms.txt ni en los datos estructurados', () => {
  const c = publicado(), d7 = c.dias[6], d8 = c.dias[7];
  c.dias[6] = { dia: 7, tipo: 'Herramienta', tamano: 2 }; c.dias[7] = { dia: 8 };
  const html = buildPage(c), txt = llmsTxt(c);
  for (const s of [d7.titulo, d7.idea, d8.titulo, d8.idea]) { assert.ok(!html.includes(esc(s)) && !html.includes(JSON.stringify(s).slice(1, -1)), `en el HTML: ${s}`); assert.ok(!txt.includes(s), `en llms.txt: ${s}`); }
  const curso = datosEstructurados(html)['@graph'].find((x) => x['@type'] === 'Course');
  assert.equal(curso.syllabusSections.length, 23);
  assert.ok(html.split('<script id="datos"')[0].includes(`Día 6: ${esc(c.dias[5].titulo)}`), 'los desvelados sí');
  // Los 25 por desvelar: la página de espera
  const espera = { ...publicado(), dias: c.dias.map((d) => ({ dia: d.dia })) };
  assert.equal(datosEstructurados(buildPage(espera))['@graph'][0].syllabusSections.length, 0);
  assert.ok(llmsTxt(espera).includes('Los días se desvelan uno a uno.'));
});

test('el nuestro con «casa» y sin «invita» lleva la marca, pero no enlaza al repo', () => {
  const c = { ...publicado(), invita: false, casa: true }, html = buildPage(c);
  assert.ok(/<link rel="icon"/.test(html.split('<!--meta:fin-->')[0]), 'con el gimbal de pestaña');
  assert.ok(!html.split('<script id="datos"')[0].includes(enlaces.REPO) && !llmsTxt(c).includes(enlaces.REPO));
});

test('«Mejóralo tú» va debajo de «Para copiar» y «De quién es» antes del porqué, y solo si el día los trae', () => {
  const js = fs.readFileSync(path.join(root, 'src', 'app', 'calendario.js'), 'utf8');
  const hoja = js.slice(js.indexOf("const hoja = h('div', { class: 'hoja' }"), js.indexOf("const vista = h('div', { class: 'vista-dia' }"));
  const en = (s) => { const i = hoja.indexOf(s); assert.ok(i >= 0, `falta en la hoja del día: ${s}`); return i; };
  assert.ok(en("'La idea'") < en("d.origen ? seccion('De quién es'") && en("d.origen ? seccion('De quién es'") < en("seccion('Por qué importa'"));
  assert.ok(en("seccion('Para copiar'") < en("d.mejora ? seccion('Mejóralo tú'") && en("d.mejora ? seccion('Mejóralo tú'") < en("'Para ir más lejos'"));
  assert.ok(en("d.mejora ? seccion('Mejóralo tú'") < en("seccion('Compártelo'"));
  // Un calendario sin los campos monta exactamente lo mismo: solo cambia el bloque de datos.
  const sin = buildPage(ejemplo()), conCampos = ejemplo();
  conCampos.dias[0].mejora = { nombre: 'Prueba', repo: 'https://github.com/x/y' };
  const datos = /<script id="datos" type="application\/json">[\s\S]*?<\/script>/;
  assert.equal(buildPage(conCampos).replace(datos, ''), sin.replace(datos, ''));
  // El bloque se vale por sí mismo (rellenar-plantilla.mjs lo copia a la página de la web) y pinta solo texto.
  const bloque = js.slice(js.indexOf('// ---- Mejóralo tú y De quién es ----'), js.indexOf('// ---- fin de Mejóralo tú y De quién es ----'));
  assert.ok(bloque.includes('function mejoralo(') && bloque.includes('function deQuien(') && bloque.includes('REPO_GITHUB'));
  // h() aplana un solo nivel: las filas de la ficha van con flatMap (con map salía «[object HTMLElement]»).
  assert.ok(/filas[^\n]*\.flatMap\(/.test(bloque), 'las filas de «De quién es» se aplanan con flatMap');
});

test('lo del calendario nunca se pinta como HTML', () => {
  for (const f of ['calendario.js', 'crear.js', 'tarjeta.js', 'iconos.js', 'preguntas.js', 'publicar.js'])
    assert.ok(!/innerHTML|outerHTML\s*=|insertAdjacentHTML|document\.write|eval\(|new Function/.test(fs.readFileSync(path.join(root, 'src', 'app', f), 'utf8')), `${f} no debe montar HTML a partir de texto`);
});

test('unos datos con «</script>» no rompen la página ni se cuelan en el título, el texto o los metadatos', () => {
  const c = publicado(); c.titulo = '</script><script>alert(1)</script>'; c.dias[0].idea = '</script><img src=x onerror=alert(1)>'; c.promesa = '"><script>alert(2)</script>';
  const html = buildPage(c);
  assert.ok(!html.includes('</script><script>alert(1)') && !html.includes('<script>alert(2)'));
  assert.ok(!html.includes('<img src=x'));
  assert.equal(scriptsQueSeEjecutan(html), 3);
  assert.equal(datosEstructurados(html)['@graph'][0].name, c.titulo, 'los datos estructurados siguen siendo JSON válido');
});

test('el calendario viaja dentro de la página tal cual', () => {
  const html = buildPage(ejemplo());
  const datos = JSON.parse(/<script id="datos" type="application\/json">([\s\S]*?)<\/script>/.exec(html)[1]);
  assert.deepEqual(datos, ejemplo());
  assert.equal(/<script id="ejemplo" type="application\/json">([\s\S]*?)<\/script>/.exec(html)[1], 'null', 'un calendario montado no arrastra el ejemplo');
});

test('el rótulo de la práctica sale de una sola función: la página no promete «5 min» por su cuenta', () => {
  const html = buildPage(ejemplo());
  assert.ok(html.includes('seccion(rotuloPractica(d)'), 'la vista de un día usa rotuloPractica');
  assert.equal((html.match(/Pruébalo · 5 min/g) || []).length, 1, 'solo en rotuloPractica');
});

test('docs/ está al día con src/app y con el ejemplo', () => {
  assert.equal(fs.readFileSync(path.join(root, 'docs', 'index.html'), 'utf8'), buildPage(), 'ejecuta «npm run build»');
  assert.equal(fs.readFileSync(path.join(root, 'docs', 'ejemplo.html'), 'utf8'), buildPage(ejemploPublicado()), 'ejecuta «npm run build»');
  assert.equal(fs.readFileSync(path.join(root, 'docs', 'llms.txt'), 'utf8'), llmsTxt(), 'ejecuta «npm run build»');
  assert.equal(fs.readFileSync(path.join(root, 'docs', 'sitemap.xml'), 'utf8'), sitemapXml([enlaces.PAGES, ejemploPublicado().web]), 'ejecuta «npm run build»');
});

test('el calendario de adviento de la escuela: la línea del pie y la del último mensaje cambian después del 25/12/2026', () => {
  // El pie de la página de la herramienta, por la fecha del navegador
  const durante = adviento.linea(new Date(2026, 11, 25, 23, 30)), despues = adviento.linea(new Date(2026, 11, 26, 0, 30));
  assert.equal(`${durante.texto}${durante.enlace}`, 'Día 3 del calendario de adviento de Cardan School: cada día, una herramienta nueva en www.cardanschool.com/adviento');
  assert.equal(`${despues.texto}${despues.enlace}`, 'Forma parte del calendario de adviento 2026 de Cardan School');
  assert.ok(adviento.linea(new Date(2026, 11, 1)).durante && !adviento.linea(new Date(2027, 0, 15)).durante);
  assert.equal(enlaces.ADVIENTO, 'https://www.cardanschool.com/adviento');
  const html = buildPage();
  assert.ok(html.includes("h('p', { class: 'adviento' }, adviento.texto, fuera(conUtm(ADVIENTO, 'pagina'), adviento.enlace), '.')"), 'la página la pinta en el pie, debajo del crédito');
  // Sin JavaScript queda la que no caduca, después del crédito
  const estatico = html.split('<script id="datos"')[0];
  assert.ok(estatico.indexOf('Una herramienta de <a href=') < estatico.indexOf(`<a href="${esc(enlaces.conUtm(enlaces.ADVIENTO, 'pagina'))}">${adviento.DESPUES}</a>`), 'el texto fijo, debajo del crédito');
  // El calendario de otra persona no la lleva: ni en su texto ni en su llms.txt
  for (const c of [ejemplo(), publicado()]) {
    assert.ok(!buildPage(c).split('<script id="datos"')[0].includes(enlaces.ADVIENTO.replace('https://', '')), 'un calendario no anuncia el nuestro');
    assert.ok(!llmsTxt(c).includes(enlaces.ADVIENTO_VISIBLE));
  }
  // El último mensaje del asistente (paso 7 de AGENTS.md): una línea, con las dos fechas
  const a = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8').replace(/\r\n/g, '\n');
  const fin = a.slice(a.indexOf('## 7. Lo que le cuentas al terminar')), plano = fin.replace(/\s+/g, ' ');
  const enlace = `[${enlaces.ADVIENTO_VISIBLE}](${enlaces.conUtm(enlaces.ADVIENTO, 'asistente')})`;
  assert.ok(plano.includes(`Hasta el 25 de diciembre de 2026: «ai-advent es el día 3 del calendario de adviento de Cardan School: cada día, una herramienta nueva en ${enlace}»`));
  assert.ok(plano.includes(`Desde el 26 de diciembre de 2026: «ai-advent forma parte del calendario de adviento 2026 de Cardan School: ${enlace}»`));
  assert.equal(a.split(enlace).length - 1, 2, 'solo en el paso 7, una vez por fecha');
  assert.equal(a.replace(fin, '').includes(enlaces.ADVIENTO_VISIBLE), false);
});

test('los enlaces cruzados: el calendario y las otras herramientas abiertas, solo en lo de la herramienta', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8').replace(/\r\n/g, '\n'), llms = llmsTxt();
  const mas = readme.slice(readme.indexOf('## Más herramientas de Cardan School'));
  assert.ok(readme.trimEnd().endsWith(mas.trimEnd()) && mas.length > 40, 'el README acaba con «Más herramientas de Cardan School»');
  // En el README el enlace al calendario dice de dónde viene; en llms.txt va limpio.
  for (const [txt, calendario] of [[mas.replace(/\s+/g, ' '), enlaces.conUtm(enlaces.ADVIENTO, 'readme')], [llms, enlaces.ADVIENTO]]) {
    for (const o of enlaces.OTRAS) assert.ok(txt.includes(`[${o.nombre}](${o.url}): ${o.que}`), `falta ${o.nombre}`);
    assert.ok(txt.includes(enlaces.ADVIENTO_VISIBLE) && txt.includes(`(${calendario})`));
  }
  assert.ok(llms.includes('ai-advent es el día 3 del calendario de adviento 2026 de Cardan School'));
  const grafo = datosEstructurados(buildPage())['@graph'], app = grafo.find((x) => x['@type'] === 'SoftwareApplication');
  assert.equal(app.isPartOf.url, enlaces.ADVIENTO);
  assert.equal(app.sameAs, enlaces.PAGES, 'las otras herramientas no son «lo mismo» que esta');
  // Las otras herramientas no salen en el calendario de nadie
  for (const o of enlaces.OTRAS) assert.ok(!llmsTxt(publicado()).includes(o.url) && !buildPage(publicado()).split('<script id="datos"')[0].includes(o.url));
  // El calendario, siempre con www
  for (const [nombre, txt] of Object.entries({ 'README.md': readme, 'AGENTS.md': fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'llms.txt': llms, 'index.html': buildPage() }))
    for (const u of txt.match(/[\w.]*cardanschool\.com\/adviento/g) || []) assert.equal(u, enlaces.ADVIENTO_VISIBLE, `${nombre}: el calendario, con www`);
});
