import { useMemo, useState } from 'react';
import Cordas from '../components/Cordas';
import Icon from '../components/Icon';

const FORCAS = ['Muito curta', 'Fraca', 'Boa', 'Forte'];

function forcaDaSenha(s) {
  if (s.length < 6) return 0;
  let pontos = 1;
  if (s.length >= 10) pontos++;
  if (/[A-Z]/.test(s) && /[a-z]/.test(s)) pontos++;
  if (/\d/.test(s) && /[^A-Za-z0-9]/.test(s)) pontos++;
  return Math.min(3, pontos);
}

export default function Acesso({ cadastro, onAlternar, onEnviar, ocupado, tremor }) {
  const [senha, setSenha] = useState('');
  const [ver, setVer] = useState(false);
  const forca = forcaDaSenha(senha);
  const brasas = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        '--x': Math.round(Math.random() * 100) + '%',
        '--d': 6 + Math.random() * 8 + 's',
        '--a': -Math.random() * 12 + 's',
        '--t': 3 + Math.random() * 5 + 'px',
        key: i,
      })),
    [],
  );

  return (
    <div className="acesso">
      <div className="acesso-hero">
        <div className="brasas" aria-hidden="true">
          {brasas.map(({ key, ...estilo }) => (
            <i key={key} style={estilo} />
          ))}
        </div>
        <span className="selo">Painel do vendedor</span>
        <h1>
          Cada venda,
          <br />
          uma <em>corda</em> tocada.
        </h1>
        <p>Guitarras, estoque, pedidos e recibos da sua loja num só lugar.</p>
        <Cordas />
        <small className="dica">Passe o mouse sobre as cordas ♪</small>
      </div>

      <section className={'cartao-acesso' + (tremor ? ' tremer' : '')}>
        <h2>{cadastro ? 'Criar conta' : 'Bem-vindo de volta'}</h2>
        <p className="sub">
          {cadastro
            ? 'Cada conta é um vendedor, com catálogo e pedidos próprios.'
            : 'Entre para abrir o caixa.'}
        </p>
        <form onSubmit={onEnviar}>
          {cadastro && (
            <label className="campo">
              Nome
              <input className="input" required name="nome" maxLength="120" autoComplete="name" />
            </label>
          )}
          <label className="campo">
            E-mail
            <input className="input" required name="email" type="email" autoComplete="email" />
          </label>
          <label className="campo">
            Senha
            <span className="com-botao">
              <input
                className="input"
                required
                name="senha"
                type={ver ? 'text' : 'password'}
                minLength="6"
                maxLength="72"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete={cadastro ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="btn-olho"
                onClick={() => setVer(!ver)}
                aria-label={ver ? 'Ocultar senha' : 'Mostrar senha'}
              >
                <Icon nome={ver ? 'olhoRisco' : 'olho'} />
              </button>
            </span>
          </label>
          {cadastro && (
            <div className="forca" data-nivel={forca}>
              <span>
                {[0, 1, 2, 3].map((i) => (
                  <i key={i} className={i <= forca - 1 + (senha ? 0 : -9) ? 'on' : ''} />
                ))}
              </span>
              <small>{senha ? FORCAS[forca] : 'Mínimo de 6 caracteres'}</small>
            </div>
          )}
          <button className="btn btn-primario grande" disabled={ocupado}>
            {ocupado ? 'Aguarde…' : cadastro ? 'Cadastrar e entrar' : 'Entrar'}
          </button>
        </form>
        <button className="btn btn-link" type="button" onClick={onAlternar}>
          {cadastro ? 'Já tenho uma conta' : 'Ainda não tenho conta'}
        </button>
      </section>
    </div>
  );
}
