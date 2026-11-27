import { useMemo } from 'react';
import Estatistica from '../components/Estatistica';
import Icon from '../components/Icon';
import { dataHora, dinheiro } from '../format';

export default function Relatorio({ relatorio, pedidos, carregando }) {
  const faturamento = relatorio.reduce((s, r) => s + Number(r.totalCentavos), 0);
  const unidades = relatorio.reduce((s, r) => s + r.unidades, 0);
  const ticketMedio = relatorio.length ? faturamento / relatorio.length : 0;
  const maior = Math.max(1, ...relatorio.map((r) => Number(r.totalCentavos)));

  const ranking = useMemo(() => {
    const mapa = new Map();
    for (const pedido of pedidos)
      for (const it of pedido.itens) {
        const atual = mapa.get(it.guitarra.modelo) ?? {
          modelo: it.guitarra.modelo,
          un: 0,
          total: 0,
        };
        atual.un += it.quantidade;
        atual.total += it.quantidade * it.precoCentavos;
        mapa.set(it.guitarra.modelo, atual);
      }
    return [...mapa.values()].sort((a, b) => b.total - a.total).slice(0, 5);
  }, [pedidos]);
  const maiorModelo = Math.max(1, ...ranking.map((r) => r.total));

  return (
    <>
      <div className="stats">
        <Estatistica
          indice={0}
          icone="dinheiro"
          rotulo="Total vendido"
          valor={faturamento}
          formato={(n) => dinheiro(Math.round(n))}
        />
        <Estatistica indice={1} icone="caixa" rotulo="Unidades vendidas" valor={unidades} />
        <Estatistica
          indice={2}
          icone="grafico"
          rotulo="Ticket médio"
          valor={ticketMedio}
          formato={(n) => dinheiro(Math.round(n))}
        />
      </div>

      {carregando ? (
        <div className="esqueleto alto largo" />
      ) : !relatorio.length ? (
        <div className="vazio painel-cheio">
          <Icon nome="grafico" tamanho={54} />
          <h3>Sem vendas para mostrar</h3>
          <p>Registre um pedido e o relatório aparece aqui, com ranking e totais.</p>
        </div>
      ) : (
        <div className="grade-relatorio">
          <section className="painel">
            <h2>Mais vendidas</h2>
            <ol className="ranking">
              {ranking.map((r, i) => (
                <li key={r.modelo} style={{ '--i': i }}>
                  <div className="ranking-topo">
                    <span>
                      <b>{i + 1}</b> {r.modelo}
                    </span>
                    <strong>{dinheiro(r.total)}</strong>
                  </div>
                  <div className="barra">
                    <i style={{ '--w': (r.total / maiorModelo) * 100 + '%' }} />
                  </div>
                  <small>{r.un} unidade(s)</small>
                </li>
              ))}
            </ol>
          </section>

          <section className="painel largo">
            <h2>Vendas por pedido</h2>
            <div className="tabela-rolagem">
              <table className="tabela">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Modelos</th>
                    <th>Un.</th>
                    <th>Data</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {relatorio.map((r, i) => (
                    <tr key={r.id} style={{ '--i': i }}>
                      <td data-rotulo="Pedido">#{r.id}</td>
                      <td data-rotulo="Cliente">{r.cliente}</td>
                      <td data-rotulo="Modelos">{r.modelos}</td>
                      <td data-rotulo="Un.">{r.unidades}</td>
                      <td data-rotulo="Data">{dataHora(r.data)}</td>
                      <td data-rotulo="Total" className="total-celula">
                        <span>{dinheiro(r.totalCentavos)}</span>
                        <i style={{ '--w': (Number(r.totalCentavos) / maior) * 100 + '%' }} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <small className="rodape-tabela">
              Vendedor: {relatorio[0].vendedor} · consulta com JOIN em Pedido, Usuario, Recibo, Item
              e Guitarra.
            </small>
          </section>
        </div>
      )}
    </>
  );
}
