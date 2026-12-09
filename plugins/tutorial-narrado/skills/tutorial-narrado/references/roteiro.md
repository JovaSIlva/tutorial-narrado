# Como escrever o roteiro

O `roteiro.txt` tem uma fala por linha, e cada linha é uma cena do `record.mjs`. A fala n toca no começo da cena n.

## Antes de escrever

- Explore a tela de verdade (explorar.mjs e prints). Nunca escreva o roteiro pelo que o código diz que existe: o nome do botão, a ordem dos passos e o que aparece depois de salvar só se sabem olhando.
- Leia também o histórico de mudanças (commits, changelog) quando houver: ele diz o que é novo e merece destaque.

## O que um bom tutorial tem

- **Faz de verdade.** Cadastra, preenche cada campo importante e salva. Tutorial que só abre a janela e cancela não ensina nada (essa foi a maior reclamação que já recebemos).
- **Mostra o resultado.** Depois de salvar, mostre onde o registro aparece: na lista, no estoque que baixou, no relatório.
- **Explica o porquê junto com o onde.** "A validade é o que faz o sistema avisar antes de vencer" vale mais que "preencho a validade".
- **Exemplos concretos.** Nomes plausíveis ("Distribuidora Modelo Ltda", "Whey Modelo") e valores que fecham a conta ("350 gramas a 120 o quilo dá 42 reais").
- **Tutorial de começo** (para quem nunca usou): segue a ordem em que a pessoa precisa das coisas, do primeiro cadastro até a primeira venda ou entrega, e diferencia conceitos que confundem (produto e variação, por exemplo).

## Forma das falas

- Primeira pessoa, presente, tom de quem mostra para um colega: "Clico em Criar", "Escolho a cidade".
- Uma ideia por fala. Fala de 4 a 12 segundos. Mais longa que 15s cansa; mais curta que 3s não dá tempo de ver o clique.
- Os nomes na fala são os da tela, do jeito que aparecem.
- Números por extenso quando soam melhor ("cinco por cento", "noventa dias").
- Sem jargão técnico (SKU, slug) sem explicar em meia frase.
- Siga as regras de escrita do projeto (por exemplo, sem travessão).

## Mostrar antes de gravar

Mostre o roteiro completo, com os dados que serão criados de verdade, e espere a aprovação. Se a pessoa já reclamou de um vídeo, mostrar antes é obrigatório.

## Depois da gravação

Ajustar a fala é a forma mais barata de corrigir ritmo: gerar só aquela voz de novo (`vozes.mjs <n>`) e montar outra vez, sem regravar a tela. Avise a pessoa das falas que mudaram em relação ao roteiro aprovado.
