// Iconos de línea, dibujados a mano en una caja de 24 × 24 (solo trazados). Sin librería y sin cargar nada.
// El de cada día se elige con `icono`: que dibuje el concepto del día, no que lo adorne. Lo usan la página y el
// validador (por eso vive aparte).
const ICONOS = {
  // Construir y tecnología
  bucle: ['M4.5 12a7.5 7.5 0 0 1 12.8-5.3L19.5 9', 'M19.5 4.5V9H15', 'M19.5 12a7.5 7.5 0 0 1-12.8 5.3L4.5 15', 'M4.5 19.5V15H9'],
  herramienta: ['M14.5 5.5a4 4 0 0 0-5.2 5.2L4 16l4 4 5.3-5.3a4 4 0 0 0 5.2-5.2l-2.5 2.5-2.5-.5-.5-2.5z'],
  documento: ['M7 3.5h7l4 4v13H7z', 'M14 3.5v4h4', 'M9.5 12h6', 'M9.5 15.5h6'],
  lista: ['M9 6.5h10.5', 'M9 12h10.5', 'M9 17.5h10.5', 'M4.5 6.5h.01', 'M4.5 12h.01', 'M4.5 17.5h.01'],
  bifurcacion: ['M6 4v16', 'M6 13c0-4 4-5 8-5h4', 'M15 5l3 3-3 3'],
  ventana: ['M3.5 5.5h17v13h-17z', 'M3.5 9h17', 'M6 7.25h.01', 'M8.5 7.25h.01'],
  lupa: ['M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13', 'M15.5 15.5l5 5'],
  ruta: ['M5 6.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0', 'M16 17.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0', 'M8 6.5h6.5a3 3 0 0 1 0 6h-5a2.5 2.5 0 0 0 0 5H16'],
  diana: ['M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16', 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8', 'M12 12h.01'],
  chip: ['M7 7h10v10H7z', 'M10 10h4v4h-4z', 'M9.5 4v3', 'M14.5 4v3', 'M9.5 17v3', 'M14.5 17v3', 'M4 9.5h3', 'M4 14.5h3', 'M17 9.5h3', 'M17 14.5h3'],
  cubo: ['M12 3.5l7.5 4.25v8.5L12 20.5l-7.5-4.25v-8.5z', 'M4.5 7.75L12 12l7.5-4.25', 'M12 12v8.5'],
  enchufe: ['M9 3.5v4', 'M15 3.5v4', 'M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0z', 'M12 16.5v4'],
  carpeta: ['M3.5 6.5h6l2 2.5h9v10h-17z'],
  nodos: ['M10 3.5h4v4h-4z', 'M4 16.5h4v4H4z', 'M16 16.5h4v4h-4z', 'M12 7.5V12', 'M6 16.5V12h12v4.5'],
  firma: ['M4.5 19.5l1-4L16 5l3 3L8.5 18.5z', 'M14 7l3 3', 'M13 19.5h6.5'],
  escudo: ['M12 3.5l7 2.5v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z'],
  alerta: ['M12 4l9 15.5H3z', 'M12 10v4.5', 'M12 17h.01'],
  examen: ['M7 5.5h10v15H7z', 'M9.5 4h5v3h-5z', 'M9.5 13.5l2 2 3.5-4'],
  dial: ['M4.5 16a7.5 7.5 0 0 1 15 0', 'M12 16l3.5-4.5', 'M12 16h.01', 'M3 19h18'],
  pulso: ['M3 12h4l2.5-6 4 12 2.5-6h5'],
  reloj: ['M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16', 'M12 7.5V12l3 2'],
  mensaje: ['M4 5.5h16V16h-9.5l-4 3.5V16H4z'],
  servidor: ['M4 5h16v6H4z', 'M4 13h16v6H4z', 'M7 8h.01', 'M7 16h.01', 'M10.5 8h6', 'M10.5 16h6'],
  chispa: ['M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2L5 10.5l5.200-1.8z', 'M18.5 15.5v4', 'M16.500 17.5h4'],
  plano: ['M4 4.5h16v15H4z', 'M4 9.5h16', 'M9.5 9.5v10', 'M12.5 13H17', 'M12.5 16h3'],
  terminal: ['M3.5 5h17v14h-17z', 'M7 9.5l3 2.5-3 2.5', 'M12.5 15H17'],
  codigo: ['M8.5 7l-5 5 5 5', 'M15.5 7l5 5-5 5', 'M13.5 5l-3 14'],
  rayo: ['M13 3.5L5.5 13.5H11l-1 7 7.500-10H12z'],
  // Navidad
  arbol: ['M12 3l4 5h-2l4 5h-2l4 5H4l4-5H6l4-5H8z', 'M12 18v3'],
  estrella: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z'],
  bola: ['M6 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0', 'M10.5 8.2V5.8h3v2.4', 'M12 5.8V3.5', 'M6.6 12.4c3.4 1.5 7.4 1.5 10.8 0'],
  copo: ['M12 3v18', 'M4.2 7.5l15.6 9', 'M19.8 7.5l-15.6 9', 'M12 6.2l-2-2m2 2l2-2', 'M12 17.8l-2 2m2-2l2 2'],
  vela: ['M9 11h6v9H9z', 'M12 4c1.8 2 1.8 4 0 5-1.8-1-1.8-3 0-5z', 'M9 15h6'],
  campana: ['M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z', 'M10.5 20a1.5 1.5 0 0 0 3 0', 'M12 5V3.5'],
  taza: ['M5 10h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z', 'M16 11.5h1.5a2 2 0 0 1 0 4H16', 'M8 7V5.5', 'M11 7V5.5', 'M14 7V5.5'],
  calcetin: ['M9 4h6v8l3.5 3.5a3 3 0 0 1-4.2 4.2L9 14.5z', 'M9 7.5h6'],
  luna: ['M17.5 14.5a7 7 0 0 1-8-8 7 7 0 1 0 8 8z', 'M17 4.5v3', 'M15.5 6h3'],
  // Estados
  regalo: ['M4.5 11h15v9h-15z', 'M3.5 7.5h17V11h-17z', 'M12 7.5V20', 'M12 7.5c-1.6-3.2-5-3.2-5-.9 0 1.6 3 .9 5 .9z', 'M12 7.5c1.6-3.2 5-3.2 5-.9 0 1.6-3 .9-5 .9z'],
  hecho: ['M5 12.5l4.5 4.5L19 7.5'],
  candado: ['M7.5 10.5V7.5a4.5 4.5 0 0 1 9 0v3', 'M4.5 10.5h15v10h-15z', 'M12 14.5v2.5'],
};
// Los de los estados: los pinta la página, no los elige quien escribe el calendario.
const ICONOS_INTERNOS = ['hecho', 'candado'];
// Los que se reparten solos cuando un día no dice su `icono`, según `iconos` en el calendario.
const JUEGOS = {
  navidad: ['arbol', 'estrella', 'bola', 'copo', 'vela', 'campana', 'taza', 'calcetin', 'luna'],
  tecnologia: ['bucle', 'herramienta', 'documento', 'chip', 'cubo', 'enchufe', 'nodos', 'terminal', 'codigo', 'pulso', 'servidor', 'chispa', 'rayo'],
};

// El tono de cada casilla. El naranja significa una sola cosa: aquí hay premio (un día con regalo, o el 25).
// El resto alterna papel, arena y tinta, con una casilla en tinta cada cuatro o cinco. Lo usan la página y las tarjetas.
const TONOS = ['tinta', 'papel', 'arena', 'papel', 'arena', 'papel', 'papel', 'tinta', 'papel', 'papel', 'papel', 'arena', 'papel',
  'arena', 'tinta', 'papel', 'papel', 'arena', 'papel', 'tinta', 'arena', 'tinta', 'papel', 'papel', 'papel'];
const tonoDe = (d) => (d.regalo || d.dia === 25 ? 'acento' : TONOS[(d.dia - 1) % TONOS.length]);
// El dibujo de cada día: el suyo si lo dice (`icono`); si no, uno del juego del calendario (`iconos`), por turno.
function iconoDe(cal, d) {
  const juego = JUEGOS[cal.iconos] || JUEGOS.navidad;
  return d.icono && ICONOS[d.icono] ? d.icono : juego[(d.dia - 1) % juego.length];
}
