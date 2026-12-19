import type { Trends } from '../../src/shared/types';
import { fetchJson, politeFetch } from './http';
import { stripHtml, decodeEntities } from './text';
import { xmlArr, xmlParser, xmlText } from './rss';

// listas de mais vistos costumam ser infladas por robôs em páginas adultas: removemos
const ADULT = /porn|sexo|sexual|xvideos|xnxx|onlyfans|hentai|nud[ea]|er[oó]tic|cameltoe|pênis|penis|vagina|masturba/i;

/** Heurística simples (sem IA) para manter só manchetes em português. */
function looksPortuguese(t: string): boolean {
  const s = ` ${t.toLowerCase()} `;
  if (/[ãõçáéíóúâêô]/.test(s)) return true;
  const pt = [' de ', ' do ', ' da ', ' dos ', ' das ', ' em ', ' no ', ' na ', ' para ', ' com ', ' que ', ' e ', ' um ', ' uma ', ' ao ', ' pelo ', ' pela '];
  const en = [' the ', ' of ', ' and ', ' to ', ' in ', ' on ', ' for ', ' with ', ' is ', ' vs ', ' at '];
  const score = (l: string[]) => l.filter((w) => s.includes(w)).length;
  return score(pt) > score(en);
}

export async function collectTrends(): Promise<Trends> {
  const out: Trends = {
    generatedAt: new Date().toISOString(),
    googleTrends: { ok: false, items: [] },
    wikipedia: { ok: false, items: [] },
    music: { ok: false, items: [] },
  };

  // Google Trends — feed RSS público de buscas em alta no Brasil
  try {
    const r = await politeFetch('https://trends.google.com/trending/rss?geo=BR');
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    const doc = xmlParser.parse(r.text);
    for (const it of xmlArr(doc?.rss?.channel?.item) as Record<string, unknown>[]) {
      const news = xmlArr(it['ht:news_item'] as unknown[]) as Record<string, unknown>[];
      out.googleTrends.items.push({
        title: stripHtml(xmlText(it.title)),
        traffic: xmlText(it['ht:approx_traffic']) || undefined,
        publishedAt: xmlText(it.pubDate) ? new Date(xmlText(it.pubDate)).toISOString() : undefined,
        url: `https://trends.google.com/trending?geo=BR`,
        related: news
          .map((n) => ({ title: decodeEntities(stripHtml(xmlText(n['ht:news_item_title']))), url: xmlText(n['ht:news_item_url']), source: stripHtml(xmlText(n['ht:news_item_source'])) }))
          .filter((n) => n.title && /^https?:/.test(n.url) && looksPortuguese(n.title))
          .slice(0, 3),
      });
    }
    out.googleTrends.ok = out.googleTrends.items.length > 0;
    if (!out.googleTrends.ok) out.googleTrends.message = 'O Google Trends não retornou assuntos nesta atualização.';
  } catch (e) {
    out.googleTrends.message = `Google Trends indisponível no momento (${(e as Error).message}).`;
  }

  // Wikipedia — artigos mais lidos ontem (API pública da Wikimedia)
  try {
    const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const y = d.getUTCFullYear(), m = String(d.getUTCMonth() + 1).padStart(2, '0'), day = String(d.getUTCDate()).padStart(2, '0');
    type W = { items: { articles: { article: string; views: number }[] }[] };
    let data: W | undefined;
    try {
      data = await fetchJson<W>(`https://wikimedia.org/api/rest_v1/metrics/pageviews/top/pt.wikipedia/all-access/${y}/${m}/${day}`);
      out.wikipedia.date = `${y}-${m}-${day}`;
    } catch {
      // o dado de ontem pode ainda não estar pronto: tenta anteontem
      const d2 = new Date(d.getTime() - 24 * 60 * 60 * 1000);
      const y2 = d2.getUTCFullYear(), m2 = String(d2.getUTCMonth() + 1).padStart(2, '0'), day2 = String(d2.getUTCDate()).padStart(2, '0');
      data = await fetchJson<W>(`https://wikimedia.org/api/rest_v1/metrics/pageviews/top/pt.wikipedia/all-access/${y2}/${m2}/${day2}`);
      out.wikipedia.date = `${y2}-${m2}-${day2}`;
    }
    out.wikipedia.items = (data.items[0]?.articles ?? [])
      .filter((a) => !a.article.includes(':') && a.article !== 'Main_Page' && a.article !== '-' && !ADULT.test(a.article))
      .slice(0, 20)
      .map((a) => ({ title: a.article.replace(/_/g, ' '), views: a.views, url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(a.article)}` }));
    out.wikipedia.ok = out.wikipedia.items.length > 0;
  } catch (e) {
    out.wikipedia.message = `Wikipedia indisponível no momento (${(e as Error).message}).`;
  }

  // Apple Music — "Top músicas" do Brasil (RSS oficial e gratuito da Apple, sem chave)
  try {
    type A = { feed: { updated: string; results: { name: string; artistName: string; url: string; artworkUrl100?: string; releaseDate?: string }[] } };
    const data = await fetchJson<A>('https://rss.applemarketingtools.com/api/v2/br/music/most-played/25/songs.json');
    out.music.items = data.feed.results.map((r, k) => ({
      rank: k + 1,
      name: r.name,
      artist: r.artistName,
      url: r.url,
      artwork: r.artworkUrl100?.replace('100x100', '300x300'),
      releaseDate: r.releaseDate,
    }));
    out.music.updated = new Date(data.feed.updated).toISOString();
    out.music.ok = out.music.items.length > 0;
  } catch (e) {
    out.music.message = `Paradas musicais indisponíveis no momento (${(e as Error).message}).`;
  }
  return out;
}
