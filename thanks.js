/* Subscribe to the private list (MailerLite). Resolves true when the address was accepted. */
window.JDCSubscribe = window.JDCSubscribe || function(email, name){
  if(performance.now() < 1200) return Promise.resolve(true); // too fast to be a person: pretend it worked, send nothing
  const b = new URLSearchParams(); b.set('fields[email]', email); if(name) b.set('fields[name]', name); b.set('ml-submit', '1'); b.set('anticsrf', 'true');
  return fetch('https://assets.mailerlite.com/jsonp/1286590/forms/207498188006884872/subscribe', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:b})
    .then(r => r.json()).then(j => !!j.success).catch(() => false);
};
/* JDC: a calm thank-you window after joining the letter or the private list.
   Self-contained (own styles), so the homepage and the inner pages share it.
   Shown after joining the private list. */
(() => {
  const css = `
.ty{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:24px;visibility:hidden;pointer-events:none}
.ty.open{visibility:visible;pointer-events:auto}
.ty-back{position:absolute;inset:0;background:rgba(10,16,28,.58);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;transition:opacity 1s cubic-bezier(.22,.61,.36,1)}
.ty.open .ty-back{opacity:1}
.ty-card{position:relative;width:min(540px,100%);max-height:calc(100vh - 48px);overflow:auto;padding:64px 56px 52px;border-radius:32px;background:var(--linen,#F2EEE7);color:var(--midnight,#121B2B);text-align:center;box-shadow:0 60px 120px -40px rgba(0,0,0,.6);opacity:0;transform:translateY(36px) scale(.97);transition:opacity 1.1s cubic-bezier(.22,.61,.36,1),transform 1.3s cubic-bezier(.65,0,.35,1)}
.ty.open .ty-card{opacity:1;transform:none;transition-delay:.12s}
.ty-x{position:absolute;top:20px;right:20px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(18,27,43,.16);display:grid;place-items:center;color:inherit;background:none;cursor:pointer;transition:border-color .6s,transform .8s cubic-bezier(.65,0,.35,1)}
.ty-x:hover{border-color:rgba(18,27,43,.5);transform:rotate(90deg)}
.ty-x svg{width:14px;height:14px}
.ty-env{display:block;width:112px;height:84px;margin:0 auto 34px;overflow:visible}
.ty-env .ln{fill:none;stroke:var(--midnight,#121B2B);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:420;stroke-dashoffset:420}
.ty.open .ty-env .ln{animation:tyDraw 1.8s .5s cubic-bezier(.65,0,.35,1) forwards}
.ty-env .paper{fill:#fff;stroke:rgba(18,27,43,.35);stroke-width:1;transform:translateY(-34px);opacity:0}
.ty-env .paper line{stroke:var(--tobacco,#8B5E3C);stroke-width:1.2;stroke-linecap:round}
.ty.open .ty-env .paper{animation:tyPaper 1.6s 1.4s cubic-bezier(.65,0,.35,1) forwards}
.ty-env .flap{fill:var(--linen,#F2EEE7);stroke:var(--midnight,#121B2B);stroke-width:1.3;stroke-linejoin:round;transform-origin:56px 22px;transform:scaleY(-1);opacity:0}
.ty.open .ty-env .flap{animation:tyFlap 1.2s 2.7s cubic-bezier(.65,0,.35,1) forwards}
.ty-env .front{fill:var(--linen,#F2EEE7)}
@keyframes tyDraw{to{stroke-dashoffset:0}}
@keyframes tyPaper{0%{opacity:0;transform:translateY(-34px)}25%{opacity:1}100%{opacity:1;transform:translateY(18px)}}
@keyframes tyFlap{0%{opacity:1;transform:scaleY(-1)}100%{opacity:1;transform:scaleY(1)}}
.ty h2{font-family:var(--display,'Fraunces',serif);font-weight:300;font-size:clamp(38px,5vw,54px);line-height:1.02;letter-spacing:-.02em;margin:0}
.ty h2 .cap{text-transform:uppercase;font-weight:400;letter-spacing:.005em;font-size:.84em}
.ty h2 em{font-style:italic}
.ty p{margin:24px auto 0;max-width:400px;font-size:16.5px;line-height:1.65;color:rgba(18,27,43,.78)}
.ty .ty-note{margin-top:18px;font-size:13px;color:rgba(18,27,43,.55)}
.ty .ty-go{margin-top:36px;justify-content:center}
.ty .ty-go:focus{outline:none}
.ty .ty-go:focus-visible{outline:1.5px solid var(--midnight,#121B2B);outline-offset:5px}
.ty-x:focus-visible{outline:1.5px solid var(--midnight,#121B2B);outline-offset:3px}
.ty h2,.ty p,.ty .ty-go{opacity:0;transform:translateY(14px);transition:opacity 1.1s cubic-bezier(.22,.61,.36,1),transform 1.1s cubic-bezier(.22,.61,.36,1)}
.ty.open h2{opacity:1;transform:none;transition-delay:.55s}
.ty.open p{opacity:1;transform:none;transition-delay:.75s}
.ty.open .ty-go{opacity:1;transform:none;transition-delay:.95s}
body.ty-lock{overflow:hidden}
@media (max-width:760px){
  .ty-card{padding:56px 26px 36px;border-radius:28px}
  .ty-env{width:96px;height:72px;margin-bottom:28px}
  .ty p{font-size:16px}
  .ty .ty-go{width:100%;justify-content:center}
}
@media (prefers-reduced-motion:reduce){
  .ty-back,.ty-card,.ty h2,.ty p,.ty .ty-go{transition-duration:.01s!important;transition-delay:0s!important}
  .ty .ty-env .ln{animation:none;stroke-dashoffset:0}
  .ty .ty-env .paper{animation:none;opacity:1;transform:translateY(18px)}
  .ty .ty-env .flap{animation:none;opacity:1;transform:none}
}`;
  const COPY = {
    list: { cap: 'Thank you,', em: 'you’ll see it first.',
      text: 'When the next drop is ready, you are the first to know. We only write when there is something worth showing you.' }
  };
  let el, last = null;
  const build = () => {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.className = 'ty'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="ty-back"></div>
<div class="ty-card" role="dialog" aria-modal="true" aria-labelledby="tyTitle" aria-describedby="tyText">
  <button class="ty-x" type="button" aria-label="Close"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>
  <svg class="ty-env" viewBox="0 0 112 84" aria-hidden="true">
    <g class="paper"><rect x="22" y="8" width="68" height="44" rx="3"/><line x1="32" y1="20" x2="72" y2="20"/><line x1="32" y1="28" x2="80" y2="28"/><line x1="32" y1="36" x2="64" y2="36"/></g>
    <path class="front" d="M4 22 L56 54 L108 22 L108 80 L4 80 Z"/>
    <path class="ln" d="M4 22 H108 V80 H4 Z M4 80 L46 46 M108 80 L66 46 M4 22 L56 54 L108 22"/>
    <path class="flap" d="M4 22 L56 56 L108 22 Z"/>
  </svg>
  <h2 class="d" id="tyTitle"><span class="cap"></span><br><em></em></h2>
  <p id="tyText"></p>
  <p class="ty-note">Please check your inbox and confirm your address.</p>
  <button class="btn btn-primary ty-go" type="button"><span class="fill"></span>Back to the page</button>
</div>`;
    document.body.appendChild(el);
    el.querySelector('.ty-back').addEventListener('click', close);
    el.querySelector('.ty-x').addEventListener('click', close);
    el.querySelector('.ty-go').addEventListener('click', close);
    addEventListener('keydown', e => {
      if (!el.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { const f = [...el.querySelectorAll('button')]; const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  };
  const lenis = () => window.JDCLenis;
  function open(kind) {
    if (!el) build();
    const c = COPY[kind] || COPY.list;
    el.querySelector('h2 .cap').textContent = c.cap; el.querySelector('h2 em').textContent = c.em; el.querySelector('#tyText').textContent = c.text;
    last = document.activeElement;
    el.classList.remove('open'); void el.offsetWidth; // replay the drawing each time
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); document.body.classList.add('ty-lock');
    try { lenis() && lenis().stop(); } catch (e) {}
    setTimeout(() => el.querySelector('.ty-go').focus({ preventScroll: true }), 900);
  }
  function close() {
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.body.classList.remove('ty-lock');
    try { lenis() && lenis().start(); } catch (e) {}
    if (last && last.focus) last.focus({ preventScroll: true });
  }
  window.JDCThanks = open;
})();
