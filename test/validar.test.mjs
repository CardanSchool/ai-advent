// El validador: qué impide montar un calendario y qué avisa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarCalendario, rotuloPractica, FORMAS } from '../src/validar.mjs';
import { ejemplo } from '../src/build.mjs';

const con = (cambio) => { const c = ejemplo(); cambio(c); return validarCalendario(c); };
const hay = (lista, trozo) => assert.ok(lista.some((e) => e.includes(trozo)), `esperaba «${trozo}» en:\n${lista.join('\n')}`);

test('el ejemplo no tiene errores ni avisos, y usa las cuatro formas de tarjeta', () => {
  const r = validarCalendario(ejemplo());
  assert.deepEqual(r.errores, []);
  assert.deepEqual(r.avisos, []);
  assert.deepEqual([...new Set(ejemplo().dias.map((d) => d.tarjeta.forma))].sort(), [...FORMAS].sort());
});

test('tienen que ser 25 días, numerados en orden y sin títulos repetidos', () => {
  hay(con((c) => c.dias.pop()).errores, 'hay 24 y tienen que ser 25');
  hay(con((c) => { c.dias[4].dia = 7; }).errores, 'día 5: su campo «dia» vale 7');
  hay(con((c) => { c.dias[9].titulo = c.dias[0].titulo; }).errores, 'día 10: repite el título del día 1');
});

test('lo que no cabe en la tarjeta es un error, con el día y el campo', () => {
  hay(con((c) => { c.dias[2].tarjeta.rotulo = 'x'.repeat(49); }).errores, 'día 3 · tarjeta.rotulo: tiene 49 caracteres y el máximo es 48');
  hay(con((c) => { c.dias[0].tarjeta.ejemplo = 'x'.repeat(111); }).errores, 'día 1 · tarjeta.ejemplo[0]');
  hay(con((c) => { c.dias[0].idea = 'x'.repeat(401); }).errores, 'día 1 · idea');
  hay(con((c) => { c.dias[0].practica = ['solo uno']; }).errores, 'entre 2 y 4 pasos');
});

test('cada forma pide lo suyo', () => {
  hay(con((c) => { c.dias[0].tarjeta.forma = 'collage'; }).errores, 'tarjeta.forma');
  hay(con((c) => { delete c.dias[2].tarjeta.etiquetas; }).errores, 'pide dos etiquetas');
  hay(con((c) => { delete c.dias[10].tarjeta.sello; }).errores, 'día 11 · tarjeta.sello: falta');
  hay(con((c) => { c.dias[0].tarjeta.ejemplo = ['uno', 'dos']; }).errores, 'tiene 1 hueco(s) y el ejemplo trae 2');
});

test('los enlaces solo pueden ser http(s): nada de javascript: ni data:', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,hola', 'ejemplo.com', 'https://a.com/"onmouseover="x'])
    hay(con((c) => { c.enlace.url = url; }).errores, 'enlace.url');
  hay(con((c) => { c.dias[0].regalo = { texto: 'Una guía', url: 'javascript:alert(1)' }; }).errores, 'regalo.url');
});

test('fecha y color con formato', () => {
  hay(con((c) => { c.empieza = '2026-02-30'; }).errores, 'empieza');
  hay(con((c) => { c.empieza = '1 de diciembre'; }).errores, 'empieza');
  hay(con((c) => { c.color = 'naranja'; }).errores, 'color');
  assert.deepEqual(con((c) => { delete c.empieza; delete c.color; delete c.enlace; }).errores, []);
  hay(con((c) => { c.dias[2].tamano = 5; }).errores, 'día 3 · tamano');
  hay(con((c) => { c.dias[2].tamano = 'grande'; }).errores, 'día 3 · tamano');
  assert.deepEqual(con((c) => { c.dias[0].tamano = 4; }).errores, [], 'el 4 (3 × 2) existe');
  assert.deepEqual(con((c) => { c.dias[0].tamano = 3; c.dias[2].tamano = 2; c.dias[24].tamano = 3; }), { errores: [], avisos: [] });
  hay(con((c) => { for (const n of [1, 3, 10, 17, 25]) c.dias[n - 1].tamano = 3; }).avisos, 'Hay 5 casillas de tamaño 3');
  hay(con((c) => { c.invita = 'sí'; }).errores, 'invita');
  hay(con((c) => { c.dias[0].icono = 'unicornio'; }).errores, 'día 1 · icono: «unicornio» no existe');
  hay(con((c) => { c.iconos = 'verano'; }).errores, 'iconos');
  hay(con((c) => { c.acento = 'otra cosa'; }).errores, 'acento');
  assert.deepEqual(con((c) => { c.dias[0].icono = 'bucle'; c.iconos = 'tecnologia'; c.acento = 'tu primer agente'; }).errores, []);
  assert.deepEqual(con((c) => { c.invita = true; }).errores, []);
});

test('avisa de lo que suele hacer peor un calendario, sin bloquear', () => {
  const anuncio = con((c) => { c.producto = 'Acme'; c.dias.slice(0, 9).forEach((d) => { d.idea = 'Con Acme ' + d.idea.slice(0, 300); }); });
  assert.deepEqual(anuncio.errores, []); hay(anuncio.avisos, 'se nombra en 9 de 25 días');
  hay(con((c) => c.dias.forEach((d) => { d.tarjeta = { forma: 'frase', rotulo: d.tarjeta.rotulo, ejemplo: 'Algo' }; })).avisos, 'formas de tarjeta');
  hay(con((c) => { c.dias[1].regalo = { texto: 'Una guía' }; }).avisos, 'ninguno en los días 3, 10, 17, 25');
  hay(con((c) => { c.color = '#F5E9A0'; }).avisos, 'se lee mal');
  hay(con((c) => { delete c.dias[0].tarjeta.ejemplo; }).avisos, 'día 1: sin «tarjeta.ejemplo»');
  hay(con((c) => { c.dias[1].tarjeta.ejemplo.pop(); }).avisos, 'día 2: la forma «lista» tiene 3 líneas y el ejemplo trae 2');
});

test('el producto cuenta como palabra entera: «Miga» no está en «amiga»', () => {
  const sin = con((c) => { c.producto = 'Miga'; c.dias.slice(0, 9).forEach((d) => { d.idea = 'Una amiga y unas migas. ' + d.idea.slice(0, 300); }); });
  assert.ok(!sin.avisos.some((a) => a.includes('se nombra en')), sin.avisos.join('\n'));
  hay(con((c) => { c.producto = 'Miga'; c.dias.slice(0, 9).forEach((d) => { d.idea = 'Con Miga, esto. ' + d.idea.slice(0, 300); }); }).avisos, 'se nombra en 9 de 25 días');
});

test('avisa si un día depende de la fecha en que se lee, y dice cuándo se abre', () => {
  hay(con((c) => { c.dias[12].practica[0] = 'Pide las respuestas antes del domingo.'; }).avisos, 'día 13: dice «domingo» y se abre el domingo, 13 de diciembre');
  hay(con((c) => { delete c.empieza; c.dias[3].idea = 'Mira la semana que viene. ' + c.dias[3].idea.slice(0, 300); }).avisos, 'día 4: dice «semana que viene». Quien');
  for (const expr of ['esta semana', 'la próxima semana', 'el mes que viene', 'el año que viene']) hay(con((c) => { c.dias[5].practica[0] = `Hazlo ${expr}.`; }).avisos, `día 6: dice «${expr.replace(/^(la|el) /, '')}»`);
  const ej = con((c) => { c.dias[0].tarjeta.ejemplo = 'Cada lunes, el resumen'; });
  assert.deepEqual(ej.avisos, [], 'el ejemplo de una tarjeta sí puede nombrar un lunes');
});

test('avisa si el título de la casilla se corta en el móvil, también el del regalo', () => {
  hay(con((c) => { c.dias[6].titulo = 'Un título bastante largo que en el móvil no cabe'; }).avisos, 'día 7 · titulo: tiene 48 caracteres');
  hay(con((c) => { c.dias[2].regalo = { texto: 'Un regalo.', titulo: 'Un regalo con un título demasiado largo para caber' }; }).avisos, 'día 3 · regalo.titulo: tiene 50');
  assert.deepEqual(con((c) => { c.dias[6].titulo = 'Un título corto'; }).avisos, []);
});

test('la marca del autor: logo incrustado (nunca una dirección), segundo color y letra', () => {
  const svg = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>').toString('base64');
  assert.deepEqual(con((c) => { c.logo = svg; c.color2 = '#F4C542'; c.letra = 'sans'; }), { errores: [], avisos: [] });
  for (const logo of ['logo.svg', 'https://ejemplo.com/logo.png', 'javascript:alert(1)', 'data:text/html;base64,PGI+', 'data:image/svg+xml,<svg onload=x>'])
    hay(con((c) => { c.logo = logo; }).errores, 'logo: con la orden, pon la ruta');
  hay(con((c) => { c.logo = 'data:image/png;base64,' + 'A'.repeat(300 * 1024); }).errores, 'logo: pesa más de 200 KB');
  hay(con((c) => { c.color2 = 'amarillo'; }).errores, 'color2: tiene que ser un color');
  assert.deepEqual(con((c) => { c.color2 = '#000000'; }).avisos, [], 'mezclado con el papel, hasta el negro se lee');
  hay(con((c) => { c.letra = 'Poppins'; }).errores, 'letra: tiene que ser serif o sans');
});

test('avisa si el enlace no cabe en la tarjeta', () => {
  hay(con((c) => { c.enlace.url = 'https://ejemplo.com/una/ruta/muy/larga?utm_source=calendario&utm_medium=tarjeta'; }).avisos, 'sale cortado');
  assert.deepEqual(con((c) => { c.enlace.url = 'https://ejemplo.com/prueba/'; }).avisos, []);
});

test('dónde se publica y su imagen: direcciones completas con https', () => {
  for (const k of ['web', 'imagen']) for (const v of ['ejemplo.com/adviento', 'http://ejemplo.com/', 'javascript:alert(1)'])
    hay(con((c) => { c[k] = v; }).errores, `${k}: tiene que ser una dirección completa`);
  hay(con((c) => { c.web = 'https://ejemplo.com/adviento/'; }).avisos, 'sin «imagen»');
  assert.deepEqual(con((c) => { c.web = 'https://ejemplo.com/adviento/'; c.imagen = 'https://ejemplo.com/adviento/portada.png'; }), { errores: [], avisos: [] });
});

test('un día «por desvelar» solo lleva número, tipo y tamaño: avisa, no bloquea', () => {
  const r = con((c) => { c.dias[6] = { dia: 7, tipo: 'Herramienta', tamano: 2 }; c.dias[7] = { dia: 8 }; });
  assert.deepEqual(r.errores, []); hay(r.avisos, 'Por desvelar: los días 7, 8');
  hay(con((c) => { c.dias.forEach((d, i) => { c.dias[i] = { dia: i + 1 }; }); }).avisos, 'Por desvelar: los 25 días');
  // Con algo de contenido ya no está por desvelar: le falta lo obligatorio.
  hay(con((c) => { c.dias[6] = { dia: 7, idea: 'Algo' }; }).errores, 'día 7 · titulo: falta');
  hay(con((c) => { c.dias[6] = { dia: 7, regalo: { texto: 'x' } }; }).errores, 'un día por desvelar no lleva regalo');
  hay(con((c) => { c.dias[6].tipo = 'Una herramienta muy larga'; }).errores, 'día 7 · tipo');
});

test('la tarjeta para rellenar es opcional; sin ella tampoco hace falta la pregunta', () => {
  assert.deepEqual(con((c) => c.dias.forEach((d) => { delete d.tarjeta; delete d.pregunta; })), { errores: [], avisos: [] });
  hay(con((c) => { delete c.dias[0].pregunta; }).errores, 'día 1 · pregunta: falta');
});

test('«Mejóralo tú» y «De quién es»: opcionales, y el repo siempre de GitHub', () => {
  const mejora = { nombre: 'Platón', repo: 'https://github.com/CardanSchool/platon' };
  const origen = { repo: 'menkesu/awesome-pm-skills', filas: [['Lo hizo', 'menkesu'], ['Licencia', 'MIT']], revisado: 'Lo revisamos el 14/12.' };
  assert.deepEqual(con((c) => { c.dias[4].mejora = mejora; c.dias[5].origen = origen; }), { errores: [], avisos: [] });
  hay(con((c) => { c.dias[4].mejora = { ...mejora, repo: 'https://gitlab.com/x/y' }; }).errores, 'día 5 · mejora.repo: tiene que ser un repositorio de GitHub');
  hay(con((c) => { c.dias[4].mejora = { ...mejora, repo: 'javascript:alert(1)' }; }).errores, 'día 5 · mejora.repo');
  hay(con((c) => { c.dias[4].mejora = { repo: mejora.repo }; }).errores, 'día 5 · mejora.nombre: falta');
  hay(con((c) => { c.dias[5].origen = { ...origen, repo: 'https://github.com/menkesu/awesome-pm-skills' }; }).errores, 'día 6 · origen.repo');
  hay(con((c) => { c.dias[5].origen = { ...origen, filas: [] }; }).errores, 'día 6 · origen.filas');
  hay(con((c) => { c.dias[5].origen = { ...origen, filas: [['Lo hizo']] }; }).errores, 'día 6 · origen.filas[0]');
  // Solos no son contenido: un día con número y `mejora` sigue por desvelar.
  hay(con((c) => { c.dias[6] = { dia: 7, mejora }; }).avisos, 'Por desvelar: el día 7');
});

test('un día puede llevar su propio enlace (texto y url http/https)', () => {
  assert.deepEqual(con((c) => { c.dias[4].enlace = { texto: 'Abrir la herramienta', url: 'https://github.com/x/y' }; }).errores, []);
  hay(con((c) => { c.dias[4].enlace = { texto: 'Abrir', url: 'javascript:alert(1)' }; }).errores, 'día 5 · enlace.url');
  hay(con((c) => { c.dias[4].enlace = { url: 'https://a.com' }; }).errores, 'día 5 · enlace.texto: falta');
  hay(con((c) => { c.dias[4].icono = 'candado'; }).errores, '«candado» no existe');
});

test('la práctica promete minutos solo donde son verdad: los de `duracion`, cinco por defecto y ninguno en una herramienta', () => {
  assert.equal(rotuloPractica({}), 'Pruébalo · 5 min');
  assert.equal(rotuloPractica({ tipo: 'Consejo' }), 'Pruébalo · 5 min');
  assert.equal(rotuloPractica({ tipo: 'Herramienta' }), 'Pruébalo');
  assert.equal(rotuloPractica({ tipo: ' herramienta ' }), 'Pruébalo');
  assert.equal(rotuloPractica({ tipo: 'Herramienta', duracion: ' 5 min ' }), 'Pruébalo · 5 min');
  assert.equal(rotuloPractica({ duracion: 'media hora' }), 'Pruébalo · media hora');
  assert.equal(rotuloPractica({ tipo: 'Herramienta', duracion: 10 }), 'Pruébalo', 'lo que no es un texto no se pinta');
  assert.deepEqual(con((c) => { c.dias[4].duracion = '10 min'; }), { errores: [], avisos: [] });
  hay(con((c) => { c.dias[4].duracion = 'x'.repeat(17); }).errores, 'día 5 · duracion: tiene 17 caracteres y el máximo es 16');
  hay(con((c) => { c.dias[4].duracion = 10; }).errores, 'día 5 · duracion: tiene que ser un texto');
  // Sola no es contenido: un día con número y duración sigue por desvelar.
  hay(con((c) => { c.dias[6] = { dia: 7, duracion: '5 min' }; }).avisos, 'Por desvelar: el día 7');
});

test('lo que no es un calendario no revienta: devuelve un error', () => {
  for (const x of [null, [], 'hola', 3, {}, { dias: 'no' }, { dias: [null] }]) assert.ok(validarCalendario(x).errores.length > 0);
});
