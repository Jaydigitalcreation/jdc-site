/* JDC on Webflow: what build.py used to write into every page. Loads before site.js. */
(function(){
var IMG = {
"creator.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856cd475ccc1d5ed3c323_creator.jpg",
"desk.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856cdb6588ae5c4155a08_desk.jpg",
"edition-kit-wide.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856cde80faeaf737ab2de_edition-kit-wide.jpg",
"edition-kit.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856cd48ee25fa5980f5d7_edition-kit.jpg",
"hero-night.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856cd89f09f279f6728de_hero-night.jpg",
"jdc-logo-linen.svg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856cef98729d44365620d_jdc-logo-linen.svg",
"ritual.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856ce9f08f96debec8555_ritual.jpg",
"skincare.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856ce5ce82f326dd75847_skincare.jpg",
"studio.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856ce1020fb84d7effd46_studio.jpg",
"winter-afternoon.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856ce8efc6ecc106a6fa7_winter-afternoon.jpg",
"winter-evening.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856ce48ee25fa5980f625_winter-evening.jpg",
"winter-morning.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856cee80faeaf737ab33a_winter-morning.jpg",
"winter-night.jpg": "https://cdn.prod.website-files.com/6b285498f73e477aafdb9424/6b2856ce9f08f96debec8592_winter-night.jpg"
};
window.JDCIMG = function(n){ if (/^https?:/.test(n)) return n; return IMG[n] || ('img/' + n); };
var p = location.pathname.replace(/\/$/, '') || '/', b = document.body;
var BAG = {"/bag": "1"};
b.dataset.page = (p === '/' ? 'index' : p.slice(1)) + '.html';
if (BAG[p]) b.dataset.bag = BAG[p];
/* forms: Webflow wraps each form in .w-form (with its own success/fail blocks) and posts it itself.
   The prototype's forms are handled by site.js and thanks.js, so put the form back where it was. */
document.querySelectorAll('.w-form').forEach(function(w){ var f = w.querySelector('form'); if (!f) return;
  w.parentNode.insertBefore(f, w); w.remove();
  f.querySelectorAll('.w-input').forEach(function(i){ i.classList.remove('w-input'); if (!i.className) i.removeAttribute('class'); }); });
/* forms and fields come in as an HtmlEmbed: take them out of their .w-embed wrapper */
document.querySelectorAll('.w-embed').forEach(function(w){ while (w.firstChild) w.parentNode.insertBefore(w.firstChild, w); w.remove(); });
/* inline styles: Webflow keeps them as [data-wfs] rules (with !important); put the prototype's own inline style back */
document.querySelectorAll('[data-wfstyle]').forEach(function(e){ e.setAttribute('style', e.getAttribute('data-wfstyle')); e.removeAttribute('data-wfstyle'); e.removeAttribute('data-wfs'); });
/* inline carriers: Webflow cannot insert b/small/cite/i/button with inner markup intact, so they arrive as
   <span data-wftag="b">; turn them back into the prototype's tags before site.js and the page script run */
document.querySelectorAll('span[data-wftag]').forEach(function(sp){ var e = document.createElement(sp.getAttribute('data-wftag'));
  for (var i = 0; i < sp.attributes.length; i++){ var a = sp.attributes[i]; if (a.name !== 'data-wftag') e.setAttribute(a.name, a.value); }
  while (sp.firstChild) e.appendChild(sp.firstChild); sp.replaceWith(e); });
/* announce: the per-page first line is a prop-bound block in Webflow; site.js and site.css expect a span */
document.querySelectorAll('.announce > div').forEach(function(d){ var s = document.createElement('span'); s.className = d.className; s.textContent = d.textContent; d.replaceWith(s); });
/* active page in the nav (sub pages light up their parent, as in the prototype) */
var cur = {'/edition-client-edit': '/editions', '/template-007': '/collection', '/archive': '/collection'}[p] || p;
document.querySelectorAll('.nav a.u').forEach(function(a){ if (a.getAttribute('href') === cur) a.classList.add('cur'); });
document.querySelectorAll('.mm-links a').forEach(function(a){ if (a.getAttribute('href') === p) a.classList.add('cur'); });
})();
