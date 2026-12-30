/* ===== Configuração da loja: troque aqui =====
   Este arquivo vale para o site inteiro. Depois de salvar, a loja no ar atualiza sozinha em alguns minutos.
   O botão de cada loja parceira só aparece quando há um ID (ou link) de afiliado, para não mandar visita sem comissão. */
const TAG = "lojaencaixe-20";   // ID de Associado da Amazon
const ID_SHOPEE = "";
const ID_MAGALU = "";
const LINKS_ML = {};            // Mercado Livre: os links de cada produto são colados no painel da loja (lojaencaixe.com.br/painel/). Um link posto aqui vale no lugar dele. Ex.: {potes:"https://meli.la/..."}
const PERFIL_ML = "https://meli.la/29gaSdg";   // link do seu Perfil de afiliado no Mercado Livre (botão "Compartilhar perfil" no portal de afiliados)

// Endereço de cada loja. q = palavras da busca, id = produto, p = dados do produto (dados/loja.json).
// Com "asin", o botão da Amazon abre a página exata do produto; sem ele, abre a busca. O Mercado Livre só aparece com o link gerado na sua conta de afiliado.
const FAIXAS_AMAZON={economica:"-6000",intermediaria:"6001-15000",premium:"15001-"};
const LOJAS = [
  {id:"amazon", nome:"na Amazon",        url:(q,id,p)=>p&&p.asin?`https://www.amazon.com.br/dp/${p.asin}?tag=${TAG}`:q&&`https://www.amazon.com.br/s?k=${encodeURIComponent(q)}${p&&FAIXAS_AMAZON[p.faixa]?"&rh=p_36%3A"+FAIXAS_AMAZON[p.faixa]:""}&tag=${TAG}`},
  {id:"shopee", nome:"na Shopee", url:(_q,_id,p)=>p && p.shopee},
  {id:"ml",     nome:"no Mercado Livre", url:(q,id,p)=>LINKS_ML[id]||(p&&p.ml)},
];
// Ofertas: páginas da própria Amazon, onde o desconto e o preço são os do momento.
const OFERTAS = {
  dia:  `https://www.amazon.com.br/gp/goldbox?tag=${TAG}`,
  casa: `https://www.amazon.com.br/s?rh=n%3A17326888011%2Cp_n_deal_type%3A23565492011&tag=${TAG}`,   // utilidades domésticas, só "Ofertas do Dia"
  listas: url => {
    const lista = new URL(url);
    lista.searchParams.set("tag", TAG);
    return lista.href;
  },
};

if (typeof module !== "undefined") module.exports = {TAG, ID_SHOPEE, ID_MAGALU, LINKS_ML, PERFIL_ML, LOJAS, OFERTAS};

// false para ajuda local, true para mesma origem ou URL HTTPS completa de /api/chat.
const CHAT_IA = "https://assistente-encaixe-production.up.railway.app/api/chat";
if (typeof module !== "undefined") module.exports.CHAT_IA = CHAT_IA;
