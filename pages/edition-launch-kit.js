{

/* Signature: the name is typed letter by letter, pressed deep into the paper, then rises to a
   quiet imprint. After that the contents of the kit slide into a flat-lay. */
const {RM,$,$$} = JDC;
{ const sec = $('#press'), plate = $('#plate'), num = plate.querySelector('.num'), caret = plate.querySelector('.caret');
  if(RM) plate.classList.add('still');
  else {
    const chars = [];
    num.querySelectorAll('span,em').forEach(w => { const t = w.textContent; w.textContent = '';
      [...t].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); chars.push(s); }); });
    const at = (s, end) => { const r = s.getBoundingClientRect(), b = plate.getBoundingClientRect(), n = num.getBoundingClientRect();
      caret.style.transform = `translate(${(end ? r.right : r.left) - b.left + 3}px,${r.top - n.top + num.offsetTop}px)`; };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    JDC.onView(plate, async () => {
      await (document.fonts ? document.fonts.ready : 0);
      at(chars[0]); caret.classList.add('on','wait'); await wait(900); caret.classList.remove('wait');
      for(const s of chars){ s.classList.add('t'); at(s, true); await wait(s.textContent === ' ' ? 210 : 95 + Math.random()*75); }
      caret.classList.add('wait'); await wait(900); caret.classList.remove('on','wait');
      plate.classList.add('go');
      await wait(4400*.265); sec.classList.add('hit'); JDC.vibrate(45);
    }, {threshold:.8});
  }
}
$$('.meter').forEach(m => JDC.onView(m, () => m.classList.add('in'), {threshold:.1}));
$$('#kitFaq details').forEach(d => JDC.details(d));
/* hold to reserve: your copy leaves the row */
JDC.hold($('#hold'), $('#after'), () => { $('#ekLeft').textContent = 49; $('#ekMeter').children[0].classList.add('sold'); });
// every item gets a dotted outline of its own place; the items wait off to the side
const flat = $('#flat'), items = $$('#flat .itm:not(.ghost)');
const mob = () => innerWidth <= 760;
const offs = [[-260,-80,-14],[0,-220,10],[280,-60,12],[-220,160,-12],[260,180,-10]];
items.forEach((it,i) => {
  const gh = document.createElement('div'); gh.className = 'itm ghost';
  gh.style.cssText = `left:${it.style.left};top:${it.style.top};width:${it.style.width};height:${it.offsetHeight}px`;
  flat.insertBefore(gh, flat.firstChild); it._gh = gh;
  const rot = (it.style.transform.match(/rotate\(([-\d.]+)deg/)||[0,0])[1];
  it._final = it.style.transform; const o = offs[i%offs.length];
  it.style.setProperty('--rf', rot+'deg'); it.style.setProperty('--rm', (i%2?-6:6)+'deg');
  if(!RM){ it.classList.add('away'); if(!mob()) it.style.transform = `translate(${o[0]}px,${o[1]}px) rotate(${o[2]}deg)`; }
});
const land = it => { it.classList.remove('away'); if(!mob()) it.style.transform = it._final; setTimeout(() => it._gh.classList.add('filled'), 900); };
if(!RM){
  if(mob()) items.forEach(it => JDC.onView(it, land, {threshold:.35}));
  else JDC.onView(flat, () => items.forEach((it,i) => setTimeout(() => land(it), 500 + i*420)), {threshold:.35});
}

}
