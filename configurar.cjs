const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
const { createInterface } = require('node:readline/promises');

// Aceita a URL pura ou o comando completo copiado do Neon (psql '...'), e remove
// o parâmetro channel_binding, que não é necessário para este projeto.
function extrairUrl(texto) {
  const achada = texto.match(/postgres(?:ql)?:\/\/[^\s'"]+/);
  if (!achada) throw new Error('URL não encontrada');
  const url = achada[0].replace(/([?&])channel_binding=[^&]*&?/, '$1').replace(/[?&]$/, '');
  const analisada = new URL(url);
  if (!analisada.hostname || !analisada.password) throw new Error('URL incompleta');
  return url;
}

async function configurar() {
  if (fs.existsSync('.env')) {
    console.log('Usando o arquivo .env existente.');
    return;
  }
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const entrada = await terminal.question(
      'Cole a URL PostgreSQL de um banco Neon para este projeto: ',
    );
    const url = extrairUrl(entrada.trim());
    const segredo = randomBytes(32).toString('hex');
    fs.writeFileSync('.env', `DATABASE_URL="${url}"\nJWT_SECRET="${segredo}"\nPORT=3000\n`, {
      flag: 'wx',
    });
  } finally {
    terminal.close();
  }
}

configurar().catch(() => {
  console.error('Falha ao configurar. Confira a URL em Connect no Neon.');
  process.exitCode = 1;
});
