# Encaixe Global Hunter

O robô avalia um retrato do catálogo e dos relatórios autorizados. Processa os registros na memória, sem abrir anúncios, simular cliques, escrever no catálogo ou fazer compras. A aprovação comercial e a publicação são etapas separadas.

## Preparação do arquivo

Use a conta de afiliados aprovada no Brasil. Exporte apenas as informações permitidas pelo programa ou obtenha-as pela API oficial à qual a conta tem acesso. O formato abaixo é da Encaixe. Os nomes dos campos externos podem mudar e devem ser convertidos antes da análise.

1. Confira na fonte a data da consulta, o identificador de cada item e sua elegibilidade para esta conta. Mantenha a hierarquia recebida, mesmo em ramos sem ofertas.
2. Compare os departamentos, cômodos, grupos e categorias com o catálogo local. Uma relação editorial precisa ser revista por quem conhece o mix.
3. Confirme a origem do produto, a reputação pública do vendedor, os direitos de imagem e o link de afiliado diretamente no portal. Registre as referências das verificações.
4. Preencha os pontos apenas quando houver evidência. Preserve o arquivo original e o normalizado em armazenamento privado. Não coloque relatórios na pasta do site, em commits ou no código dos robôs. Exclua credenciais, dados de compradores e dados pessoais.

Estrutura mínima de um arquivo vazio em JSON UTF-8

```json
{"categorias": [], "ofertas": []}
```

Um arquivo vazio significa que faltam dados. Não permite concluir que a Shopee não tenha categorias ou que uma oferta esteja indisponível.

### Campos comuns

| Campo | Formato e significado |
|---|---|
| `id` | Código de texto estável da categoria ou do produto. Use até 100 letras ASCII, dígitos, traços ou sublinhados. Preserve os zeros iniciais. Se necessário, combine os códigos da loja, item e variação para obter uma chave única. |
| `nome` | Nome do item ou da categoria, em texto simples. |
| `fonte` | Origem declarada, exatamente `Shopee Afiliados` ou `Shopee Open API`. |
| `data` | Data da conferência no formato AAAA-MM-DD, no calendário da loja. |
| `elegivel` | Booleano. Apenas `true` representa uma confirmação do programa para a categoria ou o item específico. |

As janelas internas de revisão são sete dias para ofertas e trinta dias para categorias, inclusive. São escolhas operacionais ajustáveis em `LIMITES` no módulo. Outros prazos exigidos pelo parceiro têm precedência. Uma data futura, inválida ou vencida impede a seleção. A árvore também depende das datas dos ancestrais.

### Registros de categorias

| Campo | Formato e significado |
|---|---|
| `pai` | `null` na raiz de cada árvore ou o identificador textual da categoria superior. |
| `equivalentes` | Lista de valores ou formas normalizadas de `dep`, `comodo`, `categoria`, `grupo` ou `temaEncaixe` da loja. Omitir ou usar `null` deixa o mapeamento pendente. Usar `[]` declara que o ramo foi examinado e não tem equivalente direto. |

Códigos repetidos, ciclos, pais ou equivalentes desconhecidos impedem a importação. O robô conta cadastrados ativos distintos em cada subárvore, mesmo quando o mapeamento se sobrepõe. Uma subárvore sem mapeamento integral permanece com cobertura desconhecida. Só entram em `lacunas` categorias atuais, elegíveis, mapeadas e com zero produtos ativos. Um arquivo parcial informa a situação dos ramos recebidos. Não comprova a completude da árvore nacional.

### Registros de ofertas

| Campo | Formato e significado |
|---|---|
| `categoriaId` | Identificador textual da categoria da oferta. Prefira a folha mais específica disponível. |
| `marca`, `modelo` | Textos com marca e modelo ou referência de fabricante, incluindo a variação relevante. |
| `fichaId`, `provaEquivalencia` | Para complementar uma busca sem destino individual, informe o ID da ficha ativa e uma referência privada à verificação de equivalência. Confira marca, modelo, variante, quantidade, especificações e direitos de imagem. Omita ambos os campos em uma proposta de produto novo. |
| `vendedorId` | Código público da loja no padrão de `id`. |
| `gtin`, `asin`, `mlId` | Opcionais. GTIN da unidade comercial em texto com dígito verificador, ASIN e identificador MLB quando houver correspondência confirmada com o anúncio. |
| `quantidade` | Inteiro positivo com a quantidade oferecida. |
| `segmento` | Para uma unidade, informe `Econômico`, `Select` ou `Premium` após avaliar a proposta de valor. A partir de duas unidades, o robô classifica em `Atacado`. |
| `preco`, `precoReferencia` | Valores positivos em reais com até duas casas decimais. A referência é opcional e deve corresponder à mesma variante, quantidade, entrega e período. |
| `comissao` | Percentual numérico de 0 a 100 verificado para o item. Trata-se da taxa potencial, sem representar uma venda confirmada. |
| `link` | Link curto BR copiado integralmente do portal. A política local aceita HTTPS, host exato `s.shopee.com.br`, uma barra e 10 caracteres alfanuméricos. Outros formatos seguem para revisão sem reescrita. |
| `afiliadoConfirmado`, `provaLink` | Booleano e referência textual à verificação do destino, do produto e da atribuição à conta no portal. |
| `permitido`, `autenticidadeConfirmada`, `disponivel`, `imagemAutorizada` | Booleanos independentes. Cada valor deve ser `true` após conferência para permitir a seleção. |
| `pontos`, `evidencias` | Dois objetos com as mesmas oito chaves da tabela abaixo. Cada nota é um inteiro de zero até o máximo. A evidência é uma referência textual à análise que justifica a nota. |

A validação de formato em `linkValido` não verifica redirecionamentos, propriedade da conta ou comissão. O arquivo contém declarações verificadas pelo responsável. O módulo não autentica o emissor do arquivo nem substitui a avaliação de procedência. Um mesmo link atribuído a identificadores diferentes bloqueia as respectivas ofertas.

## Ficha de curadoria

O responsável registra sua avaliação editorial com base nos dados autorizados. Para cada critério, use zero quando houver evidência de desempenho nulo, o máximo quando as referências sustentarem o melhor cenário e valores intermediários justificados. Para uma lacuna, omita a chave. O robô valida os intervalos e as referências e calcula a soma sem completar dados faltantes.

| Chave | Máximo | O que documentar |
|---|---:|---|
| `demanda` | 20 | Cliques, procura ou vendas documentadas, com período comparável e sazonalidade. |
| `diferenciacao` | 20 | Uso, nicho, marca, medida ou combinação ausente nos três canais. |
| `vendedor` | 15 | Reputação verificável e histórico da loja que atende a oferta. |
| `preco` | 15 | Comparação do valor total e unitário com ofertas equivalentes, incluindo o frete aplicável. |
| `comissao` | 10 | Regra de comissão vigente e potencial financeiro para o preço observado. Uma taxa de zero exige zero ponto. |
| `avaliacoes` | 10 | Referência às avaliações verificáveis do produto, volume e atualidade. |
| `entrega` | 5 | Disponibilidade, condições e prazo para a região considerada. |
| `visual` | 5 | Correspondência da imagem autorizada com modelo, variante e quantidade. |

Quando faltam pontos, evidências ou valores necessários, ou a origem da oferta está vencida ou incorreta, a nota fica indisponível. Uma oferta com nota acima de 80 também precisa passar nas demais verificações. A pontuação estima o potencial comercial e não representa um indicador de vendas.

## Uso do módulo

```js
const H = require('./painel/global-hunter.js');
const { produtos } = require('./dados/loja.json');
const { readFileSync } = require('node:fs');
const { ofertas, categorias } = JSON.parse(readFileSync(process.env.ARQUIVO_PRIVADO, 'utf8'));
const resultado = H.analisar(produtos, ofertas, categorias, process.env.DIA_DA_LOJA);
console.log(resultado.selecionados.length);
```

No navegador o mesmo módulo está disponível como `GLOBAL_HUNTER`. O retorno inclui os seguintes conjuntos.

- `ranking` lista as ofertas por nota, com `motivos`, `pontos`, `duplicadoDe`, `selecionado` e `lote`. Notas incompletas ficam por último. `marcaDetectada` procura os termos da marca nos títulos e campos dos produtos ativos. Uma ausência textual ainda exige confirmação. `diferencaPreco` é a variação percentual ante a referência informada, com duas casas, ou `null`.
- Quando uma sugestão de busca tem correspondência documentada, `vincular` guarda o ID da ficha para revisão manual. A Central oferece “Revisar vínculo”. Confira os textos e envie a imagem autorizada. A busca da Amazon é preservada. Este fluxo não substitui destinos individuais, não reativa produtos e não conta o vínculo como ampliação do catálogo. Uma correspondência sem documentação fica em revisão.
- `selecionados` contém as ofertas qualificadas após comparar a base completa, inclusive os inativos, e o próprio lote. A triagem considera IDs, link, GTIN, ASIN, MLB, título normalizado, marca, modelo e quantidade. Em cadastros antigos pode reconhecer o tamanho do pacote pelo título. A verificação é conservadora e exige revisão de variantes e sinônimos antes da inclusão. Nenhuma ficha existente é removida.
- `loteInicial` reúne até 100 selecionados por categoria específica, sem completar artificialmente lotes menores que 50. Nos empates, o robô alterna combinações de marca e segmento. `expansao` retém os demais qualificados para próximas rodadas conforme a demanda.
- `categorias` reúne os caminhos da árvore, contagens de presentes, candidatos e selecionados por subárvore. Evite somar pais e filhos. `lacunas` contém as ausências identificadas.

Rode `node tools/site/testar-hunter.cjs` para verificar o contrato, incluindo bloqueios, duplicidades, categorias e lotes com milhares de registros sintéticos.
