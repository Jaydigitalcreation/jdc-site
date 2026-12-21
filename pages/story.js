{

/* One story, chosen by ?s= (the first story when it is missing). Below it, three more stories to pull open. */
const {$} = JDC, {ART, card} = JP;
const slug = new URLSearchParams(location.search).get('s');
let i = ART.findIndex(a => a.s === slug); if(i < 0) i = 0;
const a = ART[i];
document.title = a.t.join(' ').replace(/\.$/, '') + ' | JDC Journal';
/* each story tells Google its own title, description, address and date */
{ const SITE = 'https://jaydigitalcreation.com/', url = SITE + '/story?s=' + a.s, img = (/^https?:/.test(a.img) ? a.img : SITE + JDCIMG('') + a.img);
  const set = (sel, v, at = 'content') => { const m = document.querySelector(sel); if(m) m.setAttribute(at, v); };
  set('meta[name="description"]', a.ex); set('meta[property="og:title"]', document.title); set('meta[property="og:description"]', a.ex);
  set('meta[property="og:url"]', url); set('meta[property="og:image"]', img); set('link[rel="canonical"]', url, 'href');
  const MO = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const [dd, mm, yy] = a.d.split(' '), iso = yy + '-' + String(MO.indexOf(mm) + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:a.t.join(' '),description:a.ex,image:img,datePublished:iso,url,
    author:{'@type':'Organization',name:'JDC',url:SITE},publisher:{'@type':'Organization',name:'JDC',logo:{'@type':'ImageObject',url:SITE+JDCIMG('jdc-logo-linen.svg')}}});
  document.head.appendChild(ld); }
$('#stK').textContent = a.k; $('#stT0').textContent = a.t[0]; $('#stT1').textContent = a.t[1];
$('#stEx').textContent = a.ex; $('#stMeta').textContent = a.d + ' | ' + a.m + ' min read';
const ps = a.body.map(p => `<p>${p}</p>`);
ps.splice(Math.min(2, ps.length), 0, `<blockquote>${a.q}</blockquote>`);
$('#art').innerHTML = `<div class="ph"><img src="${JDCIMG(a.img)}" alt="${a.t.join(' ')}"></div>${ps.join('')}
  <div class="end"><a class="btn btn-ghost-dark btn-sm" href="/journal"><span class="fill"></span>Back to the journal<span class="arr"></span></a></div>`;
const more = $('#more');
more.innerHTML = [1,2,3].map(n => { const j = (i + n) % ART.length; return card(ART[j], j); }).join('');
JDC.buttons($('#art')); JDC.buttons(more);
JDC.reveal($('#art')); JDC.noOrphans($('#art')); JDC.noOrphans(more);
more.querySelectorAll('.post').forEach(c => { c.classList.add('reveal'); JDC.io.observe(c); });
JP.cards(more);

}
