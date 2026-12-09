// Salva a sessão usada pelas gravações. Abre o Chromium com janela na página de login do sistema;
// a PESSOA faz o login à mão, e quando a URL de logado aparece a sessão é salva.
// A senha nunca passa pelo script nem pelo Claude. Uso: node <skill>/scripts/entrar.mjs
import { CONFIG } from './config.mjs';
import { playwright } from './dados.mjs';

const { chromium } = await playwright();
const browser = await chromium.launch({ headless: false });
const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const page = await context.newPage();
await page.goto(CONFIG.base + CONFIG.login);
console.log('>>> Faça o login na janela do Chromium. Espero até 10 minutos.');
await page.waitForURL(CONFIG.logado, { timeout: 600_000 });
await page.waitForLoadState('networkidle');
await context.storageState({ path: CONFIG.sessao });
console.log('>>> Sessão salva.');
await browser.close();
