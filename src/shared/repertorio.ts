/**
 * Biblioteca de repertório — conteúdo EDUCATIVO, escrito e revisado previamente (não é gerado por IA na hora).
 * Só traz fatos estáveis e conceitos; nada de números do dia (esses vêm das fontes).
 * Usada para: "Entenda o contexto", "Por que isso importa?", "E eu com isso?", área Pra Render Assunto e quiz.
 * Para revisar/editar: altere os textos abaixo; o coletor e o app passam a usar a nova versão no próximo deploy.
 */
export interface Concept {
  id: string;
  termo: string;
  tema: 'economia' | 'politica' | 'tecnologia' | 'ciencia' | 'mundo' | 'cultura' | 'internet' | 'sociedade';
  /** termos (sem acento, minúsculas) que ligam uma notícia a este conceito */
  match: string[];
  oQueE: string;
  porQueImporta: string;
  eEuComIsso: string;
  curiosidade: string;
  quiz: { pergunta: string; opcoes: [string, string, string]; resposta: 0 | 1 | 2; explicacao: string };
}

export const REPERTORIO: Concept[] = [
  {
    id: 'selic', termo: 'Selic', tema: 'economia', match: ['selic', 'copom', 'taxa basica de juros', 'taxa de juros'],
    oQueE: 'A Selic é a taxa básica de juros do Brasil. Ela é definida pelo Copom, o comitê de política monetária do Banco Central, que se reúne oito vezes por ano.',
    porQueImporta: 'É a principal ferramenta do Banco Central para controlar a inflação: juros mais altos encarecem o crédito e esfriam o consumo; juros mais baixos fazem o contrário.',
    eEuComIsso: 'Ela influencia o custo de financiamentos, empréstimos e cartão, e o rendimento de aplicações de renda fixa, como Tesouro Selic, CDB e poupança.',
    curiosidade: 'O nome vem de Sistema Especial de Liquidação e de Custódia, o sistema onde são negociados os títulos públicos federais.',
    quiz: { pergunta: 'Quem define a taxa Selic?', opcoes: ['O Congresso Nacional', 'O Copom, do Banco Central', 'O Ministério da Fazenda'], resposta: 1, explicacao: 'A Selic é definida pelo Copom, comitê do Banco Central, em reuniões periódicas.' },
  },
  {
    id: 'ipca', termo: 'IPCA (inflação)', tema: 'economia', match: ['ipca', 'inflacao', 'ipca-15', 'custo de vida'],
    oQueE: 'O IPCA é o índice oficial de inflação do Brasil, calculado pelo IBGE. Ele mede a variação de preços de uma cesta de produtos e serviços consumidos pelas famílias.',
    porQueImporta: 'O governo tem uma meta de inflação, e o Banco Central ajusta os juros para tentar mantê-la dentro dessa meta.',
    eEuComIsso: 'Inflação alta corrói o poder de compra: o mesmo salário compra menos. Muitos reajustes, como aluguéis e aplicações atreladas à inflação, usam índices de preços.',
    curiosidade: 'IPCA significa Índice Nacional de Preços ao Consumidor Amplo.',
    quiz: { pergunta: 'Qual instituição calcula o IPCA?', opcoes: ['IBGE', 'Banco Central', 'Receita Federal'], resposta: 0, explicacao: 'O IPCA é calculado e divulgado mensalmente pelo IBGE.' },
  },
  {
    id: 'pib', termo: 'PIB', tema: 'economia', match: ['pib', 'produto interno bruto', 'crescimento economico', 'recessao'],
    oQueE: 'O PIB (Produto Interno Bruto) é a soma de todos os bens e serviços finais produzidos num país em um período. No Brasil, é calculado pelo IBGE.',
    porQueImporta: 'É o termômetro mais usado da atividade econômica. Dois trimestres seguidos de queda costumam ser chamados de "recessão técnica".',
    eEuComIsso: 'Economia crescendo tende a gerar mais empregos e renda; economia encolhendo costuma significar demissões e menos investimento.',
    curiosidade: 'O PIB mede produção, não bem-estar: uma reconstrução após um desastre, por exemplo, aumenta o PIB.',
    quiz: { pergunta: 'O que costuma ser chamado de "recessão técnica"?', opcoes: ['Inflação acima da meta', 'Dois trimestres seguidos de queda do PIB', 'Dólar acima de R$ 6'], resposta: 1, explicacao: 'O termo é usado quando o PIB cai em dois trimestres consecutivos.' },
  },
  {
    id: 'cambio', termo: 'Dólar e câmbio', tema: 'economia', match: ['dolar', 'cambio', 'real se valoriza', 'real se desvaloriza', 'moeda americana'],
    oQueE: 'O câmbio é o preço de uma moeda em relação a outra. No Brasil o câmbio é flutuante: o valor do dólar sobe e desce conforme a oferta e a procura.',
    porQueImporta: 'O dólar afeta o preço de produtos importados, combustíveis, eletrônicos e de alimentos cotados no mercado internacional.',
    eEuComIsso: 'Dólar alto encarece viagens internacionais, compras em sites estrangeiros e pode pressionar a inflação. Dólar baixo faz o contrário.',
    curiosidade: 'O "dólar comercial" é o usado por empresas e bancos; o "dólar turismo", para viajantes, costuma ser mais caro.',
    quiz: { pergunta: 'Que tipo de câmbio o Brasil adota?', opcoes: ['Fixo', 'Flutuante', 'Atrelado ao euro'], resposta: 1, explicacao: 'O Brasil adota câmbio flutuante: o preço varia conforme oferta e procura.' },
  },
  {
    id: 'ibovespa', termo: 'Ibovespa', tema: 'economia', match: ['ibovespa', 'bolsa de valores', 'b3', 'acoes'],
    oQueE: 'O Ibovespa é o principal índice da bolsa brasileira, a B3. Ele acompanha o desempenho de uma carteira com as ações mais negociadas.',
    porQueImporta: 'É usado como termômetro do humor dos investidores com as empresas e com a economia do país.',
    eEuComIsso: 'Mesmo quem não investe em ações sente efeitos indiretos: fundos de previdência e muitos fundos de investimento aplicam parte do dinheiro em bolsa.',
    curiosidade: 'Existe um ETF, o BOVA11, que replica o Ibovespa e pode ser comprado como uma ação.',
    quiz: { pergunta: 'O que o Ibovespa mede?', opcoes: ['A inflação dos alimentos', 'O desempenho das ações mais negociadas da B3', 'A cotação do dólar'], resposta: 1, explicacao: 'O Ibovespa é o índice das ações mais negociadas da bolsa brasileira.' },
  },
  {
    id: 'cdi', termo: 'CDI', tema: 'economia', match: ['cdi', 'renda fixa', 'cdb', 'tesouro direto', 'tesouro selic'],
    oQueE: 'O CDI é a taxa dos empréstimos de curtíssimo prazo entre bancos. Ela anda quase colada na Selic.',
    porQueImporta: 'É a referência de rentabilidade da maioria das aplicações de renda fixa no Brasil.',
    eEuComIsso: 'Quando um investimento promete "100% do CDI", ele acompanha essa taxa. Comparar aplicações pelo percentual do CDI ajuda a escolher.',
    curiosidade: 'CDI significa Certificado de Depósito Interbancário.',
    quiz: { pergunta: 'Um CDB que paga "100% do CDI" acompanha qual taxa?', opcoes: ['A taxa dos empréstimos entre bancos', 'A inflação', 'O dólar'], resposta: 0, explicacao: 'O CDI é a taxa dos empréstimos de curto prazo entre bancos, próxima da Selic.' },
  },
  {
    id: 'fii', termo: 'Fundos imobiliários (FIIs)', tema: 'economia', match: ['fii', 'fiis', 'fundos imobiliarios', 'fundo imobiliario'],
    oQueE: 'FIIs são fundos que investem em imóveis (galpões, shoppings, escritórios) ou em títulos ligados ao setor. As cotas são negociadas na bolsa.',
    porQueImporta: 'São uma forma de investir no mercado imobiliário com pouco dinheiro, recebendo parte dos aluguéis.',
    eEuComIsso: 'Os rendimentos mensais distribuídos a pessoas físicas costumam ser isentos de IR, dentro das regras da lei; o preço da cota, porém, sobe e desce.',
    curiosidade: 'Pela regra, os FIIs precisam distribuir ao menos 95% do lucro apurado a cada semestre.',
    quiz: { pergunta: 'Onde são negociadas as cotas de FIIs?', opcoes: ['Em cartórios', 'Na bolsa de valores', 'Apenas no banco que criou o fundo'], resposta: 1, explicacao: 'As cotas de FIIs são negociadas na B3, como ações.' },
  },
  {
    id: 'reforma-tributaria', termo: 'Reforma tributária', tema: 'economia', match: ['reforma tributaria', 'ibs', 'cbs', 'imposto seletivo', 'iva'],
    oQueE: 'A reforma tributária do consumo substitui cinco tributos (PIS, Cofins, IPI, ICMS e ISS) por um IVA dual: a CBS (federal) e o IBS (estados e municípios), além de um imposto seletivo.',
    porQueImporta: 'Muda a forma como bens e serviços são tributados no país, com uma transição gradual ao longo de vários anos.',
    eEuComIsso: 'Os preços podem mudar conforme o setor. A reforma também prevê "cashback" de imposto para famílias de baixa renda.',
    curiosidade: 'IVA quer dizer Imposto sobre Valor Agregado, modelo usado em mais de 170 países.',
    quiz: { pergunta: 'Quais tributos formam o IVA dual brasileiro?', opcoes: ['IR e IOF', 'CBS e IBS', 'ICMS e IPTU'], resposta: 1, explicacao: 'O IVA dual é formado pela CBS, federal, e pelo IBS, de estados e municípios.' },
  },
  {
    id: 'divida-publica', termo: 'Dívida e contas públicas', tema: 'economia', match: ['divida publica', 'arcabouco', 'deficit', 'superavit', 'contas publicas', 'meta fiscal', 'orcamento'],
    oQueE: 'O governo tem déficit quando gasta mais do que arrecada. O arcabouço fiscal é a regra que limita o crescimento dos gastos e define metas para as contas públicas.',
    porQueImporta: 'Contas desequilibradas aumentam a dívida pública, e o mercado passa a cobrar juros maiores para financiar o governo.',
    eEuComIsso: 'A percepção sobre as contas públicas influencia juros, dólar e inflação, que chegam ao seu bolso.',
    curiosidade: '"Resultado primário" é a conta do governo sem incluir os juros da dívida.',
    quiz: { pergunta: 'O que significa déficit nas contas do governo?', opcoes: ['Gastar mais do que arrecada', 'Arrecadar mais do que gasta', 'Imprimir dinheiro'], resposta: 0, explicacao: 'Déficit ocorre quando as despesas superam as receitas.' },
  },
  {
    id: 'pix', termo: 'Pix', tema: 'economia', match: ['pix'],
    oQueE: 'O Pix é o sistema de pagamentos instantâneos criado pelo Banco Central e lançado em novembro de 2020.',
    porQueImporta: 'Tornou-se o meio de pagamento mais usado do país e mudou a relação dos brasileiros com bancos, dinheiro em espécie e boletos.',
    eEuComIsso: 'Mudanças de regras do Pix, como limites noturnos e mecanismos contra golpes, afetam diretamente o seu dia a dia.',
    curiosidade: 'Para pessoas físicas, as transferências via Pix são gratuitas na regra geral do Banco Central.',
    quiz: { pergunta: 'Quem criou o Pix?', opcoes: ['A Febraban', 'O Banco Central', 'A Caixa'], resposta: 1, explicacao: 'O Pix foi criado e é gerido pelo Banco Central do Brasil.' },
  },
  {
    id: 'fed', termo: 'Fed (banco central dos EUA)', tema: 'mundo', match: ['fed', 'federal reserve', 'banco central americano', 'powell'],
    oQueE: 'O Fed (Federal Reserve) é o banco central dos Estados Unidos. Ele define os juros básicos da maior economia do mundo.',
    porQueImporta: 'Juros altos nos EUA atraem dinheiro para títulos americanos e podem tirar investimentos de países emergentes, como o Brasil.',
    eEuComIsso: 'Decisões do Fed costumam mexer no dólar e na bolsa brasileira no mesmo dia.',
    curiosidade: 'O comitê do Fed que decide os juros se chama FOMC.',
    quiz: { pergunta: 'O Fed é o banco central de qual país?', opcoes: ['Reino Unido', 'Estados Unidos', 'Alemanha'], resposta: 1, explicacao: 'Federal Reserve é o banco central dos EUA.' },
  },
  {
    id: 'tarifas', termo: 'Tarifas de importação', tema: 'mundo', match: ['tarifa', 'tarifas', 'tarifaco', 'sobretaxa', 'guerra comercial', 'protecionismo'],
    oQueE: 'Tarifas são impostos cobrados sobre produtos importados. Países as usam para proteger a indústria local ou como forma de pressão política.',
    porQueImporta: 'Tarifas altas encarecem produtos e podem levar a retaliações, as chamadas guerras comerciais.',
    eEuComIsso: 'Elas podem afetar exportadores brasileiros, empregos ligados a esses setores e o preço de itens importados.',
    curiosidade: 'A Organização Mundial do Comércio (OMC) foi criada em 1995 para arbitrar disputas comerciais entre países.',
    quiz: { pergunta: 'O que é uma tarifa de importação?', opcoes: ['Um imposto sobre produtos importados', 'Um subsídio a exportadores', 'Uma taxa de câmbio'], resposta: 0, explicacao: 'Tarifa de importação é um imposto cobrado sobre bens que entram no país.' },
  },
  {
    id: 'stf', termo: 'STF', tema: 'politica', match: ['stf', 'supremo tribunal federal', 'supremo'],
    oQueE: 'O Supremo Tribunal Federal é a mais alta corte do país. Tem 11 ministros, indicados pelo presidente da República e aprovados pelo Senado.',
    porQueImporta: 'Cabe ao STF guardar a Constituição: ele decide se leis e atos do governo são constitucionais.',
    eEuComIsso: 'Decisões do STF podem valer para todo o país e mudar regras sobre impostos, direitos, trabalho e eleições.',
    curiosidade: 'Ministros do STF se aposentam compulsoriamente aos 75 anos.',
    quiz: { pergunta: 'Quantos ministros compõem o STF?', opcoes: ['9', '11', '15'], resposta: 1, explicacao: 'O Supremo Tribunal Federal tem 11 ministros.' },
  },
  {
    id: 'pec', termo: 'PEC', tema: 'politica', match: ['pec', 'emenda constitucional', 'emenda a constituicao'],
    oQueE: 'PEC é uma Proposta de Emenda à Constituição. Para ser aprovada, precisa de 3/5 dos votos em dois turnos na Câmara e no Senado.',
    porQueImporta: 'É o caminho para mudar a Constituição, por isso exige apoio bem maior que um projeto de lei comum.',
    eEuComIsso: 'Mudanças em regras de aposentadoria, impostos e gastos públicos muitas vezes passam por PECs.',
    curiosidade: 'Uma PEC não passa por sanção do presidente: depois de aprovada, é promulgada pelo próprio Congresso.',
    quiz: { pergunta: 'Qual é a votação mínima para aprovar uma PEC?', opcoes: ['Maioria simples', '3/5 em dois turnos nas duas Casas', 'Unanimidade'], resposta: 1, explicacao: 'PECs exigem 3/5 dos votos em dois turnos na Câmara e no Senado.' },
  },
  {
    id: 'congresso', termo: 'Congresso Nacional', tema: 'politica', match: ['congresso nacional', 'camara dos deputados', 'senado federal', 'deputados federais', 'senadores'],
    oQueE: 'O Congresso Nacional é formado pela Câmara dos Deputados (513 deputados) e pelo Senado (81 senadores, três por estado e pelo DF).',
    porQueImporta: 'É onde as leis são discutidas e votadas, e onde o Orçamento do governo é aprovado.',
    eEuComIsso: 'Leis sobre salário mínimo, impostos, benefícios e regras do dia a dia passam pelo Congresso.',
    curiosidade: 'Deputados têm mandato de 4 anos; senadores, de 8 anos.',
    quiz: { pergunta: 'Quantos senadores tem o Brasil?', opcoes: ['81', '100', '513'], resposta: 0, explicacao: 'São 81 senadores: três por estado e três pelo Distrito Federal.' },
  },
  {
    id: 'medida-provisoria', termo: 'Medida provisória', tema: 'politica', match: ['medida provisoria', 'mp '],
    oQueE: 'Medida provisória é um ato do presidente com força de lei imediata, usado em casos de relevância e urgência.',
    porQueImporta: 'Ela vale na hora, mas precisa ser aprovada pelo Congresso para virar lei definitiva.',
    eEuComIsso: 'Regras novas podem começar a valer de um dia para o outro por MP — e perder a validade se o Congresso não aprovar.',
    curiosidade: 'Uma MP vale por 60 dias, prorrogáveis por mais 60.',
    quiz: { pergunta: 'Por quanto tempo vale uma medida provisória antes de ser votada?', opcoes: ['30 dias', '60 dias, prorrogáveis por mais 60', '1 ano'], resposta: 1, explicacao: 'A MP vale 60 dias e pode ser prorrogada uma vez por igual período.' },
  },
  {
    id: 'cpi', termo: 'CPI', tema: 'politica', match: ['cpi', 'comissao parlamentar de inquerito', 'cpmi'],
    oQueE: 'CPI é uma Comissão Parlamentar de Inquérito, criada pelo Legislativo para investigar um fato determinado, por prazo definido.',
    porQueImporta: 'A CPI tem poderes de investigação próprios de autoridades judiciais, como convocar testemunhas e quebrar sigilos.',
    eEuComIsso: 'O relatório final pode ser enviado ao Ministério Público, que decide se abre processos.',
    curiosidade: 'Para criar uma CPI é preciso a assinatura de pelo menos 1/3 dos parlamentares da Casa.',
    quiz: { pergunta: 'Uma CPI pode prender e condenar alguém?', opcoes: ['Sim, ela julga', 'Não; ela investiga e envia conclusões a outros órgãos', 'Só com aval do presidente'], resposta: 1, explicacao: 'A CPI investiga; julgamentos cabem ao Judiciário, após ação do Ministério Público.' },
  },
  {
    id: 'onu', termo: 'ONU', tema: 'mundo', match: ['onu', 'nacoes unidas', 'conselho de seguranca'],
    oQueE: 'A Organização das Nações Unidas foi criada em 1945, depois da Segunda Guerra Mundial, para promover a paz e a cooperação entre países.',
    porQueImporta: 'O Conselho de Segurança pode aprovar sanções e missões de paz; cinco membros permanentes têm poder de veto.',
    eEuComIsso: 'Agências da ONU atuam em saúde, alimentação, refugiados e clima — temas que afetam o mundo inteiro.',
    curiosidade: 'Os membros permanentes com veto são EUA, Rússia, China, Reino Unido e França.',
    quiz: { pergunta: 'Em que ano a ONU foi criada?', opcoes: ['1919', '1945', '1989'], resposta: 1, explicacao: 'A ONU foi fundada em 1945, ao fim da Segunda Guerra Mundial.' },
  },
  {
    id: 'otan', termo: 'Otan', tema: 'mundo', match: ['otan', 'nato'],
    oQueE: 'A Otan é uma aliança militar criada em 1949 por países da América do Norte e da Europa.',
    porQueImporta: 'Seu princípio central é a defesa coletiva: um ataque a um membro é considerado um ataque a todos.',
    eEuComIsso: 'Tensões envolvendo a Otan mexem com o petróleo, os mercados e a geopolítica global.',
    curiosidade: 'Esse compromisso de defesa mútua está no Artigo 5 do tratado.',
    quiz: { pergunta: 'Qual é o princípio central da Otan?', opcoes: ['Livre comércio', 'Defesa coletiva', 'Moeda única'], resposta: 1, explicacao: 'Pelo Artigo 5, um ataque a um membro é tratado como ataque a todos.' },
  },
  {
    id: 'g20-brics', termo: 'G20 e Brics', tema: 'mundo', match: ['g20', 'brics'],
    oQueE: 'O G20 reúne as maiores economias do mundo mais a União Europeia e a União Africana. O Brics é um grupo de países emergentes que começou com Brasil, Rússia, Índia e China.',
    porQueImporta: 'São fóruns onde se discutem comércio, finanças, clima e governança global.',
    eEuComIsso: 'Acordos fechados nesses grupos podem influenciar comércio exterior e investimentos no Brasil.',
    curiosidade: 'A África do Sul entrou no Brics em 2010, e o grupo foi ampliado com novos membros a partir de 2024.',
    quiz: { pergunta: 'Quais países fundaram o Bric original?', opcoes: ['Brasil, Rússia, Índia e China', 'Brasil, Reino Unido, Itália e Canadá', 'Bolívia, Rússia, Irã e Chile'], resposta: 0, explicacao: 'O grupo começou com Brasil, Rússia, Índia e China.' },
  },
  {
    id: 'ia-generativa', termo: 'IA generativa', tema: 'tecnologia', match: ['ia generativa', 'inteligencia artificial', 'chatgpt', 'gemini', 'claude', 'openai', 'anthropic', 'chatbot', 'llm'],
    oQueE: 'IA generativa é o tipo de inteligência artificial que cria textos, imagens, áudios ou vídeos a partir de instruções. Os assistentes de conversa usam grandes modelos de linguagem (LLMs).',
    porQueImporta: 'A tecnologia está mudando trabalho, educação, buscas na internet e criação de conteúdo — e levanta debates sobre direitos autorais, empregos e desinformação.',
    eEuComIsso: 'Ela já aparece em apps do dia a dia, no atendimento de empresas e nas ferramentas de trabalho. Saber usar (e checar o que ela responde) virou habilidade valorizada.',
    curiosidade: 'Esses modelos não "sabem" fatos como uma enciclopédia: eles preveem a próxima palavra com base em padrões, por isso podem errar com confiança.',
    quiz: { pergunta: 'Por que assistentes de IA às vezes erram com confiança?', opcoes: ['Porque copiam a Wikipédia', 'Porque geram respostas prevendo palavras por padrões', 'Porque estão sempre offline'], resposta: 1, explicacao: 'Modelos de linguagem geram texto por padrões estatísticos e podem produzir informações incorretas.' },
  },
  {
    id: 'chips', termo: 'Chips e semicondutores', tema: 'tecnologia', match: ['chip', 'chips', 'semicondutor', 'semicondutores', 'nvidia', 'gpu', 'tsmc'],
    oQueE: 'Chips (semicondutores) são os componentes que processam dados em celulares, carros e computadores. As GPUs, placas de processamento gráfico, viraram peça-chave para treinar IAs.',
    porQueImporta: 'A produção é concentrada em poucos países e empresas, o que transforma os chips em tema de disputa geopolítica entre EUA e China.',
    eEuComIsso: 'Falta de chips ou restrições comerciais podem atrasar lançamentos e encarecer eletrônicos e carros.',
    curiosidade: 'Taiwan concentra boa parte da fabricação dos chips mais avançados do mundo.',
    quiz: { pergunta: 'Que tipo de chip ficou essencial para treinar IAs?', opcoes: ['GPU', 'Chip de SIM card', 'Memória de pen drive'], resposta: 0, explicacao: 'As GPUs fazem muitos cálculos em paralelo, ideais para treinar modelos de IA.' },
  },
  {
    id: 'data-center', termo: 'Data centers', tema: 'tecnologia', match: ['data center', 'data centers', 'centro de dados', 'redata', 'nuvem'],
    oQueE: 'Data centers são galpões com milhares de servidores que armazenam dados e rodam serviços de internet, nuvem e IA.',
    porQueImporta: 'A corrida pela IA multiplicou a demanda por data centers, que consomem muita energia e água.',
    eEuComIsso: 'Atraem investimentos e empregos, mas também geram debate sobre conta de luz, meio ambiente e soberania de dados.',
    curiosidade: 'Muitos data centers ficam perto de fontes de energia barata e de rotas de cabos submarinos.',
    quiz: { pergunta: 'Por que data centers geram debate ambiental?', opcoes: ['Consomem muita energia e água', 'Usam papel', 'Emitem ondas de rádio'], resposta: 0, explicacao: 'Servidores precisam de muita eletricidade e de refrigeração, que pode usar água.' },
  },
  {
    id: 'deepfake', termo: 'Deepfake', tema: 'tecnologia', match: ['deepfake', 'deepfakes', 'video falso', 'imagem gerada por ia'],
    oQueE: 'Deepfake é um vídeo, áudio ou imagem falsificado com IA para parecer real, como uma pessoa dizendo algo que nunca disse.',
    porQueImporta: 'É usado em golpes, desinformação e violência digital, e desafia leis e plataformas.',
    eEuComIsso: 'Desconfie de vídeos chocantes e pedidos de dinheiro em áudio, mesmo com a voz de conhecidos: confirme por outro canal.',
    curiosidade: 'O nome mistura "deep learning" (aprendizado profundo) com "fake" (falso).',
    quiz: { pergunta: 'De onde vem o nome "deepfake"?', opcoes: ['Deep learning + fake', 'Deep web + fake', 'Um app chamado Deep'], resposta: 0, explicacao: 'Junta deep learning, técnica de IA, com fake, falso.' },
  },
  {
    id: 'big-techs', termo: 'Big techs e regulação', tema: 'tecnologia', match: ['big tech', 'big techs', 'regulacao das plataformas', 'regulamentacao das redes', 'plataformas digitais'],
    oQueE: 'Big techs são as gigantes de tecnologia, como Google, Apple, Meta, Amazon e Microsoft. Vários países discutem regras para suas plataformas.',
    porQueImporta: 'O debate envolve moderação de conteúdo, concorrência, impostos digitais, proteção de dados e responsabilidade por anúncios.',
    eEuComIsso: 'Novas regras podem mudar o que aparece no seu feed, como seus dados são usados e quanto custam serviços digitais.',
    curiosidade: 'A União Europeia aprovou leis como a DSA e a DMA para regular grandes plataformas.',
    quiz: { pergunta: 'Qual destas NÃO costuma ser chamada de big tech?', opcoes: ['Google', 'Meta', 'Petrobras'], resposta: 2, explicacao: 'Petrobras é uma petroleira; big techs são as gigantes de tecnologia.' },
  },
  {
    id: 'bitcoin', termo: 'Bitcoin', tema: 'tecnologia', match: ['bitcoin', 'cripto', 'criptomoeda', 'criptomoedas', 'blockchain'],
    oQueE: 'O Bitcoin é uma moeda digital descentralizada, criada em 2008–2009 por alguém sob o pseudônimo Satoshi Nakamoto. Funciona sobre uma rede chamada blockchain.',
    porQueImporta: 'É o criptoativo mais conhecido e é muito volátil: o preço pode subir ou cair fortemente em pouco tempo.',
    eEuComIsso: 'Golpes com promessas de lucro garantido em cripto são comuns. Nenhum investimento sério garante retorno alto sem risco.',
    curiosidade: 'O protocolo limita a quantidade total de bitcoins a 21 milhões.',
    quiz: { pergunta: 'Qual é o limite máximo de bitcoins que podem existir?', opcoes: ['1 milhão', '21 milhões', 'Ilimitado'], resposta: 1, explicacao: 'O código do Bitcoin limita a emissão total a 21 milhões de unidades.' },
  },
  {
    id: 'aquecimento-global', termo: 'Aquecimento global', tema: 'ciencia', match: ['aquecimento global', 'mudanca climatica', 'mudancas climaticas', 'crise climatica', 'acordo de paris', 'emissoes', 'cop30', 'cop31'],
    oQueE: 'O aquecimento global é o aumento da temperatura média do planeta causado principalmente pela emissão de gases de efeito estufa, como o CO₂ da queima de combustíveis fósseis.',
    porQueImporta: 'Torna eventos extremos — ondas de calor, secas, chuvas intensas — mais frequentes e intensos.',
    eEuComIsso: 'Afeta preço de alimentos, conta de luz, saúde e até a frequência de enchentes e queimadas nas cidades.',
    curiosidade: 'O Acordo de Paris, de 2015, busca limitar o aquecimento a bem menos de 2 °C, com esforço para ficar em 1,5 °C.',
    quiz: { pergunta: 'Qual acordo internacional busca limitar o aquecimento a 1,5 °C?', opcoes: ['Acordo de Paris', 'Tratado de Tordesilhas', 'Protocolo de Montreal'], resposta: 0, explicacao: 'O Acordo de Paris (2015) estabeleceu essa meta.' },
  },
  {
    id: 'el-nino', termo: 'El Niño e La Niña', tema: 'ciencia', match: ['el nino', 'la nina'],
    oQueE: 'El Niño é o aquecimento anormal das águas do Oceano Pacífico Equatorial; La Niña é o resfriamento. Os dois alteram o clima em várias partes do mundo.',
    porQueImporta: 'No Brasil, o El Niño costuma trazer mais chuva ao Sul e seca ao Norte e Nordeste; a La Niña tende a inverter esse padrão.',
    eEuComIsso: 'Esses fenômenos afetam safras, preço de alimentos, energia das hidrelétricas e risco de enchentes.',
    curiosidade: '"El Niño" (o menino, em espanhol) foi o nome dado por pescadores peruanos, porque o fenômeno costumava aparecer perto do Natal.',
    quiz: { pergunta: 'O El Niño é o aquecimento de qual oceano?', opcoes: ['Atlântico', 'Pacífico', 'Índico'], resposta: 1, explicacao: 'É o aquecimento anormal das águas do Pacífico Equatorial.' },
  },
  {
    id: 'telescopio', termo: 'Telescópio James Webb', tema: 'ciencia', match: ['james webb', 'telescopio espacial', 'hubble'],
    oQueE: 'O James Webb é o maior telescópio espacial já lançado, em dezembro de 2021, numa parceria de NASA, ESA e agência canadense.',
    porQueImporta: 'Ele observa em infravermelho e enxerga galáxias muito antigas, formadas pouco depois do Big Bang.',
    eEuComIsso: 'Suas imagens ajudam a responder perguntas sobre a origem do universo e a procurar sinais de condições para vida em outros planetas.',
    curiosidade: 'Ele fica a cerca de 1,5 milhão de km da Terra, num ponto chamado L2.',
    quiz: { pergunta: 'Em que tipo de luz o James Webb observa principalmente?', opcoes: ['Infravermelho', 'Raio-X', 'Ultravioleta'], resposta: 0, explicacao: 'O Webb foi projetado para observar no infravermelho.' },
  },
  {
    id: 'meme', termo: 'Meme', tema: 'internet', match: ['meme', 'memes'],
    oQueE: 'Meme é uma ideia, imagem, vídeo ou bordão que se espalha e ganha novas versões na internet.',
    porQueImporta: 'Memes viraram linguagem: resumem humor, críticas e até debates políticos em poucos segundos.',
    eEuComIsso: 'Entender o meme do dia ajuda a acompanhar conversas — e marcas e políticos também os usam para se comunicar.',
    curiosidade: 'A palavra "meme" foi criada pelo biólogo Richard Dawkins no livro O Gene Egoísta, de 1976, muito antes da internet.',
    quiz: { pergunta: 'Quem criou a palavra "meme"?', opcoes: ['Mark Zuckerberg', 'Richard Dawkins', 'Steve Jobs'], resposta: 1, explicacao: 'Dawkins cunhou o termo em 1976, no livro O Gene Egoísta.' },
  },
  {
    id: 'algoritmo', termo: 'Algoritmo das redes', tema: 'internet', match: ['algoritmo', 'algoritmos', 'feed', 'engajamento', 'viralizou', 'viraliza'],
    oQueE: 'O algoritmo é o conjunto de regras que decide quais posts aparecem para cada pessoa nas redes sociais.',
    porQueImporta: 'Ele costuma priorizar o que gera reação — curtidas, comentários, tempo de tela —, o que ajuda conteúdos a viralizar.',
    eEuComIsso: 'O que você vê é selecionado para você; outra pessoa pode ter uma visão bem diferente do mesmo assunto.',
    curiosidade: 'Interagir com um tipo de conteúdo, mesmo para criticar, tende a fazer você ver mais dele.',
    quiz: { pergunta: 'O que o algoritmo de uma rede social costuma priorizar?', opcoes: ['Ordem alfabética', 'Conteúdo que gera engajamento', 'Apenas posts de amigos'], resposta: 1, explicacao: 'Algoritmos tendem a mostrar mais o que gera reação e tempo de tela.' },
  },
  {
    id: 'cancelamento', termo: 'Cultura do cancelamento', tema: 'internet', match: ['cancelamento', 'cancelado', 'cancelada', 'cancelar'],
    oQueE: '"Cancelar" alguém é retirar apoio público de uma pessoa ou marca após uma fala ou atitude considerada inaceitável, geralmente com mobilização nas redes.',
    porQueImporta: 'O fenômeno mistura cobrança legítima por responsabilidade com linchamentos virtuais e desinformação.',
    eEuComIsso: 'Antes de compartilhar, vale checar se a acusação foi confirmada por fontes confiáveis.',
    curiosidade: 'Muitas vezes o "cancelamento" dura dias, e a pessoa volta a ganhar seguidores depois.',
    quiz: { pergunta: 'O que é bom fazer antes de compartilhar uma acusação viral?', opcoes: ['Compartilhar rápido', 'Checar se foi confirmada por fontes confiáveis', 'Comentar em caixa alta'], resposta: 1, explicacao: 'Verificar a informação evita espalhar acusações falsas.' },
  },
  {
    id: 'desinformacao', termo: 'Desinformação', tema: 'internet', match: ['fake news', 'desinformacao', 'boato', 'checagem', 'falso'],
    oQueE: 'Desinformação é conteúdo falso ou enganoso espalhado de propósito; quando a pessoa compartilha sem saber que é falso, fala-se em informação incorreta.',
    porQueImporta: 'Pode influenciar eleições, campanhas de saúde e provocar golpes financeiros.',
    eEuComIsso: 'Desconfie de títulos alarmantes, confira a data e a fonte e procure se veículos conhecidos noticiaram o mesmo.',
    curiosidade: 'Agências de checagem usam selos como "falso", "enganoso" e "sem contexto".',
    quiz: { pergunta: 'Qual é um bom sinal de alerta para desinformação?', opcoes: ['Título alarmante sem fonte clara', 'Matéria com autor e data', 'Notícia publicada por vários veículos'], resposta: 0, explicacao: 'Títulos alarmantes e sem fonte são sinais comuns de conteúdo enganoso.' },
  },
  {
    id: 'bbb', termo: 'Big Brother Brasil', tema: 'cultura', match: ['bbb', 'big brother', 'paredao', 'brother', 'sister'],
    oQueE: 'O Big Brother Brasil é um reality show em que participantes confinados numa casa são eliminados por votação do público.',
    porQueImporta: 'É um dos programas mais comentados do país e movimenta redes sociais, publicidade e a carreira de ex-participantes.',
    eEuComIsso: 'Mesmo quem não assiste acaba esbarrando nos assuntos do programa em memes e conversas.',
    curiosidade: 'A primeira edição do BBB estreou em 2002, na TV Globo. O formato original é holandês.',
    quiz: { pergunta: 'Em que ano estreou o primeiro BBB?', opcoes: ['1998', '2002', '2010'], resposta: 1, explicacao: 'O Big Brother Brasil estreou em 2002 na TV Globo.' },
  },
  {
    id: 'oscar', termo: 'Oscar', tema: 'cultura', match: ['oscar', 'academia de hollywood', 'globo de ouro'],
    oQueE: 'O Oscar é o prêmio da Academia de Artes e Ciências Cinematográficas dos EUA, entregue todo ano desde 1929.',
    porQueImporta: 'É o prêmio de cinema de maior visibilidade no mundo e influencia bilheterias e carreiras.',
    eEuComIsso: 'A temporada de premiações é um ótimo guia do que vale assistir.',
    curiosidade: 'O Globo de Ouro, entregue antes do Oscar, costuma ser visto como um termômetro da temporada.',
    quiz: { pergunta: 'Desde quando o Oscar é entregue?', opcoes: ['1929', '1955', '1970'], resposta: 0, explicacao: 'A primeira cerimônia do Oscar aconteceu em 1929.' },
  },
  {
    id: 'streaming', termo: 'Streaming', tema: 'cultura', match: ['streaming', 'netflix', 'prime video', 'disney+', 'hbo max', 'globoplay'],
    oQueE: 'Streaming é a transmissão de vídeo ou música pela internet sem precisar baixar o arquivo, geralmente por assinatura.',
    porQueImporta: 'Mudou a forma de ver filmes e séries e a disputa por audiência entre plataformas e TV aberta.',
    eEuComIsso: 'Rankings de mais vistos ajudam a escolher o que assistir — e preços e catálogos mudam com frequência.',
    curiosidade: 'Os rankings Top 10 da Netflix são publicados semanalmente e medem visualizações, não avaliações.',
    quiz: { pergunta: 'O que o Top 10 da Netflix mede?', opcoes: ['Notas da crítica', 'Audiência (visualizações)', 'Orçamento dos filmes'], resposta: 1, explicacao: 'O Top 10 é baseado em visualizações na plataforma.' },
  },
  {
    id: 'salario-minimo', termo: 'Salário mínimo', tema: 'sociedade', match: ['salario minimo', 'piso salarial'],
    oQueE: 'O salário mínimo é o menor valor que um trabalhador formal pode receber por mês no país. É definido anualmente pelo governo federal.',
    porQueImporta: 'Serve de referência para aposentadorias, benefícios sociais e salários de milhões de pessoas.',
    eEuComIsso: 'Mudanças no mínimo afetam benefícios do INSS, seguro-desemprego e o orçamento público.',
    curiosidade: 'Nenhum benefício previdenciário que substitui a renda do trabalho pode ser menor que o salário mínimo.',
    quiz: { pergunta: 'Quem define o valor do salário mínimo nacional?', opcoes: ['Os sindicatos', 'O governo federal', 'Cada empresa'], resposta: 1, explicacao: 'O valor é definido pelo governo federal, por lei ou decreto.' },
  },
  {
    id: 'escala-6x1', termo: 'Escala 6x1', tema: 'sociedade', match: ['6x1', 'escala 6x1', 'jornada de trabalho', 'reducao da jornada'],
    oQueE: 'Na escala 6x1, a pessoa trabalha seis dias e folga um. A Constituição limita a jornada a 44 horas semanais.',
    porQueImporta: 'Propostas de reduzir a jornada ou acabar com a 6x1 dividem trabalhadores, empresas e o Congresso.',
    eEuComIsso: 'Mudanças podem alterar sua rotina, folgas e, segundo cada lado do debate, custos e empregos.',
    curiosidade: 'Alterar o limite constitucional de horas exige aprovar uma PEC.',
    quiz: { pergunta: 'Qual é o limite de jornada semanal previsto na Constituição?', opcoes: ['40 horas', '44 horas', '48 horas'], resposta: 1, explicacao: 'A Constituição de 1988 fixa o limite em 44 horas semanais.' },
  },
  {
    id: 'inss', termo: 'INSS e aposentadoria', tema: 'sociedade', match: ['inss', 'aposentadoria', 'previdencia', 'aposentados'],
    oQueE: 'O INSS é o órgão que paga aposentadorias, pensões e auxílios aos trabalhadores que contribuem para a Previdência Social.',
    porQueImporta: 'É uma das maiores despesas do governo, por isso mudanças nas regras são sempre debatidas.',
    eEuComIsso: 'O tempo e o valor das suas contribuições definem quando e quanto você poderá receber.',
    curiosidade: 'A reforma da Previdência de 2019 criou idade mínima para aposentadoria: 62 anos para mulheres e 65 para homens, na regra geral.',
    quiz: { pergunta: 'Qual a idade mínima geral de aposentadoria para homens após a reforma de 2019?', opcoes: ['60 anos', '65 anos', '70 anos'], resposta: 1, explicacao: 'A regra geral passou a exigir 65 anos para homens e 62 para mulheres.' },
  },
];

/** Encontra conceitos citados num texto (título + resumo). */
const TEMA_CATS: Record<Concept['tema'], string[]> = {
  economia: ['economia', 'investimentos', 'negocios', 'carreira', 'brasil'], politica: ['politica', 'brasil'], tecnologia: ['tecnologia-ia', 'negocios'],
  ciencia: ['ciencia-espaco', 'meio-ambiente', 'saude'], mundo: ['mundo', 'economia', 'politica'], cultura: ['cinema-series', 'musica', 'reality-shows', 'cultura', 'celebridades'],
  internet: ['memes', 'trends', 'polemicas', 'influenciadores', 'trending-topics', 'tecnologia-ia'], sociedade: ['brasil', 'carreira', 'economia', 'politica'],
};
/** Encontra conceitos citados num texto; com a categoria, só aceita conceitos de tema compatível. */
export function conceptsIn(text: string, normalizeFn: (s: string) => string, category?: string): Concept[] {
  const t = ` ${normalizeFn(text)} `;
  return REPERTORIO.filter((c) => c.match.some((m) => t.includes(` ${m.trim()} `)) && (!category || TEMA_CATS[c.tema].includes(category)));
}
