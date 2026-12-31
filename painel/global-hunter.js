/* Encaixe Global Hunter. Avalia um retrato local, sem abrir os links nem publicar.
   Os pontos são uma avaliação editorial documentada, não dados de vendas. */
const GLOBAL_HUNTER = (() => {
  'use strict';
  const PESOS = Object.freeze({
    demanda: 20, diferenciacao: 20, vendedor: 15, preco: 15,
    comissao: 10, avaliacoes: 10, entrega: 5, visual: 5
  });
  const LIMITES = Object.freeze({ diasOferta: 7, diasArvore: 30, notaExclusiva: 80, lote: 100 });
  const FONTES = new Set(['Shopee Afiliados', 'Shopee Open API']);
  const SEGMENTOS = new Set(['Econômico', 'Select', 'Premium', 'Atacado']);
  const texto = v => typeof v === 'string' && !!v.trim() && !/[<>\u0000-\u001f\u007f]/u.test(v);
  const codigo = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
  const objeto = v => v && typeof v === 'object' && !Array.isArray(v);
  const normalizar = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const assinatura = s => normalizar(s).split('-')
    .filter(p => !['a', 'o', 'de', 'da', 'do', 'das', 'dos', 'para', 'com', 'e', 'em'].includes(p))
    .sort().join('-');
  const dia = data => {
    if (typeof data !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(data)) return NaN;
    const d = Date.parse(data);
    return Number.isFinite(d) && new Date(d).toISOString().slice(0, 10) === data ? d / 86400000 : NaN;
  };
  const atual = (x, hoje, max) => {
    const idade = hoje - dia(x.data);
    return FONTES.has(x.fonte) && idade >= 0 && idade <= max;
  };
  // Só o formato curto aprovado para a importação BR. Não seguir, reescrever ou inferir titularidade.
  const linkValido = link => typeof link === 'string' && /^https:\/\/s\.shopee\.com\.br\/[a-zA-Z0-9]{10}$/.test(link);
  const dinheiro = n => Number.isFinite(n) && n > 0 && Number.isSafeInteger(Math.round(n * 100))
    && Math.round(n * 100) / 100 === n;
  const gtinValido = v => {
    if (typeof v !== 'string' || !/^(?:\d{8}|\d{12,14})$/.test(v) || /^(\d)\1+$/.test(v)) return false;
    return [...v].reverse().reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0;
  };

  function mapear(produtos, categorias, hoje) {
    const locais = new Map(), mapa = new Map();
    for (const p of produtos) {
      for (const nome of [p.dep, p.comodo, p.categoria, p.grupo, p.temaEncaixe]) {
        const k = normalizar(nome);
        if (!k) continue;
        if (!locais.has(k)) locais.set(k, new Set());
        if (p.ativo !== false) locais.get(k).add(p.id);
      }
    }
    for (const [i, c] of categorias.entries()) {
      if (!objeto(c) || !codigo(c.id) || !texto(c.nome) || (c.pai != null && !codigo(c.pai))
        || (c.elegivel != null && typeof c.elegivel !== 'boolean'))
        throw new Error('Categoria inválida na linha ' + (i + 1) + '. Confira id, nome, pai e elegibilidade.');
      if (mapa.has(c.id)) throw new Error('Identificador de categoria repetido na linha ' + (i + 1) + '.');
      const ids = new Set();
      if (c.equivalentes != null) {
        if (!Array.isArray(c.equivalentes)) throw new Error('Use uma lista de equivalentes na categoria ' + c.id + '.');
        for (const k of c.equivalentes) {
          if (!texto(k) || !locais.has(normalizar(k))) throw new Error('Categoria local desconhecida no mapeamento de ' + c.id + '.');
          for (const id of locais.get(normalizar(k))) ids.add(id);
        }
      }
      mapa.set(c.id, {
        id: c.id, nome: c.nome, pai: c.pai ?? null, elegivel: c.elegivel ?? null,
        verificada: atual(c, hoje, LIMITES.diasArvore), mapeada: c.equivalentes != null,
        candidatos: 0, selecionados: 0, ids, filhos: []
      });
    }
    // Resolver a árvore sem depender da ordem da exportação nem usar recursão.
    const fila = [];
    for (const c of mapa.values()) {
      if (c.pai === null) fila.push(c);
      else if (!mapa.has(c.pai)) throw new Error('Categoria sem pai conhecido no arquivo, id ' + c.id + '.');
      else mapa.get(c.pai).filhos.push(c);
    }
    for (const c of fila) {
      const pai = mapa.get(c.pai);
      c.caminho = pai ? pai.caminho + ' › ' + c.nome : c.nome;
      c.verificada = c.verificada && (!pai || pai.verificada);
      if (pai?.elegivel === false) c.elegivel = false;
      for (const filho of c.filhos) fila.push(filho);
    }
    if (fila.length !== mapa.size) throw new Error('A árvore de categorias contém um ciclo.');
    return { mapa, fila };
  }

  function resumir(fila) {
    for (let i = fila.length - 1; i >= 0; i--) {
      const c = fila[i];
      for (const filho of c.filhos) {
        for (const id of filho.ids) c.ids.add(id);
        c.candidatos += filho.candidatos;
        c.selecionados += filho.selecionados;
      }
      // Sem um mapeamento integral não há base para afirmar ausência na categoria.
      c.mapeada = c.mapeada && c.filhos.every(f => f.mapeada && f.verificada);
      c.presentes = c.mapeada ? c.ids.size : null;
    }
    return fila.map(({ ids, filhos, ...resumo }) => resumo);
  }

  // Os cadastros antigos costumam indicar o tamanho do pacote só no título.
  function unidades(p) {
    if (Number.isSafeInteger(p.quantidade) && p.quantidade > 0) return p.quantidade;
    const explicita = p.nome.match(/\b(?:kit|pacote|conjunto)\s+(?:(?:de|com)\s+)?(\d+)\b/i)
      || p.nome.match(/\b(\d+)\s+(?:unidades|peças|pacotes)\b/i);
    return Number(explicita?.[1]) || 1;
  }

  // A chave do pacote distingue um kit de uma unidade do mesmo modelo.
  function chaves(p, oferta) {
    const q = unidades(p);
    const ch = ['id:' + p.id], link = oferta ? p.link : p.shopee;
    if (linkValido(link)) ch.push('link:' + link);
    if (!oferta && codigo(p.shopeeItem)) ch.push('id:' + p.shopeeItem);
    if (gtinValido(p.gtin)) ch.push('gtin:' + p.gtin.padStart(14, '0'));
    if (typeof p.asin === 'string' && /^[A-Z0-9]{10}$/.test(p.asin)) ch.push('asin:' + p.asin);
    const ml = p.mlId || (!oferta && p.ml_pagina?.match(/\bMLB-?\d+\b/)?.[0]);
    if (typeof ml === 'string' && /^MLB-?\d+$/.test(ml)) ch.push('ml:' + ml.replace('-', ''));
    const nome = assinatura(p.nome), modelo = assinatura(p.modelo), marca = assinatura(p.marca);
    if (nome) ch.push('nome:' + nome + ':' + q);
    if (marca && modelo) ch.push('modelo:' + marca + ':' + modelo + ':' + q);
    return ch;
  }

  function indexar(produtos) {
    const indice = new Map(), palavras = new Map();
    for (const p of produtos) {
      if (!objeto(p) || !texto(p.id) || !texto(p.nome)) throw new Error('Produto sem identificador ou nome no catálogo de referência.');
      for (const chave of chaves(p, false)) indice.set(chave, p.id);
      const tokens = new Set(normalizar(p.nome + ' ' + (p.marca || '') + ' ' + (p.modelo || '')).split('-'));
      const item = { id: p.id, tokens, ativo: p.ativo !== false, quantidade: unidades(p) };
      for (const t of tokens) {
        if (!palavras.has(t)) palavras.set(t, []);
        palavras.get(t).push(item);
      }
    }
    // Produtos antigos não têm um campo de marca ou modelo. Procurar os termos no mesmo título.
    function procurar(termos, quantidade) {
      const tokens = normalizar(termos).split('-');
      if (!tokens[0]) return null;
      const menor = tokens.map(t => palavras.get(t) || []).reduce((a, b) => a.length < b.length ? a : b);
      return menor.find(p => (quantidade ? p.quantidade === quantidade : p.ativo) && tokens.every(t => p.tokens.has(t)))?.id || null;
    }
    return { indice, procurar };
  }

  function avaliar(o, i, mapa, hoje, procurar) {
    if (!objeto(o) || !codigo(o.id) || !texto(o.nome) || !codigo(o.categoriaId))
      throw new Error('Oferta inválida na linha ' + (i + 1) + '. Confira id, nome e categoriaId.');
    const c = mapa.get(o.categoriaId), motivos = [], pontos = {}, faltam = [];
    if (c) c.candidatos++;
    if (!c?.verificada || !c.elegivel) motivos.push('Categoria sem elegibilidade atual comprovada.');
    if (!atual(o, hoje, LIMITES.diasOferta)) motivos.push('Fonte ou data da oferta não confirmada, vencida ou futura.');
    if (o.elegivel !== true) motivos.push('Elegibilidade da oferta pendente.');
    if (o.permitido !== true || o.autenticidadeConfirmada !== true) motivos.push('Revisar permissão e autenticidade.');
    if (o.disponivel !== true) motivos.push('Sem disponibilidade confirmada.');
    if (o.imagemAutorizada !== true) motivos.push('Imagem autorizada pendente.');
    const link = linkValido(o.link) ? o.link : null;
    if (!link) motivos.push('Formato do link Shopee não aceito.');
    if (o.afiliadoConfirmado !== true || !texto(o.provaLink)) motivos.push('Falta comprovar o destino e a atribuição do link no portal.');
    const quantidade = Number.isSafeInteger(o.quantidade) && o.quantidade > 0 ? o.quantidade : null;
    if (!quantidade) motivos.push('Quantidade inválida.');
    const segmento = quantidade > 1 ? 'Atacado' : SEGMENTOS.has(o.segmento) && o.segmento !== 'Atacado' ? o.segmento : null;
    if (!segmento) motivos.push('Segmento pendente ou incompatível com a quantidade.');
    const marca = texto(o.marca) ? o.marca : null, modelo = texto(o.modelo) ? o.modelo : null;
    if (!marca || !modelo) motivos.push('Faltam marca ou modelo para a comparação.');
    if (!codigo(o.vendedorId)) motivos.push('Código público da loja pendente.');
    if (o.gtin != null && !gtinValido(o.gtin)) motivos.push('GTIN inválido.');
    const preco = dinheiro(o.preco) ? o.preco : null;
    const comissao = Number.isFinite(o.comissao) && o.comissao >= 0 && o.comissao <= 100 ? o.comissao : null;
    const diferencaPreco = preco && dinheiro(o.precoReferencia) ? Math.round((preco / o.precoReferencia - 1) * 10000) / 100 : null;
    if (preco === null || comissao === null) motivos.push('Preço ou comissão sem valor verificável.');
    for (const [campo, max] of Object.entries(PESOS)) {
      const valor = o.pontos?.[campo];
      if (!Number.isInteger(valor) || valor < 0 || valor > max || !texto(o.evidencias?.[campo])
        || (campo === 'comissao' && (comissao === null || (comissao === 0 && valor !== 0)))
        || (campo === 'preco' && preco === null)) {
        pontos[campo] = null;
        faltam.push(campo);
      } else pontos[campo] = valor;
    }
    const nota = faltam.length || !atual(o, hoje, LIMITES.diasOferta) ? null : Object.values(pontos).reduce((s, p) => s + p, 0);
    if (faltam.length) motivos.push('Revisar pontos e evidências de ' + faltam.join(', ') + '.');
    else if (nota !== null && nota <= LIMITES.notaExclusiva) motivos.push('Pontuação de até 80.');
    return {
      id: o.id, vendedorId: o.vendedorId, nome: o.nome, categoriaId: o.categoriaId, categoria: c?.caminho || null,
      marca, modelo, gtin:gtinValido(o.gtin)?o.gtin:null, quantidade, segmento, nota, pontos, motivos, duplicadoDe: null, selecionado: false,
      link, preco, comissao, diferencaPreco, marcaDetectada: marca ? !!procurar(marca) : null,
      data: Number.isFinite(dia(o.data)) ? o.data : null, fonte: FONTES.has(o.fonte) ? o.fonte : null, lote: null
    };
  }

  // Em empate, alternar marcas e linhas antes de repetir a mesma combinação.
  function lotear(selecionados, mapa) {
    const repeticoes = new Map(), grupos = new Map();
    for (const item of selecionados) {
      const chave = [item.categoriaId, item.nota, normalizar(item.marca), item.segmento].join('|');
      const vez = repeticoes.get(chave) || 0;
      repeticoes.set(chave, vez + 1);
      grupos.set(item, vez);
    }
    selecionados.sort((a, b) => b.nota - a.nota || grupos.get(a) - grupos.get(b));
    for (const item of selecionados)
      item.lote = ++mapa.get(item.categoriaId).selecionados <= LIMITES.lote ? 'inicial' : 'expansão';
  }

  function analisar(produtos, ofertas, categorias, hoje) {
    if (![produtos, ofertas, categorias].every(Array.isArray)) throw new Error('Envie listas de produtos, ofertas e categorias.');
    const data = dia(hoje);
    if (!Number.isFinite(data)) throw new Error('Informe a data da análise em AAAA-MM-DD.');
    const porFicha = new Map(produtos.map(p=>[p?.id,p]));
    const { indice, procurar } = indexar(produtos), { mapa, fila } = mapear(produtos, categorias, data);
    const linhas = ofertas.map((o, i) => ({ item: avaliar(o, i, mapa, data, procurar), chaves: chaves(o, true), origem:o }));
    // Um link não pode comprovar ao mesmo tempo a atribuição de dois produtos distintos.
    const repetidos = new Set(), links = new Map(), conflitos = new Set(), porId = new Map(), ambiguos = new Set(), vendedores = new Map();
    for (const { item } of linhas) {
      if (porId.has(item.id)) repetidos.add(item.id);
      if (porId.has(item.id) && (porId.get(item.id) !== item.link || vendedores.get(item.id) !== item.vendedorId)) ambiguos.add(item.id);
      vendedores.set(item.id,item.vendedorId);
      porId.set(item.id,item.link);
    }
    for (const { item } of linhas) if (ambiguos.has(item.id))
      item.motivos.push('Identificador com destinos conflitantes no lote. Revise as variações.');
    for (const { item } of linhas) if (item.link) {
      if (links.has(item.link) && links.get(item.link) !== item.id) conflitos.add(item.link);
      links.set(item.link, item.id);
    }
    for (const { item } of linhas) if (conflitos.has(item.link))
      item.motivos.push('Link atribuído a identificadores diferentes. Conferir no portal.');
    // Priorizar candidatos documentados antes da deduplicação. Um item vencido não deve excluir uma oferta válida.
    const ordem = (a, b) => (b.nota ?? -1) - (a.nota ?? -1) || a.id.localeCompare(b.id, 'pt-BR');
    linhas.sort((a, b) => Number(!!a.item.motivos.length) - Number(!!b.item.motivos.length) || ordem(a.item, b.item));
    for (const { item, chaves, origem } of linhas) {
      const repetido = chaves.find(k => indice.has(k));
      const similar = item.marca && item.modelo && item.quantidade && procurar(item.marca + ' ' + item.modelo, item.quantidade);
      // Uma sugestão de busca pode ganhar um destino individual sem criar outro produto.
      // O vínculo é sempre explícito, comprovado e revisto na ficha. Nunca substituir um parceiro.
      if (origem.fichaId != null) {
        const ficha = porFicha.get(origem.fichaId);
        const conflitante = (similar && similar !== ficha?.id) ||
          chaves.some(k => indice.has(k) && indice.get(k) !== ficha?.id);
        if (conflitante || repetidos.has(item.id) || !texto(origem.provaEquivalencia) ||
            !ficha || ficha.ativo === false || !ficha.busca || ficha.asin || ficha.ml || ficha.shopee ||
            (ficha.gtin && ficha.gtin !== item.gtin) || unidades(ficha) !== item.quantidade) {
          item.motivos.push('Revisar vínculo, quantidade e equivalência com a ficha de busca.');
        }
        if (!item.motivos.length) {
          item.vincular = ficha.id;
          for (const chave of chaves) indice.set(chave, ficha.id);
        }
        continue;
      }
      if (repetido || similar) {
        item.duplicadoDe = repetido ? indice.get(repetido) : similar;
        item.motivos.push('Possível equivalente de ' + item.duplicadoDe + '. Revisar antes de incluir.');
      } else {
        for (const chave of chaves) indice.set(chave, item.id);
      }
      item.selecionado = !item.motivos.length;
    }
    const ranking = linhas.map(l => l.item).sort(ordem), selecionados = ranking.filter(o => o.selecionado);
    lotear(selecionados, mapa);
    const arvore = resumir(fila);
    return {
      ranking, selecionados, categorias: arvore,
      loteInicial: selecionados.filter(o => o.lote === 'inicial'), expansao: selecionados.filter(o => o.lote === 'expansão'),
      lacunas: arvore.filter(c => c.verificada && c.elegivel && c.presentes === 0)
    };
  }
  return Object.freeze({ analisar, linkValido, PESOS, LIMITES });
})();
if (typeof module !== 'undefined') module.exports = GLOBAL_HUNTER;
