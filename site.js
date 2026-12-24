/* Subscribe to the private list (MailerLite). Resolves true when the address was accepted. */
window.JDCSubscribe = window.JDCSubscribe || function(email, name){
  if(performance.now() < 1200) return Promise.resolve(true); // too fast to be a person: pretend it worked, send nothing
  const b = new URLSearchParams(); b.set('fields[email]', email); if(name) b.set('fields[name]', name); b.set('ml-submit', '1'); b.set('anticsrf', 'true');
  return fetch('https://assets.mailerlite.com/jsonp/1286590/forms/207498188006884872/subscribe', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:b})
    .then(r => r.json()).then(j => !!j.success).catch(() => false);
};
/* JDC V5 — shared runtime for the inner pages.
   Same motion language as the homepage (V4): Lenis, dot + ring cursor, rolling buttons,
   slow reveals, the starry hero, the sand stream in the footer and the full-screen menu. */
if(!document.getElementById('entry')){
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;
const touchy = matchMedia('(pointer:coarse)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lerp = (a,b,k) => a+(b-a)*k;
const mouse = {x:-999, y:-999};
const JDC = window.JDC = {RM, fine, touchy, $, $$, lerp, mouse};

/* ---------------- Smooth scroll (Lenis) ---------------- */
let lenis = null;
if(window.Lenis && !RM){
  lenis = new Lenis({lerp:.1, wheelMultiplier:1, smoothWheel:true}); window.JDCLenis = lenis;
  (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
}
JDC.lenis = lenis;
/* back to top glides: a soft start, a long even middle and a soft landing */
const glide = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
const scrollToEl = (el, off=-110) => { if(lenis && el.id==='top'){ lenis.scrollTo(0,{duration:2.4,easing:glide}); return; }
  if(lenis) lenis.scrollTo(el,{duration:2,easing:t=>1-Math.pow(1-t,4),offset:off}); else el.scrollIntoView({behavior:RM?'auto':'smooth'}); };
JDC.scrollToEl = scrollToEl;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if(!a || a.closest('.mm-links')) return;
  const id = a.getAttribute('href'); if(id.length<2) return;
  const el = document.querySelector(id); if(!el) return;
  e.preventDefault(); scrollToEl(el);
});

/* ---------------- Page transition: the night closes softly, then opens once the next page is ready ---------------- */
const pt = $('.pt');
const PT_OUT = 640;   /* the night closing, ms (matches .pt.leave in site.css) */
let leaving = false;
function ptOpen(){
  if(!pt) return;
  const open = () => requestAnimationFrame(() => requestAnimationFrame(() => { pt.classList.remove('leave'); pt.classList.add('open'); }));
  if(document.readyState === 'complete') open();
  else { addEventListener('load', open, { once:true }); setTimeout(open, 1800); }
}
ptOpen();
function ptGo(href){
  if(leaving) return; leaving = true;
  if(pt && !RM) pt.classList.add('leave');
  setTimeout(() => { location.href = href; }, pt && !RM ? PT_OUT + 60 : 0);
}
/* warm the next page while the night is still closing */
const warm = new Set();
function prefetch(a){
  const href = a && a.getAttribute && a.getAttribute('href');
  if(!href || !/^\/[\w-]*(\?.*)?$/.test(href) || warm.has(href) || href === location.pathname) return;
  warm.add(href); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; document.head.appendChild(l);
}
document.addEventListener('pointerover', e => { if(e.pointerType === 'mouse') prefetch(e.target.closest && e.target.closest('a[href]')); }, { passive:true });
document.addEventListener('touchstart', e => { prefetch(e.target.closest && e.target.closest('a[href]')); }, { passive:true });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if(!a || e.defaultPrevented) return;
  if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const href = a.getAttribute('href');
  if(!/^\/[\w-]*([?#].*)?$/.test(href)) return;
  const [file, hash] = href.split('#');
  const here = location.pathname;
  e.preventDefault();
  if(file === here && hash){ const el = document.getElementById(hash); if(el) scrollToEl(el); history.replaceState(null,'','#'+hash); dispatchEvent(new HashChangeEvent('hashchange')); return; }
  ptGo(href);
});
addEventListener('pageshow', e => { if(e.persisted){ leaving = false; if(pt){ pt.classList.remove('leave'); pt.classList.add('open'); } } });
/* the same transition for a page opened from code (the journal's peeled corner) */
JDC.go = href => ptGo(href);

/* ---------------- Typography: no orphans ---------------- */
JDC.noOrphans = root => (root||document).querySelectorAll('main p, main h3, footer p, main li:not(.list li), main .desc, main summary').forEach(el => {
  if(el.dataset.no) return; el.dataset.no = 1;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let last = null;
  while(w.nextNode()) if(w.currentNode.nodeValue.trim()) last = w.currentNode;
  if(last){ const v = last.nodeValue, i = v.trimEnd().lastIndexOf(' '); if(i>0) last.nodeValue = v.slice(0,i)+' '+v.slice(i+1); }
});
JDC.noOrphans();

/* ---------------- Buttons: rolling label, arrow swap, fill from the entry point ---------------- */
const ARW = '<svg width="18" height="10" viewBox="0 0 18 10"><path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>';
JDC.buttons = root => (root||document).querySelectorAll('.btn').forEach(b => {
  if(b.dataset.btn) return; b.dataset.btn = 1;
  [...b.childNodes].forEach(n => { if(n.nodeType===3 && n.nodeValue.trim()){ const s = document.createElement('span'); s.className='roll'; const t = n.nodeValue.trim(); s.innerHTML = `<i>${t}</i><i aria-hidden="true">${t}</i>`; n.replaceWith(s); } });
  const a = b.querySelector('.arr'); if(a) a.innerHTML = ARW+ARW;
  b.addEventListener('pointerenter', e => { const f = b.querySelector('.fill'); if(!f) return; const r = b.getBoundingClientRect(); const x=e.clientX-r.left, y=e.clientY-r.top; f.style.left=x+'px'; f.style.top=y+'px'; /* big enough to reach the farthest corner */ f.style.setProperty('--fd',Math.ceil(2*Math.hypot(Math.max(x,r.width-x),Math.max(y,r.height-y))+8)+'px'); });
});
JDC.buttons();
JDC.setLabel = (btn, txt) => { const r = btn.querySelector('.roll'); if(r) r.innerHTML = `<i>${txt}</i><i aria-hidden="true">${txt}</i>`; };

/* ---------------- Cursor: dot + ring ---------------- */
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, {passive:true});
if(fine && matchMedia('(hover:hover)').matches){
  document.body.classList.add('custom-cursor');
  const dot = $('#dot'), ring = $('#ring'); let rx = innerWidth/2, ry = innerHeight/2;
  addEventListener('pointermove', () => { dot.style.transform = `translate(${mouse.x-3}px,${mouse.y-3}px)`; }, {passive:true});
  document.addEventListener('pointerover', e => {
    if(e.pointerType !== 'mouse') return;
    const v = e.target.closest('[data-cursor="view"]'), h = e.target.closest('[data-cursor="beam"]'), l = e.target.closest('a,button,summary,input,textarea,canvas.pad,.hold');
    ring.classList.toggle('view', !!v); ring.classList.toggle('link', !v && !!l); ring.classList.toggle('hide', !!h && !l);
  });
  (function loop(){ rx = lerp(rx,mouse.x,.14); ry = lerp(ry,mouse.y,.14); ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
}

/* ---------------- Announcement rotator ---------------- */
{ const s = $$('.announce span'); let i = 0;
  if(s.length > 1) setInterval(() => { const a = s[i]; a.classList.remove('on'); a.classList.add('out'); setTimeout(() => a.classList.remove('out'), 1000); i = (i+1)%s.length; s[i].classList.add('on'); }, 4200); }

/* ---------------- Nav: shrink on scroll, current page, bag count ---------------- */
const nav = $('#nav');
const setNavH = () => document.documentElement.style.setProperty('--navh', nav.offsetHeight+'px');
setNavH(); addEventListener('resize', setNavH); addEventListener('load', setNavH);
(function navLoop(){ nav.classList.toggle('scrolled', scrollY > 24); requestAnimationFrame(navLoop); })();
JDC.bag = n => { try{ if(n !== undefined) sessionStorage.setItem('jdc-bag', n); n = +(sessionStorage.getItem('jdc-bag')||0); }catch(e){ n = n||0; }
  const min = +(document.body.dataset.bag||0); n = Math.max(n, min);
  $$('.pill-bag .bn').forEach(b => b.textContent = n); return n; };
JDC.bag();

/* ---------------- Reveals and counters ---------------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(!e.isIntersecting) return; const el = e.target; el.classList.add('in'); io.unobserve(el);
  el.querySelectorAll('[data-count]').forEach(count); if(el.matches('[data-count]')) count(el);
  el.dispatchEvent(new CustomEvent('reveal'));
}), {threshold:.18});
JDC.io = io;
function count(c){ if(c.dataset.counted) return; c.dataset.counted = 1; const to = +c.dataset.count, t0 = performance.now();
  if(RM){ c.textContent = to; return; }
  (function f(n){ const k = Math.min(1,(n-t0)/1800); c.textContent = Math.round(to*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(f); })(t0); }
const REV = 'main h1, main h2, main .lead, main .intro, main section p:not(details p), main .list li, main .tile, main .btn, main .crumb, main .c-note>div, main .princ>div, main .proc>div, main .nums>div, main .how3>div, main .motion>div, main .pg, main .post, main .feat .pic, main .stepx>div, main .q-nav, main .q-group, main .ed, main .ek-img, main .pd-img, main .sum, main .steps3, main .secure, main .jf, main .more';
JDC.reveal = root => {
  const els = [...(root||document).querySelectorAll(REV)].filter(el => !el.closest('[data-noreveal]') && !el.classList.contains('reveal'));
  els.forEach(el => {
    el.classList.add('reveal');
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal')); const i = sib.indexOf(el);
    el.style.transitionDelay = ((i%4)*110)+'ms';
    io.observe(el);
  });
};
JDC.reveal();
document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
// elements that run their own animation when they enter
JDC.onView = (el, fn, opts={threshold:.3}) => { const o = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ o.unobserve(e.target); fn(e.target); } }), opts); o.observe(el); };

/* ---------------- Hero sky: image follows the mouse, stars drift away from the cursor ---------------- */
function sky(host, canvas, sceneEl, textEl, count){
  const v = {tx:0,ty:0,x:0,y:0}, c = canvas.getContext('2d'), dp = Math.min(devicePixelRatio,2); let W=0, H=0, vis=true;
  host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); v.tx=(e.clientX-r.left)/r.width*2-1; v.ty=(e.clientY-r.top)/r.height*2-1; });
  host.addEventListener('pointerleave', () => { v.tx=0; v.ty=0; });
  const size = () => { W = host.clientWidth; H = host.clientHeight; canvas.width = W*dp; canvas.height = H*dp; }; size(); addEventListener('resize', size); addEventListener('load', size);
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(host);
  const S = Array.from({length:count}, () => ({x:Math.random(), y:Math.pow(Math.random(),1.3)*.8, z:.35+Math.random()*.65, r:Math.random()*1.4+.5, tw:Math.random()*6.28, dx:0, dy:0, warm:Math.random()<.18}));
  (function loop(){
    if(vis && !RM){
      v.x = lerp(v.x,v.tx,.03); v.y = lerp(v.y,v.ty,.03);
      if(sceneEl) sceneEl.style.transform = `translate3d(${-v.x*8}px,${-v.y*5}px,0) scale(1.02)`;
      if(textEl) textEl.style.transform = `translate3d(${v.x*3}px,${v.y*2}px,0)`;
      c.setTransform(dp,0,0,dp,0,0); c.clearRect(0,0,W,H);
      const r = host.getBoundingClientRect(), mx = mouse.x-r.left, my = mouse.y-r.top, now = performance.now()/1000;
      for(const s of S){
        let px = s.x*W - v.x*14*s.z, py = s.y*H - v.y*9*s.z;
        const ddx = px+s.dx-mx, ddy = py+s.dy-my, d = Math.hypot(ddx,ddy)||1;
        if(d<160){ const f = (1-d/160)*2*s.z; s.dx += ddx/d*f; s.dy += ddy/d*f; }
        s.dx *= .965; s.dy *= .965; px += s.dx; py += s.dy;
        const near = d<180 ? 1-d/180 : 0, a = Math.min(1,(.55+.35*Math.sin(now*1.2+s.tw))*s.z + near*.5);
        c.fillStyle = s.warm ? `rgba(214,160,112,${a})` : `rgba(242,238,231,${a})`;
        c.beginPath(); c.arc(px,py,s.r*(1+near*.8),0,6.283); c.fill();
      }
    }
    requestAnimationFrame(loop);
  })();
}
JDC.sky = sky;
/* A hero with class "winter" shows the homepage's winter room, lit by the time of day in Amsterdam.
   Like on the homepage the photo stands still: no stars, no parallax, only the floating grains. */
$$('.pg-hero.winter').forEach(h => {
  const hr = +new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'numeric',hourCycle:'h23'}).format(new Date());
  const tod = hr<6 ? 'night' : hr<12 ? 'morning' : hr<18 ? 'afternoon' : 'evening', bg = h.querySelector('.bg'), im = new Image();
  h.dataset.tod = tod;
  im.onload = () => { bg.style.backgroundImage = `url(${im.src})`; bg.classList.add('lit'); };
  im.src = JDCIMG(`winter-${tod}.jpg`);
});
$$('.pg-hero:not(.winter)').forEach(h => {
  const cv = document.createElement('canvas'); cv.className = 'stars'; cv.setAttribute('aria-hidden','true');
  const after = h.querySelector('.veil') || h.firstChild; after.after(cv);
  sky(h, cv, h.querySelector('.bg'), h.querySelector('.in'), innerWidth < 700 ? 200 : 380);
});


/* ---------------- Hero dust: warm grains of magic sand float up, like on the homepage ---------------- */
function dust(host){
  const cv=document.createElement('canvas'); cv.className='dust'; cv.setAttribute('aria-hidden','true');
  const ref=host.querySelector(':scope>canvas.stars')||host.querySelector(':scope>.veil'); ref ? ref.after(cv) : host.prepend(cv);
  const c=cv.getContext('2d'), dp=Math.min(devicePixelRatio,2); let W=0,H=0, on=true;
  const size=()=>{ W=host.clientWidth; H=host.clientHeight; cv.width=W*dp; cv.height=H*dp; }; size(); addEventListener('resize',size); addEventListener('load',size);
  new IntersectionObserver(es=>on=es[0].isIntersecting).observe(host);
  const ridge=x=>H*(.62-.08*Math.sin(x*1.1+.4)+.05*x);
  const spawn=(g,init)=>{ g.x=Math.random(); const top=ridge(g.x); g.y=top+Math.pow(Math.random(),2.2)*(H-top); g.life=0; g.max=7+Math.random()*9; if(init) g.life=Math.random()*g.max;
    g.vy=.12+Math.random()*.38; g.vx=.05+Math.random()*.25; g.r=Math.random()*1.3+.35; g.ph=Math.random()*6.28; g.dx=0; g.dy=0; g.warm=Math.random()<.7; return g; };
  const G=Array.from({length:matchMedia('(max-width:700px)').matches?30:62},()=>spawn({},true));
  let last=performance.now();
  (function loop(now){
    const dt=Math.min(.05,(now-last)/1000); last=now;
    if(on && !RM){
      c.setTransform(dp,0,0,dp,0,0); c.clearRect(0,0,W,H); c.globalCompositeOperation='lighter';
      const r=host.getBoundingClientRect(), mx=mouse.x-r.left, my=mouse.y-r.top, t=now/1000;
      for(const g of G){
        g.life+=dt; if(g.life>g.max) spawn(g,false);
        const k=g.life/g.max, a=Math.sin(Math.PI*k)*.75;
        g.y-=g.vy*(1-k*.4)*(1+.25*Math.sin(t*.7+g.ph)); const px=g.x*W+Math.sin(t*.55+g.ph+g.y*.012)*18+Math.sin(t*1.3+g.ph*2)*4; g.x+=(g.vx+.12*Math.sin(t*.35+g.ph))/W;
        const ddx=px+g.dx-mx, ddy=g.y+g.dy-my, d=Math.hypot(ddx,ddy)||1;
        if(d<150){ const f=(1-d/150)*1.6; g.dx+=ddx/d*f; g.dy+=ddy/d*f; }
        g.dx*=.97; g.dy*=.97;
        const x=px+g.dx, y=g.y+g.dy, rad=g.r*(2.6+k), gr=c.createRadialGradient(x,y,0,x,y,rad), col=g.warm?'226,170,118':'242,232,214';
        gr.addColorStop(0,`rgba(${col},${a})`); gr.addColorStop(1,`rgba(${col},0)`);
        c.fillStyle=gr; c.fillRect(x-rad,y-rad,rad*2,rad*2);
      }
      c.globalCompositeOperation='source-over';
    }
    requestAnimationFrame(loop);
  })(last);
}
JDC.dust = dust;
document.querySelectorAll('.dial-hero, .lost').forEach(h => {
  const cv = document.createElement('canvas'); cv.className = 'stars'; cv.setAttribute('aria-hidden','true');
  const ref = h.querySelector(':scope>.veil'); ref ? ref.after(cv) : h.prepend(cv);
  sky(h, cv, h.querySelector(':scope>.bg'), null, innerWidth < 700 ? 160 : 300);
});
document.querySelectorAll('.pg-hero, .dial-hero, .lost').forEach(dust);

/* ---------------- Footer certificate: a glass slab that tilts in 3D ---------------- */
document.querySelectorAll('.cert-stage').forEach(st => { const ce=st.querySelector('.cert'), coarse=matchMedia('(hover:none),(pointer:coarse)').matches;
  if(ce){
  let vis=false, rx=0, ry=0, touch=null, tilt=null;
  new IntersectionObserver(es=>vis=es[0].isIntersecting,{rootMargin:'100px'}).observe(st);
  /* touch devices: tilting the phone tilts the slab, in any direction. It measures from the way
     you hold the phone and slowly re-centres on it. Without a motion sensor it turns as it scrolls. */
  if(coarse){
    const c1=v=>Math.max(-1,Math.min(1,v)); let base=null;
    /* iOS asks for motion access, and only counts a real tap (not a scroll). Keep asking on each tap
       until there is an answer; a tap on the certificate itself also asks. */
    let answered=false;
    const ask=()=>{ const D=window.DeviceOrientationEvent; if(answered || !D || typeof D.requestPermission!=='function') return;
      D.requestPermission().then(r=>{ answered=true; }).catch(()=>{}); };
    addEventListener('touchend',ask,{passive:true}); addEventListener('click',ask); ce.addEventListener('click',ask);
    addEventListener('deviceorientation',e=>{ if(e.beta==null||e.gamma==null) return;
      if(!base) base={b:e.beta,g:e.gamma};
      base.b+=(e.beta-base.b)*.008; base.g+=(e.gamma-base.g)*.008;
      tilt={x:c1((e.gamma-base.g)/16),y:c1((e.beta-base.b)/16)}; });
  }
  const cl=v=>Math.max(-1,Math.min(1,v));
  (function loop(){
    if(vis && !RM){
      const r=ce.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, t=performance.now()/1000;
      let nx, ny;
      if(!coarse){
        if(mouse.x<-900){ nx=Math.sin(t*.5)*.3; ny=Math.cos(t*.4)*.2; }
        else { nx=cl((mouse.x-cx)/(r.width*.9)); ny=cl((mouse.y-cy)/(r.height*1.6)); }
      } else if(tilt){ nx=tilt.x; ny=tilt.y; }
      else { nx=Math.sin(t*.55)*.45; ny=cl((cy-innerHeight/2)/(innerHeight/2))*-.9; }
      const k=tilt?.09:.06; rx+=(ny*-9-rx)*k; ry+=(nx*12-ry)*k;
      const s=ce.style, ex=ry/12, ey=-rx/9;
      s.setProperty('--rx',rx.toFixed(2)+'deg'); s.setProperty('--ry',ry.toFixed(2)+'deg');
      s.setProperty('--px',(ex*7).toFixed(1)+'px'); s.setProperty('--py',(ey*-5).toFixed(1)+'px');
      s.setProperty('--bx',(ex*3).toFixed(1)+'px'); s.setProperty('--by',(ey*-2).toFixed(1)+'px');
      s.setProperty('--gx',(50+ex*45).toFixed(1)+'%'); s.setProperty('--gy',(30-ey*50).toFixed(1)+'%');
      s.setProperty('--go',(.45+Math.min(1,Math.hypot(ex,ey))*.55).toFixed(2));
      s.setProperty('--sp',(50-ex*40).toFixed(1)+'%');
      let sh='';
      for(let i=1;i<=7;i++) sh+=`${(-ex*i*.9).toFixed(2)}px ${(ey*i*.9+i*.35).toFixed(2)}px 0 rgba(${i<3?'64,76,94':'30,40,56'},${i<3?.75:.6}),`;
      sh+=`${(-ex*30).toFixed(1)}px ${(46+ey*18).toFixed(1)}px 70px -26px rgba(0,0,0,.6)`;
      s.boxShadow=sh;
    }
    requestAnimationFrame(loop);
  })();
  }
});

/* The private list: a pop-up, not a new page */
if(document.getElementById('pl')){ const pl = $('#pl'), card = pl.querySelector('.pl-card'), form = $('#plForm'), em = $('#plEmail'), err = $('#plErr');
  let opener = null;
  let dusted = false;
  const set = o => {
    pl.classList.toggle('open', o); pl.setAttribute('aria-hidden', !o); document.body.classList.toggle('pl-on', o);
    const L = JDC.lenis; if(L) o ? L.stop() : L.start();
    if(o){ if(!dusted && JDC.dust){ JDC.dust(card); dusted = true; } setTimeout(() => (pl.classList.contains('done') ? pl.querySelector('.pl-done .btn') : em).focus({preventScroll:true}), 500); }
    else { if(opener) opener.focus({preventScroll:true}); if(pl.classList.contains('done')) setTimeout(() => { pl.classList.remove('done'); form.reset(); }, 900); }
  };
  $$('[data-pl-open]').forEach(b => b.addEventListener('click', () => { opener = b; set(true); }));
  pl.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if(e.key === 'Escape' && pl.classList.contains('open')) set(false);
    if(e.key === 'Tab' && pl.classList.contains('open')){ const f = [...card.querySelectorAll('button,input')].filter(x => x.offsetParent); if(!f.length) return;
      const a = f[0], z = f[f.length-1]; if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } } });
  em.addEventListener('input', () => { em.classList.remove('bad'); err.textContent = ''; });
  form.addEventListener('submit', e => { e.preventDefault();
    if(!/^\S+@\S+\.\S+$/.test(em.value.trim())){ em.classList.add('bad'); err.textContent = 'Please add a valid email address.'; em.focus(); return; }
    const n = $('#plName').value.trim(); const h = $('#plHello'); h.textContent = n ? n + ', ' + h.dataset.named : h.dataset.plain;
    const sb = form.querySelector('button[type=submit],button:not([type])'); if(sb) sb.disabled = true;
    JDCSubscribe(em.value.trim(), n).then(ok => { if(sb) sb.disabled = false;
      if(!ok){ err.textContent = 'That did not work. Please try again in a moment.'; return; }
      pl.classList.add('done'); setTimeout(() => pl.querySelector('.pl-done .btn').focus({preventScroll:true}), 300); }); });
}

/* ---------------- The monthly letter (a prototype: nothing is sent) ---------------- */
$$('form[data-letter]').forEach(f => { const em = f.querySelector('input[type=email]'), note = f.parentElement.querySelector('.note');
  em.addEventListener('input', () => em.classList.remove('bad'));
  f.addEventListener('submit', e => { e.preventDefault();
    if(!/^\S+@\S+\.\S+$/.test(em.value.trim())){ em.classList.add('bad'); note.classList.remove('ok'); note.textContent = 'Please add a valid email address.'; em.focus(); return; }
    note.classList.remove('ok'); note.textContent = ''; const addr = em.value.trim(), btn = f.querySelector('button'); if(btn) btn.disabled = true;
    JDCSubscribe(addr).then(ok => { if(btn) btn.disabled = false;
      if(!ok){ note.textContent = 'That did not work. Please try again in a moment.'; return; }
      f.reset(); em.blur(); if(window.JDCThanks) window.JDCThanks(f.dataset.letter || 'list'); else { note.classList.add('ok'); note.textContent = 'Thank you. Please check your inbox to confirm.'; } }); }); });

document.querySelectorAll('.nav a.u').forEach(a=>a.dataset.t=a.textContent.trim());

/* ---------------- Mobile menu ---------------- */
{ const mm = $('#mmenu'), bt = $('#burger');
  const set = o => { mm.classList.toggle('open',o); bt.setAttribute('aria-expanded',o); mm.setAttribute('aria-hidden',!o); document.body.classList.toggle('menu-open',o); if(lenis) o ? lenis.stop() : lenis.start(); };
  bt.addEventListener('click', () => set(true)); $('#mmClose').addEventListener('click', () => set(false));
  addEventListener('keydown', e => { if(e.key==='Escape' && mm.classList.contains('open')) set(false); });
  mm.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false))); }

/* ---------------- Details: smooth open and close (pages can add their own touch) ---------------- */
JDC.details = (d, hooks={}) => {
  const s = d.querySelector('summary'), a = d.querySelector('.ans'); if(!a) return; let anim = null;
  s.addEventListener('click', e => { e.preventDefault(); if(anim) anim.cancel();
    const ease = 'cubic-bezier(.65,0,.35,1)';
    if(d.classList.contains('op')){ d.classList.remove('op'); const h = a.offsetHeight; hooks.close && hooks.close(d);
      anim = a.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:RM?0:800,easing:ease}); anim.onfinish = () => { d.open = false; anim = null; }; }
    else { d.open = true; d.classList.add('op'); const h = a.offsetHeight; hooks.open && hooks.open(d);
      anim = a.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:RM?0:1000,easing:ease}); anim.onfinish = () => anim = null; }
  });
};

/* ---------------- Footer: clock and the sand stream along the top ---------------- */
function clock(){ const t = new Date().toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Amsterdam'}); const f = $('#ftClock'); if(f) f.textContent = 'Amsterdam | '+t; }
clock(); setInterval(clock, 20000);
{ const ft = $('#footer'), c = $('#sand');
  if(ft && c){ const x = c.getContext('2d'), dp = Math.min(devicePixelRatio,2); let W=0, H=560, vis=false; const ce = ft.querySelector('.cert');
  const sz = () => { W = ft.clientWidth; const fr = ft.getBoundingClientRect(), cr = ce.getBoundingClientRect(), lk = ft.querySelector('.f-links').getBoundingClientRect(); H = Math.round(W<760 ? (cr.bottom+lk.top)/2-fr.top : Math.max(560, cr.top-fr.top+cr.height/2)); c.style.height = H+'px'; c.width = W*dp; c.height = H*dp; };
  addEventListener('load', sz); sz(); addEventListener('resize', sz);
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(ft);
  const G = Array.from({length:1500}, () => ({dir:Math.random()<.5?1:-1, x:Math.pow(Math.random(),1.7), y:Math.pow(Math.random(),1.25), v:.12+Math.random()*.5, s:Math.random()*1.4+.5, ph:Math.random()*6.28, c:Math.random()<.16?'160,110,72':(Math.random()<.08?'154,163,173':'242,238,231'), dx:0, dy:0}));
  (function loop(){
    if(vis && !RM){
      x.setTransform(dp,0,0,dp,0,0); x.clearRect(0,0,W,H);
      const r = ft.getBoundingClientRect(), mx = mouse.x-r.left, my = mouse.y-r.top, t = performance.now()/1000;
      for(const g of G){
        g.x += g.v/W*1.4; if(g.x>1){ g.x = Math.random()*.15; g.y = Math.pow(Math.random(),1.25); }
        const bx = (g.dir>0?g.x:1-g.x)*W, by = 24+g.y*(H-60)+Math.sin(g.x*7+t*.6+g.ph)*16;
        const ddx = bx+g.dx-mx, ddy = by+g.dy-my, d = Math.hypot(ddx,ddy);
        if(d<160){ const f = (1-d/160)*3.2, j = (Math.random()-.5)*.9; g.dx += (ddx/d+j)*f; g.dy += (ddy/d-j)*f; }
        g.dx *= .975; g.dy *= .975;
        const fadeX = Math.min(1,(1-g.x)*1.4), a = (1-Math.pow(g.y,1.6)*.85)*.8*fadeX;
        x.fillStyle = `rgba(${g.c},${a})`; x.fillRect(bx+g.dx, by+g.dy, g.s, g.s);
      }
    }
    requestAnimationFrame(loop);
  })(); }
}

/* ---------------- Small helpers for the signature pieces ---------------- */
JDC.grainColor = () => Math.random()<.18 ? '196,154,120' : (Math.random()<.08 ? '154,163,173' : '233,220,203');
JDC.vibrate = ms => { try{ navigator.vibrate && navigator.vibrate(ms); }catch(e){} };

/* Hold to claim / reserve (template and edition pages). You do not click, you keep pressing: a ring of sand fills
   around the button in two seconds. Let go and the sand runs back. */
JDC.hold = (hold, after, onDone) => {
const arc = hold.querySelector('#arc'), C = 150.8, DUR = 2000;
const cv = hold.querySelector('.hsand'), x = cv.getContext('2d'), dp = Math.min(devicePixelRatio,2);
cv.width = 112*dp; cv.height = 132*dp;
let p = 0, pressing = false, done = false, last = performance.now(), raf = 0;
const G = [];
const ringC = () => { const r = hold.querySelector('.ring').getBoundingClientRect(), h = cv.getBoundingClientRect(); return {x:r.left-h.left+r.width/2, y:r.top-h.top+r.height/2}; };
function tick(now){
  const dt = Math.min(50, now-last); last = now;
  if(!done){ p = pressing ? Math.min(1, p + dt/DUR) : Math.max(0, p - dt/(DUR*.45)); }
  arc.style.strokeDashoffset = (C*(1-p)).toFixed(2);
  // grains: while pressing they stream onto the ring, when released they fall away
  const c = ringC(), R = 24*(hold.querySelector('.ring').getBoundingClientRect().width/52);
  if(!RM && !done){
    if(pressing && p<1) for(let i=0;i<3;i++){ const a = -Math.PI/2 + p*6.283*Math.random(); G.push({x:c.x+Math.cos(a)*(R+26), y:c.y+Math.sin(a)*(R+26), tx:c.x+Math.cos(a)*R, ty:c.y+Math.sin(a)*R, life:0, in:1, s:Math.random()*1.3+.6}); }
    if(!pressing && p>0) for(let i=0;i<2;i++){ const a = -Math.PI/2 + p*6.283*Math.random(); G.push({x:c.x+Math.cos(a)*R, y:c.y+Math.sin(a)*R, vx:(Math.random()-.5)*.6, vy:Math.random()*.4, life:0, in:0, s:Math.random()*1.3+.6}); }
  }
  x.setTransform(dp,0,0,dp,0,0); x.clearRect(0,0,112,132);
  for(let i=G.length-1;i>=0;i--){ const g = G[i]; g.life += dt;
    if(g.in){ const k = Math.min(1, g.life/420); g.cx = g.x+(g.tx-g.x)*k; g.cy = g.y+(g.ty-g.y)*k; if(k>=1){ G.splice(i,1); continue; } x.fillStyle = `rgba(233,220,203,${.9*(1-k*.4)})`; x.fillRect(g.cx,g.cy,g.s,g.s); }
    else { g.vy += .025; g.x += g.vx; g.y += g.vy; const a = 1-g.life/900; if(a<=0){ G.splice(i,1); continue; } x.fillStyle = `rgba(196,154,120,${a})`; x.fillRect(g.x,g.y,g.s,g.s); }
  }
  if(p >= 1 && !done) claim();
  if(pressing || p > 0 || G.length) raf = requestAnimationFrame(tick); else raf = 0;
}
const start = e => { if(done) return; if(e) e.preventDefault(); pressing = true; hold.classList.add('pressing'); if(RM){ p = 1; } last = performance.now(); if(!raf) raf = requestAnimationFrame(tick); };
const stop = () => { pressing = false; hold.classList.remove('pressing'); };
hold.addEventListener('pointerdown', e => { hold.setPointerCapture && hold.setPointerCapture(e.pointerId); start(e); });
hold.addEventListener('pointerup', stop); hold.addEventListener('pointercancel', stop); hold.addEventListener('lostpointercapture', stop);
hold.addEventListener('contextmenu', e => e.preventDefault());
hold.addEventListener('keydown', e => { if((e.key===' '||e.key==='Enter') && !e.repeat){ e.preventDefault(); start(); } });
hold.addEventListener('keyup', e => { if(e.key===' '||e.key==='Enter') stop(); });
hold.addEventListener('click', e => e.preventDefault());
function claim(){
  done = true; pressing = false; hold.classList.remove('pressing'); hold.classList.add('done');
  JDC.vibrate(40);
  hold.querySelector('.hl').innerHTML = '<b>Reserved for you</b><small>Held while you check out</small>';
  // a burst of sand from the ring
  const c = ringC(); for(let i=0;i<90;i++){ const a = Math.random()*6.283; G.push({x:c.x+Math.cos(a)*24, y:c.y+Math.sin(a)*24, vx:Math.cos(a)*(Math.random()*1.6+.3), vy:Math.sin(a)*(Math.random()*1.6+.3)-.6, life:0, in:0, s:Math.random()*1.4+.6}); }
  JDC.bag(1); if(onDone) onDone();
  setTimeout(() => { const a = after; a.hidden = false; requestAnimationFrame(() => a.classList.add('in')); }, 700);
}
};

/* One straight line connects a row of steps (studio: the weeks, thank-you: what happens next). It is drawn while you scroll (and runs back
   when you scroll up); a step lights up when the line reaches it. The path is measured from the cards:
   across above them on a wide screen, straight down behind them on a tablet and a phone. */
JDC.line = (box, cards) => { const svg = box.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const mk = (n, c) => { const e = document.createElementNS(NS, n); e.setAttribute('class', c); svg.appendChild(e); return e; };
  const guide = mk('path','guide'), draw = mk('path','draw'), halos = cards.map(() => mk('circle','halo')), nodes = cards.map(() => mk('circle','node')), glow = mk('circle','glow'), tip = mk('circle','tip');
  let L = 1, stops = [], cur = 0, vis = false;
  // the place of a card in the box, without the reveal's transform
  const place = c => { let x = 0, y = 0, e = c; while(e && e !== box){ x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return {x:x + c.offsetWidth/2, y}; };
  const measure = () => {
    const P = cards.map(place), row = P[1].y === P[0].y, up = row ? 40 : 26; P.forEach(p => p.y -= up);
    let d = `M${row ? -Math.max(0, box.getBoundingClientRect().left) : P[0].x} ${row ? P[0].y : P[0].y-62} L${P[0].x} ${P[0].y}`;
    const len = () => { draw.setAttribute('d', d); return draw.getTotalLength(); };
    const S = [len()];
    for(let i = 1; i < P.length; i++){ d += ` L${P[i].x} ${P[i].y}`; S.push(len()); }
    L = S[S.length-1]; stops = S.map(v => v/L); guide.setAttribute('d', d);
    draw.style.strokeDasharray = L + ' ' + (L+10);
    P.forEach((p, i) => [nodes[i], halos[i]].forEach(n => { n.setAttribute('cx', p.x); n.setAttribute('cy', p.y); n.setAttribute('r', 6); }));
    tip.setAttribute('r', 3); glow.setAttribute('r', 10); paint();
  };
  const paint = () => {
    draw.style.strokeDashoffset = L*(1-cur);
    const p = draw.getPointAtLength(L*cur), show = cur > .002 && cur < .995;
    [tip, glow].forEach(e => { e.setAttribute('cx', p.x); e.setAttribute('cy', p.y); e.style.display = show ? '' : 'none'; });
    stops.forEach((s, i) => { const on = cur >= s - .004; nodes[i].classList.toggle('on', on); halos[i].classList.toggle('on', on); cards[i].classList.toggle('lit', on); });
  };
  /* where the pen should be: it follows a reading line through the section */
  const goal = () => { const r = box.getBoundingClientRect(), vh = innerHeight, tall = r.height > vh*.95;
    const a = tall ? vh*.62 - r.top : vh*.72 - r.top, span = tall ? Math.max(1, r.height - cards[cards.length-1].offsetHeight*.75) : vh*.52; return Math.max(0, Math.min(1, a/span)); };
  if(RM) cur = 1; else box.classList.add('drawing');
  measure(); new ResizeObserver(measure).observe(box); if(document.fonts) document.fonts.ready.then(measure);
  if(!RM){ new IntersectionObserver(es => vis = es[0].isIntersecting, {rootMargin:'20%'}).observe(box);
    (function loop(){ if(vis){ const g = goal(), n = cur + (g-cur)*.07; if(Math.abs(n-cur) > .00005){ cur = Math.abs(g-n) < .0006 ? g : n; paint(); } } requestAnimationFrame(loop); })(); }
};
}
