/* Original diagrams drawn as SVG (no copyrighted art). ES.dg[key]() returns an SVG string. */
window.ES = window.ES || {};
{
const S = (vb, inner, label) => `<svg class="dg" viewBox="${vb}" role="img" aria-label="${label}">${inner}</svg>`;
const T = (x, y, s, cls = '', anc = 'middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anc}">${s}</text>`;
const L = (x1, y1, x2, y2, cls = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const C = (x, y, r, cls = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const P = (d, cls = '') => `<path d="${d}" class="${cls}"/>`;
const arrowDefs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahf"/></marker><radialGradient id="atom" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" class="atomA"/><stop offset="1" class="atomB"/></radialGradient><radialGradient id="atom2" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" class="atomC"/><stop offset="1" class="atomD"/></radialGradient></defs>`;
const A = (x1, y1, x2, y2, cls = 'arr') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="url(#ah)"/>`;
const path = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
// axes helper
const axes = (x0, y0, x1, y1, xl, yl) => L(x0, y0, x1, y0, 'ax') + L(x0, y0, x0, y1, 'ax') + T((x0 + x1) / 2, y0 + 30, xl, 'sm') + `<text x="${x0 - 30}" y="${(y0 + y1) / 2}" class="sm" text-anchor="middle" transform="rotate(-90 ${x0 - 30} ${(y0 + y1) / 2})">${yl}</text>`;

// projection for cubes: x out of page, y right, z up
const prj = (ox, oy, s) => (x, y, z) => [ox + y * s - x * s * 0.42, oy - z * s + x * s * 0.32];
function cube(type) {
  const p = prj(112, 200, 140); const pts = [];
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) pts.push([x, y, z]);
  const edges = [];
  pts.forEach(a => pts.forEach(b => { const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); if (d === 1 && a.join() < b.join()) edges.push([a, b]); }));
  let atoms = pts.map(q => [...q, 'c']);
  if (type === 'bcc') atoms.push([.5, .5, .5, 'b']);
  if (type === 'fcc') [[.5, .5, 0], [.5, .5, 1], [.5, 0, .5], [.5, 1, .5], [0, .5, .5], [1, .5, .5]].forEach(q => atoms.push([...q, 'f']));
  atoms.sort((a, b) => a[0] - b[0]); // back (x=0) first
  let g = edges.map(([a, b]) => { const A1 = p(...a), B1 = p(...b); return L(A1[0], A1[1], B1[0], B1[1], 'edge'); }).join('');
  const r = type === 'sc' ? 15 : 12;
  g += atoms.map(q => { const c = p(q[0], q[1], q[2]); return `<circle cx="${c[0]}" cy="${c[1]}" r="${q[3] === 'c' ? r : r + 1}" fill="url(#${q[3] === 'c' ? 'atom' : 'atom2'})" class="at${q[0] === 0 ? ' back' : ''}"/>`; }).join('');
  const o = p(0, 0, 0);
  g += A(o[0], o[1], o[0] - 40, o[1] + 30) + T(o[0] - 48, o[1] + 44, 'x', 'sm');
  const yy = p(0, 1, 0); g += A(yy[0] + 8, yy[1], yy[0] + 40, yy[1]) + T(yy[0] + 50, yy[1] + 4, 'y', 'sm');
  const zz = p(0, 0, 1); g += A(zz[0], zz[1] - 6, zz[0], zz[1] - 30) + T(zz[0] - 10, zz[1] - 30, 'z', 'sm');
  const info = { sc: ['Simple cubic', 'n = 1 · CN 6 · APF 0.52'], bcc: ['BCC', 'n = 2 · CN 8 · APF 0.68 · a = 4R/√3'], fcc: ['FCC', 'n = 4 · CN 12 · APF 0.74 · a = 2R√2'] }[type];
  return S('0 0 330 280', arrowDefs + g + T(165, 18, info[0], 'ttl') + T(165, 272, info[1], 'sm'), info[0] + ' unit cell');
}
ES.dg = {
 'cube-sc': () => cube('sc'), 'cube-bcc': () => cube('bcc'), 'cube-fcc': () => cube('fcc'),
 hcp: () => {
  const cx = 150, r = 70, f = .35, yb = 205, yt = 85; let g = '';
  const hex = y => [...Array(6)].map((_, k) => [cx + r * Math.cos(k * Math.PI / 3), y + r * f * Math.sin(k * Math.PI / 3)]);
  const B = hex(yb), Tp = hex(yt);
  g += P(path(B) + 'Z', 'face') + P(path(Tp) + 'Z', 'face');
  B.forEach((b, i) => g += L(b[0], b[1], Tp[i][0], Tp[i][1], 'edge'));
  const mid = [0, 2, 4].map(k => [cx + r * .55 * Math.cos(k * Math.PI / 3 + Math.PI / 3), (yb + yt) / 2 + r * .55 * f * Math.sin(k * Math.PI / 3 + Math.PI / 3)]);
  const at = (x, y, gr = 'atom') => `<circle cx="${x}" cy="${y}" r="11" fill="url(#${gr})" class="at"/>`;
  g += B.map(b => at(...b)).join('') + at(cx, yb) + mid.map(m => at(m[0], m[1], 'atom2')).join('') + Tp.map(t => at(...t)).join('') + at(cx, yt);
  g += L(250, yt, 250, yb, 'dim') + T(262, (yt + yb) / 2, 'c', 'sm', 'start') + L(cx, yb + 38, cx + r, yb + 38, 'dim') + T(cx + r / 2, yb + 54, 'a', 'sm');
  return S('0 0 300 270', arrowDefs + g + T(150, 18, 'HCP', 'ttl') + T(150, 262, 'n = 6 · CN 12 · APF 0.74 · c/a = 1.633', 'sm'), 'HCP unit cell');
 },
 planes: () => {
  let g = '';
  [['(100)', [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], ['(110)', [[1, 0, 0], [0, 1, 0], [0, 1, 1], [1, 0, 1]]], ['(111)', [[1, 0, 0], [0, 1, 0], [0, 0, 1]]]].forEach(([n, poly], i) => {
   const p = prj(40 + i * 150, 160, 90); const pts = [];
   for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) pts.push([x, y, z]);
   pts.forEach(a => pts.forEach(b => { const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); if (d === 1 && a.join() < b.join()) { const A1 = p(...a), B1 = p(...b); g += L(A1[0], A1[1], B1[0], B1[1], 'edge'); } }));
   g += `<polygon points="${poly.map(q => p(...q).join(',')).join(' ')}" class="plane"/>` + T(80 + i * 150, 205, n, 'ttl');
  });
  return S('0 0 460 215', g, 'Miller planes (100), (110), (111)');
 },
 energy: () => {
  const x0 = 60, y0 = 140, W = 330, sc = 160; const f = r => 4 * ((1 / r) ** 12 - (1 / r) ** 6);
  const X = r => x0 + (r - .85) / (3 - .85) * W, Y = e => y0 - e * sc / 1.6;
  const pts = k => { const a = []; for (let r = .9; r <= 3; r += .01) { let e = k === 'n' ? f(r) : k === 'r' ? 4 * (1 / r) ** 12 : -4 * (1 / r) ** 6; e = Math.max(-1.55, Math.min(1.4, e)); a.push([X(r), Y(e)]); } return a; };
  const r0 = 2 ** (1 / 6);
  let g = L(x0, y0, x0 + W + 10, y0, 'ax') + L(x0, 20, x0, 270, 'ax') + P(path(pts('r')), 'cv2') + P(path(pts('a')), 'cv3') + P(path(pts('n')), 'cv');
  g += L(X(r0), y0, X(r0), Y(-1), 'dim') + T(X(r0), y0 - 6, 'r₀', 'sm') + L(x0, Y(-1), X(r0), Y(-1), 'dim') + T(x0 + 4, Y(-1) + 16, 'E₀ (bonding energy)', 'sm', 'start');
  g += T(X(1.05), 34, 'repulsive E<tspan font-size="9" dy="3">R</tspan>', 'sm', 'start') + T(X(1.5), 262, 'attractive E<tspan font-size="9" dy="3">A</tspan>', 'sm', 'start') + T(X(2.2), Y(-.3), 'net E<tspan font-size="9" dy="3">N</tspan>', 'lab', 'start');
  g += T(x0 + W, y0 + 18, 'separation r', 'sm', 'end') + `<text x="24" y="140" class="sm" text-anchor="middle" transform="rotate(-90 24 140)">potential energy E</text>`;
  return S('0 0 420 280', g, 'Potential energy versus interatomic separation');
 },
 force: () => {
  const x0 = 60, y0 = 140, W = 330; const X = r => x0 + (r - .85) / (3 - .85) * W, Y = F => y0 - F * 22;
  const FR = r => 48 / r ** 13, FA = r => -24 / r ** 7; const pts = fn => { const a = []; for (let r = .95; r <= 3; r += .01) a.push([X(r), Y(Math.max(-5.5, Math.min(5.5, fn(r))))]); return a; };
  const r0 = 2 ** (1 / 6);
  let g = L(x0, y0, x0 + W + 10, y0, 'ax') + L(x0, 15, x0, 265, 'ax') + P(path(pts(FR)), 'cv2') + P(path(pts(FA)), 'cv3') + P(path(pts(r => FR(r) + FA(r))), 'cv');
  g += C(X(r0), y0, 5, 'ptf') + T(X(r0) + 4, y0 + 20, 'r₀ (F<tspan font-size="9" dy="3">N</tspan><tspan dy="-3"> = 0)</tspan>', 'sm', 'start');
  g += T(X(1.0) + 14, 30, 'repulsive F<tspan font-size="9" dy="3">R</tspan>', 'sm', 'start') + T(X(1.05), 258, 'attractive F<tspan font-size="9" dy="3">A</tspan>', 'sm', 'start') + T(X(2.3), Y(-1.1), 'net F<tspan font-size="9" dy="3">N</tspan>', 'lab', 'start');
  g += T(x0 + W, y0 - 8, 'r', 'sm', 'end') + `<text x="24" y="140" class="sm" text-anchor="middle" transform="rotate(-90 24 140)">force F</text>` + T(250, 60, 'slope dF/dr at r₀ ∝ E', 'sm');
  return S('0 0 420 275', g, 'Force versus interatomic separation');
 },
 'solid-solution': () => {
  let g = '';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const x = 40 + i * 44, y = 40 + j * 44; if (i === 2 && j === 2) g += `<circle cx="${x}" cy="${y}" r="20" fill="url(#atom2)" class="at"/>`; else g += `<circle cx="${x}" cy="${y}" r="17" fill="url(#atom)" class="at"/>`; }
  g += `<circle cx="${40 + 4.5 * 44}" cy="${40 + 1.5 * 44}" r="8" class="interst"/>`;
  g += T(128, 250, 'substitutional (similar size)', 'sm') + T(238, 250, '', 'sm') + A(238, 14, 238, 96 - 30) + T(238, 12, 'interstitial (small, in gap)', 'sm');
  return S('0 0 340 262', arrowDefs + g, 'Substitutional and interstitial solid solution');
 },
 edge: () => {
  let g = ''; const top = [...Array(7)].map((_, i) => 40 + i * 43.3), bot = [...Array(6)].map((_, i) => 50 + i * 50);
  top.forEach((xt, i) => { if (i === 3) { g += P(`M${xt} 16L${xt} 112`, 'plane1'); return; } const xb = bot[i < 3 ? i : i - 1]; g += P(`M${xt} 16L${xt} 88C${xt} 120 ${xb} 116 ${xb} 146L${xb} 230`, 'plane0'); });
  const rowsT = [24, 52, 80], rowsB = [156, 186, 216];
  top.forEach((xt, i) => rowsT.forEach(y => g += `<circle cx="${xt}" cy="${y}" r="9" fill="url(#${i === 3 ? 'atom2' : 'atom'})" class="at"/>`));
  bot.forEach(xb => rowsB.forEach(y => g += `<circle cx="${xb}" cy="${y}" r="9" fill="url(#atom)" class="at"/>`));
  g += `<text x="${top[3]}" y="134" class="sym" text-anchor="middle">⊥</text>` + T(top[3] + 60, 132, 'dislocation line (into page)', 'sm', 'start');
  g += T(top[3], 9, 'extra half-plane', 'sm') + A(330, 244, 380, 244) + T(355, 258, 'b ⊥ line', 'sm');
  return S('0 0 400 265', arrowDefs + g, 'Edge dislocation');
 },
 screw: () => {
  const p = prj(105, 185, 1);
  const box = (x0, x1, y0, y1, z0, z1, dy, cls) => { const q = (x, y, z) => p(x, y + dy, z).join(','); return `<polygon points="${q(x1, y0, z0)} ${q(x1, y1, z0)} ${q(x1, y1, z1)} ${q(x1, y0, z1)}" class="${cls}"/><polygon points="${q(x0, y0, z1)} ${q(x1, y0, z1)} ${q(x1, y1, z1)} ${q(x0, y1, z1)}" class="${cls} topf"/><polygon points="${q(x0, y1, z0)} ${q(x1, y1, z0)} ${q(x1, y1, z1)} ${q(x0, y1, z1)}" class="${cls} sidef"/>`; };
  let g = box(0, 120, 0, 240, 0, 150, 0, 'blk');
  g += box(120, 220, 0, 240, 0, 75, 0, 'blk') + box(120, 220, 0, 240, 75, 150, 32, 'blk shift');
  const a = p(120, 140, 150), b = p(120, 140, 0);
  g += L(a[0], a[1] - 10, b[0], b[1], 'dl') + T(a[0] - 6, a[1] - 14, 'A', 'lab') + T(b[0] - 12, b[1] + 6, 'B', 'lab');
  const s1 = p(220, 240, 112), s2 = p(220, 272, 112); g += A(s1[0] + 6, s1[1], s2[0] + 14, s2[1]) + T(430, s2[1] + 30, 'shear τ, b ∥ line AB', 'sm', 'end');
  return S('0 0 440 270', arrowDefs + g + T(220, 18, 'Screw dislocation: upper front shifted one atomic distance', 'sm'), 'Screw dislocation');
 },
 gb: () => {
  const panel = (ox, ang1, ang2, title) => { let g = `<clipPath id="l${ox}"><path d="M${ox} 30H${ox + 90}L${ox + 110} 220H${ox}Z"/></clipPath><clipPath id="r${ox}"><path d="M${ox + 90} 30H${ox + 200}V220H${ox + 110}Z"/></clipPath>`;
   const grid = (ang, clip) => { let s = `<g clip-path="url(#${clip})"><g transform="rotate(${ang} ${ox + 100} 125)">`; for (let i = -6; i < 7; i++) for (let j = -6; j < 7; j++) s += `<circle cx="${ox + 100 + i * 20}" cy="${125 + j * 20}" r="7" fill="url(#atom)" class="at"/>`; return s + '</g></g>'; };
   g += grid(ang1, 'l' + ox) + grid(ang2, 'r' + ox) + L(ox + 90, 30, ox + 110, 220, 'gbl') + T(ox + 100, 240, title, 'sm'); return g; };
  return S('0 0 440 250', arrowDefs + panel(10, 0, 8, 'low-angle (&lt; 10–15°)') + panel(230, 0, 35, 'high-angle (&gt; 10–15°)'), 'Low and high angle grain boundaries');
 },
 scale: () => {
  const x0 = 30, W = 400, lo = -15, hi = 0, X = e => x0 + (e - lo) / (hi - lo) * W;
  const feats = [['atoms', -10.3, -9.5], ['unit cells', -10, -9], ['dislocations', -9, -8], ['2nd-phase particles', -9, -5], ['grains', -8, -3], ['macro (pores, cracks)', -3, -1]];
  const tech = [['scanning probe', -10, -7], ['TEM', -10, -4], ['SEM', -9, -3], ['optical microscope', -7, -3], ['naked eye', -4, -1]];
  let g = ''; for (let e = lo; e <= hi; e += 3) g += L(X(e), 20, X(e), 270, 'grid') + T(X(e), 286, `10<tspan dy="-6" font-size="9">${e}</tspan>`, 'sm');
  feats.forEach(([n, a, b], i) => g += `<rect x="${X(a)}" y="${26 + i * 18}" width="${X(b) - X(a)}" height="13" rx="6" class="band1"/>` + T(X(b) + 4, 37 + i * 18, n, 'xs', 'start'));
  tech.forEach(([n, a, b], i) => g += `<rect x="${X(a)}" y="${150 + i * 22}" width="${X(b) - X(a)}" height="15" rx="7" class="band2"/>` + T(X(b) + 4, 162 + i * 22, n, 'xs', 'start'));
  return S('0 0 470 300', g + T(30, 140, 'resolution range', 'lab', 'start') + T(30, 14, 'feature size', 'lab', 'start'), 'Feature sizes and microscope resolution, metres');
 },
 moduli: () => { const x0 = 50, y0 = 200; const f = e => 160 * (1 - Math.exp(-e / 90)); const pts = []; for (let e = 0; e <= 300; e += 4) pts.push([x0 + e, y0 - f(e)]);
  const e2 = 120, s2 = f(e2), sl = 160 / 90 * Math.exp(-e2 / 90); const e1 = 220, s1 = f(e1);
  let g = axes(x0, y0, x0 + 320, 20, 'strain ε', 'stress σ') + P(path(pts), 'cv');
  g += L(x0 + e2 - 90, y0 - s2 + sl * 90, x0 + e2 + 90, y0 - s2 - sl * 90, 'off') + C(x0 + e2, y0 - s2, 4, 'ptf') + T(x0 + e2 + 95, y0 - s2 - sl * 90 + 4, 'tangent at σ₂', 'sm', 'start');
  g += L(x0, y0, x0 + e1, y0 - s1, 'cv3') + C(x0 + e1, y0 - s1, 4, 'ptf') + T(x0 + e1 + 6, y0 - s1 + 16, 'secant to σ₁', 'sm', 'start');
  return S('0 0 420 240', g, 'Tangent and secant modulus'); },
 'ss-steel-al': () => { const x0 = 50, y0 = 210; let g = axes(x0, y0, x0 + 330, 20, 'strain', 'stress');
  g += P(`M${x0} ${y0}L${x0 + 30} ${y0 - 140}Q${x0 + 33} ${y0 - 152} ${x0 + 38} ${y0 - 132}L${x0 + 46} ${y0 - 128}L${x0 + 52} ${y0 - 131}L${x0 + 58} ${y0 - 127}L${x0 + 64} ${y0 - 130}L${x0 + 90} ${y0 - 129}C${x0 + 150} ${y0 - 175} ${x0 + 220} ${y0 - 182} ${x0 + 260} ${y0 - 160}`, 'cv');
  g += P(`M${x0} ${y0}L${x0 + 40} ${y0 - 95}C${x0 + 60} ${y0 - 118} ${x0 + 150} ${y0 - 128} ${x0 + 300} ${y0 - 118}`, 'cv3');
  g += T(x0 + 44, y0 - 160, 'upper yield', 'sm', 'start') + T(x0 + 70, y0 - 112, 'lower yield (plateau)', 'sm', 'start') + T(x0 + 262, y0 - 168, 'low-C steel', 'lab', 'start') + T(x0 + 250, y0 - 100, 'aluminium (smooth)', 'lab', 'start');
  return S('0 0 440 250', g, 'Steel yield point versus aluminium'); },
 'eng-true': () => { const x0 = 50, y0 = 210; let g = axes(x0, y0, x0 + 330, 20, 'strain', 'stress');
  g += P(`M${x0} ${y0}L${x0 + 20} ${y0 - 100}C${x0 + 60} ${y0 - 135} ${x0 + 140} ${y0 - 150} ${x0 + 190} ${y0 - 150}C${x0 + 230} ${y0 - 150} ${x0 + 260} ${y0 - 135} ${x0 + 290} ${y0 - 105}`, 'cv');
  g += P(`M${x0 + 20} ${y0 - 100}C${x0 + 60} ${y0 - 140} ${x0 + 140} ${y0 - 165} ${x0 + 190} ${y0 - 172}C${x0 + 230} ${y0 - 180} ${x0 + 260} ${y0 - 190} ${x0 + 280} ${y0 - 200}`, 'cv3');
  g += C(x0 + 190, y0 - 150, 4, 'ptf') + T(x0 + 190, y0 - 136, 'M (UTS, necking starts)', 'sm') + C(x0 + 190, y0 - 172, 4, 'ptf') + T(x0 + 180, y0 - 182, "M′", 'sm', 'end');
  g += T(x0 + 290, y0 - 92, 'engineering', 'lab', 'start') + T(x0 + 284, y0 - 200, 'true', 'lab', 'start');
  return S('0 0 440 250', g, 'Engineering versus true stress strain'); },
 slip: () => { let g = '';
  [0, 1, 2].forEach(i => { const ox = 15 + i * 148; g += `<rect x="${ox}" y="40" width="120" height="110" class="blk"/>` + L(ox, 95, ox + 120 + (i === 2 ? 0 : 0), 95, 'dim');
   if (i < 2) g += `<text x="${ox + 25 + i * 45}" y="102" class="sym" text-anchor="middle">⊥</text>`; else g += `<rect x="${ox + 120}" y="40" width="14" height="55" class="blk"/><rect x="${ox}" y="95" width="0" height="0"/>`;
   g += A(ox + 30, 30, ox + 95, 30) + A(ox + 90, 160, ox + 25, 160) + T(ox + 60, 185, ['dislocation enters', 'glides along slip plane', 'unit step of slip'][i], 'sm'); });
  return S('0 0 460 195', arrowDefs + g + T(230, 14, 'shear τ moves an edge dislocation: line moves parallel to τ', 'sm'), 'Edge dislocation motion producing slip step'); },
 hallpetch: () => { const x0 = 55, y0 = 210, W = 320, H = 180, X = v => x0 + v / 15 * W, Y = s => y0 - s / 220 * H;
  let g = axes(x0, y0, x0 + W, 20, 'd<tspan dy="-6" font-size="9">−½</tspan><tspan dy="6"> (mm</tspan><tspan dy="-6" font-size="9">−½</tspan><tspan dy="6">)</tspan>', 'yield strength (MPa)');
  for (let v = 0; v <= 15; v += 5) g += T(X(v), y0 + 16, v, 'xs'); for (let s = 0; s <= 200; s += 50) g += T(x0 - 6, Y(s) + 4, s, 'xs', 'end') + L(x0, Y(s), x0 + W, Y(s), 'grid');
  g += L(X(0), Y(25), X(14.1), Y(25 + 12.5 * 14.1), 'cv');
  [[4, 70], [8, 110], [12, 150], [14.1, 200]].forEach(([v, s]) => g += C(X(v), Y(s), 5, 'ptf'));
  g += T(X(0) + 6, Y(25) - 8, 'σ₀ ≈ 25 MPa', 'sm', 'start') + T(X(6), Y(160), 'slope k<tspan dy="3" font-size="9">y</tspan><tspan dy="-3"> ≈ 12.5 MPa·mm</tspan><tspan dy="-6" font-size="9">½</tspan>', 'sm', 'start') + T(x0 + W, 34, '70Cu–30Zn brass', 'lab', 'end');
  return S('0 0 420 245', g, 'Hall Petch plot for brass'); },
 'ss-strain': () => { const pan = (ox, small, title) => { let g = ''; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = ox + 30 + i * 38, y = 40 + j * 38; if (i === 2 && j === 2) { g += `<circle cx="${x}" cy="${y}" r="${small ? 9 : 22}" fill="url(#atom2)" class="at"/>`; continue; } const dx = (x - (ox + 106)) , dy = (y - 116), d = Math.hypot(dx, dy) || 1, k = d < 60 ? (small ? -5 : 5) : 0; g += `<circle cx="${x + k * dx / d}" cy="${y + k * dy / d}" r="15" fill="url(#atom)" class="at"/>`; } return g + T(ox + 106, 230, title, 'sm'); };
  return S('0 0 440 245', arrowDefs + pan(0, true, 'smaller solute → tensile strain') + pan(220, false, 'larger solute → compressive strain'), 'Solute lattice strains'); },
 anneal: () => { const x0 = 55, y0 = 210, W = 330, X = t => x0 + (t - 100) / 600 * W; let g = '';
  g += `<rect x="${X(100)}" y="20" width="${X(250) - X(100)}" height="190" class="z1"/><rect x="${X(250)}" y="20" width="${X(500) - X(250)}" height="190" class="z2"/><rect x="${X(500)}" y="20" width="${X(700) - X(500)}" height="190" class="z3"/>`;
  g += axes(x0, y0, x0 + W, 20, 'annealing temperature (°C), 1 h', 'property');
  const TS = t => 590 - 210 / (1 + Math.exp(-(t - 370) / 30)), EL = t => 20 + 37 / (1 + Math.exp(-(t - 370) / 30)), GS = t => t < 400 ? .01 : .01 + .03 * (t - 400) / 300;
  const pts = fn => { const a = []; for (let t = 100; t <= 700; t += 5) a.push([X(t), fn(t)]); return a; };
  g += P(path(pts(t => y0 - (TS(t) - 300) / 320 * 180)), 'cv') + P(path(pts(t => y0 - EL(t) / 65 * 180)), 'cv3') + P(path(pts(t => y0 - GS(t) / .045 * 120)), 'cv2');
  for (let t = 100; t <= 700; t += 200) g += T(X(t), y0 + 16, t, 'xs');
  g += T(X(175), 36, 'recovery', 'xs') + T(X(375), 36, 'recrystallisation', 'xs') + T(X(600), 36, 'grain growth', 'xs');
  g += T(X(130), y0 - (TS(130) - 300) / 320 * 180 - 8, 'tensile strength', 'sm', 'start') + T(X(560), y0 - EL(560) / 65 * 180 - 8, 'ductility %EL', 'sm', 'start') + T(X(640), y0 - GS(640) / .045 * 120 + 18, 'grain size', 'sm', 'end');
  return S('0 0 420 245', g, 'Annealing stages for brass'); },
 cracks: () => { let g = `<rect x="20" y="30" width="380" height="170" class="blk"/>`;
  g += `<ellipse cx="140" cy="115" rx="50" ry="6" class="crack"/>` + L(90, 140, 190, 140, 'dim') + T(140, 156, 'internal crack: length 2a', 'sm');
  g += P('M400 100L330 110L400 120Z', 'crack') + L(330, 140, 400, 140, 'dim') + T(360, 156, 'surface: a', 'sm');
  g += A(210, 26, 210, 2) + A(210, 204, 210, 228) + T(232, 16, 'σ', 'lab', 'start');
  return S('0 0 420 235', arrowDefs + g, 'Internal and surface cracks'); },
 cupcone: () => { let g = ''; const st = ['necking', 'microvoids', 'coalescence → crack', '45° shear', 'fracture'];
  st.forEach((s, i) => { const ox = 14 + i * 86, cx = ox + 36, nk = [0, 9, 13, 16, 16][i];
   const left = `M${ox + 14} 20L${ox + 14} 70Q${ox + 14 + nk} 100 ${ox + 14} 130L${ox + 14} 180`, right = `M${ox + 58} 20L${ox + 58} 70Q${ox + 58 - nk} 100 ${ox + 58} 130L${ox + 58} 180`;
   if (i < 4) g += P(left, 'spec') + P(right, 'spec');
   if (i === 1) [-6, 3, 8].forEach((d, k) => g += C(cx + d, 96 + k * 4, 2.5, 'void'));
   if (i === 2) g += `<ellipse cx="${cx}" cy="100" rx="10" ry="3" class="crack"/>`;
   if (i === 3) g += `<ellipse cx="${cx}" cy="100" rx="13" ry="3" class="crack"/>` + L(ox + 28, 108, ox + 22, 116, 'crk') + L(ox + 44, 108, ox + 50, 116, 'crk');
   if (i === 4) g += P(`M${ox + 14} 20L${ox + 14} 70Q${ox + 28} 90 ${ox + 24} 96L${ox + 48} 96Q${ox + 44} 90 ${ox + 58} 70L${ox + 58} 20`, 'spec') + P(`M${ox + 14} 180L${ox + 14} 130Q${ox + 22} 118 ${ox + 26} 110L${ox + 30} 104L${ox + 42} 104L${ox + 46} 110Q${ox + 50} 118 ${ox + 58} 130L${ox + 58} 180`, 'spec');
   g += T(cx, 200, (i + 1) + ' ' + s, 'xs'); });
  return S('0 0 450 210', g, 'Cup and cone fracture stages'); },
 raiser: () => { let g = `<rect x="20" y="20" width="200" height="200" class="blk"/><ellipse cx="120" cy="120" rx="50" ry="8" class="crack"/>` + L(20, 120, 220, 120, 'dim') + T(26, 114, 'X', 'sm', 'start') + T(214, 114, "X′", 'sm', 'end');
  g += A(120, 16, 120, 2) + A(120, 224, 120, 238) + T(136, 12, 'σ₀', 'lab', 'start');
  const x0 = 250, y0 = 210; g += L(x0, y0, x0 + 170, y0, 'ax') + L(x0, y0, x0, 30, 'ax');
  const pts = []; for (let x = 0; x <= 160; x += 2) { const d = Math.abs(x - 80); const s = d < 50 ? 0 : 40 + 140 * Math.exp(-(d - 50) / 6); pts.push([x0 + x, y0 - Math.min(170, s)]); }
  g += P(path(pts), 'cv') + L(x0, y0 - 40, x0 + 160, y0 - 40, 'off') + T(x0 + 165, y0 - 36, 'σ₀', 'sm', 'start') + T(x0 + 40, 34, 'σ<tspan dy="3" font-size="9">m</tspan>', 'lab') + T(x0 + 80, y0 + 18, 'position along X–X′', 'xs');
  return S('0 0 440 245', arrowDefs + g, 'Stress concentration at crack tips'); },
 ferrous: () => { const box = (x, y, w, t, cls = 'node') => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="13" class="${cls}"/>` + T(x + w / 2, y + 17, t, 'xs');
  let g = box(170, 6, 100, 'Ferrous alloys', 'node1') + L(220, 32, 110, 52, 'link') + L(220, 32, 330, 52, 'link');
  g += box(60, 52, 100, 'Steels', 'node1') + box(280, 52, 100, 'Cast irons (&gt;2.14% C)', 'node1');
  g += L(110, 78, 55, 98, 'link') + L(110, 78, 165, 98, 'link') + box(10, 98, 90, 'Low-alloy') + box(120, 98, 90, 'High-alloy');
  ['Low-C &lt;0.25%', 'Medium-C 0.25–0.60', 'High-C 0.60–1.4'].forEach((t, i) => g += L(55, 124, 55, 140 + i * 32, 'link') + box(4, 140 + i * 32, 118, t));
  ['Tool', 'Stainless'].forEach((t, i) => g += L(165, 124, 165, 140 + i * 32, 'link') + box(128, 140 + i * 32, 74, t));
  ['Grey', 'Ductile (nodular)', 'White', 'Malleable', 'Compacted graphite'].forEach((t, i) => g += L(330, 78, 330, 98 + i * 30, 'link') + box(262, 98 + i * 30, 136, t));
  return S('0 0 410 255', g, 'Ferrous alloy classification tree'); },
 cycle: () => { const st = ['Extract raw materials', 'Refine to bulk', 'Engineered materials', 'Design & manufacture', 'Applications (use)', 'Recycle / reuse', 'Disposal (landfill, incineration)'];
  const cx = 240, cy = 140, R = 185, R2 = 110; let g = `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R2}" class="ring"/>`;
  st.forEach((s, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / st.length, x = cx + R * Math.cos(a), y = cy + R2 * Math.sin(a); g += `<rect x="${x - 75}" y="${y - 13}" width="150" height="26" rx="13" class="${i === 5 ? 'node1' : 'node'}"/>` + T(x, y + 4, s, 'xs'); });
  return S('0 0 480 280', g + T(cx, cy + 4, 'total materials cycle', 'lab'), 'Total materials cycle'); }
};
// L21 log-scale bar charts (HTML rows): [label, value, family]
ES.bars = {
 'Density (g/cm³)': [['Pt', 21, 'm'], ['Cu', 8.9, 'm'], ['Steel', 7.9, 'm'], ['Ti', 4.5, 'm'], ['Al', 2.7, 'm'], ['Mg', 1.7, 'm'], ['ZrO₂', 6, 'c'], ['Al₂O₃', 4, 'c'], ['SiC', 3.2, 'c'], ['Glass', 2.5, 'c'], ['Concrete', 2.4, 'c'], ['PTFE', 2.2, 'p'], ['PVC', 1.4, 'p'], ['PS', 1.05, 'p'], ['PE', .95, 'p'], ['GFRC', 2, 'k'], ['CFRC', 1.5, 'k'], ['Wood', .6, 'k']],
 'Stiffness E (GPa)': [['W', 400, 'm'], ['Steel', 200, 'm'], ['Ti', 110, 'm'], ['Al', 70, 'm'], ['Mg', 45, 'm'], ['SiC', 400, 'c'], ['Al₂O₃', 380, 'c'], ['Si₃N₄', 300, 'c'], ['Glass', 70, 'c'], ['Concrete', 30, 'c'], ['PVC', 3, 'p'], ['Nylon', 3, 'p'], ['PTFE', .5, 'p'], ['PE', .5, 'p'], ['Rubber', .03, 'p'], ['CFRC', 120, 'k'], ['GFRC', 30, 'k'], ['Wood', 10, 'k']],
 'Tensile strength (MPa)': [['Steels', 1000, 'm'], ['Ti alloys', 700, 'm'], ['Al alloys', 300, 'm'], ['Gold', 130, 'm'], ['Si₃N₄', 550, 'c'], ['SiC', 500, 'c'], ['Al₂O₃', 300, 'c'], ['Glass', 50, 'c'], ['Nylon', 75, 'p'], ['PVC', 50, 'p'], ['PS', 42, 'p'], ['PE', 25, 'p'], ['CFRC', 1400, 'k'], ['GFRC', 900, 'k'], ['Wood', 70, 'k']],
 'Fracture toughness K<sub>Ic</sub> (MPa√m)': [['Steels', 80, 'm'], ['Ti alloys', 70, 'm'], ['Al alloys', 30, 'm'], ['Si₃N₄', 5, 'c'], ['Al₂O₃', 4, 'c'], ['SiC', 3, 'c'], ['Glass', .7, 'c'], ['Concrete', .7, 'c'], ['PE', 2.5, 'p'], ['Nylon', 3, 'p'], ['PS', 1.5, 'p'], ['Polyester', .5, 'p'], ['CFRC', 45, 'k'], ['GFRC', 40, 'k'], ['Wood', 5, 'k']]
};
}
