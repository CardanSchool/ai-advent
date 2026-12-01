# Seguridad

Si encuentras un fallo de seguridad (por ejemplo, un calendario que consigue ejecutar código en la página de
quien lo visita), **no abras un issue público**. Usa «Report a vulnerability» en la pestaña Security de este
repositorio: el informe nos llega solo a nosotros.

Lo que la herramienta promete, y que está escrito como tests:

- La orden y la página no tienen dependencias ni hacen ninguna llamada a internet.
- Lo que viene de un calendario se pinta siempre como texto, nunca como HTML, y los enlaces solo pueden ser
  `http` o `https`.
- Lo que escribe quien sigue un calendario se queda en su navegador.

Respondemos en cuanto podamos y te contamos qué vamos a hacer.
