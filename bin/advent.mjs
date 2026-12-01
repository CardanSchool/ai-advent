#!/usr/bin/env node
// ai-advent · Cardan School. Lee el calendario que ha escrito el agente, lo comprueba, monta la página y la abre.
// Sin dependencias y sin red: no envía nada.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { validarCalendario } from '../src/validar.mjs';
import { buildPage, llmsTxt, sitemapXml } from '../src/build.mjs';

const args = process.argv.slice(2);
const opt = { file: null, out: null, open: true, check: false };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--out') opt.out = args[++i];
  else if (a === '--no-open') opt.open = false;
  else if (a === '--check') opt.check = true;
  else if (a === '--help' || a === '-h') {
    console.log([
      'Uso: node bin/advent.mjs <calendario.json> [opciones]',
      '',
      '  --check           Solo comprobar el calendario: no escribe la página',
      '  --out <archivo>   Dónde guardar el HTML (por defecto, junto al calendario)',
      '  --no-open         No abrir el navegador al terminar',
      '',
      'El formato de calendario.json está en AGENTS.md.',
    ].join('\n'));
    process.exit(0);
  } else if (a.startsWith('--')) { console.error(`Opción desconocida: ${a}. Prueba con --help.`); process.exit(1); }
  else opt.file = a;
}
if (!opt.file) { console.error('Falta el archivo del calendario. Uso: node bin/advent.mjs <calendario.json>'); process.exit(1); }

let cal;
try { cal = JSON.parse(fs.readFileSync(opt.file, 'utf8').replace(/^﻿/, '')); } catch (e) { console.error(`No puedo leer ${opt.file}: ${e.message}`); process.exit(1); }
// El logo se escribe en el JSON como la ruta de un archivo (junto al JSON o relativa a él): aquí se incrusta, para que
// el calendario siga siendo un solo archivo. El validador comprueba después su formato y su peso.
if (cal && typeof cal.logo === 'string' && !cal.logo.startsWith('data:')) {
  const p = path.resolve(path.dirname(path.resolve(opt.file)), cal.logo);
  const tipo = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(p).toLowerCase()];
  if (!tipo) { console.error(`logo: ${cal.logo} tiene que ser un SVG, PNG, JPG o WebP`); process.exit(1); }
  try { cal.logo = `data:${tipo};base64,${fs.readFileSync(p).toString('base64')}`; } catch { console.error(`logo: no encuentro ${p}`); process.exit(1); }
}

const { errores, avisos } = validarCalendario(cal);
console.log('ai-advent · Cardan School');
if (errores.length) {
  console.error(`\n${errores.length} ${errores.length === 1 ? 'error' : 'errores'} en ${opt.file}. Corrígelos y repite:`);
  for (const e of errores) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`«${cal.titulo}»: 25 días, sin errores.`);
if (avisos.length) { console.log(`\n${avisos.length} ${avisos.length === 1 ? 'aviso' : 'avisos'} de calidad (no bloquean, pero conviene mirarlos):`); for (const a of avisos) console.log(`  - ${a}`); }
if (opt.check) process.exit(0);

const slug = cal.producto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'producto';
const out = path.resolve(opt.out || path.join(path.dirname(opt.file), `calendario-${slug}.html`));
try { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, buildPage(cal)); } catch (e) { console.error(`No puedo escribir ${out}: ${e.message}`); process.exit(1); }
console.log(`\nTu calendario: ${out}`);
// Con la dirección donde se publica, lo que piden buscadores y asistentes: se suben junto al HTML.
if (cal.web) {
  const dir = path.dirname(out);
  fs.writeFileSync(path.join(dir, 'llms.txt'), llmsTxt(cal));
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), sitemapXml(cal));
  console.log(`Para buscadores y asistentes, junto al HTML: llms.txt y sitemap.xml (${dir}).`);
}
if (cal.empieza) {
  const [y, m, d] = cal.empieza.split('-').map(Number);
  const fecha = (n) => new Date(y, m - 1, d + n - 1);
  const larga = (n) => fecha(n).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const finde = Array.from({ length: 25 }, (_, i) => i + 1).filter((n) => [0, 6].includes(fecha(n).getDay()));
  console.log(`Se abre un día cada día: el día 1 es ${larga(1)} y el día 25, ${larga(25)}.`);
  console.log(`Caen en fin de semana los días ${finde.join(', ')}. Para verlo entero, añade ?previa a la dirección.`);
} else console.log('No lleva fecha de inicio: los 25 días están abiertos desde el principio.');
console.log(cal.empieza ? 'Es un solo archivo: súbelo donde quieras. Los días cerrados van dentro del archivo: la fecha ordena, no protege.' : 'Es un solo archivo: súbelo donde quieras.');

// La vista previa del autor: los 25 días abiertos (si hay fecha) y la barra con «Imagen para enlaces». Una página
// puente mínima abre el calendario con ?previa (un file:// con query no pasa bien por «start» en Windows).
let abrir = out;
{
  const partes = out.split(path.sep).join('/').split('/').filter((p, i) => p || i > 0);
  const url = 'file:///' + partes.map((p, i) => (i === 0 && p.endsWith(':') ? p : encodeURIComponent(p))).join('/') + '?previa';
  abrir = out.replace(/[.]html$/i, '') + '-previa.html';
  fs.writeFileSync(abrir, `<!doctype html><meta charset="utf-8"><title>Vista previa</title><meta http-equiv="refresh" content="0;url=${url}"><a href="${url}">Abrir la vista previa</a>` + '\n');
  console.log(`Vista previa${cal.empieza ? ' con todos los días escritos abiertos' : ''} y la imagen para enlaces: ${abrir} (es solo para ti: no hace falta publicarla)`);
}
if (opt.open) {
  const [cmd, argv] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', abrir]]
    : process.platform === 'darwin' ? ['open', [abrir]] : ['xdg-open', [abrir]];
  try { spawn(cmd, argv, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); } catch { /* se abre a mano */ }
}
