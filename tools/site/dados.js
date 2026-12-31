// Conteúdo fixo da loja: contato, combinações, guias e destaques. Produtos, categorias e links ficam em dados/loja.json, o arquivo que o painel edita.
// Depois de mudar algo aqui, rode: node tools/site/gerar.js (o GitHub também refaz as páginas a cada publicação).
const LOJA = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "..", "dados", "loja.json"), "utf8"));
for (const p of LOJA.produtos) {
  if (p.colecao === 'descobertas' && !p.ext && !require('fs').existsSync(require('path').join(__dirname, '../../img/produtos', p.id+'-320.webp'))) {
    p.foto = 'indisponivel';
    p.alt = 'Consulte as imagens de ' + p.nome + ' na loja parceira';
  }
}
const SITE = "https://lojaencaixe.com.br/";
const { PERFIL } = require('../posts.js');
if (!/^@[a-z0-9._]{1,30}$/i.test(PERFIL)) throw Error('Confira o perfil do Instagram em tools/posts.js');
const CONTATO = { whats: "(14) 99653-4053", whatsLink: "https://wa.me/5514996534053", email: "everton_merchioli@hotmail.com", insta: 'https://www.instagram.com/' + PERFIL.slice(1) + '/', instaNome: PERFIL, cnpj: "44.766.480/0001-71" };

/* Produtos: "dep" é o departamento (tecnologia, beleza…) e "comodo" é o cômodo dos organizadores. Quem tem "asin" abre a página exata na Amazon; quem tem "busca" abre uma busca.
   "ativo": false tira o produto da loja sem apagar nada. */
const COMODOS = LOJA.comodos, LISTAS = LOJA.listas;
const DEPARTAMENTOS = LOJA.departamentos.map(d => ({ curto: "", dicas: [], ...d, titulo: d.titulo || d.nome, desc: d.desc || `${d.nome}: produtos escolhidos pela Encaixe, com o que conferir antes de comprar na loja parceira.`, abre: d.abre || "Veja para que serve cada produto e o que conferir antes de comprar." }));
const TUDO = LOJA.produtos.map(p => ({ vitrines: [], combina: [], palavras: "", ...p, cat: ((p.dep ? DEPARTAMENTOS : COMODOS).find(c => c.id === (p.dep || p.comodo)) || {}).nome })).map(require("./piloto").exibir);
const TODOS = TUDO.filter(p => p.ativo !== false), PRODUTOS = TODOS.filter(p => p.comodo), NOVOS = TODOS.filter(p => p.dep);
const FOTO = Object.fromEntries(TUDO.map(p => [p.id, p.alt]));

const DESTAQUES = ["potes", "cabides", "colmeia", "prateleira", "geladeira", "empilhaveis", "escorredor", "vacuo"];   // Seleção de organizadores da página inicial
const KITS = [
  { nome: "Gaveta em ordem", texto: "Meias, cuecas e lingerie cada uma no seu canto.", itens: ["colmeia", "divisorias", "caixa"], guia: "gaveta" },
  { nome: "Despensa à vista", texto: "Do pacote aberto ao armário em que você acha tudo.", itens: ["potes", "etiquetas", "temperos"], guia: "despensa" },
  { nome: "Box sem frasco no chão", texto: "Tudo na parede, sem furar o azulejo.", itens: ["prateleira", "dispenser", "ganchos"], guia: "banheiro" },
];

// Guias, na ordem do Desafio 7 cantos (dia 0 = fora do desafio). O texto de cada um fica em conteudo/guias/.
const GUIAS = [
  { id: "gaveta", dia: 1, canto: "Gaveta de meias", cat: "Guarda-roupa", foto: "colmeia", h1: "Como organizar a gaveta de meias e roupa íntima", desc: "Passo a passo para organizar a gaveta de meias, cuecas e lingerie com divisórias, e manter tudo no lugar.", abre: "A gaveta de meias desorganiza rápido porque tudo é pequeno, parecido e fica solto. A solução é dar um lugar fixo para cada peça.", curto: "Um lugar fixo para cada peça, e a gaveta para de virar bagunça." },
  { id: "pia", dia: 2, canto: "Pia da cozinha", cat: "Cozinha", foto: "torneira", h1: "Como manter a pia da cozinha livre", desc: "Como organizar a pia e a bancada da cozinha para lavar a louça mais rápido e manter o espaço livre.", abre: "Pia cheia dá a impressão de cozinha bagunçada mesmo quando o resto está em ordem. O segredo é não deixar nada morar na bancada.", curto: "Menos coisa na bancada e louça lavada mais rápido." },
  { id: "geladeira", dia: 3, canto: "Geladeira", cat: "Cozinha", foto: "geladeira", h1: "Como organizar a geladeira e desperdiçar menos", desc: "Onde guardar cada alimento na geladeira e como usar organizadores para enxergar tudo e desperdiçar menos comida.", abre: "Comida estraga no fundo da geladeira porque ninguém vê que ela está lá. Organizar é, antes de tudo, deixar tudo à vista.", curto: "Onde vai cada alimento e como enxergar tudo ao abrir a porta." },
  { id: "despensa", dia: 4, canto: "Despensa", cat: "Cozinha", foto: "potes", h1: "Como organizar a despensa com potes", desc: "Como trocar pacotes abertos por potes herméticos e montar um armário de mantimentos em que você acha tudo.", abre: "Pacote aberto preso com pregador derrama, atrai inseto e esconde o que você tem. Potes resolvem os três problemas de uma vez.", curto: "Do pacote aberto ao armário em que você acha tudo." },
  { id: "banheiro", dia: 5, canto: "Banheiro", cat: "Banheiro", foto: "prateleira", h1: "Como organizar um banheiro pequeno", desc: "Como liberar a pia e o box de um banheiro pequeno usando a parede, sem furar o azulejo.", abre: "Em banheiro pequeno, o espaço que sobra está na parede. Tirar os frascos da pia e do chão do box já muda o ambiente.", curto: "Pia e box livres usando a parede, sem furar o azulejo." },
  { id: "guarda-roupa", dia: 6, canto: "Guarda-roupa", cat: "Guarda-roupa", foto: "cabides", h1: "Como ganhar espaço no guarda-roupa", desc: "O que pendurar, o que dobrar e o que guardar no alto para o guarda-roupa render mais sem trocar de móvel.", abre: "Quase sempre o problema não é o tamanho do guarda-roupa, e sim o espaço mal aproveitado: cabides grossos, altura desperdiçada e roupa de inverno ocupando lugar no verão.", curto: "O que pendurar, o que dobrar e o que guardar no alto." },
  { id: "lavanderia", dia: 7, canto: "Lavanderia", cat: "Lavanderia", foto: "cesto", h1: "Como organizar a lavanderia e a área de serviço", desc: "Como organizar produtos de limpeza, roupa suja e utensílios em uma lavanderia ou área de serviço pequena.", abre: "A área de serviço acumula o que não tem lugar no resto da casa. Organizar é definir três zonas: roupa, limpeza e depósito.", curto: "Três zonas: roupa, limpeza e depósito." },
  { id: "verao", dia: 0, canto: "Verão", cat: "Verão", foto: "copo", h1: "Casa pronta para o verão", desc: "Itens e hábitos simples para atravessar o calor: bebida gelada, gelo sempre pronto e ar circulando.", abre: "No calor, pequenas coisas fazem diferença: ter gelo pronto, bebida que continua gelada e ar circulando no quarto.", curto: "Gelo pronto, bebida gelada e ar circulando." },
];
const PUBLICADO = "2026-12-21", ATUALIZADO = "2026-12-23";

module.exports = { LOJA, SITE, CONTATO, COMODOS, DEPARTAMENTOS, LISTAS, TUDO, TODOS, PRODUTOS, NOVOS, FOTO, DESTAQUES, KITS, GUIAS, PUBLICADO, ATUALIZADO: LOJA.atualizado > ATUALIZADO ? LOJA.atualizado : ATUALIZADO };
