// Ajudante do ElevenLabs para o preparo. A chave vem só da variável ELEVENLABS_API_KEY,
// que a própria pessoa grava no computador: nunca peça a chave no chat nem a escreva em arquivo.
// Uso: node <skill>/scripts/elevenlabs.mjs checar   (a chave funciona? plano, créditos e renovação)
//      node <skill>/scripts/elevenlabs.mjs vozes    (vozes da conta, com o id para o tutorial.config.json)
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export function chaveEleven() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  // No Windows a variável de usuário recém-criada não chega aos terminais já abertos: lê direto do registro.
  if (process.platform === 'win32') {
    const v = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY','User')"]).toString().trim();
    if (v) return v;
  }
  return null;
}

async function api(caminho) {
  const key = chaveEleven();
  if (!key) throw new Error('SEM_CHAVE: a variável ELEVENLABS_API_KEY não está definida neste computador.');
  const r = await fetch('https://api.elevenlabs.io' + caminho, { headers: { 'xi-api-key': key } });
  if (r.status === 401) throw new Error('CHAVE_RECUSADA: a chave existe, mas o ElevenLabs recusou (copiada errada, apagada ou sem a permissão necessária).');
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}

/** Plano e créditos: { plano, usados, limite, restantes, renova } */
export async function creditos() {
  const s = await api('/v1/user/subscription');
  const limite = s.character_limit ?? 0, usados = s.character_count ?? 0;
  return {
    plano: s.tier, usados, limite, restantes: limite - usados,
    renova: s.next_character_count_reset_unix ? new Date(s.next_character_count_reset_unix * 1000).toLocaleDateString('pt-BR') : '?',
  };
}

const [comando] = process.argv.slice(2);
// Só roda como comando quando chamado direto (o vozes.mjs importa as funções).
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (comando === 'checar') {
    const c = await creditos();
    console.log(`Chave OK. Plano: ${c.plano}. Créditos: ${c.restantes} de ${c.limite} restantes, renovam em ${c.renova}.`);
    console.log(`Dá para uns ${Math.floor(c.restantes / 1000)} minutos de narração (cerca de 1.000 caracteres por minuto).`);
  } else if (comando === 'vozes') {
    const { voices } = await api('/v1/voices');
    for (const v of voices) {
      const l = v.labels ?? {};
      console.log(`${v.voice_id}  ${v.name}  [${[l.gender, l.accent, l.age, l.description].filter(Boolean).join(', ')}]  (${v.category})`);
    }
    console.log(`${voices.length} vozes. Vozes da biblioteca pública precisam ser adicionadas à conta (Voices > Add) para aparecer aqui.`);
  } else {
    throw new Error('Comandos: checar | vozes');
  }
}
