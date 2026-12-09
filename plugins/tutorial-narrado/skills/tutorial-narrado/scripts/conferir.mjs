// Confere o vídeo montado: 12 quadros espaçados em folha.jpg (abrir e olhar) e, para cada cena,
// quanto sobra de tela parada depois da fala. Sobra acima de 4s é silêncio que cansa: marcado DEFEITO.
// Uso (na pasta do tutorial): node <skill>/scripts/conferir.mjs <video.mp4>
import { readFile, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const mp4 = process.argv[2];
if (!mp4) throw new Error('Uso: node conferir.mjs <video.mp4>');
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
const D = dur(mp4);
console.log('video', D.toFixed(1) + 's');
const dir = join(tmpdir(), 'folha-' + process.pid);
await mkdir(dir, { recursive: true });
for (let i = 0; i < 12; i++) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String((D * (i + 0.5)) / 12), '-i', mp4, '-frames:v', '1', '-vf', 'scale=640:-1', join(dir, `q${String(i + 1).padStart(2, '0')}.jpg`)]);
}
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dir, 'q%02d.jpg'), '-vf', 'tile=4x3', '-frames:v', '1', 'folha.jpg']);
await rm(dir, { recursive: true, force: true });

const tl = JSON.parse(await readFile('timeline.json', 'utf8'));
const ATE = +process.env.ATE || Infinity;
tl.cenas.filter(c => c.n <= ATE).forEach((c, i) => {
  const fim = tl.cenas[i + 1]?.ini ?? tl.fim;
  const f = dur(c.fala), sobra = fim - c.ini - 0.4 - f;
  const aviso = sobra > 4 ? '  <<< DEFEITO: silêncio' : sobra < -0.3 ? '  <<< DEFEITO: fala invade a próxima cena' : '';
  console.log(`cena ${c.n}: ${(fim - c.ini).toFixed(1)}s fala ${f.toFixed(1)}s sobra ${sobra.toFixed(1)}s${aviso}`);
});
