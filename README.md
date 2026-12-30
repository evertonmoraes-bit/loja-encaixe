# Loja Encaixe

Vitrine de afiliados da Amazon e do Mercado Livre em https://lojaencaixe.com.br. A versão 10.0 aceita ofertas da Shopee com comprovação da conta.

## Revisão da versão 10.0

A página inicial oferece as linhas Econômico, Select, Premium e Atacado. A classificação inicial usa os atributos do catálogo e pode ser revista no painel. Não comprova preço ou popularidade. O catálogo carrega 24 cartões por vez. O índice completo mantém a busca, os filtros e os favoritos, e a lista sem JavaScript leva às fichas.

Em `/painel/#marketplaces`, importe um JSON normalizado com os [dados do Global Hunter](tools/site/HUNTER.md) e os [indicadores](tools/site/INDICADORES.md). Os relatórios ficam na memória da aba. Não envie arquivos privados ao repositório. Confira na conta autorizada a vigência, a origem e o destino de cada oferta antes de preparar uma ficha. Guardar um rascunho no painel é uma ação separada e persiste os campos destinados à vitrine.

Guarde uma cópia da revisão atual antes de modificar a loja. Valide o resultado em uma cópia de trabalho com a rotina abaixo. Para recuperar uma versão anterior, gere e teste uma cópia da revisão salva e confira os dados e destinos cadastrados desde então. A publicação e uma eventual restauração do site dependem de autorização do responsável.

O site é estático e publicado pelo GitHub Pages. Tudo o que entra no branch `Save` é refeito, conferido e vai ao ar em um ou dois minutos (Actions, "Publicar loja").

## Painel da loja

lojaencaixe.com.br/painel/ cadastra produtos, imagens, links dos parceiros, categorias, ofertas e posições dos mais vendidos, sem mexer em arquivo.

- O painel grava em `dados/loja.json` usando uma chave do GitHub que vale só para este repositório (permissão "Contents: Read and write"). A chave fica no aparelho de quem usa e nunca vai para o projeto. O passo a passo está na própria tela "Chave".
- Sem chave, dá para preparar tudo e usar "Copiar as mudanças".
- As regras do que pode ser publicado estão em `painel/regras.js`. A conferência automática usa o mesmo arquivo.

## Onde mudar cada coisa

| Quero mudar | Onde | Depois |
| --- | --- | --- |
| Produtos, links, categorias, ofertas, posições | painel (ou `dados/loja.json`) | nada: a publicação refaz as páginas |
| ID da Amazon, Shopee ou Magalu, vitrine do Mercado Livre | `config.js` | nada |
| Contato, combinações, guias, seleção da página inicial | `tools/site/dados.js` | nada |
| Texto dos guias e das páginas Sobre, Privacidade, Créditos e Como ganhamos dinheiro | `tools/site/conteudo/` | nada |
| Estrutura das páginas | `tools/site/gerar.js` e `tools/site/base.js` | `node tools/site/gerar.js` para ver antes |
| Cores, letras e espaçamento | `site.css` | nada |
| Busca, filtros e prateleiras | `site.js` | nada |
| Comparador de lojas | `comparar.js` | nada |

As páginas `.html`, o `catalogo.js` e o `sitemap.xml` são gerados. Não edite esses arquivos à mão: cada publicação refaz todos eles.

## O que acontece sozinho

A cada mudança em `Save` e todo dia às 6h23 (Brasília), o GitHub:

1. refaz as páginas: troca os produtos de "Vale conferir o preço hoje" e a ordem dos Achadinhos, tira ofertas vencidas e posições de mais vendidos com mais de 14 dias;
2. confere tudo com `tools/site/conferir.js`. Se um link perder o ID de afiliado, uma página quebrar ou faltar imagem, a publicação para e a loja no ar continua como estava;
3. publica e abre as páginas principais para ver se estão no ar;
4. na rodada diária, anota o resultado em `dados/registro.json`, que aparece em Painel > Registro.

Nada disso abre a Amazon nem o Mercado Livre: os programas não permitem coleta automática. Preço, nota e posição ao vivo só podem entrar pela API de cada loja, que pede aprovação da conta de afiliado.

## Regras que o site segue

- Todo link da Amazon leva o ID de afiliado. O botão do Mercado Livre só aparece quando há um link gerado na conta de afiliado, e esse link nunca é alterado.
- Links de loja abrem em outra aba, são marcados como `sponsored` e dizem para onde levam.
- A frase pedida pela Amazon aparece no topo e no rodapé de todas as páginas, com a palavra "Publicidade".
- Sem preço, desconto, avaliação, estoque ou contagem regressiva escritos no site. A posição nos mais vendidos aparece com a data da consulta.
- O comparador só junta produtos com marca, modelo e medida conferidos nos dois anúncios. A conta usa os números que o visitante digita.
- As imagens são próprias ou autorizadas. Foto de anúncio não pode ser copiada.

Mais detalhes dos geradores em `tools/LEIA.md`.

## Catálogo e ajuda

O cliente pode guardar favoritos neste navegador, escolher grade ou lista e voltar à mesma consulta com os filtros e a quantidade de produtos que já carregou. Os links da loja continuam vindo de `dados/loja.json` e de `config.js`.

A ajuda consulta o catálogo no navegador. Para testar o chat com IA no computador, mantenha `OPENAI_API_KEY` no arquivo `.env.local` da pasta acima do repositório e use Node 24.

```sh
node --test tools/chat/server.test.js
node --env-file=../.env.local tools/chat/server.js --preview
```

Abra http://127.0.0.1:8787/ e selecione Ajuda. A prévia ativa a IA apenas no servidor local. Para atualizar as páginas da prévia, rode o gerador em uma cópia da loja.

O GitHub Pages serve apenas os arquivos públicos. No Railway, use o Dockerfile e cadastre `OPENAI_API_KEY` como segredo no serviço do chat. A origem permitida é https://lojaencaixe.com.br. A rota `GET /health` verifica se a variável existe. Confirme uma resposta real de `POST /api/chat` antes de definir `CHAT_IA` em config.js com a URL HTTPS completa do serviço terminada em /api/chat. Use `true` apenas para servidor na mesma origem e `false` para ajuda local.

O navegador envia até oito mensagens à IA via servidor. Em caso de falha, a página avisa e consulta o catálogo local. Após erro de saldo o servidor pausa as chamadas por um minuto. O limite é de 20 pedidos a cada dez minutos por endereço de conexão. Só habilite `CHAT_TRUST_PROXY=1` se o proxy substituir X-Forwarded-For pelo IP real do visitante.

## Verificação

Rode `node tools/site/gerar.js` e `node tools/site/conferir.js` em uma cópia do repositório. Para gerar as imagens de compartilhamento antes de criar as páginas, siga a etapa de instalação do Playwright e geração do arquivo `.github/workflows/pages.yml`. Depois da geração completa, rode `node tools/site/verificar-81.cjs` para conferir os destinos e as imagens e `node tools/site/testar-interface.cjs` para verificar a navegação no Chrome com as mesmas variáveis do Playwright. Os testes da interface usam as quantidades do catálogo de lançamento da 8.1.

Valide a curadoria com `node tools/site/testar-hunter.cjs`, os indicadores com `node tools/site/testar-indicadores.cjs` e a integração com `node tools/trafego/testar-global-hunter.cjs`. Na cópia gerada, use `node tools/site/testar-v10.cjs` com o mesmo Chrome e Playwright para testar a vitrine e o painel sem acessar parceiros.

Para simular os robôs rode `node tools/trafego/testar.js` e `node tools/trafego/testar-organico.js`. Veja as [instruções de atualização do script do Google Ads](tools/trafego/LEIA.md).
