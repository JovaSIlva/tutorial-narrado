// Narração a partir do roteiro.txt (uma fala por linha): gera fala-1.mp3, fala-2.mp3... na pasta atual
// e mostra a duração de cada uma. O motor vem do tutorial.config.json:
//   kokoro (padrão): grátis, roda neste computador (scripts/voz_kokoro.py).
//   elevenlabs: pago, pela API; a chave vem de ELEVENLABS_API_KEY, nunca do código.
// Uso: node <skill>/scripts/vozes.mjs [n...]   (n = só essas linhas; sem n, todas)
//      node <skill>/scripts/vozes.mjs --amostra "<texto>" <voz>...   (a mesma frase em cada voz, para escolher)
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PYTHON, MODELOS_VOZ } from './dados.mjs';
import { CONFIG } from './config.mjs';
import { chaveEleven, creditos } from './elevenlabs.mjs';

const SKILL = dirname(dirname(fileURLToPath(import.meta.url)));
const espera = s => new Promise(r => setTimeout(r, s * 1000));
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();

function kokoro(voz, text, arquivo) {
  if (!existsSync(PYTHON)) throw new Error('Voz grátis não instalada: rode node <skill>/scripts/instalar.mjs --voz-gratis');
  execFileSync(PYTHON, [join(SKILL, 'scripts', 'voz_kokoro.py'), voz, CONFIG.idioma, String(CONFIG.velocidade), text, arquivo, MODELOS_VOZ], { stdio: ['ignore', 'ignore', 'inherit'] });
}

async function elevenlabs(voz, text, antes, depois, arquivo) {
  const key = chaveEleven();
  if (!key) throw new Error('Defina ELEVENLABS_API_KEY (passo a passo no SKILL.md) ou use o motor kokoro, que é grátis.');
  for (let tentativa = 1; ; tentativa++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text, model_id: 'eleven_multilingual_v2', language_code: CONFIG.idioma,
        voice_settings: { stability: 0.35, similarity_boost: 0.8, style: 0.6, speed: 1.1 },
        previous_text: antes, next_text: depois, // entonação contínua entre as falas
      }),
    });
    if (r.ok) return writeFile(arquivo, Buffer.from(await r.arrayBuffer()));
    if (r.status === 429 && tentativa < 8) { await espera(tentativa * 5); continue; } // limite da API: tenta de novo
    throw new Error(`${arquivo}: ${r.status} ${await r.text()}`);
  }
}

const falar = (voz, text, antes, depois, arquivo) =>
  CONFIG.motor === 'elevenlabs' ? elevenlabs(voz, text, antes, depois, arquivo) : kokoro(voz, text, arquivo);

// ElevenLabs cobra por caractere: diz o gasto antes e não começa se faltar crédito.
async function conferirGasto(textos) {
  if (CONFIG.motor !== 'elevenlabs') return;
  const gasto = textos.reduce((n, t) => n + t.length, 0);
  const c = await creditos();
  console.log(`ElevenLabs: esta geração usa cerca de ${gasto} créditos; restam ${c.restantes} de ${c.limite} (renovam em ${c.renova}).`);
  if (gasto > c.restantes) throw new Error('Créditos insuficientes no ElevenLabs: espere a renovação, troque de plano ou use o motor kokoro.');
}

const args = process.argv.slice(2);
if (args[0] === '--amostra') {
  const [, texto, ...vozes] = args;
  await conferirGasto(vozes.map(() => texto));
  for (const v of vozes) { await falar(v, texto, undefined, undefined, `amostra-${v}.mp3`); console.log(`amostra-${v}.mp3 ${dur(`amostra-${v}.mp3`).toFixed(1)}s`); }
} else {
  if (!CONFIG.voz) throw new Error('Sem voz no tutorial.config.json: escolha uma no preparo.');
  const FALAS = (await readFile('roteiro.txt', 'utf8')).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  await conferirGasto(FALAS.filter((_, i) => !args.length || args.includes(String(i + 1))));
  for (const [i, text] of FALAS.entries()) {
    if (args.length && !args.includes(String(i + 1))) continue;
    await falar(CONFIG.voz, text, FALAS[i - 1], FALAS[i + 1], `fala-${i + 1}.mp3`);
  }
  FALAS.forEach((_, i) => console.log(`fala-${i + 1}.mp3 ${dur(`fala-${i + 1}.mp3`).toFixed(1)}s`));
}
