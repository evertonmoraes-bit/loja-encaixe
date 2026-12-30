# Encaixe AI Traffic 5.0

Cinco robôs que conversam, propõem campanhas e contam o dinheiro da Loja Encaixe. Central: `lojaencaixe.com.br/painel/trafego/`.

## Como funciona

1. De hora em hora, `.github/workflows/trafego.yml` acorda o motor (`motor.js`).
2. O motor abre a memória cifrada, aplica as ordens do painel e roda: HUNTER, TARGET (números), PROFIT, ATLAS (negociação), CREATIVE, ATLAS (aprovação e relatório).
3. Ele grava a memória no branch `trafego-estado`, com um `sinal.json` que diz ao Google Ads o que ligar e desligar.
4. O script colado no Google Ads (`google-ads-script.js`) lê o sinal, cumpre e devolve os números.

| Arquivo | Para quê |
| --- | --- |
| `robos/` | Os cinco robôs |
| `politica.js` | Travas de Amazon, Mercado Livre, Google e marcas de personagem |
| `comandos.js` | O que o painel pode mandar, com conferência |
| `estado.js` | Formato da memória e o teto de R$ 1.000 |
| `testar.js` | Testes: `node tools/trafego/testar.js` |
| `../../painel/trafego/` | Central, cofre, leitor de planilha e arquivo do Google Ads Editor |

## Por que esta arquitetura

O projeto já roda em GitHub e páginas estáticas, sem servidor. Os robôs seguem o mesmo caminho: sem mensalidade e sem outra conta para proteger. n8n, Supabase, LangGraph e CrewAI fariam o mesmo com mais peças, custo e senhas. Vale rever se um dia houver mais de uma pessoa usando ou volume de vendas que não caiba num arquivo.

Sem chave de inteligência artificial, os robôs decidem por regra. Com `ANTHROPIC_API_KEY`, o CREATIVE ganha uma terceira versão de anúncio e o ATLAS recebe uma crítica do plano semanal, com no máximo 2 chamadas por dia. Venda e comissão nunca vão nesses pedidos. Essa API é paga à parte.

## Segurança do dinheiro

- Nenhuma campanha gasta sem aprovação no painel. A aprovação vale para aquele conteúdo exato: se algo mudar, ela cai.
- Antes de existir lucro em comissão aprovada, o gasto autorizado fica em 30% do limite.
- Pausar pode ser automático. Aumentar gasto, nunca.
- Limite do mês em dois lugares: no motor e dentro do script do Google. O script para em 95%, porque o Google soma o gasto com atraso. Entre uma rodada e outra ainda pode passar algum valor.
- "Parar tudo" vale na próxima passada do script, em até 1 hora. Para parar na hora, pause também no aplicativo do Google Ads.

## Segurança dos dados

O repositório é público. Vendas, comissões, gastos e conversas ficam cifrados (AES-256-GCM) com a chave `TRAFEGO_CHAVE`. O `sinal.json` é público e mostra só nome, situação, orçamento diário e teto de clique de cada campanha, além do limite do mês. O sistema não guarda dado de visitante nem de comprador.

## Regras dos programas

- Amazon: anúncio pago só para página da própria loja, sem lance em "amazon", "kindle" e variações. Fonte: políticas do Programa de Associados, lidas em 24/12/2026.
- Mercado Livre: os termos não aceitam anúncio em buscador (Google, Bing, Shopping, YouTube), só em rede social. Por isso o motor recusa página com link deles como destino. A informação veio de sites que citam o contrato: confirme na conta de afiliado.
- Se um produto de uma categoria anunciada ganhar link do Mercado Livre, a campanha dessa categoria é pausada sozinha.

## Ligar, em ordem

1. Juntar este branch ao `Save`.
2. Abrir a central e seguir os três passos (chave do GitHub, chave do cofre, primeira rodada).
3. Informar alíquota e taxas de comissão em Ajustes.
4. Aprovar a campanha, baixar o arquivo e importar no Google Ads Editor (computador). Conferir lance, local e idioma antes de publicar. Ela entra pausada.
5. Colar o script em Google Ads > Ferramentas > Ações em massa > Scripts, visualizar e agendar de hora em hora. **É aqui que o gasto pode começar.**

## O que ainda não faz

- Preço, estoque e concorrência: copiar as páginas da Amazon e do Mercado Livre é proibido. A API da Amazon pede 10 vendas qualificadas em 30 dias.
- Medir saída para a loja parceira: falta a tag do Google na loja, que muda a política de segurança e a página de privacidade.
- Comissão por campanha: a Amazon não informa de qual anúncio veio a venda. O PROFIT compara o total.
- Meta Ads: prepara legenda e roteiro, sem campanha paga nem remarketing.

## Atualização 8.1

O TARGET confere as páginas regeneradas na própria rodada. O PROFIT usa apenas as comissões aprovadas para os cálculos de ganho. O acumulado considera a primeira movimentação em anúncios, comissões ou custos e aplica o custo fixo mensal atual a cada mês civil iniciado, inclusive os parciais. Mudanças no custo fixo recalculam os meses anteriores.

No Google Ads, atualize o script existente com [google-ads-script.js](google-ads-script.js). Preserve seus limites, configurações locais, destinatário e chave opcional. Confira o resultado em **Visualizar** antes de salvar. Use uma única cópia agendada por conta. A publicação da loja não troca o código dentro do Google Ads.

O sinal vale por três horas a partir da rodada do motor. Sem acesso temporário ao sinal, a última autorização válida mantém o teto sem novas ativações. Se houver uma ordem inválida ou vencida, ou se faltar uma autorização válida em memória, a próxima execução tenta pausar apenas campanhas cujo nome começa com `ENCAIXE | `. A parada de emergência e o limite mensal mantêm a proteção da conta inteira.

## Encaixe Global Hunter na versão 10.0

O especialista acompanha a pausa do HUNTER. Para simular uma rodada em memória, prepare `marketplaces` com as listas opcionais `categorias`, `ofertas` e `registros` no formato da Central. Use somente exportações autorizadas e sem dados pessoais. Veja o [contrato dos indicadores](../site/INDICADORES.md).

```js
// A partir da raiz do projeto, em uma função assíncrona.
const { rodada } = require('./tools/trafego/motor.js');
const estado = require('./tools/trafego/estado.js').novo();
estado.config.limiteMes = 0;
const loja = require('./dados/loja.json');
const resultado = await rodada(estado, { loja, marketplaces });
const resumo = resultado.insights.globalHunter;
```

A fila cifrada existente também aceita um comando `{ id, tipo: 'marketplaces', dados: marketplaces }` com identificador único e sem dados pessoais. O último comando novo aceito tem precedência sobre a opção local. A entrada vale por uma rodada. Sem fonte, a conexão mostra dados indisponíveis e não gera alerta. A importação local da Central não envia arquivos ao motor. Mantenha os relatórios fora do repositório e da pasta publicada.

O ATLAS recebe um informe de curadoria e monitoramento. No estado ficam apenas agregados da análise. Os resultados não entram no ranking legado, nas contas do PROFIT, em prompts de IA, nas propostas de campanha ou no sinal público. O TARGET confere se a busca da Amazon ainda existe antes de sugerir anúncios. O especialista não agenda execuções, publica produtos ou compra tráfego.

Teste local após gerar as páginas com `node tools/trafego/testar-global-hunter.cjs`.
