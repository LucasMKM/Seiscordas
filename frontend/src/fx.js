const reduzido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Som: cordas sintetizadas (Karplus-Strong), sem arquivos de áudio ---------- */
let ctx = null;
const cache = new Map();

export const somLigado = () => {
  try {
    return localStorage.getItem('som') !== 'off';
  } catch {
    return true;
  }
};
export const definirSom = (ligado) => {
  try {
    localStorage.setItem('som', ligado ? 'on' : 'off');
  } catch {
    /* sem armazenamento */
  }
};

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function bufferCorda(c, freq) {
  if (cache.has(freq)) return cache.get(freq);
  const total = Math.floor(c.sampleRate * 1.8);
  const N = Math.max(2, Math.round(c.sampleRate / freq));
  const out = new Float32Array(total);
  for (let i = 0; i < N; i++) out[i] = Math.random() * 2 - 1;
  for (let i = N; i < total; i++) {
    const anterior = i - N - 1 >= 0 ? out[i - N - 1] : out[i - N];
    out[i] = 0.4975 * (out[i - N] + anterior);
  }
  const buffer = c.createBuffer(1, total, c.sampleRate);
  buffer.copyToChannel(out, 0);
  cache.set(freq, buffer);
  return buffer;
}

export function tocarCorda(freq, { forca = 1, atraso = 0 } = {}) {
  if (!somLigado()) return;
  const c = audio();
  if (!c || c.state !== 'running') return;
  const fonte = c.createBufferSource();
  fonte.buffer = bufferCorda(c, freq);
  const filtro = c.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 2800;
  const volume = c.createGain();
  volume.gain.value = 0.2 * forca;
  fonte.connect(filtro).connect(volume).connect(c.destination);
  fonte.start(c.currentTime + atraso);
}

/** Acorde de Sol maior dedilhado: toca quando uma venda é registrada. */
export function acorde() {
  [98, 123.47, 196, 246.94, 293.66, 392].forEach((f, i) => tocarCorda(f, { atraso: i * 0.055 }));
}

/* ---------- Confete de palhetas ---------- */
const CORES = ['#f6c76a', '#e0a43a', '#c4622d', '#f3e9d9', '#5fbf8f'];

export function confete(x, y, { quantidade = 70 } = {}) {
  if (reduzido()) return;
  const dpr = window.devicePixelRatio || 1;
  const cv = document.createElement('canvas');
  cv.className = 'confete';
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  document.body.appendChild(cv);
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const particulas = Array.from({ length: quantidade }, () => {
    const ang = -Math.PI * (0.1 + Math.random() * 0.8);
    const vel = 6 + Math.random() * 9;
    return {
      x,
      y,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.35,
      s: 5 + Math.random() * 6,
      cor: CORES[(Math.random() * CORES.length) | 0],
      pua: Math.random() < 0.6,
      vida: 1,
    };
  });
  function quadro() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    let vivas = 0;
    for (const p of particulas) {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.vida -= 0.008;
      if (p.vida <= 0 || p.y > innerHeight + 30) continue;
      vivas++;
      g.save();
      g.globalAlpha = Math.min(1, p.vida * 2);
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.cor;
      g.beginPath();
      if (p.pua) {
        const s = p.s;
        g.moveTo(-s * 0.8, -s * 0.7);
        g.quadraticCurveTo(0, -s * 1.1, s * 0.8, -s * 0.7);
        g.quadraticCurveTo(s * 0.7, s * 0.5, 0, s * 1.1);
        g.quadraticCurveTo(-s * 0.7, s * 0.5, -s * 0.8, -s * 0.7);
      } else {
        g.rect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      }
      g.fill();
      g.restore();
    }
    if (vivas) requestAnimationFrame(quadro);
    else cv.remove();
  }
  requestAnimationFrame(quadro);
}

/* ---------- Inclinação 3D dos cartões ---------- */
export const inclinar = {
  onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
    el.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
    el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
    el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
  },
  onPointerLeave(e) {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  },
};

/* ---------- Efeitos globais: holofote que segue o mouse, ondas nos botões, som liberado no 1º toque ---------- */
export function iniciarEfeitosGlobais() {
  document.addEventListener('pointerdown', audio, { capture: true, once: true });

  let esperando = false;
  document.addEventListener('pointermove', (e) => {
    if (esperando) return;
    esperando = true;
    requestAnimationFrame(() => {
      document.documentElement.style.setProperty('--mx', e.clientX + 'px');
      document.documentElement.style.setProperty('--my', e.clientY + 'px');
      esperando = false;
    });
  });

  document.addEventListener('pointerdown', (e) => {
    const botao = e.target.closest?.('.btn');
    if (!botao || botao.disabled || reduzido()) return;
    const r = botao.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 2;
    const onda = document.createElement('span');
    onda.className = 'onda';
    onda.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    botao.appendChild(onda);
    setTimeout(() => onda.remove(), 650);
  });
}
