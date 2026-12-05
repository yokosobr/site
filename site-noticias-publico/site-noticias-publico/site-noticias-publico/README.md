# GameRank Brasil — versão pública premium v2

> **Duas versões, sem misturar.** A versão **privada** continua exatamente
> como está no Muse (artefato `site-de-noticias`, v3) — este projeto **não**
> a altera, substitui nem compartilha. Isto aqui é a **versão pública
> premium v2, separada**, feita para todo mundo usar — e **melhor que a
> privada**, não só igual.

Site de notícias de games estilo SteamDB: ranking ao vivo dos jogos mais
jogados na Steam, notícias, promoções em reais, jogos grátis e bot de
perguntas — com busca, filtros, ordenação, gráficos de jogadores, API
pública em JSON, carregamento rápido, mobile e SEO para o Google.


## Novidades da v4 (2026-12-05, local — ainda não publicada)

- Next.js 14.2.18 → **14.2.35** (último patch 14.2.x, corrige a vulnerabilidade avisada no build).
- Skeletons de carregamento em todas as rotas (`app/loading.tsx`, `ranking`, `promocoes`, `gratis`, `noticias`, `jogo/[slug]`) + estados vazios explicativos em ranking/promoções/grátis/notícias/tendências, com o que fazer.
- Faixa AO VIVO mais clara: "atualizado agora mesmo" nos primeiros segundos, depois "há Xs" / "há Xm", e "atualizando…" no ranking durante o refresh de 60 s.
- Nova seção em `/ranking`: **"🚀 Jogos em alta no Top 100"** — só os jogos que realmente subiram na semana (last_week_rank − rank > 0), com selo de subida.
- Nova seção em `/jogo/[slug]`: **"⚔️ Comparação com o nº 1"** — posição, jogadores agora, pico de hoje e preço do jogo vs. o #1, com % do nº 1.
- SEO: JSON-LD BreadcrumbList em `/ranking`, Open Graph/Twitter no ranking, descrição da home ampliada.
- Imagens: só o `GameImage` renderiza `<img>` em todo o projeto; o fallback (capsule → header → letra do jogo) continua intacto. `vercel.json` cron diário `0 12 * * *` inalterado.
- Build: 16/16 páginas, JS inicial da home 92,2 kB (< 95 kB).

## Melhorias da v2 pública sobre a privada v3

Tudo o que a privada tem, **mais**:

| Área | Privada v3 | Pública premium v2 |
| --- | --- | --- |
| Busca | não tinha | Busca por nome no ranking ao vivo (`/api/search?q=`) + busca no cabeçalho da seção, com atualização a cada 60 s |
| Filtros | não tinha | Chips Todos / Grátis / Em promoção / Em alta (Top 25), horizontais no celular |
| Ordenação | só a ordem oficial | Agora / Pico hoje / Subida (posição ganha na semana) |
| Ranking | Top 25, só jogadores agora | Top 100, com jogadores agora **e pico de hoje**, preço em BRL, #1 em dourado, link para a página do jogo |
| Gráficos | não tinha | Sparkline de 24h no Top 10 + gráfico grande na página do jogo (abas 24h/7d/30d) + `/api/history` — sem inventar histórico: sem pontos salvos, mostra só ao vivo + pico |
| Hero #1 | não tinha | Hero do jogo nº 1 com capa, jogadores, pico e gráfico + faixa **AO VIVO** (total do Top 25, “atualizado há Xs”, contagem para a próxima atualização) |
| Páginas | uma só | URLs limpas: `/ranking`, `/promocoes`, `/gratis`, `/noticias`, `/jogo/<slug>` — cada uma com título/meta próprios |
| Notícias | lista simples | 1 notícia em destaque + grade de 3 colunas, com fonte e data, link externo para a matéria original |
| Promoções | lista de 10 | Cartões com preço antigo riscado, preço novo em BRL, selo de desconto e links Steam / Instant Gaming / Nuuvem por jogo |
| Bot | só flutuante | **Inline na página + flutuante**, em PT-BR, com sugestões clicáveis; responde só com dados reais do site, nunca inventa números |
| API pública | não tinha | JSON v2: `/api/ranking`, `/api/promotions`, `/api/news`, `/api/free` (+ `/api/search`, `/api/history`), envelope `{version:"v2", updated_at, stale, source, data}`, erros padronizados, CORS aberto, rate-limit simples |
| SEO | básico | Meta por página (pt-BR), canonical + hreflang, Open Graph/Twitter, JSON-LD (WebSite + SearchAction, ItemList do ranking, NewsArticle), `/sitemap.xml` e `/robots.txt` (libera as páginas, bloqueia `/api/`) |
| Performance | — | Cache ranking 60 s / notícias e promoções 15 min, capas `capsule_616x353` lazy com tamanho fixo (sem deslocamento de layout), JS inicial ~91 kB |
| Tipografia | padrão | **Nível app de iPhone**: Inter (corpo) + Sora (títulos) via `next/font` (hospedadas junto com o site), antialiasing, pesos 400–800, hierarquia clara, números tabulares/mono, alto contraste |
| Identidade | — | Própria: fundo `#0B0F16`, superfície `#121826`, ciano `#22D3EE`, dourado `#F5B301` para o #1, vermelho `#FF3B30` só no selo AO VIVO, verde Steam só nos selos de desconto |
| Mobile | — | Mobile-first: hero empilhado, ranking vira cartões, busca fixa, chips horizontais, sem rolagem horizontal escondida |

## Modelo (estrutura e UX, não marca)

A estrutura segue os padrões comprovados dos sites famosos da área —
**mas feita do nosso jeito, com identidade visual, cores, textos e
acabamento próprios, não um clone**. Nada de copiar marca, logo, nome,
cores de marca, layout proprietário, texto ou imagens com direitos
autorais de SteamDB, IGN ou PC Gamer — só a estrutura e a UX comprovadas
servem de base, e o resto é nosso:

| Padrão seguido | De onde vem | Como aparece aqui |
| --- | --- | --- |
| Tabela de ranking: posição, jogo, jogadores agora, pico, preço | SteamDB / Steam Charts | Top 25/100 em `GameSearch.tsx`, com busca, filtros e ordenação |
| Gráfico de jogadores + histórico por jogo | SteamDB (charts) | `Sparkline.tsx` + `GameChart.tsx` + `/api/history?appid=N` (SVG, sem dependência) |
| Lista de notícias com fonte e data, link para o original | IGN / PC Gamer | Seção Notícias (destaque + grade), só título + resumo curto + link |
| Grade de promoções com preço antigo riscado, preço novo e % | Steam / IGN / PC Gamer (deals) | Seção Promoções, preços em BRL da Store API |
| Grade de jogos grátis / em alta | Steam (Free to Play) | Seções Grátis para sempre e Grátis em alta |
| Barra superior fixa com seções + atalhos de lojas | IGN / PC Gamer | Topo com Ranking, Promoções, Grátis, Notícias, API + Instant Gaming e Nuuvem |

As nossas seções e o layout base continuam os da versão privada — o que
mudou foi o acabamento premium, a busca, os filtros, os gráficos e a API.
As imagens são só as capas oficiais dos jogos vindas da CDN da Steam
(`shared.akamai.steamstatic.com`), que são os dados do jogo em si.

## O que já está pronto

- Projeto Next.js 14 (App Router, TypeScript) completo em
  `~/workspace/site-noticias-publico/`, pronto para a Vercel
  (`vercel.json` com cron de 5 min para aquecer `/api/ranking`).
- Todas as seções da v3: Top 25, Notícias, Promoções, Grátis para sempre,
  Grátis em alta, bot “Pergunte ao bot”, atalhos Instant Gaming e Nuuvem.
- **Fonte dos dados: só a API oficial da Steam.** Nada de scraping do
  SteamDB — ele bloqueia leitura automatizada com Cloudflare, e os mesmos
  dados existem na Steam (ver `lib/steam.ts`):
  - `ISteamChartsService/GetMostPlayedGames/v1/` (sem chave — ranking)
  - `ISteamChartsService/GetGamesByConcurrentPlayers/v1/` (sem chave — ao vivo)
  - `ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=N` (sem chave — por jogo)
  - `store.steampowered.com/api/appdetails` (nomes, preços BRL, `is_free`)
  - `store.steampowered.com/api/featuredcategories?cc=br` (promoções em destaque)
  - Notícias: RSS público da IGN Brasil (`br.ign.com/feed.xml`, com
    fallback) e da PC Gamer (`pcgamer.com/rss/`, com fallback).
- **Comportamento comprovado da Store API (testado em 2026-12-05):**
  vários appids + `filters=basic,price_overview` → HTTP 400; vários
  appids + `filters=price_overview` → 200 mas `data: []`; **um appid por
  vez + `filters=basic,price_overview` → 200 com os dados completos**.
  Por isso a hidratação é feita um appid por vez, em grupos paralelos
  de 8, com retry — e o ranking nunca é descartado se um jogo falhar
  (vira `app/{appid}`). `ISteamApps/GetAppList/v2` foi testado e devolve
  404 nesta rede, então **não** é usado como fonte de nomes.

## API pública (JSON v2)

Sem chave para leitura, CORS aberto, `Cache-Control: public, max-age=60`,
rate-limit simples (60 req/min por IP). Envelope:

```json
{ "version": "v2", "updated_at": "2026-12-05T04:27:31Z", "stale": false,
  "source": "steam-web-api (ISteamChartsService)", "data": [ ... ] }
```

| Rota | Parâmetros | Padrão / máximo |
| --- | --- | --- |
| `GET /api/ranking` | `limit`, `sort=current\|peak` | 25 / 100 |
| `GET /api/promotions` | `limit`, `min_discount` (0–90) | 10 / 50 |
| `GET /api/news` | `limit`, `source=ign-brasil\|pc-gamer` | 20 / 50 |
| `GET /api/free` | `limit`, `mode=forever\|trending` | 18 / 50 |
| `GET /api/search` | `q` ou `appid` | — |
| `GET /api/history` | `appid` | — |

Objeto de jogo: `rank, appid, name, slug, image, url, is_free,
price {cents, formatted, initial_cents, discount_pct},
players {current, peak_24h, last_week_rank}`.
Erros no mesmo envelope: `400 INVALID_PARAM`, `404 NOT_FOUND`,
`405 METHOD_NOT_ALLOWED`, `429 RATE_LIMITED`, `502 UPSTREAM_UNAVAILABLE`
(serve dado antigo, `Retry-After: 60`), `503 WARMING_UP`. Nunca 500 com
stack trace, nunca página em branco se a Steam falhar.

## O que NÃO foi feito

- ❌ **Nada publicado.** Nenhum deploy, nenhum domínio comprado.
- ❌ **Nenhuma conta criada** (Vercel, Steam, Google ou outra).
- ❌ A versão privada no Muse **não foi alterada nem compartilhada**
  (compartilhar artefatos com servidor está desativado no Muse).
- ❌ Nenhuma chave/segredo no repositório (`.env` está no `.gitignore`;
  só existe `.env.example`).
- ⚠️ **Histórico permanente ainda não existe**: o gráfico/histórico é de
  curto prazo e em memória — numa função serverless ele recomeça quando a
  instância é reciclada. Para 30/90 dias estilo SteamDB, ligar Vercel KV /
  Upstash Redis e ler dele em `/api/history` (o ponto de troca está
  comentado em `lib/history.ts`). As abas 7d/30d da página do jogo dizem
  isso abertamente, sem inventar dados.

## O que ainda precisa do Lucas

1. **Criar uma conta na Vercel** (grátis) em <https://vercel.com/signup>
   — pode entrar com GitHub, GitLab ou Bitbucket.
2. **Subir este projeto para um repositório** (GitHub) — ou importar a
   pasta direto na Vercel (`Add New → Project → Import`).
3. **Chave da Steam (opcional, mas recomendada)**: criar uma grátis em
   <https://steamcommunity.com/dev/apikey> e colocar como variável de
   ambiente na Vercel (`STEAM_API_KEY`). Sem ela o site funciona igual
   com os endpoints sem chave; com ela, os números ao vivo têm mais uma
   fonte. **Nunca colar a chave aqui no chat nem no código.**
4. **Definir `SITE_URL`** na Vercel com o domínio final (ex.:
   `https://www.seusite.com.br`) — é ele que vai para o canonical, o
   sitemap e o JSON-LD.
5. **Deploy**: na Vercel, `Import Project → Deploy`. O domínio provisório
   será algo como `site-noticias-publico.vercel.app`.
6. **Aprovar a publicação**: só depois do Lucas ver o site no ar e dizer
   “pode publicar” é que se divulga o link.
7. **Domínio próprio (opcional)**: comprar um domínio e ligar em
   Vercel → Project → Settings → Domains.
8. **Google Search Console (para aparecer no Google)**:
   - Criar a propriedade com o domínio final em
     <https://search.google.com/search-console>
   - Verificar a propriedade (o método por DNS é o mais simples na Vercel)
   - Enviar o sitemap: `https://site-noticias-publico.vercel.app/sitemap.xml`

### Alternativa: Railway

Se preferir a Railway em vez da Vercel: criar o projeto, ligar o mesmo
repositório, definir `STEAM_API_KEY` e `SITE_URL` nas variáveis e fazer
o deploy (`railway up` ou pelo painel). O código é Next.js padrão e
funciona nas duas — a Vercel é a recomendada porque o cron e o cache já
estão configurados em `vercel.json`.

## Rodar localmente

```bash
cd site-noticias-publico
cp .env.example .env.local   # opcional; preencha STEAM_API_KEY e SITE_URL se tiver
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # versão de produção local
```

## Estrutura

```text
site-noticias-publico/
├── app/
│   ├── layout.tsx            # SEO global: meta, canonical, hreflang,
│   │                         # Open Graph/Twitter, JSON-LD WebSite+SearchAction,
│   │                         # fontes Inter + Sora (next/font, auto-hospedadas)
│   ├── page.tsx              # Home: Hero #1, faixa AO VIVO, ranking,
│   │                         # promoções, grátis, notícias, bot, API
│   ├── ranking/page.tsx      # /ranking — Top 100 + JSON-LD ItemList
│   ├── promocoes/page.tsx    # /promocoes
│   ├── gratis/page.tsx       # /gratis — sempre + em alta
│   ├── noticias/page.tsx     # /noticias — JSON-LD NewsArticle
│   ├── jogo/[slug]/page.tsx  # /jogo/<slug> — gráfico 24h/7d/30d
│   ├── globals.css           # identidade própria + tipografia nível iPhone
│   ├── sitemap.ts            # /sitemap.xml (URLs limpas)
│   ├── robots.ts             # /robots.txt (libera páginas, bloqueia /api/)
│   └── api/
│       ├── ranking/route.ts  # GET /api/ranking (?sort=current|peak)
│       ├── promotions/route.ts
│       ├── news/route.ts     # (?source=ign-brasil|pc-gamer)
│       ├── free/route.ts     # (?mode=forever|trending)
│       ├── search/route.ts   # (?q= / ?appid=)
│       └── history/route.ts  # (?appid=, curto prazo, em memória)
├── components/
│   ├── GameSearch.tsx        # busca + filtros + ordenação + ranking
│   ├── Sparkline.tsx         # mini-gráfico 24h do Top 10
│   ├── PlayerChart.tsx       # gráfico do jogo nº 1
│   ├── GameChart.tsx         # gráfico grande 24h/7d/30d da página do jogo
│   ├── LiveStrip.tsx         # faixa AO VIVO + contagem regressiva
│   ├── Sections.tsx          # PromoGrid, FreeGrid, NewsGrid
│   └── ChatBot.tsx           # bot PT-BR, inline + flutuante, sugestões
├── lib/
│   ├── steam.ts              # só API oficial da Steam (sem scraping)
│   ├── news.ts               # RSS IGN Brasil + PC Gamer (cache 15 min)
│   ├── api.ts                # envelope v2, erros, rate-limit, guard
│   ├── rate-limit.ts         # 60 req/min por IP (API pública)
│   ├── types.ts  cache.ts  history.ts
├── .env.example  .gitignore  next.config.mjs  package.json
├── tsconfig.json  vercel.json  README.md
└── (gerado no deploy: node_modules/, .next/ — não versionar)
```

## Verificação (feita em 2026-12-05, antes de entregar)

- `npm run typecheck` — **ok, sem erros**.
- `npm run build` — **ok**. Rotas geradas: `/`, `/ranking`,
  `/promocoes`, `/gratis`, `/noticias`, `/jogo/[slug]`,
  `/api/ranking`, `/api/promotions`, `/api/news`, `/api/free`,
  `/api/search`, `/api/history`, `/sitemap.xml`, `/robots.txt`.
  JS inicial ~91 kB.
- Servidor de produção local (`npm start`, porta 3101) testado contra a
  Steam ao vivo:
  - `/api/ranking?limit=3` — **ok**: `#1 Counter-Strike 2`, 527.911
    jogadores, pico 1.228.342, `is_free: true`, envelope v2, `stale: false`.
  - `/api/ranking?sort=peak` — **ok**.
  - `/api/promotions?limit=3` — **ok**: Red Dead Redemption 2,
    R$ 74,97 (era R$ 299,90, −75%); Resident Evil 4, R$ 42,25 (−75%).
  - `/api/news?limit=3` — **ok**: PC Gamer (The Game Awards).
  - `/api/free` e `/api/free?mode=trending` — **ok**: CS2 em #1.
  - `/api/search?q=counter` — **ok**: 1 resultado, Counter-Strike 2.
  - `/api/ranking?limit=0` — **ok**: erro `400 INVALID_PARAM` no
    envelope v2.
  - `/api/history?appid=730` — **ok**: 1 ponto coletado, sem inventar.
  - `/sitemap.xml` — **ok**: URLs limpas (`/`, `/ranking`,
    `/promocoes`, `/gratis`, `/noticias`).
  - `/robots.txt` — **ok**: libera as páginas, `Disallow: /api/`.
  - Páginas `/`, `/ranking`, `/promocoes`, `/gratis`, `/noticias`,
    `/jogo/counter-strike-2` — **todas HTTP 200**.
- Correções aplicadas durante a verificação: (1) a hidratação de nomes
  por lote falhava e devolvia “Steam App 730” — trocada para um appid por
  vez, e os nomes passaram a resolver; (2) um servidor antigo ficou no ar
  na porta 3100 durante um teste e servia o build velho — parado antes do
  teste final; (3) o envelope da API de histórico foi alinhado
  (`data.points`).
- Servidor de teste parado ao final; nada ficou rodando.

## Atualização 2026-12-05 — GameRank Brasil
- Rebrand: o site passa a se chamar **GameRank Brasil** em título, metadados, Open Graph, cabeçalho e rodapé. A URL continua `https://site-noticias-publico.vercel.app/`.
- Seções novas na home: **Em alta** (quem mais subiu vs. semana passada, `last_week_rank` da API oficial) e **Lançamentos e em destaque** (`featuredcategories`: `new_releases` + `top_sellers`).
- Imagens: capas `capsule_616x353` — o tamanho `460x215` passou a dar 404 na Steam (verificado 2026-12-05).
- Cron Vercel Hobby: 1x por dia (`0 12 * * *` em `vercel.json`).
