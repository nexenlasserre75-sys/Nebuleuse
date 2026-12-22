import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { fauxGithub } from './faux-github.mjs';
import { lancer, CLE } from './lancer.mjs';

const PDF = '%PDF-exemple';
let gh, serveur, client;
const appeler = async (name, args) => { const r = await client.callTool({ name, arguments: args }); return { ...r, texte: r.content[0].text }; };

before(async () => {
  gh = await fauxGithub({
    'Cours/Maths - Dérivées.md': '---\ntags: [cours]\n---\nLa dérivée de x² est 2x. Voir [[Maths - Limites]]',
    'Cours/Maths - Limites.md': 'Formes indéterminées.',
    'Cours/Fiche optique.md': '---\nfichier: Fichiers/documents/optique.pdf\n---\nRésumé : loi de Descartes, réfraction.',
    'Fichiers/documents/optique.pdf': PDF,
    'Fichiers/catalogue.json': '[]',
    'Loisirs/Double.md': 'a', 'Outils/Double.md': 'b',
    '.obsidian/app.md': 'réfraction cachée'
  });
  serveur = await lancer(gh.url, 8791);
  client = new Client({ name: 'test', version: '1' });
  await client.connect(new StreamableHTTPClientTransport(new URL(serveur.url + '/mcp'), { requestInit: { headers: { Authorization: 'Bearer ' + CLE } } }));
});
after(async () => { await client?.close(); serveur?.arreter(); gh?.fermer(); });

test('refuse tout accès sans la bonne clé', async () => {
  const essai = headers => fetch(serveur.url + '/mcp', { method: 'POST', headers, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' }).then(r => r.status);
  assert.equal(await essai({}), 401);
  assert.equal(await essai({ Authorization: 'Bearer ' + CLE + 'x' }), 401);
  assert.equal(await essai({ Authorization: 'Bearer' }), 401);
  assert.equal(await essai({ 'X-Api-Key': CLE }), 200);
  assert.equal((await fetch(`${serveur.url}/mcp?token=${CLE}`, { method: 'POST' })).status, 401);
});

test('reste fermé si la clé est absente ou trop courte', async () => {
  const s = await lancer(gh.url, 8792, 'court');
  try { assert.equal((await fetch(s.url + '/mcp', { method: 'POST', headers: { Authorization: 'Bearer court' }, body: '{}' })).status, 503); } finally { s.arreter(); }
});

test('cherche sans tenir compte des accents, y compris un PDF par sa fiche', async () => {
  assert.match((await appeler('chercher', { requete: 'derivee' })).texte, /Cours\/Maths - Dérivées\.md/);
  const r = (await appeler('chercher', { requete: 'refraction', type: 'pdf' })).texte;
  assert.match(r, /Fichiers\/documents\/optique\.pdf/);
  assert.doesNotMatch((await appeler('chercher', { requete: 'refraction' })).texte, /obsidian/);
  assert.match((await appeler('chercher', { requete: 'licorne' })).texte, /Aucun résultat/);
});

test('lit une note, ou la fiche d’un PDF', async () => {
  assert.match((await appeler('lire', { chemin: 'Maths - Limites' })).texte, /Formes indéterminées/);
  assert.match((await appeler('lire', { chemin: 'Fichiers/documents/optique.pdf' })).texte, /Descartes/);
  const r = await appeler('lire', { chemin: 'Double' });
  assert.equal(r.isError, true);
  assert.match(r.texte, /Loisirs\/Double\.md\n- Outils\/Double\.md/);
});

test('affiche : la vue existe et le ticket n’ouvre que ce fichier', async () => {
  const outil = (await client.listTools()).tools.find(t => t.name === 'afficher');
  const vue = (await client.readResource({ uri: outil._meta.ui.resourceUri })).contents[0];
  assert.equal(vue.mimeType, 'text/html;profile=mcp-app');
  assert.ok(vue.text.includes(`'${serveur.url}'`));
  const r = await appeler('afficher', { chemin: 'Fichiers/documents/optique.pdf' });
  assert.equal(r.structuredContent.type, 'pdf');
  assert.ok(!JSON.stringify([r.content, r.structuredContent]).includes(r._meta.ticket), 'Claude ne voit pas le ticket');
  const ouvrir = t => fetch(serveur.url + '/fichier', { headers: { Authorization: 'Ticket ' + t } });
  assert.equal(await (await ouvrir(r._meta.ticket)).text(), PDF);
  const [exp, sha, sig] = r._meta.ticket.split('.');
  assert.equal((await ouvrir(`${Number(exp) + 999}.${sha}.${sig}`)).status, 401);
  assert.equal((await ouvrir(`${exp}.${'a'.repeat(40)}.${sig}`)).status, 401);
  assert.equal((await fetch(serveur.url + '/fichier')).status, 401);
});

test('enregistre une note sans jamais écraser par surprise', async () => {
  await appeler('enregistrer_note', { chemin: 'Cours/Chimie', contenu: 'Acides' });
  assert.equal(gh.etat.lire('Cours/Chimie.md'), 'Acides\n');
  assert.equal((await appeler('enregistrer_note', { chemin: 'cours/chimie.md', contenu: 'X' })).isError, true);
  await appeler('enregistrer_note', { chemin: 'Cours/Chimie.md', contenu: 'Bases', mode: 'ajouter' });
  assert.equal(gh.etat.lire('Cours/Chimie.md'), 'Acides\n\nBases\n');
  for (const chemin of ['../x', '.github/x', 'Fichiers/x', 'a//b']) assert.equal((await appeler('enregistrer_note', { chemin, contenu: 'x' })).isError, true, chemin);
});

test('enregistre un artefact avec sa fiche et le catalogue, puis le met à jour', async () => {
  const args = { titre: 'Quiz : dérivées', contenu: '<h1>v1</h1>', resume: 'Un quiz pour réviser [[Maths - Dérivées]].', mots_cles: ['quiz'] };
  await appeler('enregistrer_artefact', args);
  assert.equal(gh.etat.lire('Fichiers/artefacts/quiz-derivees/index.html'), '<h1>v1</h1>');
  assert.match(gh.etat.lire('Artefacts/Quiz dérivées.md'), /fichier: Fichiers\/artefacts\/quiz-derivees\/index\.html/);
  assert.equal((await appeler('enregistrer_artefact', args)).isError, true);
  await appeler('enregistrer_artefact', { ...args, contenu: '<h1>v2</h1>', remplacer: true });
  const c = JSON.parse(gh.etat.lire('Fichiers/catalogue.json'));
  assert.equal(c.length, 1);
  assert.deepEqual([c[0].type, c[0].slug, c[0].note], ['artefact', 'quiz-derivees', 'Artefacts/Quiz dérivées.md']);
  assert.equal((await appeler('afficher', { chemin: 'Quiz : dérivées' })).structuredContent.chemin, c[0].fichier);
  assert.match((await appeler('chercher', { requete: 'quiz', type: 'artefact' })).texte, /quiz-derivees/);
});

test('ne perd rien si Mind écrit au même moment', async () => {
  gh.etat.avantMaj = () => gh.etat.ecrire('Cours/Autre.md', 'écrit depuis l’iPad');
  await appeler('enregistrer_note', { chemin: 'Cours/Simultanée', contenu: 'ok' });
  assert.equal(gh.etat.lire('Cours/Autre.md'), 'écrit depuis l’iPad');
  assert.equal(gh.etat.lire('Cours/Simultanée.md'), 'ok\n');
});
