// Monta o MP4 a partir da gravação do record.mjs: quadros no horário em que saíram,
// trechos cortados, zoom no alvo de cada cena e as falas.
// Uso (na pasta do tutorial): node <skill>/scripts/montar.mjs <saida.mp4>   (ATE=4 monta só até a cena 4)
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { CONFIG } from './config.mjs';

const OUT = process.argv[2] || 'tutorial.mp4';
const W = CONFIG.largura, H = CONFIG.altura, LEAD = 0.4, ENTRA = 0.8, SAI = 0.7;
// ATE=4 usa só as cenas até a 4 e corta o vídeo onde a 5 começaria.
const tl = JSON.parse(await readFile('timeline.json', 'utf8'));
const ATE = +process.env.ATE || Infinity;
const cenas = tl.cenas.filter(c => c.n <= ATE);
const fim = tl.cenas.find(c => c.n > ATE)?.ini ?? tl.fim;
const quadros = tl.quadros.map(t => (t < fim ? t : -1));

// Trechos cortados (cena com `corte: [ini, fim]`) e o relógio já sem eles.
const cortes = cenas.filter(c => c.corte && c.corte[1] - c.corte[0] > 0.5).map(c => c.corte);
const cortado = t => cortes.some(([a, b]) => t > a && t < b);
// O vídeo começa no primeiro quadro, não na abertura do navegador: tudo é medido dali.
const inicio = quadros.find(t => t >= 0 && !cortado(t));
// Relógio sem os cortes, zerado no primeiro quadro (um corte antes dele não conta duas vezes).
const semCortes = t => t - cortes.reduce((s, [a, b]) => s + Math.max(0, Math.min(t, b) - a), 0);
const mapa = t => semCortes(t) - semCortes(inicio);

// Quadros no tempo real: cada um dura até o próximo.
// Com a máquina carregada os quadros podem ser gravados fora de ordem: vale o horário, não o número.
const vivos = quadros.map((t, i) => ({ t, i })).filter(q => !cortado(q.t) && q.t >= 0).sort((a, b) => a.t - b.t);
const lista = vivos.map((q, k) => {
  const prox = k + 1 < vivos.length ? mapa(vivos[k + 1].t) : mapa(fim);
  return `file 'frames/${String(q.i).padStart(6, '0')}.jpg'\nduration ${Math.max(0.001, prox - mapa(q.t)).toFixed(4)}`;
});
lista.push(lista.at(-1).split('\n')[0]); // o concat ignora a duração do último
await writeFile('quadros.txt', lista.join('\n'));

// Zoom: entra quando o anel aparece, sai quando ele some.
const zooms = cenas.filter(c => c.zoom?.fim).map(c => {
  const { box } = c.zoom;
  const z = Math.max(1.15, Math.min(1.6, (W * 0.5) / box.w, (H * 0.42) / box.h));
  return { s: mapa(c.zoom.ini), f: mapa(c.zoom.fim), z, cx: box.x + box.w / 2, cy: box.y + box.h / 2 };
});
// zoompan sobre a imagem dobrada (2x): o recorte em pixel inteiro fica
// em meio pixel da saída, e a câmera não treme no movimento.
const suave = v => `(${v})*(${v})*(3-2*(${v}))`;
const k = ({ s, f }) => `${suave(`clip((it-${s.toFixed(3)})/${ENTRA},0,1)`)}*${suave(`clip((${(f + SAI).toFixed(3)}-it)/${SAI},0,1)`)}`;
const Z = zooms.length ? '1+' + zooms.map(q => `${(q.z - 1).toFixed(3)}*${k(q)}`).join('+') : '1';
const janela = q => `between(it,${q.s.toFixed(3)},${(q.f + SAI).toFixed(3)})`;
const centro = eixo => {
  const meio = eixo === 'cx' ? W / 2 : H / 2;
  return zooms.length ? `(${zooms.map(q => `${janela(q)}*${q[eixo].toFixed(1)}`).join('+')}+(1-(${zooms.map(janela).join('+')}))*${meio})` : `${meio}`;
};
const X = `clip(${centro('cx')}*iw/${W}-iw/zoom/2,0,iw-iw/zoom)`;
const Y = `clip(${centro('cy')}*ih/${H}-ih/zoom/2,0,ih-ih/zoom)`;

// Falas no início de cada cena, já no relógio cortado.
const falas = cenas.map(c => ({ arq: c.fala, ms: Math.round((mapa(c.ini) + LEAD) * 1000) }));
const audio = falas.map((f, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${f.ms}:all=1[f${i}]`).join(';\n') +
  `;\n${falas.map((_, i) => `[f${i}]`).join('')}amix=inputs=${falas.length}:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5,aresample=48000,apad[a]`; // apad: o vídeo, e não a última fala, define o fim

await writeFile('filtro.txt', `[0:v]fps=30,scale=${W * 2}:${H * 2}:flags=lanczos,
zoompan=z='${Z}':x='${X}':y='${Y}':d=1:s=${W}x${H}:fps=30,format=yuv420p[v];
${audio}`);

execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'quadros.txt',
  ...falas.flatMap(f => ['-i', f.arq]),
  '-/filter_complex', 'filtro.txt', '-map', '[v]', '-map', '[a]',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-r', '30',
  '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', OUT], { stdio: 'inherit' });
console.log(OUT, mapa(fim).toFixed(1) + 's', `${vivos.length} quadros, ${zooms.length} zooms, cortes: ${cortes.map(([a, b]) => (b - a).toFixed(1) + 's').join(' ') || 'nenhum'}`);
