// Blocos extras dos departamentos: texto de abertura, comparativos, ideias de presente e listas prontas. Quem monta a página é gerar.js.
// Os ids são os de dados/loja.json. Produto escondido ou apagado no painel sai destes blocos sozinho.
const FONTE = 'Dados das páginas de especificações da Apple Brasil, consultadas em 23/12/2026. A bateria é o máximo de reprodução ou streaming de vídeo informado pela Apple; o uso real varia.';
module.exports = {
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
    destaque: { titulo: 'Ideias para o Natal e o Dia das Crianças', texto: 'Clássicos fáceis de acertar, do bebê às crianças de 10 anos.', itens: ['cachorrinho-aprender-brincar', 'mega-bloks-sacola', 'hot-wheels-carrinhos', 'lego-city', 'banco-imobiliario'] },
    kits: { titulo: 'Kits de presente', texto: 'Combinações para comprar junto. Some os preços na loja antes de fechar.', lista: [
      { nome: 'Primeiro Natal do bebê', texto: 'Um para abraçar, um para a fase dos dentes e um para folhear.', itens: ['cachorrinho-aprender-brincar', 'mordedores-silicone', 'livro-de-pano'] },
      { nome: 'Presente para 3 anos', texto: 'Criar com as mãos, montar e correr pela casa.', itens: ['play-doh-potes', 'quebra-cabeca-progressivo', 'hot-wheels-carrinhos'] },
      { nome: 'Pequeno cientista de 8 anos', texto: 'Experiência, robô e um desafio de bolso.', itens: ['kit-ciencias', 'kit-robotica-stem', 'cubo-magico'] }] },
  },
  bebe: {
    lista: { id: 'enxoval', titulo: 'Lista do enxoval', texto: 'O básico para começar. As quantidades são sugestões nossas: ajuste ao tamanho do bebê e à sua rotina de lavar roupa.', itens: [
      ['fralda-pampers-rn', 'Fralda RN', '1 ou 2 pacotes'], ['fralda-huggies-p', 'Fralda P', '2 pacotes'], ['lenco-umedecido-sem-perfume', 'Lenço umedecido sem perfume', '1 combo pequeno'], ['pomada-assaduras', 'Pomada para assaduras', '1'], ['sabonete-liquido-infantil', 'Sabonete líquido infantil', '1'],
      ['haste-flexivel-infantil', 'Haste flexível infantil', '1 caixa'], ['banheira-bebe', 'Banheira', '1'], [null, 'Toalha de banho com capuz', '3', 'toalha de banho bebê com capuz'], ['kit-unhas-bebe', 'Kit de unhas', '1'], ['termometro-digital-bebe', 'Termômetro digital', '1'],
      ['paninhos-de-boca', 'Paninhos de boca', '10 a 12'], [null, 'Bodies de algodão', '6 a 8, entre RN e P', 'kit body bebê algodão recém-nascido'], [null, 'Manta de algodão', '2', 'manta bebê algodão'], ['trocador-portatil', 'Trocador portátil', '1'], ['bolsa-maternidade-mochila', 'Bolsa maternidade', '1']] },
  },
};
