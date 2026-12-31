/* O gerador e a grade incremental usam a mesma marcação. Somente atributos públicos. */
const VITRINE = (() => {
  'use strict';
  const linhas = {
    economico: 'Econômico', select: 'Select', premium: 'Premium', atacado: 'Atacado'
  };
  // Enquadramento editorial, sem inferência de preço ou promessa de desconto.
  // Conjuntos com quantidade explícita conferida na revisão do catálogo 8.1.
  const conjuntos = new Set([
    'faqueiro-tramontina-buzios','sabonete-dove-6-unidades','maleta-sparta-129','pato-gel-adesivo',
    'jogo-de-chaves-allen','jogo-fenda-phillips','jogo-de-chaves-combinadas','jogo-de-soquetes-com-catraca',
    'eda-excellent-12','etiquetas-termicas-resma-6000','gillette-mach3-sensitive-4','sacolas-pretas-30x40-100',
    'bobinas-termicas-57x30','forminhas-flor-40','discos-pluma-125-20'
  ]);
  function linha(p) {
    if (Object.hasOwn(linhas, p.segmento)) return p.segmento;
    if (p.ml || p.asin || p.shopee) {
      if (conjuntos.has(p.id) || /\bkit\b|\bcombo\b|\b\d+ (unidades|rolos|pares|pacotes)\b/i.test(p.nome)) return 'atacado';
    }
    const nivel = p.nivel || p.faixa;
    if (nivel === 'economica' || (!nivel && p.vitrines?.includes('achadinhos'))) return 'economico';
    if (nivel === 'premium' || (!nivel && (p.dep === 'apple' || p.dep === 'climatizacao'))) return 'premium';
    return 'select';
  }
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const seta = '<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
  // Preserva a preferência do Mercado Livre. Uma busca vem depois dos anúncios individuais.
  function destinos(p, lojas) {
    const prioridade = l => l.id === 'ml' ? 0 : l.id === 'amazon' && !p.asin ? 2 : 1;
    return lojas.map(l => ({id:l.id, nome:l.nome, href:l.url(l.id === 'amazon' ? p.busca : p.busca || p.nome, p.id, p)}))
      .filter(l => l.href).sort((a,b) => prioridade(a) - prioridade(b));
  }
  function direto(p, loja) {
    if (loja === 'amazon') return !!p.asin;
    if (loja === 'ml' || loja === 'shopee') return !!p[loja];
    return !!(p.asin || p.ml || p.shopee);
  }
  function cartao(p, lojas) {
    const nome = esc(p.nome), id = esc(p.id);
    const foto = t => '../img/produtos/' + esc(p.foto || p.id) + '-' + t + '.' + esc(p.ext || 'webp');
    const imagem = p.mini
      ? `src="${foto(320)}" data-original="${foto(320)}" width="${p.mini[0]}" height="${p.mini[1]}"`
      : `src="${foto(640)}" srcset="${foto(320)} 320w, ${foto(640)} 640w, ${foto(1000)} 1000w" sizes="(max-width:640px) 46vw, (max-width:1080px) 30vw, 290px" width="640" height="640"`;
    const opcoes = destinos(p, lojas);
    const botoes = opcoes.map(({id,href},i) => {
      const texto = id==='ml' ? 'Ver no Mercado Livre' : id==='shopee' ? 'Ver na Shopee' : p.asin ? 'Ver preço na Amazon' : 'Buscar na Amazon';
      return `<a class="btn ${i?'outra':'compra'} peq" data-loja="${id}" href="${esc(href)}" target="_blank" rel="noopener sponsored" aria-label="${texto} — ${nome} (abre em outra aba)">${texto} ${seta}</a>`;
    }).join('');
    const guia = p.escolha;
    const voltar = typeof location!=='undefined' && location.protocol==='file:' ? '../index.html' : '../';
    const info = guia ? `<p class="pl-uso" data-sem-foto="${id}"><b>Para quem quer</b>${esc(guia.uso.charAt(0).toLowerCase()+guia.uso.slice(1))}.</p>
      <p class="pl-observe">${esc(guia.atencao)}</p>
      <div class="pl-atalhos"><a href="../produtos/${id}.html">Ver detalhes</a>${guia.comparar?`<a href="${voltar}?fone=${id}#comparar-fones">Comparar</a>`:''}</div>` : '';
    return `<li class="prod" data-id="${id}" data-segmento="${p.segmento}">
      ${guia?'':`<span class="moldura"><img ${imagem} alt="" loading="lazy" decoding="async"></span>`}
      <div class="corpo"><span class="cat">${esc(p.cat)} · ${linhas[p.segmento]}</span>
      <h2><a href="../produtos/${id}.html">${nome}</a></h2>${info || `<p>${esc(p.resumo)}</p>`}</div>
      <div class="pe"><span class="tipo">${guia ? 'Ver fotos no anúncio' : p.ref ? 'Foto de referência' : p.shopee ? 'Confira a variante' : 'Imagem ilustrativa'}</span>${botoes}<small class="legenda-afiliado">Link de afiliado</small></div></li>`;
  }
  return {cartao, linha, linhas, destinos, direto};
})();
if (typeof module !== 'undefined') module.exports = VITRINE;
