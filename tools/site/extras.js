// Blocos extras dos departamentos: texto de abertura, comparativos, ideias de presente e listas prontas. Quem monta a página é gerar.js.
// Os ids são os de dados/loja.json. Produto escondido ou apagado no painel sai destes blocos sozinho.
const FONTE = 'Dados das páginas de especificações da Apple Brasil, consultadas em 23/12/2026. A bateria é o máximo de reprodução ou streaming de vídeo informado pela Apple; o uso real varia.';
module.exports = {
  'volta-as-aulas': {
    kits: { titulo: 'Por idade', texto: 'Três itens para começar em cada fase. O resto vem da lista da escola.', lista: [
      { nome: '3 a 5 anos', texto: 'Mochila pequena, lanche e água que a criança abre sozinha.', itens: ['mochila-infantil', 'lancheira-termica-escolar', 'garrafa-infantil-com-canudo'] },
      { nome: '6 a 10 anos', texto: 'O material cresce, e o nome em tudo faz diferença.', itens: ['mochila-escolar-de-rodinhas', 'lapis-de-cor-24-cores', 'etiquetas-escolares-com-nome'] },
      { nome: '11 a 14 anos', texto: 'Muitas matérias, agenda própria e estojo organizado.', itens: ['caderno-universitario-10-materias', 'agenda-escolar-2027', 'estojo-box-grande'] },
      { nome: 'Ensino médio', texto: 'Para revisar, calcular e carregar menos peso.', itens: ['calculadora-cientifica', 'marca-texto-tons-pastel', 'caderno-de-discos'] },
      { nome: 'Faculdade', texto: 'Notebook protegido e apostilas em ordem.', itens: ['mochila-universitaria-notebook', 'fichario-universitario', 'suporte-notebook-aluminio'] },
      { nome: 'Canto de estudo em casa', texto: 'Para imprimir trabalho e assistir aula.', itens: ['epson-ecotank-l3250', 'mouse-logitech-m170', 'headset-jbl-quantum-100'] }] },
    lista: { id: 'lista-de-material', titulo: 'Lista básica de material', texto: 'Um ponto de partida para o ensino fundamental. As quantidades são sugestões nossas: vale o que a escola pedir.', itens: [
      ['caderno-universitario-10-materias', 'Caderno', '1 ou 2'], ['agenda-escolar-2027', 'Agenda 2027', '1'], ['estojo-escolar-com-ziper', 'Estojo', '1'], ['lapis-de-cor-24-cores', 'Lápis de cor', '1 caixa'], ['lapis-preto-borracha-e-apontador', 'Lápis preto, borracha e apontador', '4 lápis, 2 borrachas e 1 apontador'],
      ['canetas-esferograficas', 'Canetas', '2 azuis, 1 preta e 1 vermelha'], ['marca-texto-tons-pastel', 'Marca-texto', '2 cores'], ['tesoura-sem-ponta', 'Tesoura sem ponta', '1'], ['cola-em-bastao', 'Cola em bastão', '2'], ['regua-e-kit-geometrico', 'Régua de 30 cm', '1'],
      ['canetinhas-hidrograficas-12-cores', 'Canetinha hidrográfica', '1 jogo de 12'], ['caderno-de-desenho', 'Caderno de desenho', '1'], ['etiquetas-escolares-com-nome', 'Etiquetas com nome', '1 cartela'], ['garrafa-de-agua-escolar', 'Garrafa de água', '1']] },
    texto: { titulo: 'Como gastar menos na volta às aulas', p: [
      'Separe a lista em três: o que já existe em casa, o que precisa ser novo e o que pode esperar fevereiro. Mochila, estojo e tesoura do ano passado muitas vezes servem.',
      'Compre em conjunto o que acaba rápido, como lápis, borracha e caneta. No que dura anos, como calculadora e mochila, vale escolher melhor.',
      'A escola não pode exigir material de uso coletivo, como produto de limpeza e papel higiênico, nem marca específica. Na dúvida, fale com o Procon da sua cidade.'] },
  },
  apple: {
    texto: { titulo: 'Apple na Amazon: como escolher', p: [
      'Aqui na Encaixe você compara os modelos lado a lado antes de abrir a loja. Reunimos iPhone, Mac, iPad e acessórios, com as especificações que importam: tela, chip, armazenamento e bateria.',
      'Quem procura um iPhone barato pode começar pelos modelos de entrada: o iPhone 17e, da linha atual, e o iPhone 16, da geração anterior. Para estudo e trabalho, o MacBook Air é leve e foi feito para passar o dia longe da tomada. O MacBook Pro encara edição de vídeo e programação.',
      'Quer encontrar MacBook com desconto? O preço muda ao longo do dia e aparece na página da Amazon. Por isso não mostramos valores aqui: use o botão de cada produto para ver o preço de agora, o vendedor e a entrega.'] },
    tabelas: [
      { id: 'qual-iphone', titulo: 'Qual iPhone escolher?', nota: FONTE, colunas: ['Tela', 'Chip', 'Armazenamento', 'Bateria (vídeo)'], linhas: [
        ['iphone-18-pro-max', '6,9 pol.', 'A20 Pro', '256 GB a 2 TB', 'até 43 h'], ['iphone-18-pro', '6,3 pol.', 'A20 Pro', '256 GB a 2 TB', 'até 34 h'], ['iphone-air', '6,5 pol.', 'A19 Pro', '256 GB a 1 TB', 'até 27 h'],
        ['iphone-17', '6,3 pol.', 'A19', '256 ou 512 GB', 'até 30 h'], ['iphone-17e', '6,1 pol.', 'A19', '256 ou 512 GB', 'até 26 h'], ['iphone-16', '6,1 pol.', 'A18', '128 GB', 'até 22 h']] },
      { id: 'qual-mac', titulo: 'Qual Mac escolher?', nota: FONTE, colunas: ['Tela', 'Chip', 'Armazenamento', 'Bateria (vídeo)'], linhas: [
        ['macbook-neo', '13 pol.', 'A18 Pro', '256 ou 512 GB', 'até 16 h'], ['macbook-air-13-m5', '13,6 pol.', 'M5', '512 GB a 4 TB', 'até 18 h'], ['macbook-air-15-m5', '15,3 pol.', 'M5', 'até 4 TB', 'até 18 h'], ['macbook-pro-14-m6', '14,2 pol.', 'M6', '1 a 4 TB', 'até 24 h'],
        ['imac-24-m6', '24 pol.', 'M6', '256 GB a 2 TB', 'usa tomada'], ['mac-mini-m6', 'sem tela', 'M6', '256 GB a 2 TB', 'usa tomada']] }],
  },
  infantil: {
    kits: { titulo: 'Três ideias para brincar em família', texto: 'Monte sua seleção. Cada item tem uma ficha própria e é vendido separadamente.', lista: [
      { nome: 'O restaurante da sala', texto: 'Convide os fantoches para o chá e crie o cardápio com o que houver na cozinha de brinquedo.', itens: ['cozinha-infantil-madeira','cha-de-brinquedo','fantoches-de-animais'] },
      { nome: 'Circuito no quintal', texto: 'Alterne arremessos, chutes e boliche. Confira o espaço livre antes de escolher o tamanho de cada peça.', itens: ['cesta-basquete-infantil','mini-gol-infantil','boliche-infantil'] },
      { nome:'Partida depois do jantar', texto:'Para duas pessoas, experimente quatro em linha. Se o grupo crescer, veja as opções de cartas e dominó.', itens:['quatro-em-linha','uno-classico','domino-tradicional'] }] },
  },
  ferramentas: {
    kits: { titulo: 'Escolha pelo projeto', texto: 'Confira o que já tem em casa. Os produtos são sugestões individuais e podem ser vendidos separadamente.', lista: [
      { nome: 'Montar uma estante', texto: 'Compare a medida da chave com a lista do manual e veja se há espaço para girar a haste entre as prateleiras.', itens: ['trena-vonder-5m','jogo-de-chaves-allen','nivel-de-bolha'] },
      { nome: 'Deixar a bancada em ordem', texto: 'Divisórias para miudezas, uma bolsa para levar as ferramentas e iluminação para enxergar os detalhes.', itens: ['organizador-parafusos','bolsa-ferramentas','refletor-led-portatil'] },
      { nome: 'Renovar um móvel', texto: 'Considere o tamanho das superfícies e compare as opções de apoio, aperto e acabamento.', itens: ['grampo-de-aperto-rapido','lixadeira-roto-orbital','jogo-fenda-phillips'] }] },
  },
  bebe: {
    lista: { id: 'enxoval', titulo: 'Lista do enxoval', texto: 'O básico para começar. As quantidades são sugestões nossas: ajuste ao tamanho do bebê e à sua rotina de lavar roupa.', itens: [
      ['fralda-pampers-rn', 'Fralda RN', '1 ou 2 pacotes'], ['fralda-huggies-p', 'Fralda P', '2 pacotes'], ['lenco-umedecido-sem-perfume', 'Lenço umedecido sem perfume', '1 combo pequeno'], ['pomada-assaduras', 'Pomada para assaduras', '1'], ['sabonete-liquido-infantil', 'Sabonete líquido infantil', '1'],
      ['haste-flexivel-infantil', 'Haste flexível infantil', '1 caixa'], ['banheira-bebe', 'Banheira', '1'], [null, 'Toalha de banho com capuz', '3', 'toalha de banho bebê com capuz'], ['kit-unhas-bebe', 'Kit de unhas', '1'], ['termometro-digital-bebe', 'Termômetro digital', '1'],
      ['paninhos-de-boca', 'Paninhos de boca', '10 a 12'], [null, 'Bodies de algodão', '6 a 8, entre RN e P', 'kit body bebê algodão recém-nascido'], [null, 'Manta de algodão', '2', 'manta bebê algodão'], ['trocador-portatil', 'Trocador portátil', '1'], ['bolsa-maternidade-mochila', 'Bolsa maternidade', '1']] },
  },
};
