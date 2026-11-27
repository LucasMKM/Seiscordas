import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from './api';
import Confirmar from './components/Confirmar';
import Icon from './components/Icon';
import Toasts from './components/Toasts';
import { acorde, confete, definirSom, somLigado } from './fx';
import Acesso from './pages/Acesso';
import Guitarras from './pages/Guitarras';
import Pedidos from './pages/Pedidos';
import Relatorio from './pages/Relatorio';

const ABAS = [
  { nome: 'Guitarras', icone: 'nota' },
  { nome: 'Pedidos', icone: 'recibo' },
  { nome: 'Relatório', icone: 'grafico' },
];
const itemNovo = () => ({ guitarraId: '', quantidade: 1 });
const vendaNova = () => ({ cliente: '', itens: [itemNovo()] });
const guitarraNova = () => ({ modelo: '', preco: '', estoque: 0 });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const irParaForm = () =>
  document.getElementById('painel-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function App() {
  const [token, setToken] = useState(sessionStorage.getItem('token') || '');
  const [cadastro, setCadastro] = useState(false);
  const [aba, setAba] = useState('Guitarras');
  const [guitarras, setGuitarras] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [relatorio, setRelatorio] = useState([]);
  const [g, setG] = useState(guitarraNova);
  const [p, setP] = useState(vendaNova);
  const [ocupado, setOcupado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [confirmacao, setConfirmacao] = useState(null);
  const [destaque, setDestaque] = useState('');
  const [saindo, setSaindo] = useState('');
  const [tremor, setTremor] = useState(false);
  const [som, setSom] = useState(somLigado);
  const proximoToast = useRef(1);

  const fecharToast = useCallback((id) => setToasts((l) => l.filter((t) => t.id !== id)), []);
  const avisar = useCallback(
    (tipo, texto) => {
      const id = proximoToast.current++;
      setToasts((l) => [...l.slice(-3), { id, tipo, texto }]);
      setTimeout(() => fecharToast(id), 4800);
    },
    [fecharToast],
  );

  function sair(expirou = false) {
    sessionStorage.removeItem('token');
    setToken('');
    setGuitarras([]);
    setPedidos([]);
    setRelatorio([]);
    setG(guitarraNova());
    setP(vendaNova());
    setAba('Guitarras');
    if (expirou) avisar('erro', 'Sua sessão expirou. Entre de novo.');
  }

  async function api(path, method = 'GET', body) {
    try {
      return await request(path, { method, body, token });
    } catch (e) {
      if (token && e.status === 401) sair(true);
      throw e;
    }
  }

  async function carregar() {
    const [gs, ps, rs] = await Promise.all(
      ['/guitarras', '/pedidos', '/relatorios/vendas'].map((path) => api(path)),
    );
    setGuitarras(gs);
    setPedidos(ps);
    setRelatorio(rs);
  }

  useEffect(() => {
    if (!token) return;
    setCarregando(true);
    carregar()
      .catch((e) => avisar('erro', e.message))
      .finally(() => setCarregando(false));
  }, [token]);

  async function executar(fn) {
    setOcupado(true);
    try {
      await fn();
      return true;
    } catch (e) {
      avisar('erro', e.message);
      return false;
    } finally {
      setOcupado(false);
    }
  }

  function destacar(chave) {
    setDestaque(chave);
    setTimeout(() => setDestaque((atual) => (atual === chave ? '' : atual)), 2600);
  }

  function autenticar(e) {
    e.preventDefault();
    const { nome, email, senha } = Object.fromEntries(new FormData(e.target));
    executar(async () => {
      try {
        if (cadastro) await api('/auth/register', 'POST', { nome, email, senha });
        const login = await api('/auth/login', 'POST', { email, senha });
        sessionStorage.setItem('token', login.access_token);
        setToken(login.access_token);
        acorde();
      } catch (erro) {
        setTremor(true);
        setTimeout(() => setTremor(false), 500);
        throw erro;
      }
    });
  }

  function salvar(e) {
    e.preventDefault();
    const botao = e.nativeEvent.submitter?.getBoundingClientRect();
    const origem = botao
      ? [botao.left + botao.width / 2, botao.top]
      : [innerWidth / 2, innerHeight / 2];
    executar(async () => {
      if (aba === 'Guitarras') {
        const salva = await api('/guitarras' + (g.id ? '/' + g.id : ''), g.id ? 'PATCH' : 'POST', {
          modelo: g.modelo,
          precoCentavos: Math.round(Number(g.preco) * 100),
          estoque: Number(g.estoque),
        });
        setG(guitarraNova());
        await carregar();
        destacar('guitarras-' + salva.id);
        avisar('sucesso', g.id ? 'Guitarra atualizada.' : `${salva.modelo} entrou no catálogo.`);
        confete(...origem, { quantidade: 28 });
      } else {
        const pedido = await api('/pedidos' + (p.id ? '/' + p.id : ''), p.id ? 'PUT' : 'POST', {
          cliente: p.cliente,
          itens: p.itens.map((i) => ({
            guitarraId: Number(i.guitarraId),
            quantidade: Number(i.quantidade),
          })),
        });
        const editando = Boolean(p.id);
        setP(vendaNova());
        await carregar();
        destacar('pedidos-' + pedido.id);
        avisar(
          'sucesso',
          editando
            ? `Pedido #${pedido.id} atualizado.`
            : `Venda #${pedido.id} registrada. Estoque atualizado.`,
        );
        confete(...origem, { quantidade: editando ? 30 : 90 });
        if (!editando) acorde();
      }
    });
  }

  function pedirExclusao(rota, item) {
    const pedido = rota === 'pedidos';
    setConfirmacao({
      titulo: pedido ? `Cancelar o pedido #${item.id}?` : `Excluir ${item.modelo}?`,
      texto: pedido
        ? 'Os itens voltam para o estoque e o recibo deixa de existir. Não dá para desfazer.'
        : 'A guitarra sai do catálogo. Se ela já tiver vendas, a API vai recusar.',
      rotulo: pedido ? 'Cancelar pedido' : 'Excluir guitarra',
      aoConfirmar: () =>
        executar(async () => {
          await api('/' + rota + '/' + item.id, 'DELETE');
          if (pedido && p.id === item.id) setP(vendaNova());
          if (!pedido && g.id === item.id) setG(guitarraNova());
          setSaindo(rota + '-' + item.id);
          await espera(380);
          await carregar();
          setSaindo('');
          avisar('sucesso', pedido ? 'Pedido cancelado e estoque reposto.' : 'Guitarra excluída.');
        }),
    });
  }

  function editarGuitarra(x) {
    setG(x ? { ...x, preco: x.precoCentavos / 100 } : guitarraNova());
    if (x) irParaForm();
  }

  function editarPedido(x) {
    if (!x) return setP(vendaNova());
    setP({
      id: x.id,
      cliente: x.cliente,
      itens: x.itens.map((i) => ({ guitarraId: i.guitarraId, quantidade: i.quantidade })),
      original: Object.fromEntries(x.itens.map((i) => [i.guitarraId, i.quantidade])),
    });
    irParaForm();
  }

  async function copiarRecibo(codigo) {
    try {
      await navigator.clipboard.writeText(codigo);
      avisar('sucesso', 'Código do recibo copiado.');
    } catch {
      avisar('erro', 'Não consegui copiar. Selecione o código manualmente.');
    }
  }

  const alternarSom = () => {
    definirSom(!som);
    setSom(!som);
  };
  const indiceAba = Math.max(
    0,
    ABAS.findIndex((a) => a.nome === aba),
  );

  return (
    <>
      <div className="fundo" aria-hidden="true" />
      <header className="topo">
        <div className="marca">
          <span className="logo" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} style={{ '--i': i }} />
            ))}
          </span>
          <b>Seis Cordas</b>
        </div>

        {token && (
          <nav className="abas" style={{ '--i': indiceAba }} aria-label="Seções">
            <span className="indicador" />
            {ABAS.map((a) => (
              <button key={a.nome} aria-current={a.nome === aba} onClick={() => setAba(a.nome)}>
                <Icon nome={a.icone} tamanho={16} /> <span>{a.nome}</span>
              </button>
            ))}
          </nav>
        )}

        <div className="topo-acoes">
          <button
            className="btn-icone"
            onClick={alternarSom}
            aria-pressed={som}
            aria-label={som ? 'Desligar sons' : 'Ligar sons'}
            title={som ? 'Som ligado' : 'Som desligado'}
          >
            <Icon nome={som ? 'som' : 'mudo'} />
          </button>
          {token && (
            <button className="btn btn-fantasma pequeno" disabled={ocupado} onClick={() => sair()}>
              <Icon nome="sair" tamanho={16} /> <span className="so-desktop">Sair</span>
            </button>
          )}
        </div>
      </header>

      <main className={token ? 'conteudo' : 'conteudo sem-login'}>
        {!token ? (
          <Acesso
            cadastro={cadastro}
            onAlternar={() => setCadastro(!cadastro)}
            onEnviar={autenticar}
            ocupado={ocupado}
            tremor={tremor}
          />
        ) : (
          <div className="pagina" key={aba}>
            {aba === 'Guitarras' && (
              <Guitarras
                dados={guitarras}
                g={g}
                setG={setG}
                ocupado={ocupado}
                carregando={carregando}
                destaque={destaque}
                saindo={saindo}
                onSalvar={salvar}
                onExcluir={(x) => pedirExclusao('guitarras', x)}
                onEditar={editarGuitarra}
              />
            )}
            {aba === 'Pedidos' && (
              <Pedidos
                guitarras={guitarras}
                pedidos={pedidos}
                relatorio={relatorio}
                p={p}
                setP={setP}
                ocupado={ocupado}
                carregando={carregando}
                destaque={destaque}
                saindo={saindo}
                onSalvar={salvar}
                onExcluir={(x) => pedirExclusao('pedidos', x)}
                onEditar={editarPedido}
                onCopiar={copiarRecibo}
              />
            )}
            {aba === 'Relatório' && (
              <Relatorio relatorio={relatorio} pedidos={pedidos} carregando={carregando} />
            )}
          </div>
        )}
      </main>

      <Toasts itens={toasts} onFechar={fecharToast} />
      <Confirmar dados={confirmacao} onFechar={() => setConfirmacao(null)} />
    </>
  );
}
