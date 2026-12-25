/* <body class="locked"> in the prototype: Webflow cannot give the body a class */
document.body.classList.add('locked');
/* hero typer (inline in the prototype hero) */
(function(){var c=document.querySelector('.hero h1 .cap');c.innerHTML=c.textContent.split(' ').map(function(w){return '<span class="w" aria-hidden="true">'+w.split('').map(function(l){return '<span class="ch">'+l+'</span>'}).join('')+'</span>'}).join('<span class="ch" aria-hidden="true"> </span>')+'<span class="caret" aria-hidden="true"></span>'})()

{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;
const params = new URLSearchParams(location.search);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lerp=(a,b,k)=>a+(b-a)*k;

/* ---------------- Smooth scroll (Lenis) ---------------- */
let lenis=null;
if(window.Lenis && !RM){
  lenis=new Lenis({lerp:.1,wheelMultiplier:1,smoothWheel:true}); window.JDCLenis=lenis;
  (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
}
/* back to top glides: a soft start, a long even middle and a soft landing */
const glide=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const scrollToEl=(el)=>{ if(lenis && el.id==='top'){ lenis.scrollTo(0,{duration:2.4,easing:glide}); return; } if(lenis) lenis.scrollTo(el,{duration:2,easing:t=>1-Math.pow(1-t,4),offset:el.id==='top'?0:-90}); else el.scrollIntoView({behavior:'smooth'}); };
$$('a[href^="#"]:not(.mm-links a)').forEach(a=>a.addEventListener('click',e=>{ const id=a.getAttribute('href'); if(id.length<2) return; const el=document.querySelector(id); if(!el) return; e.preventDefault(); scrollToEl(el); }));

/* ---------------- Typography: no orphans ---------------- */
$$('main p, main h3, footer p, .ed-card .desc').forEach(el=>{
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); let last=null; while(w.nextNode()) if(w.currentNode.nodeValue.trim()) last=w.currentNode;
  if(last){ const v=last.nodeValue, i=v.trimEnd().lastIndexOf(' '); if(i>0) last.nodeValue=v.slice(0,i)+' '+v.slice(i+1); }
});

/* ---------------- Buttons: rolling label, arrow swap, magnetic, fill from entry point ---------------- */
const ARW='<svg width="18" height="10" viewBox="0 0 18 10"><path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>';
$$('.btn').forEach(b=>{
  [...b.childNodes].forEach(n=>{ if(n.nodeType===3 && n.nodeValue.trim()){ const s=document.createElement('span'); s.className='roll'; const t=n.nodeValue.trim(); s.innerHTML=`<i>${t}</i><i aria-hidden="true">${t}</i>`; n.replaceWith(s); } });
  const a=b.querySelector('.arr'); if(a) a.innerHTML=ARW+ARW;
  b.addEventListener('pointerenter',e=>{ const f=b.querySelector('.fill'), r=b.getBoundingClientRect(); const x=e.clientX-r.left, y=e.clientY-r.top; f.style.left=x+'px'; f.style.top=y+'px'; /* big enough to reach the farthest corner */ f.style.setProperty('--fd',Math.ceil(2*Math.hypot(Math.max(x,r.width-x),Math.max(y,r.height-y))+8)+'px'); });
});

/* ---------------- Entry: loader, swiper, particle morph ---------------- */
const entry=$('#entry'), knob=$('#knob'), swiper=$('#swiper'), fillEl=swiper.querySelector('.sfill'), stext=swiper.querySelector('.stext');
let loaded=0;
const lt=setInterval(()=>{ loaded=Math.min(100,loaded+Math.ceil(Math.random()*9)); $('#entry .progress').style.width=loaded+'%'; $('#pct').textContent='Loading | '+loaded+'%'; if(loaded>=100){clearInterval(lt); $('#pct').style.transition='opacity 1.2s'; $('#pct').style.opacity='0';} },90);
let dragging=false, startX=0, pos=0, target=0, raf=0, done=false;
const maxX=()=>swiper.clientWidth-knob.offsetWidth-12;
const FILL0=72;
function setPos(x){ pos=Math.max(0,Math.min(maxX(),x)); const k=maxX()||1; knob.style.transform=`translate3d(${pos}px,0,0)`; fillEl.style.transform=`translate3d(${pos+FILL0-swiper.clientWidth}px,0,0)`; stext.style.opacity=Math.max(0,1-pos/k*1.2); swiper.setAttribute('aria-valuenow',Math.round(pos/k*100)); }
/* the knob glides after the finger instead of jumping to it */
let lastT=0;
function follow(now){
  const dt=Math.min(64,now-(lastT||now)); lastT=now; const k=1-Math.pow(0.8,dt/16.67);
  pos+=(target-pos)*k; if(Math.abs(target-pos)<0.25) pos=target;
  setPos(pos);
  if(dragging||pos!==target) raf=requestAnimationFrame(follow); else { raf=0; lastT=0; }
}
let downX=0, moved=0;
swiper.addEventListener('pointerdown',e=>{ if(done) return; e.preventDefault(); try{ swiper.setPointerCapture(e.pointerId); }catch(_){} dragging=true; moved=0; downX=e.clientX; startX=e.clientX-pos; target=pos; knob.style.transition=fillEl.style.transition='none'; knob.classList.add('drag'); if(!raf) raf=requestAnimationFrame(follow); });
addEventListener('pointermove',e=>{ if(!dragging) return; moved=Math.max(moved,Math.abs(e.clientX-downX)); target=Math.max(0,Math.min(maxX(),e.clientX-startX)); },{passive:true});
function release(){ if(!dragging) return; dragging=false; cancelAnimationFrame(raf); raf=0; lastT=0; const intent=target; if(moved<6 || intent>maxX()*0.5) complete(); else springBack(); }
addEventListener('pointerup',release);
addEventListener('pointercancel',()=>{ if(dragging){ dragging=false; cancelAnimationFrame(raf); raf=0; springBack(); } });
const GLIDE='transform .9s cubic-bezier(.22,.61,.36,1)';
function springBack(){ knob.style.transition=fillEl.style.transition=GLIDE; setPos(0); stext.style.opacity=1; knob.classList.remove('drag'); setTimeout(()=>{knob.style.transition=fillEl.style.transition='';},920); }
swiper.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key==='ArrowRight') complete(); });
document.addEventListener('keydown',e=>{ if(e.key==='Enter' && !entry.classList.contains('gone') && document.activeElement.tagName!=='INPUT') complete(); });
function unlock(){ document.body.classList.remove('locked'); if(lenis) lenis.start(); heroIntro(); }
/* hero intro: the first line types itself letter by letter; when it is written it simply stays.
   Then "Owned by one." fades in, then the text, the buttons and the rest, one after the other. */
function heroIntro(){
  if(heroIntro.ran) return; heroIntro.ran = 1;
  const root = document.documentElement, cap = document.querySelector('.hero h1 .cap');
  const caret = cap && cap.querySelector('.caret');
  if(!root.classList.contains('hi-wait') || !caret){ root.classList.remove('hi-wait'); if(caret) caret.remove(); return; }
  const chs = [...cap.querySelectorAll('.ch')], items = [...document.querySelectorAll('.hero .hi')];
  let i = 0;
  const type = () => {
    if(i < chs.length){ const c = chs[i++]; c.classList.add('on'); c.after(caret); setTimeout(type, c.textContent === ' ' ? 60 : 70 + Math.random()*60); return; }
    setTimeout(() => { caret.classList.add('off');
      items.forEach((el, k) => setTimeout(() => el.classList.add('in'), k ? 900 + (k-1)*320 : 0));
      setTimeout(() => { root.classList.remove('hi-wait'); caret.remove(); }, 900 + items.length*320 + 1600);
    }, 700);
  };
  setTimeout(type, 500);
}
if(lenis) lenis.stop();
function complete(){
  if(done) return; done=true;
  knob.style.transition=fillEl.style.transition=GLIDE;
  setPos(maxX()); stext.style.opacity=0;
  morph(()=>setTimeout(poof,450));
}
function morph(onDone){
  const title=$('#entryTitle');
  if(RM){ title.innerHTML='Welcome <em>inside.</em>'; return onDone(); }
  const cv=$('#morph'), ctx=cv.getContext('2d'), dpr=Math.min(devicePixelRatio,2);
  const W=entry.clientWidth, H=entry.clientHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  const r=title.getBoundingClientRect(), er=entry.getBoundingClientRect();
  const cx=r.left-er.left+r.width/2, cy=r.top-er.top+r.height/2;
  const fs=parseFloat(getComputedStyle(title).fontSize);
  const segA=[{t:'Enter our ',it:false},{t:'collection',it:true}], segB=[{t:'Welcome ',it:false},{t:'inside.',it:true}];
  function sample(segs){
    const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
    let size=fs; const font=(s,it)=>`${it?'italic ':''}300 ${s}px Fraunces`;
    const measure=()=>segs.reduce((a,s)=>{x.font=font(size,s.it); s.w=x.measureText(s.t).width; return a+s.w;},0);
    let total=measure(); if(total>W*.92){ size*=W*.92/total; total=measure(); }
    x.fillStyle='#fff'; x.textBaseline='middle'; let px=cx-total/2;
    segs.forEach(s=>{ x.font=font(size,s.it); x.fillText(s.t,px,cy); px+=s.w; });
    const d=x.getImageData(0,0,W,H).data, pts=[], gap=W<700?2:3;
    for(let y=0;y<H;y+=gap) for(let xx=0;xx<W;xx+=gap) if(d[(y*W+xx)*4+3]>140) pts.push([xx,y]);
    return pts;
  }
  const A=sample(segA), B=sample(segB);
  const n=Math.max(A.length,B.length), P=[];
  for(let i=0;i<n;i++){
    const a=A[i%A.length], b=B[Math.floor(i*B.length/n)];
    const ang=Math.random()*Math.PI*2, dist=60+Math.random()*240;
    P.push({ax:a[0],ay:a[1],mx:a[0]+Math.cos(ang)*dist,my:a[1]+Math.sin(ang)*dist*0.6-60*Math.random(),bx:b[0],by:b[1],d:Math.random()*180,c:Math.random()<.13?'139,94,60':'242,238,231',s:Math.random()*1.2+0.9});
  }
  title.classList.add('hide');
  const T1=650, T2=850, END=T1+180+T2, start=performance.now();
  const eo=t=>1-Math.pow(1-t,3), eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  let swapped=false;
  (function frame(now){
    const t=now-start; ctx.clearRect(0,0,W,H);
    const reveal=Math.max(0,Math.min(1,(t-(T1+T2*.45))/(END-(T1+T2*.45))));
    if(!swapped && t>T1){ swapped=true; title.innerHTML='Welcome <em>inside.</em>'; title.style.animation='none'; title.style.opacity=0; title.classList.remove('hide'); }
    if(swapped) title.style.opacity=eo(reveal);
    for(const p of P){
      let x,y,a=1;
      if(t<T1+p.d){ const k=eo(Math.min(1,t/(T1+p.d))); x=p.ax+(p.mx-p.ax)*k; y=p.ay+(p.my-p.ay)*k; a=1-k*0.5; }
      else { const k=eio(Math.min(1,(t-T1-p.d)/T2)); x=p.mx+(p.bx-p.mx)*k; y=p.my+(p.by-p.my)*k; a=(0.5+k*0.5)*(1-reveal); }
      if(a<=0.01) continue;
      ctx.fillStyle=`rgba(${p.c},${a})`; ctx.fillRect(x,y,p.s,p.s);
    }
    if(t<END) requestAnimationFrame(frame);
    else { title.style.opacity=1; ctx.clearRect(0,0,W,H); onDone(); }
  })(start);
}
/* the poof: everything bursts from the centre and the page opens underneath */
function poof(){
  if(RM){ entry.classList.add('gone'); unlock(); return; }
  const W=innerWidth, H=innerHeight, dpr=Math.min(devicePixelRatio,2), cx=W/2, cy=H/2, R=Math.hypot(W,H)/2;
  const cv=document.createElement('canvas'); cv.id='dissolve'; document.body.appendChild(cv);
  cv.width=W*dpr; cv.height=H*dpr; const ctx=cv.getContext('2d'); ctx.scale(dpr,dpr);
  const off=document.createElement('canvas'); off.width=W; off.height=H; const o=off.getContext('2d');
  o.fillStyle='#fff'; o.textBaseline='middle';
  const t=$('#entryTitle'), tr=t.getBoundingClientRect(), fs=getComputedStyle(t).fontSize;
  o.textAlign='left'; const nodes=[...t.childNodes]; const fnt=nd=>`${nd.nodeName==='EM'?'italic ':''}300 ${fs} Fraunces`;
  let px=tr.left+tr.width/2-nodes.reduce((w,nd)=>{o.font=fnt(nd); return w+o.measureText(nd.textContent).width;},0)/2;
  nodes.forEach(nd=>{ const it=nd.nodeName==='EM'; o.font=`${it?'italic ':''}300 ${fs} Fraunces`; o.fillText(nd.textContent,px,tr.top+tr.height/2); px+=o.measureText(nd.textContent).width; });
  o.textAlign='center';
  [$('.entry-sub')].forEach(el=>{ const r=el.getBoundingClientRect(), cs=getComputedStyle(el); o.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.fillText(el.textContent,r.left+r.width/2,r.top+r.height/2); });
  const sw=swiper.getBoundingClientRect(); o.strokeStyle='#fff'; o.lineWidth=1.5; o.beginPath(); o.roundRect(sw.left,sw.top,sw.width,sw.height,sw.height/2); o.stroke();
  const P=[], gap=W<700?2:3;
  const mk=(x,y,b)=>{ let dx=x-cx, dy=y-cy, d=Math.hypot(dx,dy)||1; const sp=(2.5+Math.random()*5.5)*(b>.8?1:1.3);
    return {x,y,vx:dx/d*sp+(Math.random()-.5)*1.6,vy:dy/d*sp+(Math.random()-.5)*1.6,d:(d/R)*160*Math.random(),s:Math.random()*1.4+.7,b,c:Math.random()<.16?'186,130,86':'242,238,231'}; };
  const grab=cx2=>{ const d=cx2.getImageData(0,0,W,H).data; for(let y=0;y<H;y+=gap) for(let x=0;x<W;x+=gap) if(d[(y*W+x)*4+3]>110) P.push(mk(x,y,1)); };
  grab(o);
  try{ const l=document.createElement('canvas'); l.width=W; l.height=H; const lc=l.getContext('2d'), li=$('#entry .logo'), lg=li.getBoundingClientRect(); lc.drawImage(li,lg.left,lg.top,lg.width,lg.height); grab(lc); }catch(e){}
  // a firework core in the middle
  for(let i=0;i<(W<700?700:1500);i++){ const a=Math.random()*6.283, rr=Math.random()*40; const p=mk(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,.9); p.vx*=1.6; p.vy*=1.6; p.d=Math.random()*80; P.push(p); }
  $('.entry-inner').style.visibility='hidden';
  // a see-through fade: the night turns transparent while the grains fly apart, so the page shows through
  entry.style.transition='opacity 1.1s cubic-bezier(.4,0,.2,1), visibility 0s 1.1s'; requestAnimationFrame(()=>entry.classList.add('gone'));
  const start=performance.now(), END=1900;
  const eo=k=>1-Math.pow(1-k,3);
  (function frame(now){
    const t=now-start; ctx.clearRect(0,0,W,H);
    for(const p of P){
      const q=Math.max(0,t-p.d)/1000, e=1-Math.exp(-q*2.6);
      const x=p.x+p.vx*e*110, y=p.y+p.vy*e*110+q*q*14;
      const a=p.b*Math.max(0,1-(t-p.d)/(END-200));
      if(a<=.01) continue;
      ctx.fillStyle=`rgba(${p.c},${a})`; ctx.fillRect(x,y,p.s,p.s);
    }
    if(t<END) requestAnimationFrame(frame);
    else cv.remove();
  })(start);
  setTimeout(unlock,300);
}
$('#replay').addEventListener('click',()=>{ location.href=location.pathname; });
const fromSite=(()=>{try{const r=new URL(document.referrer);return r.origin===location.origin&&r.pathname!==location.pathname}catch(e){return false}})();
if(params.has('skip')||fromSite){
  /* arriving from another page: the entry stays as a quiet night curtain, then lifts once the page is ready */
  done=true; entry.classList.add('curtain'); let lifted=0;
  const lift=()=>{ if(lifted) return; lifted=1; if(RM) entry.style.transition='none'; entry.classList.add('gone'); unlock(); };
  if(document.readyState==='complete') setTimeout(lift,80);
  else { addEventListener('load',()=>setTimeout(lift,80),{once:true}); setTimeout(lift,1800); }
}
/* leaving: the night closes softly before the next page opens (same as the inner pages) */
let leaving=false;
function ptGo(href){
  if(leaving) return; leaving=true;
  if(RM){ location.href=href; return; }
  const pt=document.createElement('div'); pt.className='pt open'; pt.setAttribute('aria-hidden','true'); document.body.appendChild(pt);
  void pt.offsetWidth; pt.classList.remove('open'); pt.classList.add('leave');
  setTimeout(()=>{ location.href=href; },700);
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]'); if(!a||e.defaultPrevented) return;
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target) return;
  const href=a.getAttribute('href'); if(!/^\/[\w-]*([?#].*)?$/.test(href)) return;
  const file=href.split('#')[0]; if(file===location.pathname||file==='') return;
  e.preventDefault(); ptGo(href);
});
addEventListener('pageshow',e=>{ if(e.persisted){ leaving=false; document.querySelectorAll('.pt').forEach(p=>p.remove()); } });

/* ---------------- Cursor: dot + ring ---------------- */
const mouse={x:-999,y:-999};
addEventListener('pointermove',e=>{ mouse.x=e.clientX; mouse.y=e.clientY; },{passive:true});
if(fine && matchMedia('(hover:hover)').matches){
  document.body.classList.add('custom-cursor');
  const dot=$('#dot'), ring=$('#ring'); let rx=innerWidth/2, ry=innerHeight/2;
  addEventListener('pointermove',()=>{ dot.style.transform=`translate(${mouse.x-3}px,${mouse.y-3}px)`; },{passive:true});
  document.addEventListener('pointerover',e=>{ if(e.pointerType!=='mouse') return; const l=e.target.closest('a,button,summary,.knob,input'), v0=e.target.closest('[data-cursor="view"]'), v=v0&&!(l&&l!==v0&&v0.contains(l)); ring.classList.toggle('view',!!v); ring.classList.toggle('link',!v&&!!l); });
  (function loop(){ rx=lerp(rx,mouse.x,.14); ry=lerp(ry,mouse.y,.14); ring.style.transform=`translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
}

/* ---------------- Sand you can push away: card backs and edition tiles ---------------- */
function sandField(host,cv,count,prox,touchMode){
  const x=cv.getContext('2d'), dp=Math.min(devicePixelRatio,2); let W=0,H=0,on=0,target=0,raf=0,vis=false;
  const G=Array.from({length:count},()=>({hx:Math.random(),hy:Math.random(),ox:0,oy:0,vx:0,vy:0,s:Math.random()*1.5+.6,ph:Math.random()*6.28,c:Math.random()<.2?'196,154,120':(Math.random()<.1?'154,163,173':'242,238,231'),a:.35+Math.random()*.6}));
  function frame(){
    if(cv.clientWidth!==W||cv.clientHeight!==H){ W=cv.clientWidth; H=cv.clientHeight; cv.width=W*dp; cv.height=H*dp; }
    if(prox){ const hr=host.getBoundingClientRect(); const ddx=Math.max(hr.left-mouse.x,0,mouse.x-hr.right), ddy=Math.max(hr.top-mouse.y,0,mouse.y-hr.bottom);
      target=Math.max(0,1-Math.hypot(ddx,ddy)/280); }
    on=lerp(on,target,.06);
    if(prox){ host.style.background=`rgba(18,27,43,${(.28+.18*on).toFixed(3)})`; host.style.borderColor=`rgba(242,238,231,${(.14+.2*on).toFixed(3)})`; }
    x.setTransform(dp,0,0,dp,0,0); x.clearRect(0,0,W,H);
    const r=cv.getBoundingClientRect(), pt=touchMode?(host._pt||{x:-9999,y:-9999}):mouse, mx=pt.x-r.left, my=pt.y-r.top, t=performance.now()/1000;
    for(const g of G){
      const bx=g.hx*W+Math.sin(t*.4+g.ph)*6, by=g.hy*H+Math.cos(t*.35+g.ph)*6;
      const px=bx+g.ox, py=by+g.oy, dx=px-mx, dy=py-my, d=Math.hypot(dx,dy)||1;
      if(d<120){ const f=(1-d/120)*2.2; g.vx+=dx/d*f; g.vy+=dy/d*f; }
      g.vx+=-g.ox*.006; g.vy+=-g.oy*.006; g.vx*=.9; g.vy*=.9; g.ox+=g.vx; g.oy+=g.vy;
      x.fillStyle=`rgba(${g.c},${g.a*on})`; x.fillRect(px,py,g.s,g.s);
    }
    const keep=prox?vis:(on>.01||target);
    if(keep) raf=requestAnimationFrame(frame); else { raf=0; x.clearRect(0,0,W,H); }
  }
  if(prox){ new IntersectionObserver(es=>{ vis=es[0].isIntersecting && !RM; if(vis&&!raf) raf=requestAnimationFrame(frame); }).observe(host); return; }
  if(touchMode){ host._sand=v=>{ if(RM) return; target=v?1:0; if(v&&!raf) raf=requestAnimationFrame(frame); }; return; }
  host.addEventListener('pointerenter',()=>{ if(RM) return; target=1; if(!raf) raf=requestAnimationFrame(frame); });
  host.addEventListener('pointerleave',()=>{ target=0; });
}
{ const tm=!fine && matchMedia('(hover:none),(pointer:coarse)').matches;
  if(fine||tm){
    $$('.card .media').forEach(m=>sandField(m,m.querySelector('.back .pf'),tm?260:420,false,tm));
    const rl=$('#released'); if(rl&&rl.querySelector('.pf')) sandField(rl,rl.querySelector('.pf'),tm?120:170,false,tm);
  } }

/* ---------------- Sky: image follows the mouse a little, stars drift away from the cursor ---------------- */
function sky(host,canvas,sceneEl,textEl,count,isOn){
  const v={tx:0,ty:0,x:0,y:0}, c=canvas.getContext('2d'), dp=Math.min(devicePixelRatio,2); let W=0,H=0;
  host.addEventListener('pointermove',e=>{ const r=host.getBoundingClientRect(); v.tx=(e.clientX-r.left)/r.width*2-1; v.ty=(e.clientY-r.top)/r.height*2-1; });
  host.addEventListener('pointerleave',()=>{ v.tx=0; v.ty=0; });
  const size=()=>{ W=host.clientWidth; H=host.clientHeight; canvas.width=W*dp; canvas.height=H*dp; }; size(); addEventListener('resize',size);
  const S=Array.from({length:count},()=>({x:Math.random(),y:Math.pow(Math.random(),1.3)*.72,z:.35+Math.random()*.65,r:Math.random()*1.4+.5,tw:Math.random()*6.28,dx:0,dy:0,warm:Math.random()<.18}));
  (function loop(){
    if(isOn() && !RM){
      v.x=lerp(v.x,v.tx,.03); v.y=lerp(v.y,v.ty,.03);
      sceneEl.style.transform=`translate3d(${-v.x*8}px,${-v.y*5}px,0) rotateY(${v.x*.5}deg) rotateX(${-v.y*.35}deg)`;
      if(textEl) textEl.style.transform=`translate3d(${v.x*3}px,${v.y*2}px,0)`;
      c.setTransform(dp,0,0,dp,0,0); c.clearRect(0,0,W,H);
      const r=host.getBoundingClientRect(), mx=mouse.x-r.left, my=mouse.y-r.top, now=performance.now()/1000;
      for(const s of S){
        let px=s.x*W-v.x*14*s.z, py=s.y*H-v.y*9*s.z;
        const ddx=px+s.dx-mx, ddy=py+s.dy-my, d=Math.hypot(ddx,ddy)||1;
        if(d<160){ const f=(1-d/160)*2*s.z; s.dx+=ddx/d*f; s.dy+=ddy/d*f; }
        s.dx*=.965; s.dy*=.965; px+=s.dx; py+=s.dy;
        const near=d<180?1-d/180:0, a=Math.min(1,(.55+.35*Math.sin(now*1.2+s.tw))*s.z+near*.5);
        c.fillStyle=s.warm?`rgba(214,160,112,${a})`:`rgba(242,238,231,${a})`;
        c.beginPath(); c.arc(px,py,s.r*(1+near*.8),0,6.283); c.fill();
      }
    }
    requestAnimationFrame(loop);
  })();
}
const hero=$('#top');
{ const hc=$('#heroC'), ct=hc.querySelector('.ctas'), rw=$('.rel-wrap'), hf=$('.hero-foot');
  if(rw){ const place=()=>{ const b=ct.querySelector('.btn'), r0=b.offsetParent===hc?0:ct.offsetTop, y=hc.offsetTop+r0+b.offsetTop+b.offsetHeight-rw.offsetHeight-hf.offsetTop; rw.style.setProperty('--relTop',y+'px'); };
  place(); addEventListener('resize',place); addEventListener('load',place); document.fonts&&document.fonts.ready.then(place); } }
 let heroVisible=true; new IntersectionObserver(es=>heroVisible=es[0].isIntersecting).observe(hero);
/* the hero is a light textured surface now: no winter photos, WebGL room, snow, stars or dune (the code below stays for reference, switched off) */
const HERO_ROOM=false;
if(HERO_ROOM) sky(hero,$('#stars'),document.createElement('i'),$('#heroC'),0,()=>heroVisible);
/* ---------------- Hero room: winter atrium in 2.5D, by the clock in Amsterdam ----------------
   00–06 night | 06–12 morning | 12–18 afternoon | 18–24 evening.
   A depth map drawn here gives the photo parallax; the olive tree and pampas sway;
   snow falls behind the glass; sunlight flickers in the day, the lights breathe at night. */
if(HERO_ROOM){
  const ORDER=['morning','afternoon','evening','night'], LABEL={morning:'Winter morning',afternoon:'Winter afternoon',evening:'Winter evening',night:'Winter night'};
  const IA=1672/941, FOCUS=[.42,.5], fx=()=>innerWidth<=760?.6:FOCUS[0]; /* mobile: shift right so tree, sofa and stairs all show */
  const bg=$('#scene .bg');
  const nowTod=()=>{ const h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'numeric',hourCycle:'h23'}).format(new Date()); return h<6?'night':h<12?'morning':h<18?'afternoon':'evening'; };
  let tod=nowTod();
  const src=t=>JDCIMG(`winter-${t}.jpg`);
  hero.classList.add('has-room'); hero.dataset.tod=tod; bg.classList.add('room-still'); bg.style.backgroundImage=`url(${src(tod)})`;
  

  /* cover the hero with the photo, keeping the tree and alcove in view */
  const cover=(W,H,zoom)=>{ const ca=W/H; let sx=1,sy=1; if(ca>IA) sy=IA/ca; else sx=ca/IA; sx/=zoom; sy/=zoom;
    const ox=Math.min(Math.max(fx(),sx/2),1-sx/2), oy=Math.min(Math.max(FOCUS[1],sy/2),1-sy/2); return {sx,sy,ox,oy}; };

  /* depth (R), sway (G) and light mask (B), painted in image space */
  function maps(){
    const w=512,h=288, mk=()=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.filter='blur(7px)'; return [c,x]; };
    const P=(x,pts)=>{ x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a*w,b*h):x.moveTo(a*w,b*h)); x.closePath(); x.fill(); };
    const E=(x,cx,cy,rx,ry)=>{ x.beginPath(); x.ellipse(cx*w,cy*h,rx*w,ry*h,0,0,6.283); x.fill(); };
    const g=v=>`rgb(${v},${v},${v})`;
    const [cr,r]=mk(); const lg=r.createLinearGradient(0,0,0,h); lg.addColorStop(0,g(95)); lg.addColorStop(.63,g(40)); lg.addColorStop(1,g(255)); r.fillStyle=lg; r.fillRect(-20,-20,w+40,h+40);
    r.fillStyle=g(105); P(r,[[0,.03],[.27,.15],[.27,.72],[0,.76]]);
    r.fillStyle=g(15); P(r,[[.4,.02],[.68,.02],[.68,.1],[.39,.14]]);
    r.fillStyle=g(24); E(r,.49,.55,.11,.11);
    r.fillStyle=g(105); P(r,[[.64,.04],[.95,.06],[.95,.4],[.74,.42],[.66,.3]]);
    r.fillStyle=g(150); E(r,.33,.26,.23,.2); P(r,[[.28,.35],[.34,.35],[.33,.63],[.29,.63]]); E(r,.31,.69,.11,.05);
    r.fillStyle=g(150); E(r,.66,.6,.045,.13);
    r.fillStyle=g(195); P(r,[[.54,.93],[.56,.78],[.64,.66],[.72,.52],[.76,.4],[.95,.4],[.97,.93]]);
    r.fillStyle=g(210); P(r,[[.95,0],[1,0],[1,1],[.95,1]]);
    r.fillStyle=g(250); E(r,.03,.62,.09,.34);
    const [cg,G]=mk(); G.filter='blur(12px)'; G.fillStyle='#000'; G.fillRect(0,0,w,h);
    const rg=G.createRadialGradient(.33*w,.32*h,8,.33*w,.27*h,.25*w); rg.addColorStop(0,g(0)); rg.addColorStop(.45,g(120)); rg.addColorStop(1,g(255)); G.fillStyle=rg; E(G,.33,.24,.23,.19);
    G.fillStyle=g(0); P(G,[[.27,.33],[.37,.33],[.36,.66],[.27,.66]]);
    G.fillStyle=g(220); E(G,.05,.55,.08,.14); G.fillStyle=g(160); E(G,.665,.5,.05,.07); G.fillStyle=g(110); E(G,.56,.53,.035,.05);
    const [cb,B]=mk(); B.fillStyle='#000'; B.fillRect(0,0,w,h); B.fillStyle=g(255);
    P(B,[[0,.74],[.2,.71],[.42,.7],[.64,.66],[.6,.78],[.55,1],[0,1]]); B.fillStyle=g(170); P(B,[[.86,.14],[.95,.14],[.95,.6],[.87,.6]]);
    const out=document.createElement('canvas'); out.width=w; out.height=h; const o=out.getContext('2d'), od=o.createImageData(w,h);
    const a=r.getImageData(0,0,w,h).data, b=G.getImageData(0,0,w,h).data, c=B.getImageData(0,0,w,h).data;
    for(let i=0;i<a.length;i+=4){ od.data[i]=a[i]; od.data[i+1]=b[i]; od.data[i+2]=c[i]; od.data[i+3]=255; }
    o.putImageData(od,0,0); return out;
  }

  /* glass regions in image space, for the snow */
  const GLASS=[
    [[0,.05],[.04,.02],[.085,.06],[.09,.74],[0,.76]],
    [[.14,.24],[.16,.19],[.185,.23],[.185,.69],[.14,.7]],
    [[.236,.41],[.25,.39],[.271,.42],[.271,.62],[.236,.63]]
  ]; /* no snow in the skylight: it sits right behind the logo */

  const cv=document.createElement('canvas'); cv.className='room'; cv.setAttribute('aria-hidden','true');
  const gl=!RM && cv.getContext('webgl',{premultipliedAlpha:false,antialias:false});
  let swap=null, setNow=null;
  if(gl){
    bg.after(cv);
    const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const FS=`precision highp float;varying vec2 v;
uniform sampler2D A,B,D;uniform float mx,t,ma,mb,mixv;uniform vec2 m,s,o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 look(sampler2D T,vec2 u,float mode){ return texture2D(T,u).rgb; }
void main(){
  vec2 u=(v-.5)*s+o; vec3 d=texture2D(D,u).rgb;
  float w=d.g*d.g;
  vec2 sw=vec2(sin(t*.95+u.y*2.6)*.0030+sin(t*1.6+u.y*4.1+u.x*2.3)*.0011, sin(t*1.2+u.x*3.1)*.0009)*w;
  vec2 q=u+sw;
  vec3 c=mix(look(A,q,ma),look(B,q,mb),mixv);
  gl_FragColor=vec4(c,1.);}`;
    const sh=(ty,src)=>{ const x=gl.createShader(ty); gl.shaderSource(x,src); gl.compileShader(x); return x; };
    const pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const U=k=>gl.getUniformLocation(pr,k);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    const tex=(unit,img)=>{ const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t);
      [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      if(img) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img); return t; };
    const depth=tex(2,maps()); gl.uniform1i(U('D'),2); gl.uniform1i(U('A'),0); gl.uniform1i(U('B'),1);
    const imgs={}, load=t=>imgs[t]||(imgs[t]=new Promise(res=>{ const i=new Image(); i.crossOrigin='anonymous'; i.onload=()=>res(i); i.src=src(t); }));
    let texA=null, texB=null, curA=tod, curB=tod, mixv=0, fading=false, fadeStart=0;
    const put=(slot,img)=>{ const t=tex(slot,img); return t; };
    load(tod).then(img=>{ texA=put(0,img); texB=put(1,img); ORDER.forEach(load); });
    swap=async t=>{ if(t===curB && !fading) return; const img=await load(t);
      if(mixv>.5){ curA=curB; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,texB); texA=texB; }
      texB=put(1,img); curB=t; mixv=0; fading=true; fadeStart=performance.now(); };
    let W=0,H=0; const dp=Math.min(devicePixelRatio,1.75);
    const size=()=>{ W=cv.clientWidth; H=cv.clientHeight; cv.width=W*dp; cv.height=H*dp; gl.viewport(0,0,cv.width,cv.height); };
    size(); addEventListener('resize',size);
    const MI={morning:0,afternoon:1,evening:2,night:3};
    (function loop(now){
      if(texA && heroVisible){
        if(fading){ mixv=Math.min(1,(now-fadeStart)/2600); mixv=mixv*mixv*(3-2*mixv); if(mixv>=1){ fading=false; } }
        const c=cover(W,H,1.0);
        gl.uniform2f(U('s'),c.sx,c.sy); gl.uniform2f(U('o'),c.ox,1-c.oy);
        gl.uniform1f(U('t'),now/1000);
        gl.uniform1f(U('ma'),MI[curA]); gl.uniform1f(U('mb'),MI[curB]); gl.uniform1f(U('mixv'),mixv);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,texA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,texB);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
      requestAnimationFrame(loop);
    })(performance.now());
    hero.classList.add('webgl');
  }

  /* snow behind the glass: soft flakes that drift down and fade in and out */
  { const sc=$('#snow'), x=sc.getContext('2d'), dp=Math.min(devicePixelRatio,2); let W=0,H=0;
    const size=()=>{ W=hero.clientWidth; H=hero.clientHeight; sc.width=W*dp; sc.height=H*dp; }; size(); addEventListener('resize',size);
    const box=GLASS.map(pl=>{ const xs=pl.map(p=>p[0]), ys=pl.map(p=>p[1]); return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]; });
    const area=box.map(b=>(b[2]-b[0])*(b[3]-b[1])), tot=area.reduce((a,b)=>a+b,0);
    const spawn=(f,init)=>{ let r=Math.random()*tot, i=0; while(i<area.length-1 && r>area[i]) r-=area[i++]; const b=box[i];
      f.x=b[0]+Math.random()*(b[2]-b[0]); f.y=b[1]+Math.random()*(b[3]-b[1])*.85; f.z=.3+Math.random()*.7; f.ph=Math.random()*6.28;
      f.life=0; f.max=6+Math.random()*8; if(init) f.life=Math.random()*f.max; f.vy=.006+.012*f.z; return f; };
    const F=Array.from({length:matchMedia('(max-width:700px)').matches?70:140},()=>spawn({},true));
    let last=performance.now();
    (function loop(now){
      const dt=Math.min(.05,(now-last)/1000); last=now;
      if(heroVisible && !RM){
        x.setTransform(dp,0,0,dp,0,0); x.clearRect(0,0,W,H);
        const c=cover(W,H,1.0), toS=(ix,iy)=>[((ix-c.ox)/c.sx+.5)*W,((iy-c.oy)/c.sy+.5)*H], t=now/1000;
        x.save(); x.beginPath();
        GLASS.forEach(poly=>poly.forEach(([a,b],i)=>{ const [px,py]=toS(a,b); i?x.lineTo(px,py):x.moveTo(px,py); }));
        x.clip();
        const dim=hero.dataset.tod==='night'||hero.dataset.tod==='evening'?.8:.95;
        for(const f of F){
          f.life+=dt; if(f.life>f.max) spawn(f,false);
          const k=f.life/f.max, a=Math.sin(Math.PI*k)*dim*f.z;
          f.y+=f.vy*dt;
          const [px,py]=toS(f.x+Math.sin(t*.45+f.ph)*.006*f.z+Math.sin(t*1.1+f.ph*2)*.0015,f.y);
          const rad=1.2+2.6*f.z, gr=x.createRadialGradient(px,py,0,px,py,rad);
          gr.addColorStop(0,`rgba(255,255,255,${a})`); gr.addColorStop(1,'rgba(255,255,255,0)');
          x.fillStyle=gr; x.fillRect(px-rad,py-rad,rad*2,rad*2);
        }
        x.restore();
      }
      requestAnimationFrame(loop);
    })(last);
  }

  const go=t=>{ tod=t; hero.dataset.tod=t; if(swap) swap(t); else bg.style.backgroundImage=`url(${src(t)})`; };
  setInterval(()=>{ if(nowTod()!==tod) go(nowTod()); },30000);
}

/* magic sand rising from the dunes */
if(HERO_ROOM){ const cv=$('#dune'), c=cv.getContext('2d'), dp=Math.min(devicePixelRatio,2); let W=0,H=0;
  const size=()=>{ W=hero.clientWidth; H=hero.clientHeight; cv.width=W*dp; cv.height=H*dp; }; size(); addEventListener('resize',size);
  // dune ridge: low on the left, rising toward the right (matches the photo)
  const ridge=x=>H*(.66-.08*Math.sin(x*1.1+.4)+.05*x);
  const spawn=(g,init)=>{ g.x=Math.random(); g.y=H*(.3+Math.random()*.72); g.life=0; g.max=7+Math.random()*9; if(init) g.life=Math.random()*g.max;
    g.vy=.12+Math.random()*.38; g.vx=(Math.random()-.5)*.3; g.r=Math.random()*1.3+.35; g.ph=Math.random()*6.28; g.dx=0; g.dy=0; g.warm=Math.random()<.7; return g; };
  const G=Array.from({length:matchMedia('(max-width:700px)').matches?40:84},()=>spawn({},true));
  let last=performance.now();
  (function loop(now){
    const dt=Math.min(.05,(now-last)/1000); last=now;
    if(heroVisible && !RM){
      c.setTransform(dp,0,0,dp,0,0); c.clearRect(0,0,W,H); c.globalCompositeOperation='lighter';
      const r=hero.getBoundingClientRect(), mx=mouse.x-r.left, my=mouse.y-r.top, t=now/1000;
      for(const g of G){
        g.life+=dt; if(g.life>g.max) spawn(g,false);
        const k=g.life/g.max, a=Math.sin(Math.PI*k)*.75;
        g.y-=g.vy*(1-k*.4)*(1+.25*Math.sin(t*.7+g.ph)); let px=g.x*W+Math.sin(t*.55+g.ph+g.y*.012)*18+Math.sin(t*1.3+g.ph*2)*4; g.x+=(g.vx+.12*Math.sin(t*.35+g.ph))/W;
        const ddx=px+g.dx-mx, ddy=g.y+g.dy-my, d=Math.hypot(ddx,ddy)||1;
        if(d<150){ const f=(1-d/150)*1.6; g.dx+=ddx/d*f; g.dy+=ddy/d*f; }
        g.dx*=.97; g.dy*=.97;
        const x=px+g.dx, y=g.y+g.dy, rad=g.r*(2.6+k);
        const gr=c.createRadialGradient(x,y,0,x,y,rad);
        const col=g.warm?'226,170,118':'242,232,214';
        gr.addColorStop(0,`rgba(${col},${a})`); gr.addColorStop(1,`rgba(${col},0)`);
        c.fillStyle=gr; c.fillRect(x-rad,y-rad,rad*2,rad*2);
      }
      c.globalCompositeOperation='source-over';
    }
    requestAnimationFrame(loop);
  })(last);
}
sky(entry,$('#estars'),$('#escene'),null,420,()=>!entry.classList.contains('gone'));

/* ---------------- Announcement rotator ---------------- */
{ const s=$$('.announce span'); let i=0;
  setInterval(()=>{ const a=s[i]; a.classList.remove('on'); a.classList.add('out'); setTimeout(()=>a.classList.remove('out'),1000); i=(i+1)%s.length; s[i].classList.add('on'); },4200); }

/* ---------------- Nav, reveals, counters, smooth progress ---------------- */
const nav=$('#nav');
const setNavH=()=>document.documentElement.style.setProperty('--navh',nav.offsetHeight+'px');
setNavH(); addEventListener('resize',setNavH); addEventListener('load',setNavH);
const tl=$('#trackLine'), prog=tl.querySelector('.prog'), tdot=tl.querySelector('.dot'), ei=$('#edImg');
let pk=0;
(function scrollLoop(){
  nav.classList.toggle('scrolled',scrollY>24);
  const r=tl.getBoundingClientRect(), vert=r.height>r.width;
  const k=vert?Math.max(0,Math.min(1,(innerHeight*.62-r.top)/Math.max(1,r.height))):Math.max(0,Math.min(1,(innerHeight*.85-r.top)/(innerHeight*.7)));
  pk=lerp(pk,k,.045);
  if(vert){ prog.style.width=''; prog.style.height=pk*100+'%'; tdot.style.left=''; tdot.style.top=pk*100+'%'; }
  else { prog.style.height=''; prog.style.width=pk*100+'%'; tdot.style.top=''; tdot.style.left=pk*100+'%'; }
  const er=ei.parentElement.getBoundingClientRect(); const off=(er.top+er.height/2-innerHeight/2)/innerHeight; ei.style.transform=`translateY(${Math.max(-40,Math.min(40,off*-40))}px)`;
  requestAnimationFrame(scrollLoop);
})();
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; const el=e.target; el.classList.add('in'); io.unobserve(el);
  el.querySelectorAll('[data-count]').forEach(c=>count(c)); }),{threshold:.18});
$$('.reveal,#studioImg').forEach((el,i)=>{ el.style.transitionDelay=(el.matches('.cgrid .card')?([...el.parentNode.children].indexOf(el)%3)*140:(i%4)*110)+'ms'; io.observe(el); });
function count(el){ const to=+el.dataset.count, t0=performance.now(); (function f(n){ const k=Math.min(1,(n-t0)/1800); el.textContent=Math.round(to*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(f); })(t0); }

/* ---------------- Compare: row highlight ---------------- */
{ const cells=$$('.table .cell');
  cells.forEach(c=>{ const row=c.style.gridRow; c.style.transitionDelay=(parseInt(row)*90)+'ms';
    c.addEventListener('pointerenter',()=>{ if(row==='1') return; cells.forEach(o=>{ o.style.transitionDelay='0ms'; o.classList.toggle('hl',o.style.gridRow===row); }); });
  });
  $('.table').addEventListener('pointerleave',()=>cells.forEach(o=>o.classList.remove('hl'))); }


document.querySelectorAll('.nav a.u').forEach(a=>a.dataset.t=a.textContent.trim());
/* ---------------- Footer certificate: a glass slab that tilts in 3D ---------------- */
{ const st=$('.cert-stage'), ce=st.querySelector('.cert'), coarse=matchMedia('(hover:none),(pointer:coarse)').matches;
  let vis=false, rx=0, ry=0, tx=0, ty=0, touch=null, tilt=null;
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
      else {
        /* no mouse: the slab turns as it scrolls through the screen, with a slow sway */
        nx=Math.sin(t*.55)*.45;
        ny=cl((cy-innerHeight/2)/(innerHeight/2))*-.9;
      }
      tx=ny*-9; ty=nx*12;
      const k=tilt?.09:.06; rx+=(tx-rx)*k; ry+=(ty-ry)*k;
      const s=ce.style, ex=ry/12, ey=-rx/9;  /* -1..1, direction the slab faces */
      s.setProperty('--rx',rx.toFixed(2)+'deg'); s.setProperty('--ry',ry.toFixed(2)+'deg');
      s.setProperty('--px',(ex*7).toFixed(1)+'px'); s.setProperty('--py',(ey*-5).toFixed(1)+'px');
      s.setProperty('--bx',(ex*3).toFixed(1)+'px'); s.setProperty('--by',(ey*-2).toFixed(1)+'px');
      s.setProperty('--gx',(50+ex*45).toFixed(1)+'%'); s.setProperty('--gy',(30-ey*50).toFixed(1)+'%');
      s.setProperty('--go',(.45+Math.min(1,Math.hypot(ex,ey))*.55).toFixed(2));
      s.setProperty('--sp',(50-ex*40).toFixed(1)+'%');
      /* thickness: stacked edges on the side turning away, shadow falls the other way */
      let sh='';
      for(let i=1;i<=7;i++) sh+=`${(-ex*i*.9).toFixed(2)}px ${(ey*i*.9+i*.35).toFixed(2)}px 0 rgba(${i<3?'64,76,94':'30,40,56'},${(i<3?.75:.6).toFixed(2)}),`;
      sh+=`${(-ex*30).toFixed(1)}px ${(46+ey*18).toFixed(1)}px 70px -26px rgba(0,0,0,.6)`;
      s.boxShadow=sh;
    }
    requestAnimationFrame(loop);
  })();
}

/* ---------------- Testimonials: flowing slider ---------------- */
{ const sl=$$('.ts-slide'), bars=$$('#tsBar i'); let cur=0, timer;
  const go=(n,dir=1)=>{ const prev=sl[cur]; cur=(n+sl.length)%sl.length;
    sl.forEach(s=>s.classList.remove('prev')); prev.classList.remove('on'); if(dir>0) prev.classList.add('prev');
    sl[cur].classList.remove('prev'); sl[cur].classList.add('on');
    bars.forEach((b,i)=>{ b.classList.remove('on'); void b.offsetWidth; if(i===cur) b.classList.add('on'); });
    clearTimeout(timer); timer=setTimeout(()=>go(cur+1),7000); };
  $('#tsNext').addEventListener('click',()=>go(cur+1,1)); $('#tsPrev').addEventListener('click',()=>go(cur-1,-1));
  timer=setTimeout(()=>go(1),7000);
  // swipe with a finger
  const st=$('#tsStage'); let sx=null, sy=0;
  st.addEventListener('touchstart',e=>{ sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
  st.addEventListener('touchend',e=>{ if(sx===null) return; const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy; sx=null;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) go(dx<0?cur+1:cur-1, dx<0?1:-1); },{passive:true}); }

/* ---------------- Mobile menu ---------------- */
{ const mm=$('#mmenu'), bt=$('#burger');
  const set=o=>{ mm.classList.toggle('open',o); bt.setAttribute('aria-expanded',o); mm.setAttribute('aria-hidden',!o); document.body.classList.toggle('menu-open',o); if(lenis) o?lenis.stop():lenis.start(); };
  bt.addEventListener('click',()=>set(true)); $('#mmClose').addEventListener('click',()=>set(false));
  addEventListener('keydown',e=>{ if(e.key==='Escape' && mm.classList.contains('open')) set(false); });
  mm.querySelectorAll('.mm-links a').forEach(a=>a.addEventListener('click',e=>{ if(a.getAttribute('href')[0]!=='#'){ set(false); return; } e.preventDefault(); set(false); const el=$(a.getAttribute('href')); if(el) setTimeout(()=>scrollToEl(el),60); })); }

/* ---------------- Touch: tap a tile to turn it ---------------- */
{ const fb=$$('#hfilters button'), cs=$$('#cgrid .card');
  fb.forEach(b=>b.addEventListener('click',()=>{ fb.forEach(x=>x.classList.toggle('on',x===b)); const f=b.dataset.f;
    cs.forEach(c=>{ const show=f==='all'||c.dataset.cat===f; if(show){ c.classList.remove('out'); c.style.opacity=0; requestAnimationFrame(()=>requestAnimationFrame(()=>c.style.opacity='')); } else c.classList.add('out'); }); })); }
/* Touch: a tile turns while a finger rests on it, like hover with a mouse, and turns back
   by itself when the finger lifts. On the back the sand drifts away from the finger. */
if(matchMedia('(hover:none),(pointer:coarse)').matches && !fine){
  const tiles=[...$$('#cgrid .card'), $('#released')].filter(Boolean);
  tiles.forEach(el=>{
    const hit=el.classList.contains('card')?el.querySelector('.media'):el; let t0=0;
    const at=e=>{ const t=e.touches[0]; if(t) hit._pt={x:t.clientX,y:t.clientY}; };
    const up=()=>{ el.classList.remove('flipped'); hit._pt=null; hit._sand&&hit._sand(false); };
    hit.addEventListener('touchstart',e=>{ t0=performance.now(); at(e); el.classList.add('flipped'); hit._sand&&hit._sand(true); },{passive:true});
    hit.addEventListener('touchmove',at,{passive:true});
    hit.addEventListener('touchend',up,{passive:true}); hit.addEventListener('touchcancel',up,{passive:true});
    hit.addEventListener('contextmenu',e=>e.preventDefault());
    /* a long look is not a tap: only a short tap on "just released" follows its link */
    if(el.id==='released') hit.addEventListener('click',e=>{ if(performance.now()-t0>450){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
  });
}

/* ---------------- FAQ: smooth open and close ---------------- */
$$('#faqList details').forEach(d=>{
  const s=d.querySelector('summary'), a=d.querySelector('.ans'); let anim=null;
  s.addEventListener('click',e=>{ e.preventDefault(); if(anim) anim.cancel();
    const ease='cubic-bezier(.65,0,.35,1)';
    if(d.classList.contains('op')){ d.classList.remove('op'); const h=a.offsetHeight;
      anim=a.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:RM?0:800,easing:ease}); anim.onfinish=()=>{ d.open=false; anim=null; }; }
    else { d.open=true; d.classList.add('op'); const h=a.offsetHeight;
      anim=a.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:RM?0:900,easing:ease}); anim.onfinish=()=>anim=null; }
  });
});

/* ---------------- Waitlist: night → day on hover ---------------- */
const wl=$('#waitlist');
function clock(){ const d=new Date(), t=d.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Amsterdam'}); $('#ftClock').textContent='Amsterdam | '+t; $('#wlTime').textContent='Amsterdam | '+t+' | '+(wl.classList.contains('is-day')?'Daylight':'Night'); }
clock(); setInterval(clock,20000);
const touchy=matchMedia('(pointer:coarse)').matches, hintTxt=touchy?'Tap to bring the daylight':'Hover to bring the daylight';
$('#wlHint').textContent=hintTxt;
const setDay=on=>{ wl.classList.toggle('is-day',on); $('#wlHint').textContent=on?'Good morning':hintTxt; clock(); };
wl.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') setDay(true); });
wl.addEventListener('pointerleave',e=>{ if(e.pointerType==='mouse') setDay(false); });
if(touchy) wl.addEventListener('click',e=>{ if(e.target.closest('form')) return; setDay(!wl.classList.contains('is-day')); });
if(params.has('day')) wl.classList.add('is-day');

/* ---------------- Footer: sand stream flowing along the top ---------------- */
{ const ft=$('#footer'), c=$('#sand'), x=c.getContext('2d'), dp=Math.min(devicePixelRatio,2); let W=0,H=560, vis=false; const ce=ft.querySelector('.cert');
  const sz=()=>{ W=ft.clientWidth; const fr=ft.getBoundingClientRect(), cr=ce.getBoundingClientRect(), lk=ft.querySelector('.f-links').getBoundingClientRect(); H=Math.round(W<760?(cr.bottom+lk.top)/2-fr.top:Math.max(560,cr.top-fr.top+cr.height/2)); c.style.height=H+'px'; c.width=W*dp; c.height=H*dp; };
  addEventListener('load',sz); sz(); addEventListener('resize',sz);
  new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(ft);
  const G=Array.from({length:1500},()=>({dir:Math.random()<.5?1:-1,x:Math.pow(Math.random(),1.7),y:Math.pow(Math.random(),1.25),v:.12+Math.random()*.5,s:Math.random()*1.4+.5,ph:Math.random()*6.28,c:Math.random()<.16?'160,110,72':(Math.random()<.08?'154,163,173':'242,238,231'),dx:0,dy:0}));
  (function loop(){
    if(vis && !RM){
      x.setTransform(dp,0,0,dp,0,0); x.clearRect(0,0,W,H);
      const r=ft.getBoundingClientRect(), mx=mouse.x-r.left, my=mouse.y-r.top, t=performance.now()/1000;
      for(const g of G){
        g.x+=g.v/W*1.4; if(g.x>1){ g.x=Math.random()*.15; g.y=Math.pow(Math.random(),1.25); }
        const bx=(g.dir>0?g.x:1-g.x)*W, by=24+g.y*(H-60)+Math.sin(g.x*7+t*.6+g.ph)*16;
        const ddx=bx+g.dx-mx, ddy=by+g.dy-my, d=Math.hypot(ddx,ddy);
        if(d<160){ const f=(1-d/160)*3.2, j=(Math.random()-.5)*.9; g.dx+=(ddx/d+j)*f; g.dy+=(ddy/d-j)*f; }
        g.dx*=.975; g.dy*=.975;
        const fadeX=Math.min(1,(1-g.x)*1.4), a=(1-Math.pow(g.y,1.6)*.85)*.8*fadeX;
        x.fillStyle=`rgba(${g.c},${a})`; x.fillRect(bx+g.dx,by+g.dy,g.s,g.s);
      }
    }
    requestAnimationFrame(loop);
  })();
}
}


{ const f=document.getElementById('wlForm'), em=document.getElementById('wlEmail'), note=document.getElementById('wlNote');
  em.addEventListener('input',()=>{ em.classList.remove('bad'); note.textContent=''; });
  f.addEventListener('submit',e=>{ e.preventDefault();
    if(!/^\S+@\S+\.\S+$/.test(em.value.trim())){ em.classList.add('bad'); note.textContent='Please add a valid email address.'; em.focus(); return; }
    const btn=f.querySelector('button'); if(btn) btn.disabled=true;
    JDCSubscribe(em.value.trim()).then(ok=>{ if(btn) btn.disabled=false;
      if(!ok){ note.textContent='That did not work. Please try again in a moment.'; return; }
      f.reset(); em.blur(); window.JDCThanks('list'); }); }); }

/* ---------------- Hero product showcase: animated Tobacco phone + latest-release card ----------------
   The phone is the Nouay "Best performed" phone (same geometry, depth layers, float and mouse tilt),
   built at its native 360 x 740 size and scaled as one piece. Only the colour and the empty screen differ.
   The layout wrapper (.hero_phone_box) and the card never move with the phone; only .hero_phone_motion does. */
(function(){
  const d=document, sc=d.querySelector('.hero_product_showcase'); if(!sc) return;
  const hero=d.getElementById('top'), hc=d.getElementById('heroC');
  const stage=sc.querySelector('.hero_phone_stage'), wrap=sc.querySelector('[data-hero-phone]'), card=sc.querySelector('.hero_phone_card'), cta=sc.querySelector('.hero_product_cta');
  if(!hero||!hc||!stage||!wrap) return;
  const rm=matchMedia('(prefers-reduced-motion:reduce)').matches, fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), ez=t=>1-Math.pow(1-t,3), lp=(a,b,t)=>a+(b-a)*t;

  /* 3D thickness: 24 stacked layers of 1.25px, a back plate and four side buttons (as on the Nouay phone) */
  if(!wrap.querySelector('.hero_phone_edge')){
    const N=24; let e;
    for(let i=1;i<=N;i++){ e=d.createElement('div'); e.className='hero_phone_edge'+(i%2?'':' is-b'); e.setAttribute('aria-hidden','true'); e.style.transform='translateZ(-'+(i*1.25)+'px)'; wrap.insertBefore(e,wrap.firstChild); }
    e=d.createElement('div'); e.className='hero_phone_edge is-back'; e.setAttribute('aria-hidden','true'); e.style.transform='translateZ(-'+((N+1)*1.25)+'px)'; wrap.insertBefore(e,wrap.firstChild);
    [['right',-4,30,12],['left',-4,19,6],['left',-4,28,11],['left',-4,41,11]].forEach(b=>{ const x=d.createElement('div'); x.className='hero_phone_btn'; x.setAttribute('aria-hidden','true'); x.style[b[0]]=b[1]+'px'; x.style.top=b[2]+'%'; x.style.height=b[3]+'%'; x.style.transform='translateZ(-'+(N*.6)+'px)'; wrap.appendChild(x); });
  }
  const sh=d.createElement('div'); sh.className='hero_phone_shadow'; sh.setAttribute('aria-hidden','true'); stage.appendChild(sh);

  /* product button: the same .btn as the rest of the site (fill from the entry point, rolling label, arrow swap); stays inert until a real destination is set */
  if(cta){
    const lab=cta.querySelector('.hero_product_cta_label');
    if(lab&&!lab.querySelector('.roll')){   /* the label is a component prop (a text block), so the rolling pair is built here */
      const t=lab.textContent.trim(), r=d.createElement('span'), a=d.createElement('i'), b=d.createElement('i');
      r.className='roll'; a.textContent=t; b.textContent=t; b.setAttribute('aria-hidden','true'); r.appendChild(a); r.appendChild(b); lab.textContent=''; lab.appendChild(r);
    }
    const h=cta.getAttribute('href');
    if(!h||h==='#'){ cta.setAttribute('data-pending',''); cta.addEventListener('click',e=>e.preventDefault()); }
  }

  /* layout: beside the headline the phone is as large as the hero allows, centred in the free zone and cut off by the marquee (12% of it);
     the product button floats over it, level with the hero buttons. Stacked below the text otherwise. */
  const TOP=190, CROP=.12, GAP=28, MAXS=1.5;
  const lift=el=>{ let y=0; for(let e=el;e&&e!==hero;e=e.parentElement){ const m=getComputedStyle(e).transform; if(m&&m!=='none') y+=new DOMMatrix(m).m42; } return y; };  /* the intro slides blocks up 16px; measure where they settle */
  function place(){
    const hr=hero.getBoundingClientRect(), vw=hr.width, pad=parseFloat(getComputedStyle(hc).paddingLeft)||24;
    const h1=hc.querySelector('h1'), btns=[...hc.querySelectorAll('.btn')];
    let side=false, s=.55, left=0, top=0, ctaTop=0;
    if(h1&&btns.length&&vw>1000){
      const rg=d.createRange(); rg.selectNodeContents(h1);
      const rects=[...rg.getClientRects()].filter(r=>r.width>2&&r.height>2);
      const lead=hc.querySelector('.lead'), leadR=lead?lead.getBoundingClientRect().right:0, btnR=Math.max.apply(null,btns.map(b=>b.getBoundingClientRect().right));
      const h1R=Math.max.apply(null,rects.map(r=>r.right)), ctaW=(cta&&cta.offsetWidth)||204, zr=vw-pad;
      const fit=(top,zl,center)=>{ zl=Math.max(zl,btnR+ctaW+56); const sW=(zr-zl)/360, sH=((hr.height-top)/(1-CROP))/740; return {s:Math.min(sH,sW,MAXS),top,zl,center}; };
      /* A: the phone starts at the top and the free zone is right of the whole text block (centred in it);
         B: it starts under the first headline line, so only the lines below it limit the width (kept to the right edge) */
      const A=fit(TOP,Math.max(h1R,leadR,btnR)+GAP,true);
      const l1=Math.min.apply(null,rects.map(r=>r.top)), l1b=Math.max.apply(null,rects.filter(r=>r.top<l1+12).map(r=>r.bottom));
      const below=rects.filter(r=>r.top>l1+12), rB=Math.max.apply(null,below.map(r=>r.right).concat([leadR,btnR]));
      const B=fit(Math.max(TOP,l1b-hr.top+16),rB+GAP,false);
      const P=B.s>A.s*1.04?B:A;
      s=P.s;
      if(s*360>=210){
        side=true; const w=360*s, H=740*s;
        left=P.center?P.zl+(zr-P.zl-w)/2:zr-w; top=Math.max(P.top,hr.height-(1-CROP)*H);
        const b0=btns[0].getBoundingClientRect(); ctaTop=(b0.top+b0.height/2-lift(btns[0]))-hr.top-top-29;
      }
    }
    if(!side){ const w=cl(vw*.7,230,360); s=w/360; }
    sc.classList.toggle('is-side',side);
    sc.style.setProperty('--s',s.toFixed(4));
    if(side){ sc.style.setProperty('--hpTop',Math.round(top)+'px'); sc.style.setProperty('--hpRight',Math.round(vw-left-360*s)+'px'); sc.style.setProperty('--hpOver',cl(pad-32,0,24)+'px'); sc.style.setProperty('--ctaTop',Math.round(ctaTop)+'px'); }
    else ['--hpTop','--hpRight','--hpOver','--ctaTop'].forEach(k=>sc.style.removeProperty(k));
    hero.style.removeProperty('--hpMin');
    sc.classList.add('is-ready');
  }
  place(); addEventListener('resize',place); addEventListener('load',place); d.fonts&&d.fonts.ready.then(place);
  if(window.ResizeObserver) new ResizeObserver(place).observe(hc);

  /* motion */
  let t0=null, mx=0, my=0, tx=0, ty=0, inView=true, raf=0;
  const started=()=>sc.classList.contains('in')||!d.documentElement.classList.contains('hi-wait');
  function pose(rise,t){
    const sr=stage.getBoundingClientRect();
    const fy=Math.sin(t*1.15)*9, fry=Math.sin(t*.7)*3, frx=Math.sin(t*.9)*1.6, sp=rm?0:cl(-((sr.top+sr.height/2)-innerHeight/2)/innerHeight,-1,1);
    const ry=lp(-40,-9,rise)+fry+(fine?tx*10:0)+sp*12, rx=lp(60,0,rise)+frx+(fine?-ty*6:0), y=lp(110,0,rise)+fy;   /* the entrance rises 110px (240px on Nouay) so it never reaches the product link */
    wrap.style.setProperty('--ry',ry.toFixed(2)+'deg'); wrap.style.setProperty('--rx',rx.toFixed(2)+'deg'); wrap.style.setProperty('--ty',y.toFixed(1)+'px'); wrap.style.setProperty('--op',String(cl(rise*2.4,0,1)));
    sh.style.setProperty('--sh',(1-(fy+9)/18*.12).toFixed(3)); sh.style.setProperty('--so',String(cl(rise*1.2,0,1)*.9));
    if(card&&!rm) card.style.transform='translate3d('+(-tx*22).toFixed(1)+'px,'+(-ty*14-Math.min(scrollY,900)*.04+Math.sin(t*.8+1.2)*4).toFixed(1)+'px,0)';
  }
  if(rm){ pose(1,0); return; }
  if(fine) addEventListener('mousemove',e=>{ mx=e.clientX/innerWidth-.5; my=e.clientY/innerHeight-.5; },{passive:true});
  function frame(){
    raf=0; if(!inView||d.hidden) return;
    const now=performance.now(); if(t0===null&&started()) t0=now;
    tx+=(mx-tx)*.05; ty+=(my-ty)*.05;
    pose(t0===null?0:ez(cl((now-t0)/2600,0,1)),now/1000);
    raf=requestAnimationFrame(frame);
  }
  const wake=()=>{ if(!raf&&inView&&!d.hidden) raf=requestAnimationFrame(frame); };
  new IntersectionObserver(es=>{ inView=es[0].isIntersecting; sc.classList.toggle('is-off',!inView); wake(); },{rootMargin:'100px 0px'}).observe(sc);
  d.addEventListener('visibilitychange',wake);
  wake();
})();

/* the nav floats on the light hero: the linen logo gets an exact Midnight (#121B2B) tint while the bar is transparent (CSS: .nav:not(.scrolled) .logo) */
{ const f=document.createElementNS('http://www.w3.org/2000/svg','svg'); f.setAttribute('width','0'); f.setAttribute('height','0'); f.setAttribute('aria-hidden','true'); f.style.cssText='position:absolute;width:0;height:0';
  f.innerHTML='<filter id="jdcLogoMidnight" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.0706  0 0 0 0 0.1059  0 0 0 0 0.1686  0 0 0 1 0"/></filter>'; document.body.appendChild(f); }
