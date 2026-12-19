# Diagnóstico técnico — Tô sabendo (19/12/2026)

## Como está hoje
- **Coleta:** GitHub Actions roda de hora em hora (`17 * * * *`): 87 feeds RSS, B3 (COTAHIST), Banco Central, AwesomeAPI, Google Trends, Wikipédia, Apple Music, Netflix Top 10 e iTunes. Os resultados viram arquivos JSON e são publicados no Cloudflare Pages. O histórico de 7 dias é lido de volta do próprio site.
- **App:** React + Vite + Tailwind, PWA, com 11 páginas. Favoritos e preferências ficam no aparelho. O áudio usa Web Speech.
- **Custo:** R$ 0. O repositório é público, então o GitHub Actions é ilimitado. O Cloudflare Pages usa Direct Upload, com ~750 publicações por mês. Não há IA nem chaves pagas.

## Problemas encontrados (medidos nos dados do ar)
| Problema | Causa no código | Evidência |
|---|---|---|
| Caracteres HTML no texto | `decodeEntities` só conhece 13 entidades (falta `&egrave;`, `&ccedil;`…). Há também entidades em dupla codificação | 12 de 400 itens |
| Texto colado ("84 anosA atriz") | `stripHtml` troca tags por espaço, mas o intertítulo do feed vem colado ao parágrafo | Pipoca Moderna, Hugo Gloss |
| Descrições incompletas | `truncate` corta em 260 caracteres no meio da frase; alguns feeds já mandam o texto cortado | 93 de 368 resumos terminam em "…" |
| Tema errado | Classificação só por palavra-chave: "cantora" vira Música, "Elon Musk" vira Tecnologia, "carreira" vira Carreira, "cinema" (sala de casa) vira Cinema | casos citados pela usuária |
| A editoria original não é usada | A URL traz a seção do veículo (`/politica/`, `/famosos/`, `/mercado/`, `/opiniao/`) e é ignorada | 90% das URLs têm seção |
| Repetição entre categorias | Uma notícia recebe todas as categorias que casam | 27 itens em 3 ou mais categorias |
| Mesmo fato em várias matérias | A deduplicação só junta títulos quase iguais; não existe "acontecimento" | — |
| Excesso de fofoca nos destaques | `rankHot` dá bônus a temas "de conversa" sem cota | top 20: 10 de fofoca/realities/influenciadores |
| Opinião misturada com reportagem | Não há tipo de conteúdo | 53 itens de colunas e blogs no feed |
| Página inicial genérica | Feed contínuo, sem edição com começo, meio e fim | — |
| Cinema sem metadados | Netflix vem em inglês e sem capa; o iTunes não separa compra de aluguel; não há TMDB | — |

## Arquitetura proposta (sem IA paga e sem tokens)
1. **Limpeza de texto:** tabela completa de entidades HTML, quebra de blocos e resumo cortado só em fim de frase. Quando o feed manda o texto incompleto, a notícia fica marcada como "resumo parcial".
2. **Classificação em camadas:**
   - editoria da URL (sinal mais forte);
   - classificador **Naive Bayes** treinado a cada execução com as próprias notícias rotuladas pela editoria (supervisão fraca, roda em milissegundos);
   - palavras do título e da descrição;
   - regras de contexto (vida pessoal ≠ Tecnologia; homenagem ≠ Carreira; "sala de cinema" ≠ Cinema; dicas de casa ≠ Brasil).

   Resultado: **uma categoria principal** e no máximo **uma secundária**, só quando a pontuação for próxima.
3. **Entidades:** dicionários de pessoas, empresas, países e instituições, mais nomes próprios extraídos do título. Servem para a busca e para agrupar notícias.
4. **Acontecimentos:** matérias com as mesmas entidades e o mesmo vocabulário, em até 36 h, viram um grupo (`eventId`).
5. **Tipo de conteúdo:** reportagem, opinião, análise, rumor, educativo ou serviço, identificado pela seção da URL e por marcadores no título.
6. **Destaques com cotas:** no máximo 25% de fofoca e entretenimento; opinião fica fora dos destaques.
7. **Edição diária:** montada pelo coletor às 6h (manhã) e às 19h (giro da noite), em 9 seções, com no máximo 10 min de leitura. As edições ficam arquivadas.
8. **Textos de contexto sem inventar:**
   - "O que aconteceu": descrição oficial da fonte.
   - "Contexto", "Por que importa" e "E eu com isso": vêm de uma **biblioteca de conceitos revisada**, ligada por palavras (Selic, IPCA, STF, IA generativa…). Quando não há conceito correspondente, o card mostra "Resumo da fonte" e avisa da limitação.
   - Fofoca: quem está envolvido (entidades), como começou (primeira matéria encontrada, com horário), por que viralizou (buscas em alta e número de veículos) e o que foi confirmado (tipo de conteúdo).

## O que não dá para fazer de graça, ou tem limitação
- **Resumo escrito com as próprias palavras:** exige IA. O app usa a descrição da fonte e a biblioteca de conceitos.
- **JustWatch:** não oferece API pública e os termos proíbem coleta.
- **TMDB:** é gratuito só para uso não comercial e exige uma chave criada pela usuária. Sem ela, não há estreias de cinema com data oficial.
- **Trending Topics do X:** a API é paga.
- **Notificações push:** exigiriam servidor e chaves VAPID. Ficam fora nesta etapa.
- **Áudio em segundo plano no iPhone:** o Safari pausa a síntese de voz quando a tela bloqueia. É uma limitação do sistema.
