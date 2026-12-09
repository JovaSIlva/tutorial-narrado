// Prepara o computador para a skill, na pasta de dados (~/.tutorial-narrado). Pode rodar de novo:
// o que já está instalado é pulado. Avisar a pessoa do tamanho antes de rodar com --voz-gratis.
// Uso: node <skill>/scripts/instalar.mjs              Playwright e o navegador (uns 200 MB)
//      node <skill>/scripts/instalar.mjs --voz-gratis  também a voz grátis Kokoro (Python + uns 340 MB)
//      node <skill>/scripts/instalar.mjs --checar      só diz o que falta
import { mkdir, writeFile, rename } from 'node:fs/promises';
import { existsSync, createWriteStream } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { DADOS, PYTHON, MODELOS_VOZ } from './dados.mjs';

const PLAYWRIGHT = '1.64.1';
const MODELO = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0';
const args = process.argv.slice(2);
const tem = cmd => { try { execFileSync(cmd, ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } };
const roda = (cmd, a, opts = {}) => execFileSync(cmd, a, { stdio: 'inherit', shell: process.platform === 'win32', ...opts });

const faltas = [];
if (+process.versions.node.split('.')[0] < 18) faltas.push(`Node 18 ou mais novo (este é ${process.version})`);
if (!tem('ffmpeg') || !tem('ffprobe')) faltas.push('ffmpeg e ffprobe no PATH (winget install ffmpeg, brew install ffmpeg ou apt install ffmpeg)');
const pwOk = existsSync(join(DADOS, 'node_modules', 'playwright'));
const vozOk = existsSync(PYTHON) && existsSync(join(MODELOS_VOZ, 'kokoro-v1.0.onnx')) && existsSync(join(MODELOS_VOZ, 'voices-v1.0.bin'));

if (args.includes('--checar')) {
  console.log('Pasta de dados:', DADOS);
  console.log('Playwright:', pwOk ? 'ok' : 'falta (rode o instalar.mjs)');
  console.log('Voz grátis:', vozOk ? 'ok' : 'não instalada (instalar.mjs --voz-gratis)');
  faltas.forEach(f => console.log('Falta no sistema:', f));
  process.exit(0);
}
if (faltas.length) { faltas.forEach(f => console.log('Falta no sistema:', f)); process.exit(1); }

await mkdir(DADOS, { recursive: true });
if (!pwOk) {
  await writeFile(join(DADOS, 'package.json'), JSON.stringify({ name: 'tutorial-narrado-dados', private: true, dependencies: { playwright: PLAYWRIGHT } }, null, 2));
  roda('npm', ['install', '--no-audit', '--no-fund'], { cwd: DADOS });
}
// O navegador do Playwright fica no cache dele; se já estiver lá, não baixa de novo.
roda('npx', ['playwright', 'install', 'chromium'], { cwd: DADOS });

if (args.includes('--voz-gratis') && !vozOk) {
  if (!existsSync(PYTHON)) {
    // Kokoro pede Python 3.10 a 3.12; no Windows o lançador py escolhe a versão.
    if (process.platform === 'win32') {
      try { roda('py', ['-3.11', '-m', 'venv', '.venv'], { cwd: DADOS }); } catch { roda('py', ['-3', '-m', 'venv', '.venv'], { cwd: DADOS }); }
    } else roda('python3', ['-m', 'venv', '.venv'], { cwd: DADOS });
  }
  roda(PYTHON, ['-m', 'pip', 'install', '-q', '--disable-pip-version-check', 'kokoro-onnx', 'soundfile'], { shell: false });
  await mkdir(MODELOS_VOZ, { recursive: true });
  for (const f of ['kokoro-v1.0.onnx', 'voices-v1.0.bin']) {
    const destino = join(MODELOS_VOZ, f);
    if (existsSync(destino)) continue;
    console.log('Baixando', f, '...');
    const r = await fetch(`${MODELO}/${f}`);
    if (!r.ok) throw new Error(`Falhou o download de ${f}: ${r.status}`);
    // Baixa num .part e só renomeia no fim: download interrompido não deixa arquivo pela metade.
    await pipeline(Readable.fromWeb(r.body), createWriteStream(destino + '.part'));
    await rename(destino + '.part', destino);
  }
}
console.log('Pronto. Pasta de dados:', DADOS);
