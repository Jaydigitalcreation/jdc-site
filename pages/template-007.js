{

/* Signature: hold to claim (shared: JDC.hold in site.js) */
const {RM,$,$$} = JDC;
JDC.hold($('#hold'), $('#after'));
/* preview: desktop or a phone; Live demo scrolls here and plays a slow scroll through the page */
const im = $('#pdImg');
const view = v => { $$('.viewer button').forEach(o => { const on = o.dataset.v === v; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); }); im.classList.toggle('mob', v === 'mob'); im.classList.remove('live'); };
$$('.viewer button').forEach(b => b.addEventListener('click', () => view(b.dataset.v)));
const live = () => { JDC.scrollToEl ? JDC.scrollToEl(im, -innerHeight*.12) : im.scrollIntoView({behavior:'smooth', block:'center'}); setTimeout(() => im.classList.add('live'), RM ? 0 : 1200); };
$$('.live-cta').forEach(a => a.addEventListener('click', e => { e.preventDefault(); live(); }));
/* the motion demos loop only while they are on screen */
{ const m = $('#motion'); new IntersectionObserver(es => m.classList.toggle('play', es[0].isIntersecting && !RM), {threshold:.25}).observe(m); }
/* arriving from "Live demo" in the collection */
if(location.hash === '#live') setTimeout(live, 900);

}
