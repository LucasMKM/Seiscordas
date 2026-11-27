import Estatistica from '../components/Estatistica';
import Icon from '../components/Icon';
import { dataHora, dinheiro } from '../format';
import { inclinar } from '../fx';

const itemNovo = () => ({ guitarraId: '', quantidade: 1 });

export default function Pedidos({
  guitarras,
  pedidos,
  relatorio,
  p,
  setP,
  ocupado,
  carregando,
  destaque,
  saindo,
  onSalvar,
  onExcluir,
  onEditar,
  onCopiar,
}) {
  const preco = (id) => guitarras.find((x) => x.id === Number(id))?.precoCentavos ?? 0;
  const totalForm = p.itens.reduce(
    (s, i) => s + preco(i.guitarraId) * (Number(i.quantidade) || 0),
    0,
  );
  const escolhidos = p.itens.map((i) => String(i.guitarraId));
  const faturamento = relatorio.reduce((s, r) => s + Number(r.totalCentavos), 0);
  const unidades = relatorio.reduce((s, r) => s + r.unidades, 0);

  const mudarItem = (index, campo, valor) =>
    setP({
      ...p,
      itens: p.itens.map((item, i) => (i === index ? { ...item, [campo]: valor } : item)),
    });

  function disponivel(item) {
    const g = guitarras.find((x) => x.id === Number(item.guitarraId));
    return g ? g.estoque + (p.original?.[g.id] ?? 0) : null;
  }

  return (
    <>
      <div className="stats">
        <Estatistica
          indice={0}
          icone="recibo"
          rotulo="Pedidos registrados"
          valor={pedidos.length}
        />
        <Estatistica indice={1} icone="caixa" rotulo="Unidades vendidas" valor={unidades} />
        <Estatistica
          indice={2}
          icone="dinheiro"
          rotulo="Faturamento"
          valor={faturamento}
          formato={(n) => dinheiro(Math.round(n))}
        />
      </div>

      <div className="grade">
        <section className="painel" id="painel-form">
          <h2>{p.id ? `Editar pedido #${p.id}` : 'Novo pedido'}</h2>
          <form onSubmit={onSalvar}>
            <label className="campo">
              Cliente
              <input
                className="input"
                required
                maxLength="120"
                placeholder="Nome do cliente"
                value={p.cliente}
                onChange={(e) => setP({ ...p, cliente: e.target.value })}
              />
            </label>

            {p.itens.map((item, i) => {
              const max = disponivel(item);
              const acima = max !== null && Number(item.quantidade) > max;
              return (
                <fieldset key={i} className="item-linha">
                  <legend>Item {i + 1}</legend>
                  <label className="campo">
                    Guitarra
                    <select
                      className="input"
                      required
                      value={item.guitarraId}
                      onChange={(e) => mudarItem(i, 'guitarraId', e.target.value)}
                    >
                      <option value="">Selecione…</option>
                      {guitarras.map((x) => (
                        <option
                          key={x.id}
                          value={x.id}
                          disabled={
                            escolhidos.includes(String(x.id)) &&
                            String(x.id) !== String(item.guitarraId)
                          }
                        >
                          {x.modelo} ({x.estoque} disp.)
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="duas">
                    <label className="campo">
                      Quantidade
                      <input
                        className={'input' + (acima ? ' invalido' : '')}
                        required
                        type="number"
                        min="1"
                        max="10000"
                        value={item.quantidade}
                        onChange={(e) => mudarItem(i, 'quantidade', e.target.value)}
                      />
                    </label>
                    <div className="subtotal">
                      <small>Subtotal</small>
                      <strong>
                        {dinheiro(preco(item.guitarraId) * (Number(item.quantidade) || 0))}
                      </strong>
                    </div>
                  </div>
                  {acima && (
                    <p className="aviso-campo">Só há {max} em estoque. A venda será recusada.</p>
                  )}
                  {p.itens.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-fantasma pequeno perigo"
                      onClick={() => setP({ ...p, itens: p.itens.filter((_, j) => j !== i) })}
                    >
                      <Icon nome="lixeira" tamanho={15} /> Remover item
                    </button>
                  )}
                </fieldset>
              );
            })}

            <button
              type="button"
              className="btn btn-fantasma"
              disabled={p.itens.length >= guitarras.length}
              onClick={() => setP({ ...p, itens: [...p.itens, itemNovo()] })}
            >
              <Icon nome="mais" /> Adicionar item
            </button>

            <div className="total-linha">
              <span>Total do pedido</span>
              <strong key={totalForm} className="pop">
                {dinheiro(totalForm)}
              </strong>
            </div>
            <button className="btn btn-primario grande" disabled={ocupado || !guitarras.length}>
              <Icon nome="ok" /> {p.id ? 'Salvar pedido' : 'Registrar venda'}
            </button>
            {!guitarras.length && (
              <p className="aviso-campo">Cadastre uma guitarra antes de vender.</p>
            )}
            {p.id && (
              <button type="button" className="btn btn-fantasma" onClick={() => onEditar()}>
                Cancelar edição
              </button>
            )}
          </form>
        </section>

        <section className="lista">
          <div className="lista-topo">
            <h2>Pedidos registrados</h2>
          </div>
          {carregando ? (
            <div className="tickets">
              {[0, 1].map((i) => (
                <div key={i} className="esqueleto alto" />
              ))}
            </div>
          ) : !pedidos.length ? (
            <div className="vazio">
              <Icon nome="recibo" tamanho={54} />
              <h3>Nenhuma venda ainda</h3>
              <p>
                Monte o primeiro pedido ao lado. O estoque baixa sozinho e o recibo é gerado na
                hora.
              </p>
            </div>
          ) : (
            <div className="tickets">
              {pedidos.map((x, i) => {
                const total = x.itens.reduce((s, it) => s + it.quantidade * it.precoCentavos, 0);
                return (
                  <article
                    key={x.id}
                    className={
                      'ticket' +
                      (destaque === 'pedidos-' + x.id ? ' novo' : '') +
                      (saindo === 'pedidos-' + x.id ? ' saindo' : '')
                    }
                    style={{ '--i': i }}
                    {...inclinar}
                  >
                    <header>
                      <div>
                        <strong>
                          <Icon nome="pessoas" tamanho={16} /> {x.cliente}
                        </strong>
                        <small>
                          Pedido #{x.id} · {dataHora(x.data)}
                        </small>
                      </div>
                      <b className="ticket-total">{dinheiro(total)}</b>
                    </header>
                    <ul>
                      {x.itens.map((it) => (
                        <li key={it.guitarraId}>
                          <span>
                            {it.quantidade} × {it.guitarra.modelo}
                          </span>
                          <span>{dinheiro(it.quantidade * it.precoCentavos)}</span>
                        </li>
                      ))}
                    </ul>
                    <footer>
                      <button
                        className="codigo"
                        onClick={() => onCopiar(x.recibo.codigo)}
                        title="Copiar código do recibo"
                      >
                        <Icon nome="copiar" tamanho={14} /> Recibo {x.recibo.codigo.slice(0, 8)}
                      </button>
                      <span className="acoes">
                        <button className="btn btn-fantasma pequeno" onClick={() => onEditar(x)}>
                          <Icon nome="lapis" tamanho={15} /> Editar
                        </button>
                        <button
                          className="btn btn-fantasma pequeno perigo"
                          disabled={ocupado}
                          onClick={() => onExcluir(x)}
                        >
                          <Icon nome="fechar" tamanho={15} /> Cancelar
                        </button>
                      </span>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
