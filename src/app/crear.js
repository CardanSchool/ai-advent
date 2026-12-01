// La página sin calendario dentro: quien no puede ejecutar nada trae aquí la respuesta de su asistente.
function leerJSON(id) { try { return JSON.parse(document.getElementById(id).textContent || 'null'); } catch { return null; } }
// Del texto pegado se queda con lo que va de la primera llave a la última: vale con o sin el bloque de código.
function extraerJSON(txt) {
  const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(txt.slice(a, b + 1)); } catch { return null; }
}

function pantallaCrear() {
  CAL = null; MODO = '';
  document.title = 'El calendario de adviento de tu producto · Cardan School';
  document.documentElement.style.removeProperty('--acc'); document.documentElement.style.removeProperty('--arena');
  document.documentElement.classList.remove('letra-sans'); MARCA_ABIERTA = false;
  const lk = (window.ASSETS || {}).lockupInk, ejemplo = leerJSON('ejemplo');
  const area = h('textarea', { spellcheck: 'false', 'aria-label': 'La respuesta de tu asistente', placeholder: '{ "titulo": "…", "producto": "…", "dias": [ … ] }' });
  const errores = h('div', { class: 'errores', role: 'alert' });
  const copiar = h('button', { text: 'Copiar la frase', onclick: async () => { try { await navigator.clipboard.writeText(FRASE); copiar.textContent = 'Copiada'; } catch { copiar.textContent = 'Selecciónala y cópiala a mano'; } } });
  const ver = () => {
    errores.replaceChildren();
    const cal = extraerJSON(area.value);
    if (!cal) { errores.textContent = 'No encuentro un calendario en lo que has pegado. Tiene que ser el bloque de código entero que te dio tu asistente, de la primera llave a la última.'; return; }
    const r = validarCalendario(cal);
    if (r.errores.length) {
      errores.append(h('strong', { text: `Hay ${r.errores.length} ${r.errores.length === 1 ? 'cosa' : 'cosas'} que corregir. Pégaselas a tu asistente y pídele el bloque corregido:` }),
        h('ul', null, r.errores.slice(0, 15).map((e) => h('li', { text: e }))));
      return;
    }
    cargarLogoAutor(cal.logo).then(() => iniciar(cal, 'autor', r.avisos));
  };
  // Debajo del crédito, el calendario de adviento del que la herramienta es un día (por la fecha del navegador).
  const adviento = lineaAdviento();
  $app.replaceChildren(h('main', { class: 'crear' },
    lk ? h('img', { class: 'logo', src: lk, alt: 'Cardan School · Your AI-native school' }) : null,
    h('div', { class: 'mono apagado', text: 'Una herramienta de Cardan School', style: 'margin-bottom:14px' }),
    h('h1', { text: 'El calendario de adviento de tu producto' }),
    h('p', { class: 'idea apagado', style: 'font-size:19px;margin-top:16px', text: '25 días, una idea al día, cinco minutos y una tarjeta que tu público comparte. Tu asistente lo escribe contigo; esta página lo monta en un solo archivo.' }),
    h('section', { class: 'paso' }, h('div', { class: 'mono acento', text: '1 · Pídeselo a tu asistente' }),
      h('p', { style: 'margin-top:8px', text: 'Pega esta frase en ChatGPT, Claude o el asistente que uses. Te hará unas preguntas sobre tu producto y tu público.' }),
      h('div', { class: 'frase', text: FRASE }), copiar),
    h('section', { class: 'paso' }, h('div', { class: 'mono acento', text: '2 · Trae su respuesta' }),
      h('p', { style: 'margin-top:8px', text: 'Al terminar te da un bloque de código. Pégalo aquí entero.' }),
      area, errores,
      h('div', { class: 'fila', style: 'margin-top:10px' }, h('button', { class: 'principal', text: 'Ver mi calendario', onclick: ver }),
        ejemplo ? h('button', { text: 'Ver un ejemplo', onclick: () => cargarLogoAutor(ejemplo.logo).then(() => iniciar(ejemplo, 'ejemplo')) }) : null)),
    h('section', { class: 'paso' }, h('div', { class: 'mono acento', text: '3 · Descárgalo y publícalo' }),
      h('p', { style: 'margin-top:8px', text: 'Revisas los 25 días, descargas un archivo HTML y lo subes donde quieras: tu web o cualquier servicio que sirva un archivo. Lo que pegas se queda en tu navegador: esta página no envía nada.' })),
    h('section', { class: 'paso mas-lejos' }, h('div', { class: 'mono acento', text: 'Para ir más lejos' }),
      h('p', { style: 'margin-top:8px', text: MAS_LEJOS.texto }),
      fuera(conUtm(`${TEMARIO}#temario`, 'pagina'), MAS_LEJOS.boton, 'boton principal')),
    h('footer', { class: 'pie' }, h('span', { class: 'mono', text: 'Cardan School · Your AI-native school' }),
      h('span', { class: 'fila' }, fuera(webDesde(), 'www.cardanschool.com'), fuera(REPO, 'Cómo funciona y el código')),
      h('p', { class: 'adviento' }, adviento.texto, fuera(conUtm(ADVIENTO, 'pagina'), adviento.enlace), '.'))));
  window.scrollTo(0, 0);
}

// Arranque: con un calendario dentro, se enseña; sin él, se pide.
const CAL_DATOS = leerJSON('datos');
Promise.all([cargarLogos(), cargarTipos(), cargarLogoAutor(CAL_DATOS && CAL_DATOS.logo)]).then(() => {
  const cal = CAL_DATOS;
  if (cal && validarCalendario(cal).errores.length === 0) iniciar(cal, '');
  else pantallaCrear();
});
