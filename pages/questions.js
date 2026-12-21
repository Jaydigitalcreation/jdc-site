{

/* Signature: the letter that seals itself into an envelope. */
const {RM,$,$$,lerp} = JDC;
// questions open like on the homepage
$$('#faqList details').forEach(d => JDC.details(d));
// topic links follow the reading position
{ const links = $$('.q-nav a'), groups = links.map(a => $(a.getAttribute('href')));
  (function spy(){ const y = innerHeight*.35; let on = 0; groups.forEach((g,i) => { if(g.getBoundingClientRect().top < y) on = i; }); links.forEach((a,i) => a.classList.toggle('on', i===on)); requestAnimationFrame(spy); })(); }
$('#today').textContent = new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});

/* the contact letter folds in three, slides into the envelope and is sealed */
const letter = $('#letter'), stage = $('#envStage'), env = $('#env'), envSeal = $('#envSeal'), cap = $('#envCap'), note = $('#sendNote');


/* the envelope tilts: on a laptop toward the mouse once it comes near (straight when it is far away),
   on a phone with the phone itself */
{ const coarse = matchMedia('(hover:none),(pointer:coarse)').matches, c1 = v => Math.max(-1, Math.min(1, v));
  let rx = 0, ry = 0, tilt = null, base = null, vis = false;
  const shadow = stage.querySelector('.env-shadow'); let last = '';
  new IntersectionObserver(es => vis = es[0].isIntersecting, {rootMargin:'100px'}).observe(stage);
  if(coarse) addEventListener('deviceorientation', e => { if(e.beta == null || e.gamma == null) return;
    if(!base) base = {b:e.beta, g:e.gamma}; base.b += (e.beta-base.b)*.008; base.g += (e.gamma-base.g)*.008;
    tilt = {x:c1((e.gamma-base.g)/16), y:c1((e.beta-base.b)/16)}; });
  (function loop(){
    if(vis && !RM){
      const r = stage.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2; // the stage does not tilt, so no feedback
      let nx = 0, ny = 0;
      if(!coarse && JDC.mouse.x > -900){
        const dx = JDC.mouse.x - cx, dy = JDC.mouse.y - cy, dist = Math.hypot(dx, dy), near = r.width*.75, far = r.width*1.5;
        const f = dist < near ? 1 : dist > far ? 0 : 1 - (dist-near)/(far-near);
        nx = c1(dx/(r.width*.6))*f; ny = c1(dy/(r.height*.8))*f;
      } else if(tilt){ nx = tilt.x; ny = tilt.y; }
      rx += (ny*-12 - rx)*.08; ry += (nx*16 - ry)*.08;
      const key = rx.toFixed(2) + ',' + ry.toFixed(2);
      if(key !== last){ last = key; const st = env.style;
        st.setProperty('--rx', rx.toFixed(2)+'deg'); st.setProperty('--ry', ry.toFixed(2)+'deg');
        st.setProperty('--gx', (30 + ry*3).toFixed(1)+'%'); st.setProperty('--gy', (10 - rx*4).toFixed(1)+'%');
        st.setProperty('--go', (.45 + Math.min(.45, Math.hypot(rx, ry)/28)).toFixed(2));
        st.setProperty('--px', (ry*.25).toFixed(2)+'px'); st.setProperty('--py', (-rx*.25).toFixed(2)+'px');
        shadow.style.setProperty('--shx', (-ry*1.4).toFixed(1)+'px'); shadow.style.setProperty('--shy', (16 + rx*1.2).toFixed(1)+'px'); }
    }
    requestAnimationFrame(loop);
  })(); }
const DEFAULT_NOTE = note.textContent;
let sending = false;
const wait = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
letter.addEventListener('submit', async e => {
  e.preventDefault(); if(sending) return;
  const n = $('#cName'), m = $('#cEmail'), q = $('#cMsg');
  const miss = [!n.value.trim() && 'your name', !/^\S+@\S+\.\S+$/.test(m.value.trim()) && 'your email', !q.value.trim() && 'your question'].filter(Boolean);
  if(miss.length){ note.textContent = 'Please add ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.'; note.classList.add('warn'); (!n.value.trim() ? n : (miss[0]==='your email' ? m : q)).focus(); return; }
  note.textContent = DEFAULT_NOTE; note.classList.remove('warn');
  sending = true;
  const sent = fetch('https://formsubmit.co/ajax/jaydigitalcreation@gmail.com', {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body:JSON.stringify({name:n.value.trim(), email:m.value.trim(), message:q.value.trim(), _replyto:m.value.trim(), _subject:'New letter from the JDC website', _template:'table', _captcha:'false'})}).then(r => r.ok).catch(() => false);
  if(innerWidth <= 1000) JDC.scrollToEl(env, -innerHeight*.35);
  cap.style.opacity = 0;
  // closed: the stamp goes on, the envelope comes closer and the note appears below it
  const done = async () => {
    envSeal.classList.remove('gone'); void envSeal.offsetWidth; envSeal.classList.add('drop'); JDC.vibrate(30);
    await wait(900); stage.classList.add('sealed');
    await wait(900);
    const ok = await sent;
    cap.innerHTML = ok ? '<b>Thank you, your letter is on its way.</b><p>We read every letter ourselves and reply personally within a day.</p><div class="again"><button class="mini" type="button" id="again">Write another letter</button></div>' : '<b>Your letter did not get through.</b><p>Please try again, or write to us at jaydigitalcreation@gmail.com.</p><div class="again"><button class="mini" type="button" id="again">Try again</button></div>';
    cap.style.opacity = 1;
    $('#again').addEventListener('click', reset);
  };
  if(RM){ letter.classList.add('away'); env.classList.remove('open'); done(); return; }
  // 1. three panels of the letter, the lower and upper third fold over the middle
  const L = letter.getBoundingClientRect(), h3 = L.height/3;
  const fx = document.createElement('div'); fx.className = 'foldfx'; fx.style.cssText = `left:${L.left}px;top:${L.top+h3}px;width:${L.width}px;height:${h3}px`;
  const panel = (i, origin) => { const p = document.createElement('div'); p.className = 'pn'; p.style.cssText = `top:${(i-1)*h3}px;height:${h3}px;transform-origin:${origin};transition:transform .95s cubic-bezier(.65,0,.35,1)`;
    const fr = document.createElement('div'); fr.className = 'fr'; const cl = letter.cloneNode(true); cl.removeAttribute('id'); cl.style.cssText = `width:${L.width}px;height:${L.height}px;top:${-i*h3}px`;
    cl.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); fr.appendChild(cl);
    const bk = document.createElement('div'); bk.className = 'bk'; p.append(fr, bk); fx.appendChild(p); return p; };
  const top = panel(0,'50% 100%'), mid = panel(1,'50% 50%'), bot = panel(2,'50% 0');
  top.style.transform = 'translateZ(2px)'; bot.style.transform = 'translateZ(1px)';
  document.body.appendChild(fx); letter.classList.add('away');
  await wait(60); bot.style.transform = 'translateZ(3px) rotateX(179.5deg)';
  await wait(650); top.style.transform = 'translateZ(5px) rotateX(-179.5deg)';
  await wait(1050);
  // 2. the folded letter flies to the envelope (target followed live, the page may still scroll)
  const t0 = performance.now(), D = 1100, startR = fx.getBoundingClientRect();
  await new Promise(res => (function fly(now){
    const k = Math.min(1,(now-t0)/D), e = k<.5 ? 4*k*k*k : 1-Math.pow(-2*k+2,3)/2;
    const E = env.getBoundingClientRect(), w = E.width*.8, s = w/startR.width, hh = startR.height*s;
    const tx = E.left+E.width*.1, ty = E.top - hh*.55;
    fx.style.left = lerp(startR.left, tx, e)+'px'; fx.style.top = lerp(startR.top, ty, e)+'px';
    fx.style.transformOrigin = '0 0'; fx.style.transform = `scale(${lerp(1, s, e)}) rotate(${Math.sin(k*Math.PI)*-4}deg)`;
    if(k<1) requestAnimationFrame(fly); else res();
  })(t0));
  // 3. into the pocket: the same paper now lives inside the envelope, between back and front
  const E = env.getBoundingClientRect(), F = fx.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'eletter';
  el.style.cssText = `height:${Math.min(F.height, E.height*.7)}px;top:${F.top-E.top}px;transition:top 1s cubic-bezier(.65,0,.35,1)`;
  env.insertBefore(el, env.querySelector('.efront')); fx.remove();
  await wait(40); el.style.top = (E.height*.2)+'px';
  await wait(900); env.classList.remove('open');
  await wait(900); done();
});
async function reset(){
  cap.style.opacity = 0;
  stage.classList.remove('sealed'); envSeal.classList.remove('drop'); envSeal.classList.add('gone');
  await wait(1000); env.classList.add('open');
  await wait(500); const el = env.querySelector('.eletter'); if(el) el.remove();
  letter.reset(); letter.classList.remove('away'); letter.classList.add('back');
  await wait(40); letter.classList.remove('back');
  cap.innerHTML = '<b>An envelope, waiting.</b><p>When you send it, your letter folds itself into this envelope and gets its stamp.</p>';
  cap.style.opacity = 1;
  sending = false;
}

}
