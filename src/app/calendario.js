// La página: las 25 casillas, cada día y su tarjeta. Sin red: todo vive en este archivo.
// Todo lo que viene del calendario se pinta como texto (textContent o lienzo), nunca como HTML.
const $app = document.getElementById('app');
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid);
  return e;
}
const fuera = (href, text, cls) => h('a', { href, target: '_blank', rel: 'noopener', class: cls, text });
const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'calendario';
const dos = (n) => String(n).padStart(2, '0');

let CAL = null, MODO = '', AVISOS = []; // MODO: '' (público), 'autor' (acaba de pegarlo) o 'ejemplo'
const PREVIA = /[?&]previa\b/.test(location.search);

// ---------- Lo que la persona lleva hecho: se queda en su navegador ----------
let MEM = { nombre: '', dias: {} };
const clave = () => 'adviento:' + slug(CAL.titulo);
function leerMem() {
  MEM = { nombre: '', dias: {} };
  if (MODO) return;
  try { const m = JSON.parse(localStorage.getItem(clave()) || 'null'); if (m && typeof m === 'object') MEM = { nombre: String(m.nombre || ''), dias: m.dias && typeof m.dias === 'object' ? m.dias : {} }; } catch { /* sin almacenamiento: la página funciona igual */ }
}
function guardarMem() { if (MODO) return; try { localStorage.setItem(clave(), JSON.stringify(MEM)); } catch { /* sin almacenamiento */ } }
const delDia = (n) => (MEM.dias[n] = MEM.dias[n] && typeof MEM.dias[n] === 'object' ? MEM.dias[n] : { textos: [] });
// La racha: los días que la persona ha abierto. Basta con entrar; no hay que hacer nada más. («hecho» es de antes:
// quien marcó un día como hecho también lo abrió.)
const vistos = () => Object.keys(MEM.dias).map(Number).filter((n) => n >= 1 && n <= 25 && MEM.dias[n] && (MEM.dias[n].visto || MEM.dias[n].hecho) && abierto(n)).sort((a, b) => a - b);

// ---------- Fechas: el día N se abre N-1 días después de «empieza». Sin fecha, todo abierto ----------
function fechaDe(n) { const [y, m, d] = CAL.empieza.split('-').map(Number); return new Date(y, m - 1, d + n - 1); }
const conFechas = () => !!CAL.empieza && !PREVIA && !MODO;
// Un día «por desvelar» (sin título) está cerrado siempre, aunque haya pasado su fecha: todavía no tiene nada dentro.
const desvelado = (d) => !!(d && typeof d.titulo === 'string' && d.titulo.trim());
const yaToca = (n) => !conFechas() || new Date() >= fechaDe(n);
// Antes de empezar, el día 1 está abierto como muestra: un calendario anunciado con todo cerrado no deja probar nada.
// Con `"muestra": false`, no: el día 1 se abre en su fecha, como los demás.
const abierto = (n) => desvelado(CAL.dias[n - 1]) && (yaToca(n) || (n === 1 && CAL.muestra !== false));
const corta = (f) => f.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
const larga = (f) => f.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

function iniciar(cal, modo, avisos) {
  CAL = cal; MODO = modo || ''; AVISOS = avisos || [];
  document.title = cal.titulo;
  aplicarMarca();
  leerMem(); pintar();
}
// La marca del autor: el color (premio y titular), el tono suave de las casillas (su segundo color, mezclado con el
// papel) y la letra de los titulares. El logo lo pintan la cabecera y las tarjetas.
function aplicarMarca() {
  const r = document.documentElement.style, acc = CAL.color || '#E8824D';
  r.setProperty('--acc', acc);
  // Sobre una casilla del color de acento, el texto va en blanco si se lee; si no, en tinta.
  r.setProperty('--sobre-acc', contraste(acc, '#FFFFFF') >= 3 ? '#FFFFFF' : '#1A1714');
  // El canto de cada casilla (su lado macizo, sin difuminar): el mismo color, más oscuro.
  r.setProperty('--acc-canto', mezcla(acc, '#1A1714', 0.62));
  if (CAL.color2) { r.setProperty('--arena', tonoSuave(CAL.color2)); r.setProperty('--arena-canto', mezcla(tonoSuave(CAL.color2), '#1A1714', 0.8)); }
  else { r.removeProperty('--arena'); r.removeProperty('--arena-canto'); }
  document.documentElement.classList.toggle('letra-sans', CAL.letra === 'sans');
}
function pintar() {
  const m = /^#dia-(\d{1,2})$/.exec(location.hash);
  recolocar = null;
  $app.replaceChildren(h('div', { class: 'marcas', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')));
  if (deCasa(CAL)) $app.append(h('div', { class: 'gimbal-fondo', 'aria-hidden': 'true' }));
  if (MODO || PREVIA) $app.append(barraAutor());
  const dia = m && +m[1] >= 1 && +m[1] <= 25 && abierto(+m[1]) ? +m[1] : 0;
  let v = null;
  if (dia) v = vistaDia(dia);
  else if (location.hash === '#racha') vistaRacha();
  else vistaCalendario();
  window.scrollTo(0, 0);
  // La animación de entrar solo si se llegó desde su casilla; si no, lo que quedara congelado se quita.
  if (v && DESDE === dia) entrar(v, dia); else { if (FONDO) FONDO.remove(); FONDO = null; ORIGEN = null; }
  DESDE = 0;
  if (ENCOGER) { if (!dia && location.hash !== '#racha') encoger(); else { ENCOGER.capa.remove(); ENCOGER = null; } }
}
window.addEventListener('hashchange', () => { if (CAL) pintar(); });

function barraAutor() {
  const salir = () => { history.replaceState(null, '', location.pathname + location.search); pantallaCrear(); };
  // La imagen que sale al compartir el enlace (1200 × 630): se sube junto al HTML y su dirección va en `imagen`.
  const portada = () => { const cv = document.createElement('canvas'); dibujarPortada(cv, CAL); descargarImagen(cv, 'portada.png'); };
  return h('div', { class: 'barra-autor' },
    h('span', { text: MODO === 'ejemplo' ? 'Esto es un ejemplo, con los 25 días abiertos.' : `Vista previa: así lo verá tu público. Aquí están abiertos todos los días${CAL.dias.every(desvelado) ? '' : ' escritos; los que están por desvelar siguen cerrados'}.` }),
    h('span', { class: 'fila' },
      MODO !== 'ejemplo' ? h('button', { onclick: () => { MARCA_ABIERTA = !MARCA_ABIERTA; pintar(); }, 'aria-expanded': String(MARCA_ABIERTA), text: 'Tu marca' }) : null,
      MODO !== 'ejemplo' ? h('button', { onclick: portada, text: 'Imagen para enlaces' }) : null,
      MODO !== 'ejemplo' ? h('button', { onclick: descargarCalendario, text: 'Descargar mi calendario' }) : null,
      MODO ? h('button', { onclick: salir, text: MODO === 'ejemplo' ? 'Hacer el mío' : 'Cambiarlo' }) : null),
    MARCA_ABIERTA && MODO !== 'ejemplo' ? panelMarca() : null);
}

// «Tu marca»: quien hace el calendario cambia su color, su segundo color, la letra y el logo, lo ve al momento y se
// lo lleva al descargar. Para que su asistente no lo pise al volver a montarlo, puede copiar los campos.
let MARCA_ABIERTA = false;
function panelMarca() {
  const cambiar = (k, v) => { if (v == null || v === '') delete CAL[k]; else CAL[k] = v; aplicarMarca(); pintar(); };
  const aviso = h('p', { class: 'marca-aviso', role: 'status' });
  const avisos = validarCalendario(CAL).avisos.filter((a) => /^(color|color2):/.test(a));
  if (avisos.length) aviso.textContent = avisos.join(' ');
  const color = (k, etiqueta, defecto) => h('label', { class: 'marca-campo' }, h('span', { text: etiqueta }),
    h('input', { type: 'color', value: CAL[k] || defecto, onchange: (e) => cambiar(k, e.target.value) }),
    k === 'color2' && CAL.color2 ? h('button', { class: 'suave', text: 'Quitar', onclick: () => cambiar('color2') }) : null);
  const subir = h('input', { type: 'file', class: 'oculto', accept: 'image/svg+xml,image/png,image/jpeg,image/webp', 'aria-label': 'Tu logo',
    onchange: (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      if (f.size > LOGO_MAX) { aviso.textContent = `El logo pesa más de ${LOGO_MAX / 1024} KB: usa un SVG o un PNG más pequeño.`; return; }
      const lector = new FileReader();
      lector.onload = () => { const v = String(lector.result); if (!LOGO.test(v)) { aviso.textContent = 'Ese archivo no es un SVG, PNG, JPG ni WebP.'; return; } cargarLogoAutor(v).then(() => cambiar('logo', v)); };
      lector.readAsDataURL(f);
    } });
  const campos = { color: CAL.color, color2: CAL.color2, letra: CAL.letra };
  const texto = JSON.stringify(Object.fromEntries(Object.entries(campos).filter(([, v]) => v))).slice(1, -1).replace(/,/g, ', ');
  const copiar = h('button', { class: 'suave', text: 'Copiar para tu asistente', onclick: async () => { try { await navigator.clipboard.writeText(texto); copiar.textContent = 'Copiado'; } catch { copiar.textContent = 'Selecciónalo y cópialo a mano'; } } });
  return h('div', { class: 'marca-panel' },
    h('div', { class: 'fila' },
      color('color', 'Color', '#E8824D'), color('color2', 'Segundo color', '#E7DFD3'),
      h('label', { class: 'marca-campo' }, h('span', { text: 'Letra' }),
        h('select', { onchange: (e) => cambiar('letra', e.target.value === 'serif' ? null : e.target.value) },
          h('option', { value: 'serif', selected: CAL.letra !== 'sans', text: 'Serif' }), h('option', { value: 'sans', selected: CAL.letra === 'sans', text: 'Sans' }))),
      h('span', { class: 'marca-campo' }, h('span', { text: 'Logo' }), subir, h('button', { text: CAL.logo ? 'Cambiar' : 'Subir', onclick: () => subir.click() }),
        CAL.logo ? h('button', { class: 'suave', text: 'Quitar', onclick: () => cargarLogoAutor(null).then(() => cambiar('logo')) }) : null)),
    aviso,
    h('p', { class: 'marca-nota' }, 'El color marca los días con premio y el titular; el segundo, las casillas suaves. Se ve al momento: descarga el calendario para llevártelo. Si tu asistente lo vuelve a montar, pásale esto: ',
      h('code', { text: texto || '(sin cambios)' }), ' ', texto ? copiar : null, CAL.logo ? ' (y el archivo del logo)' : ''));
}

// El titular en dos tonos: la parte que diga `acento` va en el color del calendario.
function titular() {
  const t = CAL.titulo, a = CAL.acento, i = a ? t.indexOf(a) : -1;
  return i < 0 ? h('h1', { text: t }) : h('h1', null, t.slice(0, i), h('span', { class: 'acento', text: a }), t.slice(i + a.length));
}

function pie() {
  const lk = (window.ASSETS || {}).lockupInk, firma = (window.ASSETS || {}).markOrange;
  if (deCasa(CAL)) return h('footer', { class: 'pie' },
    h('div', { class: 'fila' }, fuera(webDesde(CAL), 'www.cardanschool.com', 'mono web'), CAL.enlace ? fuera(CAL.enlace.url, CAL.enlace.texto) : null),
    firma ? h('img', { class: 'firma', src: firma, alt: '' }) : null);
  return h('footer', { class: 'pie' },
    h('div', null, CAL.enlace ? fuera(CAL.enlace.url, CAL.enlace.texto) : (CAL.autor || CAL.producto)),
    h('div', { class: 'fila' }, h('span', null, 'Hecho con ', fuera(REPO, 'ai-advent'), ', una herramienta de'),
      h('a', { href: webDesde(CAL, MODO === 'ejemplo'), target: '_blank', rel: 'noopener' }, lk ? h('img', { src: lk, alt: 'Cardan School' }) : 'Cardan School')));
}

// ---------- Las 25 casillas: un mosaico ----------
// Cada casilla ocupa según lo que lleva dentro: `tamano` 1 (una celda), 2 (dos: ancha o alta, alternando) o
// 3 (cuatro: 2 × 2). Si ningún día lo dice, el día 1 y el 25 van en grande y los hitos en mediano.
// Cerrada enseña fecha, número e icono; abierta, además, su título. Los días se colocan en orden y los pequeños
// rellenan los huecos que dejan los grandes, así que el orden visual es casi, no exactamente, el de los números.
function tamanos() {
  const alguno = CAL.dias.some((d) => d.tamano != null);
  return CAL.dias.map((d) => (alguno ? d.tamano || 1 : d.dia === 1 || d.dia === 25 ? 3 : HITOS.includes(d.dia) ? 2 : 1));
}
// El tono (`tonoDe`) y el dibujo (`iconoDe`) de cada casilla están en iconos.js: los comparte con las tarjetas.
const SVG = 'http://www.w3.org/2000/svg'; // espacio de nombres para crear el dibujo: no es un enlace ni se pide
function icono(nombre) {
  const s = document.createElementNS(SVG, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', class: 'ico', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) s.setAttribute(k, v);
  for (const d of ICONOS[nombre]) { const p = document.createElementNS(SVG, 'path'); p.setAttribute('d', d); s.append(p); }
  return s;
}
// Casilla rota (la persona ya entró en ese día): la tapa se rasga de lado a lado por la mitad y por el rasgón se lee
// lo de dentro. Dos máscaras: la tapa con su hueco y el borde blanco del papel rasgado. Cambian un poco con cada
// día, sin azar: el mismo día se rompe siempre igual.
const RUIDO = [0, 0.8, -0.5, 1, -0.9, 0.4, -0.2, 0.9, -0.7, 0.3, -1, 0.6, -0.3, 0.7, -0.8, 0.2];
function rasgon(n) {
  const r = (i) => RUIDO[(i + n * 5) % 16], ar = [], ab = [];
  for (let i = 0; i <= 20; i++) {
    // Por debajo del número (que acaba hacia el 51 % del alto en las casillas pequeñas) y hasta cerca del pie
    ar.push([i * 5, 57 + Math.sin(i * 1.3 + n) * 2.2 + r(i) * 2.2]);
    ab.push([i * 5, 86 + Math.sin(i * 1.7 + 1 + n) * 2.2 + r(i + 5) * 2.2]);
  }
  const banda = (a, b) => [[-1, a[0][1]], ...a, [101, a[20][1]], [101, b[20][1]], ...b.slice().reverse(), [-1, b[0][1]]];
  const poli = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
  const url = (d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='${SVG}' viewBox='0 0 100 100' preserveAspectRatio='none'><path fill-rule='evenodd' d='${d}'/></svg>`)}")`;
  const hueco = banda(ar, ab), fibras = banda(ar.map(([x, y]) => [x, y + 2.2]), ab.map(([x, y]) => [x, y - 2.2]));
  // La tira es la franja de tapa que se arranca al abrir; el troquel, la línea punteada del corte de arriba.
  return { tapa: url('M0 0H100V100H0Z' + poli(hueco)), borde: url(poli(hueco) + poli(fibras)), tira: url(poli(hueco)),
    troquel: 'M' + ar.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') };
}
function trazado(viewBox, clase, partes) {
  const s = document.createElementNS(SVG, 'svg');
  for (const [k, v] of Object.entries({ viewBox, class: clase, 'aria-hidden': 'true', preserveAspectRatio: clase === 'troquel' ? 'none' : 'xMidYMid meet' })) s.setAttribute(k, v);
  for (const [tag, at] of partes) { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); s.append(e); }
  return s;
}
// El candado de una casilla cerrada: cuelga de su arco y se sacude si alguien la pulsa antes de tiempo.
const candado = () => h('span', { class: 'candado', 'aria-hidden': 'true' }, trazado('0 0 42 48', 'candado-svg', [
  ['path', { d: 'M12 21V14a9 9 0 0 1 18 0v7' }], ['rect', { x: 5, y: 21, width: 32, height: 24, rx: 2, class: 'cuerpo' }],
  ['path', { d: 'M21 30v6' }], ['circle', { cx: 21, cy: 30, r: 2.2, class: 'ojo' }]]));

// Un aviso que aparece abajo un momento («Todavía no: se abre el 7 dic.»).
let $aviso = null;
function avisar(t) {
  if (!$aviso) { $aviso = h('div', { class: 'aviso', role: 'status', 'aria-live': 'polite' }); document.body.append($aviso); }
  $aviso.textContent = t; $aviso.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => $aviso.classList.remove('ver'), 2200);
}
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TABLETA = '(max-width: 960px)', MOVIL = '(max-width: 760px)', ESTRECHO = '(max-width: 360px)';
// Columnas del mosaico: las casillas no bajan de unos 150 px salvo en móvil, donde el texto va más pequeño.
const columnas = () => (window.matchMedia(ESTRECHO).matches ? 2 : window.matchMedia(MOVIL).matches ? 3 : window.matchMedia(TABLETA).matches ? 4 : 6);
let recolocar = null;
// Coloca las casillas en orden de lectura: de arriba abajo y de izquierda a derecha, el número siempre crece (quien
// busca el día de hoy lo busca en orden). Cada una va en el primer sitio libre tras la anterior; si su tamaño no cabe
// ahí, encoge (3 × 2 → 2 × 2 → 2 × 1 → una celda) en lugar de saltar y dejar un hueco. La última conserva su tamaño:
// detrás no hay nadie a quien adelantar. Los huecos que queden los ocupa una casilla que no es un día.
const FORMAS_CASILLA = { 4: [[3, 2], [2, 2], [2, 1], [1, 1]], 3: [[2, 2], [2, 1], [1, 2], [1, 1]], ancha: [[2, 1], [1, 2], [1, 1]], alta: [[1, 2], [2, 1], [1, 1]], 1: [[1, 1]] };
function colocar(celdas, ol, extra) {
  for (const r of ol.querySelectorAll('.de-relleno')) r.remove();
  const cols = columnas(), ocupado = [];
  const libre = (r, c, w, a) => { if (c + w > cols) return false; for (let i = 0; i < a; i++) for (let j = 0; j < w; j++) if ((ocupado[r + i] || [])[c + j]) return false; return true; };
  const marcar = (r, c, w, a) => { for (let i = 0; i < a; i++) { ocupado[r + i] = ocupado[r + i] || Array(cols).fill(false); for (let j = 0; j < w; j++) ocupado[r + i][c + j] = true; } };
  let medianas = 0, cursor = 0;
  celdas.forEach((cel, k) => {
    const formas = FORMAS_CASILLA[cel.t === 2 ? (medianas++ % 2 === 0 ? 'ancha' : 'alta') : cel.t] || FORMAS_CASILLA[1];
    const ultima = k === celdas.length - 1;
    let p = cursor;
    while ((ocupado[Math.floor(p / cols)] || [])[p % cols]) p++;
    let sitio = null;
    if (ultima) { const [w0, a0] = formas[0], w = Math.min(w0, cols); for (let q = p; !sitio; q++) if (libre(Math.floor(q / cols), q % cols, w, a0)) sitio = [Math.floor(q / cols), q % cols, w, a0]; }
    else { const r = Math.floor(p / cols), c = p % cols, f = formas.map(([w, a]) => [Math.min(w, cols), a]).find(([w, a]) => libre(r, c, w, a)) || [1, 1]; sitio = [r, c, ...f]; }
    const [r, c, w, a] = sitio;
    marcar(r, c, w, a); cursor = r * cols + c + 1;
    cel.li.style.gridColumn = `${c + 1} / span ${w}`; cel.li.style.gridRow = `${r + 1} / span ${a}`;
    // La casilla se viste según lo que ocupa de verdad (si encogió, como su tamaño nuevo).
    const cl = cel.li.firstChild.classList, t = w >= 3 && a === 2 ? 4 : w === 2 && a === 2 ? 3 : w * a === 2 ? 2 : 1;
    cl.remove('t2', 't3', 't4'); if (t > 1) cl.add(`t${t}`); if (t === 4) cl.add('t3');
    cl.toggle('alta', a === 2 && w === 1);
  });
  // Huecos: cada tramo libre de una fila. El primero que tenga dos celdas o más lleva la casilla de la racha.
  // Los tramos iguales de filas seguidas se juntan en una sola pieza.
  const tramos = [];
  ocupado.forEach((fila, r) => {
    for (let c = 0; c < cols; c++) {
      if (fila[c]) continue;
      let w = 1; while (c + w < cols && !fila[c + w]) w++;
      const arriba = tramos.find((t) => t.c === c && t.w === w && t.r + t.a === r);
      if (arriba) arriba.a++; else tramos.push({ r, c, w, a: 1 });
      c += w - 1;
    }
  });
  let puesta = false;
  for (const t of tramos) {
    const usar = !puesta && t.w * t.a >= 2 && extra;
    if (usar) puesta = true;
    ol.append(h('li', { class: 'de-relleno', 'aria-hidden': usar ? null : 'true', style: `grid-column: ${t.c + 1} / span ${t.w}; grid-row: ${t.r + 1} / span ${t.a}` }, usar ? extra() : h('div', { class: 'casilla hueco' })));
  }
  ol.style.setProperty('--cols', cols);
  const hueco = parseFloat(getComputedStyle(ol).columnGap) || 0;
  ol.style.setProperty('--lado', `${Math.max(60, (ol.clientWidth - hueco * (cols - 1)) / cols)}px`);
}
if (window.ResizeObserver) new ResizeObserver(() => { if (recolocar) recolocar(); }).observe($app);
else for (const q of [TABLETA, MOVIL, ESTRECHO]) window.matchMedia(q).addEventListener('change', () => { if (recolocar) recolocar(); });

function vistaCalendario() {
  const vs = vistos();
  let hoy = 0;
  if (conFechas()) { for (let n = 25; n >= 1; n--) if (abierto(n)) { hoy = n; break; } }
  else for (let n = 1; n <= 25; n++) if (abierto(n) && !vs.includes(n)) { hoy = n; break; }
  if (vs.includes(hoy)) hoy = 0;
  const sinEmpezar = conFechas() && new Date() < fechaDe(1), muestra = sinEmpezar && abierto(1);
  // «Hoy» solo tiene sentido con fechas de verdad: sin fecha, o en la vista previa, el día que toca es el siguiente
  // sin abrir. Los textos fijos van sin tú ni vos: el calendario puede estar escrito en cualquier variante.
  const sinHoy = !conFechas(), etiHoy = sinEmpezar ? 'Muestra' : sinHoy ? (vs.length ? 'Siguiente' : 'Para empezar') : 'Hoy';
  const mes = (f) => f.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
  let rango = '25 días';
  if (CAL.empieza) {
    const a = fechaDe(1), z = fechaDe(25);
    rango = a.getMonth() === z.getMonth() ? `Del ${a.getDate()} al ${z.getDate()} · ${a.toLocaleDateString('es-ES', { month: 'long' })} ${a.getFullYear()}` : `Del ${corta(a)} al ${corta(z)}`;
  }
  // Espacios duros: cada trozo va entero en su línea (en el móvil no queda «día» solo abajo).
  const duro = (t) => t.replace(/ /g, '\u00A0');
  const estado = sinEmpezar ? `${duro(`Empieza el ${larga(fechaDe(1))}`)} · ${duro(muestra ? 'el día 1 ya está abierto' : 'un día cada día')}`
    : vs.length ? `${vs.length} de 25 abiertos` : '25 días · cinco minutos al día';

  const casa = deCasa(CAL), lk = (window.ASSETS || {}).lockupInk;
  $app.append(h('header', { class: 'cab' },
    !casa && CAL.logo ? h('div', { class: 'cab-marca' }, h('img', { class: 'logo-autor', src: CAL.logo, alt: CAL.autor || CAL.producto, onerror: (e) => e.target.remove() }), h('span', { class: 'mono apagado', text: rango })) : null,
    casa && lk ? h('div', { class: 'cab-marca' }, h('a', { href: webDesde(CAL), target: '_blank', rel: 'noopener' }, h('img', { src: lk, alt: 'Cardan School · Your AI-native school' })), h('span', { class: 'mono apagado', text: rango })) : null,
    casa || CAL.logo ? h('div', { class: 'cab-linea mono apagado' }, h('span', { text: 'Calendario de adviento' }), h('span', { class: 'en-movil', text: rango }))
      : h('div', { class: 'cab-linea mono' }, h('span', { class: 'acento punto', text: rango }), h('span', { class: 'apagado', text: `Calendario de adviento · ${CAL.producto}` })),
    titular(),
    h('p', { class: 'promesa', text: CAL.promesa }),
    CAL.para ? h('p', { class: 'para', text: CAL.para }) : null,
    h('div', { class: 'progreso' },
      hoy && !vs.length ? h('a', { class: 'boton principal', href: `#dia-${hoy}`, onclick: (e) => abrirDesde(e, hoy), text: muestra ? 'Probar el día 1' : sinHoy ? 'Empezar por el día 1' : 'Abrir el de hoy' }) : null,
      vs.length ? h('a', { class: 'boton', href: '#racha', text: 'Ver mi racha' }) : null,
      h('span', { class: 'mono apagado', text: estado }))));

  if (MODO === 'autor' && AVISOS.length) $app.append(h('div', { class: 'avisos' },
    h('strong', { text: `${AVISOS.length} ${AVISOS.length === 1 ? 'cosa' : 'cosas'} que conviene mirar antes de publicarlo:` }),
    h('ul', null, AVISOS.map((a) => h('li', { text: a })))));

  // Tres estados. Cerrada: apagada, con candado y el tipo del día; si se pulsa, el candado se sacude. Lista: la línea
  // de troquel y una lengüeta que asoma; al pulsarla se arranca la tira y se entra en el día. Rota: ya se entró.
  const ts = tamanos();
  const celdas = CAL.dias.map((d, i) => {
    const n = d.dia, t = ts[i], abre = abierto(n), rota = abre && vs.includes(n), hecha = rota && !!(MEM.dias[n] && MEM.dias[n].hecho);
    const est = !abre ? 'cerrada' : rota ? 'rota' : 'lista';
    const pronto = !abre && yaToca(n); // le toca, pero aún no está desvelado
    const eti = !abre ? (pronto ? 'Pronto' : CAL.empieza ? mes(fechaDe(n)) : 'Día') : n === hoy ? etiHoy : CAL.empieza ? mes(fechaDe(n)) : 'Día';
    const clases = `casilla tono-${tonoDe(d)}${t > 1 ? ` t${t}` : ''}${t === 4 ? ' t3' : ''} ${est}${hecha ? ' hecha' : ''}${n === hoy ? ' hoy' : ''}${abre && d.regalo ? ' con-regalo' : ''}`;
    const tit = abre ? (esDeRegalo(d) ? d.regalo.titulo : d.titulo) : '';
    const cara = () => [h('span', { class: 'eti', text: hecha ? 'Hecho' : rota ? 'Abierto' : `${eti}${abre && d.regalo ? ' · regalo' : ''}` }), h('span', { class: 'num', text: dos(n) }),
      abre ? h('span', { class: 'tit', text: tit }) : null, icono(hecha ? 'hecho' : esDeRegalo(d) ? 'regalo' : iconoDe(CAL, d))];
    const estilo = `--i:${i}`;
    if (!abre) {
      const cuando = pronto ? 'muy pronto' : CAL.empieza ? `se abre el ${corta(fechaDe(n))}` : 'todavía no';
      const no = (e) => {
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault(); const c = e.currentTarget; c.classList.remove('no'); void c.offsetWidth; c.classList.add('no');
        avisar(pronto ? `Muy pronto: el día ${n} está a punto de desvelarse.` : CAL.empieza ? `Todavía no: se abre el ${corta(fechaDe(n))}.` : 'Todavía no.');
      };
      return { t, li: h('li', null, h('div', { class: clases, style: estilo, role: 'button', tabindex: '0', 'aria-label': `Día ${n}${d.tipo ? `, ${d.tipo}` : ''}: ${cuando}`, onclick: no, onkeydown: no },
        cara(), d.tipo ? h('span', { class: 'tipo', text: d.tipo }) : null, candado())) };
    }
    // Lista y rota llevan las mismas capas: el papel de dentro con el título, el borde blanco del rasgón, la tapa y la
    // tira que se arranca. En la lista la tapa está entera y la tira escondida.
    const m = rasgon(n);
    const capas = [h('span', { class: 'dentro' }, h('span', { class: 'texto' }, h('span', { class: 'tit', text: tit }))),
      h('span', { class: 'borde' }), h('span', { class: 'tapa' }, cara()), h('span', { class: 'tira', 'aria-hidden': 'true' }, cara()),
      rota ? null : trazado('0 0 100 100', 'troquel', [['path', { d: m.troquel }]]), rota ? null : h('span', { class: 'lengueta', 'aria-hidden': 'true' })];
    return { t, li: h('li', null, h('a', { class: clases, href: `#dia-${n}`, style: `${estilo};--tapa:${m.tapa};--borde:${m.borde};--tira:${m.tira}`,
      onclick: (e) => abrirDesde(e, n), 'aria-label': `Día ${n}: ${tit}${d.regalo ? ', con regalo' : ''}${hecha ? ', hecho' : rota ? ', abierto' : ''}` }, capas)) };
  });
  const ol = h('ol', { class: 'casillas' }, celdas.map((c) => c.li));
  inclinar(ol);
  // La casilla que ocupa el hueco del final: la racha, el día de hoy o, antes de empezar, cuándo empieza.
  const extra = () => (vs.length ? h('a', { class: 'casilla de-racha', href: '#racha' }, h('span', { class: 'eti', text: 'Tu racha' }), h('span', { class: 'frase', text: `${vs.length} de 25` }))
    : hoy ? h('a', { class: 'casilla de-racha', href: `#dia-${hoy}`, onclick: (e) => abrirDesde(e, hoy) }, h('span', { class: 'eti', text: sinEmpezar ? 'Para probar' : etiHoy }), h('span', { class: 'frase', text: sinEmpezar || (sinHoy && hoy === 1) ? 'Empezar por el día 1.' : sinHoy ? `Seguir por el día ${hoy}.` : 'La casilla de hoy.' }))
      : sinEmpezar ? h('div', { class: 'casilla de-racha' }, h('span', { class: 'eti', text: 'Empieza' }), h('span', { class: 'frase', text: `El ${larga(fechaDe(1))}.` }))
        : h('div', { class: 'casilla hueco' }));
  $app.append(ol);
  recolocar = () => colocar(celdas, ol, extra); recolocar();
  if (CAL.invita === true) $app.append(invitacion());
  $app.append(pie());
}

// Abrir una casilla lista: se arranca la tira (cae girando) y después se entra en el día. Si ya estaba rota, o la
// persona pide menos movimiento, se entra directo. Con Ctrl, Cmd o el botón central, el navegador hace lo suyo.
function abrirDesde(e, n) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const c = $app.querySelector(`.casillas a.casilla[href="#dia-${n}"]`);
  const ir = () => {
    // Para «se parte la pantalla»: dónde estaba la casilla y el calendario congelado detrás.
    if (c && !quieto() && document.body.animate) { ORIGEN = c.getBoundingClientRect(); FONDO = congelar(false); }
    DESDE = n; location.hash = `#dia-${n}`;
  };
  if (!c || quieto() || !c.classList.contains('lista')) return ir();
  c.classList.add('rasgando', 'rota'); c.classList.remove('lista');
  setTimeout(ir, 760);
}
let DESDE = 0; // el día al que se entra desde su casilla (con animación)

// Inclinación con el ratón (solo en escritorio): la casilla se ladea hacia donde está el puntero.
function inclinar(ol) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let ultima = null;
  const soltar = () => { if (ultima) { ultima.style.removeProperty('--rx'); ultima.style.removeProperty('--ry'); } ultima = null; };
  ol.addEventListener('mousemove', (e) => {
    const c = e.target.closest('a.casilla');
    if (c !== ultima) soltar();
    if (!c || quieto()) return;
    ultima = c;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    c.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`); c.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
  });
  ol.addEventListener('mouseleave', soltar);
}


// «Haz el de tu producto»: solo si el calendario lo pide con `"invita": true`. Convierte la página en la landing
// de la herramienta: arriba el calendario, abajo la frase y el repo.
function invitacion() {
  const copiar = h('button', { text: 'Copiar la frase', onclick: async () => { try { await navigator.clipboard.writeText(FRASE); copiar.textContent = 'Copiada'; } catch { copiar.textContent = 'Selecciónala y cópiala a mano'; } } });
  return h('section', { class: 'invita', 'aria-labelledby': 'invita-t' },
    h('div', { class: 'mono', text: 'Una herramienta abierta' }),
    h('h2', { id: 'invita-t', text: 'Haz el calendario de tu producto' }),
    h('p', { text: 'Este calendario está hecho con ai-advent. Pega esta frase en tu asistente: te pregunta por tu producto y tu público, te propone los 25 días y te deja el tuyo en un solo archivo.' }),
    h('div', { class: 'frase', text: FRASE }),
    h('div', { class: 'fila' }, copiar, fuera(REPO, 'Ver el repo en GitHub', 'boton')),
    h('ol', { class: 'tres' },
      h('li', null, h('strong', { text: 'Pegas la frase.' }), ' En Claude Code, en ChatGPT o en el asistente que uses.'),
      h('li', null, h('strong', { text: 'Apruebas los 25 títulos.' }), ' Es la única parada: el resto lo escribe él.'),
      h('li', null, h('strong', { text: 'Publicas un archivo.' }), ' Sin cuentas ni servidor: lo subes donde quieras.')),
    h('div', { class: 'faq' }, h('h3', { class: 'mono', text: 'Preguntas frecuentes' }),
      PREGUNTAS.map((q) => h('details', null, h('summary', { text: q.p }), h('p', { text: q.r })))));
}

// ---------- Compartir una tarjeta (la de un día o la racha) ----------
// Descargar la imagen y compartir en LinkedIn, lo principal; copiarla, el menú del móvil y el texto, como extras.
function acciones(cv, archivo, texto) {
  const estado = h('p', { class: 'estado', role: 'status', 'aria-live': 'polite' });
  const di = (t) => { estado.textContent = t; };
  const puedeCopiar = !!(navigator.clipboard && window.ClipboardItem), puedeCompartir = !!(navigator.canShare && navigator.share);
  return h('div', null,
    h('div', { class: 'fila' },
      h('button', { class: 'principal', text: 'Descargar la imagen', onclick: async () => di(await descargarImagen(cv, archivo) ? 'Imagen descargada.' : 'No he podido crear la imagen.') }),
      fuera(REDES.linkedin, 'Compartir en LinkedIn', 'boton')),
    h('div', { class: 'fila', style: 'margin-top:8px' },
      puedeCompartir ? h('button', { class: 'suave', text: 'Compartir…', onclick: async () => { if (await compartirImagen(cv, archivo, texto())) di('Compartida.'); } }) : null,
      puedeCopiar ? h('button', { class: 'suave', text: 'Copiar la imagen', onclick: async () => di(await copiarImagen(cv) ? 'Imagen copiada: pégala en tu publicación.' : 'Este navegador no deja copiar imágenes. Descárgala.') }) : null,
      h('button', { class: 'suave', text: 'Copiar el texto', onclick: async () => { try { await navigator.clipboard.writeText(texto()); di('Texto copiado.'); } catch { di(texto()); } } })),
    h('p', { class: 'apagado', style: 'font-size:13.5px;margin:10px 0 0', text: 'En LinkedIn, la imagen se añade a la publicación: descárgala o cópiala antes.' }),
    estado);
}
// La dirección que se comparte: la de esta página si está publicada; si no, la del autor.
// La dirección que se enseña (textos para compartir). `direccion` manda sobre `web` cuando la dirección pública es un
// atajo que redirige a la real: `web` queda para canonical, og y sitemap, y no se ve.
const direccion = () => CAL.direccion || CAL.web || (/^https?:/.test(location.protocol) ? location.origin + location.pathname : (CAL.enlace && CAL.enlace.url) || '');

// Arriba en un día y en la racha: volver a las casillas y, a la derecha, de quién es.
function cabeceraInterior() {
  const lk = (window.ASSETS || {}).lockupInk;
  return h('div', { class: 'cab-marca interior' }, h('a', { class: 'volver mono', href: '#', text: '← Las 25 casillas' }),
    deCasa(CAL) && lk ? h('a', { href: webDesde(CAL), target: '_blank', rel: 'noopener' }, h('img', { src: lk, alt: 'Cardan School · Your AI-native school' }))
      : h('span', { class: 'mono apagado', text: CAL.autor || CAL.producto }));
}

// ---------- Un día ----------
// Arriba, la mitad de arriba de la tapa, que se queda de cabecera: el color de la casilla, el número enorme, el título
// y el borde rasgado. Debajo, el papel de dentro en retícula: la idea, por qué importa, la práctica, lo que se copia,
// «Compártelo» (una tarjeta ya hecha) y un adelanto de mañana. Nada obliga a hacer nada.
// Un día «de regalo» (el regalo trae `titulo`): la cabecera es del regalo, que va primero; la lección va después.
const esDeRegalo = (d) => !!(d.regalo && typeof d.regalo.titulo === 'string' && d.regalo.titulo.trim());
const tituloDe = (d) => (esDeRegalo(d) ? d.regalo.titulo : d.titulo);
// El rasgón de la cabecera, en px desde su borde de abajo (así no se deforma cuando la cabecera cambia de alto). El
// mismo dibujo sirve para la cabecera y para la pieza que cae al partirse la pantalla.
const dientes = (n) => Array.from({ length: 26 }, (_, i) => Math.max(0, Math.min(18, 8 + Math.sin(i * 1.3 + n) * 5 + RUIDO[(i + n * 5) % 16] * 5)));
function clipsCab(n) {
  const a = dientes(n), xs = a.map((_, i) => i * 4);
  const borde = (k) => xs.map((x, i) => `${x}% calc(100% - ${Math.max(0, a[i] - k).toFixed(1)}px)`).reverse().join(', ');
  return { cara: `polygon(0 0, 100% 0, ${borde(0)})`, fibra: `polygon(0 0, 100% 0, ${borde(-4)})`,
    pieza: `polygon(${xs.map((x, i) => `${x}% ${(18 - a[i]).toFixed(1)}px`).join(', ')}, 100% 100%, 0 100%)` };
}
let DIA = 0; // el día que se está viendo

function vistaDia(n) {
  const d = CAL.dias[n - 1], mem = delDia(n), deRegalo = esDeRegalo(d), k = clipsCab(n);
  DIA = n;
  // Entrar en un día rompe su casilla en el calendario y suma a la racha (en la vista previa y en el ejemplo no se guarda).
  if (!mem.visto) { mem.visto = true; guardarMem(); }
  const cab = h('header', { class: `cab-dia tono-${tonoDe(d)}`, style: `--clip-cara:${k.cara};--clip-fibra:${k.fibra}` },
    h('div', { class: 'fibra' }), h('div', { class: 'cara' }),
    h('div', { class: 'marco' },
      h('div', { class: 'meta' }, h('a', { class: 'volver', href: '#', onclick: volver, text: '← Calendario' }),
        h('span', { class: 'mono', text: `Día ${dos(n)} de 25${CAL.empieza ? ` · ${corta(fechaDe(n))}` : ''}` }), icono(deRegalo ? 'regalo' : iconoDe(CAL, d))),
      h('div', { class: 'num-dia', 'aria-hidden': 'true', text: dos(n) }),
      h('div', { class: 'tit-dia' }, h('span', { class: 'mono', text: deRegalo ? 'Tu regalo de hoy' : d.tipo || `Día ${n}` }), h('h1', { text: tituloDe(d) }))));
  const seccion = (rotulo, ...kids) => h('section', { class: 'seccion' }, h('div', { class: 'mono rotulo', text: rotulo }), h('div', { class: 'cuerpo' }, kids));
  const regalo = () => h('div', { class: 'regalo' }, h('p', { text: d.regalo.texto }), d.regalo.url ? fuera(d.regalo.url, 'Abrir el regalo', 'boton') : null);
  const hoja = h('div', { class: 'hoja' },
    deRegalo ? seccion('Tu regalo', regalo()) : null,
    seccion(deRegalo ? 'Y además' : 'La idea', deRegalo ? h('h2', { class: 'mas', text: d.titulo }) : null, h('p', { class: 'idea', text: d.idea }),
      d.enlace ? h('div', { class: 'fila' }, fuera(d.enlace.url, d.enlace.texto, 'boton principal')) : null),
    d.origen ? seccion('De quién es', deQuien(d.origen)) : null,
    d.porque ? seccion('Por qué importa', h('p', { class: 'porque', text: d.porque })) : null,
    seccion(rotuloPractica(d), h('ol', { class: 'pasos' }, d.practica.map((p) => h('li', { text: p })))),
    d.copiar ? seccion('Para copiar', bloqueCopiar(d.copiar)) : null,
    d.mejora ? seccion('Mejóralo tú', mejoralo(d.mejora)) : null,
    d.regalo && !deRegalo ? seccion('Regalo de hoy', regalo()) : null,
    HITOS.includes(n) && CAL.enlace ? seccion(n === 25 ? 'Para seguir' : 'Para ir más lejos', h('div', { class: 'hito' }, h('p', { text: n === 25 ? 'Has llegado al final del calendario.' : `Llevas ${n} días.` }), fuera(CAL.enlace.url, CAL.enlace.texto, 'boton'))) : null,
    seccion('Compártelo', compartelo(d, n, mem)),
    seccion('Mañana', manana(n)));
  const vista = h('div', { class: 'vista-dia' }, cab, hoja);
  $app.append(vista, pie());
  return { vista, cab };
}
// ---- Mejóralo tú y De quién es ----
// Dos bloques del calendario de Cardan School (como `invita`, no están en AGENTS.md). Todo se pinta como texto.
// «Mejóralo tú» (`mejora`): la herramienta del día es abierta y cualquiera puede proponerle un cambio. Va debajo de
// «Para copiar». La nota del curso de Git solo sale en lo nuestro y con el enlace del calendario (el del temario).
// «De quién es» (`origen`): en un día que regala un repo ajeno, quién lo hizo y qué se comprobó. Va antes del porqué.
// rellenar-plantilla.mjs copia este bloque tal cual a la página de la web: tiene que valerse por sí mismo.
const REPO_GITHUB = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/;
function mejoralo(m) {
  return h('div', { class: 'mejoralo' },
    h('p', { text: `${m.nombre} es de código abierto: cualquiera puede proponerle cambios. Si al usarlo se te ocurre una mejora, díselo a tu asistente:` }),
    h('p', { class: 'frase-asistente', text: `«Quiero proponer una mejora a ${m.nombre}»` }),
    h('p', { text: 'Te ayuda a preparar tu primer pull request (la forma de proponer un cambio en el proyecto de otra persona) y no envía nada sin que lo veas. Necesitas una cuenta de GitHub.' }),
    REPO_GITHUB.test(m.repo) ? h('div', { class: 'fila' }, fuera(m.repo, 'Ver el código', 'boton')) : null,
    deCasa(CAL) && CAL.enlace ? h('p', { class: 'nota-temario' }, '¿Nunca has hecho un pull request? Está en el curso «Git, GitHub y Second Brain». ',
      fuera(CAL.enlace.url, 'Ver el temario', 'enlace-discreto')) : null);
}
function deQuien(o) {
  return h('div', { class: 'ficha-repo' },
    h('div', { class: 'mono repo', text: o.repo }),
    h('dl', null, (Array.isArray(o.filas) ? o.filas : []).flatMap(([k, v]) => [h('dt', { text: k }), h('dd', { text: v })])),
    o.revisado ? h('p', { class: 'revisado', text: o.revisado }) : null);
}
// ---- fin de Mejóralo tú y De quién es ----
function bloqueCopiar(c) {
  const b = h('button', { text: 'Copiar', onclick: async () => { try { await navigator.clipboard.writeText(c.texto); b.textContent = 'Copiado'; } catch { b.textContent = 'Selecciónalo y cópialo a mano'; } } });
  return h('div', { class: 'copiar' }, h('div', { class: 'mono', text: c.rotulo }), h('pre', { text: c.texto, tabindex: '0', 'aria-label': c.rotulo }), b);
}

// «Compártelo»: la tarjeta ya hecha con lo que le dimos. Si el día trae `tarjeta` (la de rellenar, de antes), la
// persona puede escribir en ella; si no, nadie escribe nada.
function compartelo(d, n, mem) {
  const archivo = `dia-${dos(n)}-${slug(CAL.producto)}.png`;
  const texto = () => `Día ${n} de 25 · ${tituloDe(d)}. ${CAL.titulo}${direccion() ? ' ' + direccion() : ''}`;
  const cv = h('canvas', { width: 1080, height: 1350, role: 'img', 'aria-label': `La tarjeta del día ${n}: ${tituloDe(d)}` });
  if (!d.tarjeta) {
    requestAnimationFrame(() => dibujarTarjetaAuto(cv, CAL, d));
    return h('div', { class: 'compartelo' }, h('div', null, h('p', { text: 'Si te ha servido, pásalo. La tarjeta ya está hecha.' }), acciones(cv, archivo, texto)), cv);
  }
  const t = d.tarjeta, huecos = HUECOS[t.forma], ejemplo = t.ejemplo == null ? [] : (Array.isArray(t.ejemplo) ? t.ejemplo : [t.ejemplo]);
  let pendiente = 0;
  const redibujar = () => { cancelAnimationFrame(pendiente); pendiente = requestAnimationFrame(() => dibujarTarjeta(cv, CAL, d, { textos: mem.textos, nombre: MEM.nombre })); };
  const campos = [];
  for (let i = 0; i < huecos.n; i++) {
    const rotulo = t.forma === 'dos' ? t.etiquetas[i] : t.forma === 'lista' ? `Línea ${i + 1}` : 'Tu respuesta';
    const inp = h('input', { type: 'text', maxlength: huecos.max, value: mem.textos[i] || '', placeholder: ejemplo[i] ? `P. ej.: ${ejemplo[i]}` : '', 'aria-label': rotulo, autocomplete: 'off',
      oninput: (e) => { mem.textos[i] = e.target.value; guardarMem(); redibujar(); } });
    campos.push(t.forma === 'frase' || t.forma === 'sello' ? inp : h('div', null, h('label', { class: 'mono apagado', text: rotulo }), inp));
  }
  const nombre = h('input', { type: 'text', maxlength: 24, value: MEM.nombre, autocomplete: 'off', id: 'nombre', oninput: (e) => { MEM.nombre = e.target.value; guardarMem(); redibujar(); } });
  redibujar();
  return h('div', { class: 'compartelo' },
    h('div', null, h('p', { class: 'pregunta', text: d.pregunta }), campos,
      h('label', { class: 'mono apagado', for: 'nombre', text: 'Tu nombre (opcional)' }), nombre,
      h('p', { class: 'apagado', style: 'font-size:13px;margin:12px 0 16px', text: 'Lo escrito se queda en este navegador.' }), acciones(cv, archivo, texto)), cv);
}

// «Mañana»: un adelanto del día siguiente, sin desvelar su título, para que quieran volver.
const TIPO_EN_FRASE = { herramienta: 'una herramienta', consejo: 'un consejo', regalo: 'un regalo', 'navideño': 'algo para estas fiestas', juego: 'un juego', reto: 'un reto' };
function manana(n) {
  if (n >= 25) return h('div', null, h('p', { class: 'idea', text: 'Este era el último. Gracias por abrir los 25.' }), h('a', { class: 'boton', href: '#racha', text: 'Ver mi racha' }));
  const s = CAL.dias[n], ab = abierto(n + 1), tipo = String(s.tipo || '').trim(), conocido = TIPO_EN_FRASE[tipo.toLocaleLowerCase('es')];
  const frase = conocido ? `Mañana, ${conocido}.` : tipo ? `Mañana: ${tipo.toLocaleLowerCase('es')}.` : 'Mañana, algo nuevo.';
  const cuando = ab ? `Ya está abierto: el día ${n + 1}` : !CAL.empieza ? `El día ${n + 1}` : yaToca(n + 1) ? 'Muy pronto' : `Se abre el ${larga(fechaDe(n + 1))}`;
  return h(ab ? 'a' : 'div', { class: `manana tono-${tonoDe(s)}${ab ? '' : ' cerrada'}`, href: ab ? `#dia-${n + 1}` : null },
    h('span', { class: 'mini-num', 'aria-hidden': 'true', text: dos(n + 1) }),
    h('div', null, h('span', { class: 'mono', text: cuando }), h('p', { class: 'frase', text: frase })),
    ab ? null : candado());
}

// ---------- Entrar y volver: «se parte la pantalla» ----------
// Al entrar desde una casilla: la tapa crece desde la casilla hasta llenar la pantalla, se parte por el rasgón (la
// mitad de arriba se queda de cabecera y la de abajo cae) y aparece la hoja. Mientras, el calendario se queda
// congelado detrás (FONDO). Al volver, la página se encoge hasta su casilla. Con menos movimiento, se entra directo.
let FONDO = null, ORIGEN = null, ENCOGER = null;
function congelar(encima) {
  const capa = h('div', { class: `congelado${encima ? ' encima' : ''}`, 'aria-hidden': 'true' });
  const copia = h('div', { class: 'app-copia', style: `transform: translateY(${-window.scrollY}px)` });
  copia.append(...$app.childNodes); capa.append(copia); document.body.append(capa);
  return capa;
}
const recorte = (r, w, f0 = 0, f1 = 1) => `inset(${(r.top + r.height * f0 - w.top).toFixed(0)}px ${(w.right - r.right).toFixed(0)}px ${(w.bottom - r.top - r.height * f1).toFixed(0)}px ${(r.left - w.left).toFixed(0)}px)`;
function entrar({ vista, cab }, n) {
  const fondo = FONDO, r = ORIGEN; FONDO = null; ORIGEN = null;
  const fin = () => { if (fondo) fondo.remove(); vista.classList.remove('entrando'); };
  if (!r || quieto() || !vista.animate) return fin();
  vista.classList.add('entrando'); cab.classList.add('sin-trans', 'llena');
  const w = vista.getBoundingClientRect();
  vista.animate([{ clipPath: recorte(r, w) }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.3,1)' }).onfinish = () => {
    if (fondo) fondo.remove();
    const corte = Math.round(window.innerHeight * 0.62);
    const pieza = h('div', { class: `pieza tono-${tonoDe(CAL.dias[n - 1])}`, 'aria-hidden': 'true', style: `--clip-pieza:${clipsCab(n).pieza};top:${corte - 18}px` });
    document.body.append(pieza);
    cab.style.height = `${corte}px`; cab.classList.remove('llena'); void cab.offsetHeight; cab.classList.remove('sin-trans');
    setTimeout(() => {
      cab.style.height = '';
      pieza.animate([{ transform: 'none' }, { transform: `translateY(${window.innerHeight * 0.55}px) rotate(3deg)`, opacity: 0.6 }], { duration: 700, easing: 'cubic-bezier(.55,0,.75,.4)' }).onfinish = () => pieza.remove();
      setTimeout(fin, 380);
    }, 90);
  };
}
function volver(e) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (!quieto() && document.body.animate) ENCOGER = { capa: congelar(true), n: DIA };
  location.hash = '#';
}
function encoger() {
  const { capa, n } = ENCOGER; ENCOGER = null;
  const c = $app.querySelector(`.casillas a.casilla[href="#dia-${n}"]`);
  if (!c) return capa.remove();
  c.scrollIntoView({ block: 'center' });
  const r = c.getBoundingClientRect(), w = capa.getBoundingClientRect();
  capa.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: recorte(r, w, 0.57, 0.86) }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).onfinish = () => capa.remove();
}

// ---------- La racha ----------
function vistaRacha() {
  const hs = vistos();
  const cv = h('canvas', { width: 1080, height: 1350, role: 'img', 'aria-label': `Tu racha: ${hs.length} de 25` });
  const redibujar = () => dibujarRacha(cv, CAL, hs, MEM.nombre);
  const nombre = h('input', { type: 'text', maxlength: 24, value: MEM.nombre, autocomplete: 'off', id: 'nombre', oninput: (e) => { MEM.nombre = e.target.value; guardarMem(); redibujar(); } });
  const texto = () => `${hs.length >= 25 ? 'He abierto los 25 días' : `Llevo ${hs.length} de 25 días abiertos`} de «${CAL.titulo}»${direccion() ? ' ' + direccion() : ''}`;
  $app.append(cabeceraInterior(),
    h('div', { class: 'dia' },
      h('article', null,
        h('div', { class: 'mono acento', text: hs.length >= 25 ? 'Calendario completo' : 'Tu racha' }),
        h('h1', { text: hs.length >= 25 ? 'Los 25 días, abiertos.' : `${hs.length} de 25 abiertos.`, style: 'margin-top:10px' }),
        h('p', { class: 'idea', text: hs.length >= 25 ? 'Esta es tu insignia: las 25 casillas abiertas.' : 'Cada día que abres se marca en tu tarjeta. Con las 25 abiertas, es tu insignia.' }),
        HITOS.includes(hs.length) && CAL.enlace ? h('div', { class: 'bloque hito' }, h('div', { class: 'mono', text: 'Para ir más lejos' }), h('p', { text: CAL.promesa }), fuera(CAL.enlace.url, CAL.enlace.texto, 'boton')) : null),
      h('aside', { class: 'taller' },
        h('label', { class: 'mono apagado', for: 'nombre', text: 'Tu nombre (opcional)', style: 'margin-top:0' }), nombre, cv,
        acciones(cv, `racha-${slug(CAL.producto)}.png`, texto, () => {}))),
    pie());
  redibujar();
}

// ---------- El autor se lleva su calendario: esta misma página, con sus datos dentro ----------
// Se monta como texto, igual que lo hace la orden: los metadatos y el contenido de esta página son los de la
// herramienta y se cambian por los del calendario (publicar.js), que ya llegan escapados.
function descargarCalendario() {
  const doc = document.documentElement.cloneNode(true);
  doc.removeAttribute('style'); doc.removeAttribute('class');
  doc.querySelector('#app').replaceChildren(document.createComment('estatico'));
  doc.querySelector('#datos').textContent = JSON.stringify(CAL).replace(/</g, '\\u003c');
  const ej = doc.querySelector('#ejemplo'); if (ej) ej.textContent = 'null';
  const t = doc.querySelector('title'); if (t) t.textContent = CAL.titulo;
  let html = '<!doctype html>\n' + doc.outerHTML;
  const a0 = html.indexOf('<!--meta:inicio-->'), a1 = html.indexOf('<!--meta:fin-->');
  if (a0 >= 0 && a1 > a0) html = html.slice(0, a0) + htmlMetadatos(CAL) + html.slice(a1 + '<!--meta:fin-->'.length);
  html = html.replace('<!--estatico-->', () => htmlEstatico(CAL));
  const a = h('a', { href: URL.createObjectURL(new Blob([html], { type: 'text/html' })), download: `calendario-${slug(CAL.producto)}.html` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
