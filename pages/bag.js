{

/* Signature: sign your certificate. You sign with mouse or finger; the ink dries visibly,
   then a seal saying "Yours" is pressed onto the certificate. */
const {RM,$} = JDC;
const sign = $('#sign'), pad = $('#pad'), x = pad.getContext('2d'), dp = Math.min(devicePixelRatio,2);
const seal = $('#yours'), pay = $('#pay'), redo = $('#redo'), hint = $('#signHint');
let W = 0, H = 0, strokes = [], cur = null, wet = 1, dryT = 0, sealed = false, dryRaf = 0;
const size = () => { W = pad.clientWidth; H = pad.clientHeight; pad.width = W*dp; pad.height = H*dp; draw(); };
function draw(){
  x.setTransform(dp,0,0,dp,0,0); x.clearRect(0,0,W,H);
  x.lineCap = x.lineJoin = 'round';
  // wet ink: brighter, with a glossy halo; dry ink: matte linen
  const glow = 6*wet, col = `rgba(${Math.round(242+13*wet)},${Math.round(238+17*wet)},${Math.round(231+24*wet)},${.92-.1*(1-wet)})`;
  x.shadowColor = `rgba(196,154,120,${.55*wet})`; x.shadowBlur = glow;
  for(const s of strokes){
    for(let i=1;i<s.length;i++){ const a = s[i-1], b = s[i];
      x.strokeStyle = col; x.lineWidth = Math.max(1.1, 3.4 - b.v*1.4) * (1+.12*wet);
      x.beginPath(); x.moveTo(a.x,a.y); x.lineTo(b.x,b.y); x.stroke(); }
  }
  x.shadowBlur = 0;
}
const pt = e => { const r = pad.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; };
pad.addEventListener('pointerdown', e => { if(sealed) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); cancelAnimationFrame(dryRaf); clearTimeout(dryT); wet = 1;
  const p = pt(e); cur = [{...p, v:0, t:performance.now()}]; strokes.push(cur); sign.classList.add('has'); sign.classList.remove('dry'); hint.textContent = 'Sign with your finger or mouse'; draw(); });
pad.addEventListener('pointermove', e => { if(!cur) return; const p = pt(e), l = cur[cur.length-1], now = performance.now();
  const v = Math.min(1, Math.hypot(p.x-l.x, p.y-l.y)/Math.max(1, now-l.t)/2); cur.push({...p, v:l.v*.6+v*.4, t:now}); draw(); });
const up = () => { if(!cur) return; cur = null;
  const len = strokes.reduce((n,s) => n+s.length, 0);
  if(len < 12){ return; }
  dryT = setTimeout(dry, 1100); };
pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
function dry(){
  hint.textContent = 'The ink is drying';
  const t0 = performance.now(), D = RM ? 0 : 1800;
  (function f(now){ const k = D ? Math.min(1,(now-t0)/D) : 1; wet = 1-k; draw(); if(k<1) dryRaf = requestAnimationFrame(f); else press(); })(t0);
}
function press(){
  sealed = true; sign.classList.add('dry'); hint.textContent = 'Signed by you';
  seal.hidden = false; seal.classList.remove('gone'); void seal.offsetWidth; seal.classList.add('drop'); JDC.vibrate(35);
  redo.hidden = false; pay.disabled = false;
  $('#stSign').classList.remove('on'); $('#stSign').classList.add('done'); $('#stSign i').textContent = '✓'; $('#stPay').classList.add('on');
  $('#payNote').textContent = 'By paying you claim Maison Aure as its only owner. We remove it from the collection at once. This is a prototype: nothing is charged.';
}
redo.addEventListener('click', () => {
  strokes = []; sealed = false; wet = 1; draw(); sign.classList.remove('has','dry'); redo.hidden = true; pay.disabled = true;
  seal.classList.remove('drop'); seal.hidden = true; hint.textContent = 'Sign with your finger or mouse';
  $('#stSign').classList.add('on'); $('#stSign').classList.remove('done'); $('#stSign i').textContent = '2'; $('#stPay').classList.remove('on');
});
/* Paying leads to the thank-you page. The signature goes along in this browser tab, so it can write
   itself again on the certificate there. A prototype: nothing is charged. */
pay.addEventListener('click', () => {
  if(pay.dataset.going) return;
  const mail = $('#wfEmail').value.trim();
  if(!/^\S+@\S+\.\S+$/.test(mail)){ $('#wfEmail').classList.add('bad'); $('#wfHint').classList.add('bad');
    $('#wfHint').innerHTML = 'Add the email of your Webflow account, so we know where to send your project. No account yet? <a href="https://webflow.com/signup" target="_blank" rel="noopener">Create one for free</a>.';
    $('#wfEmail').focus(); return; }
  if(!$('#agreeBox').checked){ $('#agree').classList.add('bad'); $('#agreeBox').focus(); return; }
  pay.dataset.going = 1; JDC.setLabel(pay, 'One moment');
  try{ sessionStorage.setItem('jdc-wf', mail); }catch(e){}
  try{ sessionStorage.setItem('jdc-sign', JSON.stringify({w:W, h:H, s:strokes.map(s => s.map(p => [Math.round(p.x*10)/10, Math.round(p.y*10)/10, Math.round(p.v*100)/100]))})); }catch(e){}
  JDC.bag(0); JDC.go('/thank-you');
});
$('#agreeBox').addEventListener('change', () => $('#agree').classList.remove('bad'));
$('#wfEmail').addEventListener('input', () => { $('#wfEmail').classList.remove('bad'); const h = $('#wfHint'); if(h.classList.contains('bad')){ h.classList.remove('bad'); h.innerHTML = 'We send your project to this account. No account yet? <a href="https://webflow.com/signup" target="_blank" rel="noopener">Create one for free</a>.'; } });
addEventListener('pageshow', e => { if(e.persisted){ delete pay.dataset.going; JDC.setLabel(pay, 'Claim and pay €1,250'); } });
$('#cDate').textContent = new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'}).split('/').join(' | ');
addEventListener('resize', size); size();
// the piece is held while you check out
{ const el = $('#held'), end = Date.now() + 15*60*1000;
  const t = () => { const s = Math.max(0, Math.round((end-Date.now())/1000)); el.textContent = Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  t(); setInterval(t, 1000); }
JDC.bag(1);

}
