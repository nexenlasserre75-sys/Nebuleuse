// Un faux GitHub en mémoire, avec un coffre d'exemple (aucune vraie note ici : ce dépôt est public).
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';

const hacher = (type, octets) => createHash('sha1').update(`${type} ${octets.length}\0`).update(octets).digest('hex');

export function fauxGithub(contenu) {
  const blobs = new Map(), arbres = new Map(), commits = new Map();
  const blob = c => { const o = Buffer.from(c), sha = hacher('blob', o); blobs.set(sha, o); return sha; };
  const arbre = m => { const sha = hacher('tree', Buffer.from(JSON.stringify([...m].sort()))); arbres.set(sha, m); return sha; };
  const commit = (tree, parents, message) => { const sha = hacher('commit', Buffer.from(JSON.stringify([tree, parents, message]))); commits.set(sha, { tree, parents, message }); return sha; };
  const etat = {
    tete: commit(arbre(new Map(Object.entries(contenu).map(([c, t]) => [c, blob(t)]))), [], 'départ'),
    avantMaj: null, // permet de simuler une écriture concurrente
    lire: c => blobs.get(arbres.get(commits.get(etat.tete).tree).get(c))?.toString(),
    message: () => commits.get(etat.tete).message,
    ecrire(c, t) { const m = new Map(arbres.get(commits.get(etat.tete).tree)); m.set(c, blob(t)); etat.tete = commit(arbre(m), [etat.tete], 'ailleurs'); }
  };
  const serveur = createServer(async (q, r) => {
    let corps = ''; for await (const x of q) corps += x;
    const j = corps && JSON.parse(corps), rep = (s, o) => { r.writeHead(s, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); };
    if (q.headers.authorization !== 'Bearer jeton-test' || !q.headers['user-agent']) return rep(401, {});
    const u = decodeURIComponent(q.url).replace('/repos/moi/coffre', '');
    let m;
    if (u === '/graphql') {
      if (j.variables.owner !== 'moi' || j.variables.name !== 'coffre') return rep(200, { data: { repository: null } });
      return rep(200, { data: { repository: Object.fromEntries([...j.query.matchAll(/(f\d+): object\(oid: "(\w+)"\)/g)].map(([, f, s]) => [f, { text: blobs.get(s).toString(), isTruncated: false }])) } });
    }
    if (u === '/git/ref/heads/main') return rep(200, { object: { sha: etat.tete } });
    if ((m = /^\/git\/commits\/(\w+)$/.exec(u))) return rep(200, { tree: { sha: commits.get(m[1]).tree } });
    if ((m = /^\/git\/trees\/(\w+)\?recursive=1$/.exec(u))) {
      const a = arbres.get(m[1] === 'main' ? commits.get(etat.tete).tree : m[1]);
      return rep(200, { tree: [...a].map(([path, sha]) => ({ path, sha, type: 'blob', size: blobs.get(sha).length })) });
    }
    if ((m = /^\/git\/blobs\/(\w+)$/.exec(u))) { r.writeHead(200); return r.end(blobs.get(m[1])); }
    if (u === '/git/trees') { const a = new Map(arbres.get(j.base_tree)); for (const t of j.tree) a.set(t.path, blob(t.content)); return rep(201, { sha: arbre(a) }); }
    if (u === '/git/commits') return rep(201, { sha: commit(j.tree, j.parents, j.message) });
    if (u === '/git/refs/heads/main' && q.method === 'PATCH') {
      etat.avantMaj?.(); etat.avantMaj = null;
      if (commits.get(j.sha).parents[0] !== etat.tete) return rep(422, { message: 'Update is not a fast forward' });
      etat.tete = j.sha; return rep(200, {});
    }
    rep(404, {});
  });
  return new Promise(ok => serveur.listen(0, '127.0.0.1', () => ok({ ...etat, etat, url: `http://127.0.0.1:${serveur.address().port}`, fermer: () => serveur.close() })));
}
