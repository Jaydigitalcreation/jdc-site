{

/* Signature: a flashlight in the dark. */
const {RM,$,$$,lerp,mouse,touchy} = JDC;
const vault = $('#vault'), beam = $('#beam'), vps = [...$$('.vp')], hint = $('#hint');
if(touchy) hint.textContent = 'Move your finger to bring the light. Tap a piece to see it';
let tx = 0, ty = 0, x = -2000, y = -2000, finger = false, lastTouch = 0, vis = false, moved = false;
new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(vault);
vault.addEventListener('pointermove', e => { if(e.pointerType === 'mouse'){ moved = true; } });
vault.addEventListener('touchstart', e => { finger = true; lastTouch = performance.now(); const t = e.touches[0]; mouse.x = t.clientX; mouse.y = t.clientY; }, {passive:true});
vault.addEventListener('touchmove', e => { lastTouch = performance.now(); const t = e.touches[0]; mouse.x = t.clientX; mouse.y = t.clientY; }, {passive:true});
(function loop(now){
  if(vis && !RM){
    const r = vault.getBoundingClientRect();
    const inside = mouse.x >= r.left && mouse.x <= r.right && mouse.y >= r.top && mouse.y <= r.bottom;
    if(touchy && (!finger || now - lastTouch > 2200)){
      // no finger: the light drifts down with the scroll, swaying slowly through the room
      tx = r.width*(.5 + .28*Math.sin(now/2600)); ty = innerHeight*.48 - r.top;
    } else if(inside && (moved || finger)){ tx = mouse.x - r.left; ty = mouse.y - r.top; }
    else if(!moved){ tx = r.width*(.5 + .3*Math.sin(now/3000)); ty = Math.min(r.height*.4, innerHeight*.5 - r.top); }
    x = x < -1000 ? tx : lerp(x, tx, .09); y = y < -1000 ? ty : lerp(y, ty, .09);
    vault.classList.add('lit');
    beam.style.transform = `translate(${x}px,${y}px)`;
    const R = innerWidth < 760 ? 210 : 270;
    for(const v of vps){ if(v.hidden) continue;
      const p = v.querySelector('.ph'), pr = p.getBoundingClientRect(), lx = x + r.left - pr.left, ly = y + r.top - pr.top;
      p.style.setProperty('--mx', lx.toFixed(1)+'px'); p.style.setProperty('--my', ly.toFixed(1)+'px'); p.style.setProperty('--r', R+'px');
      const cx = Math.max(pr.left, Math.min(x + r.left, pr.right)), cy = Math.max(pr.top, Math.min(y + r.top, pr.bottom + 90));
      const d = Math.hypot(x + r.left - cx, y + r.top - cy);
      v.style.setProperty('--l', Math.max(0, 1 - d/R).toFixed(3));
    }
  }
  requestAnimationFrame(loop);
})(performance.now());

/* Claimed pieces are pressed into the dark page, one after the other, like in the collection */
{ let free = 0; const wait = ms => new Promise(r => setTimeout(r, ms));
  vps.forEach(v => { const ph = v.querySelector('.ph'), pl = ph.querySelector('.plate'), no = ph.querySelector('.bignum');
    pl.querySelector('.stamp').textContent = 'Claimed | ' + v.dataset.date;
    if(RM){ pl.classList.add('still'); no.classList.add('still'); return; }
    JDC.onView(ph, async () => { const now = performance.now(), at = Math.max(now + 500, free); free = at + 420;
      await wait(at - now); pl.classList.add('go'); no.classList.add('go');
      await wait(4400*.265); ph.classList.add('hit'); await wait(1500); pl.classList.add('done'); }, {threshold:.45});
  });
}

/* Tags, like the collection: the pieces that leave blur away, the others close up */
{ const btns = $$('.vault .filters button'), count = $('#count'); let busy = 0;
  btns.forEach(b => b.addEventListener('click', () => {
    if(b.classList.contains('on')) return;
    btns.forEach(o => { const on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); });
    const f = b.dataset.f, keep = v => f === 'all' || v.dataset.f === f, go = ++busy;
    vps.forEach(v => { if(!keep(v) && !v.hidden) v.classList.add('leaving'); });
    setTimeout(() => { if(go !== busy) return;
      vps.forEach(v => { const k = keep(v); v.classList.remove('leaving'); if(!k){ v.hidden = true; return; }
        if(v.hidden){ v.hidden = false; if(!RM){ v.classList.add('leaving'); requestAnimationFrame(() => requestAnimationFrame(() => v.classList.remove('leaving'))); } }
        const pl = v.querySelector('.plate'); if(!pl.classList.contains('go') && !pl.classList.contains('still')){ pl.classList.add('still'); v.querySelector('.bignum').classList.add('still'); } });
      if(count) count.textContent = `Showing ${vps.filter(v => !v.hidden).length} of ${vps.length}`;
    }, RM ? 0 : 700);
  }));
}

/* Open a piece: the lights go on and the piece grows out of its place in the dark into a browser
   window, where it is shown as it was released. A screen recording plays when data-video is set;
   until then the photo scrolls slowly. Arrows move through the archive, Esc closes. */
{ const vw = $('#vw'), frame = $('#vwFrame'), screen = $('#vwScreen'); let list = [...vps];
  let cur = -1, opener = null;
  const name = v => v.querySelector('h3').innerHTML;
  const fill = i => { const v = list[i], d = v.dataset, plain = v.querySelector('h3').textContent;
    $('#vwWhen').textContent = 'Claimed | ' + d.date; $('#vwName').innerHTML = name(v); $('#vwUrl').textContent = 'Nº ' + d.n + ' | ' + plain;
    $('#vwFor').textContent = v.querySelector('.m').textContent.split(' | ')[1]; $('#vwPages').textContent = d.pages + ' finished pages';
    $('#vwSig').textContent = d.sig; $('#vwSigT').textContent = d.sigtext;
    screen.innerHTML = ''; $('#vwProto').hidden = !!d.video;
    if(d.video){ const m = document.createElement('video'); Object.assign(m, {src:d.video, muted:true, loop:true, playsInline:true, autoplay:!RM, controls:RM}); m.setAttribute('aria-label', plain + ' as it was released'); screen.append(m); }
    else { const m = document.createElement('img'); m.src = v.dataset.img; m.alt = plain + ', as it was released'; screen.append(m); }
    const p = list[(i+list.length-1)%list.length], n = list[(i+1)%list.length];
    $('#vwPrevT').textContent = 'Nº ' + p.dataset.n; $('#vwNextT').textContent = 'Nº ' + n.dataset.n;
    $('#vwPrev').setAttribute('aria-label', 'Previous piece: ' + p.querySelector('h3').textContent); $('#vwNext').setAttribute('aria-label', 'Next piece: ' + n.querySelector('h3').textContent);
    cur = i; };
  const grow = from => { if(RM || !from) return; const a = from.getBoundingClientRect(), b = frame.getBoundingClientRect();
    frame.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`, borderRadius:'24px', opacity:.4},{transform:'none', borderRadius:'20px', opacity:1}], {duration:900, easing:'cubic-bezier(.65,0,.35,1)'}); };
  let hideT = 0;
  const open = (i, from) => { clearTimeout(hideT); vw.style.visibility = ''; fill(i); vw.classList.add('open'); vw.setAttribute('aria-hidden','false'); document.body.classList.add('vw-on'); if(JDC.lenis) JDC.lenis.stop(); grow(from); setTimeout(() => $('.vw-x').focus({preventScroll:true}), RM ? 0 : 500); };
  const close = () => { if(cur < 0) return; vw.classList.remove('open'); vw.setAttribute('aria-hidden','true'); document.body.classList.remove('vw-on'); if(JDC.lenis) JDC.lenis.start();
    const last = list[cur].querySelector('.ph'); if(!RM) frame.animate([{opacity:1},{opacity:0, transform:'scale(.96)'}], {duration:500, easing:'ease-in'});
    setTimeout(() => { screen.innerHTML = ''; }, 600); hideT = setTimeout(() => { vw.style.visibility = 'hidden'; }, RM ? 0 : 650); cur = -1; if(opener) opener.focus({preventScroll:true}); };
  const step = d => { const i = (cur + d + list.length) % list.length; if(!RM) screen.animate([{opacity:0},{opacity:1}], {duration:700, easing:'ease-out'}); fill(i); };
  vps.forEach(v => v.querySelectorAll('.open,.see').forEach(b => b.addEventListener('click', e => { opener = v.querySelector('.open'); list = vps.filter(x => !x.hidden); open(list.indexOf(v), v.querySelector('.ph')); })));
  vw.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
  vw.addEventListener('click', e => { if(e.target === vw) close(); });
  $('#vwPrev').addEventListener('click', () => step(-1)); $('#vwNext').addEventListener('click', () => step(1));
  addEventListener('keydown', e => { if(cur < 0) return;
    if(e.key === 'Escape') close(); else if(e.key === 'ArrowRight') step(1); else if(e.key === 'ArrowLeft') step(-1);
    else if(e.key === 'Tab'){ const f = [...vw.querySelectorAll('button')], a = f[0], z = f[f.length-1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } } });
}

}
