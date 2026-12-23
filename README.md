# Loja Encaixe

Vitrine de afiliados de organização para casa: https://lojaencaixe.com.br

O site é estático e publicado pelo GitHub Pages. Tudo o que entra no branch `Save` vai ao ar em cerca de um minuto (Actions, "Publicar loja").

## Onde mudar cada coisa

| Quero mudar | Arquivo | Depois |
| --- | --- | --- |
| ID da Amazon, Shopee ou Magalu, links do Mercado Livre | `config.js` | nada: basta salvar no branch `Save` |
| Produtos, textos, categorias, destaques, combinações, guias | `tools/site/dados.js` | `node tools/site/gerar.js` |
| Texto dos guias e das páginas Sobre, Privacidade, Créditos e Como ganhamos dinheiro | `tools/site/conteudo/` | `node tools/site/gerar.js` |
| Estrutura das páginas | `tools/site/gerar.js` | `node tools/site/gerar.js` |
| Cores, letras e espaçamento | `site.css` | `node tools/site/gerar.js` |
| Busca, filtros e botões das lojas | `site.js` | `node tools/site/gerar.js` |
| Imagem de um produto | `img/produtos/` | veja "Imagens" em `tools/LEIA.md` |

As páginas `.html`, o `catalogo.js` e o `sitemap.xml` são gerados. Não edite esses arquivos à mão: a próxima geração apaga a mudança.

Ao ligar a Shopee ou o Magalu em `config.js`, os botões aparecem sozinhos. Os textos que citam "Amazon" e "Mercado Livre" (garantias e dúvidas da página inicial, em `tools/site/gerar.js`, e `transparencia.html`) precisam ser atualizados.

## Regras que o site segue

- Todo link de loja leva o ID de afiliado, abre em outra aba e é marcado como `sponsored`. O botão de uma loja só aparece quando há ID ou link para ela.
- O aviso de Associado da Amazon aparece no topo e no rodapé de todas as páginas, nos guias e ao lado do botão de compra.
- Sem preço, desconto, avaliação ou contagem regressiva inventados. As ofertas apontam para as páginas oficiais da loja.
- As imagens são próprias e ilustram o tipo de produto.

Mais detalhes dos geradores em `tools/LEIA.md`.
