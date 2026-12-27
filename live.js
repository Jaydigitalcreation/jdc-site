/* JDC live activity line: "Live: 24 people viewed this piece in the last hour".

   The number is REAL or it is not shown. This script never invents, smooths or pads a number.
   - It reports one anonymous view per browser session when a product page is opened.
   - It reads the count of unique anonymous sessions per product over the last 60 minutes
     from the JDC activity endpoint (backend/live-activity-worker.js, Cloudflare Worker + D1)
     and refreshes it every 60 seconds while the tab is visible.
   - Zero is shown as zero. A failed request is NOT zero: the line then says the count is not available.
   - Until ENDPOINT is filled in, the line shows a clearly marked "not connected" state, so staging never shows a made-up number.
   - Nothing personal is sent: a random session id kept in sessionStorage, the product id and the environment.
     The id is not a cookie and does not leave the tab. Nothing is sent if the browser asks not to be tracked
     (Do Not Track or Global Privacy Control), or if window.JDC_CONSENT === false. */
(function(){
  'use strict';
  var ENDPOINT = '';            /* e.g. 'https://jdc-live.<account>.workers.dev'. Empty = not connected. */
  var REFRESH = 60 * 1000;

  /* The products that have a live line. Names are matched on the card heading; paths on product pages. */
  var BY_NAME = {'nouay': {id: 'nouay', noun: 'piece'}, 'the client edit': {id: 'client-edit', noun: 'edition'}};
  var BY_PATH = {'/nouay': 'nouay', '/edition-client-edit': 'client-edit'};

  var host = location.hostname;
  var env = /(^|\.)jaydigitalcreation\.com$/.test(host) ? 'prod' : (/webflow\.io$/.test(host) ? 'staging' : 'dev');
  var track = !(navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || window.JDC_CONSENT === false);

  var lines = [];
  document.querySelectorAll('.live:not(.claimed)').forEach(function(el){
    var span = el.querySelector('span'); if(!span) return;
    var card = el.closest('article, .card, .tile, .ed-card, .ed, .item, section');
    var h = card && card.querySelector('h3, h2, .name');
    var key = h ? h.textContent.replace(/N[°º]\s*\d+/i, '').replace(/\s+/g, ' ').trim().toLowerCase() : '';
    var p = BY_NAME[key];
    if(!p){ var id = BY_PATH[location.pathname.replace(/\/$/, '')]; if(id) p = {id: id, noun: id === 'nouay' ? 'piece' : 'edition'}; }
    if(!p){ el.hidden = true; return; }           /* a product without live tracking shows no line at all */
    lines.push({el: el, span: span, id: p.id, noun: p.noun});
  });
  if(!lines.length) return;

  function text(l, state, n){
    if(state === 'off') return '<b>Live:</b> view count not connected yet';
    if(state === 'err') return '<b>Live:</b> view count not available right now';
    return '<b>Live:</b> ' + n + ' ' + (n === 1 ? 'person' : 'people') + ' viewed this ' + l.noun + ' in the last hour';
  }
  function paint(state, counts){
    lines.forEach(function(l){
      var n = counts && counts[l.id] != null ? counts[l.id] : null;
      var html = text(l, n == null && state === 'ok' ? 'err' : state, n);
      if(l.span.innerHTML !== html) l.span.innerHTML = html;
      l.el.setAttribute('data-live-state', n == null && state === 'ok' ? 'err' : state);
    });
  }

  if(!ENDPOINT){ paint('off'); return; }

  var ids = lines.map(function(l){ return l.id; }).filter(function(v, i, a){ return a.indexOf(v) === i; });
  function sid(){
    try{ var s = sessionStorage.getItem('jdc-sid'); if(!s){ s = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)), function(b){ return ('0' + b.toString(16)).slice(-2); }).join(''); sessionStorage.setItem('jdc-sid', s); } return s; }catch(e){ return ''; }
  }
  /* one anonymous view per session, only on the product's own page */
  var viewed = BY_PATH[location.pathname.replace(/\/$/, '')];
  function report(){
    if(!viewed || !track || env === 'dev') return;
    var s = sid(); if(!s) return;
    var body = JSON.stringify({p: viewed, s: s, e: env});
    try{ if(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT + '/v', new Blob([body], {type: 'text/plain'}))) return; }catch(e){}
    try{ fetch(ENDPOINT + '/v', {method: 'POST', body: body, keepalive: true, headers: {'Content-Type': 'text/plain'}}); }catch(e){}
  }
  function load(){
    if(document.hidden) return;
    fetch(ENDPOINT + '/c?e=' + env + '&p=' + ids.join(','), {cache: 'no-store'})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ paint('ok', j); })
      .catch(function(){ paint('err'); });
  }
  report(); load();
  setInterval(load, REFRESH);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) load(); });
})();
