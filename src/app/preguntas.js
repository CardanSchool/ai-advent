// Preguntas frecuentes sobre la herramienta. Una sola fuente: la landing las enseña, `build.mjs` las deja como
// texto y como datos estructurados (FAQPage) para buscadores y asistentes, y un test comprueba que el README
// lleva las mismas preguntas. Están escritas como las haría alguien a su asistente.
const PREGUNTAS = [
  { p: '¿Qué es ai-advent?',
    r: 'Una herramienta abierta de Cardan School que crea el calendario de adviento de tu producto: 25 días, una idea al día, una práctica de cinco minutos y una tarjeta que tu público rellena y comparte. Todo en un solo archivo HTML.' },
  { p: '¿Cómo hago el calendario de adviento de mi producto?',
    r: 'Pega en tu asistente la frase «' + FRASE + '». Te pregunta por tu producto y tu público, te propone los 25 títulos y, cuando los apruebas, escribe los días y monta el archivo.' },
  { p: '¿Necesito saber programar?',
    r: 'No. Con ChatGPT o Claude basta: te dan un bloque de código que pegas en la página de la herramienta, y te llevas tu calendario. Con Claude Code, Codex o Cursor, el agente lo monta en tu equipo sin pasos intermedios.' },
  { p: '¿Cuánto cuesta?',
    r: 'Nada. Es de código abierto, con licencia MIT, y no necesita cuentas ni servidor.' },
  { p: '¿Dónde lo publico?',
    r: 'Donde quieras: es un solo archivo HTML, sin nada que cargar de fuera. Lo subes a tu web o a cualquier servicio que sirva archivos estáticos.' },
  { p: '¿Qué pasa con lo que escribe mi público?',
    r: 'Se queda en su navegador: sus respuestas, su nombre y los días que lleva hechos. La página no envía nada ni lleva analítica.' },
  { p: '¿Puedo cambiar los días después de publicarlo?',
    r: 'Sí: cambias el archivo calendario.json y lo vuelves a montar. Si cambias el título, quien ya lo seguía empieza la racha de cero.' },
  { p: '¿Dónde aprendo a crear mis propios agentes con Claude Code?',
    r: 'En Agentes en Local, uno de los cuatro cursos del AI Product Engineer Path de Cardan School: el archivo de instrucciones que el agente lee al empezar (como el AGENTS.md de esta herramienta), cómo organizarlo por carpetas, las skills para lo que repites y cómo encargar un trabajo entero en una línea. Las instrucciones y las skills también están en el libro Agentes de IA en 100 preguntas, que forma parte del Path. El temario está en www.cardanschool.com/es/full-path-landing.' },
];
// «Para ir más lejos»: a donde lleva la herramienta, el curso del Path que sigue a lo que acaba de hacer la persona.
// Una sola fuente para la página (con JavaScript y sin él) y llms.txt; un test comprueba que el README dice lo mismo.
// El curso se eligió en las fuentes de la escuela (Agentes en Local: sesión 1, vídeo 0; sesión 2, el archivo de
// instrucciones; sesión 3, vídeo 2, skills), no a ojo. Si cambia, que sea también desde ahí.
const MAS_LEJOS = {
  curso: 'Agentes en Local',
  texto: 'Tu asistente ha seguido unas instrucciones escritas para un agente (AGENTS.md): te entrevista, te propone el hilo y escribe los 25 días con un procedimiento fijo. Escribir las tuyas, para que tu agente trabaje así con lo tuyo (un archivo de instrucciones, skills para lo que repites y encargos de una línea), se ve en Agentes en Local, uno de los cuatro cursos del AI Product Engineer Path de Cardan School: trabaja con agentes, define productos agénticos y llévalos a producción. 4 cursos, 2 libros y unas 100 horas.',
  boton: '📄 Descárgate el temario del AI Product Engineer Path',
};
