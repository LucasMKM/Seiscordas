import { useId } from 'react';
import { matiz } from '../format';

// Corpo de duplo recorte (estilo Strat): chifres inclinados, cintura e curva inferior.
const CORPO =
  'M50 130 C48 121 42 113 33 107 C25 111 22 122 26 131 C28 138 20 140 21 149 ' +
  'C11 161 11 191 27 208 C40 222 80 222 93 208 C109 191 109 161 99 149 ' +
  'C100 140 92 138 94 131 C98 122 95 111 87 107 C78 113 72 121 70 130 Z';

/** Desenho de guitarra elétrica; a cor do corpo vem do nome do modelo. */
export default function Guitarra({ modelo = '', cinza = false, className = '' }) {
  const id = useId().replace(/:/g, '');
  const h = matiz(modelo);
  const c1 = cinza ? '#5b5249' : `hsl(${h} 76% 56%)`;
  const c2 = cinza ? '#2a241f' : `hsl(${(h + 32) % 360} 72% 24%)`;
  return (
    <svg viewBox="0 0 120 230" className={'guitarra ' + className} aria-hidden="true">
      <defs>
        <linearGradient
          id={'c' + id}
          gradientUnits="userSpaceOnUse"
          x1="20"
          y1="100"
          x2="100"
          y2="218"
        >
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <linearGradient
          id={'b' + id}
          gradientUnits="userSpaceOnUse"
          x1="20"
          y1="94"
          x2="70"
          y2="190"
        >
          <stop offset="0" stopColor="#fff" stopOpacity=".4" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* braço do instrumento: cabeça, trastes e pestana */}
      <path d="M50 8Q60 0 70 8L67 36H53z" fill="#2c1a10" stroke="#00000066" />
      {[13, 21, 29].map((y) => (
        <g key={y}>
          <circle cx="46.5" cy={y} r="2.6" fill="#d7cfc2" />
          <circle cx="73.5" cy={y} r="2.6" fill="#d7cfc2" />
        </g>
      ))}

      {/* corpo */}
      <path
        d={CORPO}
        fill={`url(#c${id})`}
        stroke="#00000077"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d={CORPO} fill={`url(#b${id})`} />

      {/* braço sobre o corpo */}
      <rect x="53" y="34" width="14" height="118" fill="#5a3b24" />
      <rect x="54.4" y="34" width="11.2" height="118" fill="#25160d" />
      {Array.from({ length: 10 }, (_, i) => (
        <line
          key={i}
          x1="54.4"
          x2="65.6"
          y1={46 + i * 10.5}
          y2={46 + i * 10.5}
          stroke="#b9b2a6"
          strokeWidth=".8"
        />
      ))}

      {/* captadores, ponte e knobs */}
      <rect x="42" y="142" width="36" height="8" rx="2.5" fill="#141010" stroke="#ffffff22" />
      <rect x="42" y="160" width="36" height="8" rx="2.5" fill="#141010" stroke="#ffffff22" />
      <rect x="44" y="192" width="32" height="5" rx="2" fill="#d4d4d4" />
      <circle cx="82" cy="180" r="4.2" fill="#1b1613" stroke="#c9c1b4" />
      <circle cx="82" cy="194" r="4.2" fill="#1b1613" stroke="#c9c1b4" />

      {/* cordas */}
      {Array.from({ length: 6 }, (_, i) => (
        <line
          key={i}
          x1={55.2 + i * 1.92}
          x2={55.2 + i * 1.92}
          y1="34"
          y2="194"
          stroke="#e8e2d6"
          strokeWidth=".6"
        />
      ))}
    </svg>
  );
}
