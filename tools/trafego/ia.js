// Inteligência artificial opcional (API da Anthropic). Sem a chave, os robôs trabalham por regra. Nunca recebe venda, comissão nem dado de cliente.
module.exports = function ia(e, hoje, chave, buscar = globalThis.fetch, modelo = process.env.TRAFEGO_MODELO || 'claude-haiku-5-5') {
  if (e.ia.dia !== hoje.dia) e.ia = { dia: hoje.dia, n: 0 };
  return {
    ligada: !!chave, pode: () => !!chave && e.ia.n < e.config.iaChamadasDia,
    async pedir(texto) {
      if (!this.pode()) return null; e.ia.n++;
      try {
        const r = await buscar('https://api.anthropic.com/v1/messages', { method: 'POST', signal: AbortSignal.timeout(60000), headers: { 'content-type': 'application/json', 'x-api-key': chave, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: modelo, max_tokens: 1500, messages: [{ role: 'user', content: texto }] }) });
        if (!r.ok) throw new Error('resposta ' + r.status); const j = await r.json(), t = (j.content || []).filter(x => x.type === 'text').map(x => x.text).join(''), m = t.match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null;
      } catch (x) { e.alertas.push({ nivel: 'aviso', robo: 'creative', id: 'ia', texto: `A inteligência artificial não respondeu (${x.name === 'SyntaxError' ? 'texto fora do formato' : x.message}). Segui com os textos por regra.` }); return null }
    }
  };
};
