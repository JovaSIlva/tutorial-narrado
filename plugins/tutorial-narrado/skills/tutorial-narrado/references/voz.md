# Escolha da voz

A pessoa escolhe entre a voz grátis (Kokoro) e a paga (ElevenLabs). Diga o custo **antes** de ela escolher, nunca depois.

## A pergunta

AskUserQuestion, header "Voz":

- **Grátis, no seu computador (Kokoro)** (recomendado para começar): sem custo e sem limite. Roda no processador, sem internet depois de instalada. Três vozes em português (Dora, feminina; Alex e Santa, masculinas), dezenas em inglês. É mais neutra e menos expressiva.
- **ElevenLabs (pago)**: a voz mais natural e expressiva, com centenas de vozes e clonagem. **Cobra por caractere**: cerca de 1.000 caracteres por minuto de vídeo. Diga os planos de referência e que os preços podem ter mudado (confirmar em elevenlabs.io/pricing):
  - Free: uns 10 mil caracteres por mês, **sem permissão de uso comercial** e com exigência de dar crédito ao ElevenLabs. Serve para testar, não para vídeo de empresa.
  - Starter: uns US$ 5 por mês, 30 mil caracteres, com uso comercial.
  - Creator: uns US$ 22 por mês, 100 mil caracteres.
  Para comparar: um tutorial de 5 minutos gasta uns 5 mil caracteres, e cada fala refeita gasta de novo.

Grave a escolha em `motor` no `tutorial.config.json` (`kokoro` ou `elevenlabs`).

## Kokoro

Licença livre (uso comercial permitido). Na primeira vez, avise o tamanho (uns 340 MB) e rode `node SKILL/scripts/instalar.mjs --voz-gratis`. Ele cria o Python da voz e baixa o modelo (`kokoro-v1.0.onnx` e `voices-v1.0.bin`, das releases de `github.com/thewh1teagle/kokoro-onnx`) para `~/.tutorial-narrado`. Precisa de Python 3.10 a 3.12 no computador; se faltar, oriente a instalar pelo python.org.

Depois gere a mesma frase nas vozes do idioma (`node SKILL/scripts/vozes.mjs --amostra "<frase do sistema>" pf_dora pm_alex pm_santa`), mande os arquivos e pergunte qual ela prefere. Para fala mais rápida ou mais lenta, `velocidade` na configuração (1.0 é o normal; 1.1 é um pouco mais animado).

## ElevenLabs, passo a passo guiado

Vá um passo por vez e espere a pessoa dizer que terminou antes do próximo.

### 1. Já está pronto?

Rode `node SKILL/scripts/elevenlabs.mjs checar`. Se responder "Chave OK", pule para o passo 5. Se disser `SEM_CHAVE`, siga do passo 2. Se disser `CHAVE_RECUSADA`, volte ao passo 3 e peça uma chave nova.

### 2. Conta e plano

Peça para a pessoa criar a conta em elevenlabs.io (ou entrar na que já tem) e escolher o plano, lembrando o custo e que o plano grátis não permite uso comercial.

### 3. Criar a chave

Explique onde clicar (os nomes podem mudar um pouco com o tempo):

1. No ElevenLabs, abrir o menu da conta (canto inferior esquerdo) e ir em **API Keys** (ou em Developers, API Keys).
2. **Create API Key**, com um nome como "tutoriais".
3. Permissões: **Text to Speech** com acesso, **Voices** com leitura e **User** com leitura (é o que deixa a skill mostrar os créditos restantes). Se houver limite de créditos por chave, sugerir um teto, para nenhum erro gastar o mês inteiro.
4. Copiar a chave. Ela aparece uma vez só.

**A chave é segredo: nunca peça para colar no chat** e nunca a escreva em arquivo do projeto. Quem grava é a própria pessoa, no passo seguinte.

### 4. Salvar a chave no computador

Mostre o caminho do sistema dela (pergunte se não souber):

- **Windows** (o mais simples, sem terminal): menu Iniciar, procurar "variáveis de ambiente", abrir **Editar as variáveis de ambiente para sua conta**, clicar em **Novo**, nome `ELEVENLABS_API_KEY`, valor = a chave, OK nas duas janelas.
  Alternativa no PowerShell, que a pessoa digita com a chave no lugar de `SUA_CHAVE`: `[Environment]::SetEnvironmentVariable('ELEVENLABS_API_KEY','SUA_CHAVE','User')`.
- **Mac** (zsh): no Terminal, `echo 'export ELEVENLABS_API_KEY="SUA_CHAVE"' >> ~/.zshrc` e abrir um Terminal novo.
- **Linux** (bash): `echo 'export ELEVENLABS_API_KEY="SUA_CHAVE"' >> ~/.bashrc` e abrir um terminal novo.

Programas já abertos não enxergam a variável nova; no Windows os scripts da skill leem direto da conta, no Mac e no Linux pode ser preciso reiniciar o Claude Code. Quando a pessoa disser que salvou, rode o `checar` de novo.

### 5. Escolher a voz

1. `node SKILL/scripts/elevenlabs.mjs vozes` lista as vozes da conta com o id, gênero e sotaque. Separe 3 do idioma da narração. Se a conta não tiver nenhuma do idioma, oriente a adicionar na **Voice Library** (Voices, Library, filtrar pelo idioma, Add) e liste de novo.
2. Avise o custo da amostra (o tamanho da frase vezes 3; uma frase curta gasta uns 300 caracteres) e gere: `node SKILL/scripts/vozes.mjs --amostra "<frase do sistema>" <id1> <id2> <id3>`.
3. Mande os arquivos e pergunte com AskUserQuestion qual ela prefere, com o nome de cada voz nas opções. Grave o id em `voz`.

## Durante o uso

- O `vozes.mjs` mostra, antes de gerar, quantos créditos vai usar e quantos restam, e não começa se faltar. Repasse esse número à pessoa quando for alto (um tutorial inteiro de uma vez).
- Para corrigir ritmo, prefira refazer só a fala que mudou (`vozes.mjs 3`) em vez de todas.
- No relato final, diga quantos créditos o trabalho gastou e quantos sobram.
