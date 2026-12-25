// Servidor local/self-hosted do assistente. Não exponha OPENAI_API_KEY em arquivos do site.
// Uso: OPENAI_API_KEY=... node tools/chat/server.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..", "..");
const LOJA = JSON.parse(fs.readFileSync(path.join(RAIZ, "dados", "loja.json"), "utf8"));
const PORTA = Number(process.env.PORT || 8787);
const API_KEY = process.env.OPENAI_API_KEY || "";
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const ORIGIN = process.env.CHAT_ALLOWED_ORIGIN || "";
const LIMITES = new Map();
const FAQ = [
  ["A Encaixe vende os produtos?", "Não. A Encaixe indica produtos e leva você até a loja parceira, que vende, cobra e entrega. Hoje são a Amazon e o Mercado Livre."],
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
const catalogo = LOJA.produtos
  .filter(p => p.ativo !== false)
  .map(p => ({
    id: p.id,
    nome: p.nome,
    categoria: p.dep || p.comodo || "",
    resumo: p.resumo || "",
    busca: p.busca || p.nome,
    palavras: p.palavras || "",
    medidas: p.medidas || "",
    url: `https://lojaencaixe.com.br/produtos/${p.id}.html`
  }));

const instruction = `Você é o assistente da Loja Encaixe.
Responda em português do Brasil, de forma objetiva e segura.
Use somente o FAQ e os produtos fornecidos no contexto. Não invente preço, desconto, estoque, nota, avaliação, prazo de entrega, compatibilidade, especificações ou certificação.
Quando houver dúvida, diga que o visitante deve conferir a ficha e a loja parceira.
Indique apenas URLs do catálogo fornecido ou URLs https://lojaencaixe.com.br/...
Não prometa que um produto vende ou entrega. Não peça dados pessoais, pagamento ou senha.
Se perguntarem sobre temas médicos, segurança ou violência, dê cautela comum e sugira orientação profissional quando apropriado.
A loja não vende diretamente: vende a Amazon ou o Mercado Livre. Links podem ser páginas de indicação.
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
    let tamanho = 0, texto = "", terminado = false;
    req.on("data", pedaco => {
      if (terminado) return;
      tamanho += pedaco.length;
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
  const tokens = pergunta.split(/[^a-z0-9]+/).filter(x => x.length > 2);
  const produtos = catalogo.map(p => {
    const texto = normalizar([p.nome, p.categoria, p.resumo, p.busca, p.palavras, p.medidas].join(" "));
    const pontos = tokens.reduce((n, token) => n + (texto.includes(token) ? 1 : 0), 0);
    return { p, pontos };
  }).filter(x => x.pontos).sort((a, b) => b.pontos - a.pontos).slice(0, 12).map(x => x.p);
  const contexto = JSON.stringify({ faq: FAQ, produtos });
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      instructions: `${instruction}Contexto autorizado da loja (FAQ e produtos mais relevantes): ${contexto}`,
      input: messages,
      max_output_tokens: 500,
      temperature: 0.2
    })
  });
  if (!response.ok) throw new Error(`openai_${response.status}`);
  const data = await response.json();
  const text = data.output_text || data.output?.map(item => item.content?.map(c => c.text || "").join("")).join("\n") || "";
  return limpar(text).slice(0, 4000);
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, { "Allow": "POST, OPTIONS", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" });
    return res.end();
  }
  if (req.url !== "/api/chat" || req.method !== "POST") return responder(res, 404, { error: "not_found" });
  try {
    const origin = req.headers.origin;
    if (origin) {
      let origemPermitida = ORIGIN ? origin === ORIGIN : false;
      if (!ORIGIN && req.headers.host) {
        try { origemPermitida = new URL(origin).host === req.headers.host } catch (_) { origemPermitida = false }
      }
      if (!origemPermitida) return responder(res, 403, { error: "origin_not_allowed" });
    }
    const forwarded = process.env.CHAT_TRUST_PROXY === "1" && req.headers["x-forwarded-for"];
    const ip = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.socket.remoteAddress || "desconhecido";
    if (!dentroDoLimite(ip)) return responder(res, 429, { error: "too_many_requests" });
    const body = await lerJson(req);
    const messages = Array.isArray(body.messages) ? body.messages.slice(-8).map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: limpar(m.content).slice(0, 500)
    })).filter(m => m.content) : [];
    if (!messages.length) return responder(res, 400, { error: "message_required" });
    const message = await openai(messages);
    if (!message) throw new Error("empty_model_response");
    responder(res, 200, { message });
  } catch (error) {
    const status = error.message === "payload_too_large" ? 413 : error.message === "invalid_json" || error.message === "message_required" ? 400 : 502;
    responder(res, status, { error: status === 502 ? "chat_unavailable" : error.message });
  }
});

server.listen(PORTA, "127.0.0.1", () => console.log(`Assistente Encaixe em http://127.0.0.1:${PORTA}/api/chat`));
