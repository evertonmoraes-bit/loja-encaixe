/* Cofre do Encaixe AI Traffic. O projeto é público no GitHub, então venda, comissão e gasto só são guardados cifrados (AES-256-GCM).
   O mesmo arquivo roda no painel (navegador) e no motor (Node). A chave nunca vai para o projeto. */
const COFRE = (() => {
  const c = globalThis.crypto, te = new TextEncoder(), td = new TextDecoder();
  const b64 = b => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s) };
  const de64 = t => Uint8Array.from(atob(t), x => x.charCodeAt(0));
  const criar = () => b64(c.getRandomValues(new Uint8Array(32))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const valida = k => /^[A-Za-z0-9_-]{43}$/.test(k || "");
  const chave = async k => { if (!valida(k)) throw new Error("A chave do cofre precisa ter 43 letras e números, como o painel gera."); return c.subtle.importKey("raw", de64(k.replace(/-/g, "+").replace(/_/g, "/") + "="), "AES-GCM", false, ["encrypt", "decrypt"]) };
  // "uso" separa o arquivo do motor do arquivo do painel: um não abre no lugar do outro.
  const fechar = async (dados, k, uso) => { const iv = c.getRandomValues(new Uint8Array(12)); return JSON.stringify({ v: 1, iv: b64(iv), ct: b64(new Uint8Array(await c.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(uso) }, await chave(k), te.encode(JSON.stringify(dados))))) }) };
  const abrir = async (texto, k, uso) => { const e = JSON.parse(texto), ch = await chave(k); try { return JSON.parse(td.decode(await c.subtle.decrypt({ name: "AES-GCM", iv: de64(e.iv), additionalData: te.encode(uso) }, ch, de64(e.ct)))) } catch (_) { throw new Error("A chave do cofre não abre estes dados.") } };
  return { criar, valida, fechar, abrir };
})();
if (typeof module !== "undefined") module.exports = COFRE;
