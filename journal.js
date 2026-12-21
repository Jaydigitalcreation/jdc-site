/* JDC journal: the stories (newest first) and the card with the corner you can peel.
   Loaded by journal.html and story.html before site.js; JP.cards() runs from the page script. */
window.JP = (() => {
const ART = (window.CMS_ART && window.CMS_ART.length) ? window.CMS_ART : [
  {s:'should-exist-once', k:'Brand', m:6, d:'4 March 2027', img:'desk.jpg', t:['Why your website','should exist once.'],
   ex:'A template that thousands of others use can never fully carry your brand. We share what we learned designing websites that belong to one owner.',
   q:'A website is often the first room a client walks into.',
   body:['When we started JDC we kept seeing the same websites. Beautiful brands, careful work, and a homepage that thousands of others had bought too. The work was unique, the website was not.','A website is often the first room a client walks into. If that room looks like every other room, the client has to work harder to feel what makes you different. Most will not.','So we design every piece once. It is not a trick of scarcity; it is the only way we know to make something that can carry one brand completely, from the first word to the last animation.','When a piece is claimed, it leaves our collection for good. Its owner can build on it for years, knowing no one else will arrive in the same room.']},
  {s:'photos-that-feel-like-you', k:'Design', m:4, d:'18 February 2027', img:'studio.jpg', t:['Choosing photos that','feel like your salon.'],
   ex:'Light, texture and calm: how to pick images that sell the feeling.',
   q:'One honest image of your room says more than ten stock pictures.',
   body:['Clients do not book a treatment, they book a feeling. Your photos are where that feeling starts.','Look for soft, natural light and one clear subject per image. Texture helps: linen, stone, skin, steam. Leave space around the subject so your words can breathe next to it.','Choose fewer photos and let them be large. One honest image of your room says more than ten stock pictures of strangers.']},
  {s:'a-personal-about-page', k:'Brand', m:5, d:'4 February 2027', img:'skincare.jpg', t:['Writing an about page','that feels personal.'],
   ex:'Three questions to answer before you write a single sentence.',
   q:'People trust people.',
   body:['Before you write, answer three questions. Who do you work for? What do they feel when they leave? Why did you start?','Write the answers as if you were talking to one client across the table. Short sentences, your own words, no list of certificates at the top.','Then add one photo of you at work. People trust people, and an about page is where they decide whether they trust you.']},
  {s:'colours-in-one-minute', k:'Webflow', m:3, d:'21 January 2027', img:'creator.jpg', t:['Changing your colours','in one minute.'],
   ex:'How our variables restyle your whole website at once.',
   q:'Change one variable, and the whole website follows.',
   body:['Every JDC template keeps its colours and fonts in variables. Change one, and the whole website follows.','Open the variables panel in Webflow, choose your main colour and replace it. Buttons, links, lines and backgrounds update together, on every page.','Our buyer guide shows which variable does what, so you never have to hunt for a colour hidden in a single button.']},
  {s:'the-day-before-you-go-live', k:'Launch', m:6, d:'7 January 2027', img:'ritual.jpg', t:['The day before','you go live.'],
   ex:'A calm checklist for domains, forms and your first announcement.',
   q:'Go live calmly.',
   body:['Go live calmly. The day before, check three things: your domain, your forms and your first message to the world.','Connect the domain and wait for it to settle. Send a test message through every form and make sure it reaches you. Write your announcement in advance, so tomorrow you only have to press send.','Then close the laptop. Tomorrow, your clients see it.']},
  {s:'what-a-brand-kit-needs', k:'Brand', m:4, d:'10 December 2026', img:'edition-kit.jpg', t:['What a brand kit','really needs.'],
   ex:'Fewer files, better rules. What we put in ours and why.',
   q:'The rules matter more than the files.',
   body:['A good brand kit is not a folder of fifty files. It is a short set of rules that makes every next choice easier.','Ours holds a logo in three forms, a palette with clear roles, two fonts and the sizes they belong at. Nothing more.','The rules matter more than the files. When you know which colour is for what, everything you make starts to match.']},
  {s:'motion-that-feels-expensive', k:'Design', m:5, d:'26 November 2026', img:'edition-kit-wide.jpg', t:['Motion that','feels expensive.'],
   ex:'Slow, soft and never in the way. Our rules for animation.',
   q:'When everything moves, nothing is special.',
   body:['Luxury moves slowly. Our first rule for motion is patience: longer durations, softer curves, nothing that jumps.','The second rule is purpose. Every animation should tell the visitor something: that a piece is claimed, that a step is done, that this website exists once.','The third rule is restraint. When everything moves, nothing is special. We give each page one signature moment and let the rest breathe.']}
];
const url = a => '/story?s=' + a.s;
const short = d => d.replace(/(\d+) (\w{3})\w* (\d+)/, '$1 $2 $3');

/* one card: the photo is a page whose corner you can lift and pull open */
const card = (a, i) => `<article class="post" data-a="${i}" data-k="${a.k}" data-href="${url(a)}">
  <div class="pic peel" data-cursor="view"><div class="under"><div class="ut"><i class="sh"></i><span class="d"><span class="cap">${a.t[0]}</span> <em>${a.t[1]}</em></span></div></div><div class="pg2"><img src="${JDCIMG(a.img)}" alt="${a.t.join(' ')}" loading="lazy" decoding="async"></div><div class="fold"></div><div class="grab" aria-hidden="true"></div></div>
  <div class="meta2"><span>${a.k} | ${short(a.d)}</span><span>${a.m} min</span></div><h3>${a.t.join(' ')}</h3><p>${a.ex}</p>
  <a class="btn btn-ghost-dark btn-sm" href="${url(a)}"><span class="fill"></span>Read the story<span class="arr"></span></a></article>`;

/* The peel. Hover (mouse) lifts the corner; on a phone a small dog-ear stays up.
   Grab the corner and pull: the flap follows the pointer; past about two thirds of the photo the page turns
   over by itself and the story opens. Let go earlier and it settles back. A click or tap opens it too. */
function peel(host, href){
  const {RM, touchy} = JDC;
  const pic = host.querySelector('.peel'), grab = pic.querySelector('.grab');
  const rest = () => touchy ? 30 : 0;
  let d = rest(), over = false, drag = null, done = false, moved = false;
  /* the title sits in the opened corner and grows with it, so it is always whole */
  const set = (v, anim) => { d = v; pic.classList.toggle('drag', !anim); pic.style.setProperty('--d', Math.max(0, v) + 'px');
    const m = Math.min(pic.clientWidth, pic.clientHeight) || 300;
    pic.style.setProperty('--s', (Math.min(Math.max(0, v), m * .98) / 260).toFixed(4));
    pic.style.setProperty('--o', Math.min(1, Math.max(0, (v - 100) / 70)).toFixed(3)); };
  set(rest(), true);
  const settle = () => set(over ? 92 : rest(), true);
  const finish = () => { if(done) return; done = true; const r = pic.getBoundingClientRect();
    pic.classList.add('turn'); set(r.width + r.height, true);
    setTimeout(() => JDC.go(href), RM ? 0 : 650); };
  host.addEventListener('pointerenter', e => { if(e.pointerType === 'mouse'){ over = true; if(!drag) settle(); } });
  host.addEventListener('pointerleave', e => { if(e.pointerType === 'mouse'){ over = false; if(!drag) settle(); } });
  grab.addEventListener('pointerdown', e => { if(done) return; e.preventDefault(); grab.setPointerCapture(e.pointerId);
    const r = pic.getBoundingClientRect(); drag = {r, s:(r.right - e.clientX) + (r.bottom - e.clientY), d0:d}; moved = false; pic.classList.add('drag'); });
  grab.addEventListener('pointermove', e => { if(!drag) return;
    const u = (drag.r.right - e.clientX) + (drag.r.bottom - e.clientY), v = drag.d0 + (u - drag.s) / 2;
    if(Math.abs(u - drag.s) > 6) moved = true;
    set(Math.min(v, drag.r.height * .9), false);
    if(d > Math.min(drag.r.width, drag.r.height) * .62){ drag = null; finish(); } });
  const up = () => { if(!drag) return; const tap = !moved; drag = null; if(tap) finish(); else settle(); };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', () => { drag = null; settle(); });
  host.addEventListener('click', e => { if(e.target.closest('a,.grab')) return; finish(); });
  if(touchy && !RM) JDC.onView(host, () => { setTimeout(() => !drag && set(92, true), 500); setTimeout(() => !drag && !done && set(rest(), true), 1900); }, {threshold:.6});
  addEventListener('pageshow', e => { if(e.persisted){ done = false; pic.classList.remove('turn'); set(rest(), true); } });
}
const cards = root => root.querySelectorAll('[data-href]').forEach(h => peel(h, h.dataset.href));
return {ART, url, card, cards, peel};
})();
