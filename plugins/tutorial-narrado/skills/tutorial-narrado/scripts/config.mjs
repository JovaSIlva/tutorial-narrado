// Lê o tutorial.config.json do projeto: procura da pasta atual para cima.
// É o único lugar que sabe o endereço do sistema, o login, a voz e o idioma.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

function acharRaiz(de = process.cwd()) {
  let dir = resolve(de);
  for (;;) {
    if (existsSync(join(dir, 'tutorial.config.json'))) return dir;
    const pai = dirname(dir);
    if (pai === dir) throw new Error('tutorial.config.json não encontrado nesta pasta nem acima. Rode o passo de preparo da skill.');
    dir = pai;
  }
}

export const RAIZ = acharRaiz();
const bruto = JSON.parse(readFileSync(join(RAIZ, 'tutorial.config.json'), 'utf8'));

export const CONFIG = {
  base: bruto.base.replace(/\/$/, ''),
  login: bruto.login ?? '/login',
  // Expressão que casa com a URL depois do login (ex.: "/admin" ou "/dashboard").
  logado: new RegExp(bruto.logado ?? '/(admin|dashboard|app)'),
  // kokoro: grátis e local (padrão). elevenlabs: pago, pede ELEVENLABS_API_KEY.
  motor: bruto.motor ?? 'kokoro',
  voz: bruto.voz,
  velocidade: bruto.velocidade ?? 1.0,
  idioma: bruto.idioma ?? 'pt',
  largura: bruto.largura ?? 1920,
  altura: bruto.altura ?? 1080,
  sessao: resolve(RAIZ, bruto.sessao ?? 'auth.json'),
  saida: bruto.saida ? resolve(RAIZ, bruto.saida) : null,
};
