{

/* Signature: a small clock as reading progress. */
const {RM,$,$$,lerp} = JDC;
const DOCS = {
  terms: [
    ['Who we are', '<p>JDC (JayDigitalCreation) is a design studio in Amsterdam, registered with the Dutch Chamber of Commerce (KvK) under number 99482142.</p><p>You reach us at <a href="mailto:jaydigitalcreation@gmail.com">jaydigitalcreation@gmail.com</a>. These terms apply to every template and edition you buy from us.</p>'],
    ['What you buy', '<p>When you claim a template, you receive the complete Webflow project with every page, animation and component, plus the style guide and the buyer guide.</p><p>The project is transferred to your own Webflow account. From that moment, you can edit and publish it as your own website.</p>'],
    ['Ownership', '<p>Each template is sold to one owner. Once you claim it, we remove it from the collection and we never sell it again, not in its original form and not with small changes.</p><p>Your certificate of ownership records the piece number, the date and your signature.</p><p class="note"><b>In short:</b> the design is yours alone. We keep the right to show it in our claimed archive, without your content, unless you ask us not to.</p>'],
    ['What you may do', '<p>You may use the template for one brand, change everything about it, and run it for as long as you like.</p><ol><li>Use it for your own business or creator brand.</li><li>Change colours, fonts, images, text and layout.</li><li>Hire someone to help you edit it.</li></ol>'],
    ['Payment and delivery', '<p>You pay once, at checkout, with iDEAL, card or Apple Pay. Our checkout runs on Plug&amp;Pay. Prices are shown without VAT; it is added at payment.</p><p>Usually you can cancel an online purchase within 14 days. A digital piece works differently: once we deliver it, it cannot be returned. So before you pay, you agree that we deliver right away, and you confirm that you give up your right of withdrawal. Without that consent we cannot complete your order.</p><p class="note"><b>No refunds, but never a piece that does not work.</b> If something does not work as promised, we fix it with you.</p>'],
    ['Support', '<p>We stay close while you go live. Write to us with any question and we reply personally, usually within a day.</p><p>Support covers the template as we delivered it. Changes you make yourself are yours to keep, and we are happy to point you in the right direction.</p>'],
    ['Editions', '<p>Editions are digital products made in a fixed number of copies. Your copy carries its own number and is for your own brand.</p><p>When the last copy is claimed, the edition closes for good. We do not reprint it.</p>']
  ],
  guide: [
    ['Before you start', '<p>You need a Webflow account. A free account is enough to receive your project and edit it. You only choose a paid site plan when you are ready to publish.</p><p>Have these ready, and the first day goes smoothly:</p><ul><li>Your logo, as SVG or as a PNG with a transparent background.</li><li>Ten to twenty photos of your work, your space or yourself, at least 2000 pixels wide.</li><li>Your texts: a short introduction, your services or products, your prices and your contact details.</li><li>Your domain name, and the login of the company where you bought it.</li></ul><p class="note"><b>No photos yet?</b> Every image slot already holds a calm placeholder. You can go live and replace them later.</p>'],
    ['Receiving your project', '<p>At checkout you give the email of your Webflow account. We send the project there, usually within a day.</p><p>Webflow lets you know the project is waiting. Accept the transfer on your dashboard and choose your workspace. You then find it under the name of your piece.</p><p class="note"><b>Tip:</b> duplicate the project once before you start. You always keep an untouched copy.</p><h3>Nothing arrived after a day?</h3><p>Check your spam folder and the notifications in your Webflow dashboard. If it is still not there, the email at checkout may differ from your Webflow login. Write to us with your piece number and we send it again.</p>'],
    ['Finding your way', '<p>Open the project and you are in the Webflow Designer. Three panels are all you need:</p><ol><li><b>Pages</b> shows every page of your website. Click one to open it.</li><li><b>Variables</b> holds your colours and fonts.</li><li><b>Assets</b> holds your images.</li></ol><p>Use the eye icon at the top to preview your page as a visitor sees it. Nothing you change is public until you publish.</p>'],
    ['Your colours and fonts', '<p>Open the variables panel. Change the main colour and your whole website follows: buttons, links, lines and backgrounds, on every page.</p><p>Fonts work the same way. Choose a new heading font once, and every heading changes with it. Google Fonts are built in. A font you bought yourself can be uploaded under Site settings, Fonts.</p><p class="note"><b>Keep it calm:</b> two colours and two fonts are enough. The layout is designed around that.</p>'],
    ['Your words and photos', '<p>Click any text on the page to change it. Click any image, then the settings icon, to replace it with your own. The layout adapts to longer or shorter texts.</p><ol><li>Start with the homepage.</li><li>Then your services or treatments.</li><li>End with your about page and contact details.</li></ol><p>Upload photos of about 2000 pixels wide. Webflow makes smaller versions for phones by itself. Give each image a short description in its settings: it helps visitors who use a screen reader, and it helps Google.</p><h3>Lists that grow</h3><p>Some pieces keep their journal, treatments or team in the CMS, a small database inside Webflow. Open the CMS panel, choose the list and add an item. It appears on every page that shows that list, in the right style.</p>'],
    ['Forms and messages', '<p>Your contact form works straight away. Under Site settings, Forms, enter the email address where messages should arrive.</p><p>Every message is also kept in Webflow, under Forms, so nothing gets lost. After publishing, send yourself a test message through every form.</p>'],
    ['Found on Google', '<p>Open the settings of each page and write a title and a short description in your own words. This is what people see in Google.</p><p>Add a sharing image there too: it appears when someone shares your page. Under Site settings you upload your favicon, the small icon in the browser tab.</p>'],
    ['Choosing a site plan', '<p>To publish on your own domain you need a Webflow site plan. If your piece uses the CMS, for a journal or a list of treatments, you need a plan that includes the CMS. The page of your piece and your buyer guide tell you which one.</p><p>You pay the site plan to Webflow, not to us. You can change it later.</p>'],
    ['Connecting your domain', '<p>Under Site settings, Publishing, add your domain. Webflow shows you a few records to copy.</p><p>Log in where you bought your domain, open its DNS settings and paste those records there. Back in Webflow, click to check. It often works within the hour, and it can take up to two days.</p><p class="note"><b>Your email keeps working:</b> only change the records Webflow asks for. Leave the records for your email as they are.</p>'],
    ['Going live', '<ol><li>Preview every page, on desktop and on your phone.</li><li>Send a test message through every form.</li><li>Check your page titles and your favicon.</li><li>Press publish and choose your domain.</li></ol><p>Then share your new website. Most owners are live within a day.</p>'],
    ['When you need us', '<p>We stay close while you go live. Write to us with your piece number and, if you can, a screenshot. We reply personally, usually within a day.</p><p>We help with everything in the template as we delivered it. For larger changes you make yourself, we gladly point you in the right direction.</p>']
  ],
  privacy: [
    ['Who is responsible', '<p>JDC (JayDigitalCreation), Amsterdam, KvK 99482142, is responsible for the personal data on this website. Questions about your data go to <a href="mailto:jaydigitalcreation@gmail.com">jaydigitalcreation@gmail.com</a>.</p>'],
    ['What we collect', '<p>Only what we need, and only what you give us yourself:</p><ul><li><b>When you buy:</b> your name, email address and billing details, the email of your Webflow account, your signature on the certificate and the piece you bought.</li><li><b>On the waitlist:</b> only your email address.</li><li><b>When you write to us:</b> your name, your email address and your message.</li></ul>'],
    ['Why we keep it', '<p>To deliver your project, send your invoice, answer your questions and record your ownership on your certificate. Your waitlist address is used for one thing only: to tell you when a new piece or edition is released.</p><p>We do this because we need it to fulfil your order, because the law asks us to keep invoices, or because you asked us to, as with the waitlist.</p>'],
    ['Who sees it', '<p>Only us, and the services we need to run the boutique:</p><ul><li><b>Plug&amp;Pay</b> runs our checkout and invoices, and works with a payment provider to process your payment.</li><li><b>Webflow</b> hosts this website and receives the forms you send, such as the waitlist and your letter to us.</li></ul><p>They use your data only on our behalf. Webflow is based in the United States; there, your data is protected with the safeguards the European Union requires. We never sell your details.</p>'],
    ['How long we keep it', '<ul><li><b>Invoices and payment details:</b> seven years, because Dutch tax law requires it.</li><li><b>Your ownership record:</b> for as long as the piece exists, so your certificate stays valid. Ask us, and we remove your name from it.</li><li><b>Messages:</b> up to two years after our last contact.</li><li><b>The waitlist:</b> until you leave it. Every email has a link to sign off, and we delete your address at once.</li></ul>'],
    ['Your rights', '<p>You may ask us at any time to see, correct or delete what we keep about you, to receive a copy of it, or to stop using it. Write to <a href="mailto:jaydigitalcreation@gmail.com">jaydigitalcreation@gmail.com</a> and we reply within a month, usually much sooner.</p><p class="note"><b>Not happy with how we handle your data?</b> Tell us first, so we can put it right. You may also file a complaint with the Dutch Data Protection Authority, the Autoriteit Persoonsgegevens, at <a href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener">autoriteitpersoonsgegevens.nl</a>.</p>'],
    ['Cookies', '<p>This website uses only the cookies it needs to work, such as remembering your bag while you check out.</p><p>Last updated: 20 December 2026.</p>']
  ]
};
const doc = $('#doc'), toc = $('#tocLinks'), tabs = $$('.tabs button'), pill = $('.tabs .pill');
let blocks = [], total = 9, pk = 0;
function render(key){
  const d = DOCS[key];
  doc.innerHTML = d.map((b,i) => `<div class="blk" id="${key}-${i+1}"><h2>${i+1}. ${b[0]}</h2>${b[1]}</div>`).join('');
  toc.innerHTML = d.map((b,i) => `<a href="#${key}-${i+1}">${i+1}. ${b[0]}</a>`).join('');
  JDC.noOrphans(doc);
  blocks = $$('#doc .blk');
  const words = doc.textContent.trim().split(/\s+/).length;
  total = Math.max(1, Math.round(words/200 + blocks.length*.5));
  $('#of').textContent = `of ${total} min reading`;
  tabs.forEach(t => { const on = t.dataset.t === key; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
  const b = tabs.find(t => t.dataset.t === key); pill.style.width = b.offsetWidth+'px'; pill.style.transform = `translateX(${b.offsetLeft-6}px)`;
}
function show(key, scroll){
  if(!DOCS[key]) key = 'terms';
  doc.classList.add('swap');
  setTimeout(() => { render(key); doc.classList.remove('swap'); if(scroll) JDC.scrollToEl(doc.closest('section'), -100); }, RM ? 0 : 380);
}
render(DOCS[location.hash.slice(1)] ? location.hash.slice(1) : 'terms');
if(DOCS[location.hash.slice(1)]) setTimeout(() => JDC.scrollToEl(doc.closest('section'), -100), 500);
tabs.forEach(t => t.addEventListener('click', () => { history.replaceState(null, '', '#'+t.dataset.t); show(t.dataset.t, false); }));
addEventListener('hashchange', () => { const k = location.hash.slice(1); if(DOCS[k]) show(k, true); });
addEventListener('resize', () => { const b = tabs.find(t => t.classList.contains('on')); pill.style.width = b.offsetWidth+'px'; pill.style.transform = `translateX(${b.offsetLeft-6}px)`; });
// the clock: progress through the text turns the hand and fills the face
const ckArc = $('#ckArc'), ckHand = $('#ckHand'), leftEl = $('#left');
(function loop(){
  const r = doc.getBoundingClientRect();
  const k = Math.max(0, Math.min(1, (innerHeight*.6 - r.top) / Math.max(1, r.height)));
  pk = RM ? k : lerp(pk, k, .08);
  const a = pk*2*Math.PI, R = 21;
  ckHand.setAttribute('transform', `rotate(${(pk*360).toFixed(2)} 24 24)`);
  ckArc.setAttribute('stroke-dasharray', `${pk.toFixed(4)} 1`);
  const left = Math.max(0, Math.ceil(total*(1-pk)));
  const txt = pk > .985 ? 'Read to the end' : `${left} min left`;
  if(leftEl.textContent !== txt) leftEl.textContent = txt;
  let on = 0; blocks.forEach((b,i) => { if(b.getBoundingClientRect().top < innerHeight*.4) on = i; });
  $$('#tocLinks a').forEach((a,i) => a.classList.toggle('on', i === on));
  requestAnimationFrame(loop);
})();

}
