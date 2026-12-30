// Para os ensaios de aprovação e orçamento. A loja gerada pode não ter nenhum
// destino elegível. Os dois tipos de página passam pela política real, sem rede.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
module.exports = function simularDestinos(loja) {
  const P = require('./politica');
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(),'encaixe-destinos-'));
  const {destino,campanha} = P;
  const aviso = '<b>Publicidade</b>';
  fs.writeFileSync(path.join(raiz,'index.html'),aviso+'<a href="https://meli.la/TESTE">Exemplo</a>');
  for (const [nome,lista] of [['departamentos',loja.departamentos],['categorias',loja.comodos]]) {
    fs.mkdirSync(path.join(raiz,nome));
    for(const {id} of lista){
      if (!/^[a-z0-9-]+$/.test(id))throw Error('Categoria de teste inválida.');
      fs.writeFileSync(path.join(raiz,nome,id+'.html'),aviso);
    }
  }
  P.destino = (url,canal,pasta=raiz)=>destino(url,canal,pasta);
  P.campanha = (c,pasta=raiz)=>campanha(c,pasta);
  function restaurar(){
    Object.assign(P,{destino,campanha});
    fs.rmSync(raiz,{recursive:true,force:true});
    process.off('exit',restaurar);
  }
  process.once('exit',restaurar);
  return restaurar;
};
