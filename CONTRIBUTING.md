# Cómo contribuir

Gracias por querer mejorar ai-advent. Lo más útil, por orden:

1. **Enséñanos tu calendario** con la plantilla «Enseña tu calendario». Saber qué productos lo usan y qué les
   costó es lo que más nos ayuda a mejorar las instrucciones.
2. **Cuéntanos qué no funcionó** con la plantilla «Algo no funciona», sobre todo si tu asistente no entendió
   [`AGENTS.md`](AGENTS.md). Las instrucciones son el producto: una frase ambigua ahí da calendarios peores.
3. **Propón tú el cambio**, con un *pull request*. No hace falta saber programar: pega en tu asistente

   > Quiero proponer una mejora a ai-advent siguiendo github.com/CardanSchool/ai-advent

   y te acompaña paso a paso (`AGENTS.md`, «Proponer una mejora»): te enseña qué se envía y no manda nada sin tu
   OK. Necesitas una cuenta de GitHub.

## Qué aceptamos

- **Arreglos**: algo que el asistente hace mal o distinto de lo que dice `AGENTS.md`, un error del validador, una
  tarjeta o una página que no se pinta bien.
- **Textos más claros**: una instrucción que se entiende mal, un paso que se puede decir con menos palabras.
- **Casos que faltan**: un tipo de producto o de público que las instrucciones no cubren.

## Qué no

- Cambios que rompan el formato de `calendario.json`: los calendarios que ya existen tienen que seguir montando.
- Dependencias nuevas o llamadas a internet desde la orden o la página.
- Cambios en el pie de la página o en el crédito de las tarjetas.

## Antes de abrir un pull request

Ni tu `calendario.json`, ni tu logo, ni nada de tu producto o tu público va en el cambio ni en el texto del *pull
request*. Si pones un ejemplo, que sea inventado.

```bash
npm test         # sin dependencias: Node 18 o superior
npm run build    # si tocas src/app o el ejemplo: regenera docs/
```

Las reglas que vigilan los tests y que conviene saber antes de empezar:

- **Sin dependencias y sin red.** Ni la orden ni la página cargan nada de fuera. Un enlace nuevo en la página es
  una decisión y va en `src/app/enlaces.js`.
- **Lo que viene del calendario se pinta como texto**, nunca como HTML.
- **Una sola fuente.** El validador, los iconos, las preguntas frecuentes y lo que se publica viven en
  `src/app/` y los usan a la vez la orden y la página.
- **El idioma es el español de España**, con la voz de Cardan School: hay un test con las palabras que la marca
  no usa (`test/textos.test.mjs`).
- Si cambias cómo se dibuja una tarjeta o la landing, mírala en un navegador: los tests no ven el dibujo.

Si cambias `AGENTS.md`, prueba la frase de principio a fin con un producto inventado. Pequeños cambios de
redacción cambian mucho lo que hace un asistente.

Lo revisa el equipo de Cardan School. Te contestamos en el propio *pull request*; si no lo aceptamos, te decimos
por qué. Si lo que has encontrado es un fallo de seguridad, no abras un *pull request* ni un issue: mira
[`SECURITY.md`](SECURITY.md).
