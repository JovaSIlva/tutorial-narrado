// Junta partes num vídeo só (capítulos, ou uma parte regravada à parte para não repetir uma ação real).
// Reencoda tudo, então partes com tamanho ou áudio diferentes não quebram.
// Uso: node <skill>/scripts/juntar.mjs <saida.mp4> <parte1.mp4> <parte2.mp4> [...]
import { writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const [saida, ...partes] = process.argv.slice(2);
if (!saida || partes.length < 2) throw new Error('Uso: node juntar.mjs <saida.mp4> <parte1.mp4> <parte2.mp4> [...]');
const lista = `partes-${process.pid}.txt`;
await writeFile(lista, partes.map(p => `file '${resolve(p).replace(/\\/g, '/')}'`).join('\n'));
try {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', saida], { stdio: 'inherit' });
} finally {
  await rm(lista, { force: true });
}
console.log(saida, (+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', saida]).toString()).toFixed(1) + 's');
