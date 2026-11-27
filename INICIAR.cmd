@echo off
cd /d "%~dp0"
where node >nul 2>nul || goto :node
node configurar.cjs || goto :falha
call npm ci || goto :falha
call npm run build || goto :falha
pushd frontend
call npm install || goto :falha
call npm run build || goto :falha
popd
call npm run migrar || goto :falha
start "Seis Cordas - API" cmd /k npm start
cd frontend
call npm run dev -- --open
pause
exit /b
:node
echo Instale Node.js 22.12 ou superior.
:falha
echo Inicializacao interrompida. Confira a mensagem acima.
pause
exit /b 1
