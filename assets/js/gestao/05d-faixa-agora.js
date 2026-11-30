/* gestao/05d-faixa-agora.js — (1) faixa de risco do mês no topo do Resumo · (2) lista "O que fazer agora" · (6) botão "Ver detalhes técnicos" · (7) relatório mensal para imprimir/PDF. */
function faixaHtml(){
  const i=MESES.length-1; if(i<0) return '';
  const todos=AGS.flatMap(a=>a.lista), m=metMes(todos,i), mp=i>0?metMes(todos,i-1):null, f=faixaIPO(m.ipo||0);
  const v=mp&&mp.ipo!==null&&m.ipo!==null?m.ipo-mp.ipo:null;
  const comp=v===null?'':Math.abs(v)<.05?`Igual a ${rotMes(MESES[i-1])}.`:`${v>0?'Subiu':'Caiu'} ${f1(Math.abs(v))} pontos desde ${rotMes(MESES[i-1])} (era ${f1(mp.ipo)}%).`;
  return `<div class="faixaRisco" style="--fc:${f.cor}"><div class="fr-num"><b>${fPct(m.ipo)}</b><span>das armadilhas tinham ovos · ${rotMes(MESES[i])}</span></div>
    <div class="fr-txt"><span class="pill" style="background:${f.cor};color:#fff">${iconeRisco(f)} ${f.rot}</span><p><b>Na prática:</b> ${esc(fraseNaPratica(m.ipo||0))}.</p><p class="nota" style="margin:0">${comp} ${m.pos} de ${m.n} armadilhas com ovos · ${fInt(m.ov)} ovos no total.</p></div></div>`;
}
function agoraLista(){
  const i=MESES.length-1, p=i-1, todos=ptsFil(), mapa1=new Map();
  const add=(o,tag,cor)=>{ const e=mapa1.get(o.id)||{o,tags:[]}; if(!e.tags.some(t=>t[0]===tag)) e.tags.push([tag,cor]); mapa1.set(o.id,e); };
  if(p>=0) todos.forEach(o=>{ const a=vMes(o,p), b=vMes(o,i); if(a===null||a===undefined||b===null||b===undefined) return;
    if(a===0&&b>0) add(o,'＋ ficou positiva','#e60026'); if(a>0&&b-a>=LIM_SUBIDA.min&&b>=a*LIM_SUBIDA.fator) add(o,'▲ subiu muito','#ff7a00'); });
  todos.map(o=>({o,v:vMes(o,i)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,10).forEach(x=>add(x.o,'★ mais ovos','#7b1fa2'));
  return [...mapa1.values()].map(e=>({...e,v:vMes(e.o,i),a:p>=0?vMes(e.o,p):null})).sort((x,y)=>(y.tags.length-x.tags.length)||(y.v-x.v)).slice(0,15);
}
function agoraHtml(max){
  const i=MESES.length-1, L=agoraLista().slice(0,max||99); if(!L.length) return '<p class="nota">Nenhuma ovitrampa pede atenção neste mês.</p>';
  return `<div class="tw"><table><thead><tr><th>Ovitrampa</th><th>Endereço</th><th class="tec">Agente</th><th class="n">${i>0?rotMes(MESES[i-1]):'Antes'}</th><th class="n">${rotMes(MESES[i])}</th><th>Motivo</th></tr></thead><tbody>${L.map(x=>{ const a=POR_ID[x.o.id]; return `<tr><td><button type="button" class="lk" data-id="${x.o.id}"><b>${x.o.id}</b></button></td><td>${esc(x.o.end||'—')}</td><td class="tec">${a?esc(nomeAg(a)):'—'}</td><td class="n">${x.a===null||x.a===undefined?'—':x.a}</td><td class="n"><b>${x.v}</b></td><td><div class="motivos">${x.tags.map(t=>`<span class="pill mt" style="background:${t[1]};color:#fff">${t[0]}</span>`).join('')}</div></td></tr>`; }).join('')}</tbody></table></div>`;
}
let agoraTodas=false;
function destaquesHtml(){
  const i=MESES.length-1; if(i<0) return ''; const todos=AGS.flatMap(a=>a.lista), m=metMes(todos,i), mp=i>0?metMes(todos,i-1):null, ant=i>0?rotMes(MESES[i-1]):'';
  const dv=(a,b,suf)=>b===null||b===undefined||a===null?'':Math.abs(a-b)<.05?`igual a ${ant}`:`${a>b?'▲ +':'▼ −'}${suf==='%'?f1(Math.abs(a-b))+' pontos':fInt(Math.abs(a-b))} desde ${ant}`;
  const c=(n,t,sub)=>`<div class="dest"><b>${n}</b><span>${t}</span><small>${sub||'&nbsp;'}</small></div>`;
  return `<div class="destaques">${c(m.pos+' de '+m.n,'armadilhas com ovos',dv(m.ipo,mp&&mp.ipo,'%'))}${c(fInt(m.ov),'ovos contados no mês',mp?dv(m.ov,mp.ov,'n'):'')}${c(agoraLista().length,'ovitrampas pedem atenção','veja a lista abaixo')}</div>`;
}
function faixaRender(){
  const f=$('faixa-risco'), a=$('agora'); if(!f||!a) return; analisesRender();
  if(!temSerie()){ f.innerHTML=''; a.innerHTML=''; return; }
  f.innerHTML=faixaHtml(); const dz=$('destaques'); if(dz) dz.innerHTML=destaquesHtml(); const tot=agoraLista().length;
  a.innerHTML=`<h2>O que fazer agora</h2><p class="concl">${agoraConclusao()}</p>`+agoraHtml(agoraTodas?99:5)+(tot>5?`<button type="button" class="vermais noprint" id="agoraMais">${agoraTodas?'Mostrar só as 5 primeiras':'Ver todas ('+tot+')'}</button>`:'');
  const bm=$('agoraMais'); if(bm) bm.onclick=()=>{ agoraTodas=!agoraTodas; faixaRender(); };
}
/* (6) detalhes técnicos escondidos por padrão */
function detalhes(on){ document.body.classList.toggle('ver-det',on); const b=$('btnDet'); if(b) b.textContent=on?'Esconder detalhes técnicos':'Ver detalhes técnicos'; try{ localStorage.setItem('ovDet',on?'1':'0'); }catch(e){} setTimeout(()=>{ try{ mapa&&mapa.invalidateSize(); }catch(e){} },80); }
(function(){ const b=$('btnDet'); if(!b) return; let on=false; try{ on=localStorage.getItem('ovDet')==='1'; }catch(e){} detalhes(on); b.onclick=()=>detalhes(!document.body.classList.contains('ver-det')); })();
/* (7) relatório mensal: capa + situação + o que fazer + aldeias + zona rural */
function relatorio(modo){
  if(!temSerie()) return; const i=MESES.length-1;
  let r=$('relat'); if(!r){ r=document.createElement('div'); r.id='relat'; document.body.appendChild(r); }
  const todos=AGS.flatMap(a=>a.lista), m=metMes(todos,i);
  r.innerHTML=`<section class="pg rel-capa"><img src="assets/img/logo-2x.png" alt="" height="90"><h1>Relatório mensal das ovitrampas</h1><h2>${esc(cap1(nomeMes(MESES[i])))}</h2><p>Ponta Porã/MS · SEV - Setor de endemias e vetores</p><p class="nota">Gerado em ${new Date().toLocaleDateString('pt-BR')}</p></section>
  <section class="pg"><h2>Situação do mês</h2>${faixaHtml()}${destaquesHtml()}<div class="gnum" style="display:flex;gap:22px;flex-wrap:wrap;margin:12px 0"><div><b>${m.n}</b><span> ovitrampas com contagem</span></div><div><b>${m.pos}</b><span> com ovos</span></div><div><b>${fInt(m.ov)}</b><span> ovos</span></div><div><b>${m.ido===null?'—':f1(m.ido)}</b><span> média de ovos nas positivas</span></div><div><b>${m.idv===null?'—':f1(m.idv)}</b><span> média de ovos por armadilha</span></div></div>
    <h2>O que fazer agora</h2>${agoraHtml()}</section>
  <section class="pg"><h2>Evolução e comparação</h2>${graficosHtml()}<h2>Onde agir primeiro</h2>${rankingHtml()}</section>
  <section class="pg"><h2>Ovitrampas reincidentes</h2>${reincHtml()}<p class="nota">Com ovos (%) = armadilhas com ovos ÷ armadilhas com contagem (IPO). Média nas positivas = ovos ÷ armadilhas com ovos (IDO). Média geral = ovos ÷ armadilhas com contagem (IDV).</p></section>
  <section class="pg" id="rel-ald"><h2>Aldeias</h2>${locaisHtml(false)}</section>
  <section class="pg" id="rel-rur"><h2>Zona rural</h2>${locaisHtml(true)}</section>`;
  if(modo==='exec'){ const G=locaisDados(i).map(g=>`<div class="dest"><b>${fPct(g.m.ipo)}</b><span>${esc(g.nome)}</span><small>${g.m.pos} de ${g.m.n} armadilhas com ovos</small></div>`).join('');
    r.innerHTML=`<section class="pg"><h2>Relatório executivo · ${esc(cap1(nomeMes(MESES[i])))}</h2><p class="nota">Ponta Porã/MS · SEV - Setor de endemias e vetores</p>${faixaHtml()}${destaquesHtml()}<h2>O que fazer agora</h2><p class="concl">${agoraConclusao()}</p>${agoraHtml(5)}</section>
    <section class="pg"><h2>Como a situação evoluiu</h2>${graficosHtml()}<h2>Onde agir primeiro</h2><p class="concl">${rankingConclusao()}</p>${rankingHtml(5)}<h2>Aldeias e zona rural</h2><div class="destaques">${G}</div></section>`; }
  document.body.classList.add('prn-rel');
  const maps=[]; if(modo!=='exec'){ locaisMapas(false,'#rel-ald',maps); const m2=[]; locaisMapas(true,'#rel-rur',m2); maps.push(...m2); }
  const fim=()=>{ document.body.classList.remove('prn-rel'); window.onafterprint=null; window.onbeforeprint=null; maps.forEach(m=>{ try{ m.remove(); }catch(e){} }); };
  window.onafterprint=fim; window.onbeforeprint=()=>maps.forEach(m=>m._fit&&m._fit());
  setTimeout(()=>{ window.print(); },modo==='exec'?600:2500);
}
{ const b=$('btnRel'); if(b) b.onclick=()=>relatorio(); const e=$('btnRelEx'); if(e) e.onclick=()=>relatorio('exec'); }

/* texto simples sob as abas, explicando o que cada uma mostra */
const INTRO_ABA={resumo:'Situação do mês: o risco está baixo, médio ou alto? Comece pela faixa colorida e veja o que fazer agora.',onde:'Onde agir: bairros, ruas, equipes e ovitrampas que mais precisam de atenção.',mapa:'Mapa: onde estão as armadilhas e quantos ovos cada uma teve. Cor mais quente = mais ovos.',
  aldeias:'Aldeias: cada aldeia é analisada separadamente, com a situação de cada armadilha.',rural:'Zona rural: as armadilhas da área rural (Sanga 1 e Sanga 2), separadas das da cidade.',
  mensal:'Análise anual: como os ovos e as armadilhas com ovos mudaram mês a mês neste ano. Linhas subindo pedem atenção.',
  focos:'Focos e alertas: armadilhas que ficaram positivas, subiram muito ou voltaram a zero. Toque no número para ver o histórico.',
  hist:'Histórico: escolha uma ovitrampa para ver quantos ovos ela teve em cada mês.',zap:'Resumo para WhatsApp: texto e imagens prontos para enviar. Copie o texto ou baixe a imagem.'};
function introAba(a){ const e=$('introAba'); if(e) e.textContent=INTRO_ABA[a]||''; }
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>introAba(b.dataset.t))); introAba('resumo');
/* celular: filtros de equipe começam recolhidos, para a situação do mês aparecer logo na primeira tela */
if(window.innerWidth<=700){ try{ if(localStorage.getItem('ovEqEsc')===null) localStorage.setItem('ovEqEsc','1'); }catch(e){} }
