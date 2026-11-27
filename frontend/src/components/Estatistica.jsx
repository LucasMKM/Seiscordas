import CountUp from './CountUp';
import Icon from './Icon';

export default function Estatistica({ icone, rotulo, valor, formato, nota, indice = 0 }) {
  return (
    <div className="estat" style={{ '--i': indice }}>
      <span className="estat-icone">
        <Icon nome={icone} />
      </span>
      <div>
        <small>{rotulo}</small>
        <strong>
          <CountUp valor={valor} formato={formato} />
        </strong>
        {nota && <em>{nota}</em>}
      </div>
    </div>
  );
}
