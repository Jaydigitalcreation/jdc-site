/* JDC on Webflow: the CMS adapter.
   Each CMS page holds a hidden Collection List ([data-cms-src]) whose items carry the fields as data-* attributes.
   This script turns those items into exactly the markup the prototype pages were designed with (same classes, same ids),
   so the page scripts, the CSS and the animations work unchanged. Loads before the page script. */
(function(){
var q = function(s, r){ return (r || document).querySelector(s); };
var qa = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
/* "Maison Aure" -> Maison <em>Aure</em> (the last word is the italic one) */
var nm = function(name){ var w = String(name).trim().split(/\s+/), last = w.pop(); return (w.length ? esc(w.join(' ')) + ' ' : '') + '<em>' + esc(last) + '</em>'; };
var pad = function(n){ return String(n).padStart(3, '0'); };
var eur = function(n){ return '$' + Number(n).toLocaleString('en-US'); };
var pg = function(n){ return n === 1 ? 'One-pager' : n + ' pages'; };
/* designs that have their own live site: the tile links straight to it (no separate product page yet) */
var DEMO = {nouay: 'https://no-1-nouay-ugc.webflow.io/'};
var OPT = {c980c8e3d80083cc0e9a6b9c0d6dfba2: 'beauty', '6d234704a23aab274bf3f165e35f4fdc': 'wellness', '963d93d2cde13a2246e5dd8b5e4bcf84': 'creators'};
var CATS = ['beauty', 'wellness', 'creators'];
var LABEL = {beauty: 'Beauty', wellness: 'Wellness', creators: 'Creators'};
var TAG = {creators: 'Portfolio-ready'};   /* second line on the back of a card */

function read(el){
  var d = el.dataset, im = q('img', el), cat = String(d.cat || '').trim();
  cat = OPT[cat] || cat.toLowerCase();
  return {name: d.name, slug: d.slug, n: +d.n || 0, kind: d.kind || '', pages: +d.pages || 0, price: +d.price || 0,
    pos: d.pos || '', month: d.month || '', live: d.live || '', sig: d.sig || '', sigtext: d.sigtext || '', order: +d.order || 999,
    video: d.video || '', cat: cat, claimed: !!q('[data-cms-flag]', el), img: im ? (im.getAttribute('src') || '') : ''};
}
function templates(){
  var src = q('[data-cms-src="templates"]'); if(!src) return null;
  return qa('[data-cms="tile"]', src).map(read);
}
var counts = function(list){ var c = {all: list.length}; CATS.forEach(function(k){ c[k] = list.filter(function(t){ return t.cat === k; }).length; }); return c; };
function relabel(bar, c){
  qa('[data-f]', bar).forEach(function(b){ var k = b.dataset.f; b.textContent = b.textContent.replace(/\(\d+\)/, '(' + c[k] + ')'); });
}

/* collection: the tiles */
function tile(t){
  var no = pad(t.n), name = nm(t.name);
  if(t.claimed) return '<article data-n="' + t.n + '" data-price="0" class="tile imprint" data-cat="' + t.cat + '"><a class="cover" href="/archive" aria-label="' + esc(t.name) + ', claimed"></a>' +
    '<div class="ph"><span class="bignum d">' + no + '</span><span class="stamp">Claimed | ' + esc(t.month) + '</span></div>' +
    '<div class="row"><div><h3 class="name">' + name + '</h3><div class="meta"><b>N\u00ba ' + no + '</b> | ' + esc(t.kind) + ' | ' + pg(t.pages) + '</div></div><div class="price">Claimed</div></div>' +
    '<div class="acts"><a class="btn btn-ghost-dark" href="/archive"><span class="fill"></span>See the claimed archive<span class="arr"></span></a></div>' +
    '<div class="live claimed"><i class="blink"></i><span>Claimed. This piece now belongs to its owner.</span></div></article>';
  var live = esc(t.live).replace(/^Live:/, '<b>Live:</b>');
  var demo = DEMO[t.slug], hv = demo ? demo : '/template-007', tg = demo ? ' target="_blank" rel="noopener"' : '';
  /* the same card as on the homepage: the photo with the outline number, turning over to the category with the moving sand */
  var small = pg(t.pages) + (TAG[t.cat] ? ' | ' + TAG[t.cat] : '');
  return '<article data-n="' + t.n + '" data-price="' + t.price + '" class="card reveal" data-cat="' + t.cat + '" data-cursor="view">' +
    '<div class="media"><div class="flip"><div class="face front"><img src="' + esc(t.img) + '" alt="' + esc(t.name) + '" loading="lazy"' + (t.pos ? ' style="object-position:' + esc(t.pos) + '"' : '') + '><span class="bignum d">' + no + '</span></div>' +
    '<div class="face back"><canvas class="pf"></canvas><span class="bignum d">' + no + '</span><span class="cat">' + (LABEL[t.cat] || '') + '<small>' + esc(small) + '</small></span></div></div></div>' +
    '<div class="info"><div><h3 class="name d">' + name + '</h3><div class="meta"><b>N\u00ba ' + no + '</b> | ' + esc(t.kind) + ' | ' + pg(t.pages) + '</div></div><div class="price">' + eur(t.price) + '</div></div>' +
    '<div class="acts">' + (demo ? '<a class="btn btn-primary" href="' + hv + '"' + tg + '><span class="fill"></span>Live demo<span class="arr"></span></a>' : '<a class="btn btn-primary" href="/template-007"><span class="fill"></span>View design<span class="arr"></span></a><a class="btn btn-ghost-dark" href="/template-007#live"><span class="fill"></span>Live demo<span class="arr"></span></a>') + '</div>' +
    '<div class="live"><i class="blink"></i><span>' + live + '</span></div></article>';
}
var grid = q('#grid');
if(grid){
  var list = templates();
  if(list){
    list.sort(function(a, b){ return a.n - b.n; });
    grid.innerHTML = list.map(tile).join('');
    var bar = q('.c-bar'); if(bar) relabel(bar, counts(list));
    var cnt = q('#count'); if(cnt) cnt.textContent = 'Showing ' + list.length + ' of ' + list.length;
  }
}

/* archive: the claimed pieces */
function vp(t){
  var no = pad(t.n), name = nm(t.name);
  return '<article class="vp" data-n="' + no + '" data-f="' + t.cat + '" data-img="' + esc(t.img) + '" data-cat="' + esc(t.kind) + '" data-pages="' + t.pages + '" data-date="' + esc(t.month) + '" data-sig="' + esc(t.sig) + '" data-sigtext="' + esc(t.sigtext) + '" data-video="' + esc(t.video) + '">' +
    '<div class="ph" data-cursor="view"><div class="plate" aria-hidden="true"><span class="nm deboss">' + name + '</span><span class="stamp"></span></div><span class="bignum d deboss" aria-hidden="true">' + no + '</span><button class="open" type="button" aria-haspopup="dialog" aria-label="See ' + esc(t.name) + ' as it was released"></button></div>' +
    '<div class="t"><h3>' + name + '</h3><span>Claimed</span></div><div class="m">N\u00ba ' + no + ' | ' + esc(t.kind) + ' | ' + esc(t.month) + '</div>' +
    '<button class="btn btn-ghost-light btn-sm see" type="button" aria-haspopup="dialog" aria-label="See ' + esc(t.name) + ' as it was released" tabindex="-1"><span class="fill"></span>See it as it was<span class="arr"></span></button></article>';
}
var vgrid = q('#vgrid');
if(vgrid){
  var all = templates();
  if(all){
    var done = all.filter(function(t){ return t.claimed; }).sort(function(a, b){ return a.order - b.order || a.n - b.n; });
    vgrid.innerHTML = done.map(vp).join('');
    var vbar = q('.c-bar'); if(vbar) relabel(vbar, counts(done));
    var vc = q('#count'); if(vc) vc.textContent = 'Showing ' + done.length + ' of ' + done.length;
  }
}

/* journal + story: the stories feed window.CMS_ART, which journal.js uses instead of its built-in copy */
var sEls = document.querySelectorAll('[data-cms-src="stories"] [data-cms="story"]');
if(sEls.length){
  var arts = [].map.call(sEls, function(el){
    var d = el.dataset, im = el.querySelector('img'), ps = [].map.call(el.querySelectorAll('[data-cms-body] p'), function(p){ return p.innerHTML.trim(); }).filter(Boolean);
    return {s:d.slug, k:d.topic, m:+d.min, d:d.date, img:im ? (im.currentSrc || im.src) : '', t:[d.t0, d.t1], ex:d.ex, q:d.q, body:ps, o:+d.sort};
  });
  arts.sort(function(a, b){ return b.o - a.o; });
  window.CMS_ART = arts;
}
})();
