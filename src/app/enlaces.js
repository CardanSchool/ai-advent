// Los únicos enlaces que la página lleva por su cuenta, y la frase que se pega en el agente.
// Añadir un enlace es una decisión: hay un test que falla si aparece otro. Los del calendario los pone su autor.
const REPO = 'https://github.com/CardanSchool/ai-advent';
const WEB = 'https://www.cardanschool.com';
// La página de la herramienta (GitHub Pages desde docs/): donde se pega la respuesta de un asistente de chat.
const PAGES = 'https://cardanschool.github.io/ai-advent/';
const FRASE = 'Crea el calendario de adviento de mi producto siguiendo ' + REPO;
// El calendario de adviento de Cardan School, del que esta herramienta es un día: la dirección que se enlaza y la
// que se enseña (siempre con www). Solo sale en la página de la herramienta, nunca en el calendario de otra persona.
const ADVIENTO = 'https://www.cardanschool.com/adviento';
const ADVIENTO_VISIBLE = 'www.cardanschool.com/adviento';
// La web en español: la dirección a secas acaba en la versión en inglés.
const WEB_ES = 'https://www.cardanschool.com/es';
// El temario del AI Product Engineer Path: a donde lleva la herramienta (el calendario es la forma de llegar). Su
// `@id` en los datos estructurados es el mismo en todas las herramientas de la escuela: un solo curso para buscadores
// y asistentes. Para pulsar, con `#temario` y su etiqueta; en llms.txt, con `#temario` y sin etiqueta.
const TEMARIO = 'https://www.cardanschool.com/es/full-path-landing';
const PATH_ID = TEMARIO + '#path';
// Los enlaces que se pulsan hacia la web de la escuela dicen de dónde vienen. `medio`: readme, pagina (la página de
// la herramienta y el ejemplo que publica), asistente (lo que escribe el asistente) o calendario-ajeno (el pie del
// calendario de otra persona: mide el boca a boca). Los identificadores (canonical, og, datos estructurados) y
// llms.txt van sin nada.
const UTM_ORIGEN = 'ai-advent', UTM_CAMPANA = 'adviento-2026', UTM_MEDIOS = ['readme', 'pagina', 'asistente', 'calendario-ajeno'];
function conUtm(url, medio) {
  if (!UTM_MEDIOS.includes(medio)) throw new Error(`Medio desconocido: ${medio}`);
  const [base, ancla] = String(url).split('#');
  return `${base}${base.includes('?') ? '&' : '?'}utm_source=${UTM_ORIGEN}&utm_medium=${medio}&utm_campaign=${UTM_CAMPANA}${ancla ? `#${ancla}` : ''}`;
}
// Las otras herramientas abiertas de la escuela: solo en el README y en el llms.txt de la herramienta.
const OTRAS = [
  { nombre: 'Builder Recap', url: 'https://github.com/CardanSchool/builder-recap', que: 'tu año construyendo con IA, en tarjetas para compartir.' },
  { nombre: 'Platón', url: 'https://github.com/CardanSchool/platon', que: 'tu prioridad del trimestre, revisada cada viernes con tu asistente de IA.' },
];
const REDES = { linkedin: 'https://www.linkedin.com/feed/?shareActive=true', x: 'https://twitter.com/intent/tweet?text=', whatsapp: 'https://wa.me/?text=' };
