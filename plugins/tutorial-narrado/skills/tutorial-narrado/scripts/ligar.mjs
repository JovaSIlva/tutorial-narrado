// Escreve tutorial.lib.mjs na raiz do projeto (ao lado do tutorial.config.json), apontando para esta
// versão da skill. Os record.mjs importam dele, e não do caminho da skill, que muda quando o plugin
// é atualizado. Rodar no preparo e de novo se um record.mjs der "Cannot find module".
// Uso: node <skill>/scripts/ligar.mjs
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { RAIZ } from './config.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const url = f => pathToFileURL(join(aqui, f)).href;
await writeFile(join(RAIZ, 'tutorial.lib.mjs'), `// Gerado pelo ligar.mjs da skill tutorial-narrado. Não editar: rode o ligar.mjs de novo.
export * from '${url('lib.mjs')}';
export * from '${url('ajudantes.mjs')}';
export { CONFIG } from '${url('config.mjs')}';
`);
console.log('tutorial.lib.mjs ligado a', aqui);
