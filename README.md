# Seis Cordas

> Sistema de vendas de uma loja de guitarras, desenvolvido para a disciplina de Backend do IFRS - Campus Rio Grande.
> Cada conta representa um vendedor, que mantém o seu catálogo de guitarras e os seus pedidos. A aplicação usa NestJS, Prisma ORM e PostgreSQL (Neon), com frontend opcional em React + Vite.

## Tecnologias utilizadas
- Node.js, NestJS 11, Prisma ORM 7.10.0 (adapter do Neon), PostgreSQL (Neon)
- JWT (`@nestjs/jwt`), bcrypt, class-validator e class-transformer
- Frontend: React 19 + Vite (bônus)

## Pré-requisitos
Node.js 22.12+ (ou 24), npm e uma conta no Neon com um banco PostgreSQL vazio.

## Início rápido no Windows
Extraia todo o ZIP em uma pasta nova e execute `INICIAR.cmd`. Na primeira execução, cole a URL de conexão do Neon (aceita também o comando `psql '...'` copiado do painel). O iniciador gera o `.env` com a chave JWT, instala as dependências, compila os dois projetos, aplica a migração, sobe a API e abre a interface no navegador. Mantenha os terminais abertos durante o uso.

## Instalação manual
```bash
npm install
```

## Variáveis de ambiente
Copie `.env.example` para `.env` (PowerShell: `Copy-Item .env.example .env`) e preencha. O `.env` não é versionado.
```env
DATABASE_URL="postgresql://usuario:senha@host/banco?sslmode=require"
JWT_SECRET="uma_chave_super_secreta"
PORT=3000
```
Para gerar o `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
O Prisma Migrate usa automaticamente a conexão direta do Neon (o `prisma.config.ts` remove o `-pooler` do host). A API usa a URL do `.env` como está.

## Migrações
```bash
npm run migrar        # prisma migrate deploy: aplica as migrações versionadas no Neon
npm run build         # prisma generate + compilação do TypeScript
```
Ao alterar o schema em desenvolvimento: `npx prisma migrate dev --name nome_da_mudanca` e depois `npx prisma generate`.

## Executando
Backend (primeiro terminal, na raiz):
```bash
npm start             # ou: npm run start:dev (recarrega ao salvar)
```
A API fica em `http://localhost:3000`.

Frontend (segundo terminal):
```bash
cd frontend
npm install
npm run dev
```
Abra o endereço mostrado pelo Vite (normalmente `http://localhost:5173`). A interface encaminha `/api` para a API na porta 3000. Se mudar `PORT`, ajuste também `frontend/vite.config.js`.

## Interface (bônus)
Frontend em React + Vite, sem bibliotecas de UI: tudo é CSS e JavaScript próprios.
- Login, cadastro e logout de ponta a ponta, com medidor de força da senha.
- CRUD de guitarras e de pedidos, com busca, edição, confirmação antes de excluir e avisos (toasts).
- Painel com totais animados, ranking das mais vendidas e relatório com a consulta de 5 tabelas.
- Efeitos: seis cordas que vibram e soam na tela de entrada, confete de palhetas e acorde ao registrar uma venda, cartões com inclinação 3D, brilho no item recém-criado. O botão de alto-falante no topo liga e desliga o som.
- Respeita `prefers-reduced-motion` e funciona no celular.

## Estrutura do projeto
```
src/
├── auth/        (module, controller, service, guard, decorators, dto)
├── guitarras/   (module, controller, service, dto)
├── pedidos/     (module, controller, service, dto)
├── relatorios/  (module, controller, service)
├── prisma/      (module, service, filter de erros)
├── app.module.ts
└── main.ts
prisma/
├── schema.prisma
└── migrations/
prisma.config.ts
frontend/        (React + Vite: src/App.jsx, pages/, components/, fx.js)
```

## Modelo de dados
```mermaid
erDiagram
  Usuario ||--o{ Guitarra : cadastra
  Usuario ||--o{ Pedido : registra
  Pedido ||--|| Recibo : gera
  Pedido ||--|{ Item : contem
  Guitarra ||--o{ Item : aparece
```
- **Usuario** (id, nome, email único, senha com hash bcrypt)
- **Guitarra** (id, modelo, preço em centavos, estoque, usuarioId); modelo único por vendedor
- **Pedido** (id, cliente, data, usuarioId)
- **Recibo** (pedidoId como PK e FK, código único)
- **Item** (pedidoId + guitarraId como PK, quantidade, preço unitário da venda)

| Relacionamento | Tipo | Como |
|---|---|---|
| Pedido - Recibo | 1:1 | `pedidoId` é PK e FK do Recibo |
| Usuario - Guitarra / Usuario - Pedido | 1:N | `usuarioId` em Guitarra e em Pedido |
| Pedido - Guitarra | N:N | tabela Item, que guarda quantidade e o preço cobrado |

## Autenticação
Fluxo: registrar, fazer login, receber o token e enviar `Authorization: Bearer SEU_TOKEN`.
- A senha é guardada com hash bcrypt e o token JWT expira em 1 hora.
- O `AuthGuard` é global (`APP_GUARD`): toda rota exige token, exceto as marcadas com `@Public()`.
- Cada vendedor enxerga e altera somente os seus próprios dados.

## Rotas da API
Base: `http://localhost:3000`. Enviar e receber JSON.

| Método | Rota | Descrição | Pública? |
|---|---|---|---|
| POST | /auth/register | Cadastro com nome, email e senha | Sim |
| POST | /auth/login | Login; retorna `access_token` | Sim |
| GET | /guitarras | Lista o catálogo do vendedor | Não |
| GET | /guitarras/:id | Detalha uma guitarra | Não |
| POST | /guitarras | Cria guitarra (modelo, preço, estoque) | Não |
| PATCH | /guitarras/:id | Altera campos da guitarra | Não |
| DELETE | /guitarras/:id | Exclui guitarra sem vendas vinculadas | Não |
| GET | /pedidos | Lista pedidos com itens e recibo | Não |
| GET | /pedidos/:id | Detalha um pedido | Não |
| POST | /pedidos | Registra venda e baixa o estoque | Não |
| PUT | /pedidos/:id | Substitui cliente e itens, ajustando o estoque | Não |
| DELETE | /pedidos/:id | Cancela a venda e repõe o estoque | Não |
| GET | /relatorios/vendas | Relatório de vendas (consulta avançada) | Não |

**Exemplo de guitarra:** `{"modelo":"Strato S","precoCentavos":125000,"estoque":3}`

**Exemplo de pedido:** `{"cliente":"Ana","itens":[{"guitarraId":1,"quantidade":2}]}`. Na edição, envie a lista completa de itens.

## Consulta avançada
`GET /relatorios/vendas` executa uma consulta SQL com JOIN entre cinco tabelas (Pedido, Usuario, Recibo, Item e Guitarra). Para cada pedido retorna o cliente, a data, o vendedor, o código do recibo, as unidades, os modelos vendidos e o total em centavos, calculado a partir dos preços cobrados nos itens.

## Regras de negócio e tratamento de erros
- Não é permitido vender mais do que o estoque. A baixa é condicional e feita em transação (409).
- Editar ou cancelar um pedido repõe o estoque; se a nova quantidade não couber, nada é alterado (409).
- O preço do item fica gravado na venda: mudar o preço da guitarra não altera vendas antigas.
- Não é possível excluir uma guitarra que já tenha vendas (409).
- O recibo nasce junto com o pedido, na mesma transação.

| Status | Quando ocorre |
|---|---|
| 400 | Dado inválido (DTOs com class-validator, `ParseIntPipe`, guitarra inválida no pedido) |
| 401 | Token ausente, inválido ou expirado; login incorreto |
| 404 | Registro inexistente (ou de outro vendedor) |
| 409 | E-mail ou modelo repetido, estoque insuficiente, registro em uso |
| 500 | Erro inesperado |

Os erros do banco (códigos `P2002`, `P2003`, `P2025` e `P2034` do Prisma) são convertidos em respostas HTTP pelo `PrismaFilter`.

## Testando a API
Use Insomnia, Postman ou Thunder Client.
1. Crie uma conta pela interface ou por `POST /auth/register`. Em `GET /guitarras` sem token, a resposta é 401.
2. Faça login, copie o `access_token` e repita a consulta com `Authorization: Bearer TOKEN` (200).
3. Cadastre a guitarra do exemplo e compre duas unidades: o saldo vira 1 e o relatório mostra a venda de R$ 2.500,00.
4. Tente alterar o pedido para quatro unidades: a API responde 409, o saldo continua 1 e o pedido continua com duas unidades. Altere para uma unidade e confira o saldo 2.
5. Edite o preço da guitarra: o total da venda anterior não muda. Tente excluir a guitarra vendida (409). Cancele o pedido e confira o saldo 3; agora a guitarra pode ser excluída.
6. Envie estoque negativo (400) e consulte um ID inexistente (404).

## Integrantes
- Lucas Madono Mackmillan

## Licença
Projeto desenvolvido exclusivamente para fins acadêmicos na disciplina de Backend do IFRS.
