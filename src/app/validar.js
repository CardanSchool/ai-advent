// Comprueba un calendario. Una sola fuente: lo usan la orden (Node, vía `src/validar.mjs`) y la página.
// Devuelve { errores, avisos }. Con errores no se monta; los avisos son criterios de calidad que conviene mirar.
const FORMAS = ['frase', 'lista', 'dos', 'sello'];
// Cuántos huecos rellena la persona en cada forma, y cuánto cabe en cada uno.
const HUECOS = { frase: { n: 1, max: 110 }, lista: { n: 3, max: 48 }, dos: { n: 2, max: 70 }, sello: { n: 1, max: 60 } };
const HITOS = [3, 10, 17, 25];
// Un día «por desvelar» está en el calendario sin contenido todavía: solo su número y, si se quiere, su `tipo`, su
// `tamano` y su `icono`. Se ve cerrado aunque su fecha haya pasado y no deja nada suyo en la página.
const CONTENIDO_DIA = ['titulo', 'idea', 'porque', 'practica', 'copiar', 'pregunta', 'tarjeta', 'enlace'];
const porDesvelar = (d) => !!d && typeof d === 'object' && !CONTENIDO_DIA.some((k) => d[k] != null && d[k] !== '');
// El tipo de un día («Herramienta», «Consejo»…): sale en la casilla cerrada y en el adelanto de mañana.
const TIPO_MAX = 18;
// Cuánto lleva la práctica de un día, cuando no son los cinco minutos de siempre («10 min», «media hora»).
const DURACION_MAX = 16;
// El rótulo de la práctica en la vista de un día. Promete minutos solo donde son verdad: los que diga el día en
// `duracion`; sin ella, los cinco del formato, salvo en un día de tipo «Herramienta», que no promete ninguno (una
// herramienta lleva lo que lleve: si se sabe cuánto, se dice en `duracion`).
function rotuloPractica(d) {
  const dura = typeof d.duracion === 'string' ? d.duracion.trim() : '';
  if (dura) return `Pruébalo · ${dura}`;
  return String(d.tipo || '').trim().toLocaleLowerCase('es') === 'herramienta' ? 'Pruébalo' : 'Pruébalo · 5 min';
}
// En las tarjetas el enlace se imprime sin el protocolo: lo que pase de aquí sale cortado.
const ENLACE_EN_TARJETA = 44;
// Título de la casilla: en el móvil (tres columnas) caben unos 40 caracteres; avisa desde aquí.
const TITULO_EN_MOVIL = 45;
// La marca de quien hace el calendario: su logo (incrustado, nunca una dirección), un segundo color y la letra de los
// titulares. El logo llega como data: URI: la orden lo lee de un archivo y la página, del botón «Tu marca».
const LETRAS = ['serif', 'sans'];
const LOGO = /^data:image\/(svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const LOGO_MAX = 200 * 1024; // bytes del archivo
const PAPEL_TONO = '#F2EDE6';
// El tono suave de las casillas: el segundo color mezclado con el papel. Al 42 %, la tinta se lee encima con
// cualquier color, también con el negro (contraste de 5,3).
const tonoSuave = (color2) => mezcla(color2, PAPEL_TONO, 0.42);
const enTarjeta = (url) => String(url).replace(/^https?:\/\//i, '').replace(/\/$/, '');
// Palabras que atan un día a una fecha concreta: quien sigue el calendario puede hacerlo otro día.
const ATADO_A_FECHA = /(?<![\p{L}])(lunes|martes|miércoles|jueves|viernes|sábados?|domingos?|fin de semana|semana que viene|semana pasada|próxima semana|esta semana|mes que viene|próximo mes|este mes|año que viene|próximo año|ayer|pasado mañana)(?![\p{L}])/iu;
const esLetra = (ch) => !!ch && /[\p{L}\p{N}]/u.test(ch);
// La palabra entera: un producto que se llame «Sol» no cuenta dentro de «solo».
function nombra(texto, palabra) {
  const t = texto.toLocaleLowerCase('es'), p = palabra.trim().toLocaleLowerCase('es');
  for (let i = t.indexOf(p); i >= 0; i = t.indexOf(p, i + 1)) if (!esLetra(t[i - 1]) && !esLetra(t[i + p.length])) return true;
  return false;
}

function validarCalendario(c) {
  const errores = [], avisos = [];
  const esTexto = (v) => typeof v === 'string' && v.trim().length > 0;
  const esUrl = (v) => typeof v === 'string' && /^https?:\/\/[^\s<>"'`]+$/i.test(v);
  const falta = (v, donde) => { if (!esTexto(v)) { errores.push(`${donde}: falta`); return true; } return false; };
  const cabe = (v, n, donde) => { if (esTexto(v) && v.trim().length > n) errores.push(`${donde}: tiene ${v.trim().length} caracteres y el máximo es ${n}`); };
  const texto = (v, n, donde, obligatorio) => { if (v == null || v === '') { if (obligatorio) errores.push(`${donde}: falta`); return; } if (typeof v !== 'string') { errores.push(`${donde}: tiene que ser un texto`); return; } cabe(v, n, donde); };

  if (!c || typeof c !== 'object' || Array.isArray(c)) return { errores: ['El calendario tiene que ser un objeto JSON'], avisos };

  texto(c.titulo, 70, 'titulo', true);
  texto(c.producto, 40, 'producto', true);
  texto(c.promesa, 160, 'promesa', true);
  texto(c.para, 160, 'para');
  texto(c.autor, 40, 'autor');
  if (c.color != null && !/^#[0-9a-f]{6}$/i.test(c.color)) errores.push('color: tiene que ser un color como #E8824D');
  if (c.color && /^#[0-9a-f]{6}$/i.test(c.color) && contraste(c.color, '#F2EDE6') < 2) avisos.push(`color: ${c.color} se lee mal sobre el papel de las tarjetas; elige uno más oscuro`);
  let inicio = null;
  if (c.empieza != null) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c.empieza || '');
    const d = m && new Date(+m[1], +m[2] - 1, +m[3]);
    if (!d || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) errores.push('empieza: tiene que ser una fecha como 2026-12-01');
    else inicio = d;
  }
  if (c.enlace != null) {
    if (typeof c.enlace !== 'object') errores.push('enlace: tiene que llevar «texto» y «url»');
    else {
      texto(c.enlace.texto, 40, 'enlace.texto', true);
      if (!esUrl(c.enlace.url)) errores.push('enlace.url: tiene que empezar por https:// o http://');
      else if (enTarjeta(c.enlace.url).length > ENLACE_EN_TARJETA) avisos.push(`enlace.url: en las tarjetas se imprime sin el «https» del principio y caben ${ENLACE_EN_TARJETA} caracteres; este tiene ${enTarjeta(c.enlace.url).length} y sale cortado. Usa una dirección corta, sin parámetros.`);
    }
  }

  if (c.color2 != null && !/^#[0-9a-f]{6}$/i.test(c.color2)) errores.push('color2: tiene que ser un color como #F4C542');
  if (c.letra != null && !LETRAS.includes(c.letra)) errores.push(`letra: tiene que ser ${LETRAS.join(' o ')}`);
  if (c.logo != null) {
    if (typeof c.logo !== 'string' || !LOGO.test(c.logo)) errores.push('logo: con la orden, pon la ruta de un archivo SVG, PNG, JPG o WebP (se incrusta solo); en la página, súbelo con «Tu marca»');
    else if ((c.logo.length - c.logo.indexOf(',') - 1) * 0.75 > LOGO_MAX) errores.push(`logo: pesa más de ${LOGO_MAX / 1024} KB; usa un SVG o un PNG más pequeño`);
  }
  if (c.invita != null && typeof c.invita !== 'boolean') errores.push('invita: tiene que ser true o false');
  if (c.casa != null && typeof c.casa !== 'boolean') errores.push('casa: tiene que ser true o false');
  if (c.muestra != null && typeof c.muestra !== 'boolean') errores.push('muestra: tiene que ser true o false');
  // Dónde se publica y la imagen que sale al compartir el enlace: direcciones completas, solo https.
  for (const k of ['web', 'imagen', 'direccion']) if (c[k] != null && !/^https:\/\/[^\s<>"'`«»]+$/i.test(c[k])) errores.push(`${k}: tiene que ser una dirección completa que empiece por https://`);
  if (c.web && !c.imagen) avisos.push('web: sin «imagen», el enlace sale sin vista previa en LinkedIn, X o WhatsApp. Descárgala en la vista previa (el archivo con ?previa al final de la dirección, botón «Imagen para enlaces»), súbela junto al HTML y pon aquí su dirección.');
  if (c.iconos != null && !Object.keys(JUEGOS).includes(c.iconos)) errores.push(`iconos: tiene que ser uno de ${Object.keys(JUEGOS).join(', ')}`);
  if (c.acento != null && !(esTexto(c.acento) && esTexto(c.titulo) && c.titulo.includes(c.acento))) errores.push('acento: tiene que ser un trozo del título, tal cual está escrito');

  if (!Array.isArray(c.dias)) { errores.push('dias: falta la lista de días'); return { errores, avisos }; }
  if (c.dias.length !== 25) errores.push(`dias: hay ${c.dias.length} y tienen que ser 25`);

  const titulos = new Map(), formas = {}, ocultos = [];
  let nombran = 0, regalos = 0, grandes = 0, tarjetas = 0;
  c.dias.forEach((d, i) => {
    const n = i + 1, en = `día ${n}`;
    if (!d || typeof d !== 'object') { errores.push(`${en}: tiene que ser un objeto`); return; }
    if (d.dia !== n) errores.push(`${en}: su campo «dia» vale ${JSON.stringify(d.dia)} y tiene que valer ${n} (van en orden)`);
    texto(d.tipo, TIPO_MAX, `${en} · tipo`);
    if (d.tamano != null && ![1, 2, 3, 4].includes(d.tamano)) errores.push(`${en} · tamano: tiene que ser 1 (una celda), 2 (dos), 3 (cuatro: 2 × 2) o 4 (seis: 3 × 2)`);
    if (d.tamano >= 3) grandes++;
    if (d.icono != null && (!Object.keys(ICONOS).includes(d.icono) || ICONOS_INTERNOS.includes(d.icono))) errores.push(`${en} · icono: «${d.icono}» no existe. Los que hay: ${Object.keys(ICONOS).filter((k) => !ICONOS_INTERNOS.includes(k)).join(', ')}`);
    if (porDesvelar(d)) { ocultos.push(n); if (d.regalo != null) errores.push(`${en} · regalo: un día por desvelar no lleva regalo todavía; ponlo cuando escribas el día`); return; }
    texto(d.titulo, 60, `${en} · titulo`, true);
    // Lo que sale en la casilla (el título del regalo si lo hay): en el móvil caben unos 40 caracteres en tres líneas.
    const enCasilla = (d.regalo && typeof d.regalo === 'object' && esTexto(d.regalo.titulo)) ? ['regalo.titulo', d.regalo.titulo] : ['titulo', d.titulo];
    if (esTexto(enCasilla[1]) && enCasilla[1].trim().length > TITULO_EN_MOVIL && enCasilla[1].trim().length <= 60) avisos.push(`${en} · ${enCasilla[0]}: tiene ${enCasilla[1].trim().length} caracteres y en el móvil la casilla lo corta con «…» a partir de unos 40. Abierto se lee entero, pero mejor más corto.`);
    texto(d.idea, 400, `${en} · idea`, true);
    texto(d.porque, 200, `${en} · porque`);
    if (!Array.isArray(d.practica) || d.practica.length < 2 || d.practica.length > 4) errores.push(`${en} · practica: tiene que tener entre 2 y 4 pasos`);
    else d.practica.forEach((p, j) => texto(p, 170, `${en} · practica, paso ${j + 1}`, true));
    texto(d.duracion, DURACION_MAX, `${en} · duracion`);
    if (d.copiar != null) {
      if (typeof d.copiar !== 'object') errores.push(`${en} · copiar: tiene que llevar «rotulo» y «texto»`);
      else { texto(d.copiar.rotulo, 40, `${en} · copiar.rotulo`, true); texto(d.copiar.texto, 1200, `${en} · copiar.texto`, true); }
    }
    // Un enlace propio del día (un repo, una herramienta): no es un premio y no va en el color de acento.
    // «Mejóralo tú» y «De quién es» (solo el nuestro; no están en AGENTS.md): el repo, siempre de GitHub.
    if (d.mejora != null) {
      if (typeof d.mejora !== 'object' || Array.isArray(d.mejora)) errores.push(`${en} · mejora: tiene que llevar «nombre» y «repo»`);
      else {
        texto(d.mejora.nombre, 40, `${en} · mejora.nombre`, true);
        if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(d.mejora.repo || '')) errores.push(`${en} · mejora.repo: tiene que ser un repositorio de GitHub: la dirección entera, con https, de github.com/usuario/repo`);
      }
    }
    if (d.origen != null) {
      if (typeof d.origen !== 'object' || Array.isArray(d.origen)) errores.push(`${en} · origen: tiene que llevar «repo», «filas» y, si hay, «revisado»`);
      else {
        if (!/^[\w.-]+\/[\w.-]+$/.test(d.origen.repo || '')) errores.push(`${en} · origen.repo: tiene que ser «usuario/repo», el de GitHub`);
        if (!Array.isArray(d.origen.filas) || d.origen.filas.length < 1 || d.origen.filas.length > 8) errores.push(`${en} · origen.filas: entre 1 y 8 filas, cada una ["Lo hizo", "…"]`);
        else d.origen.filas.forEach((f, j) => {
          if (!Array.isArray(f) || f.length !== 2) errores.push(`${en} · origen.filas[${j}]: tiene que ser ["rótulo", "texto"]`);
          else { texto(f[0], 20, `${en} · origen.filas[${j}] rótulo`, true); texto(f[1], 90, `${en} · origen.filas[${j}] texto`, true); }
        });
        texto(d.origen.revisado, 200, `${en} · origen.revisado`);
      }
    }
    if (d.enlace != null) {
      if (typeof d.enlace !== 'object') errores.push(`${en} · enlace: tiene que llevar «texto» y «url»`);
      else { texto(d.enlace.texto, 30, `${en} · enlace.texto`, true); if (!esUrl(d.enlace.url)) errores.push(`${en} · enlace.url: tiene que empezar por https:// o http://`); }
    }
    // La tarjeta para rellenar es opcional: sin ella, «Compártelo» dibuja una ya hecha con el título y el porqué.
    const t = d.tarjeta;
    if (t != null) tarjetas++;
    texto(d.pregunta, 100, `${en} · pregunta`, t != null);
    if (t != null && (typeof t !== 'object' || Array.isArray(t))) errores.push(`${en} · tarjeta: tiene que llevar «forma» y «rotulo»`);
    else if (t != null) {
      if (!FORMAS.includes(t.forma)) errores.push(`${en} · tarjeta.forma: tiene que ser una de ${FORMAS.join(', ')}`);
      else {
        formas[t.forma] = (formas[t.forma] || 0) + 1;
        const h = HUECOS[t.forma];
        if (t.forma === 'dos') {
          if (!Array.isArray(t.etiquetas) || t.etiquetas.length !== 2) errores.push(`${en} · tarjeta.etiquetas: la forma «dos» pide dos etiquetas, como ["Antes", "Después"]`);
          else t.etiquetas.forEach((e, j) => texto(e, 16, `${en} · tarjeta.etiquetas[${j}]`, true));
        }
        if (t.forma === 'sello') texto(t.sello, 14, `${en} · tarjeta.sello`, true);
        if (t.ejemplo != null) {
          const ej = Array.isArray(t.ejemplo) ? t.ejemplo : [t.ejemplo];
          if (ej.length > h.n) errores.push(`${en} · tarjeta.ejemplo: la forma «${t.forma}» tiene ${h.n} hueco(s) y el ejemplo trae ${ej.length}`);
          ej.forEach((e, j) => texto(e, h.max, `${en} · tarjeta.ejemplo[${j}]`, true));
          if (ej.length < h.n) avisos.push(`${en}: la forma «${t.forma}» tiene ${h.n} líneas y el ejemplo trae ${ej.length}; las que faltan salen vacías en la tarjeta`);
        } else avisos.push(`${en}: sin «tarjeta.ejemplo» la tarjeta sale vacía hasta que la persona escribe`);
      }
      texto(t.rotulo, 48, `${en} · tarjeta.rotulo`, true);
    }
    if (d.regalo != null) {
      regalos++;
      if (typeof d.regalo !== 'object') errores.push(`${en} · regalo: tiene que llevar «texto» y, si hay, «url»`);
      else {
        texto(d.regalo.texto, 160, `${en} · regalo.texto`, true);
        texto(d.regalo.titulo, 60, `${en} · regalo.titulo`);
        if (d.regalo.url != null && !esUrl(d.regalo.url)) errores.push(`${en} · regalo.url: tiene que empezar por https:// o http://`);
      }
    }
    if (esTexto(d.titulo)) { const k = d.titulo.trim().toLocaleLowerCase('es'); if (titulos.has(k)) errores.push(`${en}: repite el título del día ${titulos.get(k)}`); else titulos.set(k, n); }
    const pasos = Array.isArray(d.practica) ? d.practica : [];
    if (esTexto(c.producto) && c.producto.trim().length > 2 && nombra([d.titulo, d.idea, d.porque, ...pasos].filter(esTexto).join(' '), c.producto)) nombran++;
    // Lo que se le pide hacer no puede depender del día en que lo lea (el ejemplo de la tarjeta sí puede nombrar un lunes).
    const atado = ATADO_A_FECHA.exec([d.idea, d.porque, ...pasos, d.copiar && d.copiar.texto].filter(esTexto).join(' '));
    if (atado) {
      const f = inicio && new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
      avisos.push(`${en}: dice «${atado[0]}»${f ? ` y se abre el ${f.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}. Quien lo sigue puede hacerlo otro día: comprueba que el texto se sostiene.`);
    }
  });

  // Criterios de calidad: no bloquean, pero un calendario que los incumple suele ser peor.
  if (nombran > 8) avisos.push(`El producto se nombra en ${nombran} de 25 días: a partir de 8 se lee como un anuncio. Que el día valga aunque no se compre nada.`);
  const usadas = Object.keys(formas);
  if (ocultos.length) avisos.push(`Por desvelar: ${ocultos.length === 25 ? 'los 25 días' : `${ocultos.length === 1 ? 'el día' : 'los días'} ${ocultos.join(', ')}`}. Se ven cerrados aunque haya pasado su fecha, y su texto no va en la página.`);
  if (tarjetas >= 10 && usadas.length < 3) avisos.push(`Solo se usan ${usadas.length} formas de tarjeta: con tres o más, las imágenes no se repiten.`);
  for (const f of usadas) if (formas[f] > 12) avisos.push(`La forma «${f}» sale en ${formas[f]} días: reparte más.`);
  if (grandes > 4) avisos.push(`Hay ${grandes} casillas de tamaño 3 o 4: si muchas son grandes, ninguna destaca. Con dos o tres basta.`);
  if (regalos > 0 && !HITOS.some((n) => c.dias[n - 1] && c.dias[n - 1].regalo)) avisos.push(`Hay regalos, pero ninguno en los días ${HITOS.join(', ')}: son los días en que más gente decide si sigue.`);
  return { errores, avisos };
}

// Mezcla dos colores #RRGGBB: `p` es cuánto del primero.
function mezcla(a, b, p) { const c = (x, i) => parseInt(x.slice(i, i + 2), 16); return '#' + [1, 3, 5].map((i) => Math.round(c(a, i) * p + c(b, i) * (1 - p)).toString(16).padStart(2, '0')).join(''); }
// Contraste WCAG entre dos colores #RRGGBB.
function contraste(a, b) {
  const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
