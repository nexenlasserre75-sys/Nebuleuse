// Comprendre le coffre : titres, propriétés, recherche.
export const CATALOGUE = 'Fichiers/catalogue.json';

const TYPES = {
  md: 'note', pdf: 'pdf', html: 'artefact', htm: 'artefact',
  png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', svg: 'image'
};
export const extension = c => (/\.([a-z0-9]+)$/i.exec(c)?.[1] || '').toLowerCase();
export const typeDe = c => TYPES[extension(c)] || 'fichier';
export const estTexte = c => /^(md|html?|svg|txt|csv|json|js|jsx|ts|tsx|css|py)$/.test(extension(c));

// minuscules sans accents, pour que « derivee » trouve « Dérivée »
export const simplifier = t => t.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’]/g, "'").toLowerCase();
export const slug = t => simplifier(t).replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export function titreDe(chemin) {
  const seg = chemin.split('/');
  const nom = seg.pop().replace(/\.[^.]+$/, '');
  return nom === 'index' && seg.length ? seg.pop() : nom;
}

export function proprietes(texte) {
  const bloc = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texte || '')?.[1];
  const p = {};
  for (const l of (bloc || '').split('\n')) {
    const m = /^([\w-]+):\s*(.+?)\s*$/.exec(l);
    if (m) p[m[1].toLowerCase()] = m[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return p;
}

export function lireCatalogue(texte) {
  if (!texte) return [];
  const c = JSON.parse(texte);
  if (!Array.isArray(c)) throw new Error('Fichiers/catalogue.json n’est pas une liste.');
  return c;
}

// Réunit les fichiers et leur fiche : [{ chemin, sha, taille, type, titre, note, url, texte }]
export function construireIndex(fichiers, textes) {
  let catalogue = [];
  try { catalogue = lireCatalogue(textes.get(CATALOGUE)); } catch { /* la recherche marche aussi sans catalogue */ }
  const infos = new Map(catalogue.map(c => [c.fichier, c]));
  for (const [chemin, texte] of textes) {
    const p = proprietes(texte);
    if (p.fichier && !infos.has(p.fichier)) infos.set(p.fichier, { titre: titreDe(chemin), note: chemin, url: p.artefact });
  }
  return fichiers.filter(f => f.chemin !== CATALOGUE).map(f => {
    const i = infos.get(f.chemin) || {};
    const type = typeDe(f.chemin);
    const texte = type === 'note' ? textes.get(f.chemin) || '' : [i.titre, [].concat(i.mots_cles || []).join(' '), textes.get(i.note) || ''].join('\n');
    return { ...f, type, titre: i.titre || titreDe(f.chemin), note: i.note, url: i.url, texte };
  });
}

const compter = (texte, mot) => { let n = 0; for (let i = texte.indexOf(mot); i >= 0 && n < 20; i = texte.indexOf(mot, i + mot.length)) n++; return n; };

export function chercher(index, requete, { dossier, type, limite = 10 } = {}) {
  const mots = [...new Set(simplifier(requete).split(/[^\p{L}\p{N}]+/u).filter(m => m.length > 1))];
  const pre = dossier ? simplifier(dossier).replace(/^\/+|\/+$/g, '') + '/' : '';
  const trouves = [];
  for (const f of index) {
    if (type && f.type !== type) continue;
    if (pre && !simplifier(f.chemin).startsWith(pre)) continue;
    const titre = simplifier(f.titre + ' ' + f.chemin), texte = simplifier(f.texte);
    let score = 0, presents = 0;
    for (const m of mots) {
      const t = compter(titre, m), c = compter(texte, m);
      if (t || c) presents++;
      score += (t ? 10 : 0) + Math.min(c, 5);
    }
    if (presents) trouves.push({ f, score: score + presents * 100 }); // d'abord ceux qui contiennent le plus de mots
  }
  trouves.sort((a, b) => b.score - a.score || a.f.chemin.localeCompare(b.f.chemin));
  return { total: trouves.length, resultats: trouves.slice(0, limite).map(({ f }) => ({ ...f, extrait: extrait(f.texte, mots) })) };
}

function extrait(texte, mots) {
  const lignes = texte.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').split('\n').filter(l => l.trim());
  const l = lignes.find(l => mots.some(m => simplifier(l).includes(m))) || lignes[0] || '';
  const i = Math.max(0, Math.min(...mots.map(m => simplifier(l).indexOf(m)).filter(i => i >= 0), l.length) - 80);
  return (i ? '…' : '') + l.slice(i, i + 240).trim() + (l.length > i + 240 ? '…' : '');
}

// Retrouve un élément par son chemin exact, sinon par son titre ou son nom.
export function trouver(index, demande) {
  const d = demande.trim().replace(/^\[\[|\]\]$/g, '').replace(/^\/+/, '');
  const exact = index.find(f => f.chemin === d) || index.find(f => f.chemin === d + '.md');
  if (exact) return exact;
  const s = simplifier(d);
  const candidats = index.filter(f => [f.chemin, f.titre, titreDe(f.chemin), f.chemin.split('/').pop()].some(x => simplifier(x) === s));
  if (candidats.length === 1) return candidats[0];
  // une fiche et son fichier portent le même titre : c'est le fichier qu'on veut voir
  const fichiers = candidats.filter(f => f.type !== 'note');
  if (fichiers.length === 1) return fichiers[0];
  if (candidats.length) throw new Error('Plusieurs éléments portent ce nom, précise le chemin :\n' + candidats.map(f => '- ' + f.chemin).join('\n'));
  throw new Error(`Rien ne s’appelle « ${demande} » dans Mind. Utilise « chercher » pour trouver le bon chemin.`);
}

export function verifierChemin(chemin) {
  const seg = chemin.split('/');
  if (seg.some(s => !s.trim() || s !== s.trim() || s.startsWith('.') || /[\\:*?"<>|#^\[\]\x00-\x1f]/.test(s))) throw new Error(`Chemin refusé : « ${chemin} ».`);
  return chemin;
}
