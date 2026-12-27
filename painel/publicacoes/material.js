'use strict';
(() => {
  const all = (el, q) => Array.from(el.querySelectorAll(q));
  const marcar = (b, botoes) => botoes.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  const guias=all(document,'nav button'), cards=all(document,'article');
  guias.forEach(b=>b.addEventListener('click',()=>{
    marcar(b,guias);
    cards.forEach(c=>{c.hidden=b.textContent!=='Tudo' && c.dataset.tipo!==b.textContent;});
  }));
  function titulo(ctx, txt) {
    for (let size=78; size>=42; size-=2) {
      ctx.font='750 '+size+'px "Bricolage Grotesque", Arial, sans-serif';
      const linhas = [''];
      for (const palavra of txt.split(' ')) {
        const atual = (linhas.at(-1)+' '+palavra).trim();
        if (ctx.measureText(atual).width<=904) linhas[linhas.length-1]=atual;
        else linhas.push(palavra);
      }
      if (linhas.length>3) continue;
      linhas.forEach((t,i)=>ctx.fillText(t,80,334+size*(1.07*i),904));
      return;
    }
  }
  function desenhar(card, img, canvas, verso){
    const ctx=canvas.getContext('2d');
    const brinquedo = card.dataset.tipo==='Brinquedos';
    const cor = brinquedo ? '#ffcf72' : '#7de2c4';
    ctx.fillStyle=brinquedo?'#172e57':'#0e3036';
    ctx.fillRect(0,0,1080,1920);
    ctx.fillStyle=cor;
    ctx.font='700 35px "Instrument Sans", Arial, sans-serif';
    ctx.fillText(card.dataset.tipo.toLocaleUpperCase('pt-BR'),80,218);
    ctx.fillStyle='white';
    ctx.font='750 55px "Bricolage Grotesque", Arial, sans-serif';
    ctx.fillText('encaixe',790,220);
    titulo(ctx,verso.querySelector('p').textContent.split('\n\n')[1]);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(80,548,920,920,50);
    ctx.clip();ctx.fillStyle='#fff';ctx.fillRect(80,548,920,920);
    const escala=Math.min(900/img.naturalWidth,900/img.naturalHeight);
    const w=escala*img.naturalWidth, h=escala*img.naturalHeight;
    ctx.drawImage(img,540-w/2,1008-h/2,w,h);
    ctx.restore();
    ctx.font='700 48px "Bricolage Grotesque", Arial, sans-serif';
    ctx.fillStyle='white'; ctx.fillText(card.querySelector('h2').textContent,80,1542,920);
    ctx.fillStyle=cor;
    ctx.font='600 36px "Instrument Sans", Arial, sans-serif';
    ctx.fillText('lojaencaixe.com.br',80,1600);
    ctx.fillStyle='white';
    ctx.font='500 29px "Instrument Sans", Arial, sans-serif';
    ctx.fillText('Publicidade • Links de afiliado • Imagem ilustrativa',80,1660,920);
    if(brinquedo) ctx.fillText('Confira a idade indicada na embalagem.',80,1700,920);
  }
  for (const card of cards) {
    const img=card.querySelector('img'), canvas=card.querySelector('canvas');
    const aviso=card.querySelector('[role=status]'), botoes=all(card,'[data-v]');
    const arte=card.querySelector('[data-acao=arte]');
    let atual=card.querySelector('.opcao');
    const render=()=>{
      if (!img.naturalWidth) return;
      try {
        desenhar(card,img,canvas,atual);
        canvas.hidden=false;img.hidden=true;arte.disabled=false;
      } catch {
        aviso.textContent='Não foi possível montar a arte neste navegador.';
        arte.disabled=true;canvas.hidden=true;img.hidden=false;
      }
    };
    Promise.all([img.decode(),document.fonts.ready]).then(render).catch(()=>{
      aviso.textContent='Não foi possível carregar a imagem.';
    });
    botoes.forEach(b=>b.addEventListener('click',()=>{
      marcar(b,botoes);
      atual.hidden=true;
      atual=card.querySelector('[data-versao="'+b.dataset.v+'"]');
      atual.hidden=false;aviso.textContent='';render();
    }));
    arte.addEventListener('click',()=>{
      const nome='encaixe-'+card.dataset.id+'-'+atual.dataset.versao+'.png';
      canvas.toBlob(blob=>{
        if(!blob){aviso.textContent='Tente baixar novamente.';return;}
        const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);a.download=nome;
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      },'image/png');
    });
    for(const b of all(card,'[data-acao=copiar],[data-acao=link]')) b.addEventListener('click',async()=>{
      const url=new URL(atual.querySelector('a').getAttribute('href'),'https://lojaencaixe.com.br/painel/publicacoes/').href, texto=atual.querySelector('p').textContent;
      const valor=b.dataset.acao==='link'?url:texto+(atual.dataset.versao==='status'?'\n\n'+url:'');
      try {await navigator.clipboard.writeText(valor);aviso.textContent=b.dataset.acao==='link'?'Link copiado.':'Texto copiado.';}
      catch {const area=document.createElement('textarea');area.readOnly=true;area.value=valor;aviso.replaceChildren(area);area.select();}
    });
  }
})();
