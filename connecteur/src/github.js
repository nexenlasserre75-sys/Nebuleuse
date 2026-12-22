// Accès au dépôt du coffre par l'API GitHub.
const textes = new Map(); // empreinte git -> texte, gardé tant que le Worker reste en mémoire
const LOT = 100;

const api = env => env.GITHUB_API || 'https://api.github.com';
const branche = env => env.BRANCHE || 'main';

function appel(env, chemin, { method = 'GET', corps, accept = 'application/vnd.github+json' } = {}) {
  return fetch(api(env) + chemin, {
    method,
    headers: {
      Authorization: 'Bearer ' + env.GITHUB_TOKEN.trim(), Accept: accept, 'User-Agent': 'mind-connecteur', 'X-GitHub-Api-Version': '2022-11-28',
      ...(corps ? { 'Content-Type': 'application/json' } : {})
    },
    body: corps ? JSON.stringify(corps) : undefined
  });
}

async function depot(env, chemin, options) {
  const r = await appel(env, `/repos/${env.DEPOT}${chemin}`, options);
  if (r.ok) return r.json();
  const e = new Error(
    r.status === 401 ? 'GitHub refuse le jeton : il a expiré ou il est incorrect. Il faut en créer un nouveau et remplacer GITHUB_TOKEN dans Cloudflare.'
      : r.status === 403 ? 'GitHub refuse l’accès : le jeton doit avoir « Contents : Read and write » sur le dépôt du coffre.'
        : r.status === 404 ? 'Dépôt introuvable : le jeton doit être autorisé sur le dépôt du coffre.'
          : `GitHub a répondu ${r.status}.`);
  e.status = r.status;
  throw e;
}

export const ouvrirBlob = (env, sha) => appel(env, `/repos/${env.DEPOT}/git/blobs/${sha}`, { accept: 'application/vnd.github.raw+json' });

export async function texteBlob(env, sha) {
  if (!textes.has(sha)) {
    const r = await ouvrirBlob(env, sha);
    if (!r.ok) throw new Error(`Lecture impossible : GitHub a répondu ${r.status}.`);
    textes.set(sha, await r.text());
  }
  return textes.get(sha);
}

// Liste des fichiers visibles du coffre : [{ chemin, sha, taille }]
export async function listerFichiers(env, ref = branche(env)) {
  const { tree } = await depot(env, `/git/trees/${encodeURIComponent(ref)}?recursive=1`);
  return tree.filter(t => t.type === 'blob' && !t.path.split('/').some(s => s.startsWith('.')))
    .map(t => ({ chemin: t.path, sha: t.sha, taille: t.size }));
}

// Lit beaucoup de textes en peu de requêtes (GraphQL), pour rester dans les limites de l'offre gratuite.
export async function chargerTextes(env, fichiers) {
  const manquants = [...new Set(fichiers.map(f => f.sha))].filter(s => !textes.has(s));
  const [owner, name] = env.DEPOT.split('/');
  const lots = [];
  for (let i = 0; i < manquants.length; i += LOT) lots.push(manquants.slice(i, i + LOT));
  await Promise.all(lots.map(async lot => {
    const champs = lot.map((s, i) => `f${i}: object(oid: "${s}") { ... on Blob { text isTruncated } }`).join('\n');
    const r = await appel(env, '/graphql', {
      method: 'POST',
      corps: { query: `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { ${champs} } }`, variables: { owner, name } }
    });
    const blobs = r.ok ? (await r.json()).data?.repository : null;
    if (!blobs) throw new Error(`Lecture des notes impossible : GitHub a répondu ${r.status}.`);
    await Promise.all(lot.map(async (s, i) => {
      const b = blobs[`f${i}`];
      if (b && b.text != null && !b.isTruncated) textes.set(s, b.text);
      else await texteBlob(env, s);
    }));
  }));
  return new Map(fichiers.map(f => [f.chemin, textes.get(f.sha)]));
}

// Enregistre plusieurs fichiers en un seul commit. « preparer » reçoit l'état actuel du coffre et
// renvoie { message, fichiers: [{ chemin, texte }] }. Si Mind a écrit entre-temps, on recommence.
export async function enregistrer(env, preparer) {
  for (let essai = 1; ; essai++) {
    const tete = (await depot(env, `/git/ref/heads/${branche(env)}`)).object.sha;
    const arbre = (await depot(env, `/git/commits/${tete}`)).tree.sha;
    const { message, fichiers } = await preparer(await listerFichiers(env, arbre));
    const tree = await depot(env, '/git/trees', {
      method: 'POST', corps: { base_tree: arbre, tree: fichiers.map(f => ({ path: f.chemin, mode: '100644', type: 'blob', content: f.texte })) }
    });
    const commit = await depot(env, '/git/commits', { method: 'POST', corps: { message, tree: tree.sha, parents: [tete] } });
    try {
      await depot(env, `/git/refs/heads/${branche(env)}`, { method: 'PATCH', corps: { sha: commit.sha, force: false } });
      return;
    } catch (e) {
      if (![409, 422].includes(e.status) || essai === 3) throw e;
    }
  }
}
