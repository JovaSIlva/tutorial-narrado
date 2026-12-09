---
name: tutorial-narrado
description: Grava tutoriais em vídeo de qualquer sistema web, narrados (voz grátis local com Kokoro, ou ElevenLabs) e já editados (cursor visível, círculo e zoom no que está sendo explicado, falas sincronizadas), executando o fluxo de verdade no sistema e conferindo o resultado antes de entregar. Use quando pedirem para gravar, refazer ou atualizar um tutorial, vídeo de treinamento, demonstração narrada ou "vídeo mostrando como usa" uma tela ou funcionalidade, inclusive "grava o tutorial da feature nova" ou "a tela mudou, regrava".
---

# Tutorial narrado

Grava a tela do sistema com Playwright enquanto um script executa o fluxo como uma pessoa faria, gera a narração (Kokoro, grátis e no próprio computador, ou ElevenLabs, pago) e monta o vídeo com zoom no alvo de cada fala. Funciona com qualquer sistema web que abra no Chromium.

Os scripts ficam em `scripts/` desta skill. Nos comandos abaixo, `SKILL` é a pasta desta skill.

**No Windows**, rode `node` pelo PowerShell (o Git Bash troca argumentos como `/clientes` por caminhos do disco) ou com `MSYS_NO_PATHCONV=1` no Bash. Garanta `ffmpeg` no PATH.

## 1. Preparo (uma vez por projeto)

Procure `tutorial.config.json` na pasta de trabalho dos vídeos. Se existir, mostre em uma linha o que está configurado e siga. Se não existir, faça as perguntas abaixo com **AskUserQuestion** (perguntas com opções), no máximo 4 por vez, e grave as respostas no arquivo. A pessoa nunca precisa editar esse arquivo.

1. **Onde gravar** (header "Ambiente"): Homologação ou teste (recomendado), Produção com conta de demonstração, Local (dev). Depois peça o endereço (a pessoa digita em "Outro" ou no chat).
2. **Ações de verdade** (header "Ações"): Fazer tudo de verdade, criando e salvando (recomendado, é o que ensina); Mostrar e cancelar sem salvar; Perguntar a cada tutorial. Se for produção, diga que os registros criados ficam no sistema.
3. **Idioma da narração** (header "Idioma"): Português, Inglês, Espanhol.
4. **Entrega** (header "Entrega"): Pasta local com os MP4; Pasta e também o processo do projeto (publicar, commitar); Só me mostrar o vídeo. Se houver processo do projeto, pergunte qual é ou procure no repositório (script de publicação, catálogo de tutoriais).

Depois:

- **Voz**: siga a seção "Escolha da voz" abaixo.
- **Login**: abra a página inicial com o explorar.mjs para achar a rota de login e o padrão da URL depois de logado; grave em `login` e `logado`.
- **Dependências**: `node SKILL/scripts/instalar.mjs --checar` diz o que falta. O que for preciso (Node 18+, ffmpeg) a pessoa instala; o resto é `node SKILL/scripts/instalar.mjs` (Playwright e navegador, uns 200 MB, avise antes). Tudo fica em `~/.tutorial-narrado`, fora da pasta da skill, e sobrevive às atualizações do plugin.
- **Ligar o projeto**: `node SKILL/scripts/ligar.mjs` na pasta dos vídeos escreve o `tutorial.lib.mjs`, de onde os `record.mjs` importam. Rode de novo se um `record.mjs` der "Cannot find module" (acontece depois de atualizar o plugin).
- **Sessão**: rode `node SKILL/scripts/entrar.mjs` em segundo plano. A **pessoa** faz o login na janela. O Claude nunca digita senha, nunca lê o arquivo da sessão e nunca abre `.env`.

Formato do `tutorial.config.json`:

```json
{
  "base": "https://app.exemplo.com",
  "login": "/login",
  "logado": "/(dashboard|admin)",
  "motor": "kokoro",
  "voz": "pf_dora",
  "idioma": "pt",
  "acoes": "reais",
  "entrega": "pasta",
  "saida": "./entregues",
  "sessao": "auth.json"
}
```

Coloque a sessão (`auth.json`) no `.gitignore` se a pasta estiver num repositório.

### Escolha da voz

Leia `references/voz.md` e pergunte com AskUserQuestion entre:

- **Grátis, no próprio computador (Kokoro)**: sem custo nem limite, 3 vozes em português, mais neutra.
- **ElevenLabs (pago)**: a mais natural e expressiva, mas **cobra por caractere** (cerca de 1.000 por minuto de vídeo). Diga os planos e que o plano grátis não permite uso comercial.

Com Kokoro, instale na primeira vez (`instalar.mjs --voz-gratis`, uns 340 MB, avise antes) e mande 3 amostras para escolher. Com ElevenLabs, **guie a pessoa passo a passo**: criar a conta, criar a chave, ela mesma salvar a chave como variável de ambiente no computador (**nunca peça a chave no chat**), conferir com `node SKILL/scripts/elevenlabs.mjs checar`, listar as vozes da conta e mandar 3 amostras, avisando o custo delas.

## 2. Entender o pedido

- Quais telas ou funcionalidades. Se o pedido for vago ("grava os tutoriais"), liste as candidatas e pergunte com AskUserQuestion (multiSelect).
- O que mudou: leia commits, changelog ou notas da versão. Tutorial de algo que mudou mostra primeiro a novidade.
- Tutoriais que já existem e ficaram desatualizados entram na lista como sugestão.

## 3. Explorar sem salvar

Uma pasta por tutorial. Use `node SKILL/scripts/explorar.mjs <pasta> <rota...>` e, para diálogos e passos, uma cópia dele com os cliques (preenchendo sem salvar). Olhe os prints. Anote nomes exatos de botões, campos, placeholders, a ordem dos passos e o que exige dado prévio (cliente cadastrado, estoque, permissão). Se a sessão expirou, rode o entrar.mjs de novo.

## 4. Roteiro

Leia `references/roteiro.md`. Escreva o `roteiro.txt` (uma fala por linha = uma cena) e a lista do que será criado de verdade. **Mostre e espere aprovação** antes de gerar vozes ou gravar; ofereça Aprovar ou Ajustar com AskUserQuestion. Tutorial longo vira capítulos (pastas separadas, juntados no final).

## 5. Vozes

Na pasta do tutorial: `node SKILL/scripts/vozes.mjs` gera `fala-1.mp3`, `fala-2.mp3`... com o motor e a voz da configuração e mostra a duração de cada uma. Com ElevenLabs, ele mostra antes quantos créditos vai gastar e quantos restam, e não começa se faltar. `vozes.mjs 3 5` refaz só as falas 3 e 5. Para acelerar ou desacelerar a fala do Kokoro, use `velocidade` na configuração (1.0 é o normal).

## 6. Script de gravação

Copie `modelos/record.mjs` para a pasta do tutorial (ele importa de `../tutorial.lib.mjs`) e escreva uma `t.cena(n, ...)` por fala. Leia `references/licoes.md` antes: os erros de seletor e de dados ali já custaram tomadas inteiras.

Peças do `t` (lib.mjs): `abrir(rota)`, `cena(n, fn)`, `irAte(alvo, s)`, `clicar(alvo, s)`, `digitar(texto, atraso)`, `rolarAte(alvo)`, `anel(alvo, pad)` (círculo vermelho e zoom), `semAnel()`, `falaAcabar(folga)`, `espera(s)`, `page`. Ajudantes (ajudantes.mjs): `uniao`, `apontar`, `menu`, `desfocar`, `cartao`, `opcao`, `borrarDados`, `tomada`.

Regras:

- **Ensaie antes de salvar.** A ação que salva fica no começo de uma cena; `node record.mjs <n>` grava até a cena n sem salvar. Monte e confira o ensaio antes da tomada de verdade.
- **Limpeza da tomada anterior** vai no `antes` do `gravar()`, fora do vídeo.
- **Ação irreversível** (venda, pagamento) não se repete: se falhar depois dela, monte as cenas boas com `ATE=n` e grave o resto em outro script que começa dali.
- Com "Mostrar e cancelar" na configuração, termine cada fluxo em Cancelar.

## 7. Montar e conferir

Na pasta do tutorial:

```
node record.mjs
node SKILL/scripts/montar.mjs <nome>.mp4
node SKILL/scripts/conferir.mjs <nome>.mp4
```

Abra o `folha.jpg` (12 quadros) e **olhe**: o anel está no lugar certo? O que a fala diz aparece? Há tela de erro, carregamento eterno, dado pessoal à mostra? Para dúvidas pontuais, extraia um quadro com `ffmpeg -ss <s> -i video.mp4 -frames:v 1 q.jpg`.

Corrija cada `DEFEITO` do conferir.mjs: alongue a fala e gere só ela de novo (mais barato, sem regravar) ou ajuste o script. Partes e capítulos: `node SKILL/scripts/juntar.mjs final.mp4 parte1.mp4 parte2.mp4`.

Só entregue depois de olhar o vídeo final.

## 8. Entregar

Siga a forma de entrega da configuração. Commit, push, publicação ou deploy só quando a pessoa tiver pedido ou autorizado naquela conversa.

No relato final diga: o que cada vídeo mostra e a duração; as falas que mudaram em relação ao roteiro aprovado; **o que ficou criado no sistema** (registros, vendas, estoque alterado); defeitos do sistema encontrados no caminho (botão que não funciona, erro engolido); e os créditos de voz gastos, quando o motor for o ElevenLabs.
