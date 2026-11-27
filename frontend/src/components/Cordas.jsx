import { useEffect, useRef } from 'react';
import { tocarCorda } from '../fx';

const NOTAS = [82.41, 110, 146.83, 196, 246.94, 329.63];
const LARGURA = 600;
const ALTURA = 280;
const YS = [40, 80, 120, 160, 200, 240];
const ESPESSURA = [3.4, 2.8, 2.2, 1.6, 1.2, 0.9];

/** Seis cordas de verdade: passe o mouse (ou toque) e elas vibram e soam. */
export default function Cordas() {
  const caminhos = useRef([]);
  const ativa = useRef([]);
  const ultima = useRef(-1);

  function vibrar(i, forca = 1) {
    const inicio = performance.now();
    ativa.current[i] = inicio;
    const y = YS[i];
    const passo = (agora) => {
      if (ativa.current[i] !== inicio) return;
      const t = (agora - inicio) / 1000;
      const amp = 15 * forca * Math.exp(-t * 3) * Math.cos(t * 2 * Math.PI * (7 + i * 0.7));
      const el = caminhos.current[i];
      if (!el) return;
      if (Math.abs(amp) > 0.15) {
        el.setAttribute('d', `M0 ${y} Q${LARGURA / 2} ${y + amp * 2} ${LARGURA} ${y}`);
        requestAnimationFrame(passo);
      } else {
        el.setAttribute('d', `M0 ${y} L${LARGURA} ${y}`);
      }
    };
    requestAnimationFrame(passo);
  }

  function tocar(i, forca) {
    vibrar(i, forca);
    tocarCorda(NOTAS[i] * 2, { forca: 0.55 * forca });
  }

  function indiceMaisPerto(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * ALTURA;
    let melhor = 0;
    YS.forEach((cy, i) => {
      if (Math.abs(cy - y) < Math.abs(YS[melhor] - y)) melhor = i;
    });
    return { i: melhor, distancia: Math.abs(YS[melhor] - y) };
  }

  function mover(e) {
    const { i, distancia } = indiceMaisPerto(e);
    if (distancia > 18) ultima.current = -1;
    else if (ultima.current !== i) {
      ultima.current = i;
      tocar(i, 0.8);
    }
  }

  useEffect(() => {
    const tempos = YS.map((_, i) => setTimeout(() => vibrar(i, 0.7), 500 + i * 110));
    return () => {
      tempos.forEach(clearTimeout);
      ativa.current = [];
    };
  }, []);

  return (
    <svg
      className="cordas"
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
      role="img"
      aria-label="Seis cordas de guitarra. Passe o mouse sobre elas para tocar."
      onPointerMove={mover}
      onPointerLeave={() => (ultima.current = -1)}
      onPointerDown={(e) => {
        const { i } = indiceMaisPerto(e);
        tocar(i, 1.3);
      }}
    >
      <defs>
        <linearGradient id="fio" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={LARGURA} y2="0">
          <stop offset="0" stopColor="#c4622d" />
          <stop offset=".5" stopColor="#f6c76a" />
          <stop offset="1" stopColor="#e0a43a" />
        </linearGradient>
      </defs>
      {YS.map((y, i) => (
        <path
          key={i}
          ref={(el) => (caminhos.current[i] = el)}
          d={`M0 ${y} L${LARGURA} ${y}`}
          stroke="url(#fio)"
          strokeWidth={ESPESSURA[i]}
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </svg>
  );
}
