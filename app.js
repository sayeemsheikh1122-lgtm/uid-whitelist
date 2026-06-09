// ─── API CONFIG ───────────────────────────────────────────
const API_URL = "http://cloud.obsidianhosting.xyz:2091/api/free/add_uid";

// ─── STATE ────────────────────────────────────────────────
let total = 0, success = 0;
const history = [];

// ─── ADD UID ──────────────────────────────────────────────
async function addUID() {
  const inp = document.getElementById('uidInput');
  const uid = inp.value.trim();
  if (!uid) { showResult(false, 'Please enter a UID first.'); return; }

  const btn = document.getElementById('addBtn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div><span>Sending...</span>';
  hideResult();

  total++;
  document.getElementById('totalCount').textContent = total;

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid })
    });
    const text = await res.text();
    if (res.ok) {
      success++;
      document.getElementById('successCount').textContent = success;
      showResult(true, 'UID added successfully! ' + (text ? 'Server: ' + text : ''));
      addHistory(uid, true, timeStr);
      inp.value = '';
    } else {
      showResult(false, 'Failed (' + res.status + '): ' + (text || 'Unknown error'));
      addHistory(uid, false, timeStr);
    }
  } catch (e) {
    showResult(false, 'Connection error: ' + e.message);
    addHistory(uid, false, timeStr);
  }

  btn.disabled = false;
  btn.innerHTML = '<i class="ti ti-send" style="font-size:17px;"></i><span id="btnText">Add UID</span>';
}

function showResult(ok, msg) {
  const box = document.getElementById('resultBox');
  const icon = document.getElementById('resultIcon');
  const msgEl = document.getElementById('resultMsg');
  box.className = 'result ' + (ok ? 'success' : 'error');
  icon.className = 'ti ' + (ok ? 'ti-circle-check' : 'ti-alert-circle');
  msgEl.textContent = msg;
}

function hideResult() {
  const box = document.getElementById('resultBox');
  box.style.display = 'none';
  box.className = 'result';
}

function addHistory(uid, ok, time) {
  history.unshift({ uid, ok, time });
  const sec = document.getElementById('historySection');
  const list = document.getElementById('historyList');
  sec.style.display = 'block';
  list.innerHTML = history.slice(0, 6).map(h => `
    <div class="history-item">
      <span class="h-uid"><i class="ti ti-hash" style="font-size:12px;opacity:.5;margin-right:3px;"></i>${h.uid}</span>
      <span class="h-badge ${h.ok ? 'ok' : 'fail'}">${h.ok ? 'Success' : 'Failed'}</span>
      <span class="h-time">${h.time}</span>
    </div>
  `).join('');
}

// Enter key support
document.getElementById('uidInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') addUID();
});

// ─── ANIMATED DOTS BACKGROUND ─────────────────────────────
const canvas = document.getElementById('dots');
const ctx = canvas.getContext('2d');
let W, H, particles = [];

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

function mkParticle() {
  return {
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - .5) * 0.45, vy: (Math.random() - .5) * 0.45,
    r: Math.random() * 1.8 + 0.5,
    a: Math.random() * 0.5 + 0.15
  };
}

function initParticles() {
  resize();
  particles = Array.from({ length: 110 }, mkParticle);
}

function drawFrame() {
  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
    if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(168,85,247,${p.a})`;
    ctx.fill();
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];
      const dx = p.x - q.x, dy = p.y - q.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 110) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(168,85,247,${0.07 * (1 - dist / 110)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawFrame);
}

initParticles();
drawFrame();
window.addEventListener('resize', initParticles);
