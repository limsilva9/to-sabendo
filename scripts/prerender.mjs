/**
 * Gera versões em HTML puro de cada página, com as notícias já escritas no documento.
 * Assim robôs e assistentes que não executam JavaScript (ChatGPT, buscadores, leitores de link)
 * conseguem ler o conteúdo. Para quem abre no navegador, o app React substitui esse conteúdo.
 * Roda depois do `vite build`, lendo os JSON que o coletor gerou em dist/data.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const DIST = 'dist';
const SITE = (process.env.SITE_URL || 'https://to-sabendo.pages.dev').replace(/\/$/, '');
const read = (p) => {
  const f = join(DIST, 'data', p);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
};
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tz = { timeZone: 'America/Sao_Paulo' };
const dt = (iso) => new Date(iso).toLocaleString('pt-BR', { ...tz, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = (n) => (n === undefined || n === null ? '—' : `${n > 0 ? '+' : ''}${n.toFixed(2).replace('.', ',')}%`);

const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const meta = read('meta.json');
const CATS = (meta?.categories ?? []).length ? meta.categories : null;

// lista de categorias (nome/slug) a partir do código-fonte compartilhado
const catSrc = readFileSync('src/shared/categories.ts', 'utf8');
const categories = [...catSrc.matchAll(/\{ slug: '([^']+)', name: '([^']+)'/g)].map((m) => ({ slug: m[1], name: m[2] }));
const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

function newsList(items, { max = 40, summary = true } = {}) {
  if (!items?.length) return '<p>Nenhuma notícia disponível nesta atualização.</p>';
  return `<ol>${items.slice(0, max).map((i) => `
  <li><article>
    <h3><a href="${esc(i.url)}">${esc(i.title)}</a></h3>
    <p><small>${esc(i.source)} · ${dt(i.publishedAt)}${i.categories?.length ? ` · ${esc(i.categories.map((c) => catName[c] ?? c).join(', '))}` : ''}${i.alsoIn?.length ? ` · também em ${i.alsoIn.length} veículo(s)` : ''}</small></p>
    ${summary && i.summary ? `<p>${esc(i.summary)}</p>` : ''}
  </article></li>`).join('')}</ol>`;
}

function nav() {
  return `<nav><p><a href="/">Sua Dose Diária</a> · <a href="/resumo">Resumo completo</a> · <a href="/agora">Tudo agora</a> · <a href="/viralizou">Viralizou</a> · <a href="/repertorio">Pra render assunto</a> · <a href="/investimentos">Investimentos B3</a> · <a href="/cinema">Cinema e Séries</a> · <a href="/fontes">Fontes</a></p>
<p>Categorias: ${categories.map((c) => `<a href="/categoria/${c.slug}">${esc(c.name)}</a>`).join(' · ')}</p></nav>`;
}

function page(route, title, description, body) {
  const updated = meta?.generatedAt ? `<p><small>Atualizado em ${dt(meta.generatedAt)} (horário de Brasília). Notícias reais coletadas automaticamente de fontes públicas, sem IA. Cada item tem link para a matéria original.</small></p>` : '';
  const html = `<div class="ssr"><header><p><strong>Tô sabendo</strong> — da economia à fofoca, da inteligência artificial aos memes do momento.</p>${nav()}</header><main><h1>${esc(title)}</h1>${updated}${body}</main></div>`;
  const url = `${SITE}${route === '/' ? '/' : route}`;
  let out = template
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title === 'Tô sabendo' ? title : `${title} · Tô sabendo`)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />\n    <link rel="canonical" href="${esc(url)}" />\n    <meta property="og:title" content="${esc(title)}" />\n    <meta property="og:description" content="${esc(description)}" />\n    <meta property="og:url" content="${esc(url)}" />\n    <meta property="og:type" content="website" />\n    <link rel="alternate" type="text/plain" title="Resumo em texto" href="/llms.txt" />`)
    .replace('<noscript>O Tô sabendo precisa de JavaScript para funcionar.</noscript>', '');
  const file = route === '/' ? join(DIST, 'index.html') : join(DIST, `${route.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, out);
  return route;
}

const latest = read('latest.json') ?? [];
const hot = read('hot.json') ?? [];
const trends = read('trends.json');
const market = read('market.json');
const movies = read('movies.json');
const indicators = read('indicators.json');
const routes = [];

function marketBlock(limit = 10) {
  if (!market?.ok) return `<p>${esc(market?.message ?? 'Cotações da B3 indisponíveis.')}</p>`;
  const table = (rows, caption) => `<table><caption>${caption}</caption><thead><tr><th>Ativo</th><th>Nome</th><th>Fechamento</th><th>Variação</th></tr></thead><tbody>${rows.slice(0, limit).map((q) => `<tr><td>${esc(q.t)}</td><td>${esc(q.n)}</td><td>${brl(q.c)}</td><td>${pct(q.ch)}</td></tr>`).join('')}</tbody></table>`;
  const s = market.summary;
  return `<p>Fechamento do pregão de ${esc(market.refDate)} (fonte: ${esc(market.source)}). Volume em ações: ${brl(s.stocksVolume)}; em FIIs: ${brl(s.fiisVolume)}. Ações em alta: ${s.up}; em queda: ${s.down}; estáveis: ${s.unchanged}. Preços de fechamento, não em tempo real. Não é recomendação de investimento.</p>
${table(market.stocks, 'Ações em destaque')}${table(market.fiis, 'FIIs populares (preço da cota)')}${table(market.etfs, 'ETFs')}${table(market.gainers, 'Maiores altas')}${table(market.losers, 'Maiores baixas')}${table(market.fiisMostTraded, 'FIIs mais negociados')}`;
}

function indicatorsBlock() {
  if (!indicators?.items?.length) return '';
  const fmt = (i) => (i.unit === 'R$' ? brl(i.value) : `${String(i.value).replace('.', ',')}${i.unit ? ' ' + i.unit : ''}`);
  return `<h2>Indicadores</h2><ul>${indicators.items.map((i) => `<li>${esc(i.label)}: ${esc(fmt(i))} (ref. ${esc(i.refDate)})${i.change !== undefined ? ` (${pct(i.change)})` : ''} — ${esc(i.source ?? '')}</li>`).join('')}</ul>`;
}

function trendsBlock() {
  if (!trends) return '';
  const g = trends.googleTrends?.ok ? `<h2>Buscas em alta no Brasil (Google Trends)</h2><ol>${trends.googleTrends.items.slice(0, 15).map((t) => `<li>${esc(t.title)}${t.traffic ? ` (${esc(t.traffic)})` : ''}</li>`).join('')}</ol>` : '';
  const w = trends.wikipedia?.ok ? `<h2>Mais lidos da Wikipédia em português</h2><ol>${trends.wikipedia.items.slice(0, 10).map((t) => `<li><a href="${esc(t.url)}">${esc(t.title)}</a> — ${t.views.toLocaleString('pt-BR')} visualizações</li>`).join('')}</ol>` : '';
  const m = trends.music?.ok ? `<h2>Músicas mais tocadas no Brasil (Apple Music)</h2><ol>${trends.music.items.slice(0, 15).map((s) => `<li><a href="${esc(s.url)}">${esc(s.name)}</a> — ${esc(s.artist)}</li>`).join('')}</ol>` : '';
  return g + w + m;
}

function moviesBlock() {
  if (!movies) return '';
  const chart = (c, t) => (c?.ok ? `<h2>${t}</h2><ol>${c.items.map((x) => `<li>${esc(x.title)}${x.subtitle ? ` — ${esc(x.subtitle)}` : ''}${x.weeks ? ` (${x.weeks} semana(s) no ranking)` : ''}</li>`).join('')}</ol><p><small>Fonte: ${esc(c.source)}${c.updated ? `, semana de ${esc(c.updated)}` : ''}</small></p>` : '');
  return chart(movies.netflixTV, 'Top 10 séries na Netflix Brasil') + chart(movies.netflixFilms, 'Top 10 filmes na Netflix Brasil') + chart(movies.appleMovies, 'Filmes em alta no Apple TV Brasil');
}


// Sua Dose Diária (edição mais recente)
const edIndex = read('edicoes/index.json');
const edition = edIndex?.editions?.[0] ? read(`edicoes/${edIndex.editions[0].id}.json`) : null;
function editionBlock(e) {
  if (!e) return '<p>A edição do dia ainda não foi gerada.</p>';
  const secs = [];
  for (const x of e.items) { const s = secs.find((y) => y.t === x.sectionTitle); if (s) s.items.push(x); else secs.push({ t: x.sectionTitle, items: [x] }); }
  const blk = (q, t) => (t ? `<p><strong>${esc(q)}</strong> ${esc(t)}</p>` : '');
  return `<p>${esc(e.title)} de ${esc(e.date.split('-').reverse().join('/'))}: ${e.items.length} acontecimentos, cerca de ${Math.round(e.totalMinutes)} minutos de leitura. Montada sem IA a partir das fontes citadas.</p>` +
    secs.map((s) => `<section><h2>${esc(s.t)}</h2>${s.items.map((x) => `<article><h3><a href="${esc(x.url)}">${esc(x.title)}</a></h3><p>${esc(x.source)} · ${dt(x.publishedAt)}${x.outlets > 1 ? ` · ${x.outlets} veículos noticiaram` : ''}</p>${blk(x.fofoca ? 'Qual é a fofoca?' : 'O que aconteceu?', x.fofoca?.qual ?? x.oQueAconteceu)}${blk('Como começou?', x.fofoca?.comoComecou)}${blk('O que foi confirmado?', x.fofoca?.confirmado)}${blk('Entenda o contexto:', x.contexto)}${blk('Por que isso importa?', x.porQueImporta)}${blk('E eu com isso?', x.eEuComIsso)}${blk('Pra render assunto:', x.praRenderAssunto)}${x.limitation ? `<p><em>${esc(x.limitation)}</em></p>` : ''}</article>`).join('')}</section>`).join('') +
    `<section><h2>Pra render assunto: ${esc(e.render.termo)}</h2><p>${esc(e.render.oQueE)}</p><p>${esc(e.render.curiosidade)}</p></section>`;
}
// Início
routes.push(page('/', 'Sua Dose Diária', 'Tudo o que importa hoje em menos de 10 minutos: do Brasil ao mundo, da economia à fofoca, da IA aos memes.',
  `${editionBlock(edition)}<h2>Bombando agora</h2>${newsList(hot, { max: 15 })}`));
routes.push(page('/agora', 'Tudo agora', 'Notícias do Brasil, do mundo e da internet atualizadas a cada hora.',
  `<h2>Bombando agora</h2>${newsList(hot, { max: 20 })}<h2>Últimas notícias</h2>${newsList(latest, { max: 60 })}${trendsBlock()}`));

// Resumo completo (tudo numa página só)
routes.push(page('/resumo', 'Resumo completo do momento', 'Tudo o que está acontecendo agora numa página só: destaques, notícias por categoria, mercado, tendências, músicas, séries e filmes.',
  `<h2>Bombando agora</h2>${newsList(hot, { max: 15 })}${categories.map((c) => {
    const items = read(`categories/${c.slug}.json`) ?? [];
    return items.length ? `<section><h2>${esc(c.name)}</h2>${newsList(items, { max: 8 })}</section>` : '';
  }).join('')}<h2>Mercado (B3)</h2>${marketBlock(5)}${indicatorsBlock()}${trendsBlock()}${moviesBlock()}`));

routes.push(page('/viralizou', 'Viralizou: o que a internet está falando', 'O que está bombando: buscas em alta, mais lidos, músicas virais, memes, trends e polêmicas.',
  `<h2>Bombando agora</h2>${newsList(hot, { max: 30 })}${trendsBlock()}${['trending-topics', 'reality-shows', 'trends', 'memes', 'polemicas', 'influenciadores', 'produtos-virais', 'girias'].map((s) => {
    const items = read(`categories/${s}.json`) ?? [];
    return items.length ? `<h2>${esc(catName[s])}</h2>${newsList(items, { max: 10 })}` : '';
  }).join('')}`));

routes.push(page('/investimentos', 'Cenário da B3', 'Ações, FIIs e ETFs com preços de fechamento oficiais da B3, maiores altas e baixas e notícias de investimentos.',
  `${marketBlock(20)}${indicatorsBlock()}<h2>Notícias de investimentos</h2>${newsList(read('categories/investimentos.json'), { max: 20 })}`));

routes.push(page('/cinema', 'Cinema e Séries', 'Top 10 da Netflix Brasil, filmes em alta, estreias e notícias de cinema e séries.',
  `${moviesBlock()}<h2>Notícias de cinema e séries</h2>${newsList(read('categories/cinema-series.json'), { max: 30 })}`));

routes.push(page('/fontes', 'Fontes e status', 'Lista das fontes monitoradas pelo Tô sabendo e o status de cada integração.',
  `<ul>${(meta?.sources ?? []).map((s) => `<li>${esc(s.name)} — ${s.ok ? 'funcionando' : `indisponível (${esc(s.error ?? 'erro')})`}</li>`).join('')}</ul>`));

for (const c of categories) {
  const items = read(`categories/${c.slug}.json`) ?? [];
  routes.push(page(`/categoria/${c.slug}`, c.name, `Notícias de ${c.name} atualizadas a cada hora, com link para a fonte original.`, newsList(items, { max: 60 })));
}


// Pra render assunto (biblioteca de repertório, lida do código-fonte)
const concepts = (read('repertorio.json') ?? []).map((c) => ({ termo: c.termo, oQueE: c.oQueE, porQue: c.porQueImporta }));
routes.push(page('/repertorio', 'Pra render assunto', 'Conceitos de economia, política, ciência, tecnologia e cultura explicados em poucas linhas.',
  concepts.map((c) => `<section><h2>${esc(c.termo)}</h2><p>${esc(c.oQueE)}</p><p><strong>Por que importa:</strong> ${esc(c.porQue)}</p></section>`).join('')));
// llms.txt — resumo em texto puro para assistentes de IA
const txtList = (items, max) => items.slice(0, max).map((i) => `- ${i.title} (${i.source}, ${dt(i.publishedAt)}) ${i.url}`).join('\n');
const llms = `# Tô sabendo

> Notícias do Brasil, do mundo e da internet, atualizadas a cada hora a partir de fontes públicas (RSS e APIs gratuitas). Sem IA e sem notícias inventadas: cada item aponta para a matéria original.

Atualizado em: ${meta?.generatedAt ? dt(meta.generatedAt) : '—'} (horário de Brasília)

## Páginas em HTML simples (funcionam sem JavaScript)
- [Sua Dose Diária](${SITE}/): a edição do dia, com contexto e fontes
- [Resumo completo do momento](${SITE}/resumo): destaques, todas as categorias, mercado, tendências, músicas, séries e filmes
- [Tudo agora](${SITE}/agora)
- [Viralizou](${SITE}/viralizou)
- [Pra render assunto](${SITE}/repertorio)
- [Investimentos B3](${SITE}/investimentos)
- [Cinema e Séries](${SITE}/cinema)
${categories.map((c) => `- [${c.name}](${SITE}/categoria/${c.slug})`).join('\n')}

## Dados em JSON
- ${SITE}/data/latest.json (últimas notícias)
- ${SITE}/data/hot.json (bombando agora)
- ${SITE}/data/categories/<categoria>.json
- ${SITE}/data/market.json (B3), ${SITE}/data/trends.json, ${SITE}/data/movies.json

## Sua Dose Diária
${edition ? edition.items.map((x) => `- [${x.sectionTitle}] ${x.title} (${x.source}) ${x.url}`).join('\n') : '—'}

## Bombando agora
${txtList(hot, 20)}

## Últimas notícias
${txtList(latest, 40)}
`;
writeFileSync(join(DIST, 'llms.txt'), llms);

// sitemap
const now = new Date().toISOString();
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${SITE}${r}</loc><lastmod>${now}</lastmod><changefreq>hourly</changefreq></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Pré-renderização: ${routes.length} páginas em HTML, llms.txt e sitemap.xml`);
void CATS;
