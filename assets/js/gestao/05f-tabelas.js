/* gestao/05f-tabelas.js — todas as tabelas da gestão: (a ordenação por clique no título está em boot.js) tabelas com muitas linhas ganham caixa de busca. */
(function(){
  function melhora(){ document.querySelectorAll('.tw:not([data-enh])').forEach(w=>{ if(w.closest('#relat')) return; w.dataset.enh='1'; const tb=w.querySelector('table'); if(!tb||!tb.tBodies[0]) return;
    tb.querySelectorAll('thead th').forEach(h=>{ h.title='Clique para ordenar'; });
    if(tb.tBodies[0].rows.length>8){ const i=document.createElement('input'); i.type='search'; i.className='tbusca noprint'; i.placeholder='Buscar nesta tabela (rua, número, agente…)';
      i.oninput=()=>{ const q=i.value.trim().toLowerCase(); [...tb.tBodies[0].rows].forEach(r=>{ r.style.display=!q||r.textContent.toLowerCase().includes(q)?'':'none'; }); }; w.parentNode.insertBefore(i,w); } }); }
  new MutationObserver(()=>{ clearTimeout(melhora.t); melhora.t=setTimeout(melhora,60); }).observe(document.body,{childList:true,subtree:true}); melhora();
})();
