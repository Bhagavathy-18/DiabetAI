/* ── DiabetAI Frontend App ── */

const API = 'http://localhost:5000/api';

const FEATURES = ['Pregnancies','Glucose','BloodPressure','SkinThickness',
                  'Insulin','BMI','DiabetesPedigreeFunction','Age'];

const SAMPLES = {
  high: { Pregnancies:6, Glucose:148, BloodPressure:72, SkinThickness:35,
          Insulin:0, BMI:33.6, DiabetesPedigreeFunction:0.627, Age:50 },
  low:  { Pregnancies:1, Glucose:85,  BloodPressure:66, SkinThickness:29,
          Insulin:0, BMI:26.6, DiabetesPedigreeFunction:0.351, Age:25 },
};

// ── Init ────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  animateHeroStats();
  loadDashboard();
  initNavHighlight();
});

// ── Nav highlight on scroll ─────────────────────────────────────────────────
function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 80) cur = s.id; });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + cur);
    });
  });
}

// ── Hero counter animation ──────────────────────────────────────────────────
function animateHeroStats() {
  document.querySelectorAll('.hstat-num').forEach(el => {
    const target = parseFloat(el.dataset.val);
    const isFloat = target % 1 !== 0;
    let start = 0, duration = 1800;
    let startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const val = start + (target - start) * ease;
      el.textContent = isFloat ? val.toFixed(1) + '%' : Math.floor(val);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

// ── Slider ↔ Input sync ─────────────────────────────────────────────────────
function syncInput(id) {
  const sl  = document.getElementById('sl_' + id);
  const inp = document.getElementById(id);
  if (sl && inp) inp.value = sl.value;
}
function updateSlider(id) {
  const inp = document.getElementById(id);
  const sl  = document.getElementById('sl_' + id);
  if (inp && sl) sl.value = inp.value;
}
function checkRange(inp, lo, hi) {
  inp.classList.toggle('out-of-range', inp.value !== '' && (parseFloat(inp.value) < lo || parseFloat(inp.value) > hi));
}

// ── Quick Fill ──────────────────────────────────────────────────────────────
function fillSample(type) {
  const s = SAMPLES[type];
  FEATURES.forEach(f => {
    const inp = document.getElementById(f);
    const sl  = document.getElementById('sl_' + f);
    if (inp) { inp.value = s[f]; inp.classList.remove('out-of-range'); }
    if (sl)  sl.value = s[f];
  });
}
function clearForm() {
  FEATURES.forEach(f => {
    const inp = document.getElementById(f);
    const sl  = document.getElementById('sl_' + f);
    if (inp) { inp.value = ''; inp.classList.remove('out-of-range'); }
  });
  document.getElementById('resultsArea').style.display = 'none';
}

// ── Validate ────────────────────────────────────────────────────────────────
function getFormData() {
  const data = {};
  for (const f of FEATURES) {
    const v = document.getElementById(f)?.value;
    if (v === '' || v === null || v === undefined) return null;
    data[f] = parseFloat(v);
  }
  return data;
}

// ── Run Prediction ──────────────────────────────────────────────────────────
async function runPrediction() {
  const data = getFormData();
  if (!data) {
    showToast('Please fill in all fields before predicting.', 'warn');
    return;
  }

  const btn = document.getElementById('predictBtn');
  btn.classList.add('loading');
  btn.disabled = true;

  try {
    const res  = await fetch(`${API}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Prediction failed');
    renderResults(json);
    document.getElementById('resultsArea').style.display = 'block';
    document.getElementById('resultsArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
    console.error(err);
  } finally {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

// ── Render Results ──────────────────────────────────────────────────────────
function renderResults(json) {
  const { predictions, ensemble, flags } = json;
  const isHigh = ensemble.label === 1;

  // Verdict card
  const vc = document.getElementById('verdictCard');
  vc.className = 'verdict-card ' + (isHigh ? 'high' : 'low');

  const vi = document.getElementById('verdictIcon');
  vi.className = 'verdict-icon ' + (isHigh ? 'high' : 'low');
  vi.textContent = isHigh ? '⚠️' : '✅';

  const vt = document.getElementById('verdictText');
  vt.className = 'verdict-text ' + (isHigh ? 'high' : 'low');
  vt.textContent = ensemble.verdict;

  document.getElementById('verdictVotes').textContent =
    `${ensemble.votes}/4 models predict Diabetic`;

  // Gauge
  const pct     = ensemble.avg_risk;
  const offset  = 157 - (157 * pct / 100);
  const gf      = document.getElementById('gaugeFill');
  gf.style.stroke = isHigh ? '#f87171' : '#34d399';
  setTimeout(() => { gf.style.strokeDashoffset = offset; }, 100);
  document.getElementById('gaugePct').textContent = pct + '%';

  const rb = document.getElementById('riskBadge');
  rb.textContent = ensemble.risk_level + ' Risk';
  rb.className   = 'risk-badge ' + ensemble.risk_level;

  // Model cards
  const mg = document.getElementById('modelGrid');
  mg.innerHTML = '';
  predictions.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'model-card';
    card.style.setProperty('--mc', p.color);
    card.style.animationDelay = (i * 0.08) + 's';
    card.innerHTML = `
      <div class="mc-name">${p.model}</div>
      <div class="mc-auc">AUC: ${p.auc.toFixed(4)}</div>
      <div class="mc-bar-bg">
        <div class="mc-bar" style="background:${p.color};width:0%" data-w="${p.risk}%"></div>
      </div>
      <div class="mc-pct" style="color:${p.color}">${p.risk}%</div>
      <div class="mc-label">Diabetes Risk</div>
      <div class="mc-verdict ${p.label===1 ? 'diabetic' : 'no-diabetes'}">
        ${p.label===1 ? '⚠ Diabetic' : '✓ No Diabetes'}
      </div>
    `;
    mg.appendChild(card);
  });
  // Animate bars
  setTimeout(() => {
    mg.querySelectorAll('.mc-bar').forEach(b => b.style.width = b.dataset.w);
  }, 200);

  // Flags
  const fs = document.getElementById('flagsSection');
  const fg = document.getElementById('flagsGrid');
  if (flags && flags.length > 0) {
    fs.style.display = 'block';
    fg.innerHTML = '';
    flags.forEach((f, i) => {
      const fc = document.createElement('div');
      fc.className = 'flag-card ' + f.status;
      fc.style.animationDelay = (i * 0.07) + 's';
      const arrow = f.status === 'high' ? '↑' : '↓';
      fc.innerHTML = `
        <div class="flag-feat">${f.feature}</div>
        <div class="flag-val ${f.status}">${arrow} ${f.value} ${f.unit}</div>
        <div class="flag-normal">Normal: ${f.normal} ${f.unit}</div>
      `;
      fg.appendChild(fc);
    });
  } else {
    fs.style.display = 'none';
  }
}

// ── Dashboard ────────────────────────────────────────────────────────────────
async function loadDashboard() {
  try {
    const res  = await fetch(`${API}/stats`);
    const json = await res.json();
    renderDashboard(json);
  } catch {
    document.getElementById('dashGrid').innerHTML =
      '<div class="dash-loading">Could not load stats — make sure the backend is running.</div>';
  }
}

function renderDashboard(data) {
  const stats = [
    { num: data.total_patients, label: 'Total Patients' },
    { num: data.diabetic,       label: 'Diabetic' },
    { num: data.non_diabetic,   label: 'Non-Diabetic' },
    { num: data.avg_glucose,    label: 'Avg Glucose (mg/dL)' },
    { num: data.avg_bmi,        label: 'Avg BMI' },
    { num: data.avg_age,        label: 'Avg Age (yrs)' },
  ];

  const dg = document.getElementById('dashGrid');
  dg.innerHTML = '';
  stats.forEach((s, i) => {
    const card = document.createElement('div');
    card.className = 'dash-stat';
    card.style.animationDelay = (i * 0.07) + 's';
    card.innerHTML = `<div class="ds-num">${s.num}</div><div class="ds-label">${s.label}</div>`;
    dg.appendChild(card);
  });

  const mp = document.getElementById('modelPerf');
  mp.innerHTML = '';
  (data.models || []).forEach((m, i) => {
    const card = document.createElement('div');
    card.className = 'mp-card';
    card.style.animationDelay = (i * 0.08) + 's';
    const pct = (m.auc * 100).toFixed(1);
    card.innerHTML = `
      <div class="mp-name" style="color:${m.color}">${m.name}</div>
      <div class="mp-auc-bar-bg">
        <div class="mp-auc-bar" style="background:${m.color};width:0%" data-w="${pct}%"></div>
      </div>
      <div class="mp-auc-val">ROC-AUC: ${m.auc.toFixed(4)}</div>
    `;
    mp.appendChild(card);
  });
  setTimeout(() => {
    mp.querySelectorAll('.mp-auc-bar').forEach(b => b.style.width = b.dataset.w);
  }, 300);
}

// ── Toast ────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const t = document.createElement('div');
  t.style.cssText = `
    position:fixed;bottom:2rem;right:2rem;z-index:9999;
    background:${type==='error'?'#7f1d1d':type==='warn'?'#78350f':'#1e3a5f'};
    color:${type==='error'?'#fca5a5':type==='warn'?'#fde68a':'#93c5fd'};
    border:1px solid ${type==='error'?'rgba(248,113,113,.3)':type==='warn'?'rgba(251,191,36,.3)':'rgba(56,189,248,.3)'};
    padding:.85rem 1.5rem;border-radius:10px;font-size:.85rem;
    font-family:'DM Sans',sans-serif;max-width:340px;
    box-shadow:0 8px 30px rgba(0,0,0,.5);
    animation:fadeUp .3s ease;
  `;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
