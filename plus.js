/* mind, écrans en plus : accueil, capture rapide, révision, corbeille, historique, ligne du temps.
   S'appuie sur les fonctions que app.js expose dans window.__neb. */
{
'use strict';
const $ = s => document.querySelector(s);
const M = () => window.__neb;
const DAY = 864e5, INBOX = 'À ranger';
const plural = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const longDate = t => new Date(t).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});
function ago(t) {
  const d = Math.round((M().dayStart(M().today()) - M().dayStart(ymd(new Date(t)))) / DAY);
  return d <= 0 ? 'aujourd’hui' : d === 1 ? 'hier' : d < 7 ? 'il y a ' + d + ' jours' : new Date(t).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'});
}

/* ---------- panneau ---------- */
let view = null, arg = null;
function open(v, a) {
  if (window.MindPulse && $('#pulse')) MindPulse.close();
  timeline(false); view = v; arg = a; sess = null; hist = null;
  $('#panel').hidden = false; draw(); $('#panel').scrollTop = 0;
}
function close() {
  if ($('#panel').hidden) return false;
  $('#panel').hidden = true; view = null; sess = null; mark(); return true;
}
const toggle = v => view === v ? close() : open(v);
function mark() {
  document.querySelectorAll('.rb[data-cmd=home],.rb[data-cmd=review]').forEach(b => b.classList.toggle('on', b.dataset.cmd === view));
  $('.rb[data-cmd=universe]').classList.toggle('on', !view && $('#note').hidden);
}
function draw() { mark(); const p = $('#panel'), y = p.scrollTop; p.innerHTML = `<div class="pn">${VIEWS[view]()}</div>`; p.scrollTop = y; }
// après une synchro : on rafraîchit les listes, jamais une révision ou une lecture en cours
function refresh() { if (view === 'home' || view === 'bin' || (view === 'review' && !sess)) draw(); }
const head = (title, sub) => `<header class="pn-h"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><button class="nb" data-cmd="closePanel" title="Fermer">${M().ic('x')}</button></header>`;

/* ---------- accueil ---------- */
function tasks() {
  const out = [];
  for (const n of M().live()) { let code = false;
    n.content.split('\n').forEach((l, i) => { if (/^\s*```/.test(l)) code = !code; const m = !code && /^\s*[-*+]\s+\[ \]\s+(\S.*)$/.exec(l); if (m) out.push({n, i, l, t: m[1]}); }); }
  return out.sort((a, b) => M().modOf(b.n) - M().modOf(a.n));
}
let taskList = [];
const noteRow = (n, right) => `<div class="pr" data-open="${M().esc(n.path)}"><b>${M().esc(M().titleOf(n.path))}</b><small>${M().esc(M().folderOf(n.path) || 'Racine')} · ${right}</small></div>`;
const card = (title, html) => `<section class="pc"><h2>${title}</h2>${html}</section>`;
function home() {
  const {live, modOf, folderOf, dateInfo, esc, ic, inl, connected, ui} = M();
  const recent = live().sort((a, b) => modOf(b) - modOf(a));
  const inbox = recent.filter(n => folderOf(n.path) === INBOX), claude = recent.filter(n => !n.dirty && dateInfo(n.path)?.by === 'claude').slice(0, 6);
  taskList = tasks(); const due = dueCards(allCards()).length;
  const d = new Date().toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'});
  return head('Bonjour', d[0].toUpperCase() + d.slice(1)) +
    `<div class="pa"><button class="btn cta" data-cmd="capture">${ic('bolt')}Noter une idée</button><button class="btn" data-cmd="daily">${ic('calendar')}Note du jour</button><button class="btn" data-cmd="review">${ic('cards')}Réviser${due ? ' · ' + plural(due, 'carte') : ''}</button><button class="btn" data-cmd="universe">${ic('orbit')}Voir l’univers</button></div><div class="pg">` +
    card('À faire', taskList.length ? taskList.slice(0, 12).map((t, i) => `<div class="pt"><input type="checkbox" data-task="${i}" aria-label="Marquer comme fait"><div><span>${inl(t.t)}</span><small data-open="${esc(t.n.path)}">${esc(M().titleOf(t.n.path))}</small></div></div>`).join('') + (taskList.length > 12 ? `<p class="faint">Et ${taskList.length - 12} de plus dans tes notes.</p>` : '') : '<p class="faint">Rien à faire. Écris « - [ ] ma tâche » dans une note pour la voir ici.</p>') +
    (inbox.length ? card('À ranger', inbox.map(n => `<div class="pr" data-open="${esc(n.path)}"><b>${esc(M().titleOf(n.path))}</b><small>${ago(modOf(n))}</small><button class="btn" data-tidy="${esc(n.path)}">Ranger</button></div>`).join('')) : '') +
    card('Ajouté par Claude', claude.length ? claude.map(n => noteRow(n, ago(modOf(n)))).join('') : `<p class="faint">${connected() ? 'Les notes que Claude écrit ou complète apparaîtront ici.' : 'Relie ton coffre GitHub pour voir ce que Claude ajoute.'}</p>`) +
    card('Dernières notes', recent.length ? recent.slice(0, 6).map(n => noteRow(n, ago(modOf(n)))).join('') : '<p class="faint">Aucune note pour l’instant.</p>') +
    `</div><label class="po"><input type="checkbox" data-homeopt${ui.home !== false ? ' checked' : ''}> Ouvrir l’accueil au démarrage</label>`;
}

/* ---------- capture rapide ---------- */
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
async function capture() {
  let rec = null; const draft = () => localStorage.getItem('neb-draft') || '';
  const ok = await M().dialog({title: 'Noter une idée', ok: 'Enregistrer',
    html: `<textarea id="cap" rows="5" placeholder="Écris ou dicte, tu rangeras plus tard…">${M().esc(draft())}</textarea>${Speech ? `<button class="btn" id="capMic">${M().ic('mic')}<span>Dicter</span></button>` : '<div class="note-s">Pour dicter, touche le micro du clavier.</div>'}`,
    onOpen: () => {
      const t = $('#cap'), b = $('#capMic'); t.oninput = () => localStorage.setItem('neb-draft', t.value); t.focus();
      if (!b) return;
      const label = s => { b.querySelector('span').textContent = s; b.classList.toggle('rec', !!rec); };
      b.onclick = () => {
        if (rec) { rec.stop(); return; }
        const r = rec = new Speech(), before = t.value ? t.value.trimEnd() + ' ' : ''; r.lang = 'fr-FR'; r.continuous = r.interimResults = true;
        r.onresult = e => { if (!t.isConnected) return; t.value = before + [...e.results].map(x => x[0].transcript).join(''); t.oninput(); };
        r.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') M().toast(e.error === 'not-allowed' ? 'Micro refusé : autorise-le, ou utilise le micro du clavier' : 'Dictée indisponible ici : utilise le micro du clavier'); };
        r.onend = () => { rec = null; label('Dicter'); };
        try { r.start(); label('Arrêter la dictée'); } catch (e) { rec = null; label('Dicter'); }
      };
    }});
  const txt = $('#cap').value.trim(); if (rec) { const r = rec; r.onresult = null; r.stop(); }
  if (!ok || !txt) return;
  localStorage.removeItem('neb-draft');
  let title = M().cleanName(txt.split('\n')[0]); if (title.length > 60) title = title.slice(0, 60).replace(/\s+\S*$/, '') + '…';
  M().createNote({title: title || 'Idée', folder: INBOX, content: `---\ndate: ${M().today()}\n---\n${txt}\n`}, false);
  M().toast('Idée enregistrée dans « ' + INBOX + ' »');
}

/* ---------- révision ---------- */
// « Question :: Réponse » en priorité ; sinon « **terme** : définition », sinon une phrase dont on cache les mots en gras
function cardsOf(n) {
  const L = M().splitFront(n.content).body.split('\n'), made = [], auto = []; let skip = false, code = false, sec = '';
  const plain = s => s.replace(/\*\*|__|==/g, '').trim();
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; if (/^\s*```/.test(l)) { code = !code; continue; } if (code) continue;
    const h = /^#{1,6}\s+(.*)$/.exec(l); if (h) { sec = plain(h[1]); skip = /^(conversation|voir|source|liens|chapitres|à faire)/i.test(sec); continue; }
    const ex = /^\s*(?:[-*+]\s+)?(.+?)\s+::\s+(.+)$/.exec(l); if (ex) { made.push([ex[1], ex[2]]); continue; }
    const b = /^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$/.exec(l); if (skip || !b || /^\[[ xX]\]/.test(b[2]) || /^voir\b/i.test(b[2])) continue;
    let sub = ''; for (let j = i + 1; j < L.length && /^\s+([-*+]|\d+[.)])\s/.test(L[j]) && L[j].search(/\S/) > b[1].length; j++) sub += '\n' + L[j].slice(b[1].length);
    const def = /^(?:[^\p{L}*]{0,4})\*\*(.+?)\*\*\s*(?:\([^)]*\))?\s*:\s*(.*)$/u.exec(b[2]);
    if (def && (def[2] + sub).trim().length > 8) auto.push([(sec ? sec + ' · ' : '') + '**' + def[1] + '** ?', def[2] + sub]);
    else if (/\*\*.+?\*\*/.test(b[2]) && plain(b[2].replace(/\*\*.+?\*\*/g, '')).length > 12) auto.push([b[2].replace(/\*\*.+?\*\*/g, '**[ … ]**'), b[2] + sub]);
  }
  const title = M().titleOf(n.path);
  return (made.length ? made : auto).map(([q, a]) => { const k = title + '\n' + q; return {id: M().hash(k).toString(36).slice(2, 9) + M().hash('*' + k).toString(36).slice(2, 9), q, a, n}; });
}
const isCourse = n => /^cours(\/|$)/i.test(M().folderOf(n.path)) || M().tagsOf(n.content).includes('cours');
const allCards = () => { const seen = new Set(); return M().live().filter(n => isCourse(n) || / :: /.test(M().stripCode(n.content))).flatMap(cardsOf).filter(c => !seen.has(c.id) && seen.add(c.id)); };
const stateOf = c => M().etatGet('rev', c.id);
const dueCards = l => l.filter(c => { const s = stateOf(c); return !s || s.d <= M().today(); });
const GAP = [0, 1, 3, 7, 16, 35, 90];   // jours avant de revoir la carte, selon le nombre de réussites
let sess = null;
function shuffle(l) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
function start(path, all) {
  const l = allCards().filter(c => !path || c.n.path === path), pick = all ? l : dueCards(l);
  const old = shuffle(pick.filter(stateOf)), fresh = shuffle(pick.filter(c => !stateOf(c)));
  const queue = [...old, ...fresh].slice(0, 20); if (!queue.length) return;
  sess = {queue, total: queue.length, ok: 0, failed: new Set(), show: false}; draw(); $('#panel').scrollTop = 0;
}
function answer(how) {
  if (!sess || !sess.show || !sess.queue.length) return;
  const c = sess.queue.shift(), b = stateOf(c)?.b || 0, again = sess.failed.has(c.id);
  if (how === 'no') { sess.failed.add(c.id); M().etatSet('rev', c.id, {b: 0, d: M().today()}); sess.queue.splice(Math.min(3, sess.queue.length), 0, c); }
  else { const nb = again ? 1 : how === 'hard' ? Math.max(1, b) : Math.min(GAP.length - 1, b + 1); M().etatSet('rev', c.id, {b: nb, d: inDays(how === 'hard' ? 1 : GAP[nb])}); sess.ok++; }
  sess.show = false; if (!sess.queue.length) M().sync(false, true); draw(); $('#panel').scrollTop = 0;
}
function review() {
  const {esc, titleOf, folderOf, inl, renderMd} = M();
  if (sess && sess.queue.length) { const c = sess.queue[0];
    return head('Révision', `${sess.ok} sur ${sess.total} · ${esc(titleOf(c.n.path))}`) + `<div class="pbar"><i style="width:${100 * sess.ok / sess.total}%"></i></div>
      <div class="fc"><div class="fc-q">${inl(c.q)}</div>${sess.show ? `<div class="fc-a preview-md">${renderMd(c.a)}</div>` : ''}</div>
      <div class="fc-b">${sess.show ? '<button class="btn no" data-ans="no">À revoir</button><button class="btn" data-ans="hard">Difficile</button><button class="btn cta" data-ans="yes">Je savais</button>' : '<button class="btn cta" data-show>Voir la réponse</button>'}</div>
      <p class="faint fc-n"><a href="#" data-open="${esc(c.n.path)}">Ouvrir la note</a></p>`; }
  if (sess) { const f = sess.failed.size, left = dueCards(allCards()).length;
    return head('Révision terminée', plural(sess.total, 'carte') + (f ? `, dont ${f} à retravailler` : ', aucune ratée')) + `<div class="fc"><div class="fc-q">${f ? 'Bien joué. Les cartes ratées reviennent dès demain.' : 'Sans faute, bravo !'}</div></div><div class="fc-b"><button class="btn" data-decks>Mes cartes</button>${left ? `<button class="btn cta" data-start="">Continuer · ${plural(left, 'carte')}</button>` : ''}</div>`; }
  const all = allCards(), due = dueCards(all), by = new Map(); for (const c of all) { if (!by.has(c.n)) by.set(c.n, []); by.get(c.n).push(c); }
  if (!all.length) return head('Réviser') + '<div class="pc"><p>Aucune carte pour l’instant. Dans une note de cours, écris une ligne comme celle-ci :</p><p><code>- Capitale de l’Italie :: Rome</code></p><p class="faint">Les puces « **terme** : définition » deviennent aussi des cartes.</p></div>';
  return head('Réviser', due.length ? `${plural(due.length, 'carte')} à voir sur ${all.length}` : 'Tout est à jour, reviens demain') +
    `<div class="pa"><button class="btn cta" data-start=""${due.length ? '' : ' data-all="1"'}>${due.length ? 'Commencer' : 'Réviser quand même'}</button></div><section class="pc"><h2>Par note</h2>` +
    [...by].sort((a, b) => titleOf(a[0].path).localeCompare(titleOf(b[0].path), 'fr')).map(([n, l]) => { const d = dueCards(l).length; return `<div class="pr" data-start="${esc(n.path)}"${d ? '' : ' data-all="1"'}><b>${esc(titleOf(n.path))}</b><small>${plural(l.length, 'carte')}${d ? ` · ${d} à voir` : ' · à jour'}</small></div>`; }).join('') +
    '</section><p class="faint">Pour écrire ta propre carte dans une note : <code>- Question :: Réponse</code></p>';
}

/* ---------- corbeille ---------- */
function bin() {
  const {binList, esc, titleOf, folderOf} = M(), l = binList();
  return head('Corbeille', 'Les 100 dernières notes supprimées') + `<section class="pc">${l.length ? l.map(e => `<div class="pr still"><b>${esc(titleOf(e.p))}</b><small>${esc(folderOf(e.p) || 'Racine')} · supprimée ${ago(e.t)}</small><button class="btn" data-restore="${esc(e.id)}">Récupérer</button></div>`).join('') : '<p class="faint">La corbeille est vide. Les notes que tu supprimes arriveront ici.</p>'}</section>`;
}

/* ---------- historique d'une note ---------- */
let hist = null;
function history() {
  const {esc, titleOf, renderMd, splitFront} = M(), back = `<div class="pa"><button class="btn" data-open="${esc(arg)}">Revenir à la note</button></div>`;
  if (!hist) { loadHistory(arg); return head('Historique', esc(titleOf(arg))) + '<p class="faint">Chargement…</p>'; }
  if (hist.err) return head('Historique', esc(titleOf(arg))) + `<p>${esc(hist.err)}</p>` + back;
  return head('Historique', esc(titleOf(arg))) + back + `<div class="ph"><section class="pc">${hist.list.map((c, i) => `<div class="pr${i === hist.i ? ' on' : ''}" data-ver="${i}"><b>${new Date(c.t).toLocaleString('fr-FR', {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'})}</b><small>${i ? '' : 'Version actuelle · '}${c.app ? 'depuis Mind' : 'par Claude ou GitHub'}</small></div>`).join('')}</section>
    <section class="pc">${hist.text === undefined ? '<p class="faint">Choisis une version pour la lire.</p>' : (hist.i ? '<button class="btn cta" data-revert>Reprendre cette version</button>' : '') + `<div class="preview-md">${renderMd(splitFront(hist.text).body) || '<p class="faint">Version vide.</p>'}</div>`}</section></div>`;
}
const repoPath = () => M().rootPrefix() + arg;
async function loadHistory(p) {
  let h;
  if (!M().connected()) h = {err: 'L’historique vient de GitHub : relie d’abord ton coffre dans les réglages.'};
  else try {
    const c = await M().gh('GET', '/commits?per_page=50&sha=' + encodeURIComponent(M().branch()) + '&path=' + encodeURIComponent(repoPath()));
    h = c.length ? {list: c.map(x => ({sha: x.sha, t: x.commit.author.date, app: /^mind : /.test(x.commit.message)})), i: -1} : {err: 'Cette note n’a pas encore été envoyée sur GitHub.'};
  } catch (e) { h = {err: 'Historique inaccessible : vérifie ta connexion, puis réessaie.'}; }
  if (view === 'history' && arg === p) { hist = h; draw(); if (h.list) version(0); }
}
async function version(i) {
  const h = hist; h.i = i; h.text = undefined; draw();
  try { const f = await M().gh('GET', '/contents/' + M().encPath(repoPath()) + '?ref=' + h.list[i].sha); if (hist === h && h.i === i) { h.text = M().b64dec(f.content); draw(); } }
  catch (e) { M().toast('Version illisible : ' + e.message); }
}

/* ---------- ligne du temps ---------- */
let playT = 0;
function timeline(on) {
  const el = $('#tline'); if (on === undefined) on = el.hidden; if (on === !el.hidden) return;
  clearInterval(playT); playT = 0; $('#timeBtn').classList.toggle('on', on); el.hidden = !on; $('#legend').hidden = on;
  if (!on) { M().setTime(null); return; }
  close(); if (!$('#note').hidden) $('#note [data-cmd=closeNote]').click();
  const born = M().live().map(M().bornOf).sort((a, b) => a - b), end = M().dayStart(M().today()) + DAY - 1, first = Math.min(born[0] ?? end, end), from = M().dayStart(ymd(new Date(first))), days = Math.max(1, Math.round((end - from) / DAY));
  el.innerHTML = `<button class="hc" title="Lecture">${M().ic('play')}</button><div><p id="tlb"></p><input type="range" min="0" max="${days - 1}" step="1" aria-label="Date"></div><button class="hc" data-cmd="timeline" title="Fermer la ligne du temps">${M().ic('x')}</button>`;
  const r = el.querySelector('input'), b = el.querySelector('button');
  const set = v => { r.value = v; const d = new Date(from); d.setDate(d.getDate() + +v + 1); const t = d.getTime() - 1; M().setTime(t, Math.max(DAY, days / 25 * DAY)); $('#tlb').textContent = longDate(t) + ' · ' + plural(born.filter(x => x <= t).length, 'note'); };
  const stop = () => { clearInterval(playT); playT = 0; b.innerHTML = M().ic('play'); b.title = 'Lecture'; };
  r.oninput = () => { stop(); set(r.value); };
  b.onclick = () => { if (playT) return stop(); if (+r.value >= days - 1) set(0); b.innerHTML = M().ic('pause'); b.title = 'Pause';
    playT = setInterval(() => { if (+r.value >= days - 1) return stop(); set(+r.value + 1); }, Math.max(60, Math.min(700, 12000 / days))); };
  set(days - 1);
}

const VIEWS = {home, review, bin, history};

/* ---------- gestes ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const p = $('#panel');
  // en phase de capture : « Ranger » est posé sur une ligne qui, elle, ouvre la note
  p.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let b;
    if ((b = q('[data-tidy]'))) { e.stopPropagation(); const r = b.getBoundingClientRect(), path = b.dataset.tidy; M().folderPicker(r.left - 120, r.bottom + 4, f => { M().moveNote(path, f); M().toast('Rangée dans « ' + (f || 'Racine') + ' »'); }); }
    else if ((b = q('[data-restore]'))) { b.disabled = true; try { const path = await M().restoreNote(b.dataset.restore); if (path) { M().toast('« ' + M().titleOf(path) + ' » est de retour'); refresh(); } } catch (err) { b.disabled = false; M().toast('Récupération impossible : vérifie ta connexion'); } }
    else if ((b = q('[data-start]'))) start(b.dataset.start, !!b.dataset.all);
    else if (q('[data-decks]')) { sess = null; draw(); }
    else if (q('[data-show]')) { sess.show = true; draw(); }
    else if ((b = q('[data-ans]'))) answer(b.dataset.ans);
    else if ((b = q('[data-ver]'))) version(+b.dataset.ver);
    else if (q('[data-revert]')) { const path = arg, text = hist.text; if (await M().dialog({title: 'Reprendre cette version ?', html: '<p>Elle remplace le texte actuel. La version actuelle reste dans l’historique.</p>', ok: 'Reprendre'})) { M().writeNote(path, text); M().openNote(path); M().toast('Ancienne version reprise'); } }
  });
  p.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.homeopt !== undefined) { M().ui.home = t.checked; M().saveUi(); return; }
    if (t.dataset.task === undefined) return;
    const k = taskList[+t.dataset.task], n = M().notes.get(k.n.path), L = n ? n.content.split('\n') : [];
    if (L[k.i] === k.l) { L[k.i] = k.l.replace('[ ]', '[x]'); M().writeNote(n.path, L.join('\n')); M().toast('C’est fait !'); }
    setTimeout(refresh, 350);
  });
  document.addEventListener('keydown', e => {
    if (!sess || view !== 'review' || !$('#dlg').hidden || !$('#modal').hidden || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (!sess.show && sess.queue.length && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); sess.show = true; draw(); }
    else if (sess.show && '123'.includes(e.key)) answer(['no', 'hard', 'yes'][e.key - 1]);
  });
});
window.MindPlus = {open, close, toggle, refresh, capture, timeline};
}
