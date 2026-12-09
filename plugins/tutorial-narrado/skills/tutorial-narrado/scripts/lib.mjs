// Gravador de tutorial: cursor visível, movimentos e rolagem de gente, círculo vermelho no
// alvo de cada fala, quadros na resolução do config e linha do tempo para o montar.mjs.
// Roda na pasta do tutorial (onde estão roteiro.txt e as fala-N.mp3).
//
//   import { gravar } from '../tutorial.lib.mjs';   (gerado pelo ligar.mjs)
//   await gravar(async t => {
//     await t.abrir('/clientes');
//     await t.cena(1, async () => { await t.irAte(alvo); await t.anel(alvo); await t.falaAcabar(); await t.semAnel(); });
//   });
import { playwright } from './dados.mjs';
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { CONFIG } from './config.mjs';

export const BASE = CONFIG.base;
const LEAD = 0.4; // a fala começa um pouco depois do início da cena

// Cursor, clique e anel desenhados na própria página, para entrarem na gravação.
// Ficam no <html> e não no <body>, que é do React.
const OVERLAY = () => {
  const montar = () => {
    if (document.getElementById('__cur')) return;
    const css = document.createElement('style');
    css.textContent = `
      #__cur{position:fixed;left:0;top:0;width:30px;height:30px;z-index:2147483647;pointer-events:none;
        transform:translate(var(--x,960px),var(--y,540px));filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
      .__clk{position:fixed;z-index:2147483646;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;
        border-radius:50%;background:rgba(239,43,43,.35);animation:__clk .5s ease-out forwards}
      @keyframes __clk{from{transform:scale(.3);opacity:1}to{transform:scale(1.4);opacity:0}}
      #__ring{position:fixed;z-index:2147483645;pointer-events:none;border:6px solid #ef2b2b;border-radius:50%;
        box-shadow:0 0 0 3px rgba(255,255,255,.9),0 0 26px rgba(239,43,43,.55);opacity:0;transform:scale(.6);
        transition:opacity .35s,transform .45s cubic-bezier(.2,1.4,.4,1)}
      #__ring.on{opacity:1;transform:scale(1);animation:__pul 1.1s ease-in-out .45s infinite}
      #__ring::after{content:'';position:absolute;inset:-10px;border:4px solid #ef2b2b;border-radius:50%;opacity:0}
      #__ring.on::after{animation:__onda 1.1s ease-out .45s infinite}
      @keyframes __pul{50%{transform:scale(1.05)}}
      @keyframes __onda{from{transform:scale(.95);opacity:.8}to{transform:scale(1.35);opacity:0}}`;
    const cur = document.createElement('div');
    cur.id = '__cur';
    cur.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2l15 11.5-6.6.9 3.9 7.6-3 1.5-3.9-7.7L4 20z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    const ring = document.createElement('div');
    ring.id = '__ring';
    document.documentElement.append(css, ring, cur);
    const pos = sessionStorage.getItem('__pos');
    if (pos) { const [x, y] = JSON.parse(pos); cur.style.setProperty('--x', x + 'px'); cur.style.setProperty('--y', y + 'px'); }
  };
  addEventListener('mousemove', e => {
    montar();
    const c = document.getElementById('__cur');
    c.style.setProperty('--x', e.clientX + 'px'); c.style.setProperty('--y', e.clientY + 'px');
    sessionStorage.setItem('__pos', JSON.stringify([e.clientX, e.clientY]));
  }, true);
  addEventListener('mousedown', e => {
    const k = document.createElement('div');
    k.className = '__clk'; k.style.left = e.clientX + 'px'; k.style.top = e.clientY + 'px';
    document.documentElement.append(k); setTimeout(() => k.remove(), 600);
  }, true);
  window.__anel = b => {
    montar();
    const r = document.getElementById('__ring');
    Object.assign(r.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });
    r.classList.add('on');
  };
  window.__semAnel = () => document.getElementById('__ring')?.classList.remove('on');
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', montar); else montar();
};

/**
 * Abre o Chromium já logado (sessão salva pelo entrar.mjs), grava a tela enquanto
 * `roteiro(t)` roda e escreve frames/ + timeline.json.
 * `antes(page)` roda antes da gravação começar: limpeza da tomada anterior, sem aparecer no vídeo.
 * Opções: { headless = true, ate, antes } (ate = para depois dessa cena, para ensaiar sem salvar).
 */
export async function gravar(roteiro, { headless = true, ate, antes } = {}) {
  if (!existsSync(CONFIG.sessao)) throw new Error('Sem sessão salva: rode o entrar.mjs e faça o login na janela.');
  const falas = (await readFile('roteiro.txt', 'utf8')).split(/\r?\n/).filter(l => l.trim()).length;
  const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
  const FALA = Array.from({ length: falas }, (_, i) => dur(`fala-${i + 1}.mp3`));

  await rm('frames', { recursive: true, force: true });
  await mkdir('frames', { recursive: true });
  const { chromium } = await playwright();
  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({
    viewport: { width: CONFIG.largura, height: CONFIG.altura }, deviceScaleFactor: 1,
    storageState: CONFIG.sessao,
  });
  await context.addInitScript(OVERLAY);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  if (antes) await antes(page);
  const quadros = [];
  const T0 = Date.now() / 1000;
  cdp.on('Page.screencastFrame', async f => {
    const n = quadros.length;
    quadros.push(f.metadata.timestamp - T0);
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    await writeFile(`frames/${String(n).padStart(6, '0')}.jpg`, Buffer.from(f.data, 'base64'));
  });
  const agora = () => Date.now() / 1000 - T0;
  const espera = s => page.waitForTimeout(s * 1000);

  let mx = 960, my = 540, gravando = false, atual;
  const timeline = [];

  const t = {
    page, espera,
    get mouse() { return [mx, my]; },
    /** Abre a rota e começa a gravar (na primeira vez). */
    async abrir(rota) {
      await page.goto(BASE + rota);
      await page.waitForLoadState('networkidle');
      if (CONFIG.logado.test(rota) && !CONFIG.logado.test(page.url())) {
        throw new Error(`${rota} foi parar em ${page.url()}: a sessão expirou. Rode o entrar.mjs e faça o login.`);
      }
      await page.mouse.move(mx, my);
      if (!gravando) {
        await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 96, maxWidth: CONFIG.largura, maxHeight: CONFIG.altura, everyNthFrame: 1 });
        gravando = true;
        await espera(1);
      }
    },
    /**
     * Mouse com aceleração e freio, como mão de gente. A posição sai do relógio,
     * e não de um número fixo de passos: com a máquina carregada cada passo
     * demora mais, e o movimento de 0,5s chegava a levar 3s, atrasando o cursor
     * em relação à fala.
     */
    async mover(x, y, s = 0.8) {
      const x0 = mx, y0 = my, t0 = Date.now();
      for (;;) {
        const k = Math.min(1, (Date.now() - t0) / (s * 1000));
        const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
        await page.mouse.move(x0 + (x - x0) * e, y0 + (y - y0) * e);
        if (k >= 1) break;
        await espera(0.016);
      }
      mx = x; my = y;
    },
    async centro(alvo) {
      const b = await alvo.boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    },
    async irAte(alvo, s = 0.8) { const [x, y] = await t.centro(alvo); await t.mover(x, y, s); },
    async clicar(alvo, s = 0.8) {
      await t.irAte(alvo, s); await espera(0.35);
      await page.mouse.down(); await espera(0.08); await page.mouse.up();
    },
    /** Digita como gente, num campo já focado. */
    async digitar(texto, atraso = 90) { await page.keyboard.type(texto, { delay: atraso }); },
    /** Roda do mouse onde o cursor está. */
    async rolar(total, passo = 70, s = 0.045) {
      for (let feito = 0; Math.abs(feito) < Math.abs(total); feito += passo) {
        await page.mouse.wheel(0, passo * Math.sign(total)); await espera(s);
      }
    },
    /**
     * Rola suave até o alvo ficar no meio da tela. A roda dependia de o cursor estar
     * sobre a área certa (página, menu ou diálogo), e errar isso custava 30s de tentativas.
     */
    async rolarAte(alvo) {
      const b = await alvo.boundingBox();
      if (b && b.y > 140 && b.y + b.height < CONFIG.altura - 140) return; // já está à vista
      await alvo.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      await espera(0.9);
    },
    /** Cena n: marca o início e toca a fala n. */
    async cena(n, fn) {
      if (ate && n > ate) return;
      atual = { n, ini: agora(), fala: `fala-${n}.mp3` };
      timeline.push(atual);
      console.log('cena', n);
      await fn(atual);
    },
    /** Espera a fala da cena atual acabar (folga negativa = sai antes). */
    async falaAcabar(folga = 0.3) {
      const fim = atual.ini + LEAD + FALA[atual.n - 1] + folga;
      if (agora() < fim) await espera(fim - agora());
    },
    /** Círculo vermelho no alvo; o zoom do vídeo acompanha o mesmo retângulo. */
    async anel(alvo, pad = 14) {
      const b = await alvo.boundingBox();
      const box = { x: b.x - pad, y: b.y - pad, w: b.width + pad * 2, h: b.height + pad * 2 };
      await page.evaluate(box => window.__anel(box), box);
      atual.zoom = { ini: agora(), box };
    },
    /** Tira o círculo; o zoom volta antes do próximo movimento. */
    async semAnel() {
      await page.evaluate(() => window.__semAnel());
      if (atual?.zoom && !atual.zoom.fim) atual.zoom.fim = agora();
      await espera(0.7);
    },
  };

  try {
    await roteiro(t);
  } finally {
    if (gravando) await cdp.send('Page.stopScreencast').catch(() => {});
    await espera(0.6).catch(() => {});
    await writeFile('timeline.json', JSON.stringify({ fim: agora(), quadros, cenas: timeline }, null, 1));
    console.log('FIM', agora().toFixed(1) + 's', quadros.length, 'quadros');
    await browser.close();
  }
}
