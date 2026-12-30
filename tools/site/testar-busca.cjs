// Teste os dados ativos ou o arquivo gerado: node tools/site/testar-busca.cjs [caminho/para/catalogo.js]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const raiz = path.resolve(__dirname, "../..");
const P = process.argv[2] ?
  vm.runInNewContext(fs.readFileSync(process.argv[2],"utf8")+"; CATALOGO") :
  require("./dados.js").TODOS.map(p=>({...p,cat:p.categoria||p.cat}));
const js = fs.readFileSync(path.join(raiz,"site.js"),"utf8");
const inicio = js.indexOf("/* ---- busca ---- */"), fim = js.indexOf("  if (campo) {",inicio);
assert(inicio>=0 && fim>inicio,"Bloco de busca ausente");
const elemento = () => ({
  children:[], set textContent(v){this.text=v; this.children=[]},
  append(...itens){this.children.push(...itens)}
});
const ui = {busca:elemento(), sugestoes:elemento(), "busca-aviso":elemento()};
const location = {search:"?categoria=Perfumes&ordem=az&colecao=selecao8"};
const cfg = require('../../config.js');
const contexto = {
  P, $:id=>ui[id], location, URL, URLSearchParams, Image:class {}, raiz:"../",
  document:{createElement:elemento}, amazon:cfg.LOJAS.find(l=>l.id==='amazon'), TAG:cfg.TAG
};
const teste = vm.runInNewContext(js.slice(inicio,fim)+
  "; ({ achar, filtrarCat, sugerir, naAmazon, filtrar: filtro => contextoBusca={filtro,ativo:true} })",contexto);
const termo = "filtro de chá & café + inox";
const procura = new URL(teste.naAmazon(termo).href);
assert.equal(procura.searchParams.get('k'),termo);
assert.deepEqual(procura.searchParams.getAll('tag'),['lojaencaixe-20']);
const lista = new URL(cfg.OFERTAS.listas('https://www.amazon.com.br/gp/bestsellers?ref=abc&tag=antiga#casa'));
assert.deepEqual(lista.searchParams.getAll('tag'),['lojaencaixe-20']);
assert.equal(lista.searchParams.get('ref'),'abc');
assert.equal(lista.hash,'#casa');
const lojaOriginal=contexto.amazon;
for(const defeito of [undefined, {url:()=>''}, {url:()=>'link inválido'}, {url:()=>'https://www.amazon.com.br/s?k=x'}, {url:()=>procura.href+'&tag=outra'}]) {
  contexto.amazon=defeito;
  assert.equal(teste.naAmazon(termo).href,'../produtos/');
}
contexto.amazon=lojaOriginal;
const ids = q=>Array.from(teste.achar(q),p=>p.id);
const primeiro = (q,id)=>assert.equal(ids(q)[0],id,q);
const mesmos = (a,b)=>{
  assert(ids(a).length>0,a);
  assert.deepEqual(ids(a).sort(),ids(b).sort(),a+" / "+b);
};
for(const p of P) assert.equal(teste.achar(p.nome)[0]?.id,p.id,p.nome);
if (process.argv.includes('--catalogo-ativo')) {
  console.log(P.length,"produtos ativos encontrados em primeiro lugar pelo título.");
  process.exit(0);
}
for(const [q,id] of [
  ["iphone17","iphone-17"],["iphone 17 e","iphone-17e"],["iphone 17 256 GB","iphone-17"],
  ["iPhone 18 Pro","iphone-18-pro"],["iphone18promax","iphone-18-pro-max"],
  ["Galaxy A 17","galaxy-a17"],["Galaxy Fit3","galaxy-fit3"],["ssd sn 850x 1TB","ssd-nvme-com-dissipador"],
  ["airfryer 6,2L","airfryer-philips-walita"],["air fryer 6.2 litros","airfryer-philips-walita"],
  ["iphnoe 17","iphone-17"],["impresora","epson-ecotank-l3250"],
  ["fone com fio","fone-eletric-teck-usbc"],["headset JBL com fio","headset-jbl-quantum-100"],
  ["presilha para cabos","cabos"],["prendedor de fios","cabos"],["suporte para fio do carregador","cabos"],
  ["organizador de meias","colmeia"],["colmeia organizadora para roupas íntimas","colmeia"],
  ["secador de louça dobrável","escorredor"],["escorredores de pratos dobráveis","escorredor"],
  ["organizador giratório de temperos","temperos"],["base giratória para condimentos","temperos"],
  ["cabides aveludados","cabides"],["cabide de veludo fino","cabides"],
  ["organizador de compras para o carro","organizador-porta-malas"],
  ["caixa organizadora para geladeira","geladeira"],["caixas transparentes para refrigerador","geladeira"],
  ["potes de geladeira","potes-de-vidro-640ml"],["potinhos para geladeira","potes-de-vidro-640ml"],
  ["suporte de vassoura","organizador-de-vassouras-de-parede"]
]) primeiro(q,id);
// Termos nas legendas da loja. Há duas opções equivalentes para tigelas de inox.
const buscasFeed = [
  ["Potes herméticos","potes"],
  ["Organizadores de mesa","mesa"],
  ["Robô aspirador","robo-aspirador"],
  ["Organizadores de mala","bolsas-organizadoras-de-mala"],
  ["Organizador de tampas","tampas-de-panela"],
  ["Varal de chão","varal-de-chao"],
  ["Etiquetas para potes","etiquetas"],
  ["Suporte para notebook","suporte-notebook-aluminio"],
  ["Dispenser de parede","dispenser"],
  ["Divisórias ajustáveis","divisorias"],
  ["Air fryer","airfryer"],
  ["Sacos a vácuo","vacuo"],
  ["Organizador embaixo da pia","organizador-embaixo-da-pia"],
  ["Garrafa térmica de mesa","garrafa-termica-de-mesa"],
  ["Prateleira adesiva","prateleira"],
  ["Organizador de talheres","talheres"],
  ["Bolsa térmica","bolsa"],
  ["Mop giratório","mop"],
  ["Caixas empilháveis","empilhaveis"],
  ["Torneira flexível","torneira"],
  ["Lençol com elástico","lencois"],
  ["Prato giratório","prato-giratorio-organizador"],
  ["Aspirador vertical","aspirador-electrolux-stk15"],
  ["Tigelas de inox","tigelas"],
  ["Forma de gelo","gelo"],
  ["Porta-detergente","porta-detergente"],
  ["Ventilador de mesa","ventilador"],
  ["Lixeira com pedal","lixeira"],
  ["Mini processador","mini-processador-de-alimentos"],
  ["Sapateira de porta","portasapatos"],
  ["Cafeteira elétrica","cafeteira-eletrica"],
  ["Balde com bico","balde-com-bico"],
  ["Sanduicheira","sanduicheira"],
  ["Organizador de maquiagem","maquiagem"],
  ["Garrafa térmica","garrafa"],
  ["Potes de vidro","potes-de-vidro-com-tampa-de-bambu"],
  ["Trena","trena-vonder-5m"],
  ["Xícaras de café","xicaras-de-cafe"],
  ["Aspirador automotivo","aspirador-wap-car"],
  ["Liquidificador","liquidificador"],
  ["mini aspirador sem fio","mini-aspirador-sem-fio"],
  ["luminária LED com sensor","luminaria-de-armario-com-sensor"],
  ["suporte com carregamento sem fio","suporte-com-carregamento-sem-fio"],
  ["compressor portátil sem fio","compressor-de-ar-mibee"],
  ["organizadores de geladeira","geladeira"],
  ["porta-temperos giratório","temperos"],
  ["organizadores de talheres","talheres"]
];
for (const [q,id] of buscasFeed) {
  if (id==="tigelas") assert(ids(q).slice(0,2).includes(id),q);
  else primeiro(q,id);
}
primeiro('aspirador de carro com fio','aspirador-wap-car');
primeiro('aspirador de carro sem fio','mini-aspirador-sem-fio');
primeiro('protetor de colchão','protetor-de-colchao-com-elastico');
primeiro('base de carregamento sem fio','base-de-carregamento-sem-fio');
console.log(buscasFeed.length,"buscas das publicações conferidas.");
assert(!ids("presilhas de cabo").includes("organizador-de-vassouras-de-parede"));
for(const q of ["iphone 1","iphone 17 128gb","ar condicionado 12000btus 110 V","ssd sn850z","zzzzzzzzz",""]) assert.equal(ids(q).length,0,q);
for(const [a,b] of [
  ["fones de ouvido sem fio","headphone wireless"],["smartphones","celulares"],
  ["organizador","organizadores"],["fragrâncias","perfumes"],["perfume homem","perfumes masculinos"],
  ["ventlador","ventiladores"],["fritadeira sem óleo","air fryer"],["ar condicionado 12mil 220v","ar condicionado 12.000 220 volts"]
]) mesmos(a,b);
for(const [q,categoria] of [["eletrodomesticos","Eletrodomésticos"],["climatização","Climatização"]]){
  assert.deepEqual(ids(q).sort(),Array.from(P.filter(p=>teste.filtrarCat(p,categoria)),p=>p.id).sort());
}
assert(!ids("iphone 17").includes("iphone-17e"));
assert(!ids("fone sem fio").includes("headset-jbl-quantum-100"));
assert(!ids("fone sem fio").includes("fone-eletric-teck-usbc"));
assert(ids("ar condicionado 9.000 BTUs 127 V").every(id=>id.includes("127v")));
assert(ids("ar condicionado 9.000 BTUs 127 V").length);
assert(ids("perf").some(id=>id.startsWith("perfume-")));
teste.filtrar(p=>p.cat==="Perfumes" && p.colecao==="selecao8");
ui.busca.value="perfume premium";
teste.sugerir();
const links=ui.sugestoes.children;
assert(links.length>=2 && links.length<=7);
assert.equal(links[0].href,"../produtos/"+ids("perfume premium")[0]+".html");
assert.equal(links.at(-1).href,"../produtos/?categoria=Perfumes&ordem=az&colecao=selecao8&busca=perfume+premium");
ui.busca.value="iphone17";
teste.sugerir();
assert.equal(ui.sugestoes.children.length,1);
assert.equal(ui.sugestoes.children[0].href,"../produtos/?busca=iphone17");
assert.match(ui["busca-aviso"].text,/filtros atuais/);
console.log(P.length,"títulos conferidos. Modelos, tensões, grafias, sugestões e filtros aprovados.");
