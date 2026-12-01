// El validador es el mismo archivo que lleva la página (`src/app/validar.js`): aquí solo se carga para Node.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.join(path.dirname(fileURLToPath(import.meta.url)), 'app');
const code = fs.readFileSync(path.join(app, 'iconos.js'), 'utf8') + '\n' + fs.readFileSync(path.join(app, 'validar.js'), 'utf8');
export const { validarCalendario, rotuloPractica, FORMAS, HUECOS, HITOS, ICONOS, JUEGOS } = new Function(`${code}; return { validarCalendario, rotuloPractica, FORMAS, HUECOS, HITOS, ICONOS, JUEGOS };`)();
