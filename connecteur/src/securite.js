// Comparaison de clé et tickets temporaires signés.
const enc = new TextEncoder();
const DUREE_TICKET = 10 * 60; // secondes

const hex = tampon => [...new Uint8Array(tampon)].map(o => o.toString(16).padStart(2, '0')).join('');

// Compare les empreintes, en temps constant : la durée ne révèle rien sur la clé attendue.
export async function memeTexte(a, b) {
  const [x, y] = await Promise.all([a, b].map(async t => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)))));
  let ecart = 0;
  for (let i = 0; i < x.length; i++) ecart |= x[i] ^ y[i];
  return ecart === 0;
}

async function signer(cle, texte) {
  const k = await crypto.subtle.importKey('raw', enc.encode(cle), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode('mind-fichier:' + texte)));
}

// Un ticket donne accès à un seul fichier (désigné par son empreinte git), pendant 10 minutes.
export async function creerTicket(cle, sha) {
  const corps = `${Math.floor(Date.now() / 1000) + DUREE_TICKET}.${sha}`;
  return `${corps}.${await signer(cle, corps)}`;
}

export async function verifierTicket(cle, ticket) {
  const m = /^(\d{10})\.([0-9a-f]{40,64})\.([0-9a-f]{64})$/.exec(ticket);
  if (!m || !await memeTexte(m[3], await signer(cle, `${m[1]}.${m[2]}`))) return null;
  return Number(m[1]) >= Date.now() / 1000 ? m[2] : null;
}
