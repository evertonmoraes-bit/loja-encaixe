/* Relatórios normalizados de parceiros, processados em memória. Contrato em tools/site/INDICADORES.md. */
const INDICADORES = (() => {
  "use strict";
  const CANAIS = ["amazon", "ml", "shopee"];
  const TOTAIS = ["cliques", "conversoes", "confirmada", "pendente", "estimada"];
  const VALORES = ["confirmada", "pendente", "estimada"];
  const OFERTA = ["preco", "taxa", "disponivel", "link"];
  const CAMPOS = new Set(["data", "marketplace", "id", ...TOTAIS, ...OFERTA]);
  const DIA = 86400000;

  function dataValida(d) {
    return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
      Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
  }

  function destino(p, canal) {
    if (canal === "amazon") return p.asin ? "direto" : p.busca ? "busca" : null;
    return p[canal] ? "direto" : null;
  }

  function centavos(n) {
    const c = Math.round(n * 100);
    return Number.isSafeInteger(c) && c / 100 === n;
  }

  // Não converte textos, valores ausentes ou campos de uma busca em medições de produto.
  function normalizar(r, estado) {
    const dados = {};
    for (const [campo, valor] of Object.entries(r)) {
      if (!CAMPOS.has(campo)) return null;
      if (valor == null || ["data", "marketplace", "id"].includes(campo)) continue;
      if (estado === "busca" && ["preco", "taxa", "disponivel"].includes(campo)) return null;
      if (campo === "link") {
        if (valor !== "valido" && valor !== "invalido") return null;
      } else if (campo === "disponivel") {
        if (typeof valor !== "boolean") return null;
      } else {
        if (!Number.isFinite(valor) || valor < 0) return null;
        if (campo === "taxa" && valor > 100) return null;
        if (campo === "preco" && (!valor || !centavos(valor))) return null;
        if (VALORES.includes(campo) && !centavos(valor)) return null;
        if ((campo === "cliques" || campo === "conversoes") && !Number.isSafeInteger(valor)) return null;
      }
      dados[campo] = valor;
    }
    return Object.keys(dados).length ? dados : null;
  }

  function indexar(produtos, registros, hoje, resumo) {
    const canais = new Map(CANAIS.map(c => [c, new Map()]));
    for (const p of produtos) {
      if (p.ativo === false) continue;
      for (const [canal, fichas] of canais) {
        const estado = destino(p, canal);
        if (!estado) continue;
        if (fichas.has(p.id)) throw new Error("Há fichas ativas com o mesmo identificador.");
        fichas.set(p.id, { p, estado, dias: new Map() });
      }
    }
    for (const r of registros) {
      const ficha = canais.get(r?.marketplace)?.get(r.id);
      const dados = ficha && dataValida(r.data) && r.data <= hoje && normalizar(r, ficha.estado);
      if (!dados) { resumo.ignorados++; continue; }
      const anterior = ficha.dias.get(r.data);
      if (anterior === null) continue; // O dia inteiro já foi isolado por conflito.
      if (!anterior) ficha.dias.set(r.data, dados);
      else if (Object.keys(dados).some(k => k in anterior && anterior[k] !== dados[k])) {
        ficha.dias.set(r.data, null);
        resumo.conflitos++;
      } else {
        if (Object.keys(dados).every(k => k in anterior)) resumo.repetidos++;
        Object.assign(anterior, dados);
      }
    }
    return canais;
  }

  const totais = valor => Object.fromEntries(TOTAIS.map(k => [k, valor]));
  function somar(a, b) {
    const total = (a ?? 0) + b;
    if (!Number.isSafeInteger(total)) throw new RangeError("Soma fora do intervalo numérico seguro.");
    return total;
  }
  function emReais(obj) {
    for (const k of VALORES) if (obj[k] != null) obj[k] /= 100;
    return obj;
  }

  function registrarOferta(canal, oferta, data, dados) {
    for (const campo of OFERTA) {
      if (!(campo in dados)) continue;
      const antes = oferta[campo], depois = dados[campo];
      if (antes !== null && antes !== depois) {
        canal.alteracoes.push({ id: oferta.id, nome: oferta.nome, campo, antes, depois,
          dataAnterior: oferta.datas[campo], data });
      }
      oferta[campo] = depois;
      oferta.datas[campo] = data;
      oferta.data = data;
    }
  }

  // A ausência de um dia não equivale a zero cliques. As duas semanas precisam estar completas.
  function crescimento(dias, fim) {
    let anterior = 0, atual = 0;
    for (let i = 0; i < 14; i++) {
      const data = new Date(fim - i * DIA).toISOString().slice(0, 10);
      const cliques = dias.get(data)?.cliques;
      if (cliques == null) return null;
      if (i < 7) atual = somar(atual, cliques);
      else anterior = somar(anterior, cliques);
    }
    if (!anterior || atual <= anterior) return null;
    return { anterior, atual, variacao: (atual - anterior) * 100 / anterior };
  }

  const recente = (a, b) => b.data.localeCompare(a.data) || a.id.localeCompare(b.id);
  function consolidar(fichas, fim, resumo) {
    const c = {
      produtos: fichas.size, diretos: 0, buscas: 0, registros: 0,
      ...totais(null), cobertura: totais(0), indisponiveis: [], invalidos: [],
      alteracoes: [], destaques: [], categorias: [], crescimento: [], ofertas: []
    };
    const categorias = new Map();
    for (const { p, estado, dias } of fichas.values()) {
      if (estado === "direto") c.diretos++;
      else c.buscas++;
      if (!dias.size) continue;
      const { id, nome } = p;
      const categoria = p.dep || p.comodo || p.categoria || "sem-categoria";
      const ficha = { id, nome, estado, categoria, ...totais(null) };
      const oferta = { id, nome, estado, categoria, preco: null, taxa: null, disponivel: null,
        link: null, data: null, datas: { preco: null, taxa: null, disponivel: null, link: null } };
      for (const data of [...dias.keys()].sort()) {
        const dados = dias.get(data);
        if (!dados) continue;
        c.registros++;
        if (!resumo.inicio || data < resumo.inicio) resumo.inicio = data;
        if (!resumo.fim || data > resumo.fim) resumo.fim = data;
        for (const k of TOTAIS) {
          if (!(k in dados)) continue;
          const valor = VALORES.includes(k) ? Math.round(dados[k] * 100) : dados[k];
          ficha[k] = somar(ficha[k], valor);
          c[k] = somar(c[k], valor);
          c.cobertura[k]++;
        }
        registrarOferta(c, oferta, data, dados);
      }
      if (ficha.confirmada != null) categorias.set(categoria, somar(categorias.get(categoria), ficha.confirmada));
      if (ficha.cliques != null || ficha.conversoes != null || ficha.confirmada != null)
        c.destaques.push(emReais(ficha));
      const tendencia = dias.size >= 14 && crescimento(dias, fim);
      if (tendencia) c.crescimento.push({ id, nome, ...tendencia });
      if (oferta.data) c.ofertas.push(oferta);
    }
    c.ofertas.sort(recente);
    c.indisponiveis = c.ofertas.filter(o => o.disponivel === false);
    c.invalidos = c.ofertas.filter(o => o.link === "invalido");
    c.alteracoes.sort((a, b) => recente(a, b) || a.campo.localeCompare(b.campo));
    c.destaques.sort((a, b) => (b.cliques ?? -1) - (a.cliques ?? -1) ||
      (b.conversoes ?? -1) - (a.conversoes ?? -1) || (b.confirmada ?? -1) - (a.confirmada ?? -1) ||
      a.id.localeCompare(b.id));
    c.categorias = [...categorias].map(([id, valor]) => ({ id, nome: id.replace(/-/g, " "), confirmada: valor / 100 }))
      .sort((a, b) => b.confirmada - a.confirmada || a.id.localeCompare(b.id));
    c.crescimento.sort((a, b) => b.variacao - a.variacao || a.id.localeCompare(b.id));
    return emReais(c);
  }

  function resumir(produtos, registros, hoje) {
    if (!Array.isArray(produtos) || !Array.isArray(registros) || !dataValida(hoje))
      throw new TypeError("Informe as listas de produtos e registros e uma data válida no formato AAAA-MM-DD.");
    const resumo = { inicio: null, fim: null, ignorados: 0, repetidos: 0, conflitos: 0 };
    for (const [canal, fichas] of indexar(produtos, registros, hoje, resumo)) {
      resumo[canal] = consolidar(fichas, Date.parse(hoje), resumo);
    }
    return resumo;
  }
  return { resumir };
})();
if (typeof module !== "undefined") module.exports = INDICADORES;
