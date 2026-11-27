#!/usr/bin/env bash
# Inicia o Seis Cordas no Linux/macOS (equivalente ao INICIAR.cmd do Windows).
set -e
cd "$(dirname "$0")"

command -v node >/dev/null 2>&1 || { echo "Instale Node.js 22.12 ou superior."; exit 1; }

node configurar.cjs
npm ci
npm run build
(cd frontend && npm install && npm run build)
npm run migrar

# API em segundo plano; ao fechar o script (Ctrl+C) ela é encerrada junto.
npm start &
API_PID=$!
trap 'kill $API_PID 2>/dev/null' EXIT INT TERM

echo "API em http://localhost:3000 | Site em http://localhost:5173"
cd frontend
npm run dev -- --open
