{

/* Signature: a day of 24 hours. Scrolling moves the sun across the arc from 09:00 to 18:00
   and the clock counts along; the background of the page follows the day. */
const {RM,$,$$,lerp} = JDC;
const days = $$('.day'), sun = $('#sun'), lit = $('#lit'), clk = $('#clock'), part = $('#part'), lbls = $$('.dial .lbl');
const mini = $('#mini'), miniSun = $('#miniSun'), miniT = $('#miniT'), miniP = $('#miniP'), hero = $('.dial-hero'), foot = $('#letter') || $('#footer');
const hex = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const cols = days.map(d => hex(d.dataset.bg));
let pk = 0, last = '', ink = '';
const fmt = m => String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
const partOf = m => m < 12*60 ? 'Morning' : m < 17*60 ? 'Afternoon' : 'Evening';
(function loop(){
  const probe = scrollY + innerHeight*.55;
  const cs = days.map(d => d.offsetTop + d.offsetHeight/2);
  // background: blend between the sections around the middle of the screen
  let c = cols[0];
  if(probe >= cs[cs.length-1]) c = cols[cols.length-1];
  else for(let i=0;i<cs.length-1;i++) if(probe >= cs[i] && probe < cs[i+1]){ const t = (probe-cs[i])/(cs[i+1]-cs[i]), e = t*t*(3-2*t); c = cols[i].map((v,j) => Math.round(v+(cols[i+1][j]-v)*e)); break; }
  const bg = `rgb(${c.join(',')})`;
  if(bg !== last){ document.body.style.background = bg; last = bg; }
  const lum = (.2126*c[0]+.7152*c[1]+.0722*c[2])/255, nk = lum > .5 ? '#121B2B' : '#F2EEE7';
  if(nk !== ink){ document.body.style.setProperty('--ink', nk); ink = nk; }
  // the sun: from 09:00 at the top of the page to 18:00 when the evening is in view
  const seg = (a,b,v) => Math.max(0, Math.min(1, (v-a)/Math.max(1,b-a)));
  // (from the very first scroll the sun moves: 09:00 at the top, 10:30 in the morning step, 13:30 in the afternoon, 18:00 in the evening)
  const top0 = innerHeight*.55;
  const k = probe < cs[0] ? seg(top0, cs[0], probe)/6 : probe < cs[1] ? 1/6 + seg(cs[0], cs[1], probe)/3 : .5 + seg(cs[1], cs[2], probe)/2;
  pk = RM ? k : lerp(pk, k, .06);
  const a = Math.PI*pk, x = 490-470*Math.cos(a), y = 490-470*Math.sin(a);
  sun.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  lit.setAttribute('d', pk > .001 ? `M20 490A470 470 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}` : 'M20 490');
  const mins = 9*60 + pk*9*60, t = fmt(mins), pp = partOf(mins);
  if(clk.textContent !== t){ clk.textContent = t; miniT.textContent = t; }
  if(miniP.textContent !== pp){ part.textContent = 'Amsterdam | '+pp; miniP.textContent = pp; }
  lbls.forEach(l => l.classList.toggle('dim', pk+.02 < +l.dataset.at));
  miniSun.setAttribute('cx', (20-18*Math.cos(a)).toFixed(2)); miniSun.setAttribute('cy', (21-18*Math.sin(a)).toFixed(2));
  const hb = hero.getBoundingClientRect().bottom, ft = foot.getBoundingClientRect().top;
  mini.classList.toggle('on', hb < innerHeight*.35 && ft > innerHeight);
  requestAnimationFrame(loop);
})();

}
