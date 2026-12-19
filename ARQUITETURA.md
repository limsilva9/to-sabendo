# Tô sabendo: arquitetura técnica

> Da economia à fofoca, da inteligência artificial aos memes do momento.

PWA de notícias, tendências e cultura digital com **custo operacional zero**:
- sem banco de dados;
- sem servidor próprio;
- sem APIs pagas;
- sem IA generativa e sem consumo de tokens.

---

## 1. Visão geral

```
            ┌───────────────────── GitHub Actions (de hora em hora, minuto 17) ─────────────────────┐
            │                                                                                      │
 RSS (74) ──┤  1. carrega o histórico  ← site publicado (/data/archive/*.json)                     │
 BCB SGS  ──┤  2. baixa os feeds (concorrência 6, 1,2 s por domínio, ETag/304, timeout 15 s)       │
 AwesomeAPI─┤  3. classifica por palavra-chave (determinístico) + abrangência do feed              │
 G. Trends ─┤  4. remove duplicadas (URL canônica + similaridade de título ≥ 0,6 em 48 h)          │
 Wikimedia ─┤  5. grava JSONs estáticos em public/data/                                            │
 HN API   ──┤  6. vite build → dist/                                                               │
 TMDB*    ──┤  7. wrangler pages deploy dist (Direct Upload)                                       │
            └──────────────────────────────────────────────────────────────────────────────────────┘
                                                   │
                                                   ▼
                          Cloudflare Pages (CDN gratuita): HTML/JS/CSS + /data/*.json
                                                   │
                                                   ▼
          PWA (React + TS + Tailwind) no celular: service worker, cache offline,
          localStorage (preferências e favoritos), Web Speech API (áudio)
```
\* TMDB é opcional: só roda se você configurar uma chave gratuita.

**Onde fica o histórico, sem banco de dados?** Cada execução do coletor lê os arquivos `archive/AAAA-MM-DD.json` do **próprio site publicado** (variável `SITE_URL`). Depois mescla esse histórico com as novidades e publica tudo de novo. As notícias não entram no git, então o repositório não cresce a cada hora.

---

## 2. Estrutura de arquivos

```
.
├── .github/workflows/update-news.yml   # cron de hora em hora: coleta → build → deploy
├── index.html                          # shell do PWA (aplica o tema antes de pintar)
├── vite.config.ts                      # Vite + Tailwind v4 + vite-plugin-pwa (manifest + workbox)
├── public/
│   ├── _headers                        # cache do Cloudflare (dados: 5 min; assets: 1 ano)
│   ├── favicon.svg, apple-touch-icon.png, icons/   # ícones (gerados por npm run icons)
│   └── data/                           # ⚠ gerado pelo coletor (fora do git)
│       ├── meta.json                   # data da atualização, status de cada fonte/integração
│       ├── latest.json                 # 400 notícias mais recentes
│       ├── categories/<slug>.json      # até 120 por categoria (26 arquivos)
│       ├── archive/index.json + AAAA-MM-DD.json   # tudo dos últimos 7 dias, por dia
│       ├── indicators.json             # dólar, euro, bitcoin, Selic, CDI, IPCA
│       ├── trends.json                 # Google Trends BR, Wikipédia, Hacker News
│       └── movies.json                 # TMDB (ou aviso de indisponível)
├── scripts/
│   ├── collector/
│   │   ├── index.ts        # orquestrador
│   │   ├── feeds.ts        # lista de fontes RSS (editar aqui para incluir/remover)
│   │   ├── http.ts         # cliente "educado": limites, ETag, charset, retry
│   │   ├── rss.ts          # parser RSS 2.0 / 0.91 / RDF / Atom
│   │   ├── classify.ts     # categorias por palavra-chave (sem IA)
│   │   ├── dedupe.ts       # deduplicação
│   │   ├── indicators.ts   # Banco Central + AwesomeAPI
│   │   ├── trends.ts       # Google Trends, Wikimedia, Hacker News
│   │   ├── movies.ts       # TMDB (opcional)
│   │   └── verify.ts       # npm run verify-sources
│   └── gen-icons.mjs
└── src/
    ├── shared/categories.ts, types.ts   # usados pelo app e pelo coletor
    ├── lib/        data.ts (fetch + cache 5 min), storage.ts, speech.ts, format.ts
    ├── context/    AppContext (tema, interesses, favoritos), PlayerContext (fila de áudio)
    ├── components/ Layout (sidebar, bottom nav, player), StoryDeck, Shelf, NewsCard, Onboarding…
    └── pages/      Home, Category, Explore, Trends, Movies, Listen, Search, Favorites, Settings, Sources
```

---

## 3. Fontes verificadas

Todas foram testadas em **18/12/2026**. As de RSS responderam HTTP 200 com itens do dia. Para testar de novo, rode `npm run verify-sources`. A tela **Fontes e status** do app mostra o estado de cada uma na última coleta.

### Feeds RSS (82, todos em português)

> Atualização: os feeds em inglês foram removidos. Entraram mais portais brasileiros e buscas do **Google Notícias** sobre os assuntos do momento (BBB, realities, viralizou, TikTok, memes, música nova, polêmicas, influenciadores, produtos virais, gírias, séries). Esses itens aparecem com o veículo original e a indicação "via Google Notícias".

| Área | Fontes |
|---|---|
| Geral / Brasil | g1, Agência Brasil, Folha, BBC News Brasil, CNN Brasil, Estadão, Nexo, Metrópoles |
| Política | g1 Política, Folha Poder, Agência Brasil Política, Poder360 |
| Mundo | g1 Mundo, Folha Mundo, Agência Brasil Internacional, BBC News*, The Guardian*, Al Jazeera* |
| Economia / Investimentos / Negócios | g1 Economia, Folha Mercado, Agência Brasil Economia, InfoMoney, Money Times, Exame, g1 Negócios, Meio & Mensagem, Consumidor Moderno |
| Tecnologia e IA | g1 Tecnologia, Tecnoblog, Canaltech, Olhar Digital, Folha Tec, The Verge (IA)*, TechCrunch (IA)* |
| Saúde | g1 Saúde, Folha Equilíbrio e Saúde, Agência Brasil Saúde, Drauzio Varella, Boa Forma |
| Ciência e Espaço | g1 Ciência, Folha Ciência, Revista Pesquisa FAPESP, NASA*, Space.com* |
| Meio Ambiente | Folha Ambiente, Agência Brasil Meio Ambiente, ((o))eco |
| Cultura / Curiosidades | Superinteressante, Folha Ilustrada, Agência Brasil Cultura, g1 Pop & Arte, Catraca Livre, B9 |
| Celebridades / Reality | Hugo Gloss, Quem, gshow, Notícias da TV, Capricho |
| Cinema e Séries | Cinema com Rapadura, Pipoca Moderna, Observatório do Cinema, Variety* |
| Música | POPline, Tenho Mais Discos Que Amigos!, Rolling Stone Brasil |
| Esportes | ge, Folha Esporte, ESPN Brasil |
| Moda / Lifestyle / Viagens | Elle Brasil, Claudia, Viagem e Turismo, g1 Turismo e Viagem, Folha Turismo |
| Memes (internacional) | Know Your Meme* |

\* conteúdo em inglês: aparece com o selo "EN" e o áudio usa uma voz em inglês.

**Testadas e descartadas** (404, 410, 403, redirecionamento ou feed parado): Omelete, Jovem Nerd, Lance, Purepeople, AdoroCinema, UOL Splash, Hypeness, CinePOP, Mega Curioso, Vogue, Terra Diversão, Reddit (bloqueia acesso anônimo), além dos feeds `g1 ciência-e-saúde`, `g1 natureza` e `g1 concursos-e-emprego`, que pararam em 2018 e 2024.

### APIs gratuitas (sem cartão)

| Integração | Uso | Chave? |
|---|---|---|
| Banco Central do Brasil (SGS) | Meta Selic (432), CDI (4389), IPCA 12 m (13522) | Não |
| AwesomeAPI | Dólar, euro e bitcoin em reais | Não |
| B3 — COTAHIST diário (arquivo oficial) | Painel de investimentos: fechamento de todas as ações, FIIs e ETFs, maiores altas e baixas, mais negociados, volume | Não. É baixado uma vez por pregão |
| Google Trends (RSS `trending/rss?geo=BR`) | Buscas em alta no Brasil, com notícias relacionadas | Não |
| Wikimedia Pageviews | Artigos mais lidos da Wikipédia em português (com filtro de conteúdo adulto) | Não (exige User-Agent identificado) |
| Apple Music (RSS oficial `rss.applemarketingtools.com`) | Top 25 músicas mais tocadas no Brasil | Não |
| Google Notícias (RSS público) | Destaques do Brasil, entretenimento e buscas por assuntos em alta | Não (uso via leitor de feed; revise os termos para uso comercial) |
| TMDB | Em cartaz, estreias e em alta (filmes e séries) | Sim, gratuita, uso **não comercial** e atribuição obrigatória |

### O que **não** tem fonte gratuita e autorizada (e como o app lida)

- **Ibovespa e IFIX em tempo real:** não existe API oficial gratuita e sem chave. O painel mostra preços de **fechamento** oficiais da B3 e o BOVA11 (ETF que acompanha o Ibovespa), sempre identificado como ETF. Cotação intradiária exigiria uma chave do brapi.dev, gratuita mas com limite de requisições.
- **Memes, Polêmicas, Produtos virais, Gírias, Influenciadores e Trends:** não há API pública autorizada para esses temas. O Reddit, por exemplo, exige OAuth e bloqueia acesso anônimo. Essas seções juntam **notícias reais** das fontes monitoradas que citam o tema, classificadas por palavra-chave no título. Quando não há nada nos últimos 7 dias, o app diz isso claramente e **não inventa** conteúdo.
- **Trending Topics do X/Twitter:** o X não oferece API gratuita, e copiar dados de sites terceiros violaria os termos de uso. Por isso usamos sinais autorizados: buscas em alta do Google Trends, mais lidos da Wikipédia, notícias "web reage / mais comentado" via Google Notícias e o ranking **Bombando agora**.
- **Bombando agora:** ranking calculado sem IA, a partir de quantos veículos deram a mesma notícia, se ela cita um termo em alta no Google Trends, o tipo de assunto e a recência.

---

## 4. Regras de conteúdo e direitos

- Mostramos apenas **título, resumo curto (até 260 caracteres) e imagem do próprio feed**, sempre com **nome da fonte, horário e link para a matéria original**.
- A deduplicação mantém o crédito das outras fontes ("+2 fontes").
- A classificação é feita por regras fixas e auditáveis em `src/shared/categories.ts`. Nenhum texto é gerado por IA.
- Revise os termos de uso de cada veículo antes de qualquer uso **comercial**. Alguns, como o TMDB, liberam só uso não comercial sem licença.

---

## 5. Cache e controle de limites

| Camada | Mecanismo |
|---|---|
| Coletor → fontes | No máximo 6 conexões simultâneas e 1,2 s entre requisições ao mesmo domínio. Timeout de 15 s, uma nova tentativa só em erro 429 ou 5xx. `If-None-Match`/`If-Modified-Since` (na 2ª execução de teste, 44 dos 96 pedidos voltaram 304). User-Agent identificado |
| Coletor → falhas | Se um feed cair, o histórico dele continua publicado e o status fica vermelho em "Fontes". Se **todos** caírem, a execução falha e o site anterior continua no ar |
| Cloudflare → navegador | `/data/*`: `max-age=300, stale-while-revalidate`. Assets com hash: `immutable` (1 ano) |
| App | Cache em memória de 5 min por arquivo (no máximo 1 requisição a cada 5 min). Service worker `NetworkFirst` (4 s) para dados, que funciona offline com a última versão. Imagens em `CacheFirst` limitadas a 250 itens / 3 dias |
| Volume | Cerca de 1.300 notícias em 7 dias, por volta de 2 MB de JSON no total. A home baixa cerca de 260 KB (≈ 60 KB com gzip/brotli) |

---

## 6. Limitações dos planos gratuitos

Os números abaixo foram conferidos na documentação oficial em 18/12/2026.

| Serviço | Limite gratuito | Impacto no Tô sabendo |
|---|---|---|
| **Cloudflare Pages (Free)** | 500 builds/mês, 1 build por vez, 20.000 arquivos por site, 25 MiB por arquivo, 100 domínios por projeto. Banda de arquivos estáticos não tem limite publicado | Usamos 30 a 70 arquivos. ⚠ A documentação **não esclarece** se o limite de 500 builds vale para *Direct Upload* (`wrangler pages deploy`). Ela fala de builds disparados por Git. Como o build roda no GitHub Actions, e não no Cloudflare, a expectativa é que não conte. **Se contar**, 24 deploys/dia × 31 = 744 > 500. Nesse caso, mude o cron para `17 */2 * * *` (a cada 2 h, 372 por mês) |
| **GitHub Actions** | Repositório **público**: minutos ilimitados nos runners padrão. Privado: US$ 12/mês de cota (≈ 2.000 min em Linux 2-core) | Cada execução leva cerca de 1 a 2 min, ou seja, 750 a 1.500 min/mês. **Use repositório público.** No privado, a cota pode acabar. Sem cartão cadastrado o GitHub só bloqueia, não cobra |
| GitHub: agendamento | Intervalo mínimo de 5 min. Pode atrasar ou ser descartado em horários de pico, principalmente no minuto 0. Em repositório público, o agendamento é **desligado após 60 dias sem atividade** | Rodamos no minuto 17. O workflow faz um commit vazio de "keepalive" quando o último commit tem mais de 50 dias |
| TMDB | Gratuito só para uso não comercial. Atribuição obrigatória ("This product uses the TMDB API but is not endorsed or certified by TMDB") | O texto de atribuição aparece na tela de Cinema quando a integração está ativa |
| Wikimedia | Exige User-Agent com contato. Sem isso, responde 403 | Configure `SITE_URL` (o coletor inclui no User-Agent) ou `COLLECTOR_USER_AGENT` |
| Web Speech API | Gratuita e local, mas as vozes dependem do aparelho. iOS exige toque para iniciar. Alguns navegadores embutidos (apps de redes sociais) não falam | O player avisa quando a voz falha, em vez de pular a fila em silêncio |

**Nada aqui pede cartão de crédito.** Não ative Workers pagos, R2, KV, D1 nem "Pages Functions" em plano pago. O projeto não precisa de nenhum deles.

---

## 7. Passo a passo de publicação

### 7.1. Rodar localmente
```bash
npm install
npm run collect        # baixa as notícias reais para public/data/
npm run dev            # http://localhost:5173
```

### 7.2. GitHub
1. Crie um repositório **público** (ex.: `to-sabendo`) e envie o código:
   ```bash
   git init && git add . && git commit -m "Tô sabendo v1"
   git branch -M main
   git remote add origin https://github.com/<seu-usuario>/to-sabendo.git
   git push -u origin main
   ```

### 7.3. Cloudflare Pages (Direct Upload)
1. Crie uma conta gratuita em dash.cloudflare.com, sem cartão.
2. **Workers & Pages → Create → Pages → Upload assets**. Dê o nome `to-sabendo` e envie qualquer arquivo uma vez para criar o projeto. Ou deixe o primeiro deploy do workflow criar o projeto.
3. Copie o **Account ID**, que fica na barra lateral do painel.
4. **My Profile → API Tokens → Create Token → modelo "Edit Cloudflare Workers"**. Ou crie um token personalizado com a permissão *Account → Cloudflare Pages → Edit*. Copie o token.

### 7.4. Segredos e variáveis no GitHub
Em **Settings → Secrets and variables → Actions**:

| Tipo | Nome | Valor |
|---|---|---|
| Secret | `CLOUDFLARE_API_TOKEN` | token do passo 7.3 |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | Account ID |
| Variable | `SITE_URL` | `https://to-sabendo.pages.dev` (ou seu domínio) |
| Variable (opcional) | `CF_PAGES_PROJECT` | nome do projeto, se não for `to-sabendo` |
| Secret (opcional) | `TMDB_API_KEY` | chave v3 gratuita de themoviedb.org (Settings → API) |

### 7.5. Primeira execução
**Actions → "Atualizar notícias e publicar" → Run workflow.** Em 2 a 3 minutos o site estará em `https://to-sabendo.pages.dev`. A partir daí, roda sozinho de hora em hora.

### 7.6. Instalar no celular
- **Android (Chrome):** abra o site → menu ⋮ → *Instalar app*. Também dá pelo botão em Ajustes.
- **iPhone (Safari):** botão Compartilhar → *Adicionar à Tela de Início*.

### 7.7. Domínio próprio (opcional)
Cloudflare Pages → projeto → *Custom domains*. Depois, atualize a variável `SITE_URL`.

---

## 8. Manutenção

- **Fonte nova:** adicione em `scripts/collector/feeds.ts` e rode `npm run verify-sources`.
- **Categorias e palavras-chave:** ficam em `src/shared/categories.ts`.
- **Fonte quebrada:** aparece em vermelho em `/fontes` e no log do workflow (`⚠ Nome: erro`).
- **Plano B se o Cloudflare passar a contar builds de Direct Upload:** cron a cada 2 h. Outra opção é servir só `/data` de outro lugar com `VITE_DATA_BASE_URL`.


## Regras de relevância (sem IA)
- Ocorrências policiais comuns (feminicídio, homicídio, acidentes locais etc.) só entram se citarem gente famosa, se vários veículos noticiarem o mesmo caso ou se forem matérias de dados e políticas públicas.
- "Celebridades e Fofocas" mostra só notícias que citam famosos conhecidos (lista fixa mais os termos em alta no Google Trends e na Wikipédia). As demais continuam no feed geral.
- Posts de redes sociais que aparecem no Google Notícias (Facebook, Instagram etc.) são descartados.
- Páginas de fofoca do Instagram, como a Choquei, não têm API autorizada. Usamos os portais que cobrem os mesmos assuntos: Leo Dias (Metrópoles), Hugo Gloss, Quem, gshow, OFuxico, Contigo, Splash UOL, Terra, TV Foco e Notícias da TV.

### Classificação por tema (atualizada)
- Uma notícia só entra num tema quando o assunto aparece no texto (título vale 2 pontos, resumo 1, feed dedicado 1; mínimo 2). Notícias de sites de entretenimento só entram em temas como Economia ou Tecnologia com o termo no título e no resumo.
- Brasil e Mundo são o noticiário geral: receitas, fofoca, esporte e afins ficam só nas suas categorias.
- Descartados: ocorrências policiais e acidentes sem pessoa conhecida ou figura nacional, notícias regionais do g1, loterias, horóscopo, ofertas e listas de compras, episódios de podcast e sites fora da lista de veículos conhecidos (no caso do Google Notícias).
- Duplicadas: além de títulos parecidos, junta matérias do mesmo assunto com 3+ palavras relevantes em comum em 24 h e links de redirecionamento.
- Cinema e Séries: Top 10 semanal oficial da Netflix Brasil (arquivo público) e filmes em alta no Apple TV Brasil (RSS público), além das buscas de estreias e lançamentos.

---

## 12. Reformulação (dezembro de 2026)

O diagnóstico que motivou as mudanças está em [DIAGNOSTICO.md](DIAGNOSTICO.md).

### Classificação e qualidade (P1), tudo local e gratuito
- **Editoria original** lida da URL (`scripts/collector/editoria.ts`): tema e tipo de conteúdo (opinião, coluna, análise).
- **Naive Bayes** (`nlp.ts`) treinado a cada execução com as notícias cuja editoria é conhecida (cerca de 650 por rodada). Não usa API e não gasta tokens.
- **Regras de contexto** (`classify.ts > decide`):
  - Música só quando há atividade musical.
  - Vida pessoal de empresário não entra em Tecnologia.
  - Homenagem a artista não entra em Carreira.
  - Casa com sala de cinema não entra em Cinema.
  - Dicas domésticas vão para Lifestyle.
- **Uma categoria principal** e no máximo uma secundária.
- **Tipo de conteúdo:** reportagem, opinião, análise, rumor, educativo ou serviço.
- **Entidades** por dicionário (pessoas, empresas, países, instituições) e **acontecimentos**: matérias diferentes sobre o mesmo fato recebem o mesmo `eventId`.
- **Limpeza de texto:** tabela completa de entidades HTML e resumo cortado só em fim de frase (`partial` quando o veículo mandou o texto já cortado).
- **"Bombando agora" com cotas:** no máximo 25% de fofoca e entretenimento, sem opinião, um item por acontecimento.

### Sua Dose Diária (P2), em `scripts/collector/edition.ts`
- Edição da manhã a partir das 6h e giro da noite a partir das 19h (Brasília). As anteriores ficam em `data/edicoes/` (até 60).
- Seções: Enquanto você dormia, Enquanto isso no Brasil, O mundo não para, De olho na grana, Direto do futuro, A fofoca é a seguinte, A internet surtou, Bora de play e Pra render assunto.
- Limite de tempo de leitura (cerca de 200 palavras por minuto): até 10 min de manhã e cerca de 5 min à noite.
- Os blocos usam só dados verificáveis:
  - "O que aconteceu" é a descrição publicada pela fonte.
  - Contexto, "Por que importa", "E eu com isso" e a curiosidade vêm da biblioteca revisada `src/shared/repertorio.ts`.
  - Na fofoca: horário da primeira matéria, quantos veículos noticiaram e buscas em alta.
- Sem dado suficiente, o bloco é omitido e a limitação aparece na tela.
- Quiz com respostas verificadas: perguntas da biblioteca, maior alta da B3 (COTAHIST) e 1º lugar do Apple Music.

### Navegação e identidade (P3)
- Menu: **Hoje · Explorar · Viralizou · Ouvir · Perfil**. Cinema e Séries fica em destaque dentro de Explorar.
- Paleta: lilás `#DCCBFF`, roxo `#20152F`, lima `#D8F38C` e off-white `#FAF8F2`, com modo claro e escuro.
- Busca por assuntos, pessoas, empresas, países e categorias.

### Cinema e Séries (P4), em `scripts/collector/guide.ts` → `data/cinema.json`
| Fonte | Uso | Condição |
|---|---|---|
| Netflix Top 10 (oficial) | **audiência** semanal no Brasil | arquivo público |
| Apple TV / iTunes (RSS + lookup) | **vendas e aluguéis** (somados), trailer oficial, duração, sinopse em português | gratuito, sem chave; atribuição e link para a Apple |
| TVmaze API | metadados de séries, nota do público, calendário de estreias por plataforma, próximo episódio (Minha lista) | gratuito, sem chave, CC BY-SA, uso comercial permitido com atribuição |

Não implementado, por falta de fonte gratuita e autorizada:
- **JustWatch:** não tem API pública e os termos proíbem coleta automática.
- **Programação dos cinemas brasileiros:** não há fonte sem chave. O TMDB exige chave e só é gratuito para uso não comercial.
- **Rankings separados de aluguel e de compra:** a Apple não publica separado no Brasil.
- **Títulos em português do Top 10 da Netflix:** a Netflix divulga os nomes em inglês.

### Hábitos, áudio e repertório (P5)
- Progresso da edição, histórico, calendário de frequência, retrospectiva semanal, quiz, favoritos, Minha lista e card para compartilhar (gerado no aparelho com canvas). Tudo em `localStorage`, sem conta e sem servidor.
- Áudio: ouvir a edição, boletim por categorias, fila, velocidade, pausar e retomar (retomar recomeça a notícia atual).
  - **iPhone:** a síntese de voz para quando a tela bloqueia. É limitação do iOS e não tem solução gratuita.
- **Notificações push automáticas** não foram implementadas: exigem servidor e chaves VAPID. O app pede permissão só para avisos locais.

### Custos e limites verificados
- **GitHub Actions:** repositório público, minutos ilimitados. O coletor roda de hora em hora (cerca de 8 a 10 min por execução).
- **Cloudflare Pages (plano gratuito):** até 20.000 arquivos por deploy e 25 MiB por arquivo. O app publica cerca de 150 arquivos de dados. O limite de 500 builds por mês vale para builds feitos pelo Cloudflare; aqui o build roda no GitHub e o envio é por upload direto (`wrangler pages deploy`).
- **Nenhuma API paga e nenhum token de IA** durante a atualização: o processamento é feito por regras, Naive Bayes e dicionários.
