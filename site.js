// Botão "Compartilhar" dos guias: abre o compartilhamento do celular; no computador, copia o link.
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-compartilhar]");if(!b)return;
  const c=document.querySelector('link[rel="canonical"]'),url=c?c.href:location.href.split("#")[0],title=document.title.split(" | ")[0];
  if(navigator.share){try{await navigator.share({title,url})}catch(_){}return}
  try{await navigator.clipboard.writeText(url);b.textContent="Link copiado"}catch(_){b.textContent=url}
  setTimeout(()=>{b.textContent="Compartilhar"},4000);
});
