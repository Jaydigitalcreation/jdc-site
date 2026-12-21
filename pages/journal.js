{

/* Signature: every photo is a page. Grab its corner and pull it open; far enough and the story opens (journal.js). */
const {$,$$} = JDC, {ART, url, card} = JP;
// the most recent story first
const a0 = ART[0], feat = $('#feat');
feat.dataset.href = url(a0);
feat.innerHTML = `<div class="pic peel" data-cursor="view"><div class="under"><div class="ut"><i class="sh"></i><span class="d"><span class="cap">${a0.t[0]}</span> <em>${a0.t[1]}</em></span></div></div><div class="pg2"><img src="${JDCIMG(a0.img)}" alt="A moodboard on a studio desk"></div><div class="fold"></div><div class="grab" aria-hidden="true"></div></div>
  <div><div class="k"><b>Most recent</b> | ${a0.k} | ${a0.m} min read</div><h2 class="d"><span class="cap">${a0.t[0]}</span><br><em>${a0.t[1]}</em></h2><p>${a0.ex}</p><div class="when">${a0.d}</div>
  <a class="btn btn-ghost-dark" href="${url(a0)}"><span class="fill"></span>Read the story<span class="arr"></span></a></div>`;
// then the topics, each with its number of stories, and the other stories
const rest = ART.slice(1), topics = ['Design','Brand','Webflow','Launch'];
$('#jf').innerHTML = [['all','All',rest.length], ...topics.map(t => [t, t, rest.filter(a => a.k === t).length])]
  .map(([f,l,n],i) => `<button type="button" data-f="${f}"${i ? '' : ' class="on"'} aria-pressed="${i ? 'false' : 'true'}">${l} (${n})</button>`).join('');
const posts = $('#posts');
posts.innerHTML = rest.map((a,i) => card(a, i+1)).join('');
JDC.buttons(feat); JDC.buttons(posts);
JDC.reveal(feat.parentElement); JDC.noOrphans(feat.parentElement);
const cards = $$('.post');
cards.forEach(c => { c.classList.add('reveal'); JDC.io.observe(c); });
JP.cards(feat.parentElement);
// filter by topic
$$('#jf button').forEach(b => b.addEventListener('click', () => {
  $$('#jf button').forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); });
  const f = b.dataset.f;
  cards.forEach(c => { const show = f === 'all' || c.dataset.k === f; if(show){ c.hidden = false; requestAnimationFrame(() => c.classList.remove('out')); } else { c.classList.add('out'); setTimeout(() => { if(c.classList.contains('out')) c.hidden = true; }, 700); } });
}));

}
