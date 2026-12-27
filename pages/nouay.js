/* The Nouay product page. Every lookup is null-checked, so a missing element can never stop the rest. */
/* Tracking map (documentation only, nothing is sent from this file and no pixel is installed):
   ViewContent      once on page load (fire from the pixel base code, never from a click)
   InitiateCheckout click on [data-checkout="nouay"] (data-track="initiate_checkout")
   Purchase         only on the order confirmation page, once per order id */
(function(){
  'use strict';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Checkout. Leave empty until the payment link exists. While empty, the checkout buttons
     explain that checkout is not open and never leave the page. */
  var CHECKOUT_URL = '';

  if (window.JDC && typeof window.JDC.details === 'function') {
    $$('#ceFaq details').forEach(function(d){ window.JDC.details(d); });
  }

  $$('[data-checkout="nouay"]').forEach(function(a){
    a.addEventListener('click', function(e){
      if (CHECKOUT_URL) { return; }
      e.preventDefault();
      var note = a.parentNode && a.parentNode.querySelector('[data-checkout-note]');
      if (note) { note.hidden = false; }
    });
    if (CHECKOUT_URL) { a.setAttribute('href', CHECKOUT_URL); }
  });

  /* Sticky mobile bar: shown after the hero, hidden again at the price, the final call and the footer */
  var bar = $('.ce-sticky');
  var hero = $('.ce-hero');
  if (bar && hero && 'IntersectionObserver' in window) {
    var heroOut = false, ctaIn = false;
    var apply = function(){ bar.classList.toggle('on', heroOut && !ctaIn); };
    new IntersectionObserver(function(es){ heroOut = !es[0].isIntersecting; apply(); }).observe(hero);
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ e.target.__in = e.isIntersecting; });
      ctaIn = $$('#purchase, .ce-final, #footer').some(function(t){ return t.__in; });
      apply();
    });
    $$('#purchase, .ce-final, #footer').forEach(function(t){ io.observe(t); });
  }
})();
