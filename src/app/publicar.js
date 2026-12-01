// Lo que necesita un calendario para publicarse bien, además de lo que pinta JavaScript: su contenido como texto
// (lo que leen los buscadores y los asistentes que no ejecutan JavaScript), los metadatos para la vista previa de
// los enlaces, los datos estructurados (schema.org), llms.txt y el sitemap. Una sola fuente: lo usan la orden
// (vía build.mjs) y la página, al descargar el calendario. Todo se escapa: aquí se escribe HTML como texto.
const PUB_HERRAMIENTA = {
  titulo: 'El calendario de adviento de tu producto · Cardan School',
  descripcion: 'Crea el calendario de adviento de tu producto con tu asistente de IA: 25 días, una idea al día, una práctica de cinco minutos y una tarjeta para compartir, en un solo archivo HTML. Una herramienta abierta de Cardan School.',
};
// La herramienta es el día 3 del calendario de adviento de Cardan School. La línea del pie de su página: mientras
// dura el calendario (hasta el 25/12/2026) invita a verlo; después, y sin JavaScript, queda la que no caduca.
const ADVIENTO_DIA = 3, ADVIENTO_NOMBRE = 'Calendario de adviento 2026 de Cardan School';
const ADVIENTO_DURANTE = `Día ${ADVIENTO_DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en`;
const ADVIENTO_DESPUES = 'Forma parte del calendario de adviento 2026 de Cardan School';
function lineaAdviento(hoy = new Date()) {
  const durante = hoy.getFullYear() * 10000 + (hoy.getMonth() + 1) * 100 + hoy.getDate() <= 20261225;
  return durante ? { durante, texto: `${ADVIENTO_DURANTE} `, enlace: ADVIENTO_VISIBLE } : { durante, texto: '', enlace: ADVIENTO_DESPUES };
}
// Lo de Cardan School: con `"invita": true` (o `"casa": true`, que es lo mismo sin el bloque «Haz el de tu producto»,
// para cuando el repo aún no es público) llevan el lockup, el gimbal, el icono de pestaña y el pie de la escuela.
const deCasa = (cal) => !!cal && (cal.invita === true || cal.casa === true);
// El nuestro con `casa` y sin `invita`: el repo aún no es público, así que no se enlaza.
const sinRepo = (cal) => !!cal && cal.casa === true && cal.invita !== true;
// El enlace a la web de la escuela desde una página. En lo nuestro (el calendario de la escuela, que vive en su
// propia web) es un enlace interno y va sin etiqueta. En la página de la herramienta y en el ejemplo que publica,
// «pagina». En el calendario de otra persona, «calendario-ajeno».
function webDesde(cal, esEjemplo) {
  if (deCasa(cal)) return WEB_ES;
  return conUtm(WEB_ES, !cal || esEjemplo || String(cal.web || '').startsWith(PAGES) ? 'pagina' : 'calendario-ajeno');
}
const pubEsc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pubJson = (v) => JSON.stringify(v ?? null).replace(/</g, '\\u003c');

function pubFecha(cal, n) { const [y, m, d] = cal.empieza.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n - 1)); }
const pubIso = (f) => f.toISOString().slice(0, 10);
// Solo los días con contenido: los «por desvelar» (sin título) no dejan nada suyo en la página ni junto a ella.
const pubDesvelados = (cal) => cal.dias.filter((d) => d && typeof d.titulo === 'string' && d.titulo.trim());
const pubAunNo = (cal) => `${cal.empieza ? `Empieza el ${pubFecha(cal, 1).getUTCDate()} de ${pubMes(pubFecha(cal, 1))}. ` : ''}Los días se desvelan uno a uno.`;
const pubMes = (f) => f.toLocaleDateString('es-ES', { month: 'long', timeZone: 'UTC' });
function pubRango(cal) {
  if (!cal.empieza) return '25 días';
  const a = pubFecha(cal, 1), z = pubFecha(cal, 25);
  return a.getUTCMonth() === z.getUTCMonth() ? `del ${a.getUTCDate()} al ${z.getUTCDate()} de ${pubMes(a)} de ${a.getUTCFullYear()}` : `del ${a.getUTCDate()} de ${pubMes(a)} al ${z.getUTCDate()} de ${pubMes(z)}`;
}

// ---------- El contenido como texto. Al arrancar, la página lo sustituye por el mosaico ----------
const pubFaqHtml = () => `<h2>Preguntas frecuentes</h2>\n<dl>\n${PREGUNTAS.map((q) => `<dt>${pubEsc(q.p)}</dt><dd>${pubEsc(q.r)}</dd>`).join('\n')}\n</dl>`;
function htmlEstatico(cal) {
  if (!cal) return `<main class="estatico">
<p>Una herramienta abierta de Cardan School</p>
<h1>El calendario de adviento de tu producto</h1>
<p>${pubEsc(PUB_HERRAMIENTA.descripcion)}</p>
<h2>Cómo se hace</h2>
<ol><li>Pega esta frase en tu asistente (Claude Code, ChatGPT o Claude): <code>${pubEsc(FRASE)}</code></li><li>Apruebas los 25 títulos que te propone. Es la única parada: el resto lo escribe él.</li><li>Te llevas un solo archivo HTML y lo publicas donde quieras.</li></ol>
<p><a href="ejemplo.html">Ver un ejemplo</a> · <a href="${REPO}">El repositorio en GitHub</a></p>
<h2>Para ir más lejos</h2>
<p>${pubEsc(MAS_LEJOS.texto)}</p>
<p><a href="${pubEsc(conUtm(`${TEMARIO}#temario`, 'pagina'))}">${pubEsc(MAS_LEJOS.boton)}</a></p>
${pubFaqHtml()}
<p>Una herramienta de <a href="${pubEsc(webDesde())}">Cardan School</a>.</p>
<p><a href="${pubEsc(conUtm(ADVIENTO, 'pagina'))}">${pubEsc(ADVIENTO_DESPUES)}</a>.</p>
</main>`;
  const firma = cal.autor || cal.producto, invita = cal.invita === true, dias = pubDesvelados(cal);
  return `<main class="estatico">
<p>Calendario de adviento · ${pubEsc(firma)} · ${pubEsc(pubRango(cal))}</p>
<h1>${pubEsc(cal.titulo)}</h1>
<p>${pubEsc(cal.promesa)}</p>${cal.para ? `\n<p>${pubEsc(cal.para)}</p>` : ''}
<h2>Los 25 días</h2>
${dias.length ? `<ol>
${dias.map((d) => `<li value="${d.dia}"><h3>Día ${d.dia}: ${pubEsc(d.titulo)}</h3><p>${pubEsc(d.idea)}</p></li>`).join('\n')}
</ol>` : ''}${dias.length < 25 ? `<p>${pubEsc(pubAunNo(cal))}</p>` : ''}${invita ? `
<section>
<h2>Haz el calendario de adviento de tu producto</h2>
<p>Este calendario está hecho con ai-advent, una herramienta abierta de Cardan School. Pega esta frase en tu asistente: <code>${pubEsc(FRASE)}</code></p>
<p><a href="${REPO}">El repositorio en GitHub</a></p>
${pubFaqHtml()}
</section>` : ''}
<p>${cal.enlace ? `<a href="${pubEsc(cal.enlace.url)}">${pubEsc(cal.enlace.texto)}</a> · ` : ''}${sinRepo(cal) ? `<a href="${pubEsc(webDesde(cal))}">Cardan School</a>` : `Hecho con <a href="${REPO}">ai-advent</a>, una herramienta de <a href="${pubEsc(webDesde(cal))}">Cardan School</a>.`}</p>
</main>`;
}

// ---------- Datos estructurados (schema.org) ----------
const pubPreguntasLd = () => ({ '@type': 'FAQPage', mainEntity: PREGUNTAS.map((q) => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r } })) });
const pubHerramientaLd = () => ({
  '@type': 'SoftwareApplication', name: 'ai-advent', description: PUB_HERRAMIENTA.descripcion, url: REPO, applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Cualquiera: un asistente de IA, o Node 18 o superior', inLanguage: 'es', isAccessibleForFree: true, license: 'https://opensource.org/licenses/MIT',
  publisher: { '@type': 'Organization', name: 'Cardan School', url: WEB_ES },
  mentions: { '@id': PATH_ID },
});
// El AI Product Engineer Path, a donde lleva la herramienta (mismo `@id` en todas las de la escuela) y, dentro, el
// curso que sigue a esta. Va siempre junto a la aplicación, que lo menciona.
const pubPathLd = () => {
  const org = { '@type': 'Organization', name: 'Cardan School', url: WEB_ES };
  return { '@type': 'Course', '@id': PATH_ID, name: 'AI Product Engineer Path', url: TEMARIO, inLanguage: 'es', provider: org,
    description: 'Trabaja con agentes, define productos agénticos y llévalos a producción. 4 cursos, 2 libros y unas 100 horas.',
    hasPart: [{ '@type': 'Course', name: MAS_LEJOS.curso, provider: org,
      description: 'Crear tus propios agentes en local con Claude Code: de cero a automatizar trabajo recurrente.' }] };
};
function pubDatosEstructurados(cal) {
  const grafo = [];
  // En la página de la herramienta, además, que es un día del calendario de adviento de la escuela.
  if (!cal) grafo.push({ ...pubHerramientaLd(), sameAs: PAGES, isPartOf: { '@type': 'WebPage', name: ADVIENTO_NOMBRE, url: ADVIENTO } }, pubPathLd(), pubPreguntasLd());
  else {
    const firma = cal.autor || cal.producto, invita = cal.invita === true;
    grafo.push({
      '@type': 'Course', name: cal.titulo, description: cal.promesa, inLanguage: 'es', isAccessibleForFree: true,
      provider: { '@type': 'Organization', name: firma, ...(deCasa(cal) ? { url: WEB_ES } : cal.enlace ? { url: cal.enlace.url } : {}) },
      ...(cal.web ? { url: cal.web } : {}), ...(cal.imagen ? { image: cal.imagen } : {}),
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT2H5M', ...(cal.empieza ? { startDate: pubIso(pubFecha(cal, 1)), endDate: pubIso(pubFecha(cal, 25)) } : {}) },
      syllabusSections: pubDesvelados(cal).map((d) => ({ '@type': 'Syllabus', name: `Día ${d.dia}: ${d.titulo}`, description: d.idea, timeRequired: 'PT5M' })),
    });
    if (invita) grafo.push(pubHerramientaLd(), pubPathLd(), pubPreguntasLd());
  }
  return `<script type="application/ld+json">${pubJson({ '@context': 'https://schema.org', '@graph': grafo })}</script>`;
}

// ---------- Metadatos: buscadores y vista previa de los enlaces (LinkedIn, X, WhatsApp) ----------
// Van entre dos comentarios para que la página pueda cambiarlos al descargar un calendario.
function htmlMetadatos(cal) {
  const titulo = cal ? cal.titulo : PUB_HERRAMIENTA.titulo, desc = cal ? cal.promesa : PUB_HERRAMIENTA.descripcion;
  const web = cal ? cal.web : PAGES, imagen = cal ? cal.imagen : `${PAGES}img/portada.png`, sitio = cal ? cal.autor || cal.producto : 'Cardan School';
  const m = (k, v, attr = 'property') => `<meta ${attr}="${k}" content="${pubEsc(v)}">`;
  // El gimbal en la pestaña, solo en lo de Cardan School: un calendario ajeno no lleva nuestro icono.
  const casa = !cal || deCasa(cal);
  return ['<!--meta:inicio-->',
    m('description', desc, 'name'),
    casa ? `<link rel="icon" type="image/svg+xml" href="${FAVICON}">` : '',
    web ? `<link rel="canonical" href="${pubEsc(web)}">` : '',
    m('og:type', 'website'), m('og:locale', 'es_ES'), m('og:site_name', sitio), m('og:title', titulo), m('og:description', desc),
    web ? m('og:url', web) : '',
    imagen ? [m('og:image', imagen), m('og:image:width', '1200'), m('og:image:height', '630'), m('og:image:alt', titulo)].join('\n') : '',
    m('twitter:card', imagen ? 'summary_large_image' : 'summary', 'name'), m('twitter:title', titulo, 'name'), m('twitter:description', desc, 'name'),
    imagen ? m('twitter:image', imagen, 'name') : '',
    m('theme-color', '#F2EDE6', 'name'),
    pubDatosEstructurados(cal),
    '<!--meta:fin-->'].filter(Boolean).join('\n');
}

// ---------- Junto al HTML publicado ----------
// llms.txt: un resumen en texto plano pensado para modelos (la propuesta de llmstxt.org).
function textoLlms(cal) {
  const faq = PREGUNTAS.map((q) => `### ${q.p}\n\n${q.r}`).join('\n\n');
  if (!cal) return `# ai-advent

> ${PUB_HERRAMIENTA.descripcion}

Pega esta frase en tu asistente (Claude Code, ChatGPT o Claude): «${FRASE}». Te pregunta por tu producto y tu público, te propone los 25 títulos y, cuando los apruebas, escribe los días y monta el calendario.

## Para ir más lejos: AI Product Engineer Path

${MAS_LEJOS.texto}

- [Temario del AI Product Engineer Path](${TEMARIO}#temario): sus cursos y sus libros.

## Enlaces

- [Repositorio](${REPO}): el código, con licencia MIT.
- [Instrucciones para agentes](${REPO}/blob/main/AGENTS.md): lo que hace un asistente cuando le pegan la frase.
- [Página para montar el calendario desde un chat](${PAGES})
- [Un calendario de ejemplo](${PAGES}ejemplo.html)
- [Cardan School](${WEB_ES})

ai-advent es el día ${ADVIENTO_DIA} del calendario de adviento 2026 de Cardan School, que publica una herramienta nueva cada día del 1 al 25 de diciembre de 2026: [${ADVIENTO_VISIBLE}](${ADVIENTO}).

## Preguntas frecuentes

${faq}

## Más herramientas de Cardan School

${OTRAS.map((o) => `- [${o.nombre}](${o.url}): ${o.que}`).join('\n')}
- [Calendario de adviento de Cardan School](${ADVIENTO}): cada día, una herramienta nueva en ${ADVIENTO_VISIBLE}. ai-advent es el día ${ADVIENTO_DIA}.
`;
  const firma = cal.autor || cal.producto, invita = cal.invita === true;
  return `# ${cal.titulo}

> ${cal.promesa}

Calendario de adviento de ${firma}, ${pubRango(cal)}. Cada día, una idea, una práctica de cinco minutos y una tarjeta para compartir.${cal.para ? ` ${cal.para}` : ''}

## Los 25 días

${[...pubDesvelados(cal).map((d) => `- Día ${d.dia}: ${d.titulo}. ${d.idea}`), ...(pubDesvelados(cal).length < 25 ? [pubAunNo(cal)] : [])].join('\n')}

## Enlaces

${[cal.web ? `- [El calendario](${cal.web})` : '', cal.enlace ? `- [${cal.enlace.texto}](${cal.enlace.url})` : '', sinRepo(cal) ? `- [Cardan School](${WEB_ES})` : `- [ai-advent, la herramienta con la que está hecho](${REPO})`].filter(Boolean).join('\n')}
${invita ? `\n## Haz el de tu producto\n\nPega en tu asistente: «${FRASE}».\n\n${faq}\n` : ''}`;
}
// Un sitemap con la dirección del calendario (o una lista de direcciones, como el de docs/), para sumar al del
// dominio o enlazar desde su robots.txt.
function xmlSitemap(cal) {
  const urls = Array.isArray(cal) ? cal : [cal.web];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${pubEsc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
}
