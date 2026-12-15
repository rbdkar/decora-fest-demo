# Decora Fest — preparação para publicação (sem painel administrativo)

## O que está pronto no código
- Layout anterior, assistente, calendário e horários, redes sociais, PWA e galeria.
- Consulta por Google Agenda preparada, com estados sem conflito, indisponível e não consultado. Sem conexão não há disponibilidade simulada. A seleção continua sendo uma solicitação, não reserva automática.
- Google Analytics 4 opcional, desativado até configuração e aceitação de estatísticas; botões de aceitar/recusar e preferências. Não há rastreamento publicitário.
- Política de privacidade inicial para revisão da empresa.
- Fotos ilustrativas externas restauradas temporariamente para teste; não representam os equipamentos reais. Substituir por fotos locais autorizadas antes da publicação. Conversor WebP disponível.
- Removido o editor local de catálogo. Sem painel administrativo.

## 1. Fotos e ficha dos brinquedos
Esta versão é apenas para teste. Retire a meta robots noindex/nofollow de index.html somente após a troca das imagens e a revisão para publicação.
Preencha `FICHA-BRINQUEDOS.csv` com informações confirmadas pela empresa. Não use as medidas de produtos similares da internet. Atualize as propriedades `dimensions`, `capacity`, `age` e `setup` nos sete registros `window.CATALOGO` de `site/index.html`; o arquivo `catalogo.js` espelha esses registros. Coloque fotos autorizadas de cada equipamento em `site/fotos-originais/` com os IDs da ficha (ex.: 1.jpg). Execute `python -m pip install Pillow` e `python ../configuracao/otimizar_imagens.py` a partir de `site/`. O conversor produz versões WebP de 480, 960 e 1600 px sem ampliar originais menores. Remova `site/fotos-originais/` antes de publicar. Guarde comprovação de autorização e evite imagens de crianças identificáveis sem a devida autorização.

## 2. Disponibilidade real sem painel
Use uma agenda privada dedicada para cada unidade física disponível (duas camas elásticas = duas agendas). O responsável registra somente reservas confirmadas e bloqueios, incluindo tempo de montagem, transporte e desmontagem. Não tornar agendas públicas. O arquivo `configuracao/integracao-agenda/Code.gs` deve ser copiado para um projeto Google Apps Script da conta responsável; preencha os IDs das agendas na constante UNIT_CALENDARS e configure fuso America/Sao_Paulo. Implante como aplicativo da Web, executando como proprietário e permitindo consulta pública anônima, se a conta permitir. O código retorna exclusivamente estados por data, sem expor dados de clientes. Copie a URL HTTPS /exec para `site/config.js` em availabilityUrl. Teste a URL no site publicado; acesso público/CORS, cotas e permissões dependem da conta e implantação. Caso a conexão falhe, a interface informa que não foi possível verificar. A consulta usa horários e quantidades selecionados e cobre até 12 meses à frente; não bloqueia nem confirma reserva automaticamente. Registre todas as reservas e bloqueios para que os dados reflitam a realidade; capacidade de entrega simultânea deve ser conferida pela equipe. Não publique os IDs privados de agenda junto aos arquivos estáticos. Documentação: https://developers.google.com/apps-script/guides/web?hl=pt-br

## 3. Google Analytics e Search Console
Na propriedade GA4 da empresa, crie fluxo Web para a URL final e copie o ID G-... para `analyticsId` em `site/config.js`. Desative medição otimizada automática (especialmente cliques/URLs e formulários), publicidade e Google Signals; não inclua dados pessoais em eventos. Teste aceitação, recusa, revogação e eventos `page_view`, `brinquedo_adicionado` e `solicitacoes_iniciadas` no relatório Tempo real/DebugView. Estes eventos não representam reservas confirmadas. Revise política de privacidade e cookies com a empresa, identificando responsável, retenção, atendimento de direitos e fornecedores efetivos antes da publicação. Search Console: crie propriedade do domínio ou prefixo de URL, faça a verificação pelo DNS ou arquivo/tag fornecido pelo Google e envie sitemap. Documentação: https://support.google.com/webmasters/answer/9008080?hl=pt-br ; https://support.google.com/analytics/answer/14275483?hl=pt-BR ; https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais

## 4. Hospedagem
Somente o conteúdo de `site/` vai para a hospedagem. Pode usar hospedagem estática HTTPS (por exemplo GitHub Pages); a conta, domínio e permissões de DNS são da empresa. Não publique antes de revisar fotos, informações e privacidade. Depois de escolher a URL final, dentro de `site/` execute `python ../configuracao/preparar_dominio.py https://SEU-DOMINIO/` para canonical, og:url, sitemap e robots. Ajuste a versão CACHE do service worker após mudanças publicadas. Use a pasta completa, não o HTML de prévia avulso. Localmente: `python -m http.server 8000`.

## 5. Checklist de lançamento
- Em Android Chrome e iPhone Safari reais, testar 360/390/430 px, toque, rolagem, teclado, zoom, contraste, foco, leitor de tela e carrinho.
- Abrir WhatsApp com dados fictícios e conferir o destinatário e mensagem, sem enviar pedido real; depois a empresa pode enviar uma solicitação de teste.
- Em HTTPS, conferir registro do service worker, cache offline, manifesto, ícones, instalação Android/iOS e atualização da aplicação. O aplicativo não consulta agenda offline.
- Confirmar agenda real com conflito, ausência de conflito, múltiplas unidades e falhas do serviço. Conferir Google Analytics, Search Console e sitemap após publicação.
- Rodar Lighthouse mobile e desktop na URL final, validar links e imagens, conferir tamanho, LCP, CLS, INP, contraste e navegação por teclado. Sem URL publicada não há métricas finais confiáveis.

## Testes desta entrega
Validação sintática de JS e renderização simulada no Chromium em 1440, 390 e 360 px: sete cards, sem overflow horizontal medido e sem erros JS durante abertura do assistente e revisão. Teste simulado do calendário com estados livres e ocupados mostrou bloqueio das datas ocupadas. Navegação HTTP local bloqueada pelo ambiente; instalação PWA, serviços externos, fotos autorizadas, domínio e verificação SEO de produção continuam pendentes.

## Novas funcionalidades
- Rascunho local: seleção e horários por até 7 dias após a última alteração; dados pessoais somente com a caixa marcada. A abertura do WhatsApp não confirma envio; o rascunho permanece até ser descartado ou expirar.
- Sons opcionais, desativados por padrão, sintetizados no navegador. Controle no rodapé.
- Prévia de compartilhamento: `site/assets/compartilhar.jpg` (1200×630) e metadados Open Graph. Execute o script `preparar_dominio.py` com a URL HTTPS definitiva para definir endereços absolutos. O WhatsApp decide se exibirá a prévia e pode manter cache. A versão de teste continua noindex até publicação.
