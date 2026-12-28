// Conteúdo dos posts do Instagram (@loja.encaixe.br): carrosséis e Reels.
// Os geradores tools/carrossel.js, tools/reels.js e tools/kit.js leem este arquivo.
// O cenário de cada carrossel é a bancada com o nome do guia (tools/estudio/bancadas.py): a parada 0 é a capa e a parada N é o passo N.
// "ajuda[].id" são ids de produtos da loja: a foto vem de img/produtos/<id>-640.webp.

const PERFIL = "@loja.encaixe.br";
const SITE = "lojaencaixe.com.br";
// A primeira frase identifica a publicidade; a segunda é a declaração do programa de associados, que deve ser usada palavra por palavra.
const AVISO = "Publicidade: os links da bio são de afiliado. Como participante do Programa de Associados da Amazon, sou remunerado pelas compras qualificadas efetuadas.";

// Desafio 7 cantos: um carrossel por dia, do canto mais rápido ao mais demorado.
const CARROSSEIS = [
  {
    arq: "dia1-gaveta", dia: 1, canto: "Gaveta de meias", guia: "gaveta",
    chamada: "Como organizar a gaveta de meias em 6 passos.",
    titulo: ["Gaveta de meias", "sem bagunça"],
    sub: "6 passos para cada peça ter lugar fixo.",
    passos: [
      ["Esvazie a gaveta inteira", "Coloque tudo em cima da cama. Arrumar com as peças dentro não funciona."],
      ["Separe o que sai", "Meia sem par, elástico frouxo e peça furada vão embora agora."],
      ["Agrupe por tipo", "Meias de um lado, cuecas ou calcinhas de outro, sutiãs e tops em um terceiro grupo."],
      ["Meça a gaveta", "Anote largura, profundidade e altura por dentro antes de comprar organizador."],
      ["Divida o espaço", "Colmeia para as peças pequenas ou divisórias ajustáveis para criar faixas do tamanho certo."],
      ["Dobre em pé", "Cada peça vira um rolinho que fica de pé no seu compartimento. Você enxerga tudo de uma vez."],
    ],
    ajuda: [
      ["colmeia", "Colmeias para gaveta", "Um compartimento para cada par de meias."],
      ["divisorias", "Divisórias ajustáveis", "Dividem a gaveta em faixas e se adaptam à largura."],
      ["caixa", "Caixas dobráveis com visor", "Para as peças de outra estação."],
    ],
    erros: [
      ["Comprar o organizador antes de medir", "Maior que a gaveta não entra. Menor fica dançando."],
      ["Encher todos os compartimentos", "Deixe um ou dois vazios para as peças novas."],
      ["Guardar meia embolada", "A bola ocupa o dobro do espaço e alarga o elástico."],
    ],
    manter: "Na hora de guardar a roupa lavada, devolva cada peça ao mesmo compartimento.",
    abre: "A gaveta de meias bagunça rápido porque tudo é pequeno, parecido e fica solto. A solução é dar um lugar fixo para cada peça.",
    tags: "#organização #casaorganizada #organizaçãodacasa #gavetaorganizada #dicasdeorganização",
  },
  {
    arq: "dia2-pia", dia: 2, canto: "Pia da cozinha", guia: "pia",
    chamada: "Como manter a pia da cozinha livre em 6 passos.",
    titulo: ["Pia da cozinha", "sempre livre"],
    sub: "6 passos para nada morar na bancada.",
    passos: [
      ["Tire tudo da bancada", "Volte só com o que é usado todo dia."],
      ["Reduza o kit de lavagem", "Uma esponja, um detergente e uma escova bastam."],
      ["Use um escorredor que se guarda", "O modelo dobrável sai da pia quando a louça seca."],
      ["Guarde a louça no mesmo dia", "Escorredor não é armário."],
      ["Facilite o enxágue", "Torneira com bica flexível alcança os cantos da cuba e as panelas grandes."],
      ["Junte os temperos do dia a dia", "Em um porta-temperos, e não espalhados perto do fogão."],
    ],
    ajuda: [
      ["escorredor", "Escorredores dobráveis", "Secam a louça e depois saem da pia."],
      ["torneira", "Torneiras gourmet flexíveis", "Direcionam o jato para onde for preciso."],
      ["temperos", "Porta-temperos giratório", "Reúne os temperos de uso diário."],
    ],
    erros: [
      ["Esponja molhada dentro da cuba", "Ela precisa secar entre os usos e ser trocada com frequência."],
      ["Comprar torneira sem conferir a instalação", "Veja se é de bancada ou de parede e a medida da rosca."],
      ["Acumular louça para lavar depois", "Lavar logo depois de usar leva menos tempo."],
    ],
    manter: "Termine o dia com a cuba vazia e a bancada seca. É um hábito de dois minutos que muda a cozinha.",
    abre: "Pia cheia dá a impressão de cozinha bagunçada mesmo quando o resto está em ordem. O segredo é não deixar nada morar na bancada.",
    tags: "#organização #casaorganizada #cozinhaorganizada #organizaçãodacasa #dicasdecasa",
  },
  {
    arq: "dia3-geladeira", dia: 3, canto: "Geladeira", guia: "geladeira",
    chamada: "Como organizar a geladeira e desperdiçar menos, em 6 passos.",
    titulo: ["Geladeira", "sem desperdício"],
    sub: "6 passos para enxergar tudo ao abrir a porta.",
    passos: [
      ["Tire tudo e limpe", "Aproveite para conferir as validades e descartar o que venceu."],
      ["Agrupe por tipo", "Laticínios, frios, sobras, frutas, verduras, bebidas e molhos."],
      ["Dê um lugar para cada grupo", "Em cima, prontos e laticínios. Embaixo, carnes cruas bem fechadas. Gavetas para frutas e verduras. Porta para molhos e bebidas."],
      ["Use organizadores transparentes", "Um para cada grupo. Você puxa o organizador inteiro como se fosse uma gaveta."],
      ["Coloque o mais antigo na frente", "O que foi aberto primeiro deve ser usado primeiro."],
      ["Guarde sobras em potes transparentes", "O que você enxerga, você come."],
    ],
    ajuda: [
      ["geladeira", "Organizadores de geladeira", "Transparentes e com alça, um para cada grupo."],
      ["potes", "Potes herméticos", "Para sobras e alimentos abertos."],
      ["gelo", "Formas de gelo com tampa", "O gelo não pega cheiro do freezer."],
    ],
    erros: [
      ["Encher demais", "O ar frio precisa circular. Geladeira lotada gela pior."],
      ["Guardar comida quente", "Espere esfriar um pouco antes de levar à geladeira."],
      ["Carne crua em cima de comida pronta", "Se pingar, contamina o que está embaixo."],
    ],
    manter: "Antes de cada compra do mês, faça uma passada rápida: o que está perto de vencer vai para a frente e entra no cardápio da semana.",
    abre: "Comida estraga no fundo da geladeira porque ninguém vê que ela está lá. Organizar é, antes de tudo, deixar tudo à vista.",
    tags: "#organização #casaorganizada #geladeiraorganizada #cozinhaorganizada #dicasdecasa",
  },
  {
    arq: "dia4-despensa", dia: 4, canto: "Despensa", guia: "despensa",
    chamada: "Como organizar a despensa com potes em 6 passos.",
    titulo: ["Despensa", "em ordem"],
    sub: "6 passos para achar tudo, usando potes.",
    passos: [
      ["Esvazie o armário", "Junte tudo na bancada e confira as validades."],
      ["Agrupe por uso", "Grãos e massas, farinhas e açúcares, café da manhã, temperos, enlatados e lanches."],
      ["Veja o que precisa de pote", "Vai para pote o que é usado aos poucos: arroz, feijão, macarrão, farinha, açúcar, café e aveia."],
      ["Escolha potes do mesmo modelo", "Quadrado ou retangular aproveita melhor a prateleira, e modelos iguais empilham."],
      ["Identifique cada pote", "Etiqueta com o nome e, se quiser, a validade anotada embaixo."],
      ["Arrume por frequência", "Uso diário na altura dos olhos. O que você usa pouco vai para o alto."],
    ],
    ajuda: [
      ["potes", "Potes herméticos", "Tampa de trava para grãos, farinhas e massas."],
      ["etiquetas", "Etiquetas para potes", "Para identificar e achar tudo mais rápido."],
      ["temperos", "Porta-temperos giratório", "Todos os temperos ao alcance da mão."],
    ],
    erros: [
      ["Misturar o pacote novo com o resto antigo", "Termine o pote, lave, seque bem e só então reabasteça."],
      ["Guardar o pote ainda úmido", "Qualquer umidade estraga farinha e grão."],
      ["Comprar potes grandes demais", "Pote meio vazio ocupa espaço à toa."],
    ],
    manter: "Quando um pote chegar à metade, anote o item na lista de compras. Você para de comprar repetido e de ficar sem.",
    abre: "Pacote aberto preso com pregador derrama, atrai inseto e esconde o que você tem. Potes resolvem os três problemas de uma vez.",
    tags: "#organização #casaorganizada #despensaorganizada #cozinhaorganizada #potesherméticos",
  },
  {
    arq: "dia5-banheiro", dia: 5, canto: "Banheiro", guia: "banheiro",
    chamada: "Como organizar um banheiro pequeno em 6 passos, sem furar o azulejo.",
    titulo: ["Banheiro pequeno,", "tudo no lugar"],
    sub: "6 passos usando a parede, sem furar o azulejo.",
    passos: [
      ["Tire tudo da pia e do box", "Descarte os frascos vencidos e os quase vazios que ninguém usa."],
      ["Separe o que é de uso diário", "Só isso fica à mão. O resto vai para o armário ou para uma caixa."],
      ["Use a parede do box", "Prateleira adesiva apoia xampu e sabonete sem furar. Cole em superfície limpa e seca."],
      ["Troque os frascos por dispensers", "Um dispenser de parede substitui vários frascos soltos."],
      ["Dê um lugar para a roupa suja", "Um cesto dobrável ocupa pouco e some quando está vazio."],
      ["Agrupe o que fica no armário", "Caixas pequenas separam maquiagem, itens de cabelo e de higiene."],
    ],
    ajuda: [
      ["prateleira", "Prateleiras adesivas", "Apoio no box sem furar o azulejo."],
      ["dispenser", "Dispensers de parede", "Xampu, condicionador e sabonete em um só lugar."],
      ["cesto", "Cestos de roupa dobráveis", "Para a roupa suja, ocupando pouco espaço."],
    ],
    erros: [
      ["Colar prateleira em parede úmida", "O adesivo não segura. Escolha uma área lisa e seca."],
      ["Sobrecarregar a prateleira", "Confira o peso máximo informado no produto."],
      ["Guardar remédios no banheiro", "Calor e umidade estragam medicamentos. Prefira outro cômodo."],
    ],
    manter: "Frasco novo só entra quando o antigo acaba. É a regra que impede a pia de encher de novo.",
    abre: "Em banheiro pequeno, o espaço que sobra está na parede. Tirar os frascos da pia e do chão do box já muda o ambiente.",
    tags: "#organização #casaorganizada #banheiropequeno #banheiroorganizado #dicasdecasa",
  },
  {
    arq: "dia6-guarda-roupa", dia: 6, canto: "Guarda-roupa", guia: "guarda-roupa",
    chamada: "Como ganhar espaço no guarda-roupa em 6 passos, sem trocar de móvel.",
    titulo: ["Mais espaço no", "guarda-roupa"],
    sub: "6 passos, sem trocar de móvel.",
    passos: [
      ["Separe o que você não usa", "O que não foi vestido no último ano pode ser doado ou vendido."],
      ["Decida o que pendura e o que dobra", "Camisas, vestidos e blazers no cabide. Camisetas, malhas e jeans dobrados."],
      ["Troque por cabides finos e iguais", "Ocupam bem menos arara que os de plástico grosso ou de madeira."],
      ["Guarde a roupa de outra estação", "Edredons e casacos pesados vão para sacos a vácuo ou caixas no maleiro."],
      ["Aproveite a altura", "Caixas empilháveis no alto e sapateira modular embaixo usam o espaço que fica vazio."],
      ["Organize por tipo e depois por cor", "Fica mais fácil achar a peça e montar a roupa do dia."],
    ],
    ajuda: [
      ["cabides", "Cabides de veludo", "Finos e antiderrapantes: cabe mais na arara."],
      ["vacuo", "Sacos a vácuo", "Reduzem o volume de edredons e casacos."],
      ["caixa", "Caixas dobráveis com visor", "Para o maleiro, com janela para ver o conteúdo."],
    ],
    erros: [
      ["Pendurar malha e tricô", "O peso deforma os ombros da peça. Prefira dobrar."],
      ["Guardar roupa úmida no saco a vácuo", "A peça precisa estar limpa e bem seca."],
      ["Empilhar camisetas muito alto", "A pilha tomba. Pilhas baixas funcionam melhor."],
    ],
    manter: "Adote a regra de uma peça que entra, uma que sai.",
    abre: "Quase sempre o problema não é o tamanho do guarda-roupa, e sim o espaço mal aproveitado: cabides grossos, altura desperdiçada e roupa de inverno ocupando lugar no verão.",
    tags: "#organização #casaorganizada #guardaroupaorganizado #closetorganizado #dicasdeorganização",
  },
  {
    arq: "dia7-lavanderia", dia: 7, canto: "Lavanderia", guia: "lavanderia",
    chamada: "Como organizar a lavanderia e a área de serviço em 3 zonas.",
    titulo: ["Lavanderia", "em 3 zonas"],
    sub: "Roupa, limpeza e depósito, em 6 passos.",
    passos: [
      ["Esvazie e descarte", "Produto vencido, pano velho e embalagem vazia saem primeiro."],
      ["Crie a zona da roupa", "Cestos separados para roupa clara, escura e delicada adiantam a hora de lavar."],
      ["Crie a zona da limpeza", "Produtos de uso frequente juntos, sempre fora do alcance de crianças e animais."],
      ["Pendure o que puder", "Vassoura, rodo e mop na parede liberam o chão."],
      ["Guarde o estoque em caixas com tampa", "Empilhadas e identificadas, aproveitam a altura."],
      ["Mantenha a embalagem original", "Nunca passe produto de limpeza para garrafa de bebida nem misture produtos diferentes."],
    ],
    ajuda: [
      ["cesto", "Cestos de roupa dobráveis", "Um para cada tipo de roupa."],
      ["mop", "Mops giratórios com balde", "Limpam o chão sem torcer pano com a mão."],
      ["empilhaveis", "Caixas empilháveis com tampa", "Para o estoque de produtos e panos."],
    ],
    erros: [
      ["Misturar produtos de limpeza", "Água sanitária com outros produtos pode liberar gases perigosos."],
      ["Deixar o mop molhado no balde", "Ele mofa e cheira mal. Deixe secar ao ar."],
      ["Guardar roupa úmida no cesto fechado", "Roupa molhada vai direto para a máquina ou para o varal."],
    ],
    manter: "Reserve cinco minutos depois da faxina para devolver cada coisa à sua zona.",
    abre: "A área de serviço acumula o que não tem lugar no resto da casa. Organizar é definir três zonas: roupa, limpeza e depósito.",
    tags: "#organização #casaorganizada #lavanderiaorganizada #áreadeserviço #dicasdecasa",
  },
  {
    arq: "verao", dia: 0, canto: "Verão", guia: "verao", rotulo: "Verão",
    chamada: "Casa pronta para o verão: 5 ideias simples para os dias quentes.",
    titulo: ["Casa pronta", "para o verão"],
    sub: "5 ideias simples para os dias quentes.",
    passos: [
      ["Deixe o gelo sempre pronto", "Formas com tampa empilham no freezer e o gelo não pega cheiro."],
      ["Leve a bebida em copo térmico", "A parede dupla mantém a temperatura por mais tempo que um copo comum."],
      ["Faça o ar circular", "Ventilador perto da janela à noite ajuda a trocar o ar quente de dentro pelo mais fresco de fora."],
      ["Prepare a bolsa térmica na véspera", "Bebidas já geladas e gelo por cima rendem mais tempo de frio."],
      ["Guarde o que é de inverno", "Edredons e casacos em sacos a vácuo liberam o guarda-roupa."],
    ],
    ajuda: [
      ["gelo", "Formas de gelo com tampa", "Gelo pronto e sem cheiro."],
      ["copo", "Copos térmicos com tampa", "Para a bebida gelada fora de casa."],
      ["bolsa", "Bolsas térmicas", "Para praia, piscina e viagem."],
    ],
    erros: [
      ["Encher a bolsa térmica com bebida quente", "Ela conserva o frio, não gela."],
      ["Ventilador ligado em cômodo vazio", "Ele refresca pessoas, não o ambiente."],
      ["Guardar roupa de inverno sem lavar", "Lave e seque bem antes de embalar."],
    ],
    manter: "Reabasteça as formas de gelo sempre que usar. É o item que mais faz falta quando acaba.",
    abre: "No calor, pequenas coisas fazem diferença: ter gelo pronto, bebida que continua gelada e ar circulando no quarto.",
    tags: "#organização #casaorganizada #verão #dicasdecasa #achadinhos",
  },
];

// Reels de 14 s. tipo "achados": três tipos de produto. tipo "erros": três erros comuns de um guia.
// tipo "desafio": chamada do Desafio 7 cantos, que passa pela capa dos sete dias.
// "cena" é a bancada e "paradas" diz onde a câmera para: na abertura e em cada um dos três itens.
// "vapor" desenha a fumaça da panela: parada, posição x e altura y.
const REELS = [
  { arq: "reel-verao", tipo: "achados", cena: "verao", paradas: [0, 1, 2, 4], tag: "Verão", t1: "3 achados", t2: "para o verão", itens: ["gelo", "copo", "bolsa"], guia: "verao",
    gancho: "Três coisas simples que deixam o calor mais fácil.",
    tags: "#verão #achadinhos #casaorganizada #dicasdecasa #organização" },
  { arq: "reel-cozinha-pratica", tipo: "achados", cena: "cozinha", paradas: [0, 1, 2, 3], tag: "Cozinha", t1: "3 achados", t2: "para a cozinha", itens: ["airfryer", "liquidificador", "sanduicheira"],
    gancho: "Três eletros que resolvem o lanche e o jantar do dia a dia.",
    tags: "#cozinha #achadinhos #airfryer #dicasdecasa #casaorganizada" },
  { arq: "reel-desafio", tipo: "desafio",
    tags: "#organização #casaorganizada #desafio #organizaçãodacasa #anonovo" },
  { arq: "reel-gaveta", tipo: "achados", cena: "gaveta", paradas: [1, 0, 6, 7], tag: "Guarda-roupa", t1: "3 achados", t2: "para a gaveta", itens: ["colmeia", "divisorias", "caixa"], guia: "gaveta",
    gancho: "Três organizadores para a gaveta parar de virar bagunça.",
    tags: "#organização #gavetaorganizada #achadinhos #casaorganizada #dicasdeorganização" },
  { arq: "reel-erros-geladeira", tipo: "erros", cena: "geladeira-noite", paradas: [0, 1, 2, 3], vapor: [2, 430, 1130], tag: "Geladeira", t1: "3 erros", t2: "na geladeira", de: "dia3-geladeira",
    tags: "#organização #geladeiraorganizada #cozinhaorganizada #dicasdecasa #casaorganizada" },
  { arq: "reel-despensa", tipo: "achados", cena: "despensa", paradas: [0, 4, 5, 7], tag: "Cozinha", t1: "3 achados", t2: "para a despensa", itens: ["potes", "etiquetas", "temperos"], guia: "despensa",
    gancho: "Três itens para achar tudo na despensa sem tirar nada do lugar.",
    tags: "#organização #despensaorganizada #achadinhos #cozinhaorganizada #casaorganizada" },
  { arq: "reel-erros-guarda-roupa", tipo: "erros", cena: "guarda-roupa-noite", paradas: [0, 1, 2, 3], tag: "Guarda-roupa", t1: "3 erros", t2: "no guarda-roupa", de: "dia6-guarda-roupa",
    tags: "#organização #guardaroupaorganizado #closetorganizado #dicasdeorganização #casaorganizada" },
  { arq: "reel-pia", tipo: "achados", cena: "pia", paradas: [0, 3, 5, 7], tag: "Cozinha", t1: "3 achados", t2: "para a pia", itens: ["escorredor", "torneira", "lixeira"], guia: "pia",
    gancho: "Três itens para a pia da cozinha ficar livre.",
    tags: "#organização #cozinhaorganizada #achadinhos #casaorganizada #dicasdecasa" },
  { arq: "reel-erros-despensa", tipo: "erros", cena: "despensa-noite", paradas: [0, 1, 2, 3], tag: "Despensa", t1: "3 erros", t2: "na despensa", de: "dia4-despensa",
    tags: "#organização #despensaorganizada #cozinhaorganizada #dicasdecasa #casaorganizada" },
  { arq: "reel-banheiro", tipo: "achados", cena: "banheiro", paradas: [0, 3, 4, 5], tag: "Banheiro", t1: "3 achados", t2: "para o banheiro", itens: ["prateleira", "dispenser", "cesto"], guia: "banheiro",
    gancho: "Três itens para um banheiro pequeno render mais espaço.",
    tags: "#organização #banheiropequeno #achadinhos #banheiroorganizado #casaorganizada" },
  { arq: "reel-erros-lavanderia", tipo: "erros", cena: "lavanderia-noite", paradas: [0, 1, 2, 3], tag: "Lavanderia", t1: "3 erros", t2: "na lavanderia", de: "dia7-lavanderia",
    tags: "#organização #lavanderiaorganizada #áreadeserviço #dicasdecasa #casaorganizada" },
  { arq: "reel-guarda-roupa", tipo: "achados", cena: "guarda-roupa", paradas: [0, 3, 4, 5], tag: "Guarda-roupa", t1: "3 achados", t2: "para o guarda-roupa", itens: ["cabides", "vacuo", "empilhaveis"], guia: "guarda-roupa",
    gancho: "Três itens para caber mais no mesmo guarda-roupa.",
    tags: "#organização #guardaroupaorganizado #achadinhos #closetorganizado #casaorganizada" },
  { arq: "reel-lavanderia", tipo: "achados", cena: "lavanderia", paradas: [3, 0, 5, 7], tag: "Lavanderia", t1: "3 achados", t2: "para a lavanderia", itens: ["cesto", "empilhaveis", "mop"], guia: "lavanderia",
    gancho: "Três itens para a área de serviço ficar em ordem.",
    tags: "#organização #lavanderiaorganizada #achadinhos #áreadeserviço #casaorganizada" },
];

// Calendário de postagem: data (ano-mês-dia) e o "arq" do post. O Reel do desafio diz "Começa segunda",
// então entra na semana anterior ao dia 1. Os sete dias do desafio vão em dias seguidos, de segunda a domingo.
const CALENDARIO = [
  ["2026-12-22", "reel-verao"], ["2026-12-23", "verao"], ["2026-12-26", "reel-cozinha-pratica"],
  ["2026-12-28", "reel-erros-guarda-roupa"], ["2026-12-30", "reel-desafio"], ["2027-01-02", "reel-gaveta"],
  ["2027-01-04", "dia1-gaveta"], ["2027-01-05", "dia2-pia"], ["2027-01-06", "dia3-geladeira"], ["2027-01-07", "dia4-despensa"],
  ["2027-01-08", "dia5-banheiro"], ["2027-01-09", "dia6-guarda-roupa"], ["2027-01-10", "dia7-lavanderia"],
  ["2027-01-11", "reel-erros-geladeira"], ["2027-01-13", "reel-despensa"], ["2027-01-15", "reel-pia"],
  ["2027-01-18", "reel-erros-despensa"], ["2027-01-20", "reel-banheiro"], ["2027-01-22", "reel-guarda-roupa"],
  ["2027-01-25", "reel-erros-lavanderia"], ["2027-01-27", "reel-lavanderia"],
];

// Capas dos destaques do perfil: id do arquivo, nome do destaque e ícone (tools/destaques.js).
const DESTAQUES = [["desafio", "Desafio", "sete"], ["cozinha", "Cozinha", "pote"], ["guarda-roupa", "Guarda-roupa", "cabide"], ["banheiro", "Banheiro", "frasco"]];

module.exports = { PERFIL, SITE, AVISO, CARROSSEIS, REELS, CALENDARIO, DESTAQUES };
