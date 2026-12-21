{

/* Signature: the signature you wrote in the bag (kept in this browser tab only) writes itself again
   on your certificate, stroke by stroke. Then the seal drops and grains of sand fly up.
   Opened without a signature, the certificate is signed "You". */
const {RM,$} = JDC;
const now = new Date(), two = n => String(n).padStart(2,'0');
$('#tyDate').textContent = [two(now.getDate()), two(now.getMonth()+1), two(now.getFullYear()%100)].join(' | ');
$('#tyMonth').textContent = 'Claimed | ' + now.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
{ const b = document.querySelectorAll('#footer .cert .line b'); b[0].textContent = 'Nº 007'; b[2].textContent = 'You'; }
{ let m = ''; try{ m = sessionStorage.getItem('jdc-wf') || ''; }catch(e){}
  if(m){ const p = $('#tyWf'); p.textContent = 'We send Maison Aure to '; const b = document.createElement('b'); b.textContent = m; b.style.cssText = 'font-weight:600;color:var(--linen);overflow-wrap:anywhere'; p.append(b, ', usually within a day. Accept it on your dashboard and it is yours.'); } }
$('#toNext').addEventListener('click', e => { e.preventDefault(); JDC.scrollToEl($('#next')); });

let sig = null; try{ sig = JSON.parse(sessionStorage.getItem('jdc-sign')); }catch(e){}
if(!(sig && sig.w > 0 && sig.h > 0 && Array.isArray(sig.s) && sig.s.some(s => s.length > 1))) sig = null;
const cv = $('#ink canvas'), x = cv.getContext('2d'), dp = Math.min(devicePixelRatio,2), total = sig ? sig.s.reduce((n,s) => n+s.length, 0) : 0;
let shown = 0;
function write(){
  const W = cv.clientWidth, H = cv.clientHeight; if(cv.width !== Math.round(W*dp)){ cv.width = Math.round(W*dp); cv.height = Math.round(H*dp); }
  x.setTransform(dp,0,0,dp,0,0); x.clearRect(0,0,W,H); if(!sig) return;
  const k = Math.min(W/sig.w, H/sig.h); x.translate((W-sig.w*k)/2, (H-sig.h*k)/2); x.scale(k,k);
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#F2EEE7'; let n = shown;
  for(const s of sig.s){ for(let i = 1; i < s.length && i < n; i++){ x.lineWidth = Math.max(1.1, 3.4 - s[i][2]*1.4)/Math.min(1,k);
    x.beginPath(); x.moveTo(s[i-1][0], s[i-1][1]); x.lineTo(s[i][0], s[i][1]); x.stroke(); } n -= s.length; if(n <= 0) break; }
}
addEventListener('resize', write);
const seal = $('#tySeal');
function puff(){   // sand from under the seal
  const c = $('#puff'), g = c.getContext('2d'), R = 340, t0 = performance.now(); c.width = c.height = R*dp;
  const G = Array.from({length:110}, () => { const a = Math.random()*6.283, v = 40+Math.random()*130; return {a, vx:Math.cos(a)*v, vy:Math.sin(a)*v-26, s:Math.random()*1.5+.6, m:.9+Math.random()*1.1, c:JDC.grainColor()}; });
  (function f(n){ const t = Math.max(0,(n-t0)/1000); g.setTransform(dp,0,0,dp,0,0); g.clearRect(0,0,R,R); let live = 0;
    for(const p of G){ const k = t/p.m; if(k >= 1) continue; live++; const e = 1-Math.pow(1-k,2.4);
      g.fillStyle = `rgba(${p.c},${(1-k)*.9})`; g.fillRect(R/2+Math.cos(p.a)*44+p.vx*e*.62, R/2+Math.sin(p.a)*44+p.vy*e*.62+26*k*k, p.s, p.s); }
    if(live) requestAnimationFrame(f); })(t0);
}
const press = () => { seal.classList.add('drop'); setTimeout(() => { JDC.vibrate(35); puff(); }, 520); };
if(!sig) $('#inkYou').hidden = false;
if(RM){ shown = total; write(); $('#inkYou').classList.add('on'); seal.classList.add('set'); }
else JDC.onView($('#ink'), () => setTimeout(() => {
  if(!sig){ $('#inkYou').classList.add('on'); setTimeout(press, 1900); return; }
  const t0 = performance.now(), D = 2400;
  (function f(n){ const k = Math.min(1, Math.max(0,(n-t0)/D)); shown = Math.ceil(total*k); write(); if(k < 1) requestAnimationFrame(f); else setTimeout(press, 350); })(t0);
}, 900), {threshold:.6});

/* The piece leaves the collection: the photo turns to paper, then the name is pressed into it */
{ const p = $('#prt'), pl = p.querySelector('.plate');
  if(RM){ p.classList.add('out'); pl.classList.add('still'); }
  else JDC.onView(p, () => setTimeout(() => { p.classList.add('out');
    setTimeout(() => { pl.classList.add('go'); setTimeout(() => { p.classList.add('hit'); JDC.vibrate(30); }, 1190);
      pl.addEventListener('animationend', e => { if(e.animationName === 'stamp') pl.classList.add('done'); }); }, 1300); }, 1100), {threshold:.55}); }

JDC.line($('#steps'), [...document.querySelectorAll('#steps .card2')]);

}
