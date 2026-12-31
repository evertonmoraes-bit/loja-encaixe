// Servidor local/self-hosted do assistente. Não exponha OPENAI_API_KEY em arquivos do site.
// Uso local: node --env-file=../.env.local tools/chat/server.js --preview
const http = require("http");
const fs = require("fs");
const path = require("path");
const piloto = require("../site/piloto");

const RAIZ = path.resolve(__dirname, "..", "..");
const LOJA = JSON.parse(fs.readFileSync(path.join(RAIZ, "dados", "loja.json"), "utf8"));
const PORTA = Number(process.env.PORT || 8787);
const API_KEY = process.env.OPENAI_API_KEY || "";
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const preview = process.argv.includes("--preview") ? require("./preview") : null;
const host = preview ? "127.0.0.1" : process.env.HOST_CHAT || "127.0.0.1";
const ORIGIN = preview ? "http://127.0.0.1:" + PORTA : process.env.CHAT_ALLOWED_ORIGIN;
let pausaAte = 0;
const LIMITES = new Map();
const FAQ = [
  ["A Encaixe vende os produtos?", "Não. A Encaixe indica produtos e leva você até a loja parceira, que vende, cobra e entrega. Veja o nome do parceiro no botão de cada produto."],
  ["Pago mais por comprar pelos links da Encaixe?", "Não. O preço é o mesmo de quem entra direto na loja. A loja pode pagar uma comissão à Encaixe pelas compras qualificadas."],
  ["Por que não aparece o preço aqui?", "Os preços mudam ao longo do dia. O valor certo é o que aparece no site da loja quando você abre o produto."],
  ["Como funcionam o frete e a devolução?", "Frete, prazo e devolução seguem as regras da loja parceira e aparecem na página do produto antes do pagamento."],
  ["Como escolher um produto?", "Leia a página do produto e confira medidas, material, voltagem e compatibilidade antes de comprar."]
];

function dentroDoLimite(ip) {
  const agora = Date.now(), janela = 10 * 60 * 1000, limite = 20;
  const registros = (LIMITES.get(ip) || []).filter(timestamp => agora - timestamp < janela);
  if (registros.length >= limite) { LIMITES.set(ip, registros); return false }
  registros.push(agora); LIMITES.set(ip, registros); return true;
}

setInterval(() => {
  const agora = Date.now(), janela = 10 * 60 * 1000;
  for (const [ip, registros] of LIMITES) {
    const ativos = registros.filter(timestamp => agora - timestamp < janela);
    if (ativos.length) LIMITES.set(ip, ativos); else LIMITES.delete(ip);
  }
}, 10 * 60 * 1000).unref();

const limpar = texto => String(texto || "").replace(/[\u0000-\u001f]/g, " ").trim();
const normalizar = texto => String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// A vitrine e o assistente devem descrever as mesmas variantes e ressalvas.
// Não usar termos de busca comerciais como se fossem especificações do produto.
const temShopee = LOJA.produtos.some(p => p.ativo !== false && p.shopee);
const catalogo = LOJA.produtos
  .filter(p => p.ativo !== false)
  .map(piloto.exibir)
  .map(p => ({
    id: p.id,
    nome: p.nome,
    categoria: p.dep || p.comodo || "",
    resumo: p.resumo || "",
    busca: piloto.resumo(p) ? p.nome : p.busca || p.nome,
    ...(piloto.resumo(p) ? { orientacao: piloto.resumo(p).atencao } : {}),
    palavras: p.palavras || "",
    medidas: p.medidas || "",
    url: `https://lojaencaixe.com.br/produtos/${p.id}.html`
  }));

const instruction = `Você é o assistente da Loja Encaixe.
Responda em português do Brasil, de forma objetiva e segura.
Use somente o FAQ e os produtos fornecidos no contexto. Não invente preço, desconto, estoque, nota, avaliação, prazo de entrega, compatibilidade, especificações ou certificação.
Respeite o campo orientacao de cada ficha. Se houver divergência, informe a dúvida e peça a confirmação do vendedor antes da compra.
${temShopee ? "" : "As ofertas da Shopee estão suspensas. Não recomende produtos ou links da Shopee."}
Quando houver dúvida, diga que o visitante deve conferir a ficha e a loja parceira.
Indique no máximo três produtos. Use somente links exatos do catálogo, em texto simples, sem Markdown.
Não prometa que um produto vende ou entrega. Não peça dados pessoais, pagamento ou senha.
Se perguntarem sobre temas médicos, segurança ou violência, dê cautela comum e sugira orientação profissional quando apropriado.
A venda e a entrega são da loja parceira indicada na ficha. Os links de busca podem mostrar vários produtos.
`;

function responder(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(body));
}

function lerJson(req) {
  return new Promise((resolve, reject) => {
    req.setEncoding("utf8");
    let tamanho = 0, texto = "", terminado = false;
    req.on("data", pedaco => {
      if (terminado) return;
      tamanho += Buffer.byteLength(pedaco);
      if (tamanho > 32_000) {
        terminado = true;
        reject(new Error("payload_too_large"));
        req.resume();
        return;
      }
      texto += pedaco;
    });
    req.on("end", () => {
      if (terminado) return;
      terminado = true;
      try { resolve(JSON.parse(texto || "{}")) } catch (_) { reject(new Error("invalid_json")) }
    });
    req.on("error", error => { if (!terminado) { terminado = true; reject(error) } });
  });
}

async function openai(messages) {
  if (!API_KEY) throw new Error("missing_api_key");
  const pergunta = normalizar(messages.filter(m => m.role === "user").at(-1)?.content || "");
  if (!temShopee && /\b(shopee|collshp)\b/.test(pergunta) && !/\b(amazon|mercado livre)\b/.test(pergunta)) {
    return "As ofertas da Shopee estão suspensas na Loja Encaixe. Você pode consultar as opções da Amazon e do Mercado Livre.";
  }
  const tokens = [...new Set(pergunta.split(/[^a-z0-9]+/).filter(x => x.length > 2 &&
    !/^(uma|para|com|por|quero|qual|que|como|tem|voce|voces|preciso|escolher|comprar)$/.test(x)))];
  const produtos = catalogo.map(p => {
    const texto = normalizar([p.nome, p.categoria, p.resumo, p.busca, p.palavras, p.medidas].join(" "));
    const nome = normalizar(p.nome);
    const pontos = tokens.reduce((n, token) => n + (nome.includes(token) ? 4 : texto.includes(token) ? 1 : 0), 0);
    return { p, pontos };
  }).filter(x => x.pontos).sort((a, b) => b.pontos - a.pontos).slice(0, 12).map(x => x.p);
  const contexto = JSON.stringify({ faq: FAQ, produtos });
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL, store: false,
      instructions: `${instruction}Contexto autorizado da loja (FAQ e produtos mais relevantes): ${contexto}`,
      input: messages,
      max_output_tokens: 500,
      temperature: 0.2
    })
  });
  if (!response.ok) {
    const code = (await response.json().catch(()=>null))?.error?.code;
    if (["credit_balance_exhausted","insufficient_quota"].includes(code)) pausaAte = Date.now()+60000;
    console.warn("OpenAI HTTP", response.status, pausaAte > Date.now() ? "sem saldo" : "indisponível");
    throw new Error("openai_unavailable");
  }
  const data = await response.json();
  const text = data.output_text || data.output?.map(item => item.content?.map(c => c.text || "").join("")).join("\n") || "";
  return limpar(text).slice(0, 4000);
}

const server = http.createServer(async (req, res) => {
  if (preview && req.method === "GET" && req.headers.host === "127.0.0.1:"+PORTA) return preview(req,res);
  if (req.url === "/health" && req.method === "GET") return responder(res, API_KEY ? 200 : 503, {configured: Boolean(API_KEY)});
  if (req.url !== "/api/chat") return responder(res,404,{error:"not_found"});
  const origin = req.headers.origin;
  if (!origin || origin !== (ORIGIN || "https://"+req.headers.host)) return responder(res,403,{error:"origin_not_allowed"});
  res.setHeader("Access-Control-Allow-Origin",origin);
  res.setHeader("Vary","Origin");
  if (req.method === "OPTIONS") {
    res.writeHead(204, {"Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"Content-Type"});
    return res.end();
  }
  if (req.method !== "POST") return responder(res,405,{error:"method"});
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||"")) return responder(res,415,{error:"json_required"});
  if (!API_KEY || Date.now()<pausaAte) return responder(res,503,{error:"chat_unavailable"});
  try {
    const forwarded = process.env.CHAT_TRUST_PROXY === "1" && req.headers["x-forwarded-for"];
    const ip = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.socket.remoteAddress || "desconhecido";
    if (!dentroDoLimite(ip)) return responder(res, 429, { error: "too_many_requests" });
    const body = await lerJson(req);
    const messages = Array.isArray(body?.messages) ? body.messages.slice(-8).map(m => ({
      role: m?.role === "assistant" ? "assistant" : "user",
      content: limpar(m?.content).slice(0, 500)
    })).filter(m => m.content) : [];
    if (messages.at(-1)?.role !== "user") return responder(res, 400, { error: "message_required" });
    const message = await openai(messages);
    if (!message) throw new Error("empty_model_response");
    responder(res, 200, { message });
  } catch (error) {
    const status = error.message === "payload_too_large" ? 413 : error.message === "invalid_json" || error.message === "message_required" ? 400 : 502;
    responder(res, status, { error: status === 502 ? "chat_unavailable" : error.message });
  }
});

module.exports = server;
if (require.main === module) server.listen(PORTA, host, () => console.log("Assistente Encaixe em http://"+host+":"+PORTA));
