const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const request = global.fetch;
const origin = "https://lojaencaixe.com.br";
process.env.OPENAI_API_KEY = "simulada";
process.env.CHAT_ALLOWED_ORIGIN = origin;
const server = require("./server");

test("Chat da Encaixe sem chamadas externas",async t=>{
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  t.after(()=>server.close());
  const endpoint = "http://127.0.0.1:"+server.address().port+"/api/chat";
  const headers = {origin,"content-type":"application/json"};
  const post = messages=>request(endpoint,{method:"POST",headers,body:JSON.stringify({messages})});
  const messages = [{role:"user",content:"Quero organizar uma gaveta pequena"}];
  let payload;
  t.mock.method(global,"fetch",async (url,opts)=>{
    assert.equal(url,"https://api.openai.com/v1/responses");
    payload=JSON.parse(opts.body);
    return Response.json({output:[{content:[{text:"Confira as colmeias para gaveta."}]}]});
  });
  const pre = await request(endpoint,{method:"OPTIONS",headers});
  assert.equal(pre.status,204);
  assert.equal(pre.headers.get("access-control-allow-origin"),origin);
  assert.equal((await request(endpoint,{method:"POST",headers:{origin:"https://example.org"}})).status,403);
  assert.equal((await post([])).status,400);
  assert.equal((await post([{role:"user",content:"x".repeat(33000)}])).status,413);
  const resposta = await post(messages);
  assert.equal(resposta.status,200);
  assert.equal((await resposta.json()).message,"Confira as colmeias para gaveta.");
  assert.match(payload.instructions,/colmeias para gaveta/i);
  assert.equal(payload.store,false);
  assert.deepEqual(payload.input,messages);
  const perguntar = content => post([{role:"user",content}]);
  const suspensa = await perguntar("Tem oferta da Shopee?");
  assert.match((await suspensa.json()).message,/Shopee estão suspensas/);
  assert.equal(global.fetch.mock.callCount(),1);
  for (const [pergunta,id,alerta] of [
    ["hub Chrome Technology USB","hub-chrome-usb-a-4",/número de saídas/],
    ["Headset USB reuniões","headset-office-usb",/formato do plugue/]
  ]) {
    assert.equal((await perguntar(pergunta)).status,200);
    const contexto=JSON.parse(payload.instructions.split("mais relevantes): ").at(-1));
    const p=contexto.produtos.find(item=>item.id===id);
    assert(p,id);
    assert.match(p.orientacao,alerta);
    assert.doesNotMatch(JSON.stringify(p),/USB-A|4 portas|três portas na lateral/);
  }
  global.fetch.mock.mockImplementation(async()=>Response.json({error:{code:"credit_balance_exhausted"}},{status:429}));
  assert.equal((await post(messages)).status,502);
  assert.equal((await post(messages)).status,503);
  assert.equal(global.fetch.mock.callCount(),4);
});
