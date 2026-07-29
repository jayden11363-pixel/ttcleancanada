/* =============================================
   TT'S CLEANING — APP.JS
   ============================================= */

// ═══ TAB NAVIGATION WITH HISTORY & BACK BUTTON ════════════
const tabBtns       = document.querySelectorAll('.tab-btn');
const panels        = document.querySelectorAll('.tab-panel');
const mobileBtn     = document.getElementById('mobileMenuBtn');
const drawer        = document.getElementById('mobileDrawer');
const header        = document.getElementById('site-header');
const globalBackBar = document.getElementById('globalBackBar');
const backBtn       = document.getElementById('backBtn');

let navHistory = ['home'];

function switchTab(tabId, isBackAction = false) {
  const currentTab = document.querySelector('.tab-panel.active')?.id.replace('panel-', '') || 'home';
  
  if (!isBackAction && currentTab !== tabId) {
    navHistory.push(currentTab);
  }

  // Deactivate all
  tabBtns.forEach(b => b.classList.remove('active'));
  panels.forEach(p => p.classList.remove('active'));

  // Activate chosen
  document.querySelectorAll(`[data-tab="${tabId}"]`).forEach(b => b.classList.add('active'));
  const panel = document.getElementById(`panel-${tabId}`);
  if (panel) {
    panel.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Show/Hide back button bar
  if (navHistory.length > 1 && tabId !== 'home') {
    globalBackBar.hidden = false;
  } else {
    globalBackBar.hidden = true;
  }

  drawer.classList.remove('open');
}

backBtn.addEventListener('click', () => {
  if (navHistory.length > 1) {
    const prevTab = navHistory.pop();
    switchTab(prevTab, true);
  } else {
    switchTab('home', true);
  }
});

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// All elements with data-tab
document.querySelectorAll('[data-tab]').forEach(el => {
  if (el.tagName === 'BUTTON' && !el.classList.contains('tab-btn')) {
    el.addEventListener('click', () => switchTab(el.dataset.tab));
  } else if (el.classList.contains('hq-card') || el.classList.contains('explore-card')) {
    el.addEventListener('click', () => switchTab(el.dataset.tab));
  }
});

// Close mobile drawer when tapping outside of it
document.addEventListener('click', e => {
  if (drawer.classList.contains('open') &&
      !drawer.contains(e.target) &&
      !mobileBtn.contains(e.target)) {
    drawer.classList.remove('open');
    const bars = mobileBtn.querySelectorAll('span');
    bars[0].style.transform = '';
    bars[1].style.opacity = '1';
    bars[2].style.transform = '';
  }
});

// ═══ MOBILE MENU ══════════════════════════════
mobileBtn.addEventListener('click', () => {
  drawer.classList.toggle('open');
  // Animate burger bars
  const bars = mobileBtn.querySelectorAll('span');
  if (drawer.classList.contains('open')) {
    bars[0].style.transform = 'rotate(45deg) translate(5px,5px)';
    bars[1].style.opacity = '0';
    bars[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
  } else {
    bars[0].style.transform = '';
    bars[1].style.opacity = '1';
    bars[2].style.transform = '';
  }
});

// ═══ HEADER SCROLL ELEVATION ══════════════════
window.addEventListener('scroll', () => {
  header.classList.toggle('elevated', window.scrollY > 20);
});

// ═══ SCROLL ANIMATIONS ════════════════════════
const animStyle = document.createElement('style');
animStyle.textContent = `.anim { opacity:0; transform:translateY(24px); transition:opacity 0.5s ease, transform 0.5s ease; } .anim.in { opacity:1; transform:translateY(0); }`;
document.head.appendChild(animStyle);

const aObs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) { setTimeout(() => e.target.classList.add('in'), 0); aObs.unobserve(e.target); }
  });
}, { threshold: 0.08 });

function observeAnimatables() {
  document.querySelectorAll('.svc-card, .who-chip, .addon-card, .hourly-card, .why-item, .trust-item, .stat-item').forEach((el, i) => {
    if (!el.classList.contains('anim')) {
      el.classList.add('anim');
      el.style.transitionDelay = `${i * 0.04}s`;
      aObs.observe(el);
    }
  });
}
observeAnimatables();

// Re-observe when tabs switch
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => setTimeout(observeAnimatables, 50));
});

// ═══ QR CODE ══════════════════════════════════
const QR_URL = window.location.protocol === 'file:'
  ? 'mailto:ttcleancanada@outlook.com'
  : window.location.origin + window.location.pathname;

const qrEl = document.getElementById('qrcode');
new QRCode(qrEl, {
  text: QR_URL,
  width: 150, height: 150,
  colorDark: '#e8508a',
  colorLight: '#ffffff',
  correctLevel: QRCode.CorrectLevel.H
});

document.getElementById('downloadQR').addEventListener('click', () => {
  setTimeout(() => {
    const canvas = qrEl.querySelector('canvas');
    if (!canvas) { alert('QR is still loading, try again!'); return; }
    const pad = 22, labelH = 36;
    const out  = document.createElement('canvas');
    out.width  = canvas.width  + pad * 2;
    out.height = canvas.height + pad * 2 + labelH;
    const ctx  = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, pad, pad);
    ctx.fillStyle = '#e8508a';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("TtsClean — Red Deer, AB", out.width / 2, out.height - 10);
    const link = document.createElement('a');
    link.download = 'TtsClean-QR-Code.png';
    link.href = out.toDataURL('image/png');
    link.click();
  }, 200);
});

// ═══ EMAIL FORM + MODAL ════════════════════════
const form         = document.getElementById('contactForm');
const modal        = document.getElementById('emailModal');
const modalClose   = document.getElementById('modalClose');
const emailPreview = document.getElementById('emailPreview');
const TO_EMAIL     = 'ttcleancanada@outlook.com';
const SUBJECT      = "Cleaning Inquiry — TtsClean";

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate()) return;
  const data = getData();
  renderPreview(data);
  wireButtons(buildPlain(data));
  openModal();
});

function validate() {
  let ok = true;
  form.querySelectorAll('[required]').forEach(el => {
    el.style.borderColor = '';
    if (!el.value.trim()) { el.style.borderColor = '#e8508a'; ok = false; }
  });
  if (!ok) alert('Please fill in all required fields (marked with *)');
  return ok;
}

function getData() {
  return {
    fname:         document.getElementById('fname').value.trim(),
    lname:         document.getElementById('lname').value.trim(),
    email:         document.getElementById('email').value.trim(),
    phone:         document.getElementById('phone').value.trim(),
    address:       document.getElementById('address').value.trim(),
    serviceType:   document.getElementById('serviceType').value,
    frequency:     document.getElementById('frequency').value,
    preferredDate: document.getElementById('preferredDate').value,
    message:       document.getElementById('message').value.trim(),
  };
}

function fmtDate(d) {
  if (!d) return 'Flexible / To Be Confirmed';
  return new Date(d + 'T12:00:00').toLocaleDateString('en-CA', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

function safe(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function buildPlain(d) {
  return `Hi TtsClean,

My name is ${d.fname} ${d.lname} and I'd like to inquire about your cleaning services.

── CONTACT DETAILS ─────────────────
Name:     ${d.fname} ${d.lname}
Email:    ${d.email}
Phone:    ${d.phone || 'Not provided'}
Address:  ${d.address || 'Not provided'}

── SERVICE DETAILS ──────────────────
Service:        ${d.serviceType}
Frequency:      ${d.frequency || 'Not specified'}
Preferred Date: ${fmtDate(d.preferredDate)}

── NOTES ────────────────────────────
${d.message || 'No additional details.'}

────────────────────────────────────
Looking forward to hearing from you!

Best,
${d.fname} ${d.lname}${d.phone ? '\nPhone: ' + d.phone : ''}
Email: ${d.email}`.trim();
}

function renderPreview(d) {
  emailPreview.innerHTML = `
    <div style="margin-bottom:12px;font-size:0.85rem">
      <strong style="color:#e8508a">To:</strong> ${safe(TO_EMAIL)}<br>
      <strong style="color:#e8508a">Subject:</strong> ${safe(SUBJECT)}
    </div>
    <hr style="border:none;border-top:1.5px dashed #f9b8d4;margin:10px 0 14px">
    <p style="margin-bottom:10px">Hi TtsClean,</p>
    <p style="margin-bottom:14px">My name is <strong>${safe(d.fname)} ${safe(d.lname)}</strong> and I'd like to inquire about your cleaning services.</p>
    <table style="width:100%;border-collapse:collapse;font-size:0.86rem;margin-bottom:14px">
      <tr><td style="padding:5px 10px;font-weight:800;color:#e8508a;width:130px">Name</td><td>${safe(d.fname)} ${safe(d.lname)}</td></tr>
      <tr style="background:#fff4fa"><td style="padding:5px 10px;font-weight:800;color:#e8508a">Email</td><td>${safe(d.email)}</td></tr>
      ${d.phone ? `<tr><td style="padding:5px 10px;font-weight:800;color:#e8508a">Phone</td><td>${safe(d.phone)}</td></tr>` : ''}
      ${d.address ? `<tr style="background:#fff4fa"><td style="padding:5px 10px;font-weight:800;color:#e8508a">Address</td><td>${safe(d.address)}</td></tr>` : ''}
      <tr><td style="padding:5px 10px;font-weight:800;color:#e8508a">Service</td><td>${safe(d.serviceType)}</td></tr>
      ${d.frequency ? `<tr style="background:#fff4fa"><td style="padding:5px 10px;font-weight:800;color:#e8508a">Frequency</td><td>${safe(d.frequency)}</td></tr>` : ''}
      <tr><td style="padding:5px 10px;font-weight:800;color:#e8508a">Preferred Date</td><td>${safe(fmtDate(d.preferredDate))}</td></tr>
    </table>
    ${d.message ? `<p><strong style="color:#e8508a">Additional Notes:</strong><br>${safe(d.message)}</p>` : ''}
    <p style="margin-top:12px">Looking forward to hearing from you!<br><strong>${safe(d.fname)} ${safe(d.lname)}</strong></p>
  `;
}

function wireButtons(plain) {
  const e   = encodeURIComponent;
  const to  = e(TO_EMAIL), sub = e(SUBJECT), body = e(plain);
  document.getElementById('sendGmail').onclick   = () => window.open(`https://mail.google.com/mail/?view=cm&to=${to}&su=${sub}&body=${body}`, '_blank');
  document.getElementById('sendOutlook').onclick = () => window.open(`https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${sub}&body=${body}`, '_blank');
  document.getElementById('sendYahoo').onclick   = () => window.open(`https://compose.mail.yahoo.com/?to=${to}&subject=${sub}&body=${body}`, '_blank');
  document.getElementById('sendDefault').onclick = () => { window.location.href = `mailto:${TO_EMAIL}?subject=${sub}&body=${body}`; };
  document.getElementById('copyEmail').onclick   = () => {
    const show = () => { const el = document.getElementById('copySuccess'); el.hidden = false; setTimeout(() => { el.hidden = true; }, 3000); };
    if (navigator.clipboard) { navigator.clipboard.writeText(plain).then(show).catch(() => fallback(plain, show)); }
    else { fallback(plain, show); }
  };
}

function fallback(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta); ta.focus(); ta.select(); document.execCommand('copy');
  document.body.removeChild(ta); if (cb) cb();
}

function openModal()  { modal.classList.add('active');    document.body.style.overflow = 'hidden'; }
function closeModal() { modal.classList.remove('active'); document.body.style.overflow = ''; }

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ═══ FAQ ACCORDION INTERACTIVITY ══════════════════════════
document.querySelectorAll('.faq-item').forEach(item => {
  const quest = item.querySelector('.faq-question');
  if (quest) {
    quest.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  }
});

// ═══ INTERACTIVE COST ESTIMATOR ════════════════════════════
const calcService   = document.getElementById('calcService');
const calcBedrooms  = document.getElementById('calcBedrooms');
const calcOven      = document.getElementById('calcOven');
const calcFridge    = document.getElementById('calcFridge');
const calcWindows   = document.getElementById('calcWindows');
const calcTotal     = document.getElementById('calcTotal');
const calcBreakdown = document.getElementById('calcBreakdown');
const calcBookBtn   = document.getElementById('calcBookBtn');

function updateEstimate() {
  if (!calcService || !calcBedrooms || !calcTotal) return;
  
  const serviceType = calcService.value;
  const beds = parseInt(calcBedrooms.value) || 1;
  let total = 0;
  let notes = [];

  if (serviceType === 'regular') {
    const hrs = Math.max(2, beds * 1);
    total = hrs * 40;
    notes.push(`Est. ${hrs} hrs @ $40/hr`);
  } else if (serviceType === 'deep') {
    const hrs = Math.max(3, Math.ceil(beds * 1.5));
    total = hrs * 45;
    notes.push(`Est. ${hrs} hrs @ $45/hr`);
  } else if (serviceType === 'move') {
    if (beds === 1) total = 200;
    else if (beds === 2) total = 280;
    else if (beds === 3) total = 380;
    else total = 480;
    notes.push(`Flat Rate Bundle`);
  }

  if (calcOven && calcOven.checked)      { total += 45; notes.push('Oven (+$45)'); }
  if (calcFridge && calcFridge.checked)  { total += 35; notes.push('Fridge (+$35)'); }
  if (calcWindows && calcWindows.checked){ total += 30; notes.push('Windows (+$30)'); }

  calcTotal.textContent = `$${total}`;
  if (calcBreakdown) {
    calcBreakdown.textContent = notes.join(' • ');
  }
}

if (calcService) {
  [calcService, calcBedrooms, calcOven, calcFridge, calcWindows].forEach(el => {
    if (el) el.addEventListener('change', updateEstimate);
  });
  updateEstimate();
}

if (calcBookBtn) {
  calcBookBtn.addEventListener('click', () => {
    switchTab('book');
    setTimeout(() => {
      const select = document.getElementById('serviceType');
      if (select && calcService) {
        const map = {
          'move': 'Move-In Cleaning',
          'deep': 'One-Time Deep Cleaning',
          'regular': 'Regular Residential Cleaning'
        };
        const target = map[calcService.value];
        if (target) select.value = target;
      }
    }, 100);
  });
}

// ═══ MOBILE FLIP CARDS — TAP TO FLIP SUPPORT ══════════════
const isTouchDevice = () => window.matchMedia('(hover: none)').matches;
document.querySelectorAll('.flip-card').forEach(card => {
  card.addEventListener('click', () => {
    if (isTouchDevice()) {
      card.classList.toggle('flipped');
    }
  });
});

console.log("TtsClean — loaded.");
