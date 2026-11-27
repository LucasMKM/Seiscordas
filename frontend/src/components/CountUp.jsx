import { useEffect, useRef, useState } from 'react';
import { inteiro } from '../format';

/** Número que "rola" até o novo valor. */
export default function CountUp({ valor, formato = inteiro }) {
  const [exibido, setExibido] = useState(valor);
  const de = useRef(valor);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || de.current === valor) {
      de.current = valor;
      setExibido(valor);
      return;
    }
    const inicio = performance.now();
    const origem = de.current;
    let raf;
    const passo = (agora) => {
      const k = Math.min(1, (agora - inicio) / 850);
      const suave = 1 - Math.pow(1 - k, 3);
      const atual = origem + (valor - origem) * suave;
      de.current = atual;
      setExibido(atual);
      if (k < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [valor]);

  return <>{formato(exibido)}</>;
}
