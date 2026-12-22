// Démarre le connecteur en local (wrangler dev), branché sur le faux GitHub.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const CLE = 'cle-de-test-0123456789-abcdefghijkl';

export async function lancer(github, port, cle = CLE) {
  const vars = { GITHUB_API: github, GITHUB_TOKEN: 'jeton-test', CLE_MIND: cle, DEPOT: 'moi/coffre' };
  const p = spawn('npx', ['wrangler', 'dev', '--port', String(port), '--ip', '127.0.0.1', '--inspector-port', String(port + 1000), ...Object.entries(vars).flatMap(([k, v]) => ['--var', `${k}:${v}`])],
    { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  let journal = '';
  for (const s of [p.stdout, p.stderr]) s.on('data', d => { journal += d; });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    try { await fetch(url); break; } catch { if (i > 120) throw new Error('Démarrage impossible\n' + journal); await new Promise(r => setTimeout(r, 250)); }
  }
  return { url, arreter: () => process.kill(-p.pid) };
}
