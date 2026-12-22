/* mind — coffre de notes Markdown façon Obsidian, en univers 3D, synchronisé avec GitHub. */
{
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- icons (lucide) ---------- */
const IC = {
  pulse:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  files:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  orbit:'<circle cx="12" cy="12" r="3"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><path d="M10.4 21.9a10 10 0 0 0 9.94-15.07M13.6 2.1A10 10 0 0 0 3.66 17.17"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  filePlus:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M12 12v6M9 15h6"/>',
  folderPlus:'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="M12 10v6M9 13h6"/>',
  folder:'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  command:'<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>',
  cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  gear:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  tag:'<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>',
  panelLeft:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M16 15l-3-3 3-3"/>',
  sort:'<path d="m3 16 4 4 4-4M7 20V4M11 4h10M11 8h7M11 12h4"/>',
  collapse:'<path d="m7 20 5-5 5 5M7 4l5 5 5-5"/>',
  vault:'<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
  target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  rotate:'<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  back:'<path d="m12 19-7-7 7-7M19 12H5"/>',
  book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  pencil:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  more:'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  chev:'<path d="m9 18 6-6-6-6"/>',
  trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  move:'<path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"/><path d="M2 13h10M9 16l3-3-3-3"/>',
  edit:'<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  star:'<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  cards:'<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  sigma:'<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  play:'<path d="m7 4 13 8-13 8z"/>', pause:'<path d="M8 5v14M16 5v14"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>',
  msg:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
document.querySelectorAll('[data-ic]').forEach(el => el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic)));

/* ---------- state ---------- */
const notes = new Map();               // path -> {path, content, sha, dirty, deleted, mtime}
let cfg = {owner:'', repo:'', branch:'main', token:'', root:''};
let ui = {side:false, stab:'files', collapsed:[], sort:'name', spin:true, hidden:[], mode:{}};
try { Object.assign(cfg, JSON.parse(localStorage.getItem('neb-cfg') || '{}')); } catch (e) {}
try { Object.assign(ui, JSON.parse(localStorage.getItem('neb-ui') || '{}')); } catch (e) {}
const saveCfg = () => { try { localStorage.setItem('neb-cfg', JSON.stringify(cfg)); } catch (e) {} };
const saveUi = () => { try { localStorage.setItem('neb-ui', JSON.stringify(ui)); } catch (e) {} };
let localFolders = new Set(ui.folders || []);
let current = null;                    // open note path
let mode = 'read';

const live = () => [...notes.values()].filter(n => !n.deleted);
const titleOf = p => p.split('/').pop().replace(/\.md$/i, '');
const folderOf = p => p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '';
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const cleanName = s => s.replace(/[\\/:*?"<>|#^\[\]]/g, '').replace(/\s+/g, ' ').trim();
const joinPath = (folder, title) => (folder ? folder + '/' : '') + title + '.md';

/* ---------- recherche : sans accents, sans majuscules, mots dans n'importe quel ordre ---------- */
const fold = s => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/’/g, "'");
// texte simplifié + position d'origine de chaque caractère, pour surligner au bon endroit
function foldMap(s) {
  let f = ''; const at = []; let i = 0;
  for (const c of s) { const g = c < '\u0080' ? c.toLowerCase() : fold(c); for (let k = 0; k < g.length; k++) at.push(i); f += g; i += c.length; }
  at.push(s.length); return {src: s, f, at};
}
const foldMem = new WeakMap();
const foldNote = n => { let m = foldMem.get(n); if (!m || m.of !== n.content) { m = foldMap(splitFront(n.content).body); m.of = n.content; m.tags = tagsOf(n.content).map(fold); foldMem.set(n, m); } return m; };
const termsOf = q => fold(q).split(/\s+/).filter(Boolean).map(w => w.length > 3 && !w.startsWith('#') ? w.replace(/[sx]$/, '') : w);
const hasAll = (text, terms) => { const f = fold(text); return terms.every(t => f.includes(t)); };
function markTerms(text, terms) {
  const {f, at} = foldMap(text); const on = new Uint8Array(text.length);
  for (const t of terms) for (let i = t ? f.indexOf(t) : -1; i >= 0; i = f.indexOf(t, i + t.length)) on.fill(1, at[i], at[i + t.length]);
  let h = '', i = 0;
  while (i < text.length) { let j = i; while (j < text.length && on[j] === on[i]) j++; h += on[i] ? '<mark>' + esc(text.slice(i, j)) + '</mark>' : esc(text.slice(i, j)); i = j; }
  return h;
}

let titleIdx = null;
const index = () => {
  if (titleIdx) return titleIdx;
  titleIdx = new Map();
  for (const n of live()) { titleIdx.set(titleOf(n.path).toLowerCase(), n); titleIdx.set(n.path.replace(/\.md$/i, '').toLowerCase(), n); }
  return titleIdx;
};
const byTitle = t => index().get(String(t).trim().replace(/\.md$/i, '').toLowerCase()) || null;
const invalidate = () => { titleIdx = null; graphDirty = true; };

/* ---------- markdown helpers ---------- */
function splitFront(src) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src || '');
  if (!m) return {props: null, body: src || ''};
  const props = {}; let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([^:\s][^:]*):\s*(.*)$/.exec(line);
    if (kv) { key = kv[1].trim(); let v = kv[2].trim();
      if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(x => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      else v = v.replace(/^["']|["']$/g, '');
      props[key] = v; }
    else if (key && /^\s*-\s+/.test(line)) { const v = line.replace(/^\s*-\s+/, '').trim().replace(/^["']|["']$/g, ''); if (!Array.isArray(props[key])) props[key] = props[key] ? [props[key]] : []; props[key].push(v); }
  }
  return {props, body: src.slice(m[0].length)};
}
const stripCode = s => (s || '').replace(/```[\s\S]*?(```|$)/g, '').replace(/`[^`\n]*`/g, '');
const linkRe = /!?\[\[([^\[\]\n]+?)\]\]/g;
const parseLink = inner => { const [a, alias] = inner.split('|'); const [t] = a.split('#'); return {target: t.trim(), alias: alias && alias.trim()}; };
function linksOf(src) { const out = []; for (const m of stripCode(splitFront(src).body).matchAll(linkRe)) { const t = parseLink(m[1]).target; if (t) out.push(t); } return out; }
const tagRe = /(^|[\s(])#([\p{L}\p{N}_\/-]*[\p{L}_\/-][\p{L}\p{N}_\/-]*)/gu;
function tagsOf(src) {
  const {props, body} = splitFront(src); const s = new Set();
  for (const m of stripCode(body).matchAll(tagRe)) s.add(m[2].toLowerCase());
  const pt = props && (props.tags || props.tag);
  if (pt) (Array.isArray(pt) ? pt : String(pt).split(/[,\s]+/)).forEach(t => t && s.add(t.replace(/^#/, '').toLowerCase()));
  return [...s];
}

/* formules LaTeX entre $ … $ ou $$ … $$ : KaTeX n'est chargé qu'à la première formule rencontrée */
const mathRe = /\$\$([^$]+?)\$\$|\$(?!\s)((?:\\.|[^$\\\n])+?)(?<!\s)\$(?!\d)/g;
let katexLoad = null;
const texRun = (tex, block) => window.katex.renderToString(tex, {displayMode: block, throwOnError: false, strict: 'ignore'});
function texHtml(tex, block) {
  if (window.katex) return `<span class="fx">${texRun(tex, block)}</span>`;
  katexLoad ||= new Promise((res, rej) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'katex/katex.min.css'; document.head.appendChild(l);
    const j = document.createElement('script'); j.src = 'katex/katex.min.js'; j.onload = res; j.onerror = rej; document.head.appendChild(j);
  }).then(() => document.querySelectorAll('.fx[data-tex]').forEach(e => { e.innerHTML = texRun(e.dataset.tex, !!e.dataset.block); e.removeAttribute('data-tex'); }), () => { katexLoad = null; });
  return `<span class="fx" data-tex="${esc(tex)}"${block ? ' data-block="1"' : ''}>${esc(tex)}</span>`;
}

function inl(s) {
  const tok = []; const put = h => '\u0000' + (tok.push(h) - 1) + '\u0000';
  s = s.replace(/`([^`]+)`/g, (m, c) => put(`<code>${esc(c)}</code>`));
  s = s.replace(mathRe, (m, a, b) => put(texHtml(a ?? b, a !== undefined)));
  s = s.replace(linkRe, (m, inner) => { const {target, alias} = parseLink(inner); const ex = byTitle(target);
    return put(`<a href="#" class="il${ex ? '' : ' unres'}" data-link="${esc(target)}">${esc(alias || inner.split('|')[0])}</a>`); });
  s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, t, u) => put(`<a class="ext" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`));
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (m, p, u) => p + put(`<a class="ext" href="${esc(u)}" target="_blank" rel="noopener">${esc(u.length > 60 ? u.slice(0, 57) + '…' : u)}</a>`));
  s = esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>').replace(/(^|[^_\w])_(?!\s)([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>').replace(/==(.+?)==/g, '<mark>$1</mark>')
    .replace(tagRe, (m, p, t) => `${p}<a href="#" class="tag" data-tag="${t}">#${t}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (m, k) => tok[k]);
}
function renderMd(src, nested) {
  if (!src || !src.trim()) return '';
  const L = src.split('\n'); let out = '', i = 0;
  const listRe = /^(\s*)([-*+]|\d+[.)])\s+(?:\[( |x|X)\](?:\s+|$))?(.*)$/;
  const tableSep = s => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(s || '');
  const blockStart = (l, nx) => /^(\s*```|\s*\$\$|#{1,6}\s|>|\s*([-*+]|\d+[.)])\s|\s*(---|\*\*\*|___)\s*$)/.test(l) || (l.includes('|') && tableSep(nx));
  while (i < L.length) {
    const l = L[i];
    if (/^\s*```/.test(l)) { const buf = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) buf.push(L[i++]); i++; out += `<pre><code>${esc(buf.join('\n'))}</code></pre>`; continue; }
    if (!l.trim()) { i++; continue; }
    if (/^\s*\$\$/.test(l)) { // formule seule, sur une ou plusieurs lignes
      const one = /^\s*\$\$(.+)\$\$\s*$/.exec(l);
      if (one) { out += `<div class="fx-b">${texHtml(one[1], true)}</div>`; i++; continue; }
      let j = i + 1; while (j < L.length && !/\$\$\s*$/.test(L[j])) j++;
      if (j < L.length) { out += `<div class="fx-b">${texHtml([l.replace(/^\s*\$\$/, ''), ...L.slice(i + 1, j), L[j].replace(/\$\$\s*$/, '')].join('\n').trim(), true)}</div>`; i = j + 1; continue; }
    }
    if (/^\s*(---|\*\*\*|___)\s*$/.test(l)) { out += '<hr>'; i++; continue; }
    let m = /^(#{1,6})\s+(.*)$/.exec(l);
    if (m) { out += `<h${m[1].length} data-line="${i}">${inl(m[2])}</h${m[1].length}>`; i++; continue; }
    if (/^>/.test(l)) {
      const buf = []; while (i < L.length && /^>/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, ''));
      const c = /^\[!(\w+)\][+-]?\s*(.*)$/.exec(buf[0]);
      out += c ? `<div class="callout" data-c="${esc(c[1].toLowerCase())}"><div class="callout-t">${inl(c[2] || c[1][0].toUpperCase() + c[1].slice(1))}</div>${renderMd(buf.slice(1).join('\n'), true)}</div>`
               : `<blockquote>${renderMd(buf.join('\n'), true)}</blockquote>`;
      continue;
    }
    if (listRe.test(l)) {
      const ordered = /^\s*\d/.test(l); let h = '';
      while (i < L.length && listRe.test(L[i])) {
        const mm = listRe.exec(L[i]); const d = Math.floor(mm[1].replace(/\t/g, '    ').length / 2);
        const task = mm[3] !== undefined, done = task && mm[3] !== ' ';
        h += `<li class="${task ? 'task' : ''}${done ? ' done' : ''}" style="--d:${d}">${task ? `<input type="checkbox" class="cb" data-line="${i}"${done ? ' checked' : ''}${nested ? ' disabled' : ''}>` : ''}<span>${inl(mm[4])}</span></li>`;
        i++;
      }
      out += ordered ? `<ol>${h}</ol>` : `<ul>${h}</ul>`; continue;
    }
    if (l.includes('|') && tableSep(L[i + 1])) {
      const row = s => s.replace(mathRe, m => m.replace(/\|/g, '\u0001')).trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim().replace(/\u0001/g, '|'));
      const head = row(l); i += 2; const rows = [];
      while (i < L.length && L[i].includes('|') && L[i].trim()) rows.push(row(L[i++]));
      out += `<div class="scroll"><table><thead><tr>${head.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    const buf = [];
    while (i < L.length && L[i].trim() && !(buf.length && blockStart(L[i], L[i + 1]))) buf.push(L[i++]);
    out += `<p>${buf.map(inl).join('<br>')}</p>`;
  }
  return out;
}

/* ---------- local storage (IndexedDB) ---------- */
const idb = (() => {
  let p = null;
  const open = () => p || (p = new Promise((res, rej) => { const r = indexedDB.open('nebuleuse', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  return {
    get: k => open().then(db => new Promise((res, rej) => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); })),
    set: (k, v) => open().then(db => new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }))
  };
})();
let persistT = 0;
const persist = () => { clearTimeout(persistT); persistT = setTimeout(() => { idb.set('notes', [...notes.values()]).catch(() => {}); }, 400); };

/* ---------- dates : naissance et dernière modification de chaque note, lues dans l'historique GitHub ---------- */
let dates = new Map();                 // path -> {sha, born, mod, by}
const saveDates = () => idb.set('dates', [...dates]).catch(() => {});
const modOf = n => (!n.dirty && dates.get(n.path)?.mod) || n.mtime || 0;
const dayStart = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : 0; };
function bornOf(n) { const {props} = splitFront(n.content); return dayStart(props && typeof props.date === 'string' ? props.date : '') || dayStart(titleOf(n.path)) || dates.get(n.path)?.born || n.mtime || Date.now(); }
let datesBusy = false;
async function loadDates() {
  if (datesBusy || !connected()) return;
  const todo = live().filter(n => n.sha && !n.dirty && dates.get(n.path)?.sha !== n.sha); if (!todo.length) return;
  datesBusy = true; let k = 0;
  try {
    await Promise.all(Array.from({length: Math.min(4, todo.length)}, async () => {
      while (k < todo.length) { const n = todo[k++], sha = n.sha;
        const c = await gh('GET', '/commits?per_page=100&sha=' + encodeURIComponent(cfg.branch) + '&path=' + encodeURIComponent(rootPrefix() + n.path));
        if (!c.length) continue;
        const born = Date.parse(c[c.length - 1].commit.author.date);
        dates.set(n.path, {sha, born: Math.min(born, dates.get(n.path)?.born || born), mod: Date.parse(c[0].commit.author.date), by: /^mind : /.test(c[0].commit.message) ? 'app' : 'claude'}); }
    }));
  } catch (e) { /* hors ligne ou quota : on réessaiera à la prochaine synchro */ }
  datesBusy = false; saveDates(); graphDirty = true; refreshAll();
}

/* ---------- état partagé entre appareils : Pulse, révisions, corbeille (fichier .mind/etat.json du coffre) ---------- */
const ETAT = '.mind/etat.json', PULSE_KEYS = ['fav', 'kept', 'miss', 'steps', 'gains', 'in', 'angles', 'bn', 'seen'];
let etat = {sha: null, dirty: false, pushed: 0, data: {pulse: {}, rev: {}, bin: {}}};   // chaque entrée : {v: valeur ou null, t: date}
const lsGet = k => { try { return JSON.parse(localStorage.getItem('pulse-' + k)); } catch (e) { return null; } };
const saveEtat = () => idb.set('etat', etat).catch(() => {});
const etatGet = (sec, id) => etat.data[sec][id]?.v ?? null;
function etatSet(sec, id, v) { etat.data[sec][id] = {v, t: Date.now()}; etat.dirty = true; saveEtat(); }
function adoptPulse() { // données Pulse déjà sur l'appareil avant cette version : t = 0
  for (const k of PULSE_KEYS) { const v = lsGet(k); if (v !== null && !etat.data.pulse[k]) { etat.data.pulse[k] = {v, t: 0}; etat.dirty = true; } }
}
function mergeEtat(remote) {
  let pulse = false;
  for (const sec of Object.keys(etat.data)) { const L = etat.data[sec], R = remote[sec] || {};
    for (const id of Object.keys(R)) { const a = L[id], b = R[id]; if (!b || typeof b.t !== 'number') continue;
      if (a && JSON.stringify(a.v) === JSON.stringify(b.v)) { a.t = Math.max(a.t, b.t); continue; }
      if (a && (!a.t || !b.t) && sec === 'pulse') { // première rencontre de deux appareils : on garde les deux
        const v = Array.isArray(a.v) && Array.isArray(b.v) ? [...new Map([...b.v, ...a.v].map(x => [JSON.stringify(x), x])).values()] : typeof a.v === 'number' ? Math.max(a.v, b.v) : {...a.v, ...b.v};
        L[id] = {v, t: Date.now()}; }
      else if (!a || b.t > a.t) L[id] = b; else continue;
      if (sec === 'pulse' && PULSE_KEYS.includes(id)) { try { localStorage.setItem('pulse-' + id, JSON.stringify(L[id].v)); } catch (e) {} pulse = true; } }
    for (const id of Object.keys(L)) if (!R[id] || R[id].t < L[id].t) etat.dirty = true; }
  if (pulse && window.MindPulse) MindPulse.refresh();
}
async function syncEtat(tree, force) {
  const file = rootPrefix() + ETAT, f = tree.find(t => t.path === file), sha = f ? f.sha : null;
  if (sha !== etat.sha) {
    etat.dirty = false;
    if (sha) { const raw = b64dec((await gh('GET', '/git/blobs/' + sha)).content); let remote = {}; try { remote = JSON.parse(raw) || {}; } catch (e) { /* fichier abîmé : il sera réécrit */ } mergeEtat(remote); }
    else etat.dirty = Object.values(etat.data).some(s => Object.keys(s).length);
    etat.sha = sha; saveEtat();
  }
  if (!etat.dirty || !(force || document.hidden || Date.now() - etat.pushed > 180000)) return;
  etat.dirty = false;
  try {
    const r = await gh('PUT', '/contents/' + encPath(file), {message: 'mind : sauvegarde Pulse, révisions et corbeille', content: b64enc(JSON.stringify(etat.data)), branch: cfg.branch, ...(etat.sha ? {sha: etat.sha} : {})});
    etat.sha = r.content.sha; etat.pushed = Date.now();
  } catch (e) { etat.dirty = true; if (e.status !== 409 && e.status !== 422) throw e; } // modifié ailleurs entre-temps : fusion à la prochaine synchro
  finally { saveEtat(); }
}
window.MindEtat = {touch: k => { if (PULSE_KEYS.includes(k)) etatSet('pulse', k, lsGet(k)); }};

/* ---------- GitHub sync ---------- */
const connected = () => !!(cfg.owner && cfg.repo && cfg.token);
const b64enc = s => { const b = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); };
const b64dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const encPath = p => p.split('/').map(encodeURIComponent).join('/');
const rootPrefix = () => cfg.root ? cfg.root.replace(/^\/+|\/+$/g, '') + '/' : '';
async function gh(method, url, body) {
  const r = await fetch('https://api.github.com/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) + url, {
    method, cache: 'no-store',
    headers: {Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? {'Content-Type': 'application/json'} : {})},
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null; try { data = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((data && data.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
  return data;
}
let syncing = false, syncAgain = false, pushT = 0, lastSync = 0;
function setSync(s, label) { const b = $('#syncBtn'); b.dataset.s = s; b.title = label || 'Synchroniser'; }
async function sync(manual, force) {
  if (!connected()) { setSync('local', 'Mode local : relie GitHub dans les réglages'); if (manual) openSettings(); return; }
  if (syncing) { syncAgain = true; return; }
  syncing = true; setSync('busy', 'Synchronisation…');
  try {
    // 1. push local changes
    for (const n of [...notes.values()].filter(n => n.dirty && !(isEmpty(n) && !n.sha))) {
      const rp = rootPrefix() + n.path;
      try {
        if (n.deleted) {
          if (n.sha) await gh('DELETE', '/contents/' + encPath(rp), {message: (n.moved ? 'mind : déplace ' : 'mind : supprime ') + n.path, sha: n.sha, branch: cfg.branch});
          notes.delete(n.path);
        } else {
          const sent = n.content;
          const r = await gh('PUT', '/contents/' + encPath(rp), {message: 'mind : ' + (n.sha ? 'modifie ' : 'crée ') + n.path, content: b64enc(sent), branch: cfg.branch, ...(n.sha ? {sha: n.sha} : {})});
          n.sha = r.content.sha; if (n.content === sent) n.dirty = false;
          dates.set(n.path, {sha: n.sha, born: dates.get(n.path)?.born || Date.now(), mod: Date.now(), by: 'app'}); saveDates();
          // the note was renamed, moved or deleted while this upload was in flight: clean up the file just written
          const cur = notes.get(n.path);
          if (!cur) notes.set(n.path, {path: n.path, content: sent, sha: r.content.sha, dirty: true, deleted: true, mtime: Date.now()});
          else if (cur !== n && !cur.sha) cur.sha = r.content.sha;
        }
      } catch (e) {
        if (e.status === 409 || e.status === 422 || (e.status === 404 && n.deleted)) {
          if (n.deleted) { notes.delete(n.path); continue; }
          // conflict: keep our version as a copy, take theirs on next pull
          const copy = joinPath(folderOf(n.path), uniqueTitle(titleOf(n.path) + ' (conflit)', folderOf(n.path)));
          notes.set(copy, {path: copy, content: n.content, sha: null, dirty: true, mtime: Date.now()});
          n.dirty = false; n.sha = 'stale'; toast('Conflit : ta version est gardée dans « ' + titleOf(copy) + ' »');
        } else throw e;
      }
    }
    // 2. pull remote
    let tree = [];
    try { tree = (await gh('GET', '/git/trees/' + encodeURIComponent(cfg.branch) + '?recursive=1')).tree || []; }
    catch (e) { if (!(e.status === 409 || e.status === 404)) throw e; }
    const pre = rootPrefix(); const remote = new Map();
    for (const t of tree) {
      if (t.type !== 'blob' || !/\.md$/i.test(t.path) || !t.path.startsWith(pre)) continue;
      const rel = t.path.slice(pre.length);
      if (rel.split('/').some(seg => seg.startsWith('.'))) continue;
      remote.set(rel, t.sha);
    }
    const toFetch = [];
    for (const [p, sha] of remote) { const n = notes.get(p); if (!n) toFetch.push([p, sha]); else if (n.sha !== sha && !n.dirty) toFetch.push([p, sha]); }
    let k = 0;
    await Promise.all(Array.from({length: Math.min(6, toFetch.length)}, async () => {
      while (k < toFetch.length) { const [p, sha] = toFetch[k++];
        const b = await gh('GET', '/git/blobs/' + sha);
        const content = b64dec(b.content); const n = notes.get(p);
        if (n && n.dirty) continue;
        notes.set(p, {path: p, content, sha, dirty: false, mtime: Date.now()}); }
    }));
    for (const n of [...notes.values()]) if (!n.dirty && n.sha && !remote.has(n.path)) notes.delete(n.path);
    sweepEmpty();
    await syncEtat(tree, manual || force);
    lastSync = Date.now();
    setSync('ok', 'Synchronisé avec GitHub');
    invalidate(); persist(); refreshAll(); loadDates();
  } catch (e) {
    setSync('err', 'Échec de la synchronisation : ' + e.message);
    if (manual || e.status === 401) toast(e.status === 401 ? 'Jeton GitHub refusé : vérifie-le dans les réglages' : 'Synchronisation impossible : ' + e.message);
  } finally {
    syncing = false;
    if (syncAgain) { syncAgain = false; setTimeout(() => sync(), 300); }
  }
}
const schedulePush = () => { clearTimeout(pushT); pushT = setTimeout(() => sync(), 2500); };
setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - lastSync > 55000) sync(); }, 15000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); else if (etat.dirty || [...notes.values()].some(n => n.dirty)) sync(); });

/* ---------- note operations ---------- */
function uniqueTitle(base, folder, except) {
  let t = base, i = 1;
  while (true) { const p = joinPath(folder, t); const n = notes.get(p); if (!n || n.deleted || p === except) return t; t = base + ' ' + i++; }
}
function writeNote(path, content) {
  const n = notes.get(path); if (!n) return;
  n.content = content; n.dirty = true; n.local = false; n.mtime = Date.now();
  invalidate(); persist(); schedulePush();
}
function createNote({title = 'Sans titre', folder = '', content = ''} = {}, open = true) {
  title = uniqueTitle(cleanName(title) || 'Sans titre', folder);
  const path = joinPath(folder, title);
  const old = notes.get(path);
  notes.set(path, {path, content, sha: old ? old.sha : null, dirty: true, mtime: Date.now()});
  invalidate(); persist(); schedulePush(); refreshAll();
  if (open) { ui.mode[path] = 'edit'; openNote(path, {focusTitle: !content}); }
  return path;
}
// une note jamais remplie : « Sans titre » vide, ou note du jour restée telle quelle
const isEmpty = n => !n.deleted && ((/^Sans titre( \d+)?$/.test(titleOf(n.path)) && !n.content.trim()) || (!n.sha && !!dayStart(titleOf(n.path)) && n.content === dayText(titleOf(n.path))));
function sweepEmpty() { // ménage : ces notes disparaissent dès qu'on les quitte
  const l = live().filter(n => n.path !== current && !n.local && isEmpty(n)); if (!l.length) return;
  for (const n of l) if (n.sha) { n.deleted = true; n.dirty = true; } else notes.delete(n.path);
  invalidate(); persist(); if (l.some(n => n.sha)) schedulePush();
}
const binList = () => Object.entries(etat.data.bin).filter(([, e]) => e.v).map(([id, e]) => ({id, ...e.v, t: e.t})).sort((a, b) => b.t - a.t);
function toBin(n) { // GitHub garde l'ancien contenu : on retient son empreinte, ou le texte s'il n'a pas encore été envoyé
  if (!n.content.trim()) return;
  etatSet('bin', Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n.sha && !n.dirty ? {p: n.path, sha: n.sha} : {p: n.path, c: n.content});
  for (const e of binList().slice(100)) etatSet('bin', e.id, null);
}
async function restoreNote(id) {
  const e = etatGet('bin', id); if (!e) return null;
  const content = e.c ?? b64dec((await gh('GET', '/git/blobs/' + e.sha)).content);
  const path = createNote({title: titleOf(e.p), folder: folderOf(e.p), content}, false);
  etatSet('bin', id, null); return path;
}
function deleteNote(path) {
  const n = notes.get(path); if (!n) return;
  toBin(n);
  if (n.sha) { n.deleted = true; n.dirty = true; } else notes.delete(path);
  if (current === path) closeNote();
  invalidate(); persist(); schedulePush(); refreshAll();
}
function moveNote(path, folder, title) {
  const n = notes.get(path); if (!n) return path;
  title = title ?? titleOf(path);
  const np = joinPath(folder, uniqueTitle(title, folder, path));
  if (np === path) return path;
  const oldTitle = titleOf(path), newTitle = titleOf(np);
  notes.set(np, {path: np, content: n.content, sha: notes.get(np)?.sha || null, dirty: true, mtime: Date.now()});
  if (dates.has(path)) dates.set(np, {...dates.get(path), sha: null});
  if (n.sha) { n.deleted = true; n.dirty = true; n.moved = true; } else notes.delete(path);
  if (oldTitle !== newTitle) {
    const re = new RegExp('\\[\\[' + oldTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[\\]|#])', 'gi');
    for (const o of live()) if (o.path !== np && re.test(o.content)) { re.lastIndex = 0; o.content = o.content.replace(re, '[[' + newTitle); o.dirty = true; o.mtime = Date.now(); }
  }
  if (ui.mode[path]) ui.mode[np] = ui.mode[path];
  if (current === path) current = np;
  invalidate(); persist(); schedulePush(); refreshAll();
  return np;
}
function openByTitle(t) { const n = byTitle(t); if (n) openNote(n.path); else createNote({title: t}); }
function dayText(t) {
  const long = new Date(dayStart(t)).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
  return `---\ntags: [journal]\n---\n# ${long}\n\n## À faire\n- [ ] \n\n## Notes\n\n`;
}
function dailyNote() {
  const t = today(), ex = byTitle(t);
  if (ex) openNote(ex.path); else createNote({title: t, folder: 'Journal', content: dayText(t)});
}

/* ---------- universe (3D) ---------- */
const cv = $('#space'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, F = 600;
const PAL = ['#a48cff', '#8fd3ff', '#f0a6d8', '#ffd59a', '#9fe8c4', '#ffb08f', '#a9c1ff', '#e8f0a8', '#c9b3ff', '#9ff0e4'];
let colorMap = new Map();
const colorFor = f => { if (!f) return '#b9a8ff'; if (colorMap.has(f)) return colorMap.get(f); let h = 0; for (const c of f) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const sprites = new Map();
function sprite(color) {
  if (sprites.has(color)) return sprites.get(color);
  const s = 64, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.12, '#ffffff'); gr.addColorStop(0.22, color); gr.addColorStop(0.45, color + '55'); gr.addColorStop(1, color + '00');
  g.fillStyle = gr; g.fillRect(0, 0, s, s); sprites.set(color, c); return c;
}
const neb = (() => { const out = []; let seed = 777; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const blob = (col, a0, a1) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col + a0); gr.addColorStop(.5, col + a1); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; };
  // voie lactée : bande de poussière pâle sur un grand cercle incliné
  const cols = ['#9fb0d8', '#c8b9a6', '#8d9cc4', '#b7aac9'];
  for (let i = 0; i < 46; i++) { const [x, y, z] = band(rnd() * Math.PI * 2, (rnd() - 0.5) * 0.22);
    out.push({x, y, z, size: 0.35 + rnd() * 0.5, img: blob(cols[i % cols.length], '1a', '07')}); }
  // une nébuleuse violette discrète, au loin
  out.push({x: 0.55, y: -0.35, z: 0.76, size: 1.3, img: blob('#6a3fc9', '20', '09')});
  out.push({x: -0.7, y: 0.25, z: -0.66, size: 1.0, img: blob('#3b4fa8', '16', '06')});
  return out; })();
function band(a, w) { const t = 0.5; let x = Math.cos(a), y0 = w, z0 = Math.sin(a); const n = Math.hypot(x, y0, z0); x /= n; y0 /= n; z0 /= n;
  return [x, y0 * Math.cos(t) - z0 * Math.sin(t), y0 * Math.sin(t) + z0 * Math.cos(t)]; }
const starCol = () => { const t = Math.random(); return t < .08 ? '#ffc9a0' : t < .2 ? '#ffe7c8' : t < .38 ? '#d6e0ff' : t < .45 ? '#aec2ff' : '#ffffff'; };
const stars = [];
for (let i = 0; i < 4200; i++) { let x, y, z; const inBand = i < 1800;
  if (inBand) [x, y, z] = band(Math.random() * Math.PI * 2, (Math.random() + Math.random() + Math.random() - 1.5) * 0.12);
  else { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u); x = r * Math.cos(a); y = u; z = r * Math.sin(a); }
  const b = Math.pow(Math.random(), 3.2); stars.push({x, y, z, b: inBand ? b * 0.65 : b, s: b > 0.85 ? 2 : b > 0.55 ? 1.4 : 1, ph: Math.random() * 6.28, c: starCol()}); }

/* brain shape: unit space, x = left/right, y = down, z = front */
const brainMode = () => ui.shape !== 'free';
function inBrain(x, y, z) {
  const hx = Math.abs(x);
  if (((hx - 0.47) / 0.56) ** 2 + ((y + 0.1) / 0.6) ** 2 + (z / 1.05) ** 2 <= 1) return true;                         // two hemispheres
  if (((hx - 0.6) / 0.38) ** 2 + ((y - 0.28) / 0.3) ** 2 + ((z - 0.12) / 0.62) ** 2 <= 1) return true;                // temporal lobes
  if ((hx / 0.6) ** 2 + ((y - 0.46) / 0.24) ** 2 + ((z + 0.7) / 0.32) ** 2 <= 1) return true;                          // cerebellum
  return hx * hx + (z + 0.36) ** 2 <= 0.0196 && y >= 0.3 && y <= 1.05;                                                   // brainstem
}
const brainDust = (() => {
  const out = []; let seed = 12345; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const d = 0.045, offs = [[d,0,0],[-d,0,0],[0,d,0],[0,-d,0],[0,0,d],[0,0,-d]];
  let guard = 0;
  while (out.length < 9000 && guard++ < 900000) {
    const x = rnd() * 2.2 - 1.1, y = rnd() * 2.2 - 0.95, z = rnd() * 2.3 - 1.15;
    if (!inBrain(x, y, z)) continue;
    const surface = offs.some(([a, b, c]) => !inBrain(x + a, y + b, z + c));
    if (!surface) continue;
    // folds (gyri): brighter along wavy ridges
    const g = Math.sin(11 * x + 3.2 * Math.sin(6 * z)) * Math.sin(10 * z + 2.6 * Math.sin(7 * y)) + 0.6 * Math.sin(14 * y + 4 * Math.sin(5 * x));
    const ridge = Math.max(0, 1 - Math.abs(g) * 1.6);
    const fiss = Math.abs(x) < 0.07 && y < 0.3 ? 0.25 : 1;
    const cereb = (Math.abs(x) / 0.6) ** 2 + ((y - 0.46) / 0.24) ** 2 + ((z + 0.7) / 0.32) ** 2 <= 1.15;
    out.push({x, y, z, b: (0.12 + 0.88 * ridge ** 1.5) * fiss, pink: cereb || y > 0.55 || rnd() < 0.18});
  }
  return out;
})();
const brainGlow = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(110,80,200,.16)'); gr.addColorStop(.55, 'rgba(70,60,150,.06)'); gr.addColorStop(1, 'rgba(40,30,110,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })();
const ANCH = [[0.5,-0.2,0.6],[-0.5,-0.2,0.6],[0.5,-0.45,-0.15],[-0.5,-0.45,-0.15],[0.82,0.18,0.2],[-0.82,0.18,0.2],[0.45,0,-0.78],[-0.45,0,-0.78],[0,0.5,-0.7],[0.3,-0.1,0.1],[-0.3,-0.1,0.1]];
const brainR = () => clamp(120 + 24 * Math.sqrt(G.nodes.length || 1), 150, 1400);
function anchorOf(nd) { if (nd.ghost || !nd.top) return [0, -0.05, 0.05]; const keys = [...colorMap.keys()]; const i = keys.indexOf(nd.top); return ANCH[(i < 0 ? 9 : i) % ANCH.length]; }
const cam = {yaw: 1.2, pitch: -0.12, dist: 700, tx: 0, ty: 0, tz: 0, goal: null};
let timeAt = null, timeGlow = 0;         // ligne du temps : on ne montre que les notes nées avant timeAt
const isHidden = nd => (ui.hidden.includes(nd.top || '/') && !nd.ghost) || (timeAt !== null && nd.born > timeAt);
let lastCount = 0, G = {nodes: [], edges: [], byKey: new Map()}, graphDirty = true, alpha = 1, hover = null, selected = null, filterQ = [];
const posMem = new Map();
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
function buildGraph() {
  graphDirty = false;
  const nodes = new Map(); const edges = new Map();
  const cnt = new Map(); for (const n of live()) { const t = folderOf(n.path).split('/')[0]; if (t) cnt.set(t, (cnt.get(t) || 0) + 1); }
  colorMap = new Map([...cnt].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([t], i) => [t, PAL[i % PAL.length]]));
  for (const n of live()) { const f = folderOf(n.path); const top = f.split('/')[0];
    const tg = tagsOf(n.content); const kind = n.path === 'Projets.md' || (tg.includes('projet') && tg.includes('claude')) ? 2 : tg.includes('projet') ? 1 : 0;
    nodes.set(n.path, {key: n.path, title: titleOf(n.path), folder: f, top, ghost: false, born: bornOf(n), deg: 0, kind, color: n.path === 'Projets.md' ? '#ffd76a' : colorFor(top)}); }
  for (const n of live()) for (const t of linksOf(n.content)) {
    const tg = byTitle(t); let k;
    if (tg) k = tg.path; else { k = '?' + t.toLowerCase(); if (!nodes.has(k)) nodes.set(k, {key: k, title: t, folder: '', top: '', ghost: true, born: Infinity, deg: 0, color: '#6c6c80'}); }
    if (k === n.path) continue;
    const ek = n.path < k ? n.path + '\u0001' + k : k + '\u0001' + n.path;
    if (!edges.has(ek)) edges.set(ek, [nodes.get(n.path), nodes.get(k)]);
  }
  // branches : chaque note se rattache à la note-projet de son dossier (Cours/Cours.md), et chaque note-projet à Projets.md
  const addEdge = (a, b) => { if (a === b || !nodes.has(a) || !nodes.has(b)) return false; const ek = a < b ? a + '\u0001' + b : b + '\u0001' + a; if (!edges.has(ek)) edges.set(ek, [nodes.get(a), nodes.get(b)]); return true; };
  const hubOf = f => f ? f + '/' + f.split('/').pop() + '.md' : 'Projets.md';
  for (const n of live()) {
    let f = folderOf(n.path); const isHub = f && n.path === hubOf(f);
    if (!f) continue;
    if (isHub) f = folderOf(f);
    while (true) { const h = hubOf(f); if (notes.get(h) && !notes.get(h).deleted && (f || isHub) && addEdge(n.path, h)) break; if (!f) break; f = folderOf(f); }
  }
  for (const [a, b] of edges.values()) { a.deg++; b.deg++; if (a.ghost) a.born = Math.min(a.born, b.born); if (b.ghost) b.born = Math.min(b.born, a.born); }
  for (const nd of nodes.values()) {
    let p = posMem.get(nd.key);
    if (!p) { const h1 = hash(nd.key), h2 = hash(nd.key + '*'), h3 = hash('#' + nd.key); const u = h1 * 2 - 1, a = h2 * Math.PI * 2, r = 60 + h3 * 160, q = Math.sqrt(1 - u * u);
      p = {x: q * Math.cos(a) * r, y: u * r, z: q * Math.sin(a) * r, vx: 0, vy: 0, vz: 0}; posMem.set(nd.key, p); }
    nd.p = p; nd.r = 2.4 + Math.min(9, Math.sqrt(nd.deg) * 1.5); if (nd.kind === 2) nd.r = Math.max(nd.r, 12); else if (nd.kind === 1) nd.r = Math.max(nd.r, 6.5);
  }
  G = {nodes: [...nodes.values()], edges: [...edges.values()], byKey: nodes};
  const grew = G.nodes.length > lastCount * 1.5 + 3; lastCount = G.nodes.length;
  alpha = Math.max(alpha, 0.6);
  if (grew && !current) setTimeout(() => { if (!drag) recenter(); }, 1400);
  $('#stats').textContent = `${live().length} note${live().length > 1 ? 's' : ''} · ${G.edges.length} lien${G.edges.length > 1 ? 's' : ''}`;
  renderLegend(); renderEmptyUniverse();
}
function simStep() {
  const N = G.nodes, n = N.length, a = alpha; if (!n) return;
  for (let i = 0; i < n; i++) { const p = N[i].p;
    for (let j = i + 1; j < n; j++) { const q = N[j].p;
      let dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 250000) continue; if (d2 < 1) { dx = Math.random() - .5; dy = Math.random() - .5; dz = Math.random() - .5; d2 = 1; }
      const f = 1700 * a / (d2 * Math.sqrt(d2));
      p.vx += dx * f; p.vy += dy * f; p.vz += dz * f; q.vx -= dx * f; q.vy -= dy * f; q.vz -= dz * f; } }
  for (const [A, B] of G.edges) { const p = A.p, q = B.p; const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z; const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    const f = (d - 62) / d * 0.05 * a; p.vx += dx * f; p.vy += dy * f; p.vz += dz * f; q.vx -= dx * f; q.vy -= dy * f; q.vz -= dz * f; }
  const BR = brainR(), brain = brainMode();
  for (const nd of N) { const p = nd.p;
    if (brain) { const [ax, ay, az] = anchorOf(nd); const k = 0.03 * a;
      p.vx += (ax * BR * 0.9 - p.x) * k; p.vy += (ay * BR * 0.9 - p.y) * k; p.vz += (az * BR * 0.9 - p.z) * k;
      if (!inBrain(p.x / BR, p.y / BR, p.z / BR)) { p.vx += (ax * BR * 0.7 - p.x) * 0.06; p.vy += (ay * BR * 0.7 - p.y) * 0.06; p.vz += (az * BR * 0.7 - p.z) * 0.06; } }
    else { p.vx -= p.x * 0.0028 * a; p.vy -= p.y * 0.0028 * a; p.vz -= p.z * 0.0028 * a; }
    p.vx *= .72; p.vy *= .72; p.vz *= .72; p.x += clamp(p.vx, -20, 20); p.y += clamp(p.vy, -20, 20); p.z += clamp(p.vz, -20, 20); }
  alpha = brainMode() ? Math.max(alpha * 0.992, 0.03) : alpha * 0.992;
}
function cloudRadius() { let r = 60; for (const nd of G.nodes) { const p = nd.p; r = Math.max(r, Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z)); } return r; }
const homeDist = () => brainMode() ? brainR() * 3.1 : clamp(cloudRadius() * 2.4 + 80, 200, 4000);
function recenter() { cam.goal = {tx: 0, ty: brainMode() ? brainR() * 0.12 : 0, tz: 0, dist: homeDist()}; }
function focusNode(key) { const nd = G.byKey.get(key); if (!nd) return; cam.goal = {tx: nd.p.x, ty: nd.p.y, tz: nd.p.z, dist: clamp(cam.dist * .6, 140, 380)}; }
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  F = Math.min(W, H) * 0.95;
}
addEventListener('resize', resize); resize();

let frameProj = [], lastT = performance.now(), idleSince = 0, hintT = 0;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(50, t - lastT); lastT = t;
  if (document.hidden) return;
  const noteFull = !$('#note').hidden && W <= 900;
  if (noteFull) return;
  if (graphDirty) buildGraph();
  if (alpha > 0.004) { simStep(); if (G.nodes.length < 400) simStep(); }
  if (cam.goal) { const g = cam.goal, k = 0.08; cam.tx += (g.tx - cam.tx) * k; cam.ty += (g.ty - cam.ty) * k; cam.tz += (g.tz - cam.tz) * k; cam.dist += (g.dist - cam.dist) * k;
    if (Math.abs(g.dist - cam.dist) < .5 && Math.abs(g.tx - cam.tx) < .5) cam.goal = null; }
  if (ui.spin && !drag && !reduce && t - idleSince > 2500) cam.yaw += dt * 0.00006;
  draw(t);
}
function draw(t) {
  ctx.clearRect(0, 0, W, H);
  const nEl = $('#note'); const CX = (!nEl.hidden && W > 900) ? (48 + (W - nEl.offsetWidth)) / 2 : W / 2;
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const rot = (x, y, z) => { const x1 = x * cy - z * sy, z1 = x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
  // stars & nebula: at infinity, rotate only
  ctx.globalCompositeOperation = 'lighter';
  for (const nb of neb) { const [x, y, z] = rot(nb.x, nb.y, nb.z); if (z <= 0.15) continue; const sx = W / 2 + x / z * F, sy2 = H / 2 + y / z * F, s = nb.size * F * 1.4 / z;
    ctx.globalAlpha = Math.min(1, z * 1.2); ctx.drawImage(nb.img, sx - s / 2, sy2 - s / 2, s, s); }
  for (const st of stars) { const [x, y, z] = rot(st.x, st.y, st.z); if (z <= 0.05) continue; const sx = W / 2 + x / z * F, sy2 = H / 2 + y / z * F;
    if (sx < -2 || sy2 < -2 || sx > W + 2 || sy2 > H + 2) continue;
    ctx.globalAlpha = (0.12 + 0.88 * st.b) * (reduce ? 1 : 0.9 + 0.1 * Math.sin(t * 0.0012 + st.ph)); ctx.fillStyle = st.c; ctx.fillRect(sx, sy2, st.s, st.s); }
  // brain: glowing folded surface made of dust
  if (brainMode()) {
    const BR = brainR();
    const [gx, gy, gz] = rot(-cam.tx, BR * 0.1 - cam.ty, -cam.tz); const gzz = gz + cam.dist;
    if (gzz > 10) { const gs = BR * 2.8 * F / gzz; ctx.globalAlpha = 1; ctx.drawImage(brainGlow, CX + gx * F / gzz - gs / 2, H / 2 + gy * F / gzz - gs / 2, gs, gs); }
    for (const pink of [false, true]) {
      ctx.fillStyle = pink ? '#9c86e8' : '#cfd3e6';
      for (const q of brainDust) { if (q.pink !== pink) continue;
        const [x, y, z] = rot(q.x * BR - cam.tx, q.y * BR - cam.ty, q.z * BR - cam.tz); const zz = z + cam.dist; if (zz < 8) continue;
        const sc = F / zz, sx = CX + x * sc, sy2 = H / 2 + y * sc; if (sx < -4 || sy2 < -4 || sx > W + 4 || sy2 > H + 4) continue;
        const depth = clamp(1.5 - zz / (cam.dist * 1.6), 0.2, 1);
        ctx.globalAlpha = q.b * depth * 0.6; const sz = Math.max(1.1, sc * 2); ctx.fillRect(sx, sy2, sz, sz); }
    }
  }
  // nodes
  const proj = [];
  for (const nd of G.nodes) { const p = nd.p; const [x, y, z] = rot(p.x - cam.tx, p.y - cam.ty, p.z - cam.tz); const zz = z + cam.dist; if (zz < 8) continue;
    const s = F / zz; proj.push({nd, x: CX + x * s, y: H / 2 + y * s, s, z: zz}); }
  proj.sort((a, b) => b.z - a.z);
  const pmap = new Map(proj.map(o => [o.nd, o]));
  const focus = hover || selected; const nb = new Set();
  if (focus) { nb.add(focus); for (const [a, b] of G.edges) { if (a === focus) nb.add(b); if (b === focus) nb.add(a); } }
  const fq = filterQ.length; const match = nd => !fq || hasAll(nd.title, filterQ);
  const hidden = isHidden;
  // links
  ctx.lineWidth = 1;
  for (const [a, b] of G.edges) { const A = pmap.get(a), B = pmap.get(b); if (!A || !B || hidden(a) || hidden(b)) continue;
    const on = focus && (a === focus || b === focus);
    const depth = clamp(1.4 - (A.z + B.z) / 2 / (cam.dist * 2.2), 0.15, 1);
    ctx.globalAlpha = on ? 0.9 : (focus || fq ? 0.06 : 0.22 * depth);
    ctx.strokeStyle = on ? '#cfc6ff' : '#7f88a8';
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); }
  // glows
  for (const o of proj) { const nd = o.nd; if (hidden(nd)) continue;
    const dim = (focus && !nb.has(nd)) || (fq && !match(nd));
    const size = Math.max(3, nd.r * o.s * 6) * (nd === focus ? 1.5 : 1) * (timeAt !== null && timeAt - nd.born < timeGlow ? 1.9 : 1);
    ctx.globalAlpha = (dim ? 0.18 : 1) * clamp(1.6 - o.z / (cam.dist * 2.4), 0.35, 1) * (nd.ghost ? 0.5 : 1);
    ctx.drawImage(sprite(nd === current_nd() ? '#ffffff' : nd.color), o.x - size / 2, o.y - size / 2, size, size);
    if (nd.kind === 2) { ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 1.6; ctx.strokeStyle = nd.color; ctx.beginPath(); ctx.arc(o.x, o.y, Math.max(9, size * 0.32), 0, Math.PI * 2); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; } }
  ctx.globalCompositeOperation = 'source-over';
  // labels
  ctx.font = '500 12.5px -apple-system,BlinkMacSystemFont,"Inter",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  let shown = 0; const boxes = [];
  const order = proj.slice().sort((a, b) => (b.nd.kind === 2) - (a.nd.kind === 2) || (nb.has(b.nd) || (fq && match(b.nd))) - (nb.has(a.nd) || (fq && match(a.nd))) || (b.nd === focus) - (a.nd === focus) || b.s * (b.nd.r + 2) - a.s * (a.nd.r + 2));
  for (const o of order) { if (shown >= 70) break; const nd = o.nd; if (hidden(nd)) continue;
    const important = nb.has(nd) || (fq && match(nd)) || (nd.kind === 2 && !focus && !fq), near = o.s > 0.9;
    if (!near && !important) continue; if (focus && !nb.has(nd) && !(fq && match(nd))) continue;
    ctx.font = nd.kind === 2 ? '700 15px -apple-system,BlinkMacSystemFont,"Inter",sans-serif' : nd.kind === 1 ? '600 13px -apple-system,BlinkMacSystemFont,"Inter",sans-serif' : '500 12.5px -apple-system,BlinkMacSystemFont,"Inter",sans-serif';
    const y = o.y + Math.max(8, nd.r * o.s * 1.6) + 12; const label = nd.title.length > 34 ? nd.title.slice(0, 32) + '…' : nd.title;
    const w = ctx.measureText(label).width, bx = {l: o.x - w / 2 - 3, r: o.x + w / 2 + 3, t: y - 12, b: y + 4};
    if (nd !== focus && boxes.some(q => bx.l < q.r && bx.r > q.l && bx.t < q.b && bx.b > q.t)) continue;
    boxes.push(bx);
    ctx.globalAlpha = important ? 1 : clamp((o.s - 0.9) * 2.5, 0, 0.85);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,6,15,.85)'; ctx.strokeText(label, o.x, y);
    ctx.fillStyle = nd === focus ? '#ffffff' : nd.ghost ? '#8d8da0' : nd.kind === 2 ? nd.color : '#e4defa'; ctx.fillText(label, o.x, y); shown++; }
  ctx.globalAlpha = 1;
  frameProj = proj;
}
const current_nd = () => current ? G.byKey.get(current) : null;
function hit(x, y) {
  let best = null, bd = 1e9;
  for (const o of frameProj) { if (isHidden(o.nd)) continue;
    const r = Math.max(14, o.nd.r * o.s * 2.2); const d = (o.x - x) ** 2 + (o.y - y) ** 2; if (d < r * r && d < bd + 40) { bd = d; best = o; } }
  return best;
}

/* pointer: rotate, pinch zoom, pan */
const ptrs = new Map(); let drag = null, pinch = null, hoverT = 0, touched = false;
cv.addEventListener('pointerdown', e => {
  touched = true; cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY}); idleSince = performance.now(); cam.goal = null;
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.dist, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2}; drag = null; return; }
  drag = {x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, pan: e.button === 2 || e.shiftKey, hit: hit(e.clientX, e.clientY), type: e.pointerType};
  cv.classList.add('drag'); fadeHint();
});
cv.addEventListener('pointermove', e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    cam.dist = clamp(pinch.dist * pinch.d / Math.max(d, 1), 60, 6000);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; panBy(mx - pinch.mx, my - pinch.my); pinch.mx = mx; pinch.my = my; idleSince = performance.now(); return; }
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
    if (drag.pan) panBy(dx, dy); else { cam.yaw += dx * 0.006; cam.pitch = clamp(cam.pitch + dy * 0.006, -1.45, 1.45); }
    idleSince = performance.now(); hidePreview(true); return; }
  if (e.pointerType === 'mouse') { const h = hit(e.clientX, e.clientY); const nd = h ? h.nd : null;
    if (nd !== hover) { hover = nd; cv.classList.toggle('pointing', !!nd); clearTimeout(hoverT);
      if (nd) hoverT = setTimeout(() => showPreview(nd, e.clientX, e.clientY), 180); else hidePreviewSoon(); } }
});
const endPtr = e => {
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
  if (drag && !drag.moved && ptrs.size === 0) {
    const h = hit(e.clientX, e.clientY);
    if (h) { if (drag.type === 'mouse') openNodeNote(h.nd); else { selected = h.nd; showPreview(h.nd, h.x, h.y, true); } }
    else { selected = null; hidePreview(true); }
  }
  if (ptrs.size === 0) { drag = null; cv.classList.remove('drag'); idleSince = performance.now(); }
};
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) { hover = null; hidePreviewSoon(); } });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); cam.goal = null; idleSince = performance.now();
  if (e.ctrlKey) cam.dist = clamp(cam.dist * Math.exp(e.deltaY * 0.01), 60, 6000);
  else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5) cam.yaw -= e.deltaX * 0.003;
  else cam.dist = clamp(cam.dist * Math.exp(e.deltaY * 0.0012), 60, 6000); }, {passive: false});
function panBy(dx, dy) { const k = cam.dist / F; const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  // screen right and down directions expressed in world space (inverse of the view rotation)
  const rx = cy, rz = -sy, ux = -sp * sy, uy = cp, uz = -sp * cy;
  cam.tx -= (rx * dx + ux * dy) * k; cam.ty -= uy * dy * k; cam.tz -= (rz * dx + uz * dy) * k; }
function fadeHint() { if (hintT) return; hintT = 1; $('#hint').style.opacity = 0; }

function renderLegend() {
  const tops = new Map(); for (const nd of G.nodes) if (!nd.ghost) tops.set(nd.top || '/', (tops.get(nd.top || '/') || 0) + 1);
  const arr = [...tops].sort((a, b) => b[1] - a[1]).slice(0, 10);
  $('#legend').innerHTML = arr.length > 1 ? arr.map(([t]) => `<button data-leg="${esc(t)}" class="${ui.hidden.includes(t) ? 'off' : ''}" style="color:${colorFor(t === '/' ? '' : t)}"><i style="background:currentColor"></i><span style="color:var(--muted)">${esc(t === '/' ? 'Racine' : t)}</span></button>`).join('') : '';
}
function renderEmptyUniverse() {
  let el = $('#emptyUni');
  if (live().length) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'emptyUni'; el.className = 'empty-uni'; $('#hud').appendChild(el); }
  el.innerHTML = `<h2>Ton univers est vide</h2><p>${connected() ? 'Chaque note devient une étoile. Les liens [[ ]] les relient.' : 'Relie ton coffre GitHub pour retrouver tes notes, ou crée ta première étoile.'}</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${connected() ? '' : '<button class="btn" data-cmd="settings">Relier GitHub</button>'}<button class="btn cta" data-cmd="new">Créer une note</button></div>`;
}

/* ---------- preview card ---------- */
let pvT = 0, pvKey = null;
function showPreview(nd, x, y, touch) {
  clearTimeout(pvT);
  const pv = $('#preview'); pvKey = nd.key;
  const n = nd.ghost ? null : notes.get(nd.key);
  const fr = n ? splitFront(n.content) : null;
  const body = n ? renderMd(fr.body.slice(0, 1400)) : '';
  const tags = n ? tagsOf(n.content).slice(0, 5) : [];
  pv.innerHTML = `<div class="pv-h"><span style="width:10px;height:10px;border-radius:50%;background:${nd.color};box-shadow:0 0 10px ${nd.color}"></span><b>${esc(nd.title)}</b></div>
    <div class="pv-f">${n ? esc(nd.folder || 'Racine') + ' · ' + nd.deg + ' lien' + (nd.deg > 1 ? 's' : '') + (tags.length ? ' · ' + tags.map(t => '#' + esc(t)).join(' ') : '') : 'Note pas encore créée'}</div>
    <div class="pv-b preview-md">${body || '<p class="faint">' + (n ? 'Note vide.' : 'Une autre note y fait référence.') + '</p>'}</div>
    <div class="pv-a"><button class="btn cta" data-pvopen>${n ? 'Ouvrir la note' : 'Créer la note'}</button><button class="btn" data-pvfocus>Centrer</button>${touch ? '<button class="btn" data-pvclose>Fermer</button>' : ''}</div>`;
  pv.hidden = false;
  const r = pv.getBoundingClientRect();
  let px = x + 18, py = y + 18;
  if (px + r.width > W - 12) px = x - r.width - 18;
  if (py + r.height > H - 12) py = H - r.height - 12;
  pv.style.left = Math.max(56, px) + 'px'; pv.style.top = Math.max(12, py) + 'px';
}
function hidePreview(force) { clearTimeout(pvT); if (force || !$('#preview').matches(':hover')) { $('#preview').hidden = true; pvKey = null; } }
function hidePreviewSoon() { clearTimeout(pvT); pvT = setTimeout(() => { if (!$('#preview').matches(':hover')) hidePreview(true); }, 350); }
$('#preview').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hidePreviewSoon(); });
$('#preview').addEventListener('click', e => {
  const nd = G.byKey.get(pvKey); if (!nd) return;
  if (e.target.closest('[data-pvopen]')) openNodeNote(nd);
  else if (e.target.closest('[data-pvfocus]')) focusNode(nd.key);
  else if (e.target.closest('[data-pvclose]')) { selected = null; hidePreview(true); }
});
function openNodeNote(nd) { hidePreview(true); selected = null; if (nd.ghost) createNote({title: nd.title}); else openNote(nd.key); }

/* ---------- note pane ---------- */
const ed = $('#ed'), pvEl = $('#pv'), tIn = $('#ntitle');
function openNote(path, {focusTitle} = {}) {
  const n = notes.get(path); if (!n || n.deleted) return;
  current = path; sweepEmpty(); if (window.MindPlus) MindPlus.close(); mode = ui.mode[path] || (splitFront(n.content).body.trim() ? 'read' : 'edit');
  $('#note').hidden = false; hidePreview(true); fadeHint();
  if (W <= 900) closeSide();
  renderNote(true); renderSide(); focusNode(path);
  $('#scroller').scrollTop = 0;
  if (focusTitle) { tIn.focus(); tIn.select(); } else if (mode === 'edit' && W > 900) { ed.focus(); ed.setSelectionRange(ed.value.length, ed.value.length); }
}
function closeNote() { current = null; $('#note').hidden = true; $('#sugg').hidden = true; sweepEmpty(); renderSide(); recenterSoft(); }
function recenterSoft() { if (G.nodes.length || brainMode()) recenter(); }
function renderNote(full) {
  const n = notes.get(current); if (!n) return;
  const f = folderOf(n.path);
  $('#crumbs').innerHTML = (f ? f.split('/').map(esc).join(' / ') + ' / ' : '') + '<b>' + esc(titleOf(n.path)) + '</b>';
  if (document.activeElement !== tIn) tIn.value = titleOf(n.path);
  $('#modeBtn').innerHTML = ic(mode === 'edit' ? 'book' : 'pencil'); $('#fxBtn').hidden = mode !== 'edit'; $('#modeBtn').title = mode === 'edit' ? 'Passer en lecture (Ctrl+E)' : 'Modifier (Ctrl+E)';
  const {props, body} = splitFront(n.content);
  if (mode === 'edit') {
    ed.hidden = false; pvEl.hidden = true; $('#props').innerHTML = '';
    if (full || (document.activeElement !== ed && ed.value !== n.content)) { ed.value = n.content; }
    grow();
  } else {
    ed.hidden = true; pvEl.hidden = false; $('#sugg').hidden = true;
    $('#props').innerHTML = renderProps(props);
    pvEl.innerHTML = renderMd(body) || '<p class="faint">Note vide. Touche le crayon pour écrire.</p>';
  }
  renderBacklinks(); renderStatus();
}
function renderProps(p) {
  if (!p || !Object.keys(p).length) return '';
  const icon = k => /tag/i.test(k) ? 'tag' : /source|lien|url|conv/i.test(k) ? 'msg' : /date|cré|modif|jour/i.test(k) ? 'clock' : 'list';
  return Object.entries(p).map(([k, v]) => {
    const vals = Array.isArray(v) ? v : [v];
    const html = /tag/i.test(k) ? vals.map(t => `<a href="#" class="pill" data-tag="${esc(String(t).replace(/^#/, '').toLowerCase())}">${esc(String(t).replace(/^#/, ''))}</a>`).join('')
      : vals.map(x => /^https?:\/\//.test(x) ? `<a href="${esc(x)}" target="_blank" rel="noopener">${esc(/claude\.ai/.test(x) ? 'Ouvrir la conversation dans Claude' : x)}</a>` : /^\[\[.*\]\]$/.test(x) ? inl(x) : esc(x)).join(', ');
    return `<div class="prop"><span>${ic(icon(k))}${esc(k)}</span><span>${html}</span></div>`;
  }).join('');
}
function renderBacklinks() {
  const n = notes.get(current); if (!n) return;
  const t = titleOf(n.path).toLowerCase(); const out = [];
  for (const o of live()) { if (o.path === n.path) continue;
    const lines = o.content.split('\n').filter(l => [...l.matchAll(linkRe)].some(m => parseLink(m[1]).target.toLowerCase() === t || parseLink(m[1]).target.toLowerCase() === n.path.replace(/\.md$/i, '').toLowerCase()));
    if (lines.length) out.push({o, lines}); }
  $('#backlinks').innerHTML = `<h4>${out.length} rétrolien${out.length > 1 ? 's' : ''}</h4>` + (out.length ? out.map(({o, lines}) => `<div class="bl" data-open="${esc(o.path)}"><b>${esc(titleOf(o.path))}</b>${lines.slice(0, 2).map(l => `<p>${inl(l.replace(/^\s*[-*>#]+\s*/, '').slice(0, 200))}</p>`).join('')}</div>`).join('') : '<p class="faint" style="font-size:13px;margin:0">Aucune note ne mène ici pour l’instant.</p>');
}
function renderStatus() {
  const n = notes.get(current); if (!n) return;
  const b = splitFront(n.content).body; const words = (b.match(/[\p{L}\p{N}'’-]+/gu) || []).length;
  $('#status').innerHTML = `<span>${linksOf(n.content).length} liens sortants</span><span>${words} mots</span><span>${b.length} caractères</span><span>${n.dirty ? 'Non synchronisée' : connected() ? 'Synchronisée' : 'Locale'}</span>`;
}
const grow = () => { ed.style.height = 'auto'; ed.style.height = ed.scrollHeight + 'px'; };
let sideT = 0;
ed.addEventListener('input', () => {
  writeNote(current, ed.value); grow(); suggest();
  clearTimeout(sideT); sideT = setTimeout(() => { renderSide(); renderStatus(); renderBacklinks(); }, 500);
});
let titleBefore = '';
tIn.addEventListener('focus', () => { titleBefore = tIn.value; });
tIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (mode === 'edit') ed.focus(); else tIn.blur(); } });
tIn.addEventListener('blur', () => {
  if (!current) return;
  const v = cleanName(tIn.value);
  if (!v || v === titleOf(current)) { tIn.value = titleOf(current); return; }
  const np = moveNote(current, folderOf(current), v); tIn.value = titleOf(np);
  if (titleOf(np) !== v) toast('Ce titre existe déjà : la note s’appelle « ' + titleOf(np) + ' »');
  renderNote();
});
pvEl.addEventListener('change', e => {
  const cb = e.target.closest('input.cb'); if (!cb) return;
  const n = notes.get(current); const fr = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(n.content); const off = fr ? fr[0].split('\n').length - 1 : 0;
  const lines = n.content.split('\n'); const i = +cb.dataset.line + off;
  lines[i] = lines[i].replace(/\[( |x|X)\]/, cb.checked ? '[x]' : '[ ]'); writeNote(current, lines.join('\n')); renderNote();
});
function toggleMode() { if (!current) return; mode = mode === 'edit' ? 'read' : 'edit'; ui.mode[current] = mode; saveUi(); renderNote(true); if (mode === 'edit') ed.focus(); }

/* modèles de formules : on choisit, on remplace les lettres */
const TEX = [['Fraction', '\\frac{a}{b}'], ['Racine carrée', '\\sqrt{x}'], ['Puissance et indice', 'x^{2} + u_{n}'], ['Vecteur', '\\vec{F} = m\\vec{a}'], ['Limite', '\\lim_{x \\to +\\infty} f(x)'], ['Dérivée', "f'(x) = \\frac{\\mathrm{d}f}{\\mathrm{d}x}"], ['Intégrale', '\\int_{a}^{b} f(x)\\,\\mathrm{d}x'], ['Somme', '\\sum_{k=0}^{n} u_k']];
function formulaMenu(x, y) {
  menu(x, y, TEX.map(([label, tex]) => ({label, icon: 'sigma', run: () => {
    const a = ed.selectionStart; ed.focus(); ed.setRangeText('$' + tex + '$', a, ed.selectionEnd, 'end'); ed.setSelectionRange(a + 1, a + 1 + tex.length);
    writeNote(current, ed.value); grow(); }})));
}

/* [[ autocomplete */
let sug = {items: [], i: 0, q: ''};
function suggest() {
  const box = $('#sugg'); const pos = ed.selectionEnd; const m = /\[\[([^\[\]\n|#]*)$/.exec(ed.value.slice(0, pos));
  if (!m) { box.hidden = true; return; }
  const q = fold(m[1]); sug.q = m[1];
  let items = live().filter(n => n.path !== current).map(n => ({t: titleOf(n.path), f: folderOf(n.path)}))
    .filter(x => fold(x.t).includes(q)).sort((a, b) => fold(b.t).startsWith(q) - fold(a.t).startsWith(q) || a.t.localeCompare(b.t, 'fr')).slice(0, 8);
  if (q && !items.some(x => fold(x.t) === q)) items.push({t: m[1].trim(), create: true});
  if (!items.length) { box.hidden = true; return; }
  sug.items = items; sug.i = 0; drawSugg();
  const xy = caretXY(); box.hidden = false;
  box.style.left = clamp(ed.offsetLeft + xy.x, 0, Math.max(0, $('#page').clientWidth - 310)) + 'px'; box.style.top = (ed.offsetTop + xy.y + 6) + 'px';
}
function drawSugg() { $('#sugg').innerHTML = sug.items.map((x, i) => `<div class="${i === sug.i ? 'on' : ''}" data-si="${i}">${x.create ? 'Créer « ' + esc(x.t) + ' »' : esc(x.t)}${x.f ? `<small>${esc(x.f)}</small>` : ''}</div>`).join(''); }
function acceptSugg(i) {
  const it = sug.items[i]; if (!it) return;
  const pos = ed.selectionEnd, start = pos - sug.q.length; const after = ed.value.slice(pos);
  const ins = it.t + (after.startsWith(']]') ? '' : ']]');
  ed.setRangeText(ins, start, pos, 'end'); if (after.startsWith(']]')) ed.setSelectionRange(start + ins.length + 2, start + ins.length + 2);
  $('#sugg').hidden = true; writeNote(current, ed.value); grow();
  if (it.create && !byTitle(it.t)) createNote({title: it.t, folder: folderOf(current)}, false);
  ed.focus();
}
$('#sugg').addEventListener('pointerdown', e => { const d = e.target.closest('[data-si]'); if (d) { e.preventDefault(); acceptSugg(+d.dataset.si); } });
ed.addEventListener('keydown', e => {
  const box = $('#sugg');
  if (!box.hidden) {
    if (e.key === 'ArrowDown') { e.preventDefault(); sug.i = (sug.i + 1) % sug.items.length; drawSugg(); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); sug.i = (sug.i - 1 + sug.items.length) % sug.items.length; drawSugg(); return; }
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); acceptSugg(sug.i); return; }
    if (e.key === 'Escape') { e.preventDefault(); box.hidden = true; return; }
  }
  if (e.key === 'Tab') { e.preventDefault(); ed.setRangeText('\t', ed.selectionStart, ed.selectionEnd, 'end'); writeNote(current, ed.value); }
});
ed.addEventListener('blur', () => setTimeout(() => { $('#sugg').hidden = true; }, 150));
function caretXY() {
  const m = document.createElement('div'); const cs = getComputedStyle(ed);
  for (const p of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingLeft', 'paddingRight', 'tabSize']) m.style[p] = cs[p];
  Object.assign(m.style, {position: 'absolute', visibility: 'hidden', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', width: ed.clientWidth + 'px', top: 0, left: 0});
  m.textContent = ed.value.slice(0, ed.selectionEnd); const sp = document.createElement('span'); sp.textContent = '​'; m.appendChild(sp);
  $('#page').appendChild(m); const r = {x: sp.offsetLeft, y: sp.offsetTop + sp.offsetHeight}; m.remove(); return r;
}

/* ---------- sidebar ---------- */
function allFolders() {
  const s = new Set(); const add = p => { const parts = p.split('/').filter(Boolean); for (let i = 1; i <= parts.length; i++) s.add(parts.slice(0, i).join('/')); };
  localFolders.forEach(add); live().forEach(n => { const f = folderOf(n.path); if (f) add(f); });
  return [...s].sort((a, b) => a.localeCompare(b, 'fr'));
}
const sorted = list => list.sort((a, b) => ui.sort === 'recent' ? modOf(b) - modOf(a) : titleOf(a.path).localeCompare(titleOf(b.path), 'fr', {numeric: true}));
function openSide(tab) { ui.side = true; if (tab) ui.stab = tab; saveUi(); renderSide(); if (ui.stab === 'search') setTimeout(() => $('#sq').focus(), 30); }
function closeSide() { ui.side = false; saveUi(); renderSide(); }
function renderSide() {
  const side = $('#side'); side.hidden = !ui.side;
  $('#scrim').hidden = !(ui.side && W <= 900);
  document.querySelectorAll('[data-stab]').forEach(b => b.classList.toggle('on', b.dataset.stab === ui.stab));
  document.querySelectorAll('.rb[data-cmd]').forEach(b => b.classList.toggle('on', (b.dataset.cmd === 'explorer' && ui.side && ui.stab === 'files') || (b.dataset.cmd === 'search' && ui.side && ui.stab === 'search') || (b.dataset.cmd === 'universe' && !current && !document.getElementById('pulse')) || (b.dataset.cmd === 'pulse' && !!document.getElementById('pulse'))));
  $('#hud').style.left = ui.side && W > 900 ? 'calc(328px + var(--sal))' : '';
  if (!ui.side) return;
  $('#sideActions').hidden = ui.stab !== 'files'; $('#sideSearch').hidden = ui.stab !== 'search';
  const body = $('#sideBody');
  if (ui.stab === 'files') {
    const fl = allFolders(); const list = sorted(live());
    if (!list.length && !fl.length) { body.innerHTML = '<div class="tree-msg">Aucune note. Crée ta première note avec le bouton ci-dessus.</div>'; return; }
    const level = path => { let h = '';
      for (const f of fl.filter(f => folderOf(f) === path)) { const open = !ui.collapsed.includes(f);
        h += `<div class="row folder" data-folder="${esc(f)}"><span class="chev${open ? ' open' : ''}">${ic('chev')}</span><span class="dot" style="background:${colorFor(f.split('/')[0])}"></span><span class="nm">${esc(f.split('/').pop())}</span><button class="row-more" data-fmore="${esc(f)}" aria-label="Options du dossier">${ic('more')}</button></div>`;
        if (open) h += `<div class="kids">${level(f)}</div>`; }
      for (const n of list.filter(n => folderOf(n.path) === path)) h += `<div class="row file${n.path === current ? ' on' : ''}" data-open="${esc(n.path)}" draggable="true"><span class="nm">${esc(titleOf(n.path))}</span>${n.dirty ? '<span class="faint" title="Pas encore synchronisée" style="margin-left:auto;font-size:10px">●</span>' : ''}</div>`;
      return h; };
    body.innerHTML = level('');
  } else if (ui.stab === 'search') renderSearch();
  else {
    const counts = new Map(); for (const n of live()) for (const t of tagsOf(n.content)) counts.set(t, (counts.get(t) || 0) + 1);
    const arr = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    body.innerHTML = arr.length ? arr.map(([t, c]) => `<div class="tagrow" data-tag="${esc(t)}"><span>#${esc(t)}</span><span>${c}</span></div>`).join('') : '<div class="tree-msg">Aucun tag. Écris #mot dans une note pour en créer un.</div>';
  }
}
function renderSearch() {
  const all = termsOf($('#sq').value), tags = all.filter(t => t[0] === '#' && t[1]).map(t => t.slice(1)), terms = all.filter(t => t[0] !== '#'); const body = $('#sideBody');
  if (!tags.length && !terms.length) { body.innerHTML = '<div class="tree-msg">Tape un ou plusieurs mots, avec ou sans accents. Ajoute #tag pour filtrer.</div>'; return; }
  const phrase = terms.join(' '), res = [];
  for (const n of live()) {
    const t = fold(titleOf(n.path)), {src, f, at, tags: nt} = foldNote(n);
    if (!tags.every(w => nt.some(x => x.startsWith(w))) || !terms.every(w => t.includes(w) || f.includes(w) || nt.some(x => x.includes(w)))) continue;
    let snip = ''; const hit = f.includes(phrase) ? f.indexOf(phrase) : Math.min(...terms.map(w => f.indexOf(w)).filter(i => i >= 0));
    if (terms.length && hit < f.length) { const s = Math.max(0, at[hit] - 50); snip = (s ? '…' : '') + markTerms(src.slice(s, s + 180).replace(/\n/g, ' '), terms); }
    res.push({n, snip, score: !terms.length || t === phrase ? 0 : t.startsWith(phrase) ? 1 : terms.every(w => t.includes(w)) ? 2 : f.includes(phrase) ? 3 : 4});
  }
  res.sort((a, b) => a.score - b.score || modOf(b.n) - modOf(a.n));
  body.innerHTML = `<div class="tree-msg" style="padding:6px 8px">${res.length} résultat${res.length > 1 ? 's' : ''}</div>` + res.slice(0, 80).map(({n, snip}) => `<div class="sres" data-open="${esc(n.path)}"><b>${markTerms(titleOf(n.path), terms)}</b>${snip ? `<p>${snip}</p>` : ''}</div>`).join('');
}
$('#sq').addEventListener('input', renderSearch);
$('#gfilter').addEventListener('input', e => { filterQ = termsOf(e.target.value); });
$('#gfilter').addEventListener('keydown', e => { if (e.key === 'Enter') { const m = G.nodes.find(nd => !nd.ghost && !isHidden(nd) && hasAll(nd.title, filterQ)); if (m) { focusNode(m.key); selected = m; } } });

/* drag & drop into folders */
let dragPath = null;
$('#sideBody').addEventListener('dragstart', e => { const r = e.target.closest('.row.file'); if (!r) return; dragPath = r.dataset.open; e.dataTransfer.setData('text/plain', dragPath); e.dataTransfer.effectAllowed = 'move'; });
$('#sideBody').addEventListener('dragover', e => { if (!dragPath) return; e.preventDefault(); document.querySelectorAll('.row.drop').forEach(x => x.classList.remove('drop')); const f = e.target.closest('.row.folder'); if (f) f.classList.add('drop'); });
$('#sideBody').addEventListener('drop', e => { if (!dragPath) return; e.preventDefault(); const f = e.target.closest('.row.folder'); moveNote(dragPath, f ? f.dataset.folder : ''); dragPath = null; });
$('#sideBody').addEventListener('dragend', () => { dragPath = null; document.querySelectorAll('.row.drop').forEach(x => x.classList.remove('drop')); });

/* ---------- menus, dialogs, toasts ---------- */
function menu(x, y, items) {
  const m = $('#menu');
  m.innerHTML = items.map((it, i) => it === '-' ? '<hr>' : `<button data-mi="${i}" class="${it.danger ? 'danger' : ''}">${ic(it.icon || 'list')}${esc(it.label)}</button>`).join('');
  m.hidden = false; const r = m.getBoundingClientRect();
  m.style.left = clamp(x, 8, W - r.width - 8) + 'px'; m.style.top = clamp(y, 8, H - r.height - 8) + 'px';
  m.onclick = e => { const b = e.target.closest('[data-mi]'); if (!b) return; m.hidden = true; items[+b.dataset.mi].run(); };
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('#menu') && !e.target.closest('[data-cmd=more]') && !e.target.closest('[data-cmd=formula]') && !e.target.closest('[data-fmore]')) $('#menu').hidden = true; }, true);
function dialog({title, html, ok = 'OK', cancel = 'Annuler', danger, onOpen}) {
  return new Promise(res => {
    $('#dt').textContent = title; $('#dm').innerHTML = html || '';
    $('#dyes').textContent = ok; $('#dyes').className = 'btn ' + (danger ? 'danger' : 'cta'); $('#dno').textContent = cancel; $('#dno').hidden = !cancel;
    $('#dlg').hidden = false; onOpen && onOpen();
    const done = v => { $('#dlg').hidden = true; $('#dyes').onclick = $('#dno').onclick = null; $('#dlg').onkeydown = null; res(v); };
    $('#dyes').onclick = () => done(true); $('#dno').onclick = () => done(false);
    $('#dlg').onkeydown = e => { if (e.key === 'Enter' && (e.target.tagName === 'INPUT' || (e.target.tagName === 'TEXTAREA' && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); done(true); } if (e.key === 'Escape') done(false); };
  });
}
async function askText(title, label, value = '') {
  const ok = await dialog({title, html: `<label for="dIn">${esc(label)}</label><input id="dIn" autocomplete="off" spellcheck="false" value="${esc(value)}">`, onOpen: () => setTimeout(() => { $('#dIn').focus(); $('#dIn').select(); }, 30)});
  return ok ? cleanName($('#dIn').value) : null;
}
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3800); }

function noteMenu(x, y) {
  if (!current) return;
  const p = current;
  menu(x, y, [
    {label: 'Renommer', icon: 'edit', run: () => { tIn.focus(); tIn.select(); }},
    {label: 'Déplacer vers…', icon: 'move', run: () => folderPicker(x, y, f => moveNote(p, f))},
    {label: 'Copier le lien [[ ]]', icon: 'link', run: () => { navigator.clipboard?.writeText('[[' + titleOf(p) + ']]').then(() => toast('Lien copié'), () => toast('Copie impossible ici')); }},
    {label: 'Centrer dans l’univers', icon: 'target', run: () => focusNode(p)},
    {label: 'Historique des versions', icon: 'clock', run: () => MindPlus.open('history', p)},
    '-',
    {label: 'Supprimer la note', icon: 'trash', danger: true, run: async () => { if (await dialog({title: 'Supprimer « ' + titleOf(p) + ' » ?', html: '<p>La note part dans la corbeille : tu pourras la récupérer quand tu veux.</p>', ok: 'Supprimer', danger: true})) deleteNote(p); }}
  ]);
}
function folderPicker(x, y, cb) { menu(x, y, [{label: 'Racine du coffre', icon: 'vault', run: () => cb('')}, ...allFolders().map(f => ({label: f, icon: 'folder', run: () => cb(f)}))]); }
function folderMenu(f, x, y) {
  menu(x, y, [
    {label: 'Nouvelle note ici', icon: 'filePlus', run: () => createNote({folder: f})},
    {label: 'Nouveau sous-dossier', icon: 'folderPlus', run: () => newFolder(f)},
    {label: 'Renommer le dossier', icon: 'edit', run: async () => { const v = await askText('Renommer le dossier', 'Nouveau nom', f.split('/').pop()); if (!v) return;
      const nf = (folderOf(f) ? folderOf(f) + '/' : '') + v;
      for (const n of live()) { const nfo = folderOf(n.path); if (nfo === f || nfo.startsWith(f + '/')) moveNote(n.path, nf + nfo.slice(f.length)); }
      localFolders = new Set([...localFolders].map(x => x === f || x.startsWith(f + '/') ? nf + x.slice(f.length) : x)); ui.folders = [...localFolders]; saveUi(); refreshAll(); }},
    '-',
    {label: 'Supprimer le dossier', icon: 'trash', danger: true, run: () => {
      if (live().some(n => folderOf(n.path) === f || folderOf(n.path).startsWith(f + '/'))) return toast('Le dossier contient des notes : déplace-les ou supprime-les d’abord');
      localFolders = new Set([...localFolders].filter(x => x !== f && !x.startsWith(f + '/'))); ui.folders = [...localFolders]; saveUi(); renderSide(); }}
  ]);
}
async function newFolder(parent = '') {
  const v = await askText('Nouveau dossier', 'Nom du dossier'); if (!v) return;
  const p = (parent ? parent + '/' : '') + v; localFolders.add(p); ui.folders = [...localFolders]; ui.collapsed = ui.collapsed.filter(x => x !== parent); saveUi(); openSide('files');
}

/* ---------- quick switcher & command palette ---------- */
let pal = {mode: 'switch', items: [], i: 0};
const COMMANDS = [
  {t: 'Créer une nouvelle note', k: 'Ctrl+N', run: () => createNote({folder: current ? folderOf(current) : ''})},
  {t: 'Ouvrir la note du jour', run: dailyNote},
  {t: 'Ouvrir l’accueil', run: () => MindPlus.open('home')},
  {t: 'Noter une idée (capture rapide)', run: () => MindPlus.capture()},
  {t: 'Réviser mes cours', run: () => MindPlus.open('review')},
  {t: 'Ligne du temps', run: () => MindPlus.timeline(true)},
  {t: 'Ouvrir la corbeille', run: () => MindPlus.open('bin')},
  {t: 'Historique de la note active', run: () => current ? MindPlus.open('history', current) : toast('Ouvre d’abord une note')},
  {t: 'Ouvrir Pulse, le poste de pilotage business', run: () => window.MindPulse && MindPulse.open()},
  {t: 'Aller à un fichier', k: 'Ctrl+O', run: () => setTimeout(() => openPalette('switch'), 0)},
  {t: 'Retour à l’univers', run: () => closeNote()},
  {t: 'Basculer lecture / édition', k: 'Ctrl+E', run: toggleMode},
  {t: 'Rechercher dans toutes les notes', k: 'Ctrl+Maj+F', run: () => openSide('search')},
  {t: 'Afficher l’explorateur de fichiers', run: () => openSide('files')},
  {t: 'Afficher les tags', run: () => openSide('tags')},
  {t: 'Créer un dossier', run: () => newFolder()},
  {t: 'Recentrer l’univers', run: recenter},
  {t: 'Forme de l’univers : cerveau / libre', run: () => { ui.shape = brainMode() ? 'free' : 'brain'; saveUi(); alpha = 1; recenter(); toast(brainMode() ? 'Forme : cerveau' : 'Forme : univers libre'); }},
  {t: 'Activer / couper la rotation automatique', run: () => { ui.spin = !ui.spin; saveUi(); $('#spinBtn').classList.toggle('on', ui.spin); }},
  {t: 'Synchroniser maintenant', run: () => sync(true)},
  {t: 'Réglages et connexion GitHub', run: () => openSettings()},
  {t: 'Supprimer la note active', run: () => current && noteMenu(W / 2, H / 3)}
];
function openPalette(m) {
  pal.mode = m; pal.i = 0; $('#modal').hidden = false; const q = $('#mq'); q.value = '';
  q.placeholder = m === 'switch' ? 'Trouver ou créer une note…' : 'Tape une commande…';
  $('#mfoot').textContent = m === 'switch' ? '↑↓ naviguer · ↵ ouvrir · Maj+↵ créer · échap fermer' : '↑↓ naviguer · ↵ lancer · échap fermer';
  drawPalette(); setTimeout(() => q.focus(), 20);
}
function closePalette() { $('#modal').hidden = true; }
function drawPalette() {
  const q = $('#mq').value.trim(), terms = termsOf(q), first = n => fold(titleOf(n.path)).startsWith(fold(q));
  if (pal.mode === 'switch') {
    const list = sorted(live().slice()).filter(n => hasAll(n.path, terms)).sort((a, b) => q ? first(b) - first(a) : modOf(b) - modOf(a)).slice(0, 50);
    pal.items = list.map(n => ({t: titleOf(n.path), sub: folderOf(n.path), run: () => openNote(n.path)}));
    if (q && !byTitle(q)) pal.items.push({t: 'Créer « ' + q + ' »', create: true, run: () => createNote({title: q})});
  } else pal.items = COMMANDS.filter(c => hasAll(c.t, terms)).map(c => ({t: c.t, sub: c.k, run: c.run}));
  pal.i = clamp(pal.i, 0, Math.max(0, pal.items.length - 1));
  $('#mlist').innerHTML = pal.items.map((it, i) => `<div class="mi${i === pal.i ? ' on' : ''}" data-pi="${i}"><span class="t">${it.create ? esc(it.t) : markTerms(it.t, terms)}</span>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</div>`).join('') || '<div class="mi faint">Aucun résultat</div>';
  const on = $('#mlist .mi.on'); on && on.scrollIntoView({block: 'nearest'});
}
$('#mq').addEventListener('input', () => { pal.i = 0; drawPalette(); });
$('#mq').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); pal.i++; drawPalette(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); pal.i--; drawPalette(); }
  else if (e.key === 'Enter') { e.preventDefault(); const v = $('#mq').value.trim();
    if (e.shiftKey && pal.mode === 'switch' && v) { closePalette(); createNote({title: v}); return; }
    const it = pal.items[pal.i]; closePalette(); it && it.run(); }
  else if (e.key === 'Escape') closePalette();
});
$('#mlist').addEventListener('click', e => { const d = e.target.closest('[data-pi]'); if (!d) return; const it = pal.items[+d.dataset.pi]; closePalette(); it && it.run(); });
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closePalette(); });

/* ---------- settings ---------- */
async function openSettings() {
  const html = `<p>Tes notes vivent dans un dépôt GitHub privé, au format Markdown (compatible Obsidian). Claude les lit et les écrit dans ce même dépôt.</p>
    <label for="sOwner">Nom d’utilisateur GitHub</label><input id="sOwner" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(cfg.owner)}" placeholder="ex. julien-dupont">
    <label for="sRepo">Dépôt des notes</label><input id="sRepo" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(cfg.repo || 'coffre')}">
    <label for="sToken">Jeton d’accès (fine-grained, accès « Contents : Read and write » sur ce dépôt)</label><input id="sToken" type="password" autocomplete="off" spellcheck="false" value="${esc(cfg.token)}" placeholder="github_pat_…">
    <label for="sBranch">Branche</label><input id="sBranch" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(cfg.branch || 'main')}">
    <div class="note-s">Le jeton reste uniquement sur cet appareil. ${connected() ? 'Dernière synchro : ' + (lastSync ? new Date(lastSync).toLocaleTimeString('fr-FR') : 'pas encore') + '.' : ''}</div>
    <div class="note-s" id="sTest"></div>`;
  const ok = await dialog({title: 'Connexion GitHub', html, ok: 'Enregistrer et synchroniser'});
  if (!ok) return;
  const was = cfg.owner + '/' + cfg.repo;
  cfg.owner = $('#sOwner').value.trim().replace(/^@/, ''); cfg.repo = $('#sRepo').value.trim().replace(/^.*\//, ''); cfg.token = $('#sToken').value.trim(); cfg.branch = $('#sBranch').value.trim() || 'main';
  saveCfg(); $('#vaultName').textContent = cfg.repo || 'Mon coffre';
  for (const [p, n] of notes) if (n.local) notes.delete(p);
  if (was !== cfg.owner + '/' + cfg.repo) { etat.sha = null; etat.dirty = true; dates.clear(); saveDates(); saveEtat(); for (const n of notes.values()) { n.sha = null; n.dirty = !n.deleted; } for (const [p, n] of notes) if (n.deleted) notes.delete(p); }
  invalidate(); persist(); refreshAll();
  try { await gh('GET', ''); toast('Connecté à ' + cfg.owner + '/' + cfg.repo); sync(true); }
  catch (e) { setSync('err'); toast(e.status === 404 ? 'Dépôt introuvable : vérifie le nom et que le jeton y a accès' : e.status === 401 ? 'Jeton refusé' : 'Connexion impossible : ' + e.message); }
}

/* ---------- global events ---------- */
function refreshAll() { renderSide(); if (current) { if (!notes.has(current) || notes.get(current).deleted) closeNote(); else renderNote(); } renderEmptyUniverse(); if (window.MindPlus) MindPlus.refresh(); }
document.addEventListener('click', e => {
  const t = e.target;
  const cmd = t.closest('[data-cmd]');
  if (cmd) { const c = cmd.dataset.cmd; const r = cmd.getBoundingClientRect();
    ({explorer: () => ui.side && ui.stab === 'files' ? closeSide() : openSide('files'), search: () => ui.side && ui.stab === 'search' ? closeSide() : openSide('search'),
      universe: () => { closeNote(); MindPlus.close(); recenter(); }, pulse: () => { MindPlus.close(); window.MindPulse && MindPulse.toggle(); },
      home: () => MindPlus.toggle('home'), review: () => MindPlus.toggle('review'), bin: () => MindPlus.toggle('bin'), capture: () => MindPlus.capture(), timeline: () => MindPlus.timeline(), formula: () => formulaMenu(r.left - 100, r.bottom + 4), closePanel: () => MindPlus.close(), daily: dailyNote, new: () => createNote({folder: current ? folderOf(current) : ''}), palette: () => openPalette('cmd'),
      sync: () => sync(true), settings: openSettings, closeSide, newFolder: () => newFolder(), sort: () => { ui.sort = ui.sort === 'name' ? 'recent' : 'name'; saveUi(); renderSide(); toast(ui.sort === 'name' ? 'Tri par nom' : 'Tri par date de modification'); },
      collapse: () => { ui.collapsed = allFolders(); saveUi(); renderSide(); }, zoomIn: () => { cam.goal = null; cam.dist = clamp(cam.dist * .75, 60, 6000); }, zoomOut: () => { cam.goal = null; cam.dist = clamp(cam.dist * 1.33, 60, 6000); },
      recenter, spin: () => { ui.spin = !ui.spin; saveUi(); cmd.classList.toggle('on', ui.spin); }, closeNote, mode: toggleMode, more: () => noteMenu(r.left - 160, r.bottom + 4)}[c] || (() => {}))();
    return; }
  const st = t.closest('[data-stab]'); if (st) { openSide(st.dataset.stab); return; }
  const fm = t.closest('[data-fmore]'); if (fm) { e.stopPropagation(); const r = fm.getBoundingClientRect(); folderMenu(fm.dataset.fmore, r.left, r.bottom + 4); return; }
  const fo = t.closest('.row.folder'); if (fo) { const f = fo.dataset.folder; ui.collapsed = ui.collapsed.includes(f) ? ui.collapsed.filter(x => x !== f) : [...ui.collapsed, f]; saveUi(); renderSide(); return; }
  const op = t.closest('[data-open]'); if (op) { openNote(op.dataset.open); return; }
  const lk = t.closest('a[data-link]'); if (lk) { e.preventDefault(); openByTitle(lk.dataset.link); return; }
  const tg = t.closest('[data-tag]'); if (tg) { e.preventDefault(); openSide('search'); $('#sq').value = '#' + tg.dataset.tag; renderSearch(); return; }
  const lg = t.closest('[data-leg]'); if (lg) { const k = lg.dataset.leg; ui.hidden = ui.hidden.includes(k) ? ui.hidden.filter(x => x !== k) : [...ui.hidden, k]; saveUi(); renderLegend(); return; }
});
$('#sideBody').addEventListener('contextmenu', e => { const f = e.target.closest('.row.folder'); if (f) { e.preventDefault(); folderMenu(f.dataset.folder, e.clientX, e.clientY); return; }
  const n = e.target.closest('.row.file'); if (n) { e.preventDefault(); openNote(n.dataset.open); noteMenu(e.clientX, e.clientY); } });
$('#scrim').addEventListener('click', closeSide);
document.addEventListener('keydown', e => {
  const mod = e.metaKey || e.ctrlKey; const k = e.key.toLowerCase();
  if (e.key === 'Escape') { if (!$('#modal').hidden) return closePalette(); if (!$('#menu').hidden) { $('#menu').hidden = true; return; } if (!$('#preview').hidden) { selected = null; return hidePreview(true); }
    if (window.MindPlus && MindPlus.close()) return;
    if (current && document.activeElement !== ed && document.activeElement !== tIn) return closeNote(); }
  if (!mod) return;
  if (k === 'o') { e.preventDefault(); openPalette('switch'); }
  else if (k === 'p') { e.preventDefault(); openPalette('cmd'); }
  else if (k === 'n') { e.preventDefault(); createNote({folder: current ? folderOf(current) : ''}); }
  else if (k === 'e') { e.preventDefault(); toggleMode(); }
  else if (k === 'f' && e.shiftKey) { e.preventDefault(); openSide('search'); }
  else if (k === 's') { e.preventDefault(); sync(true); }
});
addEventListener('resize', () => renderSide());

/* ---------- boot ---------- */
$('#spinBtn').classList.toggle('on', ui.spin);
$('#vaultName').textContent = cfg.repo || 'Mon coffre';
(async () => {
  try { const saved = await idb.get('notes'); if (Array.isArray(saved)) for (const n of saved) if (n && n.path) notes.set(n.path, n); } catch (e) {}
  try { dates = new Map(await idb.get('dates') || []); const e = await idb.get('etat'); if (e && e.data) etat = {...etat, ...e, data: {...etat.data, ...e.data}}; } catch (e) {}
  adoptPulse();
  if (!notes.size && !connected()) {
    const w = '---\ntags: [mind]\n---\n# Bienvenue dans ton univers\n\nChaque note est une **étoile**. Quand une note en cite une autre avec [[Comment ça marche]], une ligne les relie.\n\n> [!tip] Pour commencer\n> Touche le nuage en bas de la barre de gauche pour relier ton coffre GitHub. Tes notes, et celles que Claude écrit pour toi, apparaîtront ici.\n\n- [ ] Relier GitHub\n- [ ] Créer ma première note\n';
    const h = '---\ntags: [mind]\n---\n# Gestes\n\n- **Glisser** : faire tourner l’univers\n- **Pincer** : zoomer\n- **Deux doigts** : déplacer\n- **Toucher une étoile** : aperçu de la note\n\n# Écrire\n\n- `[[Titre]]` relie deux notes, même si la seconde n’existe pas encore\n- `#tag` range une note dans un thème\n- `- [ ]` crée une case à cocher\n\nRetour à [[Bienvenue dans ton univers]].\n';
    notes.set('Bienvenue dans ton univers.md', {path: 'Bienvenue dans ton univers.md', content: w, sha: null, dirty: false, local: true, mtime: Date.now()});
    notes.set('Comment ça marche.md', {path: 'Comment ça marche.md', content: h, sha: null, dirty: false, local: true, mtime: Date.now() - 1000});
  }
  invalidate(); refreshAll(); recenterSoft(); cam.dist = cam.goal ? cam.goal.dist * 1.6 : cam.dist;
  requestAnimationFrame(frame);
  setTimeout(() => { if (!touched && !current) recenter(); }, 1600);
  if (ui.home !== false && !current) MindPlus.open('home');
  sync();
})();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.__neb = {createNote, toast, notes, sync, invalidate, refreshAll, cam, live, titleOf, folderOf, splitFront, tagsOf, stripCode, inl, renderMd, esc, ic, fold, hash, cleanName, today, dayStart,
  modOf, bornOf, writeNote, openNote, moveNote, folderPicker, dialog, ui, saveUi, connected, gh, b64dec, encPath, rootPrefix, branch: () => cfg.branch, etatGet, etatSet, binList, restoreNote,
  dateInfo: p => dates.get(p), setTime: (t, glow) => { timeAt = t; timeGlow = glow || 0; }, graph: () => G};
}
