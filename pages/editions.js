{

/* Signature: each edition is a stack of numbered copies, like small certificates. The top copy is
   the next one to be claimed. When the edition comes into view, the copies already sold are lifted
   off one by one and drift away, and the count of copies left follows. The stack tilts toward the
   mouse like the footer certificate (on a phone: with the phone or the scroll) and fans out on
   hover, or on a tap. Sold out: an empty imprint where the stack stood. */
const {RM, $$, mouse} = JDC;
const coarse = matchMedia('(hover:none),(pointer:coarse)').matches;
const cl = v => Math.max(-1, Math.min(1, v));
const pad = n => String(n).padStart(2, '0');
let tilt = null, base = null;
if(coarse) addEventListener('deviceorientation', e => { if(e.beta==null || e.gamma==null) return;
  if(!base) base = {b:e.beta, g:e.gamma}; base.b += (e.beta-base.b)*.008; base.g += (e.gamma-base.g)*.008;
  tilt = {x:cl((e.gamma-base.g)/16), y:cl((e.beta-base.b)/16)}; });

$$('.deck').forEach(d => {
  const left = +d.dataset.left, total = +d.dataset.total, sold = total - left, stk = d.querySelector('.stk');
  const big = d.closest('.ed').querySelector('.ln');
  if(!left && d.hasAttribute('data-out')){ d.classList.add('empty'); big.textContent = 0; return; }
  /* the stack, bottom card first: Nº total at the bottom, Nº 01 on top */
  const cards = [];
  for(let n = total; n >= 1; n--){
    const c = document.createElement('div'); c.className = 'ec';
    c.innerHTML = `<i class="gl"></i><span class="mk" role="img" aria-label="JDC"></span><span class="no"><small>Nº</small>${pad(n)}</span><span class="of">of ${total}</span><span class="nm">${d.dataset.name}</span>`;
    stk.appendChild(c); cards.push({el:c, n});
  }
  /* the thickness of a stack is the same whatever the edition size, so every stack looks equally big
     and never reaches over the text next to it */
  const DEPTH = 40, zs = DEPTH/Math.max(1, total-1);
  let fan = false;
  const lay = () => {   // place the copies still in the stack; the fan stays inside the block
    const rest = cards.filter(c => !c.gone), k = rest.length, step = Math.min(7, 34/Math.max(1,k-1)), turn = Math.min(4, 20/Math.max(1,k-1));
    rest.forEach((c, i) => {           // i = 0 at the bottom
      const fromTop = k-1-i, spread = fan ? (i - (k-1)/2) : 0;
      c.el.classList.toggle('top', fromTop === 0);
      c.el.style.setProperty('--sh', (1 - Math.min(fromTop, 8)*.012).toFixed(3));   // copies lower down sit a touch in shadow
      c.el.style.transform = fan
        ? `translate3d(${spread*step}px,${-Math.abs(spread)*1.2}px,${i*zs + 6}px) rotateZ(${spread*turn}deg)`
        : `translate3d(0,0,${i*zs}px)`;
    });
  };
  const lift = c => { c.gone = true; c.el.style.transform = `translate3d(34px,-64px,${DEPTH + 50}px) rotateZ(9deg) rotateX(-20deg) rotateY(-12deg)`; c.el.classList.add('gone'); setTimeout(() => c.el.remove(), 1200); };
  if(RM){ cards.filter(c => c.n <= sold).forEach(c => { c.gone = true; c.el.remove(); }); big.textContent = left; lay(); }
  else {
    big.textContent = total; lay();
    JDC.onView(d, () => {
      const order = cards.filter(c => c.n <= sold).sort((a,b) => a.n - b.n), gap = Math.max(260, Math.min(620, 3200/Math.max(1, order.length)));
      order.forEach((c, i) => setTimeout(() => { lift(c); big.textContent = total-i-1; lay(); }, 500 + i*gap));
    }, {threshold:.55});
  }
  /* fan out: hover with a mouse, a tap on a phone */
  if(!coarse){ d.addEventListener('pointerenter', () => { fan = true; d.classList.add('fan'); lay(); }); d.addEventListener('pointerleave', () => { fan = false; d.classList.remove('fan'); lay(); }); }
  else d.addEventListener('click', () => { fan = !fan; d.classList.toggle('fan', fan); lay(); });
  /* tilt, like the footer certificate */
  let rx = 0, ry = 0, vis = false;
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(d);
  (function loop(){
    if(vis && !RM){
      const r = d.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2, t = performance.now()/1000;
      let nx, ny;
      if(!coarse){
        /* straight when the mouse is elsewhere; near the stack it turns toward the mouse, so you can circle around it */
        /* measured from the middle of the stack: within ~190 px it follows the mouse fully, then it eases
           back to straight by ~310 px (so it stands straight when you are at the button) */
        const dx = mouse.x-cx, dy = mouse.y-cy, dist = Math.hypot(dx,dy), near = mouse.x < -900 ? 0 : Math.max(0, Math.min(1, (310 - dist)/120));
        nx = cl(dx/170)*near; ny = cl(dy/190)*near; }
      else if(tilt){ nx = tilt.x; ny = tilt.y; }
      else { nx = 0; ny = 0; }   // a phone without motion access: the stack stays straight
      /* a mouse moves it gently; a phone a little more */
      const kx = coarse ? 14 : 13, ky = coarse ? 22 : 19;
      rx += (ny*-kx - rx)*.08; ry += (nx*ky - ry)*.08;
      stk.style.setProperty('--rx', rx.toFixed(2)+'deg'); stk.style.setProperty('--ry', ry.toFixed(2)+'deg');
      stk.style.setProperty('--gx', (40 + ry*1.6).toFixed(1)+'%'); stk.style.setProperty('--gy', (20 - rx*2).toFixed(1)+'%');
      d.style.setProperty('--sx', (-ry*.6).toFixed(1)+'px'); d.style.setProperty('--ss', (1 + Math.abs(ry)/90).toFixed(3));
    }
    requestAnimationFrame(loop);
  })();
});

}
