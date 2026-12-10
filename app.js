/* ES195 study guide app: hash router + views. All content comes from data/*.js (ES.ch, ES.papers, ES.mock, ES.l5, ES.cheat, ES.corrections, ES.wmg) and dg.js. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = h => String(h ?? '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const pad = n => String(n).padStart(2, '0');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = (x, d = 3) => { if (!isFinite(x)) return '–'; const a = Math.abs(x); if (a !== 0 && (a >= 1e5 || a < 1e-3)) { const e = Math.floor(Math.log10(a)), m = x / 10 ** e; return m.toFixed(d - 1) + '×10' + String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); } return (+x.toPrecision(d + 1)).toString(); };

// ---------- storage ----------
const KEY = 'es195-guide-v1';
let S = { learned: {}, cards: {}, miss: {}, mock: {}, predict: false };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };

// ---------- data ----------
const CH = ES.ch;
const byId = Object.fromEntries(CH.map(c => [c.id, c]));
const SLIDES = { L02: 24, L03: 19, L04: 32, L05: 28, L06: 19, L07: 26, L08: 15, L09: 35, LCalc: 19, L10: 32, L11: 22, L12: 30, L13: 16, L14: 21, L15: 4, L16: 35, L17: 10, L18: 21, L19: 29, L20: 21, L21: 43 };
const SLIDENAME = { LCalc: 'Calculations workshop', L13: 'Strength III / ductility', L14: 'Hardness & toughness', L15: 'Recap' };
const owner = k => byId[k] ? k : (['L13', 'L14', 'L15'].includes(k) ? 'L13' : k);
const slideSrc = (k, p) => `slides/${k}/p${pad(p)}.jpg`;
const EXAM = new Date(2027, 0, 12, 9, 0);
const short = c => c.title.replace(/\s*\(.*?\)\s*/g, ' ').trim();

// slide captions used in notes
const CAP = {};
const figRe = /<fig s="([A-Za-z0-9]+):(\d+)">([\s\S]*?)<\/fig>/g;
CH.forEach(c => { const all = [c.body, ...(c.ex || []).map(e => e.q + e.s.join('') + e.a)].join(''); for (const m of all.matchAll(figRe)) { const k = m[1] + ':' + (+m[2]); if (!CAP[k]) CAP[k] = { c: strip(m[3]), ch: c.id }; } });
const SN = (k, p) => ((ES.sn && ES.sn[k] && ES.sn[k][p]) || '').replace(/\*\*/g, '');
const thumb = c => { const m = /<fig s="([A-Za-z0-9]+):(\d+)"/.exec(c.body || ''); return m ? slideSrc(m[1], +m[2]) : slideSrc(c.id, 2); };

// ---------- rich text ----------
const FAM = { m: ['fm', 'Metals'], c: ['fc', 'Ceramics'], p: ['fp', 'Polymers'], k: ['fk', 'Composites/natural'] };
const bars = () => `<div class="bars">${Object.entries(ES.bars).map(([t, rows]) => { const v = rows.map(r => r[1]), lo = Math.log10(Math.min(...v)), hi = Math.log10(Math.max(...v)); return `<div class="bset"><h4>${t} <small style="font-weight:500;color:var(--mut)">log scale</small></h4>${rows.slice().sort((a, b) => b[1] - a[1]).map(([n, x, f]) => `<div class="brow"><span>${n}</span><i class="${FAM[f][0]}" style="width:${(8 + 92 * (Math.log10(x) - lo) / (hi - lo || 1)).toFixed(1)}%"></i><em>${x}</em></div>`).join('')}</div>`; }).join('')}</div><div class="legend">${Object.values(FAM).map(([c, n]) => `<span><i class="${c}"></i>${n}</span>`).join('')}<span>Values are typical room-temperature figures (about), read from the L21 bar charts.</span></div>`;
const R = h => String(h ?? '')
  .replace(figRe, (m, k, p, c) => `<figure class="fig-s"><button class="zoom" data-k="${k}" data-p="${+p}" aria-label="Enlarge slide ${k} ${+p}"><img src="${slideSrc(k, +p)}" loading="lazy" alt="${esc(strip(c))}"></button><figcaption><span class="src">${k === 'LCalc' ? 'Calc workshop' : k} · slide ${+p}</span>${c}</figcaption></figure>`)
  .replace(/<dg k="([\w-]+)">([\s\S]*?)<\/dg>/g, (m, k, c) => ES.dg[k] ? `<figure class="fig-d">${ES.dg[k]()}${c ? `<figcaption>${c}</figcaption>` : ''}</figure>` : '')
  .replace(/<div class="bars" data-chart="L21"><\/div>/g, bars);

// ---------- icons ----------
const IC = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  notes: '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 11h8M8 15h8M8 19h5"/>',
  examples: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  exercises: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l2 2 3-3M8 15l2 2 3-3M15 9h2M15 16h2"/>',
  cheat: '<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 6V4h14v14h-4"/>',
  mock: '<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h3"/><circle cx="16" cy="17" r="3"/>',
  papers: '<path d="M7 3h10v4H7zM5 7h14v14H5z"/><path d="M8 12h8M8 16h5"/>',
  labs: '<path d="M9 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L15 9V3"/><path d="M8 3h8M7 14h10"/>',
  ref: '<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h8"/>',
  slides: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 13l3-3 2 2 4-4"/>',
  cases: '<path d="M3 8h18v12H3zM8 8V5h8v3"/><path d="M3 13h18"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const NAV = [['home', 'Explore'], ['notes', 'Notes'], ['examples', 'Worked examples'], ['exercises', 'Exercises'], ['cheat', 'Cheat sheet'], ['quiz', 'MCQ quiz'], ['cards', 'Flashcards'], ['mock', 'Mock exam'], ['papers', 'Past papers'], ['labs', 'Labs'], ['ref', 'Reference'], ['slides', 'Slides'], ['cases', 'Case studies']];
$('#chips').innerHTML = NAV.map(([k, n]) => `<a href="#${k}" data-k="${k}">${ico(k)}${n}</a>`).join('');
const daysLeft = () => Math.max(0, Math.ceil((EXAM - new Date()) / 864e5));
$('#count').innerHTML = `<b>${daysLeft()}</b> <span>days to the exam</span><span style="display:inline"> · 12 Jan</span>`;

// ---------- shared bits ----------
const learnedN = () => CH.filter(c => S.learned[c.id]).length;
const heart = id => `<svg class="heart${S.learned[id] ? ' on' : ''}" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28S3 20 3 11a7 7 0 0 1 13-3.6A7 7 0 0 1 29 11c0 9-13 17-13 17z"/></svg>`;
const partTag = c => c.part === 'exam' ? '<span class="tag ex">Exam topic</span>' : '<span class="tag cw">Coursework · case-study use</span>';
const chCard = c => `<a class="card" href="#ch-${c.id}"><div class="ph"><img src="${thumb(c)}" loading="lazy" alt=""><span class="badge">Week ${c.wk} · ${c.id === 'LCalc' ? 'Calc' : c.id}</span>${heart(c.id)}</div><h3>${esc(short(c))}</h3><p>${c.part === 'exam' ? 'Exam topic' : 'Coursework, case-study use'} · ${(c.ex || []).length} worked examples · ${(c.mcq || []).length} MCQ</p></a>`;
const foot = () => `<footer><div class="wrap">ES195 Materials for Engineering · Term 1 study guide built from the lecture slides, the calculations workshop, the 2018, 2019 and "2020" papers and the 2026–27 mock. Mark schemes are written and checked for this guide and are not official. Engineering Data Book page references will be added when the booklet is supplied.</div></footer>`;
// exam-paper pages and a few small slide decks are packed into data/pages.js (ES.img) to stay under the artifact file limit
const IMG = p => (window.ES.img && ES.img[p]) || p;
const fixImgs = r => $$('img', r).forEach(i => { const s = i.getAttribute('src'), d = IMG(s); if (d !== s) i.src = d; });
window.ESimg = () => fixImgs(document);
const view = (html, title) => { const m = $('#main'); m.innerHTML = html + foot(); fixImgs(m); document.title = (title ? title + ' · ' : '') + 'ES195 Materials Study Guide'; };

// ---------- HOME ----------
function home() {
  const weeks = [...Array(10)].map((_, i) => i + 1);
  const next = CH.find(c => !S.learned[c.id] && c.part === 'exam') || CH.find(c => !S.learned[c.id]) || CH[0];
  const grid = weeks.map(w => { const cs = CH.filter(c => c.wk === w); return `<div class="wk"><span>W${w}</span>${cs.length ? cs.map(c => `<a class="tile ${c.part === 'exam' ? 'ex' : 'cw'}${S.learned[c.id] ? ' done' : ''}" href="#ch-${c.id}" title="${esc(c.title)}">${c.id === 'LCalc' ? 'Calc' : c.id}</a>`).join('') : `<span class="tile gap">${w === 4 ? 'CW' : '–'}</span>`}</div>`; }).join('');
  const cats = [['notes', 'Study notes', CH.length + ' lectures, week by week'], ['examples', 'Worked examples', CH.reduce((n, c) => n + (c.ex || []).length, 0) + ' step-by-step'], ['exercises', 'Exercise bank', 'Levels 1–5 with mark schemes'], ['cheat', 'Cheat sheet', 'Open-book formula sheet'], ['quiz', 'MCQ quiz', CH.reduce((n, c) => n + (c.mcq || []).length, 0) + ' questions'], ['cards', 'Flashcards', 'Flip, rate, repeat'], ['mock', 'Mock exam', '41 questions, auto-marked'], ['papers', 'Past papers', '2018, 2019, 2020 solved'], ['labs', 'Labs', '8 live calculators'], ['ref', 'Reference', 'Glossary, formulas, fixes'], ['slides', 'Slide gallery', 'Every lecture slide, labelled'], ['cases', 'WMG case studies', 'For Section B questions']];
  view(`<div class="wrap">
  <section class="hero">
   <div>
    <div class="big">${daysLeft()} days</div>
    <h1 style="font-size:clamp(26px,3.4vw,36px);margin-top:10px">until ES195 on 12 January 2027</h1>
    <p class="sub">Term 1, weeks 1–10. ${learnedN()} of ${CH.length} lectures marked as learned. Resit window April/May.</p>
    <div class="btns"><a class="btn pri" href="#ch-${next.id}">Continue: ${esc(short(next))}</a><a class="btn" href="#mock">Take the mock</a><a class="btn" href="#cheat">Cheat sheet</a></div>
   </div>
   <div><div class="journey" aria-label="Lectures by week">${grid}</div>
   <div class="legend"><span><i style="background:var(--ex)"></i>Exam topic (white-background lectures)</span><span><i style="background:var(--cw)"></i>WMG coursework, used in case studies</span><span>Filled = learned</span></div></div>
  </section>
  <section class="sec"><h2>Explore</h2><div class="cat">${cats.map(([k, n, s]) => `<a href="#${k}">${ico(k)}<span>${n}<small>${s}</small></span></a>`).join('')}</div></section>
  <section class="sec"><h2>Exam topics, weeks 5–10</h2><p class="lede">These lectures carry the exam. Text the lecturer put in bold or red is shown like <b class="lb">this</b>: expect it to be asked directly.</p><div class="grid">${CH.filter(c => c.part === 'exam').map(chCard).join('')}</div></section>
  <section class="sec"><h2>WMG materials selection, weeks 1–3</h2><p class="lede">Assessed by coursework, but the selection method returns in exam case-study questions (Mock Section B Q9).</p><div class="grid">${CH.filter(c => c.part !== 'exam').map(chCard).join('')}</div></section>
  <section class="sec"><h2>How the exam works</h2><div class="two">
   <div class="panel tint"><h3 style="margin-top:0">Format (from the mock)</h3><p>${esc(ES.mock.meta)}</p><p>Quantitative answers are typed in with no workings, so units and powers of ten matter. Practise with the <a href="#labs">labs</a> and the <a href="#mock">mock</a>.</p></div>
   <div class="panel tint"><h3 style="margin-top:0">What to trust</h3><p>Lecture calculations, the mock and the past papers predict the questions. Where a slide contains an error, the guide shows the correct value in an amber box and lists all of them under <a href="#ref">Reference → Corrections</a>.</p></div>
  </div></section></div>`);
}

// ---------- NOTES list ----------
function notes() {
  view(`<div class="wrap"><section class="sec"><h1 style="margin-top:24px">Study notes</h1><p class="lede">Every lecture in the order it was taught. Each chapter has the full content with labelled slides, original diagrams, key terms, formulas, worked examples, common mistakes, a summary and practice from level 1 to 4.</p>
  ${[...new Set(CH.map(c => c.wk))].map(w => `<h2>Week ${w}</h2><div class="grid">${CH.filter(c => c.wk === w).map(chCard).join('')}</div>`).join('')}</section></div>`, 'Notes');
}

// ---------- CHAPTER ----------
const exHTML = (e, i, id, predict) => `<div class="wx" data-ex="${id}-${i}"><h4>Example ${i + 1} · ${e.t}</h4><div class="q">${R(e.q)}</div><ol class="sx">${e.s.map((s, j) => `<li class="${predict ? 'hide' : ''}">${R(s)}</li>`).join('')}</ol><div class="ans${predict ? ' hide' : ''}">${R(e.a)}</div>${predict ? `<div class="btns"><button class="btn sm pri" data-step>Show next step</button><button class="btn sm" data-all>Show all</button></div>` : ''}</div>`;
const prHTML = ([l, q, a]) => `<details><summary><span class="lv lv${l}">L${l}</span><span>${R(q)}</span></summary><div class="in">${R(a)}</div></details>`;
const eqTable = eqs => `<div class="scroll"><table class="stack t"><thead><tr><th>Quantity</th><th>Formula</th><th>Notes / units</th></tr></thead><tbody>${eqs.map(([n, e, t]) => `<tr><td><b>${n}</b></td><td>${e}</td><td>${t || ''}</td></tr>`).join('')}</tbody></table></div>`;
const dbBox = c => `<div class="db"><b>Engineering Data Book</b> · ${c.db || 'No Data Book table needed for this lecture.'}<br><small>Booklet page numbers will be added here when the Data Book is uploaded.</small></div>`;
function chapter(id) {
  const c = byId[id]; if (!c) return home();
  const i = CH.indexOf(c), prev = CH[i - 1], nxt = CH[i + 1];
  const P = S.predict;
  const secs = [['why', 'Why it matters'], ['obj', 'Objectives'], ['plain', 'In plain words'], ['notes', 'Full notes'], ['terms', 'Key terms'], ['eqs', 'Formulas'], ['ex', 'Worked examples'], ['err', 'Common mistakes'], ['sum', 'Summary'], ['pr', 'Practice'], ['db', 'Data Book']];
  const others = c.id === 'L13' ? ['L13', 'L14', 'L15'] : [c.id];
  view(`<div class="wrap"><article class="chapter">
  <div class="chhead"><div>
   <div class="crumb"><a href="#notes">Notes</a> › Week ${c.wk}</div>
   <h1>${esc(c.title)}</h1><p class="ms">${esc(c.ms || '')}</p>
   <div class="tags">${partTag(c)}<span class="tag">Week ${c.wk}</span><span class="tag">${esc(c.lect || '')}</span><span class="tag">${others.map(k => SLIDES[k]).reduce((a, b) => a + b, 0)} slides</span></div>
   <div class="btns"><button class="btn${S.learned[c.id] ? ' pri' : ''}" id="learn" aria-pressed="${!!S.learned[c.id]}">${S.learned[c.id] ? 'Learned ✓' : 'Mark as learned'}</button><button class="btn" id="pred" aria-pressed="${P}">Predict mode ${P ? 'on' : 'off'}</button><a class="btn" href="#quiz" data-quiz="${c.id}">Quiz this chapter</a><a class="btn" href="#cards" data-deck="${c.id}">Flashcards</a><a class="btn" href="#slides-${c.id}">All slides</a></div>
  </div><div class="ph"><img src="${thumb(c)}" alt="${esc(c.title)}"></div></div>
  <nav class="toc">${secs.map(([k, n]) => `<a href="#ch-${c.id}" data-go="s-${k}">${n}</a>`).join('')}</nav>
  <div class="read body">
   <h2 id="s-why">Why it matters</h2><p>${R(c.why)}</p>
   <h2 id="s-obj">Learning objectives</h2><ul>${(c.obj || []).map(o => `<li>${R(o)}</li>`).join('')}</ul>
   <h2 id="s-plain">In plain words</h2><p>${R(c.plain)}</p><div class="tip"><b>Analogy.</b> ${R(c.analogy)}</div>
   <h2 id="s-notes">Full notes</h2>${R(c.body)}
   <h2 id="s-terms">Key terms</h2><div class="terms">${(c.terms || []).map(([t, d]) => `<div><b>${t}</b>${R(d)}</div>`).join('')}</div>
   <h2 id="s-eqs">Formulas</h2>${(c.eqs || []).length ? eqTable(c.eqs) : '<p>This lecture is descriptive: no formulas to learn.</p>'}
   <h2 id="s-ex">Worked examples</h2>${P ? '<p class="tip">Predict mode is on: try each step yourself, then reveal it.</p>' : ''}${(c.ex || []).map((e, j) => exHTML(e, j, c.id, P)).join('')}
   <h2 id="s-err">Common mistakes</h2><ul class="err">${(c.err || []).map(e => `<li>${R(e)}</li>`).join('')}</ul>
   <h2 id="s-sum">Summary</h2><ul class="sum">${(c.sum || []).map(e => `<li>${R(e)}</li>`).join('')}</ul>
   <h2 id="s-pr">Practice, level 1 to 4</h2><p class="lede">L1 recall · L2 understand · L3 apply · L4 analyse/exam-style. Answer first, then open the mark scheme.</p>${(c.pr || []).map(prHTML).join('')}
   <h2 id="s-db">Data Book</h2>${dbBox(c)}
  </div>
  <div class="pager">${prev ? `<a class="btn" href="#ch-${prev.id}">‹ ${esc(short(prev))}</a>` : '<span></span>'}${nxt ? `<a class="btn pri" href="#ch-${nxt.id}">${esc(short(nxt))} ›</a>` : ''}</div>
  </article></div>`, c.id + ' ' + short(c));
  $('#learn').onclick = () => { S.learned[c.id] = !S.learned[c.id]; save(); chapter(id); };
  $('#pred').onclick = () => { S.predict = !S.predict; save(); const y = scrollY; chapter(id); scrollTo(0, y); };
}

// ---------- EXAMPLES ----------
function examples() {
  view(`<div class="wrap read"><section class="sec"><h1 style="margin-top:24px">Worked examples</h1><p class="lede">All ${CH.reduce((n, c) => n + (c.ex || []).length, 0)} guided examples in lecture order, each solved step by step. Turn on Predict mode to reveal one step at a time.</p>
  <div class="btns"><button class="btn" id="pred" aria-pressed="${S.predict}">Predict mode ${S.predict ? 'on' : 'off'}</button></div>
  ${CH.map(c => (c.ex || []).length ? `<h2>${c.id === 'LCalc' ? 'Calc' : c.id} · ${esc(short(c))}</h2>${c.ex.map((e, j) => exHTML(e, j, c.id, S.predict)).join('')}` : '').join('')}</section></div>`, 'Worked examples');
  $('#pred').onclick = () => { S.predict = !S.predict; save(); examples(); };
}

// ---------- EXERCISES ----------
let exF = { lv: 0, ch: '' };
function exercises() {
  const items = [];
  CH.forEach(c => (c.pr || []).forEach(p => items.push({ l: p[0], ch: c.id, q: p[1], a: p[2] })));
  ES.l5.forEach(x => items.push({ l: 5, ch: x.ch.join(', '), q: `<b>${x.t}</b> [${x.m} marks] ${x.q}`, a: x.a, chs: x.ch }));
  const shown = items.filter(x => (!exF.lv || x.l === exF.lv) && (!exF.ch || x.ch === exF.ch || (x.chs || []).includes(exF.ch)));
  view(`<div class="wrap read"><section class="sec"><h1 style="margin-top:24px">Exercise bank</h1><p class="lede">${items.length} questions with mark schemes. Levels: 1 recall · 2 understand · 3 apply · 4 exam-style · 5 multi-topic challenge.</p>
  <div class="pick" id="lvp">${[0, 1, 2, 3, 4, 5].map(l => `<button data-l="${l}" aria-pressed="${exF.lv === l}">${l ? 'Level ' + l : 'All levels'}</button>`).join('')}</div>
  <label for="chs" style="font-size:14px;font-weight:600">Lecture</label><select id="chs"><option value="">All lectures</option>${CH.map(c => `<option value="${c.id}"${exF.ch === c.id ? ' selected' : ''}>${c.id} · ${esc(short(c))}</option>`).join('')}</select>
  <p style="color:var(--mut)">${shown.length} shown</p>
  ${shown.map(x => `<details><summary><span class="lv lv${x.l}">L${x.l}</span><span><small style="color:var(--mut);font-weight:700">${x.ch}</small><br>${R(x.q)}</span></summary><div class="in">${R(x.a)}</div></details>`).join('')}</section></div>`, 'Exercises');
  $$('#lvp button').forEach(b => b.onclick = () => { exF.lv = +b.dataset.l; exercises(); });
  $('#chs').onchange = e => { exF.ch = e.target.value; exercises(); };
}

// ---------- CHEAT SHEET ----------
function cheat() {
  const k = ES.cheat;
  const copyBtn = id => `<button class="btn sm" data-copy="${id}">Copy</button>`;
  view(`<div class="wrap"><section class="sec"><h1 style="margin-top:24px">Cheat sheet</h1><p class="lede">Everything for the open-book exam on one page: how to attack each question type, constants, unit cells, then every lecture's formulas and summary. Copy any block into your own notes.</p>
  <div class="panel" id="cs-decide"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><h2 style="margin:0">Which method? Question type to formula</h2>${copyBtn('cs-decide')}</div><div class="scroll"><table class="stack t"><thead><tr><th>If the question asks…</th><th>Do this</th></tr></thead><tbody>${k.decide.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="two"><div class="panel" id="cs-const"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><h3 style="margin:0">Constants and conversions</h3>${copyBtn('cs-const')}</div><table class="t"><tbody>${k.constants.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div>
  <div class="panel" id="cs-cells"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><h3 style="margin:0">Unit cells</h3>${copyBtn('cs-cells')}</div><div class="scroll"><table class="t"><thead><tr><th>Cell</th><th>a vs R</th><th>n</th><th>CN</th><th>APF</th><th>Examples</th></tr></thead><tbody>${k.cells.map(r => `<tr>${r.map((x, i) => `<td${i > 1 && i < 5 ? ' class="n"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p style="font-size:14px">ρ = nA/(V<sub>C</sub>N<sub>A</sub>) · V<sub>C</sub> = a³ (cubic) · HCP V<sub>C</sub> = (3√3/2)a²c</p></div></div>
  ${CH.map(c => `<div class="panel" id="cs-${c.id}"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">${c.id === 'LCalc' ? 'Calc' : c.id} · ${esc(short(c))} <span class="tag ${c.part === 'exam' ? 'ex' : 'cw'}" style="vertical-align:middle">${c.part === 'exam' ? 'Exam' : 'Coursework'}</span></h3>${copyBtn('cs-' + c.id)}</div>
   ${(c.eqs || []).length ? eqTable(c.eqs) : ''}<ul class="sum">${(c.sum || []).map(s => `<li>${R(s)}</li>`).join('')}</ul><p style="font-size:14px;color:var(--mut)"><b>Data Book:</b> ${esc(c.db || '–')}</p></div>`).join('')}
  </section></div>`, 'Cheat sheet');
}

// ---------- QUIZ ----------
let QZ = null, qSel = new Set();
const allMcq = () => CH.flatMap(c => (c.mcq || []).map((m, i) => ({ id: c.id + ':' + i, ch: c.id, q: m[0], o: m[1], a: m[2], w: m[3] })));
function quiz() {
  if (QZ && QZ.i < QZ.list.length) return quizQ();
  if (QZ && QZ.i >= QZ.list.length) return quizEnd();
  const missN = Object.keys(S.miss).length;
  view(`<div class="wrap qbox"><section class="sec"><h1 style="margin-top:24px">MCQ quiz</h1><p class="lede">${allMcq().length} questions from every lecture. Questions and options are shuffled each time; anything you get wrong is saved for review.</p>
  <h3>Lectures</h3><div class="pick" id="qch"><button data-c="all">All</button><button data-c="exam">Exam topics</button><button data-c="cw">Coursework</button>${CH.map(c => `<button data-c="${c.id}" aria-pressed="${qSel.has(c.id)}">${c.id === 'LCalc' ? 'Calc' : c.id}</button>`).join('')}</div>
  <h3>How many</h3><div class="pick" id="qn">${[10, 20, 40, 0].map(n => `<button data-n="${n}" aria-pressed="${(QZ_N === n)}">${n || 'All'}</button>`).join('')}</div>
  <div class="btns"><button class="btn pri" id="qgo">Start quiz</button>${missN ? `<button class="btn" id="qmiss">Review my ${missN} saved mistakes</button>` : ''}</div></section></div>`, 'Quiz');
  $$('#qch button').forEach(b => b.onclick = () => { const v = b.dataset.c; if (v === 'all') qSel = new Set(CH.map(c => c.id)); else if (v === 'exam') qSel = new Set(CH.filter(c => c.part === 'exam').map(c => c.id)); else if (v === 'cw') qSel = new Set(CH.filter(c => c.part !== 'exam').map(c => c.id)); else qSel.has(v) ? qSel.delete(v) : qSel.add(v); quiz(); });
  $$('#qn button').forEach(b => b.onclick = () => { QZ_N = +b.dataset.n; quiz(); });
  $('#qgo').onclick = () => { let pool = allMcq().filter(m => !qSel.size || qSel.has(m.ch)); pool = shuffle(pool); if (QZ_N) pool = pool.slice(0, QZ_N); startQuiz(pool); };
  if ($('#qmiss')) $('#qmiss').onclick = () => startQuiz(shuffle(allMcq().filter(m => S.miss[m.id])));
}
let QZ_N = 20;
function startQuiz(list) { QZ = { list: list.map(m => ({ ...m, ord: shuffle(m.o.map((_, i) => i)) })), i: 0, right: 0, wrong: [], picked: null }; quizQ(); }
function quizQ() {
  const m = QZ.list[QZ.i], done = QZ.picked !== null;
  view(`<div class="wrap qbox"><section class="sec"><div style="display:flex;justify-content:space-between;margin-top:20px;font-weight:700;color:var(--mut)"><span>Question ${QZ.i + 1} of ${QZ.list.length}</span><span>${QZ.right} correct</span></div><div class="prog"><i style="width:${100 * QZ.i / QZ.list.length}%"></i></div>
  <span class="tag">${m.ch} · ${esc(short(byId[m.ch]))}</span><h2 style="margin-top:12px;font-size:22px">${R(m.q)}</h2>
  <div id="opts">${m.ord.map((oi, k) => `<button class="opt${done ? (oi === m.a ? ' right' : (oi === QZ.picked ? ' wrong' : '')) : ''}" data-o="${oi}"${done ? ' disabled' : ''}><b>${'ABCDEF'[k]}</b><span>${R(m.o[oi])}</span></button>`).join('')}</div>
  ${done ? `<div class="why"><b style="color:${QZ.picked === m.a ? 'var(--ok)' : 'var(--bad)'}">${QZ.picked === m.a ? 'Correct.' : 'Not quite.'}</b> ${R(m.w)}</div><div class="btns"><button class="btn pri" id="qnext">${QZ.i + 1 < QZ.list.length ? 'Next question' : 'See results'}</button><a class="btn" href="#ch-${m.ch}">Open the notes</a></div>` : ''}
  <div class="btns"><button class="btn sm" id="qquit">End quiz</button></div></section></div>`, 'Quiz');
  if (!done) $$('#opts .opt').forEach(b => b.onclick = () => { QZ.picked = +b.dataset.o; if (QZ.picked === m.a) { QZ.right++; delete S.miss[m.id]; } else { QZ.wrong.push(m); S.miss[m.id] = 1; } save(); quizQ(); });
  else { $('#qnext').onclick = () => { QZ.i++; QZ.picked = null; quiz(); }; $('#qnext').focus(); }
  $('#qquit').onclick = () => { QZ.list = QZ.list.slice(0, QZ.i + (done ? 1 : 0)); QZ.i = QZ.list.length; QZ.picked = null; quizEnd(); };
}
function quizEnd() {
  const n = QZ.list.length, pct = n ? Math.round(100 * QZ.right / n) : 0;
  view(`<div class="wrap qbox"><section class="sec"><h1 style="margin-top:24px">Quiz results</h1><div class="score">${QZ.right}/${n}</div><p class="lede">${pct}% · ${pct >= 70 ? 'First-class territory: keep it warm with the mock.' : pct >= 50 ? 'Solid pass level. Work through the mistakes below.' : 'Go back to the notes for the topics below, then retry.'}</p>
  <div class="btns"><button class="btn pri" id="qretry"${QZ.wrong.length ? '' : ' disabled'}>Retry my ${QZ.wrong.length} mistakes</button><button class="btn" id="qnew">New quiz</button></div>
  ${QZ.wrong.length ? `<h2>Review mistakes</h2>${QZ.wrong.map(m => `<div class="mq no"><div class="hd"><span class="tag">${m.ch}</span></div><p><b>${R(m.q)}</b></p><p>Correct answer: <b style="color:var(--ok)">${R(m.o[m.a])}</b></p><div class="why">${R(m.w)}</div><a href="#ch-${m.ch}">Notes for ${m.ch}</a></div>`).join('')}` : ''}</section></div>`, 'Quiz results');
  $('#qretry').onclick = () => startQuiz(shuffle(QZ.wrong));
  $('#qnew').onclick = () => { QZ = null; quiz(); };
}

// ---------- FLASHCARDS ----------
let FC = { deck: 'all', only: false, i: 0, flip: false, order: null };
const cardsOf = d => {
  const out = [];
  CH.forEach(c => { if (d === 'all' || d === c.id) (c.fc || []).forEach((f, i) => out.push({ k: c.id + ':f' + i, ch: c.id, f: f[0], b: f[1] })); });
  if (d === 'gloss' || d === 'all') CH.forEach(c => (c.terms || []).forEach((t, i) => out.push({ k: c.id + ':t' + i, ch: c.id, f: t[0], b: t[1], g: 1 })));
  return out;
};
function cards() {
  let list = cardsOf(FC.deck); if (FC.only) list = list.filter(x => S.cards[x.k] !== 1);
  if (!FC.order || FC.order.length !== list.length) FC.order = list.map((_, i) => i);
  list = FC.order.map(i => list[i]).filter(Boolean);
  if (FC.i >= list.length) FC.i = 0;
  const all = cardsOf(FC.deck), got = all.filter(x => S.cards[x.k] === 1).length, c = list[FC.i];
  view(`<div class="wrap qbox"><section class="sec"><h1 style="margin-top:24px">Flashcards</h1><p class="lede">${got} of ${all.length} in this deck marked Got it. Tap the card to flip; Space flips, arrow keys move.</p>
  <label for="deck" style="font-size:14px;font-weight:600">Deck</label><select id="deck"><option value="all">All lectures + glossary</option><option value="gloss"${FC.deck === 'gloss' ? ' selected' : ''}>Glossary terms only</option>${CH.map(ch => `<option value="${ch.id}"${FC.deck === ch.id ? ' selected' : ''}>${ch.id} · ${esc(short(ch))}</option>`).join('')}</select>
  <div class="pick"><button id="only" aria-pressed="${FC.only}">Still learning only</button><button id="shuf">Shuffle</button><button id="reset">Reset this deck</button></div>
  <div class="prog"><i style="width:${all.length ? 100 * got / all.length : 0}%"></i></div>
  ${c ? `<div class="flip"><button class="fcard${FC.flip ? ' on' : ''}" id="fc" aria-label="Flip card"><div class="fside"><small>${c.ch} · ${c.g ? 'term' : 'card'} ${FC.i + 1}/${list.length}</small>${R(c.f)}</div><div class="fside b"><small>${c.ch}</small><div>${R(c.b)}</div></div></button></div>
  <div class="btns" style="justify-content:center"><button class="btn" id="prev">‹ Prev</button><button class="btn" id="still" style="border-color:var(--cw);color:var(--cw)">Still learning</button><button class="btn pri" id="got">Got it</button><button class="btn" id="next">Next ›</button></div>` : '<div class="panel tint"><p>Nothing left in this view: every card is marked Got it. Turn off “Still learning only” or reset the deck.</p></div>'}
  </section></div>`, 'Flashcards');
  $('#deck').onchange = e => { FC.deck = e.target.value; FC.i = 0; FC.flip = false; FC.order = null; cards(); };
  $('#only').onclick = () => { FC.only = !FC.only; FC.i = 0; FC.order = null; cards(); };
  $('#shuf').onclick = () => { FC.order = shuffle(FC.order); FC.i = 0; FC.flip = false; cards(); };
  $('#reset').onclick = () => { all.forEach(x => delete S.cards[x.k]); save(); cards(); };
  if (!c) return;
  const mv = d => { FC.i = (FC.i + d + list.length) % list.length; FC.flip = false; cards(); };
  $('#fc').onclick = () => { FC.flip = !FC.flip; $('#fc').classList.toggle('on', FC.flip); };
  $('#prev').onclick = () => mv(-1); $('#next').onclick = () => mv(1);
  const rate = v => { S.cards[c.k] = v; save(); if (FC.only && v === 1) { FC.order = null; FC.flip = false; cards(); } else mv(1); };
  $('#got').onclick = () => rate(1); $('#still').onclick = () => rate(2);
}
document.addEventListener('keydown', e => {
  if (!$('#lb').hidden) { if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); return; }
  if (!$('#fc') || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === ' ') { e.preventDefault(); $('#fc').click(); } if (e.key === 'ArrowRight') $('#next').click(); if (e.key === 'ArrowLeft') $('#prev').click();
});

// ---------- MOCK ----------
const mk = () => (S.mock = S.mock || {}, S.mock);
function mock() {
  const M = ES.mock, st = mk(), ans = st.a || {}, marked = !!st.done, self = st.self || {};
  let auto = 0, selfM = 0;
  const res = M.qs.map(q => {
    const k = q.s + q.n, v = ans[k];
    if (q.t === 'text') { if (self[k]) selfM += q.m; return self[k] ? 1 : 0; }
    const pick = (v || []).slice().sort().join(), want = q.a.slice().sort().join(); const ok = pick === want; if (ok) auto += q.m; return ok ? 1 : 0;
  });
  const tot = M.qs.reduce((n, q) => n + q.m, 0);
  view(`<div class="wrap read"><section class="sec"><h1 style="margin-top:24px">${esc(M.title)}</h1><p class="lede">${esc(M.meta)}</p>
  <details><summary>See the original mock paper pages (for the figures)</summary><div class="in"><div class="strip">${[...Array(16)].map((_, i) => `<figure><button class="zoom" data-img="img/Mock2027_p${pad(i + 1)}.jpg" data-cap="Mock paper page ${i + 1}"><img src="img/Mock2027_p${pad(i + 1)}.jpg" loading="lazy" alt="Mock paper page ${i + 1}"></button><figcaption>Page ${i + 1}</figcaption></figure>`).join('')}</div></div></details>
  ${marked ? `<div class="panel tint"><div class="score">${auto + selfM}/${tot}</div><p>${auto} auto-marked + ${selfM} self-marked on typed answers. Check each working below; tick typed answers you got right.</p></div>` : ''}
  ${['A', 'B'].map(sec => `<h2>Section ${sec}</h2>${M.qs.filter(q => q.s === sec).map(q => { const k = q.s + q.n, v = ans[k] || [], i = M.qs.indexOf(q), ok = res[i];
    const inp = q.t === 'text' ? `<input type="text" id="m-${k}" data-k="${k}" value="${esc(v[0] || '')}" placeholder="Your answer">` : q.o.map((o, j) => `<label><input type="${q.t === 'one' ? 'radio' : 'checkbox'}" name="m-${k}" data-k="${k}" value="${j}"${v.includes(j) ? ' checked' : ''}${marked ? ' disabled' : ''}><span>${R(o)}</span></label>`).join('');
    return `<div class="mq${marked ? (ok ? ' ok' : ' no') : ''}"><div class="hd"><span>${sec}${q.n}</span><span>${q.m} mark${q.m > 1 ? 's' : ''}</span><a class="tag" href="#ch-${q.ch}">${q.ch}</a>${q.t === 'many' || q.t === 'one2' ? '<span>select all that apply</span>' : ''}</div><p><b>${R(q.q)}</b></p>${inp}
    ${marked ? `<div class="why"><b>Answer:</b> ${q.t === 'text' ? R(q.a.join('; ')) : q.a.map(j => R(q.o[j])).join(' · ')}<br>${R(q.w)}${q.t === 'text' ? `<br><label style="padding-left:0"><input type="checkbox" data-self="${k}"${self[k] ? ' checked' : ''}><span>I got this right</span></label>` : ''}</div>` : ''}</div>`; }).join('')}`).join('')}
  <div class="sticky"><button class="btn pri" id="mmark">${marked ? 'Marked ✓' : 'Mark my answers'}</button><button class="btn" id="mreset">Start again</button><span style="color:var(--mut);font-size:14px">${Object.keys(ans).length} of ${M.qs.length} answered · saved on this device</span></div></section></div>`, 'Mock exam');
  $$('.mq input[data-k]').forEach(el => el.onchange = () => { const k = el.dataset.k; st.a = st.a || {}; if (el.type === 'text') st.a[k] = [el.value]; else st.a[k] = $$(`input[name="m-${k}"]:checked`).map(x => +x.value); save(); });
  $$('input[data-self]').forEach(el => el.onchange = () => { st.self = st.self || {}; st.self[el.dataset.self] = el.checked; save(); const y = scrollY; mock(); scrollTo(0, y); });
  $('#mmark').onclick = () => { st.done = true; save(); mock(); };
  $('#mreset').onclick = () => { S.mock = {}; save(); mock(); scrollTo(0, 0); };
}

// ---------- PAPERS ----------
function papers() {
  view(`<div class="wrap"><section class="sec"><h1 style="margin-top:24px">Past papers</h1><p class="lede">Every question solved with a full mark scheme. Use them as predictors alongside the mock.</p>
  <div class="grid">${ES.papers.map(p => `<a class="card" href="#paper-${p.id}"><div class="ph"><img src="img/${p.pages[0]}" loading="lazy" alt="" style="object-fit:cover;object-position:top"><span class="badge">${p.qs.length} questions</span></div><h3>${esc(p.title)}</h3><p>${esc(p.meta)}</p></a>`).join('')}
  <a class="card" href="#mock"><div class="ph"><img src="img/Mock2027_p01.jpg" loading="lazy" alt="" style="object-fit:cover;object-position:top"><span class="badge">41 questions</span></div><h3>Mock 2026–27 (interactive)</h3><p>Auto-marked, with workings</p></a></div></section></div>`, 'Past papers');
}
function paper(id) {
  const p = ES.papers.find(x => x.id === id); if (!p) return papers();
  view(`<div class="wrap read"><section class="sec"><div class="crumb" style="margin-top:20px"><a href="#papers">Past papers</a></div><h1>${esc(p.title)}</h1><p class="lede">${esc(p.meta)}</p><div class="note" style="font-size:15px">${p.note}</div>
  <details><summary>Original paper pages (${p.pages.length})</summary><div class="in"><div class="strip">${p.pages.map((g, i) => `<figure><button class="zoom" data-img="img/${g}" data-cap="${esc(p.title)} page ${i + 2}"><img src="img/${g}" loading="lazy" alt="Page ${i + 2}"></button><figcaption>Page ${i + 2}</figcaption></figure>`).join('')}</div></div></details>
  <div class="btns"><button class="btn sm" id="openall">Open all mark schemes</button></div>
  ${p.qs.map(q => `<div class="mq"><div class="hd"><span>${esc(q.n)}</span><span>${q.marks} marks</span><span class="tag">${esc(q.topic)}</span></div><p><b>${R(q.q)}</b></p><details><summary>Mark scheme</summary><div class="in">${R(q.a)}</div></details></div>`).join('')}</section></div>`, p.title);
  $('#openall').onclick = () => $$('details').forEach(d => d.open = true);
}

// ---------- LABS ----------
const LABS = [
  { id: 'cell', t: 'Unit cell and density', f: [['type', 'Structure', 'FCC', 'sel', ['SC', 'BCC', 'FCC', 'HCP']], ['R', 'Atomic radius R (nm)', 0.125], ['A', 'Atomic weight A (g/mol)', 58.69]],
    run: v => { const R = +v.R, A = +v.A, t = v.type; const n = { SC: 1, BCC: 2, FCC: 4, HCP: 6 }[t]; const a = t === 'SC' ? 2 * R : t === 'BCC' ? 4 * R / Math.sqrt(3) : t === 'FCC' ? 2 * R * Math.SQRT2 : 2 * R; const c = 1.633 * a; const Vnm = t === 'HCP' ? 1.5 * Math.sqrt(3) * a * a * c : a ** 3; const V = Vnm * 1e-21; const rho = n * A / (V * 6.023e23); const apf = n * 4 / 3 * Math.PI * R ** 3 / Vnm;
      return `<div class="k">ρ = ${fmt(rho)} g/cm³</div>n = ${n} · a = ${fmt(a)} nm${t === 'HCP' ? ` · c = ${fmt(c)} nm` : ''} · V<sub>C</sub> = ${fmt(V)} cm³ · APF = ${apf.toFixed(2)}<br><small>ρ = nA/(V<sub>C</sub>N<sub>A</sub>); 1 nm³ = 10⁻²¹ cm³. Default: nickel, 8.82 g/cm³.</small>${ES.dg['cube-' + t.toLowerCase()] ? ES.dg['cube-' + t.toLowerCase()]() : ES.dg.hcp()}`; } },
  { id: 'tens', t: 'Tensile test', f: [['F', 'Load F (N)', 45000], ['d0', 'Original diameter d₀ (mm)', 12.8], ['L0', 'Gauge length L₀ (mm)', 50], ['L', 'Length under load L (mm)', 50.1], ['df', 'Final diameter at fracture (mm, optional)', 8]],
    run: v => { const A0 = Math.PI * v.d0 ** 2 / 4, s = v.F / A0, e = (v.L - v.L0) / v.L0, Af = Math.PI * v.df ** 2 / 4; return `<div class="k">σ = ${fmt(s)} MPa</div>A₀ = ${fmt(A0)} mm² · ε = ${fmt(e)} · E (if elastic) = ${fmt(s / e / 1000)} GPa<br>σ<sub>T</sub> = σ(1+ε) = ${fmt(s * (1 + e))} MPa · ε<sub>T</sub> = ln(1+ε) = ${fmt(Math.log(1 + e))}${v.df > 0 ? `<br>%RA = ${fmt(100 * (A0 - Af) / A0)} %` : ''}<br><small>Use A₀ = πd₀²/4 (not πd₀). 1 N/mm² = 1 MPa.</small>`; } },
  { id: 'hp', t: 'Hall–Petch grain size', f: [['s0', 'σ₀ (MPa)', 25], ['ky', 'k_y (MPa·mm^½)', 12.5], ['d', 'Grain diameter d (mm)', 0.0065]],
    run: v => { const sy = +v.s0 + v.ky / Math.sqrt(v.d); return `<div class="k">σ<sub>y</sub> = ${fmt(sy)} MPa</div>d<sup>−½</sup> = ${fmt(1 / Math.sqrt(v.d))} mm<sup>−½</sup><br><small>σ<sub>y</sub> = σ₀ + k<sub>y</sub>d<sup>−½</sup>. Smaller grains → more boundaries → stronger. Defaults: 70Cu–30Zn brass.</small>`; } },
  { id: 'frac', t: 'Fracture toughness check', f: [['K', 'K_Ic (MPa√m)', 40], ['Y', 'Geometry factor Y', 1], ['s', 'Applied stress σ (MPa)', 300], ['a', 'Crack length a (mm; half-length if internal)', 2]],
    run: v => { const a = v.a / 1000, sc = v.K / (v.Y * Math.sqrt(Math.PI * a)), ac = (1 / Math.PI) * (v.K / (v.Y * v.s)) ** 2, K = v.Y * v.s * Math.sqrt(Math.PI * a); const ok = K < v.K; return `<div class="k">σ<sub>c</sub> = ${fmt(sc)} MPa</div>K applied = Yσ√(πa) = ${fmt(K)} MPa√m · a<sub>c</sub> = ${fmt(ac * 1000)} mm<br><span class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Safe: K < K_Ic, no fast fracture.' : 'Fails: K ≥ K_Ic, fast fracture.'}</span><br><small>Convert a to metres. Internal crack of length 2a → use a = half.</small>`; } },
  { id: 'vac', t: 'Equilibrium vacancies', f: [['rho', 'Density ρ (g/cm³)', 8.4], ['A', 'Atomic weight A (g/mol)', 63.5], ['Q', 'Q_v (eV/atom)', 0.9], ['T', 'Temperature (°C)', 1000]],
    run: v => { const N = 6.023e23 * v.rho / v.A * 1e6, Tk = +v.T + 273, Nv = N * Math.exp(-v.Q / (8.62e-5 * Tk)); return `<div class="k">N<sub>v</sub> = ${fmt(Nv)} m⁻³</div>N = N<sub>A</sub>ρ/A = ${fmt(N)} atoms/m³ · T = ${Tk} K · N<sub>v</sub>/N = ${fmt(Nv / N)}<br><small>N<sub>v</sub> = N exp(−Q<sub>v</sub>/kT), k = 8.62×10⁻⁵ eV/K. ×10⁶ converts cm⁻³ to m⁻³. Defaults: copper at 1000 °C.</small>`; } },
  { id: 'kt', t: 'Stress concentration at a crack tip', f: [['s0', 'Nominal stress σ₀ (MPa)', 100], ['a', 'Crack length a (mm; half if internal)', 0.5], ['r', 'Tip radius ρ_t (mm)', 0.005]],
    run: v => { const sm = 2 * v.s0 * Math.sqrt(v.a / v.r); return `<div class="k">σ<sub>m</sub> = ${fmt(sm)} MPa</div>K<sub>t</sub> = σ<sub>m</sub>/σ₀ = ${fmt(sm / v.s0)} (dimensionless)<br><small>σ<sub>m</sub> = 2σ₀√(a/ρ<sub>t</sub>); a and ρ<sub>t</sub> in the same units.</small>`; } },
  { id: 'comp', t: 'Composite rule of mixtures', f: [['Ef', 'Fibre E_f (GPa)', 69], ['Em', 'Matrix E_m (GPa)', 3.4], ['Vf', 'Fibre volume fraction V_f', 0.4], ['rf', 'Fibre density (kg/m³)', 2550], ['rm', 'Matrix density (kg/m³)', 1200]],
    run: v => { const Vm = 1 - v.Vf, El = v.Em * Vm + v.Ef * v.Vf, Et = v.Em * v.Ef / (Vm * v.Ef + v.Vf * v.Em), rho = v.rm * Vm + v.rf * v.Vf; return `<div class="k">E<sub>∥</sub> = ${fmt(El)} GPa</div>E<sub>⊥</sub> = ${fmt(Et)} GPa · ρ<sub>c</sub> = ${fmt(rho)} kg/m³<br><small>Iso-strain (along fibres) E = E<sub>m</sub>V<sub>m</sub> + E<sub>f</sub>V<sub>f</sub>; iso-stress (across) 1/E = V<sub>m</sub>/E<sub>m</sub> + V<sub>f</sub>/E<sub>f</sub>. Defaults: glass/polyester.</small>`; } },
  { id: 'lever', t: 'Lever rule (two-phase region)', f: [['C0', 'Overall composition C₀ (wt%)', 40], ['Ca', 'Phase α composition C_α (wt%)', 18.3], ['Cb', 'Phase β (or L) composition (wt%)', 97.8]],
    run: v => { const Wa = (v.Cb - v.C0) / (v.Cb - v.Ca); return `<div class="k">W<sub>α</sub> = ${fmt(Wa)}</div>W<sub>β</sub> = ${fmt(1 - Wa)}<br><small>W<sub>α</sub> = (C<sub>β</sub> − C₀)/(C<sub>β</sub> − C<sub>α</sub>): the arm opposite the phase. Defaults: Pb–Sn at 40 wt% Sn just below the eutectic.</small>`; } }
];
function labs() {
  view(`<div class="wrap"><section class="sec"><h1 style="margin-top:24px">Labs</h1><p class="lede">Live calculators for every calculation type in the course. Each opens on a worked example from the notes; change any input and the result updates. Use them to check answers, not to replace the method.</p>
  <div class="labs">${LABS.map(L => `<div class="lab" id="lab-${L.id}"><h3>${L.t}</h3><div class="in">${L.f.map(([k, n, d, o, opts]) => `<div><label for="${L.id}-${k}">${n}</label>${o === 'sel' ? `<select id="${L.id}-${k}" data-k="${k}">${opts.map(x => `<option${x === d ? ' selected' : ''}>${x}</option>`).join('')}</select>` : `<input type="number" step="any" id="${L.id}-${k}" data-k="${k}" value="${d}">`}</div>`).join('')}</div><div class="res" id="r-${L.id}"></div></div>`).join('')}</div></section></div>`, 'Labs');
  LABS.forEach(L => { const box = $('#lab-' + L.id); const go = () => { const v = {}; $$('[data-k]', box).forEach(e => v[e.dataset.k] = e.tagName === 'SELECT' ? e.value : +e.value); $('#r-' + L.id).innerHTML = L.run(v); }; box.addEventListener('input', go); go(); });
}

// ---------- REFERENCE ----------
let refTab = 'gloss', gq = '';
function ref() {
  const tabs = [['gloss', 'Glossary'], ['formulas', 'All formulas'], ['fix', 'Corrections'], ['src', 'Source index'], ['db', 'Data Book'], ['print', 'Printable PDFs']];
  let body = '';
  if (refTab === 'gloss') { const t = CH.flatMap(c => (c.terms || []).map(([a, b]) => ({ a, b, c: c.id }))).sort((x, y) => strip(x.a).localeCompare(strip(y.a))); const f = t.filter(x => !gq || strip(x.a + ' ' + x.b).toLowerCase().includes(gq.toLowerCase())); body = `<input type="text" id="gq" placeholder="Filter ${t.length} terms" value="${esc(gq)}"><p style="color:var(--mut)">${f.length} terms</p><div class="terms">${f.map(x => `<div><b>${x.a}</b>${R(x.b)}<br><a href="#ch-${x.c}" style="font-size:13px">${x.c}</a></div>`).join('')}</div>`; }
  if (refTab === 'formulas') body = CH.filter(c => (c.eqs || []).length).map(c => `<h3>${c.id} · ${esc(short(c))}</h3>${eqTable(c.eqs)}`).join('');
  if (refTab === 'fix') body = `<p class="lede">Places where a slide, the mock or a file label is wrong or ambiguous, and the value this guide uses.</p><div class="scroll"><table class="stack t"><thead><tr><th>Where</th><th>On the source</th><th>Correct</th></tr></thead><tbody>${ES.corrections.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>`;
  if (refTab === 'src') body = `<p class="lede">Every source file and where it is used in this guide.</p><div class="scroll"><table class="stack t"><thead><tr><th>Source</th><th>Slides</th><th>Covered in</th><th>Slides shown in the notes</th></tr></thead><tbody>${Object.keys(SLIDES).map(k => { const used = Object.keys(CAP).filter(x => x.startsWith(k + ':')).map(x => +x.split(':')[1]).sort((a, b) => a - b); return `<tr><td><b>${k === 'LCalc' ? 'Calculations workshop' : 'Lecture ' + k.slice(1)}</b></td><td class="n">${SLIDES[k]}</td><td><a href="#ch-${owner(k)}">${owner(k)}</a></td><td>${used.join(', ') || 'text only'} · <a href="#slides-${k}">gallery</a></td></tr>`; }).join('')}
   <tr><td><b>Exam 2018</b></td><td></td><td><a href="#paper-p2018">Past papers</a></td><td>all questions solved</td></tr><tr><td><b>Exam 2019</b></td><td></td><td><a href="#paper-p2019">Past papers</a></td><td>all questions solved</td></tr><tr><td><b>Exam "2020"</b></td><td></td><td><a href="#paper-p2020">Past papers</a></td><td>cover says January 2019 (alternative paper)</td></tr><tr><td><b>Mock 2026–27</b></td><td></td><td><a href="#mock">Mock exam</a></td><td>41 questions, keyed</td></tr></tbody></table></div>`;
  if (refTab === 'db') body = `<div class="db"><b>Engineering Data Book (8th ed.) not supplied yet.</b> The list below says which tables each lecture needs. Page numbers go here once the booklet is uploaded.</div><div class="scroll"><table class="stack t"><thead><tr><th>Lecture</th><th>Data Book use</th><th>Page</th></tr></thead><tbody>${CH.map(c => `<tr><td><b>${c.id}</b> ${esc(short(c))}</td><td>${esc(c.db || '–')}</td><td>to add</td></tr>`).join('')}</tbody></table></div>`;
  if (refTab === 'print') body = `<p class="lede">The same four documents are saved as PDFs in the <b>ES195_Complete_Study_Guide/PDF</b> folder on your laptop. These views show their full content with every answer open.</p><div class="cat">${[['print-notes', 'Study notes', 'All chapters, expanded'], ['print-exercises', 'Exercises + mark schemes', 'Levels 1–5'], ['print-exams', 'Exam papers + mark schemes', 'Mock and past papers'], ['print-cheat', 'Cheat sheet', 'Open-book formula sheet']].map(([h, n, s]) => `<a href="#${h}">${ico('papers')}<span>${n}<small>${s}</small></span></a>`).join('')}</div>`;
  view(`<div class="wrap"><section class="sec"><h1 style="margin-top:24px">Reference</h1><div class="pick" id="rt">${tabs.map(([k, n]) => `<button data-t="${k}" aria-pressed="${refTab === k}">${n}</button>`).join('')}</div>${body}</section></div>`, 'Reference');
  $$('#rt button').forEach(b => b.onclick = () => { refTab = b.dataset.t; ref(); });
  if ($('#gq')) { const g = $('#gq'); g.oninput = () => { gq = g.value; ref(); const n = $('#gq'); n.focus(); n.setSelectionRange(gq.length, gq.length); }; }
}

// ---------- SLIDES ----------
function slides() {
  view(`<div class="wrap"><section class="sec"><h1 style="margin-top:24px">Slide gallery</h1><p class="lede">Every slide of every lecture, labelled with what it shows. Slides used in the notes also carry their caption in bold. Tap a slide to enlarge it; arrow keys move between slides.</p>
  <div class="grid">${Object.keys(SLIDES).map(k => { const c = byId[owner(k)]; return `<a class="card" href="#slides-${k}"><div class="ph"><img src="${slideSrc(k, 1)}" loading="lazy" alt=""><span class="badge">${SLIDES[k]} slides</span></div><h3>${k === 'LCalc' ? 'Calculations workshop' : k + ' · ' + esc(SLIDENAME[k] || short(c))}</h3><p>Week ${c.wk}</p></a>`; }).join('')}</div></section></div>`, 'Slides');
}
function deck(k) {
  if (!SLIDES[k]) return slides();
  const c = byId[owner(k)];
  view(`<div class="wrap"><section class="sec"><div class="crumb" style="margin-top:20px"><a href="#slides">Slides</a></div><h1>${k === 'LCalc' ? 'Calculations workshop' : k + ' · ' + esc(SLIDENAME[k] || short(c))}</h1><div class="btns"><a class="btn pri" href="#ch-${c.id}">Read the notes</a></div>
  <div class="thumbs" style="margin-top:16px">${[...Array(SLIDES[k])].map((_, i) => { const cap = CAP[k + ':' + (i + 1)]; return `<figure><button class="zoom" data-k="${k}" data-p="${i + 1}"><img src="${slideSrc(k, i + 1)}" loading="lazy" alt="${k} slide ${i + 1}"></button><figcaption><span class="src">${k === 'LCalc' ? 'Calc' : k} · ${i + 1}</span>${cap ? '<b>' + esc(cap.c) + '</b> ' : ''}${SN(k, i + 1) ? esc(SN(k, i + 1)) : ''}</figcaption></figure>`; }).join('')}</div></section></div>`, k + ' slides');
}
function cases() {
  view(`<div class="wrap"><section class="sec"><h1 style="margin-top:24px">WMG case studies</h1><p class="lede">The worked selection problems from the WMG lectures (weeks 1–3). Exam case-study questions reuse this method: translate, screen, rank, document.</p>
  <div class="two">${ES.wmg.map(w => { const [k, p] = w.s.split(':'); return `<div class="panel"><figure class="fig-s" style="margin-top:0"><button class="zoom" data-k="${k}" data-p="${+p}"><img src="${slideSrc(k, +p)}" loading="lazy" alt=""></button><figcaption><span class="src">${k} · slide ${+p}</span>${esc(w.t)}</figcaption></figure><h3 style="margin-top:6px">${esc(w.t)}</h3><p>${w.p}</p><a href="#ch-${w.ch}">Full method in ${w.ch}</a></div>`; }).join('')}</div></section></div>`, 'Case studies');
}

// ---------- SEARCH ----------
let IDX = null, SQ = '', FIND = '';
function buildIdx() {
  IDX = [];
  CH.forEach(c => {
    const nm = `${c.id} · ${short(c)}`;
    IDX.push({ k: 'Lecture', t: c.title, s: strip(c.why + ' ' + c.plain), r: 'ch-' + c.id });
    String(c.body).split(/(?=<h3)/).forEach(part => { const h = /<h3[^>]*>([\s\S]*?)<\/h3>/.exec(part); IDX.push({ k: 'Notes', t: nm + (h ? ' › ' + strip(h[1]) : ''), s: strip(part), r: 'ch-' + c.id }); });
    (c.terms || []).forEach(([a, b]) => IDX.push({ k: 'Term', t: strip(a), s: strip(b), r: 'ch-' + c.id, f: strip(a) }));
    (c.eqs || []).forEach(([a, b, n]) => IDX.push({ k: 'Formula', t: strip(a), s: strip(b + ' ' + (n || '')), r: 'ch-' + c.id, f: strip(a) }));
    (c.ex || []).forEach(e => IDX.push({ k: 'Worked example', t: nm + ' › ' + strip(e.t), s: strip(e.q + ' ' + e.a), r: 'ch-' + c.id, f: strip(e.t) }));
    (c.pr || []).forEach(p => IDX.push({ k: 'Practice', t: nm + ' › L' + p[0], s: strip(p[1] + ' ' + p[2]), r: 'ch-' + c.id }));
    (c.mcq || []).forEach(m => IDX.push({ k: 'MCQ', t: nm, s: strip(m[0] + ' ' + m[3]), r: 'quiz' }));
  });
  ES.papers.forEach(p => p.qs.forEach(q => IDX.push({ k: 'Past paper', t: p.title + ' › ' + q.n, s: strip(q.q + ' ' + q.a), r: 'paper-' + p.id, f: q.n })));
  ES.mock.qs.forEach(q => IDX.push({ k: 'Mock', t: 'Mock ' + q.s + q.n, s: strip(q.q + ' ' + q.w), r: 'mock' }));
  ES.l5.forEach(x => IDX.push({ k: 'Exercise L5', t: x.t, s: strip(x.q + ' ' + x.a), r: 'exercises' }));
  Object.entries(ES.sn || {}).forEach(([k, pg]) => Object.entries(pg).forEach(([p, s]) => IDX.push({ k: 'Slide', t: `${k} slide ${p}`, s: SN(k, p), r: 'slides-' + k })));
  ES.corrections.forEach(([a, b, c]) => IDX.push({ k: 'Correction', t: strip(a), s: strip(b + ' → ' + c), r: 'ref' }));
}
function search() {
  if (!IDX) buildIdx();
  const words = SQ.toLowerCase().split(/\s+/).filter(w => w.length > 1);
  const hits = words.length ? IDX.map(x => { const T = x.t.toLowerCase(), Sx = x.s.toLowerCase(); if (!words.every(w => T.includes(w) || Sx.includes(w))) return null; return { x, sc: words.reduce((n, w) => n + (T.includes(w) ? 3 : 0) + (x.k === 'Term' || x.k === 'Formula' ? 1 : 0), 0) }; }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 120) : [];
  const snip = s => { const lo = s.toLowerCase(), i = Math.max(0, lo.indexOf(words[0]) - 60); let t = esc((i ? '…' : '') + s.slice(i, i + 220) + (s.length > i + 220 ? '…' : '')); words.forEach(w => t = t.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>')); return t; };
  view(`<div class="wrap read"><section class="sec"><h1 style="margin-top:24px">Search</h1><p class="lede">${words.length ? `${hits.length} results for “${esc(SQ)}”` : 'Type in the search bar at the top: try “Hall-Petch”, “APF”, “vacancies”, “fatigue”, “Ashby”.'}</p>
  ${hits.map(({ x }) => `<a class="hit" href="#${x.r}" data-find="${esc(x.f || words[0] || '')}"><span class="tag">${x.k}</span><h4>${esc(x.t)}</h4><p>${snip(x.s)}</p></a>`).join('')}</section></div>`, 'Search');
}

// ---------- PRINT VIEWS ----------
function printView(kind) {
  document.body.classList.add('print');
  let h = '';
  const exOpen = (e, i) => exHTML(e, i, '', false);
  const prOpen = ([l, q, a]) => `<div class="wx"><p><span class="lv lv${l}">L${l}</span> <b>${R(q)}</b></p><div class="ans">${R(a)}</div></div>`;
  if (kind === 'notes') h = `<h1>ES195 Materials for Engineering · Complete study notes</h1><p class="lede">Term 1, weeks 1–10 · exam 12 January 2027 · every lecture with labelled slides, diagrams, formulas, worked examples and practice with answers.</p>` + CH.map(c => `<article class="chapter"><h1 style="margin-top:30px">${c.id === 'LCalc' ? 'Calculations workshop' : c.id} · ${esc(c.title)}</h1><p class="ms">${esc(c.ms || '')} · Week ${c.wk} · ${c.part === 'exam' ? 'Exam topic' : 'Coursework (case-study use)'}</p>
    <h2>Why it matters</h2><p>${R(c.why)}</p><h2>Learning objectives</h2><ul>${(c.obj || []).map(o => `<li>${R(o)}</li>`).join('')}</ul><h2>In plain words</h2><p>${R(c.plain)}</p><div class="tip"><b>Analogy.</b> ${R(c.analogy)}</div><h2>Full notes</h2>${R(c.body)}
    <h2>Key terms</h2><div class="terms">${(c.terms || []).map(([t, d]) => `<div><b>${t}</b>${R(d)}</div>`).join('')}</div>${(c.eqs || []).length ? '<h2>Formulas</h2>' + eqTable(c.eqs) : ''}
    <h2>Worked examples</h2>${(c.ex || []).map(exOpen).join('')}<h2>Common mistakes</h2><ul>${(c.err || []).map(e => `<li>${R(e)}</li>`).join('')}</ul><h2>Summary</h2><ul>${(c.sum || []).map(e => `<li>${R(e)}</li>`).join('')}</ul>
    <h2>Practice with answers</h2>${(c.pr || []).map(prOpen).join('')}<h2>Data Book</h2>${dbBox(c)}</article>`).join('');
  if (kind === 'exercises') h = `<h1>ES195 · Exercise bank with mark schemes</h1>` + [1, 2, 3, 4].map(l => `<article class="chapter"><h1>Level ${l} · ${['', 'Recall', 'Understand', 'Apply', 'Exam-style'][l]}</h1>${CH.map(c => { const p = (c.pr || []).filter(x => x[0] === l); return p.length ? `<h3>${c.id} · ${esc(short(c))}</h3>${p.map(prOpen).join('')}` : ''; }).join('')}</article>`).join('') + `<article class="chapter"><h1>Level 5 · Multi-topic challenges</h1>${ES.l5.map(x => `<div class="wx"><h4>${x.t} [${x.m} marks] · ${x.ch.join(', ')}</h4><div class="q">${R(x.q)}</div><div class="ans">${R(x.a)}</div></div>`).join('')}</article>` + `<article class="chapter"><h1>All worked examples</h1>${CH.map(c => (c.ex || []).length ? `<h3>${c.id} · ${esc(short(c))}</h3>${c.ex.map(exOpen).join('')}` : '').join('')}</article>`;
  if (kind === 'exams') { const M = ES.mock; h = `<h1>ES195 · Exam papers with mark schemes</h1><article class="chapter"><h1>${esc(M.title)}</h1><p>${esc(M.meta)}</p>${M.qs.map(q => `<div class="mq"><div class="hd"><span>${q.s}${q.n}</span><span>${q.m} mark${q.m > 1 ? 's' : ''}</span><span class="tag">${q.ch}</span></div><p><b>${R(q.q)}</b></p>${q.o.length ? `<ol type="A">${q.o.map(o => `<li>${R(o)}</li>`).join('')}</ol>` : ''}<div class="why"><b>Answer:</b> ${q.t === 'text' ? R(q.a.join('; ')) : q.a.map(j => 'ABCDEF'[j] + ' ' + R(q.o[j])).join(' · ')}<br>${R(q.w)}</div></div>`).join('')}</article>` + ES.papers.map(p => `<article class="chapter"><h1>${esc(p.title)}</h1><p>${esc(p.meta)}</p><div class="note">${p.note}</div>${p.qs.map(q => `<div class="mq"><div class="hd"><span>${esc(q.n)}</span><span>${q.marks} marks</span><span class="tag">${esc(q.topic)}</span></div><p><b>${R(q.q)}</b></p><div class="why">${R(q.a)}</div></div>`).join('')}</article>`).join(''); }
  if (kind === 'cheat') { cheat(); document.body.classList.add('print'); return; }
  view(`<div class="wrap read">${h}</div>`, 'Print');
  $$('img[loading=lazy]').forEach(i => i.loading = 'eager');
}

// ---------- events ----------
let LBL = [], LBI = 0;
const openLb = (list, i) => { LBL = list; LBI = i; showLb(); $('#lb').hidden = false; $('#lbx').focus(); };
const showLb = () => { const x = LBL[LBI]; $('#lbi').src = IMG(x.src); $('#lbi').alt = x.cap; $('#lbc').textContent = x.cap + (LBL.length > 1 ? `  (${LBI + 1}/${LBL.length})` : ''); };
const lbStep = d => { LBI = (LBI + d + LBL.length) % LBL.length; showLb(); };
const closeLb = () => { $('#lb').hidden = true; $('#lbi').src = ''; };
$('#lbx').onclick = closeLb; $('#lbp').onclick = () => lbStep(-1); $('#lbn').onclick = () => lbStep(1);
$('#lb').onclick = e => { if (e.target.id === 'lb') closeLb(); };
document.addEventListener('click', e => {
  const z = e.target.closest('.zoom');
  if (z) { e.preventDefault(); const all = $$('.zoom'); const list = all.map(b => b.dataset.img ? { src: b.dataset.img, cap: b.dataset.cap } : { src: slideSrc(b.dataset.k, +b.dataset.p), cap: `${b.dataset.k} · slide ${b.dataset.p}${CAP[b.dataset.k + ':' + b.dataset.p] ? ' · ' + CAP[b.dataset.k + ':' + b.dataset.p].c : (SN(b.dataset.k, b.dataset.p) ? ' · ' + SN(b.dataset.k, b.dataset.p) : '')}` }); openLb(list, all.indexOf(z)); return; }
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); const t = document.getElementById(g.dataset.go); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
  const qz = e.target.closest('[data-quiz]'); if (qz) { QZ = null; qSel = new Set([qz.dataset.quiz]); QZ_N = 0; }
  const dk = e.target.closest('[data-deck]'); if (dk) { FC = { deck: dk.dataset.deck, only: false, i: 0, flip: false, order: null }; }
  const f = e.target.closest('[data-find]'); if (f) FIND = f.dataset.find;
  const cp = e.target.closest('[data-copy]'); if (cp) { const el = document.getElementById(cp.dataset.copy); const txt = el ? el.innerText.replace(/^Copy\s*/m, '') : ''; try { navigator.clipboard.writeText(txt).then(() => { cp.textContent = 'Copied'; setTimeout(() => cp.textContent = 'Copy', 1500); }, () => { cp.textContent = 'Copy blocked'; }); } catch (err) { cp.textContent = 'Copy blocked'; } }
  const st = e.target.closest('[data-step]'); if (st) { const box = st.closest('.wx'); const h = $$('ol.sx li.hide', box); if (h.length) h[0].classList.remove('hide'); else { $('.ans', box).classList.remove('hide'); st.closest('.btns').remove(); } return; }
  const sa = e.target.closest('[data-all]'); if (sa) { const box = sa.closest('.wx'); $$('.hide', box).forEach(x => x.classList.remove('hide')); sa.closest('.btns').remove(); }
});
let sT;
$('#q').addEventListener('input', e => { clearTimeout(sT); sT = setTimeout(() => { SQ = e.target.value.trim(); if (location.hash !== '#search') location.hash = 'search'; else search(); }, 220); });

// ---------- router ----------
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  document.body.classList.remove('print');
  $$('#chips a').forEach(a => a.classList.toggle('on', h === a.dataset.k || h.startsWith(a.dataset.k + '-') || (a.dataset.k === 'notes' && h.startsWith('ch-')) || (a.dataset.k === 'papers' && h.startsWith('paper-'))));
  if (h.startsWith('ch-')) chapter(h.slice(3));
  else if (h.startsWith('paper-')) paper(h.slice(6));
  else if (h.startsWith('slides-')) deck(h.slice(7));
  else if (h.startsWith('print-')) printView(h.slice(6));
  else ({ home, notes, examples, exercises, cheat, quiz, cards, mock, papers, labs, ref, slides, cases, search }[h] || home)();
  const top = $('#top'); document.documentElement.style.setProperty('--hh', (top ? top.offsetHeight : 120) + 'px');
  if (FIND) { const w = FIND.toLowerCase(); FIND = ''; const el = $$('#main h2,#main h3,#main h4,#main .terms div,#main td,#main p,#main li,#main summary').find(x => x.textContent.toLowerCase().includes(w)); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); const d = el.closest('details'); if (d) d.open = true; } else scrollTo(0, 0); }
  else scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
}
