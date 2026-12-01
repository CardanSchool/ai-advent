// Tarjetas: la imagen que cada persona descarga y comparte (1080 × 1350, 4:5), la de la racha y la imagen que
// sale al compartir el enlace (1200 × 630). Mismo lenguaje que la landing: la casilla del día con su icono,
// hojas rectas sin sombra, retícula y marcas de corte. Llevan la marca de quien hace el calendario (su logo, su
// tono suave y su letra) y, en el pie, la firma de la herramienta: «Hecho con ai-advent» y el lockup de Cardan
// School. Con `invita` (el calendario de Cardan School) llevan además el gimbal de fondo, como las piezas de la marca.
const TW = 1080, TH = 1350, TM = 84, TCW = TW - 2 * TM;
const SERIF_BASE = '"Source Serif 4", Georgia, serif', MONO = '"Space Mono", ui-monospace, monospace', SANS = 'Inter, system-ui, sans-serif';
const TINTA = '#1A1714', PAPEL = '#F2EDE6', APAGADO = '#6B6560', RAYA = '#DCD4C9', BLANCO = '#FFFFFF', ARENA = '#E7DFD3', GRIS = '#A39A90';
const CREDITO = 'Hecho con ai-advent · www.cardanschool.com';
const LOCKUP = 232.49 / 31; // proporción del lockup horizontal
const logos = {};
// La letra de los titulares y el tono suave del calendario que se está pintando (se fijan en `tipos`).
let SERIF = SERIF_BASE, ARENA_CAL = ARENA;
function tipos(cal) { SERIF = cal.letra === 'sans' ? SANS : SERIF_BASE; ARENA_CAL = cal.color2 ? tonoSuave(cal.color2) : ARENA; }
// El logo del autor, encajado en una caja sin deformarlo y centrado en vertical.
function logoAutor(x, y, maxW, maxH) { const i = logos.marca, k = Math.min(maxW / i.width, maxH / i.height); g.drawImage(i, x, y + (maxH - i.height * k) / 2, i.width * k, i.height * k); }
// El logo del autor se carga aparte: cambia cuando lo sube en «Tu marca».
function cargarLogoAutor(src) {
  delete logos.marca;
  if (!src) return Promise.resolve();
  return new Promise((res) => { const i = new Image(); i.onload = () => { if (i.width && i.height) logos.marca = i; res(); }; i.onerror = () => res(); i.src = src; });
}
let g = null; // el contexto del lienzo que se está pintando

function cargarLogos() {
  const A = { ...(window.ASSETS || {}), gimbal: window.GIMBAL_FONDO };
  return Promise.all(Object.keys(A).filter((k) => A[k]).map((k) => new Promise((res) => { const i = new Image(); i.onload = () => { logos[k] = i; res(); }; i.onerror = () => res(); i.src = A[k]; })));
}
function cargarTipos() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  return Promise.all(['700 40px "Source Serif 4"', '600 40px "Source Serif 4"', '400 20px "Space Mono"', '700 20px "Space Mono"', '400 20px Inter', '600 40px Inter'].map((f) => document.fonts.load(f).catch(() => {})));
}

function mono(txt, x, y, size, color, o = {}) {
  g.save(); g.font = `${o.peso || 400} ${size}px ${MONO}`;
  try { g.letterSpacing = `${size * (o.aire ?? 0.14)}px`; } catch { /* navegador sin letterSpacing en canvas */ }
  g.fillStyle = color; g.globalAlpha *= o.alfa ?? 1; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  g.fillText(o.tal ? txt : txt.toLocaleUpperCase('es'), x, y); g.restore();
}
// Parte un texto en líneas que caben en maxW. Una palabra más ancha que la línea se corta por letras.
function partir(txt, maxW) {
  const out = []; let cur = '';
  for (let w of String(txt).split(/\s+/).filter(Boolean)) {
    while (g.measureText(w).width > maxW && w.length > 1) {
      let k = w.length - 1; while (k > 1 && g.measureText(w.slice(0, k) + '-').width > maxW) k--;
      if (cur) { out.push(cur); cur = ''; }
      out.push(w.slice(0, k) + '-'); w = w.slice(k);
    }
    const prueba = cur ? cur + ' ' + w : w;
    if (cur && g.measureText(prueba).width > maxW) { out.push(cur); cur = w; } else cur = prueba;
  }
  if (cur) out.push(cur); return out;
}
// Busca el cuerpo más grande con el que el texto cabe en maxLineas. Si ni el menor cabe, recorta con «…».
function encajar(txt, peso, familia, maxW, maxLineas, grande, chico) {
  let size = grande, lineas = [];
  for (; size >= chico; size -= 2) { g.font = `${peso} ${size}px ${familia}`; lineas = partir(txt, maxW); if (lineas.length <= maxLineas) return { size, lineas }; }
  size = chico; g.font = `${peso} ${size}px ${familia}`; lineas = partir(txt, maxW).slice(0, maxLineas);
  let ult = lineas[maxLineas - 1] || ''; while (ult.length > 1 && g.measureText(ult + '…').width > maxW) ult = ult.slice(0, -1);
  lineas[maxLineas - 1] = ult.trimEnd() + '…';
  return { size, lineas };
}
// Escribe un párrafo y devuelve la y donde acaba. Con `acento`, ese trozo del texto va en el color `colorAcento`.
function parrafo(txt, x, y, peso, familia, color, maxW, maxLineas, grande, chico, o = {}) {
  g.save();
  const { size, lineas } = encajar(txt, peso, familia, maxW, maxLineas, grande, chico);
  g.font = `${peso} ${size}px ${familia}`; g.fillStyle = color; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const lh = size * (o.interlinea || 1.16); let yy = y + size * 0.82;
  if (o.alto) yy += Math.max(0, (o.alto - lineas.length * lh) / 2); // centrado vertical dentro de «alto»
  const a = o.acento ? txt.indexOf(o.acento) : -1; let pos = 0;
  for (const l of lineas) {
    if (a < 0) g.fillText(l, x, yy);
    else { // palabra a palabra, para pintar en el color de acento las que caen dentro del trozo
      let xx = x;
      for (const w of l.split(' ')) {
        const i = txt.indexOf(w, pos); pos = i < 0 ? pos : i + w.length;
        g.fillStyle = i >= a && i < a + o.acento.length ? o.colorAcento : color;
        g.fillText(w, xx, yy); xx += g.measureText(w + ' ').width;
      }
    }
    if (o.tachado) { const w = g.measureText(l).width; g.fillStyle = color; g.fillRect(x, yy - size * 0.3, w, Math.max(2, size * 0.05)); }
    yy += lh;
  }
  g.restore(); return yy - size * 0.82;
}
function recortar(txt, maxW) { let t = txt; while (t.length > 1 && g.measureText(t).width > maxW) t = t.slice(0, -1); return t === txt ? txt : t.trimEnd() + '…'; }
// La pregunta encima de la hoja: en mayúsculas, con el mismo espaciado con que se pinta, en `max` líneas como mucho.
function lineasMono(txt, size, maxW, max) {
  g.save(); g.font = `400 ${size}px ${MONO}`; try { g.letterSpacing = `${size * 0.1}px`; } catch { /* sin letterSpacing */ }
  const l = partir(txt.toLocaleUpperCase('es'), maxW);
  if (l.length > max) { l.length = max; l[max - 1] = recortar(l[max - 1] + ' …', maxW).replace(/\s*…$/, '…'); }
  g.restore(); return l;
}
function recortarMono(txt, size, maxW) { g.save(); g.font = `400 ${size}px ${MONO}`; try { g.letterSpacing = `${size * 0.1}px`; } catch { /* sin letterSpacing */ } const out = recortar(txt.toLocaleUpperCase('es'), maxW); g.restore(); return out; }

// Un icono de iconos.js: trazados en una caja de 24 × 24, escalados a `size`.
function trazo(nombre, x, y, size, color, grosor = 1.5) {
  if (!ICONOS[nombre]) return;
  g.save(); g.translate(x, y); g.scale(size / 24, size / 24);
  g.strokeStyle = color; g.lineWidth = grosor; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const p of ICONOS[nombre]) g.stroke(new Path2D(p));
  g.restore();
}
// Colores de cada tono de casilla, los mismos que en la página.
function colores(tono, acc) {
  if (tono === 'tinta') return { fondo: TINTA, texto: PAPEL };
  if (tono === 'arena') return { fondo: ARENA_CAL, texto: TINTA };
  if (tono === 'acento') return { fondo: acc, texto: contraste(acc, BLANCO) >= 3 ? BLANCO : TINTA };
  return { fondo: BLANCO, texto: TINTA, borde: RAYA };
}
// Una casilla del mosaico: etiqueta, número e icono abajo a la derecha.
function casilla(x, y, w, h, tono, acc, eti, num, ico, o = {}) {
  const c = colores(tono, acc), pad = o.pad || 20;
  g.fillStyle = c.fondo; g.fillRect(x, y, w, h);
  if (c.borde) { g.strokeStyle = c.borde; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2); }
  mono(eti, x + pad, y + pad + (o.eti || 16) * 0.8, o.eti || 16, c.texto, { alfa: 0.72, aire: 0.18 });
  if (num) { g.save(); g.font = `600 ${o.num || 80}px ${SERIF}`; g.fillStyle = c.texto; g.textBaseline = 'alphabetic'; g.fillText(num, x + pad - 2, y + pad + (o.eti || 16) + 10 + (o.num || 80) * 0.78); g.restore(); }
  if (ico) trazo(ico, x + w - pad - (o.ico || 40), y + h - pad - (o.ico || 40), o.ico || 40, c.texto, o.grosor || 1.5);
  return c;
}
// Una hoja recta: blanca, borde fino, sin sombra. `dentro(w, h)` pinta con el origen en su esquina.
function hoja(x, y, w, h, o, dentro) {
  g.save(); g.translate(x, y);
  g.fillStyle = BLANCO; g.fillRect(0, 0, w, h);
  g.strokeStyle = o.borde || RAYA; g.lineWidth = o.grosor || 2; g.strokeRect(o.grosor ? o.grosor / 2 : 1, o.grosor ? o.grosor / 2 : 1, w - (o.grosor || 2), h - (o.grosor || 2));
  dentro(w, h); g.restore();
}
const esCasa = deCasa;
const sinProtocolo = (u) => String(u).replace(/^https?:\/\//i, '').replace(/\/$/, '');
function fechaCorta(cal, n) {
  if (!cal.empieza) return 'Día';
  const [y, m, d] = cal.empieza.split('-').map(Number);
  return new Date(y, m - 1, d + n - 1).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
}
function rangoFechas(cal) {
  if (!cal.empieza) return '25 días';
  const [y, m, d] = cal.empieza.split('-').map(Number), a = new Date(y, m - 1, d), z = new Date(y, m - 1, d + 24);
  return a.getMonth() === z.getMonth() ? `Del ${a.getDate()} al ${z.getDate()} · ${a.toLocaleDateString('es-ES', { month: 'long' })} ${a.getFullYear()}` : `Del ${fechaCorta(cal, 1)} al ${fechaCorta(cal, 25)}`;
}

// Papel, retícula, marcas de corte, gimbal (en la nuestra), cabecera y pie: lo común a las tarjetas de 1080 × 1350.
function marco(cal, acc, derecha) {
  g.fillStyle = PAPEL; g.fillRect(0, 0, TW, TH);
  g.save(); g.globalAlpha = 0.045; g.strokeStyle = TINTA; g.lineWidth = 1; g.beginPath();
  for (let x = 72; x < TW; x += 72) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, TH); }
  for (let y = 72; y < TH; y += 72) { g.moveTo(0, y + 0.5); g.lineTo(TW, y + 0.5); }
  g.stroke(); g.restore();
  // Gimbal de fondo (marca): 940 px, al 7 %, sangrando por la derecha. Solo en la de Cardan School.
  if (esCasa(cal) && logos.gimbal) { g.save(); g.globalAlpha = 0.07; g.drawImage(logos.gimbal, TW - 940 + 300, 170, 940, 940); g.restore(); }
  // Marcas de corte de 44 px a 40 px de cada esquina
  g.save(); g.globalAlpha = 0.4; g.strokeStyle = APAGADO; g.lineWidth = 1.5; g.beginPath();
  for (const [cx, cy, dx, dy] of [[40, 40, 1, 1], [TW - 40, 40, -1, 1], [40, TH - 40, 1, -1], [TW - 40, TH - 40, -1, -1]]) { g.moveTo(cx + dx * 44, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * 44); }
  g.stroke(); g.restore();
  // Cabecera: quién firma a la izquierda, la numeración a la derecha
  if (esCasa(cal) && logos.lockupInk) g.drawImage(logos.lockupInk, TM, 100, 36 * LOCKUP, 36);
  else if (logos.marca) logoAutor(TM, 92, 360, 56);
  else mono(recortarMono(cal.autor || cal.producto, 22, 560), TM, 128, 22, TINTA, { peso: 700, aire: 0.1, tal: true });
  mono(derecha, TW - TM, 126, 18, APAGADO, { align: 'right' });
  // Pie: de qué calendario es, a dónde lleva y con qué está hecho
  g.fillStyle = TINTA; g.globalAlpha = 0.18; g.fillRect(TM, TH - 196, TCW, 2); g.globalAlpha = 1;
  mono(recortarMono(`${cal.autor || cal.producto} · ${cal.titulo}`, 15, TCW - 90), TM, TH - 150, 15, APAGADO, { tal: true, aire: 0.1 });
  const url = esCasa(cal) ? 'www.cardanschool.com' : cal.enlace && cal.enlace.url ? sinProtocolo(cal.enlace.url).slice(0, 44) : '';
  if (url) mono(url, TM, TH - 114, 20, acc, { tal: true, aire: 0.04, peso: 700 });
  // En la nuestra, la invitación lleva a la landing, que es donde está la frase para hacer el tuyo.
  if (esCasa(cal)) {
    if (cal.invita === true) mono(`Haz el de tu producto: ${sinProtocolo(cal.direccion || cal.web || WEB)}`, TM, TH - 78, 14, APAGADO, { tal: true, aire: 0.02 });
    if (logos.markOrange) g.drawImage(logos.markOrange, TW - TM - 56, TH - 78 - 56 + 8, 56, 56);
  } else {
    // La firma de la herramienta, a la derecha del pie: el crédito y el lockup de Cardan School.
    const lw = 30 * LOCKUP;
    mono(CREDITO, TW - TM - lw - 22, TH - 78 - 6, 15, APAGADO, { tal: true, aire: 0.03, align: 'right' });
    if (logos.lockupInk) g.drawImage(logos.lockupInk, TW - TM - lw, TH - 78 - 30, lw, 30);
  }
}

// La tarjeta de un día. `r` es lo que ha escrito la persona: { textos: [...], nombre }.
function dibujarTarjeta(cv, cal, d, r) {
  cv.width = TW; cv.height = TH; g = cv.getContext('2d'); tipos(cal);
  const acc = cal.color || '#E8824D', t = d.tarjeta, forma = t.forma, n = d.dia, dosCifras = String(n).padStart(2, '0');
  const ejemplo = t.ejemplo == null ? [] : (Array.isArray(t.ejemplo) ? t.ejemplo : [t.ejemplo]);
  const escrito = (r.textos || []).map((s) => (s || '').trim());
  const hay = escrito.some(Boolean);
  // Mientras no escribe nada se ve el ejemplo, apagado. En cuanto escribe, solo lo suyo.
  const val = (i) => (hay ? escrito[i] || '' : ejemplo[i] || '');
  const tono = hay ? TINTA : GRIS;

  marco(cal, acc, `${dosCifras} / 25`);
  // La casilla del día, como en el mosaico, arriba a la derecha (en «sello», la casilla es el cuerpo)
  const lado = 208;
  if (forma !== 'sello') casilla(TW - TM - lado, 168, lado, lado, tonoDe(d), acc, fechaCorta(cal, n), dosCifras, iconoDe(cal, d), { num: 84, ico: 44 });
  const finRotulo = parrafo(t.rotulo, TM, 176, 700, SERIF, TINTA, forma === 'sello' ? TCW : TCW - lado - 44, 3, 80, 52, { interlinea: 1.08 });
  const top = Math.max(finRotulo, forma === 'sello' ? 0 : 168 + lado) + 48, fondo = TH - 196 - (r.nombre ? 96 : 56), alto = fondo - top;
  let finCuerpo = fondo;

  if (forma === 'frase') {
    const h = Math.min(alto, 640);
    hoja(TM, top, TCW, h, {}, (w, hh) => {
      const pq = lineasMono(d.pregunta, 17, w - 96, 2);
      pq.forEach((l, i) => mono(l, 48, 60 + i * 26, 17, APAGADO, { aire: 0.1, tal: true }));
      const y0 = 60 + pq.length * 26 + 10;
      parrafo(val(0) || ' ', 48, y0, 600, SERIF, tono, w - 96, 6, 72, 34, { alto: hh - y0 - 40 });
    });
    finCuerpo = top + h;
  } else if (forma === 'lista') {
    const h = Math.min(alto, 640);
    hoja(TM, top, TCW, h, {}, (w, hh) => {
      // La pregunta, en dos líneas si hace falta (antes se cortaba a una): las filas empiezan debajo.
      const pq = lineasMono(d.pregunta, 17, w - 96, 2);
      pq.forEach((l, i) => mono(l, 48, 60 + i * 26, 17, APAGADO, { aire: 0.1, tal: true }));
      const y0 = 90 + (pq.length - 1) * 26, fila = (hh - 14 - y0) / 3;
      for (let i = 0; i < 3; i++) {
        const y = y0 + i * fila, cy = y + fila / 2, v = val(i);
        mono(String(i + 1).padStart(2, '0'), 48, cy + 8, 20, APAGADO, { peso: 700, aire: 0.08 });
        if (v) parrafo(v, 112, cy - fila / 2, 600, SERIF, tono, w - 160, 2, 46, 30, { alto: fila });
        if (i < 2) { g.fillStyle = RAYA; g.fillRect(48, y + fila - 1, w - 96, 2); }
      }
    });
    finCuerpo = top + h;
  } else if (forma === 'dos') {
    const h = Math.min((alto - 28) / 2, 300), et = t.etiquetas || ['Antes', 'Después'];
    hoja(TM, top, TCW - 96, h, {}, (w, hh) => {
      mono(et[0], 44, 56, 18, APAGADO, { peso: 700 });
      if (val(0)) parrafo(val(0), 44, 70, 600, SERIF, hay ? APAGADO : '#B4ABA1', w - 88, 3, 50, 28, { alto: hh - 90, tachado: true });
    });
    hoja(TM + 96, top + h + 28, TCW - 96, h, { borde: TINTA, grosor: 4 }, (w, hh) => {
      mono(et[1], 44, 56, 18, TINTA, { peso: 700 });
      if (val(1)) parrafo(val(1), 44, 70, 600, SERIF, tono, w - 88, 3, 50, 28, { alto: hh - 90 });
    });
    finCuerpo = top + 2 * h + 28;
  } else if (forma === 'sello') {
    // El compromiso: una casilla grande con la palabra del sello, y debajo lo que escribe la persona
    const h = Math.min(Math.max(alto - 200, 300), 440), tn = tonoDe(d) === 'acento' ? 'acento' : 'tinta';
    const c = casilla(TM, top, TCW, h, tn, acc, cal.empieza ? `Día ${n} de 25 · ${fechaCorta(cal, n)}` : `Día ${n} de 25`, '', iconoDe(cal, d), { pad: 32, eti: 18, ico: 96, grosor: 1.2 });
    g.save(); const palabra = t.sello.toLocaleUpperCase('es'); let size = 170;
    do { g.font = `700 ${size}px ${SERIF}`; size -= 4; } while (size > 40 && g.measureText(palabra).width > TCW - 64 - 120);
    g.fillStyle = c.texto; g.textBaseline = 'alphabetic'; g.fillText(palabra, TM + 30, top + h / 2 + size * 0.42); g.restore();
    finCuerpo = val(0) ? parrafo(val(0), TM, top + h + 40, 600, SERIF, tono, TCW, 3, 60, 34) : top + h + 40;
  }
  if (r.nombre) mono(`— ${r.nombre.trim().slice(0, 28)}`, TM, Math.min(finCuerpo + 58, TH - 222), 22, TINTA, { tal: true, aire: 0.04, peso: 700 });
}

// La tarjeta ya hecha de un día sin `tarjeta`: lo que le dimos (día, título y porqué), del color de su casilla.
// Nadie tiene que escribir nada para compartirla.
function dibujarTarjetaAuto(cv, cal, d) {
  cv.width = TW; cv.height = TH; g = cv.getContext('2d'); tipos(cal);
  const acc = cal.color || '#E8824D', n = d.dia, dd = String(n).padStart(2, '0');
  const tit = d.regalo && typeof d.regalo.titulo === 'string' && d.regalo.titulo.trim() ? d.regalo.titulo : d.titulo;
  marco(cal, acc, `${dd} / 25`);
  const y0 = 176, alto = TH - 196 - 44 - y0, pad = 52;
  const c = casilla(TM, y0, TCW, alto, tonoDe(d), acc, cal.empieza ? `Día ${n} de 25 · ${fechaCorta(cal, n)}` : `Día ${n} de 25`, dd, iconoDe(cal, d),
    { pad, eti: 20, num: 230, ico: 92, grosor: 1.3 });
  const fin = parrafo(tit, TM + pad, y0 + pad + 20 + 10 + 230 * 0.78 + 56, 700, SERIF, c.texto, TCW - 2 * pad, 4, 78, 46, { interlinea: 1.06 });
  if (d.porque) { g.save(); g.globalAlpha = 0.86; parrafo(d.porque, TM + pad, fin + 30, 400, SANS, c.texto, TCW - 2 * pad - 110, 5, 36, 26, { interlinea: 1.36 }); g.restore(); }
}

// La racha: las 25 casillas, en tinta las hechas. Con las 25, es la insignia.
function dibujarRacha(cv, cal, hechos, nombre) {
  cv.width = TW; cv.height = TH; g = cv.getContext('2d'); tipos(cal);
  const acc = cal.color || '#E8824D', n = hechos.length, todo = n >= 25;
  marco(cal, acc, todo ? 'Completo' : 'Mi racha');
  g.save(); g.font = `700 190px ${SERIF}`; g.fillStyle = TINTA; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillText(String(n), TM, 338); const wn = g.measureText(String(n)).width;
  g.font = `700 84px ${SERIF}`; g.fillStyle = acc; g.fillText('de 25', TM + wn + 22, 338); g.restore();
  parrafo(cal.titulo, TM, 362, 600, SERIF, APAGADO, TCW, 2, 40, 28);
  const lado = 112, hueco = 14, y0 = 450;
  for (let i = 0; i < 25; i++) {
    const x = TM + (i % 5) * (lado + hueco), y = y0 + Math.floor(i / 5) * (lado + hueco), d = cal.dias[i], ok = hechos.includes(i + 1);
    if (ok) casilla(x, y, lado, lado, tonoDe(d) === 'acento' ? 'acento' : 'tinta', acc, '', String(i + 1).padStart(2, '0'), 'hecho', { pad: 12, eti: 1, num: 38, ico: 26, grosor: 2.4 });
    else { g.fillStyle = BLANCO; g.fillRect(x, y, lado, lado); g.strokeStyle = RAYA; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, lado - 2, lado - 2); mono(String(i + 1).padStart(2, '0'), x + 12, y + 36, 20, '#B4ABA1', { aire: 0.06 }); }
  }
  if (nombre) mono(`— ${nombre.trim().slice(0, 28)}`, TM, y0 + 5 * lado + 4 * hueco + 52, 22, TINTA, { tal: true, aire: 0.04, peso: 700 });
}

// La imagen que sale al compartir el enlace del calendario (Open Graph): 1200 × 630.
function dibujarPortada(cv, cal) {
  const W = 1200, H = 630, M = 72; cv.width = W; cv.height = H; g = cv.getContext('2d'); tipos(cal);
  const acc = cal.color || '#E8824D';
  g.fillStyle = PAPEL; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.045; g.strokeStyle = TINTA; g.lineWidth = 1; g.beginPath();
  for (let x = 72; x < W; x += 72) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); }
  for (let y = 72; y < H; y += 72) { g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); }
  g.stroke(); g.restore();
  if (esCasa(cal) && logos.gimbal) { g.save(); g.globalAlpha = 0.07; g.drawImage(logos.gimbal, W - 700 + 230, -40, 700, 700); g.restore(); }
  g.save(); g.globalAlpha = 0.4; g.strokeStyle = APAGADO; g.lineWidth = 1.5; g.beginPath();
  for (const [cx, cy, dx, dy] of [[28, 28, 1, 1], [W - 28, 28, -1, 1], [28, H - 28, 1, -1], [W - 28, H - 28, -1, -1]]) { g.moveTo(cx + dx * 32, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * 32); }
  g.stroke(); g.restore();
  if (esCasa(cal) && logos.lockupInk) g.drawImage(logos.lockupInk, M, 62, 30 * LOCKUP, 30);
  else if (logos.marca) logoAutor(M, 56, 320, 48);
  else mono(recortarMono(cal.autor || cal.producto, 20, 520), M, 86, 20, TINTA, { peso: 700, aire: 0.1, tal: true });
  mono('Calendario de adviento · ' + rangoFechas(cal), M, 150, 15, APAGADO, { aire: 0.14 });
  const fin = parrafo(cal.titulo, M, 176, 700, SERIF, TINTA, 600, 3, 70, 42, { interlinea: 1.06, acento: cal.acento, colorAcento: acc });
  parrafo(cal.promesa, M, fin + 22, 400, SANS, APAGADO, 580, 3, 24, 19, { interlinea: 1.4 });
  const url = esCasa(cal) ? 'www.cardanschool.com' : cal.direccion || cal.web ? sinProtocolo(cal.direccion || cal.web) : cal.enlace && cal.enlace.url ? sinProtocolo(cal.enlace.url) : '';
  if (url) mono(url.slice(0, 44), M, H - 64, 18, acc, { tal: true, aire: 0.04, peso: 700 });
  // A la derecha, las primeras nueve casillas del mosaico
  const lado = 118, hueco = 12, x0 = W - M - 3 * lado - 2 * hueco, y0 = (H - 3 * lado - 2 * hueco) / 2;
  for (let i = 0; i < 9; i++) {
    const d = cal.dias[i];
    casilla(x0 + (i % 3) * (lado + hueco), y0 + Math.floor(i / 3) * (lado + hueco), lado, lado, tonoDe(d), acc, fechaCorta(cal, i + 1), String(i + 1).padStart(2, '0'), iconoDe(cal, d), { pad: 12, eti: 11, num: 40, ico: 24 });
  }
}

const aBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));
async function descargarImagen(cv, nombre) {
  const b = await aBlob(cv); if (!b) return false;
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); return true;
}
async function copiarImagen(cv) {
  if (!navigator.clipboard || !window.ClipboardItem) return false;
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': aBlob(cv) })]); return true; } catch { return false; }
}
async function compartirImagen(cv, nombre, texto) {
  try {
    const f = new File([await aBlob(cv)], nombre, { type: 'image/png' });
    if (!navigator.canShare || !navigator.canShare({ files: [f] })) return false;
    await navigator.share({ files: [f], text: texto }); return true;
  } catch { return false; }
}
