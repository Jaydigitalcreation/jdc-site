{

/* Signature: blown away. The numbers are sand; where you pass, the grains flee from your cursor
   or finger in every direction, then slowly gather again. */
const {RM,$,mouse,touchy} = JDC;
const host = $('#num'), cv = $('#sand404'), c = cv.getContext('2d'), dp = Math.min(devicePixelRatio,2);
/* the winter room behind it, lit by the time of day in Amsterdam, like every other hero */
{ const hr = +new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'numeric',hourCycle:'h23'}).format(new Date());
  const tod = hr<6 ? 'night' : hr<12 ? 'morning' : hr<18 ? 'afternoon' : 'evening', bg = document.querySelector('.lost .bg'), im = new Image();
  im.onload = () => { bg.style.backgroundImage = `url(${im.src})`; bg.classList.add('lit'); }; im.src = JDCIMG(`winter-${tod}.jpg`); }
let W = 0, H = 0, G = [], vis = true;
new IntersectionObserver(es => vis = es[0].isIntersecting).observe(host);
function build(){
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W*dp; cv.height = H*dp;
  // draw 404 off-screen in the frame's inner box (the canvas reaches 10% past it on every side)
  const o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d');
  const bw = W/1.2, bh = H/1.2, ox = W*(.1/1.2), oy = H*(.1/1.2);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.font = `300 ${bh*1.08}px Manrope, Helvetica, Arial, sans-serif`;
  try{ x.letterSpacing = (-bh*.02)+"px"; }catch(e){}
  x.fillText("404", ox + bw*.5, oy + bh*.9);
  const d = x.getImageData(0,0,W,H).data, gap = W < 600 ? 2 : 4, P = [];
  for(let y=0;y<H;y+=gap) for(let xx=0;xx<W;xx+=gap) if(d[(y*W+xx)*4+3] > 120){
    const hx = xx + (Math.random()-.5)*gap, hy = y + (Math.random()-.5)*gap;
    P.push({hx, hy, x:hx, y:hy, vx:0, vy:0, s:W < 600 ? Math.random()*.9+.6 : Math.random()*1.5+.8, c:Math.random()<.22?'196,154,120':'242,234,222', a:.7+Math.random()*.3, ph:Math.random()*6.28});
  }
  G = P;
}
const run = () => { build(); };
(document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
addEventListener('resize', () => { clearTimeout(run.t); run.t = setTimeout(run, 200); });
let fx = -999, fy = -999;
host.addEventListener('touchstart', e => { const t = e.touches[0]; fx = t.clientX; fy = t.clientY; }, {passive:true});
host.addEventListener('touchmove', e => { const t = e.touches[0]; fx = t.clientX; fy = t.clientY; }, {passive:true});
host.addEventListener('touchend', () => { fx = fy = -999; });
let last = performance.now();
(function loop(now){
  const dt = Math.min(2, (now-last)/16.7); last = now;
  if(vis && G.length){
    c.setTransform(dp,0,0,dp,0,0); c.clearRect(0,0,W,H);
    const r = cv.getBoundingClientRect();
    const px = (touchy ? fx : mouse.x) - r.left, py = (touchy ? fy : mouse.y) - r.top;
    const t = now/1000, R = W < 600 ? 70 : 110;
    for(const g of G){
      if(!RM){
        const dx = g.x - px, dy = g.y - py, d = Math.hypot(dx,dy);
        // away from the cursor or finger, in every direction, with a little scatter
        if(d < R){ const f = (1-d/R)*(1-d/R), k = (3.2 + Math.random()*2)*f*dt, ux = dx/(d||1), uy = dy/(d||1), j = (Math.random()-.5)*.9;
          g.vx += (ux - uy*j)*k; g.vy += (uy + ux*j)*k; }
        // then they slowly gather again
        g.vx += (g.hx - g.x)*.0055*dt; g.vy += (g.hy - g.y)*.0055*dt;
        g.vx *= Math.pow(.94, dt); g.vy *= Math.pow(.94, dt);
        g.x += g.vx*dt; g.y += g.vy*dt + Math.sin(t*1.3 + g.ph)*.04;
      }
      const away = Math.min(1, Math.hypot(g.x-g.hx, g.y-g.hy)/160);
      c.fillStyle = `rgba(${g.c},${(g.a*(1-away*.5)).toFixed(3)})`;
      c.fillRect(g.x, g.y, g.s, g.s);
    }
  }
  requestAnimationFrame(loop);
})(last);

}
