import { useEffect, useRef } from 'react';
import Icon from './Icon';

/** Janela de confirmação no lugar do window.confirm. Esc e clique fora cancelam. */
export default function Confirmar({ dados, onFechar }) {
  const cancelar = useRef(null);

  useEffect(() => {
    if (!dados) return;
    cancelar.current?.focus();
    const tecla = (e) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [dados, onFechar]);

  if (!dados) return null;
  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-titulo">
        <span className="modal-icone">
          <Icon nome="alerta" tamanho={26} />
        </span>
        <h3 id="modal-titulo">{dados.titulo}</h3>
        <p>{dados.texto}</p>
        <div className="modal-acoes">
          <button ref={cancelar} className="btn btn-fantasma" onClick={onFechar}>
            Voltar
          </button>
          <button
            className="btn btn-perigo"
            onClick={() => {
              onFechar();
              dados.aoConfirmar();
            }}
          >
            {dados.rotulo}
          </button>
        </div>
      </div>
    </div>
  );
}
