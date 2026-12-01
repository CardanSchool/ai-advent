// Monta la página: un solo HTML, sin nada externo, a partir de las piezas de `src/app`.
//   buildPage(calendario)  → el calendario de alguien, con sus 25 días dentro
//   buildPage()            → la página sin calendario: quien no puede ejecutar nada pega ahí la respuesta de su
//                            asistente. Lleva el ejemplo dentro para poder enseñarlo.
// Cada página lleva además su contenido como texto, metadatos y datos estructurados (src/app/publicar.js).
// `node src/build.mjs` regenera `docs/index.html`, `docs/ejemplo.html`, `docs/llms.txt` y `docs/sitemap.xml`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8');
const script = (code) => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`;
const json = (v) => JSON.stringify(v ?? null).replace(/</g, '\\u003c');

// El gimbal oficial como icono de pestaña (solo en la página de la herramienta y en el nuestro, ver publicar.js).
const favicon = `const FAVICON = ${JSON.stringify(`data:image/svg+xml;base64,${Buffer.from(rd('favicon.svg')).toString('base64')}`)};`;

// Las piezas que también se usan en Node, cargadas igual que en la página: una sola fuente.
const comun = new Function(`${rd('enlaces.js')}\n${favicon}\n${rd('preguntas.js')}\n${rd('publicar.js')}
  return { enlaces: { REPO, WEB, WEB_ES, PAGES, FRASE, REDES, ADVIENTO, ADVIENTO_VISIBLE, TEMARIO, PATH_ID, OTRAS, conUtm, webDesde, UTM_ORIGEN, UTM_CAMPANA, UTM_MEDIOS }, PREGUNTAS, MAS_LEJOS, PUB_HERRAMIENTA, htmlEstatico, htmlMetadatos, textoLlms, xmlSitemap,
    adviento: { DIA: ADVIENTO_DIA, DURANTE: ADVIENTO_DURANTE, DESPUES: ADVIENTO_DESPUES, linea: lineaAdviento } };`)();
export const { enlaces, PREGUNTAS: preguntas, MAS_LEJOS: masLejos, textoLlms: llmsTxt, xmlSitemap: sitemapXml, adviento } = comun;
export const ejemplo = () => JSON.parse(fs.readFileSync(path.join(here, '..', 'ejemplo', 'calendario.json'), 'utf8'));
// El ejemplo tal como se publica en GitHub Pages (docs/ejemplo.html): con su dirección y su imagen para enlaces.
export const ejemploPublicado = () => ({ ...ejemplo(), web: `${comun.enlaces.PAGES}ejemplo.html`, imagen: `${comun.enlaces.PAGES}img/ejemplo.png` });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function buildPage(calendario) {
  // Las piezas comparten ámbito: se juntan, en este orden, dentro de una sola función.
  const app = ["(() => {\n'use strict';", rd('enlaces.js'), favicon, rd('iconos.js'), rd('preguntas.js'), rd('publicar.js'), rd('validar.js'), rd('tarjeta.js'), rd('calendario.js'), rd('crear.js'), '})();'].join('\n');
  const gimbal = `data:image/svg+xml;base64,${Buffer.from(rd('gimbal-fondo.svg')).toString('base64')}`;
  return rd('shell.html')
    .replace('<!--TITLE-->', () => esc(calendario ? calendario.titulo : comun.PUB_HERRAMIENTA.titulo))
    .replace('<!--META-->', () => comun.htmlMetadatos(calendario))
    .replace('/*FONTS*/', () => rd('fonts.css'))
    .replace('/*CSS*/', () => rd('estilo.css').replace('/*GIMBAL*/none', `url("${gimbal}")`))
    .replace('<!--ESTATICO-->', () => comun.htmlEstatico(calendario))
    .replace('<!--DATOS-->', () => json(calendario))
    .replace('<!--EJEMPLO-->', () => json(calendario ? null : ejemplo()))
    .replace('<!--SCRIPTS-->', () => [script(`${rd('assets.js')}\nwindow.GIMBAL_FONDO = ${JSON.stringify(gimbal)};`), script(app)].join('\n'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const docs = path.join(here, '..', 'docs');
  fs.mkdirSync(docs, { recursive: true });
  const paginas = [comun.enlaces.PAGES, ejemploPublicado().web];
  for (const [f, txt] of [['index.html', buildPage()], ['ejemplo.html', buildPage(ejemploPublicado())], ['llms.txt', llmsTxt()], ['sitemap.xml', sitemapXml(paginas)]]) {
    fs.writeFileSync(path.join(docs, f), txt);
    console.log(`docs/${f} (${Math.round(txt.length / 1024)} KB)`);
  }
}
