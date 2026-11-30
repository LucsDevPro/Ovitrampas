/* gestao/05f-tabelas.js — todas as tabelas da gestão: (a ordenação por clique no título está em boot.js) tabelas com muitas linhas ganham caixa de busca. */
(function(){
  function melhora(){ document.querySelectorAll('.tw:not([data-enh])').forEach(w=>{ if(w.closest('#relat')) return; w.dataset.enh='1'; const tb=w.querySelector('table'); if(!tb||!tb.tBodies[0]) return;
    tb.querySelectorAll('thead th').forEach(h=>{ h.title='Clique para ordenar'; });
    if(tb.tBodies[0].rows.length>12){ const i=document.createElement('input'); i.type='search'; i.className='tbusca noprint'; i.placeholder='Buscar nesta tabela (rua, número, agente…)';
      i.oninput=()=>{ const q=i.value.trim().toLowerCase(); [...tb.tBodies[0].rows].forEach(r=>{ r.style.display=!q||r.textContent.toLowerCase().includes(q)?'':'none'; }); }; w.parentNode.insertBefore(i,w); } }); }
  new MutationObserver(()=>{ clearTimeout(melhora.t); melhora.t=setTimeout(melhora,60); }).observe(document.body,{childList:true,subtree:true}); melhora();
})();
/* tabelas de lista: mostram só as 5 primeiras linhas, com botão "Ver mais" (a contagem vale depois de ordenar ou buscar) */
(function(){
  const alvo=w=>w.closest('#ranking,#reinc')||(w.closest('#tab-aldeias,#tab-rural')&&/^Ovitrampa/.test((w.querySelector('th')||{}).textContent||''));
  function recorta(){ document.querySelectorAll('.tw').forEach(w=>{ if(w.closest('#relat')||!alvo(w)) return; const tb=w.querySelector('table'); if(!tb||!tb.tBodies[0]) return; const R=[...tb.tBodies[0].rows];
    if(R.length<=6) return; w.classList.add('rec'); R.forEach((r,k)=>r.classList.toggle('ocul',k>=5));
    if(!w.nextElementSibling||!w.nextElementSibling.classList.contains('vermais')){ const b=document.createElement('button'); b.type='button'; b.className='vermais noprint'; b.onclick=()=>{ w.classList.toggle('aberta'); atualiza(); }; w.after(b); }
    function atualiza(){ const b=w.nextElementSibling; if(b&&b.classList.contains('vermais')) b.textContent=w.classList.contains('aberta')?'Mostrar só as 5 primeiras':'Ver mais ('+(R.length-5)+')'; } atualiza(); }); }
  new MutationObserver(()=>{ clearTimeout(recorta.t); recorta.t=setTimeout(recorta,80); }).observe(document.body,{childList:true,subtree:true}); recorta();
  document.addEventListener('input',e=>{ if(e.target.classList.contains('tbusca')){ const w=e.target.nextElementSibling; if(w&&w.classList.contains('rec')) w.classList.add('aberta'); } });
})();
