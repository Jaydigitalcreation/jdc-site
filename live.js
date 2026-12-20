/* JDC live lines ("Live: 7 people viewed this in the last hour").
   Prototype: there is no visitor counter yet, so the numbers move a little every 10 minutes,
   always around the number written in the page, never far above or below it.
   The same piece shows the same number on every page (the number follows its name, not the page).
   Live: give window.JDC_LIVE = {'Maison Aure': {hour: 9, now: 2}, ...} from a real counter, and those numbers win. */
(function(){
  const SLOT = 10 * 60 * 1000;
  const hash = str => { let h = 2166136261; for(const c of str){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  const lines = [];
  document.querySelectorAll('.live:not(.claimed) span').forEach((el, i) => {
    const m = el.textContent.match(/(\d+)\s+people\s+(.*)$/);
    if(!m) return;
    const host = el.closest('article, .card, .ed, .tile, .item, section');
    const nameEl = host && host.querySelector('h3, .name, .n, h2');
    const name = nameEl ? nameEl.textContent.replace(/\s+/g, ' ').trim() : location.pathname + i;
    const now = !/last hour/.test(m[2]);
    lines.push({el, name, base: +m[1], rest: m[2], now});
  });
  if(!lines.length) return;
  const value = l => {
    const real = window.JDC_LIVE && window.JDC_LIVE[l.name];
    if(real) return real[l.now ? 'now' : 'hour'];
    const slot = Math.floor(Date.now() / SLOT);
    const spread = l.now ? 2 : 4, lo = l.now ? 2 : 3, hi = l.now ? 7 : 18;
    return Math.max(lo, Math.min(hi, Math.round(l.base + (hash(l.name + '|' + l.now + '|' + slot) - .5) * 2 * spread)));
  };
  const paint = soft => lines.forEach(l => {
    const n = value(l), b = l.el.querySelector('b'), txt = ' ' + n + ' people ' + l.rest;
    const last = l.el.lastChild;
    if(last && last.nodeType === 3 && last.textContent === txt) return;
    const put = () => { if(last && last.nodeType === 3) last.textContent = txt; else l.el.append(txt); };
    if(!soft) return put();
    l.el.style.transition = 'opacity .6s'; l.el.style.opacity = 0;
    setTimeout(() => { put(); l.el.style.opacity = 1; }, 600);
  });
  paint(false);
  // when the next 10 minutes start, the numbers change softly on a page that is still open
  setTimeout(function tick(){ paint(true); setTimeout(tick, SLOT); }, SLOT - Date.now() % SLOT + 500);
})();
