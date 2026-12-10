/* Offline support: registers the service worker and adds a
   "Download all slides for offline" button under the countdown on Home.
   Does nothing where service workers are not available (e.g. inside the claude.ai artifact viewer). */
(() => {
  if (!('serviceWorker' in navigator) || !window.caches || !window.isSecureContext) return;
  const CACHE = 'es195-slides-v1'; // must match service-worker.js
  const decks = { L02: 24, L03: 19, L04: 32, L05: 28, L06: 19, L07: 26, L08: 15, L09: 35, LCalc: 19, L10: 32, L11: 22, L12: 30, L13: 16, L14: 21, L15: 4, L16: 35, L17: 10, L18: 21, L19: 29, L20: 21, L21: 43 }; // same as SLIDES in app.js
  const files = Object.entries(decks).flatMap(([k, n]) => [...Array(n)].map((_, i) => `slides/${k}/p${String(i + 1).padStart(2, '0')}.jpg`));
  let ready = false, busy = false;

  navigator.serviceWorker.register('service-worker.js').then(() => { ready = true; paint(); }).catch(() => {});

  async function saved() {
    try { const c = await caches.open(CACHE); const hits = await Promise.all(files.map(f => c.match(f))); return hits.filter(Boolean).length; } catch (e) { return 0; }
  }
  async function paint(msg) {
    const hero = document.querySelector('#main .hero > div'); if (!hero || !ready) return;
    let box = hero.querySelector('#offBox');
    if (!box) {
      box = document.createElement('div'); box.id = 'offBox'; box.style.cssText = 'margin-top:14px;display:flex;flex-direction:column;gap:6px';
      box.innerHTML = '<div><button class="btn" id="offDl" type="button">⬇ Download all slides for offline</button></div><p class="sub" id="offMsg" style="margin:0;font-size:14px"></p>';
      hero.appendChild(box); box.querySelector('#offDl').addEventListener('click', download);
    }
    const n = await saved(), all = n === files.length;
    const btn = box.querySelector('#offDl');
    btn.textContent = all ? '✓ Everything is saved for offline' : (busy ? 'Downloading…' : '⬇ Download all slides for offline');
    btn.disabled = all || busy;
    box.querySelector('#offMsg').textContent = msg || (all
      ? 'Notes, examples, exercises, quiz, flashcards, mock, past papers and all lecture slides work with no internet.'
      : `Notes, examples, exercises, quiz, flashcards, mock and past papers already work offline. Lecture slides saved: ${n} of ${files.length} (about 29 MB in total).`);
  }
  async function download() {
    if (busy) return; busy = true;
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
    const c = await caches.open(CACHE); let i = 0, failed = false;
    for (const f of files) {
      i++; if (i % 10 === 1) await paint(`Downloading slide ${i} of ${files.length}…`);
      if (await c.match(f)) continue;
      try { await c.add(f); } catch (e) { failed = true; break; }
    }
    busy = false;
    await paint(failed ? 'Download stopped (no connection?). Tap the button again to continue where it left off.' : undefined);
  }
  new MutationObserver(() => { if (!document.querySelector('#offBox')) paint(); }).observe(document.getElementById('main'), { childList: true });
})();
