(() => {
  const out = document.getElementById('visitas-encaixe');
  if (!out || !['lojaencaixe.com.br','www.lojaencaixe.com.br'].includes(location.hostname)
      || /bot\b|crawl|spider|preview|Lighthouse|facebookexternalhit/i.test(navigator.userAgent)
      || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const endpoint = 'https://injmeagkpmkhxdttlzet.supabase.co/rest/v1/rpc/encaixe_visitas';
  const key = 'encaixe-sessao-v1', prazo = 1800000;
  const ig = /^(instagram|ig)$/i.test(new URLSearchParams(location.search).get('utm_source'))
    || /^https:\/\/([a-z0-9-]+\.)*instagram\.com(\/|$)/i.test(document.referrer)
    || /Instagram/i.test(navigator.userAgent);
  function enviar(evento_in,canal_in) {
    return fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      headers:{apikey:'sb_publishable_0OHeNq4RwrXLLSd2fQ3qrQ_ak0bUF4p','Content-Type':'application/json'},
      body:JSON.stringify({evento_in,canal_in}),keepalive:true}).then(r=>r.ok?r.json():null).catch(()=>null);
  }
  async function contar(destino) {
    let anterior;
    try { anterior=JSON.parse(localStorage.getItem(key)); } catch {}
    const agora=Date.now();
    const nova=!anterior || !(agora-anterior.t>=0 && agora-anterior.t<prazo);
    const canal=(nova?ig:anterior.ig)?'instagram':'outros';
    try { localStorage.setItem(key,JSON.stringify({t:agora,ig:canal==='instagram'})); }
    catch { return; }
    if(nova || !destino) {
      const dados=await enviar(nova?'visita':'consulta',canal);
      if(dados && Number.isSafeInteger(dados.total) && Number.isSafeInteger(dados.hoje)) {
        out.textContent='Visitas hoje • '+dados.hoje.toLocaleString('pt-BR')+'  ·  Total desde 28/12/2026 • '+dados.total.toLocaleString('pt-BR');
        out.hidden=false;
      } else if(nova) {
        try { if(JSON.parse(localStorage.getItem(key))?.t===agora)localStorage.removeItem(key); }catch{}
      }
    }
    if(destino)await enviar(destino,canal);
  }
  function iniciar(){
    if(document.visibilityState!=='visible')return;
    document.removeEventListener('visibilitychange',iniciar);
    contar();
    document.addEventListener('click',e=>{
      const host=e.target.closest?.('a[href]')?.hostname || '';
      if(/(^|\.)(amazon\.com\.br|amzn\.to)$/.test(host))contar('amazon');
      if(/(^|\.)(mercadolivre\.com\.br|meli\.la)$/.test(host))contar('mercadolivre');
    },true);
  }
  document.addEventListener('visibilitychange',iniciar);
  iniciar();
})();
