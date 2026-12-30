# Indicadores da Central de Marketplaces

O módulo `painel/indicadores.js` consolida relatórios diários autorizados da Loja Encaixe. Funciona em memória, sem dependências, conexão de rede ou gravação. O painel carrega o script clássico e chama `INDICADORES.resumir(produtos, registros, hoje)`. Em Node, importe o mesmo objeto com `require("./painel/indicadores.js")` a partir da raiz.

## Preparação do relatório

1. Exporte dados da conta de afiliado ou da integração autorizada. Use o mesmo período e fuso de data para todas as origens. Guarde o relatório original e a evidência da origem em local privado, fora do repositório.
2. Relacione a atribuição do parceiro ao identificador de uma única ficha ativa da loja. Exclua totais de conta e transações sem atribuição inequívoca. Não divida uma comissão entre itens por semelhança de título. Para preços e links, confirme que a observação corresponde ao anúncio e ao destino cadastrados no período.
3. Consolide por data, canal e ficha. Conte cada conversão uma única vez pelo identificador no relatório de origem. Ao mudar de pendente para confirmada, atualize a linha da data de origem e retire a parcela anterior do saldo pendente. Exclua cancelamentos e reimporte o período consolidado. Evite somar saldos acumulados, relatórios sobrepostos ou taxas de comissão. Uma linha de cliques e outra de comissões podem se complementar.
4. Importe somente os campos abaixo em `registros`, uma lista JSON. A mesma entrada do painel pode trazer `ofertas` e `categorias` para o Global Hunter. Mantenha fora do arquivo emails, identificadores de comprador e pedido, segredos, credenciais e URLs. A validação de formato não autentica a procedência do relatório.

O primeiro argumento da função é `dados/loja.json` na propriedade `produtos`. O terceiro é a data de corte `hoje` em `AAAA-MM-DD`, no calendário de São Paulo.

| Campo de cada registro | Formato e significado |
| --- | --- |
| `data` | Obrigatório. Data de referência em `AAAA-MM-DD`, até a data de corte. |
| `marketplace` | Obrigatório. Use `amazon`, `ml` ou `shopee`. |
| `id` | Obrigatório. Use o `id` da ficha ativa com destino nesse canal. |
| `cliques` | Cliques atribuídos no dia, inteiro não negativo. |
| `conversoes` | Conversões confirmadas atribuídas ao dia, inteiro não negativo. |
| `confirmada` | Comissão confirmada em reais. |
| `pendente` | Comissão que continua pendente em reais. |
| `estimada` | Estimativa de comissão em reais informada pela fonte e exibida separadamente. |
| `preco` | Último preço positivo observado no dia em reais para a variante cadastrada. |
| `taxa` | Percentual de comissão entre 0 e 100. Use `3.5` para 3,5%. |
| `disponivel` | Última verificação de disponibilidade do dia, `true` ou `false`. |
| `link` | Resultado da verificação do parceiro, `"valido"` ou `"invalido"`. O módulo não abre links. |

Forneça ao menos uma medição por registro. Valores monetários usam números JSON não negativos com até duas casas decimais. Omita um campo indisponível ou informe `null`. Use zero apenas quando medido. Para uma busca da Amazon sem ASIN, deixe de fora `preco`, `taxa` e `disponivel`, pois os resultados podem representar diversas ofertas. Um link cadastrado do Mercado Livre ou da Shopee conta como destino direto. Essa classificação por si só não confirma a correspondência de modelo, a validade ou a comissão.

## Leitura do resumo

- `inicio` e `fim` são os extremos das datas aceitas. Ambos ficam `null` sem observações.
- `ignorados` conta linhas com chaves extras, valores inválidos, data futura, referência sem destino ativo ou ausência de medições. A linha inteira é descartada. `repetidos` conta linhas já contidas no registro diário. Se dois valores conhecidos divergirem para o mesmo campo, a chave inteira de dia, canal e ficha fica fora dos cálculos e entra em `conflitos`. Corrija o relatório de origem e reimporte.
- `amazon`, `ml` e `shopee` têm a mesma estrutura. `produtos` conta fichas do canal, com `diretos` e `buscas` separados. ASIN com busca alternativa conta uma vez como direto. Não some os produtos dos três canais para medir fichas únicas.
- `registros` conta dias por ficha após a consolidação. `cliques`, `conversoes`, `confirmada`, `pendente` e `estimada` somam somente medições recebidas. Cada total sem medição fica `null`. `cobertura` informa quantos registros contribuíram para cada total. A cobertura pode ser parcial mesmo quando todos os registros recebidos contêm o campo. As comissões são somadas em centavos e devolvidas em reais.
- `destaques` ordena fichas com medições por cliques, depois conversões e comissão confirmada. `categorias` classifica pela comissão confirmada, usando um único grupo por ficha na ordem `dep`, `comodo`, `categoria`. Consulte o cadastro pelo `id` para exibir o título editorial. A comissão é receita bruta de afiliado. Sem dados de custos não há apuração de lucro líquido.
- `ofertas` contém as últimas observações por ficha com `preco`, `taxa`, `disponivel` ou `link`. `estado` distingue `direto` e `busca`. Consulte `datas` para a data de cada campo. `data` indica a observação mais recente entre eles. `indisponiveis` e `invalidos` filtram o último estado conhecido, que pode estar desatualizado. `alteracoes` inclui somente mudanças entre dois valores conhecidos do mesmo campo, com `antes`, `depois`, `dataAnterior` e `data`.
- `crescimento` compara cliques nos sete dias até `hoje`, inclusive, com os sete anteriores. Exige dados em todos os 14 dias e base anterior positiva. Exibe somente altas, com `anterior`, `atual` e `variacao` percentual. Use a data do último dia fechado para uma comparação de semanas completas. Essa medida descreve interesse observado e não prevê conversões.

## Verificação local

Execute `node tools/site/testar-indicadores.cjs` na raiz. As entradas sintéticas ficam restritas aos testes. A execução cobre o catálogo local, as três origens, conflitos, datas, mudanças de oferta, precisão monetária, crescimento, carregamento sem Node e um lote de 10 mil fichas.

## Eventos agregados da loja

A Central também lê a lista opcional `diario` com os campos `dia` em AAAA-MM-DD, `evento` (visita, amazon, mercadolivre ou shopee) e `total` inteiro. Use uma única linha por dia e evento, já somada entre canais de origem. Os números ficam em uma seção separada. Ausência de linha não implica zero. O contador legado cobre sessões e saídas para Amazon e Mercado Livre. Um clique no site pode levar a uma busca, vitrine ou página de ajuda e não comprova atribuição do parceiro.

Consulta de leitura para o responsável pelo banco da loja

```sql
select dia, evento, sum(total) as total
from encaixe_metricas.diario
where evento in ('visita', 'amazon', 'mercadolivre', 'shopee')
group by dia, evento order by dia, evento
```
