export const dinheiro = (centavos) =>
  (Number(centavos) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const inteiro = (n) => Math.round(n).toLocaleString('pt-BR');

export const dataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

/** Matiz (0-359) estável a partir do nome do modelo: cada guitarra ganha a sua cor. */
export function matiz(texto) {
  if (!texto) return 32;
  let h = 0;
  for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}
