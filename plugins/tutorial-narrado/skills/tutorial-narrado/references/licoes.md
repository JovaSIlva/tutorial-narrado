# Lições de gravação

Problemas que já custaram tomadas inteiras. Ler antes de escrever o primeiro `record.mjs` de um sistema novo.

## Seletores

- **Combobox com "Criar ..." em primeiro.** Digitar "Prote" e clicar na primeira opção cria a categoria "Prote". Use `opcao(page, texto)` dos ajudantes, ou `getByRole('option', { name, exact: true })`.
- **Opção com texto extra.** Uma opção "Chocolate em 32 produtos" não casa com `^Chocolate\b`, porque o texto das partes vem colado ("Chocolateem 32"). Use `new RegExp(\`^${nome}\\s*em \\d\`)`, e dentro de template string escreva `\\s` e `\\d` (com uma barra só, `\d` vira `d`).
- **Texto duplicado e escondido.** Tabelas com versão em cartões para celular repetem o texto invisível. Use `.filter({ visible: true })`.
- **Locator que deixa de casar.** Um seletor por "Selecionar..." para de achar o campo depois que a opção é escolhida. Guarde o alvo por posição ou rótulo, não pelo texto que vai mudar.
- **Linha dentro de linha.** Listas que abrem detalhes (variações dentro do produto) costumam pôr tudo numa `tr` só. `tbody tr` filtrado pelo texto pega a linha de fora. Procure pelo botão dentro da área aberta, por ordem, ou pela linha mais interna.
- **Valor e forma em pedaços.** "R$ 51,63 · PIX" vem em elementos separados e não casa como texto único. Ache o registro novo por um botão que só ele tem (Estornar, Editar) e compare a contagem antes e depois.
- **Botão fora da janela.** Em diálogos altos o botão de confirmar fica abaixo da dobra: `t.rolarAte(botao)` antes de clicar. E muitos pedem uma segunda confirmação ("Confirmar e atualizar").
- **Item de menu fora da tela.** Sem rolar, o clique cai em outro lugar (logo, item vizinho). `menu()` já rola; reabra o grupo a cada cena, porque ele pode recolher.
- **Navegação de SPA.** Não espere `waitForURL`: espere um elemento da tela nova.

## Dados reais

- **Excluir nem sempre libera o nome.** Muitos sistemas guardam o registro excluído e recusam o mesmo nome, slug ou SKU. Use nomes novos por tomada (`tomada()` dos ajudantes) ou renomeie o da tomada anterior em vez de excluir.
- **Exclusão que não funciona.** Se o botão de excluir não abre nada, não insista: renomeie e desative o registro antigo na limpeza, com nome plausível (ele pode aparecer na lista do vídeo).
- **Lista paginada.** A limpeza precisa buscar pelo nome antes de procurar a linha, senão o registro na página 2 passa batido.
- **Ação irreversível uma vez só.** Venda, pagamento, recebimento: se a gravação falhar depois dela, não regrave tudo. Monte só as cenas boas (`ATE=n` no montar.mjs) e grave o resto num `record.mjs` separado que começa do ponto em que a outra parou; depois `juntar.mjs`.
- **Ensaio antes de salvar.** Ponha a ação que salva no começo da cena seguinte. `node record.mjs <n>` ensaia até a cena n sem salvar nada.
- **Erro que a tela engole.** Se o diálogo não fecha depois de salvar, tire um print do último quadro (`frames/` em ordem): quase sempre há um aviso vermelho dizendo o motivo.

## Tempo e fala

- **Silêncio é o defeito mais comum.** O conferir.mjs marca cena com mais de 4s de tela parada depois da fala. Três saídas, nesta ordem: alongar a fala com informação útil (sem regravar: só gerar a voz de novo e montar), encurtar esperas no script, ou dividir a cena em duas falas.
- **Fala que invade a próxima cena.** Se a fala nova ficou maior que a cena, encurte o texto.
- **Anel que aparece tarde.** Se a navegação demora, o anel só aparece depois que a fala já acabou. Mova a navegação para a cena anterior ou divida a fala.
- **Anel grande demais.** `uniao` de elementos distantes vira uma elipse que não destaca nada. Prefira o alvo exato.
- **Ritmo.** `t.digitar` com atraso de 50 a 110 ms parece gente. Números de dinheiro em campo com máscara: digite só os dígitos ("14990" vira R$ 149,90).

## Sessão e segurança

- **Login é sempre da pessoa.** O `entrar.mjs` abre a janela e a pessoa digita a senha. O Claude nunca digita senha, nunca lê o arquivo da sessão e nunca abre `.env`.
- **Sessão expira.** Se a gravação cai numa página de login ou na vitrine, rode o `entrar.mjs` de novo.
- **Dados de gente real.** Contas de demonstração costumam ter clientes com telefone e e-mail. Use `borrarDados` no `antes`, ou prefira dados fictícios.
