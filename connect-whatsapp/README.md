# Connect WhatsApp

Página simples pra mandar pro cliente conectar o WhatsApp via QR code — sem precisar você
printar a tela do seu PC toda vez. Feita pra rodar na Vercel (fora da sua VPS).

## Como funciona

1. Você gera um link por cliente: `https://app.elevai.fun/connect/nome-do-cliente`
2. Cliente abre o link, a página chama sua Evolution Go e gera o QR code
3. Cliente escaneia com o WhatsApp
4. A página fica checando o status a cada 3s e mostra "Conectado!" automaticamente

Não tem login, banco de dados nem nada — o link já funciona como "senha" (o nome da instância
na URL). Se quiser, dá pra trocar `nome-do-cliente` por um UUID pra ficar menos adivinhável.

## Rodando localmente

```bash
npm install
cp .env.example .env.local
# edite o .env.local com sua URL e API key da Evolution Go
npm run dev
```

Acesse `http://localhost:3000/connect/teste` pra testar.

## Deploy na Vercel

1. Suba esse projeto num repositório no GitHub
2. Importe o repositório na Vercel (vercel.com/new)
3. Em **Settings → Environment Variables**, adicione:
   - `EVOLUTION_API_URL` → `https://evo.elevai.fun`
   - `EVOLUTION_API_KEY` → sua GLOBAL_API_KEY da Evolution Go
4. Deploy
5. Configure o domínio `app.elevai.fun` em **Settings → Domains** (você já fez isso)

Depois disso, pra cada cliente novo, o link é só:

```
https://app.elevai.fun/connect/nome-do-cliente
```

## Sobre as rotas da Evolution Go

Esse projeto usa as rotas oficiais da Evolution Go (confirmadas na documentação):

- `POST /instance/create` — cria a instância
- `GET /instance/{instanceName}/qrcode` — retorna o QR code
- `GET /instance/{instanceName}/status` — retorna o status da conexão

**Atenção:** o formato exato do JSON de resposta (nome dos campos tipo `state`, `base64`, `code`)
pode variar um pouco dependendo da versão da sua Evolution Go. O arquivo `lib/evolution.ts` já
tenta cobrir os formatos mais comuns, mas se o QR code não aparecer ou o status não bater:

1. Abra o Swagger da sua instância: `https://evo.elevai.fun/swagger/index.html`
2. Teste manualmente os 3 endpoints acima com sua API key
3. Compare o JSON retornado com o que `lib/evolution.ts` espera e ajuste os nomes de campo
   se necessário (estão bem comentados no arquivo)

## Estrutura

```
app/
├── connect/[instanceName]/page.tsx   → página que o cliente vê
├── api/evolution/connect/route.ts    → cria instância + retorna QR code
├── api/evolution/status/route.ts     → polling de status
├── layout.tsx
├── page.tsx                          → página inicial (informativa)
└── globals.css                       → visual (mesma paleta do seu dashboard)
lib/
└── evolution.ts                      → toda a comunicação com a Evolution Go
```

## Próximos passos (se quiser evoluir depois)

- Botão de pausar/reativar automação (grava um "enabled" que o n8n consulta)
- Histórico de quando cada cliente conectou (precisaria de um banco, tipo Postgres)
- Trocar `instanceName` na URL por um token único gerado por você, em vez do nome do cliente
