# tô sabendo.

**Da economia à fofoca, da inteligência artificial aos memes do momento.**

Tudo o que acontece no Brasil, no mundo e na internet em um só lugar. São notícias atualizadas, tendências, curiosidades e entretenimento para ler, ouvir e entender, do seu jeito. Porque estar informado não precisa ser chato.

- PWA instalável (Android e iOS), feito com React, TypeScript e Tailwind CSS
- 74 fontes RSS verificadas e 6 APIs gratuitas, com atualização automática de hora em hora
- 26 categorias, filtros Brasil/Mundo/Todos, busca nos últimos 7 dias
- Carrossel informativo, prateleiras por interesse, área de tendências e memes, cinema e séries
- Áudio com a Web Speech API, favoritos e preferências salvos no aparelho, modo claro e escuro
- Custo zero: sem banco de dados, sem servidor, sem IA e sem APIs pagas

## Começar

```bash
npm install
npm run collect   # coleta notícias reais para public/data/
npm run dev       # http://localhost:5173
```

| Script | O que faz |
|---|---|
| `npm run collect` | Coletor: RSS + indicadores + tendências → JSON |
| `npm run verify-sources` | Testa todas as fontes configuradas |
| `npm run build` | Checagem de tipos e build de produção em `dist/` |
| `npm run icons` | Regenera os ícones PNG a partir de `public/favicon.svg` |

A arquitetura, as fontes, os limites gratuitos e o passo a passo de publicação no GitHub e no Cloudflare Pages estão em **[ARQUITETURA.md](ARQUITETURA.md)**.
