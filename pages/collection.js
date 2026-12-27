{

/* Signature: sand that moves house. Choose a filter and the grains of the tiles that leave
   drift over to the tiles that stay, while those slide slowly into their new places. */
const {RM,$,$$,fine,lerp,mouse} = JDC;
const grid = $('#grid'), tiles = $$('#grid .tile, #grid .card'), btns = $$('.c-bar .filters button'), countEl = $('#count');
const mob = innerWidth < 760;
let busy = false, cur = 'all';
const cv = document.createElement('canvas'); cv.className = 'migrate'; cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
const cx = cv.getContext('2d'), dp = Math.min(devicePixelRatio,2);
const COLS = ['139,94,60','139,94,60','176,134,96','196,154,120','214,190,160','59,74,92'];
const rnd = (a,b) => a+Math.random()*(b-a);
const phRect = t => { const r = t.querySelector('.ph, .media').getBoundingClientRect(); return {x:r.left+scrollX, y:r.top+scrollY, w:r.width, h:r.height}; };
const inRect = r => ({x:r.x+rnd(.06,.94)*r.w, y:r.y+rnd(.06,.94)*r.h});
const eio = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;

function apply(cat, btn){
  if(busy || cat === cur) return;
  btns.forEach(b => { const on = b.dataset.f === cat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const show = t => cat === 'all' || t.dataset.cat === cat;
  const n = tiles.filter(show).length; countEl.textContent = `Showing ${n} of ${tiles.length}`;
  cur = cat;
  if(RM){ tiles.forEach(t => t.hidden = !show(t)); return; }
  busy = true;
  const vis = tiles.filter(t => !t.hidden);
  const leaving = vis.filter(t => !show(t)), staying = vis.filter(show), entering = tiles.filter(t => t.hidden && show(t));
  const before = new Map(vis.map(t => [t, t.getBoundingClientRect()]));
  const P = [];
  // 1. the leaving tiles crumble into grains
  leaving.forEach(t => { const r = phRect(t); for(let i=0;i<(mob?150:330);i++){ const p = inRect(r); P.push({sx:p.x, sy:p.y, d:rnd(0,650)}); } t.classList.add('leaving'); });
  // grains also lift off the chosen filter
  const br = btn.getBoundingClientRect();
  for(let i=0;i<(leaving.length ? 90 : 420);i++) P.push({sx:br.left+scrollX+rnd(.1,.9)*br.width, sy:br.top+scrollY+rnd(.2,.8)*br.height, d:rnd(0,900)});
  setTimeout(() => {
    // 2. the layout changes; the tiles that stay slide slowly to their new place (FLIP)
    leaving.forEach(t => { t.hidden = true; t.classList.remove('leaving'); });
    entering.forEach(t => { t.hidden = false; t.classList.add('arriving','in'); });
    staying.forEach(t => { const a = before.get(t), b = t.getBoundingClientRect();
      t.style.transition = 'none'; t.style.transform = `translate(${a.left-b.left}px,${a.top-b.top}px)`; });
    grid.offsetWidth;
    staying.forEach(t => { t.style.transition = 'transform 1.6s cubic-bezier(.65,0,.35,1)'; t.style.transform = ''; });
    // 3. every grain finds a place in a tile that stays (on a phone: the first tile)
    const dest = tiles.filter(t => !t.hidden).map(phRect).filter(r => !mob || r.y < scrollY + innerHeight*1.4);
    const targets = mob ? dest.slice(0,1) : dest;
    P.forEach(p => { const r = targets[Math.floor(Math.random()*targets.length)] || dest[0]; const q = inRect(r);
      p.tx = q.x; p.ty = q.y; const mx = (p.sx+p.tx)/2, my = (p.sy+p.ty)/2; p.cx = mx + rnd(-140,140); p.cy = my - rnd(40,200);
      p.dur = rnd(1500,2400); p.c = COLS[Math.floor(Math.random()*COLS.length)]; p.s = rnd(.9,2.3); p.ph = rnd(0,6.28); });
    setTimeout(() => entering.forEach(t => t.classList.remove('arriving')), 1100);
    setTimeout(() => staying.forEach(t => { t.style.transition = ''; }), 1700);
  }, 700);
  // the grains are drawn on a fixed canvas in page coordinates
  const t0 = performance.now(); let W = 0, H = 0;
  (function frame(now){
    if(cv.clientWidth !== W || cv.clientHeight !== H){ W = cv.clientWidth; H = cv.clientHeight; cv.width = W*dp; cv.height = H*dp; }
    cx.setTransform(dp,0,0,dp,0,0); cx.clearRect(0,0,W,H);
    const t = now - t0; let alive = 0;
    for(const p of P){
      const lt = t - p.d; if(lt < 0){ alive++; continue; }
      let x, y, a;
      if(p.tx === undefined || lt < 0){ // still waiting for the new layout: hover where it broke off
        x = p.sx + Math.sin(lt/300+p.ph||0)*3; y = p.sy - lt*.02; a = Math.min(1, lt/200)*.9;
      } else {
        const k = Math.min(1, (t - Math.max(p.d, 700)) / p.dur), e = eio(Math.max(0,k));
        const sx = p.sx, sy = p.sy - Math.max(0, Math.min(700, t) - p.d)*.02;
        x = (1-e)*(1-e)*sx + 2*(1-e)*e*p.cx + e*e*p.tx + Math.sin(k*9+p.ph)*4*(1-e);
        y = (1-e)*(1-e)*sy + 2*(1-e)*e*p.cy + e*e*p.ty;
        a = k < .85 ? .9 : .9*(1-(k-.85)/.15);
        if(k >= 1) continue;
      }
      alive++;
      cx.fillStyle = `rgba(${p.c},${a})`; cx.fillRect(x-scrollX, y-scrollY, p.s, p.s);
    }
    if(alive && t < 4200) requestAnimationFrame(frame);
    else { cx.clearRect(0,0,W,H); busy = false; }
  })(t0);
}
btns.forEach(b => b.addEventListener('click', () => apply(b.dataset.f, b)));

/* Claimed pieces: the name and the number stand in ink, then the press comes down, one tile after the other */
{ let free = 0;   // when the press is free for the next tile
  const wait = ms => new Promise(r => setTimeout(r, ms));
  $$('#grid .imprint').forEach(t => {
    const ph = t.querySelector('.ph'), no = ph.querySelector('.bignum'), st = ph.querySelector('.stamp'), pl = document.createElement('div');
    pl.className = 'plate'; pl.setAttribute('aria-hidden','true');
    pl.innerHTML = `<span class="nm deboss">${t.querySelector('.name').innerHTML}</span>`; pl.appendChild(st); ph.prepend(pl); no.classList.add('deboss');
    if(RM){ pl.classList.add('still'); no.classList.add('still'); return; }
    JDC.onView(ph, async () => {
      const now = performance.now(), at = Math.max(now + 700, free); free = at + 420;
      await wait(at - now); pl.classList.add('go'); no.classList.add('go');
      await wait(4400*.265); ph.classList.add('hit'); await wait(1500); pl.classList.add('done');
    }, {threshold:.55});
  });
}

/* Cards: the same turn and the same sand on the back as on the homepage (hover with a mouse, a finger resting on it on touch) */
function sandField(host,cv,count,touchMode){
  const x=cv.getContext('2d'), dp2=Math.min(devicePixelRatio,2); let W=0,H=0,on=0,target=0,raf=0;
  const G=Array.from({length:count},()=>({hx:Math.random(),hy:Math.random(),ox:0,oy:0,vx:0,vy:0,s:Math.random()*1.5+.6,ph:Math.random()*6.28,c:Math.random()<.2?'196,154,120':(Math.random()<.1?'154,163,173':'242,238,231'),a:.35+Math.random()*.6}));
  function frame(){
    if(cv.clientWidth!==W||cv.clientHeight!==H){ W=cv.clientWidth; H=cv.clientHeight; cv.width=W*dp2; cv.height=H*dp2; }
    on=lerp(on,target,.06);
    x.setTransform(dp2,0,0,dp2,0,0); x.clearRect(0,0,W,H);
    const r=cv.getBoundingClientRect(), pt=touchMode?(host._pt||{x:-9999,y:-9999}):mouse, mx=pt.x-r.left, my=pt.y-r.top, t=performance.now()/1000;
    for(const g of G){
      const bx=g.hx*W+Math.sin(t*.4+g.ph)*6, by=g.hy*H+Math.cos(t*.35+g.ph)*6;
      const px=bx+g.ox, py=by+g.oy, dx=px-mx, dy=py-my, d=Math.hypot(dx,dy)||1;
      if(d<120){ const f=(1-d/120)*2.2; g.vx+=dx/d*f; g.vy+=dy/d*f; }
      g.vx+=-g.ox*.006; g.vy+=-g.oy*.006; g.vx*=.9; g.vy*=.9; g.ox+=g.vx; g.oy+=g.vy;
      x.fillStyle=`rgba(${g.c},${g.a*on})`; x.fillRect(px,py,g.s,g.s);
    }
    if(on>.01||target) raf=requestAnimationFrame(frame); else { raf=0; x.clearRect(0,0,W,H); }
  }
  if(touchMode){ host._sand=v=>{ if(RM) return; target=v?1:0; if(v&&!raf) raf=requestAnimationFrame(frame); }; return; }
  host.addEventListener('pointerenter',()=>{ if(RM) return; target=1; if(!raf) raf=requestAnimationFrame(frame); });
  host.addEventListener('pointerleave',()=>{ target=0; });
}
{ const touchMode = !fine && matchMedia('(hover:none),(pointer:coarse)').matches;
  $$('#grid .card').forEach(el => {
    const m = el.querySelector('.media'), pf = m && m.querySelector('.back .pf'); if(!m || !pf) return;
    if(fine || touchMode) sandField(m, pf, touchMode ? 260 : 420, touchMode);
    if(!touchMode) return;
    const at = e => { const t = e.touches[0]; if(t) m._pt = {x:t.clientX, y:t.clientY}; };
    const up = () => { el.classList.remove('flipped'); m._pt = null; m._sand && m._sand(false); };
    m.addEventListener('touchstart', e => { at(e); el.classList.add('flipped'); m._sand && m._sand(true); }, {passive:true});
    m.addEventListener('touchmove', at, {passive:true});
    m.addEventListener('touchend', up, {passive:true}); m.addEventListener('touchcancel', up, {passive:true});
    m.addEventListener('contextmenu', e => e.preventDefault());
  });
}

/* Sort: the tiles glide to their new places */
{ const dd = $('#sortdd'), btn = $('#sortBtn'), list = $('#sortList'), opts = $$('#sortList li'), lbl = $('#sortLbl');
  const names = {num:'Number', new:'Newest', up:'Price, low to high', down:'Price, high to low'};
  const val = t => +t.dataset.price || Infinity;   // claimed pieces have no price: they go last
  const order = {
    num:  (a,b) => a.dataset.n - b.dataset.n,
    new:  (a,b) => b.dataset.n - a.dataset.n,
    up:   (a,b) => val(a) - val(b) || a.dataset.n - b.dataset.n,
    down: (a,b) => (val(a)===Infinity) - (val(b)===Infinity) || val(b) - val(a) || a.dataset.n - b.dataset.n };
  const open = o => { dd.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); if(o) (list.querySelector('[aria-selected=true]')||opts[0]).focus({preventScroll:true}); };
  btn.addEventListener('click', e => { e.stopPropagation(); open(!dd.classList.contains('open')); });
  document.addEventListener('click', e => { if(!dd.contains(e.target)) open(false); });
  const choose = li => {
    opts.forEach(o => o.setAttribute('aria-selected', o === li)); lbl.textContent = names[li.dataset.s]; open(false); btn.focus({preventScroll:true});
    const all = [...grid.children], before = new Map(all.map(t => [t, t.getBoundingClientRect()]));
    all.slice().sort(order[li.dataset.s]).forEach(t => grid.appendChild(t));
    if(RM) return;
    all.forEach(t => { if(t.hidden) return; const a = before.get(t), b = t.getBoundingClientRect(); t.style.transition = 'none'; t.style.transform = `translate(${a.left-b.left}px,${a.top-b.top}px)`; });
    grid.offsetWidth;
    all.forEach(t => { t.style.transition = 'transform 1.4s cubic-bezier(.65,0,.35,1)'; t.style.transform = ''; });
    setTimeout(() => all.forEach(t => t.style.transition = ''), 1500);
  };
  opts.forEach(li => li.addEventListener('click', () => choose(li)));
  list.addEventListener('keydown', e => { const i = opts.indexOf(document.activeElement);
    if(e.key === 'ArrowDown'){ e.preventDefault(); opts[Math.min(opts.length-1, i+1)].focus(); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); opts[Math.max(0, i-1)].focus(); }
    else if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); if(i > -1) choose(opts[i]); }
    else if(e.key === 'Escape'){ open(false); btn.focus(); } });
}

}
