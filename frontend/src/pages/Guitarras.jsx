import { useMemo, useState } from 'react';
import CountUp from '../components/CountUp';
import Estatistica from '../components/Estatistica';
import Guitarra from '../components/Guitarra';
import Icon from '../components/Icon';
import { dinheiro } from '../format';
import { inclinar } from '../fx';

function situacao(estoque) {
  if (estoque === 0) return { classe: 'esgotada', texto: 'Esgotada' };
  if (estoque <= 2) return { classe: 'baixo', texto: 'Últimas unidades' };
  return { classe: 'ok', texto: 'Em estoque' };
}

export default function Guitarras({
  dados,
  g,
  setG,
  ocupado,
  carregando,
  destaque,
  saindo,
  onSalvar,
  onExcluir,
  onEditar,
}) {
  const [busca, setBusca] = useState('');
  const lista = useMemo(
    () => dados.filter((x) => x.modelo.toLowerCase().includes(busca.trim().toLowerCase())),
    [dados, busca],
  );
  const unidades = dados.reduce((s, x) => s + x.estoque, 0);
  const valorEstoque = dados.reduce((s, x) => s + x.estoque * x.precoCentavos, 0);
  const precoPrevia = Math.round(Number(g.preco) * 100) || 0;

  return (
    <>
      <div className="stats">
        <Estatistica indice={0} icone="nota" rotulo="Modelos no catálogo" valor={dados.length} />
        <Estatistica indice={1} icone="caixa" rotulo="Unidades em estoque" valor={unidades} />
        <Estatistica
          indice={2}
          icone="dinheiro"
          rotulo="Valor em estoque"
          valor={valorEstoque}
          formato={(n) => dinheiro(Math.round(n))}
        />
      </div>

      <div className="grade">
        <section className="painel" id="painel-form">
          <div className="previa">
            <Guitarra modelo={g.modelo} />
            <div>
              <strong>{g.modelo || 'Nome do modelo'}</strong>
              <span>{precoPrevia ? dinheiro(precoPrevia) : 'R$ 0,00'}</span>
            </div>
          </div>
          <h2>{g.id ? 'Editar guitarra' : 'Nova guitarra'}</h2>
          <form onSubmit={onSalvar}>
            <label className="campo">
              Modelo
              <input
                className="input"
                required
                maxLength="120"
                placeholder="Ex.: Stratocaster Classic"
                value={g.modelo}
                onChange={(e) => setG({ ...g, modelo: e.target.value })}
              />
            </label>
            <div className="duas">
              <label className="campo">
                Preço (R$)
                <input
                  className="input"
                  required
                  type="number"
                  min=".01"
                  step=".01"
                  placeholder="0,00"
                  value={g.preco}
                  onChange={(e) => setG({ ...g, preco: e.target.value })}
                />
              </label>
              <label className="campo">
                Estoque
                <input
                  className="input"
                  required
                  type="number"
                  min="0"
                  value={g.estoque}
                  onChange={(e) => setG({ ...g, estoque: e.target.value })}
                />
              </label>
            </div>
            <button className="btn btn-primario grande" disabled={ocupado}>
              <Icon nome={g.id ? 'ok' : 'mais'} />{' '}
              {g.id ? 'Salvar alterações' : 'Adicionar ao catálogo'}
            </button>
            {g.id && (
              <button type="button" className="btn btn-fantasma" onClick={() => onEditar()}>
                Cancelar edição
              </button>
            )}
          </form>
        </section>

        <section className="lista">
          <div className="lista-topo">
            <h2>Catálogo</h2>
            <label className="busca">
              <Icon nome="busca" />
              <input
                placeholder="Buscar modelo…"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar modelo"
              />
            </label>
          </div>

          {carregando ? (
            <div className="catalogo">
              {[0, 1, 2].map((i) => (
                <div key={i} className="esqueleto alto" />
              ))}
            </div>
          ) : !dados.length ? (
            <div className="vazio">
              <Guitarra cinza className="vazio-guitarra" />
              <h3>Seu catálogo está vazio</h3>
              <p>Cadastre a primeira guitarra no formulário ao lado e comece a vender.</p>
            </div>
          ) : !lista.length ? (
            <div className="vazio">
              <h3>Nada encontrado</h3>
              <p>Nenhum modelo combina com “{busca}”.</p>
            </div>
          ) : (
            <div className="catalogo">
              {lista.map((x, i) => {
                const s = situacao(x.estoque);
                return (
                  <article
                    key={x.id}
                    className={
                      'cartao-guitarra' +
                      (destaque === 'guitarras-' + x.id ? ' novo' : '') +
                      (saindo === 'guitarras-' + x.id ? ' saindo' : '')
                    }
                    style={{ '--i': i }}
                    {...inclinar}
                  >
                    <span className={'etiqueta ' + s.classe}>{s.texto}</span>
                    <Guitarra modelo={x.modelo} className="cartao-desenho" />
                    <h3>{x.modelo}</h3>
                    <p className="preco">{dinheiro(x.precoCentavos)}</p>
                    <p className="estoque">
                      <Icon nome="caixa" tamanho={15} />
                      <b key={x.estoque} className="pop">
                        <CountUp valor={x.estoque} />
                      </b>{' '}
                      {x.estoque === 1 ? 'unidade' : 'unidades'}
                    </p>
                    <div className="acoes">
                      <button className="btn btn-fantasma pequeno" onClick={() => onEditar(x)}>
                        <Icon nome="lapis" tamanho={15} /> Editar
                      </button>
                      <button
                        className="btn btn-fantasma pequeno perigo"
                        disabled={ocupado}
                        onClick={() => onExcluir(x)}
                        aria-label={'Excluir ' + x.modelo}
                      >
                        <Icon nome="lixeira" tamanho={15} />
                      </button>
                    </div>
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
