// CREATIVE: escreve anúncios de busca com dois testes (A e B), e legendas e roteiro para Instagram. Todo texto passa pelas travas antes de sair.
const P = require('../politica.js');
const unicos = l => { const v = new Set(); return l.filter(t => { const k = P.limpa(t); if (v.has(k)) return false; v.add(k); return true }) };
const serve = (t, max) => P.texto(t, max).length === 0;
const LOCAL = { 'volta-as-aulas': 'Volta às aulas 2027', verao: 'Achados para o verão', cozinha: 'Cozinha organizada', 'guarda-roupa': 'Guarda-roupa em ordem', 'banheiro-e-lavanderia': 'Banheiro e lavanderia', quarto: 'Quarto organizado', 'sala-e-escritorio': 'Mesa organizada', infantil: 'Brinquedos por idade', bebe: 'Bebê e higiene', apple: 'Acessórios para celular' };
const HONESTA = 'Site com links de afiliado. A compra é feita na loja parceira, com fotos reais do produto.';
function anuncios(g, local, produtos) {
  const tema = LOCAL[local] || g, nomes = produtos.map(p => p.nome), resumos = produtos.map(p => p.resumo).filter(t => serve(t, P.LIM.descricao));
  const d1 = 'Veja os pontos fortes de cada tipo e o que conferir antes de comprar.', d2 = 'Medidas, material e cuidados: a lista de cada produto ajuda a evitar troca.';
  const t = l => unicos(l.filter(x => serve(x, P.LIM.titulo))).slice(0, 12), d = l => unicos(l.filter(x => serve(x, P.LIM.descricao))).slice(0, 4);
  return [
    { teste: 'A', ideia: 'mostra os produtos', titulos: t([g, tema, ...nomes, 'Veja o que conferir antes', 'Loja Encaixe']), descricoes: d([d1, ...resumos.slice(0, 2), HONESTA]) },
    { teste: 'B', ideia: 'ajuda a escolher', titulos: t(['Qual escolher? Veja aqui', 'Confira antes de comprar', g, 'Dicas para escolher bem', tema, 'Compare os tipos com calma', 'Medidas e material explicados', ...nomes.slice(0, 5)]), descricoes: d([d2, d1, resumos[2] || resumos[0] || '', HONESTA]) }
  ];
}
function social(loja, ranking) {
  // Foto com etiqueta da Encaixe em produto de outra marca pode parecer marca própria: fica fora de anúncio pago em rede social.
  const lim = new Set(['calculadora-de-mesa', 'calculadora-basica', 'calculadora-cientifica', 'refil-para-caderno-de-discos', 'apontador-e-borracha-neon', 'apontador-com-deposito', 'caneta-gel-azul', 'canetas-esferograficas', 'marca-texto-tons-pastel', 'estojo-de-bichinho-com-material', 'kit-compasso-escolar', 'lapis-preto-borracha-e-apontador', 'lapis-de-cor-jumbo', 'lapis-de-cor-bicolor', 'lapis-de-cor-24-cores']);
  const l = ranking.map(r => loja.produtos.find(p => p.id === r.id)).filter(p => p && p.busca && (!p.origem || lim.has(p.id)) && !P.texto(p.nome, 60).length).slice(0, 5);
  return {
    legendas: l.map(p => ({ id: p.id, nome: p.nome, imagem: `img/produtos/${p.id}-1000.webp`, A: `${p.resumo}\n\n${p.bom.map(b => '✔ ' + b).join('\n')}\n\nLink na bio, na Loja Encaixe.\n#publi #afiliado`, B: `Antes de comprar, confira:\n\n${p.confira.map((b, i) => `${i + 1}. ${b}`).join('\n')}\n\nSalve para a hora da compra. Link na bio.\n#publi #afiliado` })),
    reels: l.length < 3 ? null : { titulo: `3 itens para ver antes de comprar: ${l.slice(0, 3).map(p => p.nome.toLowerCase()).join(', ')}`, cenas: [{ s: '0 a 2', tela: 'As três fotos juntas', fala: 'Três itens da lista que valem uma conferida antes.' }, ...l.slice(0, 3).map((p, i) => ({ s: `${2 + i * 6} a ${8 + i * 6}`, tela: `Foto de ${p.nome.toLowerCase()}`, fala: `${p.resumo} Confira: ${p.confira[0].charAt(0).toLowerCase() + p.confira[0].slice(1)}.` })), { s: '20 a 24', tela: 'Logo da Encaixe e a palavra Publicidade', fala: 'A lista completa está no link da bio.' }] }
  };
}
module.exports = async function creative({ e, loja, diz, ia, plano }) {
  let n = 0, comIA = 0;
  for (const c of plano) for (const g of c.grupos) {
    const ps = g.produtos.map(id => loja.produtos.find(p => p.id === id)); g.anuncios = anuncios(g.nome, c.local, ps); n += g.anuncios.length;
    if (ia.pode()) {
      const r = await ia.pedir(`Escreva para um anúncio de busca do Google da Loja Encaixe, site de afiliado brasileiro que explica produtos. Tema: ${g.nome}. Produtos: ${ps.map(p => `${p.nome} (${p.resumo})`).join('; ')}. Regras: português do Brasil; títulos com até 30 letras; descrições com até 90 letras; nada de preço, desconto, estoque, avaliação, superlativo, urgência, nome de loja ou marca. Responda só com JSON: {"titulos":[8 textos],"descricoes":[3 textos]}`);
      const t = unicos((r && Array.isArray(r.titulos) ? r.titulos : []).filter(x => typeof x === 'string' && serve(x, P.LIM.titulo))), d = unicos((r && Array.isArray(r.descricoes) ? r.descricoes : []).filter(x => typeof x === 'string' && serve(x, P.LIM.descricao)));
      if (t.length >= 3 && d.length >= 1) { g.anuncios.push({ teste: 'C', ideia: 'escrito por inteligência artificial', titulos: t.slice(0, 12), descricoes: unicos([...d.slice(0, 3), HONESTA]).slice(0, 4) }); n++; comIA++ }
    }
  }
  e.criativos = require('../organico.js').adicionar(loja, e.ranking, social(loja, e.ranking), e.ia.dia || undefined);
  if (n) diz('target', `Entreguei ${n} anúncios em pares A e B${comIA ? `, ${comIA} com ajuda da inteligência artificial` : ''}. O A mostra os produtos, o B ajuda a escolher. Todos passaram nas travas de texto.`, 'entrega');
  diz('atlas', `Deixei prontas ${e.criativos.legendas.length} legendas em duas versões${e.criativos.reels ? ' e um roteiro de Reels' : ''} para o Instagram.`, 'entrega');
  return `${n} anúncios de busca e ${e.criativos.legendas.length} legendas.`;
};
