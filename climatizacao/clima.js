(() => {
  'use strict';
  const form = document.getElementById('clima-filtros');
  const lista = document.getElementById('clima-lista');
  const aviso = document.getElementById('clima-vazio');
  const contagem = document.getElementById('clima-contagem');
  const campos = Array.from(form.querySelectorAll('select'));
  const produtos = Array.from(lista.children);

  function filtrar() {
    const ativos = campos.filter(campo => campo.value);
    for (const campo of campos) campo.classList.toggle('clima-ativo', !!campo.value);
    let total = 0;
    for (const produto of produtos) {
      produto.hidden = !ativos.every(campo => produto.dataset[campo.name] === campo.value);
      if (!produto.hidden) total++;
    }
    lista.hidden = !total;
    aviso.hidden = total > 0;
    contagem.textContent = total === produtos.length ? total + ' modelos' :
      total + ' de ' + produtos.length + ' modelos';
  }

  function lerEndereco() {
    const parametros = new URLSearchParams(location.search);
    for (const campo of campos) {
      const valor = parametros.get(campo.name);
      campo.value = Array.from(campo.options).some(opcao => opcao.value === valor) ? valor : '';
    }
    filtrar();
  }

  function aplicar() {
    filtrar();
    const url = new URL(location.href);
    for (const campo of campos) {
      if (campo.value) url.searchParams.set(campo.name, campo.value);
      else url.searchParams.delete(campo.name);
    }
    if (url.href !== location.href && location.protocol !== 'file:') {
      history.replaceState(history.state, '', url.href);
    }
  }

  form.addEventListener('change', aplicar);
  form.addEventListener('reset', evento => {
    evento.preventDefault();
    for (const campo of campos) campo.value = '';
    aplicar();
    campos[0].focus();
  });
  form.addEventListener('submit', evento => {
    evento.preventDefault();
    aplicar();
  });
  window.addEventListener('popstate', lerEndereco);
  window.addEventListener('pageshow', evento => { if (evento.persisted) lerEndereco(); });
  lerEndereco();
  form.hidden = false;
})();
