import Icon from './Icon';

export default function Toasts({ itens, onFechar }) {
  return (
    <div className="toasts" aria-live="polite">
      {itens.map((t) => (
        <div key={t.id} className={'toast ' + t.tipo} role="status">
          <Icon nome={t.tipo === 'erro' ? 'alerta' : 'ok'} />
          <span>{t.texto}</span>
          <button className="toast-x" onClick={() => onFechar(t.id)} aria-label="Fechar aviso">
            <Icon nome="fechar" tamanho={15} />
          </button>
          <i className="toast-tempo" />
        </div>
      ))}
    </div>
  );
}
