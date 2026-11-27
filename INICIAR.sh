#!/usr/bin/env bash
# Inicia o Seis Cordas no Linux/macOS (equivalente ao INICIAR.cmd do Windows).
# Se algo falhar, a janela NÃO fecha: mostra o erro e espera um Enter.
cd "$(dirname "$0")" || exit 1

falha() {
  echo
  echo "=== Inicialização interrompida na etapa: $1 ==="
  echo "Leia a mensagem acima e me envie se precisar de ajuda."
  read -r -p "Aperte Enter para fechar..." _
  exit 1
}

command -v node >/dev/null 2>&1 || falha "Node.js não encontrado (instale a versão 22.12 ou superior)"
echo "Node $(node -v)"
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)" ||
  falha "versão do Node muito antiga (precisa de 22.12 ou superior)"

node configurar.cjs || falha "configurar o .env"
[ -f .env ] || falha "o arquivo .env não foi criado"
npm ci || falha "instalar dependências do backend (npm ci)"
npm run build || falha "compilar o backend"
(cd frontend && npm install && npm run build) || falha "instalar e compilar o frontend"
npm run migrar || falha "aplicar as migrações no Neon (confira a URL do banco no .env)"

# API em segundo plano; ao fechar o script (Ctrl+C) ela é encerrada junto.
npm start &
API_PID=$!
trap 'kill $API_PID 2>/dev/null' EXIT INT TERM

echo
echo "API em http://localhost:3000 | Site em http://localhost:5173"
cd frontend && npm run dev -- --open
