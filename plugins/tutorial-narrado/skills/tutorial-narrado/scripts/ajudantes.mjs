// Ajudantes de cena que servem a qualquer sistema. Importar junto do lib.mjs.

/** Alvo que cobre dois elementos (do canto de cima de `a` ao de baixo de `b`): serve para anel, irAte e rolarAte. */
export const uniao = (a, b) => ({
  async boundingBox() {
    const [p, q] = [await a.boundingBox(), await b.boundingBox()];
    const x = Math.min(p.x, q.x), y = Math.min(p.y, q.y);
    return { x, y, width: Math.max(p.x + p.width, q.x + q.width) - x, height: Math.max(p.y + p.height, q.y + q.height) - y };
  },
  evaluate: (...args) => a.evaluate(...args),
});

/** Cena padrão: rola até o alvo, leva o cursor, anel, espera a fala, tira o anel. */
export async function apontar(t, alvo, { pad = 10, folga = 0.3, s = 0.7, mira } = {}) {
  await t.rolarAte(alvo);
  await t.irAte(mira ?? alvo, s);
  await t.anel(alvo, pad);
  await t.espera(1.5); // anel visível mesmo se a fala já acabou
  await t.falaAcabar(folga);
  await t.semAnel();
}

/**
 * Item do menu lateral pelo href. Se o grupo estiver recolhido, abre pelo nome do grupo.
 * Grupos podem fechar entre uma cena e outra: chame de novo antes de clicar, e role até ele.
 */
export async function menu(t, grupo, href) {
  const { page } = t;
  const link = page.locator(`a[href="${href}"]`).filter({ visible: true }).first();
  if (!(await link.isVisible().catch(() => false))) {
    const botao = page.getByRole('button', { name: grupo }).or(page.getByText(grupo, { exact: true })).first();
    await t.rolarAte(botao);
    await t.clicar(botao, 0.8);
    await link.waitFor();
    await t.espera(0.4);
  }
  await t.rolarAte(link);
  return link;
}

/** Tira o foco de qualquer campo (não sobra contorno azul nem sugestão aberta no quadro). */
export const desfocar = page => page.evaluate(() => document.activeElement?.blur());

/** O cartão (elemento com borda ou cantos arredondados mais próximo) que contém o texto. */
export const cartao = (page, texto) =>
  page.getByText(texto, { exact: true }).filter({ visible: true }).first()
    .locator('xpath=ancestor::*[contains(@class,"border") or contains(@class,"rounded")][1]');

/** Opção de combobox que não seja a de "Criar ..." / "Novo ..." (costuma vir em primeiro). */
export const opcao = (page, texto) =>
  page.getByRole('option').filter({ hasText: texto }).filter({ hasNotText: /^(Criar|Novo|Cadastrar)/ }).first();

/**
 * Borra na gravação todo texto com cara de e-mail ou telefone de gente real.
 * Usar no `antes` do gravar(), porque precisa entrar antes de a página abrir.
 */
export const borrarDados = page => page.addInitScript(() => {
  const sensivel = /\S+@\S+\.\S+|\(?\d{2}\)?\s?9?\d{4}-?\d{4}/;
  setInterval(() => {
    for (const el of document.querySelectorAll('body *:not(script):not(style)')) {
      if (el.children.length === 0 && sensivel.test(el.textContent) && !el.style.filter) el.style.filter = 'blur(6px)';
    }
  }, 150);
});

/** Sufixo por tomada (tomada.txt): para nome, slug e SKU que o sistema reserva mesmo depois de excluir. */
export async function tomada() {
  const { readFile, writeFile } = await import('node:fs/promises');
  const n = (+(await readFile('tomada.txt', 'utf8').catch(() => '0')) || 0) + 1;
  await writeFile('tomada.txt', String(n));
  return n;
}
