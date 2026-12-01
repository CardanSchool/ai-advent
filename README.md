# ai-advent · El calendario de adviento de tu producto

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026) · YOUR AI-NATIVE SCHOOL.**

ai-advent crea el calendario de adviento de tu producto con tu asistente de IA: 25 días, una idea al día, una
práctica de cinco minutos y una tarjeta para compartir: ya hecha, con el título y el porqué del día, o una que tu
público rellena con lo suyo, si el día la trae. Tu asistente lo escribe
contigo y esto lo monta en un solo archivo HTML, sin cuentas ni servidor, que publicas donde quieras.

Pega esto en Claude Code, en ChatGPT o en el asistente que uses:

```
Crea el calendario de adviento de mi producto siguiendo https://github.com/CardanSchool/ai-advent
```

**In English.** ai-advent builds an advent calendar for your product with your AI assistant: 25 days, one idea a
day, a five-minute practice and a card your audience fills in and shares, in a single HTML file. Paste the line
above into Claude Code, ChatGPT or any assistant. For now the calendars and the page are in Spanish.

![Demo: las 25 casillas, un día y su tarjeta](docs/img/demo.gif)

## Cómo funciona

Tu asistente lee este repo y sigue [`AGENTS.md`](AGENTS.md): te pregunta por tu producto y tu público, te propone
los 25 títulos y, cuando los apruebas, escribe los días, los revisa y monta el calendario.

- **Si puede ejecutar comandos en tu equipo** (Claude Code, Codex, Cursor), te deja el archivo hecho y te abre
  una vista previa.
- **Si no puede** (ChatGPT, Claude en el navegador), te da un bloque de código: lo pegas en la
  [página de la herramienta](https://cardanschool.github.io/ai-advent/), revisas los 25 días y descargas tu archivo.

## Antes y después

| Antes | Después |
|---|---|
| Una lista de 25 ideas en un documento | Un calendario con 25 casillas que se abren día a día |
| Publicaciones sueltas que explican tu producto | Un camino con un hilo: el día 25 la persona tiene algo entero |
| Tú compartes y tu público mira | Tu público hace una práctica de cinco minutos y comparte **su** tarjeta |
| Una herramienta de campañas, una cuenta y un servidor | Un archivo HTML: sin cuentas, sin servidor y sin nada que cargar de fuera |

## Qué hay en cada día

| | |
|---|---|
| **La idea** | Un concepto, explicado para alguien que no conoce tu producto |
| **Por qué importa** | El criterio que se lleva: cuándo aplica y cuándo no |
| **Práctica de cinco minutos** | De dos a cuatro pasos sobre su propio trabajo. Si un día lleva otra duración, se dice (`duracion`) |
| **Para copiar** | Un prompt, una plantilla o una lista lista para usar (opcional) |
| **Regalo** | Lo que quieras regalar ese día, con su enlace (opcional) |
| **Su tarjeta** | Escribe una línea, pone su nombre y descarga la imagen para publicarla (o, si el día no trae tarjeta para rellenar, una ya hecha con el título y el porqué) |
| **Mañana** | Un adelanto del día siguiente, sin desvelar su título |

Las 25 casillas forman un mosaico: cada una ocupa una, dos, cuatro o seis celdas según lo que lleva dentro. Cerrada
se ve apagada, con un candado y, si lo tiene, su tipo; la que se puede abrir lleva una línea de troquel, y al
pulsarla se arranca la tira y se entra en el día. Un día puede ir «por desvelar» (solo su número y su tipo): se ve
cerrado hasta que lo escribes y vuelves a montar el calendario. El dibujo de cada día se elige entre 38 iconos de
línea (construir y tecnología, o Navidad), y el color de tu marca señala una sola cosa: los días con regalo y el 25.

**Con tu marca.** Tu logo va en la cabecera y en cada tarjeta; tu segundo color tiñe las casillas suaves, y los
titulares van con remates o sin ellos, como tu letra. Lo puedes probar en la vista previa, con «Tu marca», y
descargarlo ya cambiado. Lo que no cambia es la estructura (el mosaico, la retícula, las tarjetas) ni la firma:
«Hecho con ai-advent» y el logo de Cardan School, pequeños, en el pie.

Las tarjetas tienen cuatro formas (una frase, una lista de tres, un antes y después, y un sello) y llevan la
casilla del día, tu logo (o el nombre de tu producto) y tu enlace. Además está **la racha**: las 25 casillas, marcadas las
que has abierto. Con las 25, es la insignia.

![La tarjeta de un día](docs/img/tarjeta.png)

## Ver un ejemplo

[`docs/ejemplo.html`](docs/ejemplo.html) es un calendario completo: «25 días para diseñar tu primer agente», de
Cardan School. Ábrelo en el navegador, sin servidor. Lleva fecha de inicio: para ver los 25 días abiertos, añade
`?previa` a la dirección. El calendario del que sale es [`ejemplo/calendario.json`](ejemplo/calendario.json).

## A mano

Necesitas Node 18 o superior. Sin dependencias.

```bash
git clone https://github.com/CardanSchool/ai-advent
cd ai-advent
node bin/advent.mjs ejemplo/calendario.json
```

Deja `calendario-<producto>.html` junto al JSON y abre una vista previa con los 25 días abiertos.

| Opción | Para qué |
|---|---|
| `--check` | Solo comprobar el calendario: errores y avisos de calidad, sin escribir la página |
| `--out <archivo>` | Guardar el HTML en otro sitio |
| `--no-open` | No abrir el navegador |

El formato del calendario y sus límites están en [`AGENTS.md`](AGENTS.md#5-el-formato-calendariojson).

## Publicarlo para que te encuentren

El archivo ya lleva su contenido como texto (lo leen los buscadores y los asistentes que no ejecutan
JavaScript) y datos estructurados de schema.org con los 25 días. Si además le dices dónde lo vas a publicar:

1. Pon en `calendario.json` la dirección en `web` (por ejemplo, `https://tuweb.com/adviento/`).
2. En la vista previa, «Imagen para enlaces» descarga la imagen de 1200 × 630. Súbela junto al HTML y pon su
   dirección en `imagen`: es la que sale al compartir el enlace en LinkedIn, X o WhatsApp.
3. Vuelve a montarlo. La orden deja también `llms.txt` (un resumen para asistentes de IA) y `sitemap.xml`:
   súbelos junto al HTML, o suma su contenido a los de tu web.

## Como skill de Claude Code

```
/plugin marketplace add CardanSchool/ai-advent
/plugin install ai-advent@cardan-school
```

Después, `/ai-advent:calendario-adviento`, o pídeselo con tus palabras.

## Lo que comprueba por ti

La orden no monta un calendario con errores (faltan días, textos que no caben en la tarjeta, enlaces que no son
`https://`) y avisa de lo que suele hacerlo peor:

- El producto se nombra en más de 8 de los 25 días: se lee como un anuncio.
- Se usan menos de tres formas de tarjeta, o una sale más de 12 veces.
- Un día dice «el domingo» o «la semana que viene»: te dice en qué fecha se abre, para que compruebes que el
  texto se sostiene aunque alguien lo haga otro día.
- El enlace es largo y sale cortado en las tarjetas, o el título de un día no cabe en la casilla del móvil.
- Hay regalos, pero ninguno en los días 3, 10, 17 y 25.
- El color elegido se lee mal sobre el papel de las tarjetas.
- Una tarjeta no trae ejemplo y sale vacía hasta que alguien escribe.
- Tiene dirección, pero no imagen: el enlace saldría sin vista previa.

## Para ir más lejos

Tu asistente ha seguido unas instrucciones escritas para un agente (`AGENTS.md`): te entrevista, te propone el hilo
y escribe los 25 días con un procedimiento fijo. Escribir las tuyas, para que tu agente trabaje así con lo tuyo (un
archivo de instrucciones, skills para lo que repites y encargos de una línea), se ve en **Agentes en Local**, uno de
los cuatro cursos del **AI Product Engineer Path** de Cardan School: trabaja con agentes, define productos agénticos
y llévalos a producción. 4 cursos, 2 libros y unas 100 horas.

[📄 Descárgate el temario del AI Product Engineer Path](https://www.cardanschool.com/es/full-path-landing?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026#temario)

## Preguntas frecuentes

**¿Qué es ai-advent?**
Una herramienta abierta de Cardan School que crea el calendario de adviento de tu producto: 25 días, una idea al
día, una práctica de cinco minutos y una tarjeta que tu público rellena y comparte. Todo en un solo archivo HTML.

**¿Cómo hago el calendario de adviento de mi producto?**
Pega en tu asistente la frase de arriba. Te pregunta por tu producto y tu público, te propone los 25 títulos y,
cuando los apruebas, escribe los días y monta el archivo.

**¿Necesito saber programar?**
No. Con ChatGPT o Claude basta: te dan un bloque de código que pegas en la página de la herramienta, y te llevas
tu calendario. Con Claude Code, Codex o Cursor, el agente lo monta en tu equipo sin pasos intermedios.

**¿Cuánto cuesta?**
Nada. Es de código abierto, con licencia MIT, y no necesita cuentas ni servidor.

**¿Dónde lo publico?**
Donde quieras: es un solo archivo HTML, sin nada que cargar de fuera. Lo subes a tu web o a cualquier servicio
que sirva archivos estáticos.

**¿Qué pasa con lo que escribe mi público?**
Se queda en su navegador: sus respuestas, su nombre y los días que lleva abiertos. La página no envía nada ni lleva
analítica.

**¿Puedo cambiar los días después de publicarlo?**
Sí: cambias el archivo `calendario.json` y lo vuelves a montar. Si cambias el título, quien ya lo seguía empieza
la racha de cero.

**¿Dónde aprendo a crear mis propios agentes con Claude Code?**
En Agentes en Local, uno de los cuatro cursos del AI Product Engineer Path de Cardan School: el archivo de
instrucciones que el agente lee al empezar (como el `AGENTS.md` de esta herramienta), cómo organizarlo por
carpetas, las skills para lo que repites y cómo encargar un trabajo entero en una línea. Las instrucciones y las
skills también están en el libro Agentes de IA en 100 preguntas, que forma parte del Path. El temario está en
[www.cardanschool.com/es/full-path-landing](https://www.cardanschool.com/es/full-path-landing?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026#temario).

## Prompts explicados

En [`prompts/`](prompts/) está el porqué de cada parte de lo que hace el agente: qué pregunta y qué no, por qué
el calendario necesita un hilo, cómo se escribe un día y cómo se revisa.

## Privacidad

- **No hay servidor.** El calendario es un archivo: lleva dentro sus tipografías y no carga nada de fuera. Lo
  único que apunta a internet son enlaces que alguien pulsa: los tuyos, LinkedIn, X, WhatsApp, este repo y
  Cardan School.
- **Lo que escribe tu público se queda en su navegador:** sus respuestas, su nombre y los días que lleva abiertos.
  No te llega a ti ni a nadie. Por eso tampoco hay estadísticas.
- **Lo que pegas en la página se queda en tu navegador.**

Hay tests que lo vigilan (`npm test`): que la página no pide nada a internet y qué enlaces lleva.

## Límites conocidos

- **La fecha ordena, no protege.** Los 25 días van dentro del archivo: quien mire el código los ve todos.
- **Antes de la fecha de inicio, el día 1 está abierto** como muestra. No se puede cerrar.
- **No sabe quién ha terminado.** La racha vive en el navegador de cada persona: si regalas algo por completar
  los 25 días, la comprobación es tuya (por ejemplo, que te enseñen su insignia).
- Si cambias el título del calendario después de publicarlo, quien ya lo seguía empieza la racha de cero.
- Probado en Windows con Chromium. Sin probar todavía en Mac, en Linux ni en un iPhone.
- Solo en español.

## Contribuir

¿Has hecho el tuyo? Enséñalo con la plantilla «Enseña tu calendario» de los issues. Para errores y cambios, mira
[`CONTRIBUTING.md`](CONTRIBUTING.md); para fallos de seguridad, [`SECURITY.md`](SECURITY.md).

## Quién hay detrás

[Cardan School](https://www.cardanschool.com/es?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026) enseña a construir y lanzar tu propio producto con Claude Code y
agentes de IA, de la idea a producción. Un squad de producto, en una sola persona.

- [El Radar](https://www.cardanschool.com/es/radar?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026): un test de 60 segundos que te dice qué nivel de builder eres y por
  dónde empezar.
- [Webinars](https://www.cardanschool.com/es/webinars?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026), en directo.
- [Contexto](https://www.cardanschool.com/es/contexto?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026): el podcast y la newsletter de Manu López, cada viernes.

## Licencia

[MIT](LICENSE) para el código. Las tipografías Inter, Source Serif 4 y Space Mono van incrustadas bajo la licencia
SIL OFL 1.1 ([`licenses/`](licenses/)). Los logos de Cardan School no entran en la licencia MIT.

## Desarrollo

```bash
npm test         # el validador, la página (sin red, enlaces, texto sin JavaScript, datos estructurados) y los textos
npm run build    # regenera docs/index.html, docs/ejemplo.html, docs/llms.txt y docs/sitemap.xml desde src/app
```

## Más herramientas de Cardan School

- [Builder Recap](https://github.com/CardanSchool/builder-recap): tu año construyendo con IA, en tarjetas para
  compartir.
- [Platón](https://github.com/CardanSchool/platon): tu prioridad del trimestre, revisada cada viernes con tu
  asistente de IA.
- [El calendario de adviento de Cardan School](https://www.cardanschool.com/adviento?utm_source=ai-advent&utm_medium=readme&utm_campaign=adviento-2026): ai-advent es el día 3. Cada
  día, una herramienta nueva en www.cardanschool.com/adviento.
