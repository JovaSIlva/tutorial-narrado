# tutorial-narrado

Plugin do [Claude Code](https://claude.com/claude-code) que grava **tutoriais em vídeo de qualquer sistema web**, já narrados e editados.

Você pede "grava um tutorial de como cadastrar um cliente" e o Claude:

1. Faz as perguntas de preparo (onde está o sistema, se pode criar dados de verdade, voz, idioma, entrega).
2. Explora a tela sem salvar nada e escreve o roteiro, que você aprova antes.
3. Gera a narração: **grátis no seu computador** (Kokoro) ou **pelo ElevenLabs** (pago, mais expressiva).
4. Executa o fluxo no sistema como uma pessoa faria, gravando a tela com cursor visível, círculo vermelho e zoom no que está sendo explicado.
5. Monta o vídeo, confere quadro a quadro (silêncio longo, destaque fora do lugar) e corrige antes de entregar.

## Instalação

No Claude Code:

```
/plugin marketplace add JovaSIlva/tutorial-narrado
/plugin install tutorial-narrado@tutorial-narrado
```

Depois é só pedir um tutorial. Na primeira vez o Claude prepara o resto (Playwright, navegador e, se você escolher, a voz grátis) na pasta `~/.tutorial-narrado`, avisando os tamanhos antes de baixar.

## O que precisa ter no computador

- **Claude Code** (terminal, app desktop ou extensão do VS Code). Não funciona no claude.ai pelo navegador, porque precisa abrir um navegador e rodar scripts na sua máquina.
- **Node.js 18 ou mais novo**.
- **ffmpeg** no PATH: `winget install ffmpeg` (Windows), `brew install ffmpeg` (Mac), `sudo apt install ffmpeg` (Linux).
- **Python 3.10 a 3.12**, só para a voz grátis.

## Vozes

| | Kokoro (grátis) | ElevenLabs (pago) |
|---|---|---|
| Custo | Nenhum, sem limite | Cobra por caractere (cerca de 1.000 por minuto de vídeo) |
| Onde roda | No seu computador, sem internet depois de instalado | Na nuvem, precisa de conta e chave |
| Vozes em português | 3 (Dora, Alex, Santa) | Centenas, e clonagem de voz |
| Uso comercial | Permitido (Apache 2.0) | Só nos planos pagos |

Escolhendo o ElevenLabs, o Claude guia a criação da chave e a gravação dela como variável de ambiente no seu computador. **A chave nunca passa pelo chat.** Antes de cada geração ele mostra quantos créditos vai gastar e quantos restam.

## Segurança

- O login no sistema é sempre feito por você, numa janela do navegador. O Claude nunca digita senha nem lê a sessão salva.
- Com "ações de verdade", os registros criados no vídeo ficam no sistema. Prefira um ambiente de testes ou uma conta de demonstração.
- Dados pessoais na tela (e-mail, telefone) podem ser borrados na gravação.

## Estrutura

```
.claude-plugin/marketplace.json        catálogo com este plugin
plugins/tutorial-narrado/
  .claude-plugin/plugin.json
  skills/tutorial-narrado/
    SKILL.md                           o passo a passo que o Claude segue
    references/                        voz, roteiro e lições aprendidas
    scripts/                           gravação, vozes, montagem, conferência
    modelos/record.mjs                 modelo de script de gravação
```

## Licença

MIT. A voz grátis usa o modelo [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0) pelo [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT).
