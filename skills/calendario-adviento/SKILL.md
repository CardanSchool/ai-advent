---
name: calendario-adviento
description: Crea el calendario de adviento de un producto (25 días, una idea al día, una práctica de cinco minutos y una tarjeta para compartir) y lo monta en un solo archivo HTML. Úsala cuando pidan «crea el calendario de adviento de mi producto», un reto de 25 días para su público o una campaña diaria para diciembre.
---

# Calendario de adviento de un producto

Las instrucciones completas están en `${CLAUDE_PLUGIN_ROOT}/AGENTS.md`. Léelo entero antes de empezar y síguelo
por el camino 6A, con estas diferencias:

- **Ya tienes el repo: no lo clones.** La orden es `node "${CLAUDE_PLUGIN_ROOT}/bin/advent.mjs" <ruta>/calendario.json`.
- El ejemplo completo está en `${CLAUDE_PLUGIN_ROOT}/ejemplo/calendario.json`.
- Si la ruta de arriba no existe (la skill se copió suelta, sin el plugin), `AGENTS.md` y `bin/` están dos
  carpetas por encima de este archivo. Si tampoco están, sigue `AGENTS.md` desde
  https://github.com/CardanSchool/ai-advent, clonando el repo como dice su paso 6A.

Lo que no cambia: preguntas solo lo que no encuentres, paras una vez para que apruebe los 25 títulos, no
inventas nada del producto y no publicas nada por tu cuenta.
