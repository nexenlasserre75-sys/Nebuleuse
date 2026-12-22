// Les outils que Claude voit dans le connecteur Mind.
import { listerFichiers, chargerTextes, texteBlob, enregistrer } from './github.js';
import { CATALOGUE, chercher, construireIndex, estTexte, lireCatalogue, slug, trouver, typeDe, verifierChemin } from './coffre.js';
import { creerTicket } from './securite.js';

const PAGE = 60000; // caractères renvoyés au plus par « lire »
const texte = (description, plus = {}) => ({ type: 'string', description, ...plus });
const objet = (properties, required) => ({ type: 'object', properties, required, additionalProperties: false });
const LECTURE = { readOnlyHint: true, openWorldHint: false };
const ECRITURE = { readOnlyHint: false, destructiveHint: true, openWorldHint: false };

export const OUTILS = [
  {
    name: 'chercher', title: 'Chercher dans Mind', annotations: LECTURE,
    description: 'Cherche dans tout le coffre Mind : texte des notes, titres, dossiers, PDF et artefacts (par leur titre, leurs mots-clés et leur fiche). Les accents et majuscules ne comptent pas.',
    inputSchema: objet({
      requete: texte('Mots à chercher', { minLength: 2 }),
      dossier: texte('Limiter à un dossier, par exemple « Cours »'),
      type: texte('Limiter à un type', { enum: ['note', 'pdf', 'artefact', 'image', 'fichier'] }),
      limite: { type: 'integer', minimum: 1, maximum: 50, description: 'Nombre de résultats (10 par défaut)' }
    }, ['requete'])
  },
  {
    name: 'lister', title: 'Parcourir Mind', annotations: LECTURE,
    description: 'Liste les dossiers et fichiers du coffre Mind, ou ceux d’un seul dossier.',
    inputSchema: objet({ dossier: texte('Dossier à parcourir ; vide pour tout le coffre') }, [])
  },
  {
    name: 'lire', title: 'Lire dans Mind', annotations: LECTURE,
    description: 'Renvoie à Claude le texte d’une note ou d’un fichier texte du coffre (code d’un artefact compris). Pour un PDF, renvoie sa fiche. Pour montrer l’élément à l’utilisateur, utilise « afficher ».',
    inputSchema: objet({
      chemin: texte('Chemin exact ou titre'),
      debut: { type: 'integer', minimum: 0, description: 'Position de départ, pour lire la suite d’un long texte' }
    }, ['chemin'])
  },
  {
    name: 'afficher', title: 'Afficher depuis Mind', annotations: LECTURE,
    description: 'Affiche une note, un PDF, un artefact ou une image du coffre directement dans la conversation. À utiliser dès que l’utilisateur veut voir, ouvrir ou ressortir un élément.',
    inputSchema: objet({ chemin: texte('Chemin exact ou titre') }, ['chemin']),
    _meta: { ui: { resourceUri: 'ui://mind/vue' }, 'ui/resourceUri': 'ui://mind/vue' }
  },
  {
    name: 'enregistrer_note', title: 'Enregistrer une note', annotations: ECRITURE,
    description: 'Crée, complète ou remplace une note Markdown du coffre Mind. Une note par sujet, approfondie, avec propriétés (tags, source) et [[liens]] vers les notes proches. Lis la note avant de la remplacer.',
    inputSchema: objet({
      chemin: texte('Dossier et titre, par exemple « Cours/Maths - Limites.md »'),
      contenu: texte('Texte Markdown', { minLength: 1 }),
      mode: texte('creer (par défaut, refuse si la note existe), ajouter (à la fin) ou remplacer', { enum: ['creer', 'ajouter', 'remplacer'] })
    }, ['chemin', 'contenu'])
  },
  {
    name: 'enregistrer_artefact', title: 'Enregistrer un artefact', annotations: ECRITURE,
    description: 'Range un artefact dans Mind : le fichier, une fiche avec son résumé, et une ligne au catalogue. Donne le code complet : un HTML autonome, styles et scripts inclus.',
    inputSchema: objet({
      titre: texte('Titre clair', { minLength: 2 }),
      contenu: texte('Code complet de l’artefact', { minLength: 1 }),
      format: texte('html (par défaut), svg ou md', { enum: ['html', 'svg', 'md'] }),
      resume: texte('Résumé approfondi en Markdown : à quoi il sert, ce qu’il contient, comment s’en servir, [[liens]] vers les notes proches', { minLength: 20 }),
      mots_cles: { type: 'array', items: { type: 'string' }, description: 'Mots pour le retrouver' },
      url: texte('Adresse claude.ai de l’artefact ou de la conversation, si elle est connue'),
      remplacer: { type: 'boolean', description: 'true pour mettre à jour un artefact du même titre' }
    }, ['titre', 'contenu', 'resume'])
  }
];

const reponse = (t, plus) => ({ content: [{ type: 'text', text: t }], ...plus });

export async function appelerOutil(env, nom, args) {
  try {
    verifierArguments(OUTILS.find(o => o.name === nom).inputSchema, args);
    return await ACTIONS[nom](env, args);
  } catch (e) {
    return reponse(e.message, { isError: true });
  }
}

function verifierArguments({ properties, required }, args) {
  for (const r of required) if (args[r] === undefined) throw new Error(`Il manque « ${r} ».`);
  for (const [k, v] of Object.entries(args)) {
    const s = properties[k];
    if (!s) throw new Error(`Paramètre inconnu : « ${k} ».`);
    const bon = s.type === 'integer' ? Number.isInteger(v) && v >= (s.minimum ?? v) && v <= (s.maximum ?? v)
      : s.type === 'array' ? Array.isArray(v) && v.every(x => typeof x === 'string')
        : typeof v === s.type && (!s.enum || s.enum.includes(v)) && (!s.minLength || v.trim().length >= s.minLength);
    if (!bon) throw new Error(`Valeur incorrecte pour « ${k} ».`);
  }
}

async function chargerIndex(env, fichiers) {
  fichiers ||= await listerFichiers(env);
  return construireIndex(fichiers, await chargerTextes(env, fichiers.filter(f => typeDe(f.chemin) === 'note' || f.chemin === CATALOGUE)));
}

const ACTIONS = {
  async chercher(env, { requete, ...options }) {
    const { total, resultats } = chercher(await chargerIndex(env), requete, options);
    if (!total) return reponse(`Aucun résultat pour « ${requete} » dans Mind.`);
    return reponse(`${total} résultat(s) pour « ${requete} »${total > resultats.length ? `, les ${resultats.length} meilleurs` : ''} :\n\n` + resultats.map(r =>
      `- **${r.titre}** (${r.type})\n  chemin : ${r.chemin}${r.note ? `\n  fiche : ${r.note}` : ''}${r.extrait ? `\n  extrait : ${r.extrait}` : ''}`).join('\n'));
  },

  async lister(env, { dossier = '' }) {
    const pre = dossier.replace(/^\/+|\/+$/g, '');
    const f = (await listerFichiers(env)).filter(x => !pre || x.chemin.toLowerCase().startsWith(pre.toLowerCase() + '/'));
    if (!f.length) return reponse(pre ? `Le dossier « ${pre} » est vide ou n’existe pas.` : 'Le coffre est vide.');
    return reponse(`${f.length} fichier(s) :\n` + f.map(x => `- ${x.chemin} (${typeDe(x.chemin)})`).join('\n'));
  },

  async lire(env, { chemin, debut = 0 }) {
    const index = await chargerIndex(env);
    let f = trouver(index, chemin), intro = '';
    if (!estTexte(f.chemin)) {
      const fiche = index.find(x => x.chemin === f.note);
      if (!fiche) return reponse(`${f.chemin} (${f.type}) n’a pas de fiche à lire. Utilise « afficher » pour le montrer à l’utilisateur.`);
      intro = `Voici la fiche de ${f.chemin}. Le fichier lui-même se montre avec « afficher ».\n\n`;
      f = fiche;
    }
    const t = await texteBlob(env, f.sha), fin = debut + PAGE;
    return reponse(`${intro}${f.chemin}\n\n${t.slice(debut, fin)}${t.length > fin ? `\n\n[Suite : relance « lire » avec debut=${fin}, sur ${t.length} caractères]` : ''}`);
  },

  async afficher(env, { chemin }) {
    const f = trouver(await chargerIndex(env), chemin);
    return reponse(`« ${f.titre} » (${f.chemin}) est affiché à l’utilisateur. Inutile de recopier son contenu.`, {
      structuredContent: { titre: f.titre, chemin: f.chemin, type: f.type, taille: f.taille, url: f.url || null },
      _meta: { ticket: await creerTicket(env.CLE_MIND.trim(), f.sha) } // reçu par la vue, pas par Claude
    });
  },

  async enregistrer_note(env, { chemin, contenu, mode = 'creer' }) {
    chemin = verifierChemin(chemin.replace(/^\/+/, '').replace(/(\.md)?$/i, '.md'));
    if (/^fichiers\//i.test(chemin)) throw new Error('Le dossier Fichiers est réservé aux PDF et artefacts : range la note ailleurs.');
    await enregistrer(env, async fichiers => {
      const f = fichiers.find(x => x.chemin.toLowerCase() === chemin.toLowerCase());
      if (f && mode === 'creer') throw new Error(`« ${f.chemin} » existe déjà. Lis-la, puis choisis le mode ajouter ou remplacer.`);
      if (f) chemin = f.chemin;
      const t = f && mode === 'ajouter' ? (await texteBlob(env, f.sha)).trimEnd() + '\n\n' + contenu : contenu;
      return { message: `mind : ${f ? 'modifie' : 'crée'} ${chemin}`, fichiers: [{ chemin, texte: t.trimEnd() + '\n' }] };
    });
    return reponse(`C’est enregistré dans Mind : ${chemin}`);
  },

  async enregistrer_artefact(env, { titre, contenu, format = 'html', resume, mots_cles = [], url, remplacer }) {
    titre = titre.trim();
    const id = slug(titre);
    if (!id) throw new Error('Ce titre ne contient aucune lettre ni chiffre.');
    if (url && !/^https:\/\/[^\s"]+$/.test(url)) throw new Error('L’adresse doit commencer par https://');
    // aucun .md sous Fichiers/ : l'application Mind le prendrait pour une note
    const fichier = `Fichiers/artefacts/${id}/index.${format === 'md' ? 'txt' : format}`;
    const nouvelleNote = verifierChemin(`Artefacts/${titre.replace(/[\\/:*?"<>|#^\[\]]+/g, ' ').replace(/\s+/g, ' ').replace(/^[.\s]+/, '').trim()}.md`);
    let note;
    await enregistrer(env, async fichiers => {
      const f = fichiers.find(x => x.chemin === CATALOGUE);
      const catalogue = lireCatalogue(f && await texteBlob(env, f.sha));
      const ancien = catalogue.find(c => c.slug === id && c.type === 'artefact');
      note = ancien?.note || nouvelleNote;
      const pris = fichiers.find(x => x.chemin.startsWith(`Fichiers/artefacts/${id}/`) || x.chemin.toLowerCase() === note.toLowerCase());
      if (pris && !remplacer) throw new Error(`Un artefact porte déjà ce titre (${pris.chemin}). Relance avec remplacer=true pour le mettre à jour, ou change le titre.`);
      const date = new Date().toISOString().slice(0, 10);
      const adresse = url || ancien?.url || '';
      const fiche = `---\ntags: [artefact]\n${adresse ? `artefact: ${adresse}\n` : ''}fichier: ${fichier}\ndate: ${date}\n---\n${resume.trim()}\n`;
      const ligne = { titre, type: 'artefact', slug: id, fichier, note, url: adresse, date, mots_cles };
      const suite = ancien ? catalogue.map(c => c === ancien ? { ...ancien, ...ligne } : c) : [...catalogue, ligne];
      return {
        message: `mind : ${ancien ? 'modifie' : 'ajoute'} l’artefact ${titre}`,
        fichiers: [{ chemin: fichier, texte: contenu }, { chemin: note, texte: fiche }, { chemin: CATALOGUE, texte: JSON.stringify(suite, null, 2) + '\n' }]
      };
    });
    return reponse(`Artefact enregistré dans Mind.\n- fichier : ${fichier}\n- fiche : ${note}\nPour le ressortir : « afficher » avec le titre « ${titre} ».`);
  }
};
