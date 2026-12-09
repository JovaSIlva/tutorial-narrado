// Tutorial: <nome da tela>. <O que o vídeo mostra e quais ações ficam salvas de verdade.>
// Uso (na pasta do tutorial): node record.mjs [ate]   (ate = para depois dessa cena; ensaio sem salvar)
// O tutorial.lib.mjs fica na raiz do projeto e é gerado pelo ligar.mjs da skill.
import { gravar, uniao, apontar, menu, desfocar, opcao } from '../tutorial.lib.mjs';

const ate = +process.argv[2] || undefined;

await gravar(async t => {
  const { page } = t;
  await t.abrir('/rota-da-tela');
  const dlg = page.getByRole('dialog').first();

  // Uma cena por linha do roteiro.txt. A fala n toca no começo da cena n.
  await t.cena(1, async () => {
    const item = await menu(t, 'Nome do grupo', '/rota-da-tela');
    await t.irAte(item, 0.7);
    await t.anel(item, 8);
    await t.falaAcabar(-0.2);
    await t.semAnel();
  });

  await t.cena(2, async () => {
    const criar = page.getByRole('button', { name: 'Criar' });
    await t.irAte(criar, 0.6);
    await t.anel(criar, 10);
    await t.falaAcabar(-0.5);
    await t.semAnel();
    await t.clicar(criar, 0.2);
    await dlg.waitFor();
  });

  await t.cena(3, async () => {
    const nome = dlg.getByPlaceholder('Nome');
    await t.clicar(nome, 0.5);
    await t.digitar('Exemplo', 70);
    await desfocar(page);
    await t.anel(nome, 8);
    await t.falaAcabar(-0.2);
    await t.semAnel();
    // A ação que salva fica no começo da cena seguinte: assim `node record.mjs 3` ensaia sem salvar.
  });
}, {
  ate,
  // Limpeza da tomada anterior, fora do vídeo (opcional).
  // antes: async page => { await page.goto(...); ... },
});
