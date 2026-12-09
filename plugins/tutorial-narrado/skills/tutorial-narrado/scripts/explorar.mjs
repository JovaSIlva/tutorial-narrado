// Exploração sem gravar e sem salvar nada: abre rotas logado, tira print e lista o texto da
// tela e os campos (placeholder, aria-label). É o que se faz antes de escrever o roteiro.
// Uso: node <skill>/scripts/explorar.mjs <pasta-saida> <rota> [rota...]
// Para ir além (abrir um diálogo, preencher sem salvar), copie este arquivo e acrescente os cliques.
import { playwright } from './dados.mjs';
import { mkdir } from 'node:fs/promises';
import { CONFIG } from './config.mjs';

const [saida, ...rotas] = process.argv.slice(2);
if (!saida || !rotas.length) throw new Error('Uso: node explorar.mjs <pasta-saida> <rota> [rota...]');
await mkdir(saida, { recursive: true });
const { chromium } = await playwright();
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: CONFIG.largura, height: CONFIG.altura }, storageState: CONFIG.sessao });
const p = await c.newPage();
for (const r of rotas) {
  await p.goto(CONFIG.base + r);
  await p.waitForLoadState('networkidle');
  await p.waitForTimeout(1500);
  // Pediu uma rota da área logada e caiu fora dela: a sessão expirou (ou a rota não existe).
  if (CONFIG.logado.test(r) && !CONFIG.logado.test(p.url())) { console.log(`SESSÃO EXPIRADA? ${r} foi parar em ${p.url()}. Rode o entrar.mjs.`); break; }
  await p.screenshot({ path: `${saida}/${r.replace(/\W+/g, '_') || 'inicio'}.png` });
  const principal = (await p.locator('main').count()) ? p.locator('main') : p.locator('body');
  console.log('==', r, '->', p.url());
  console.log('TEXTO:', (await principal.innerText()).replace(/\n+/g, ' | ').slice(0, 2500));
  console.log('CAMPOS:', await principal.locator('input,textarea,select,button[role=combobox]').evaluateAll(es =>
    es.map(e => [e.tagName, e.placeholder, e.getAttribute('aria-label')].filter(Boolean).join('|')).slice(0, 40)));
  console.log('BOTÕES:', (await principal.getByRole('button').allInnerTexts()).filter(Boolean).slice(0, 40).join(' / '));
}
await b.close();
