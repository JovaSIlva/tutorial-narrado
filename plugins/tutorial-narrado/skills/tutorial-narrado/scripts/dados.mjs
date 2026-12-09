// Onde ficam as dependências pesadas (Playwright, Python da voz grátis e o modelo de voz).
// Fora da pasta da skill de propósito: instalada como plugin, ela é trocada a cada atualização,
// e a pessoa teria de baixar tudo de novo. TUTORIAL_NARRADO_HOME muda o lugar, se precisar.
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const DADOS = process.env.TUTORIAL_NARRADO_HOME || join(homedir(), '.tutorial-narrado');
export const PYTHON = join(DADOS, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
export const MODELOS_VOZ = join(DADOS, 'modelos-voz');

/** O Playwright instalado na pasta de dados (o instalar.mjs cuida disso). */
export async function playwright() {
  try {
    const caminho = createRequire(join(DADOS, 'package.json')).resolve('playwright');
    // O require resolve a versão CommonJS, que chega com tudo dentro do default.
    const m = await import(pathToFileURL(caminho).href);
    return m.chromium ? m : m.default;
  } catch {
    throw new Error('Playwright não instalado: rode node <skill>/scripts/instalar.mjs');
  }
}
