/* gestao/05e-analises.js — gráficos do Resumo, "Onde agir primeiro" (bairros/áreas e ruas) e ovitrampas reincidentes. Usados também no relatório do mês (05d). */
const iconeRisco=f=>({baixo:'▼',medio:'◆',alto:'▲'}[f.id]||'●');
const ultimoMes=()=>MESES.length-1;
/* 1) IPO mês a mês, com faixas de risco desenhadas ao fundo (e escritas, para não depender só da cor) */
function graficoIPO(){
  const todos=AGS.flatMap(a=>a.lista), v=MESES.map((_,i)=>metMes(todos,i).ipo), W=720, H=190, n=MESES.length, bw=W/n;
  const mx=Math.max(60,Math.ceil(Math.max(...v.filter(x=>x!==null))/10)*10+5), Y=p=>H-(p/mx)*H+10, X=i=>i*bw+bw/2;
  const faixa=(a,b,c,t)=>`<rect x="0" y="${Y(Math.min(b,mx))}" width="${W}" height="${Y(a)-Y(Math.min(b,mx))}" fill="${c}" opacity=".13"/><text x="${W-6}" y="${Y(Math.min(b,mx))+15}" text-anchor="end" font-size="12" font-weight="700" fill="#4a5f7a">${t}</text>`;
  const pts=v.map((p,i)=>p===null?null:[X(i),Y(p),p]).filter(Boolean);
  return `<svg viewBox="0 0 ${W} ${H+38}" width="100%" role="img" aria-label="IPO mês a mês">${faixa(0,20,'#1e9e3e','▼ baixo · até 20%')}${faixa(20,40,'#d98a00','◆ médio · 20% a 40%')}${faixa(40,mx,'#e60026','▲ alto · 40% ou mais')}
    <polyline fill="none" stroke="#00215c" stroke-width="3.5" stroke-linejoin="round" points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>
    ${pts.map(p=>{ const f=faixaIPO(p[2]); return `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${f.cor}" stroke="#00215c" stroke-width="2"/><text x="${p[0]}" y="${p[1]-11}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#00215c">${f1(p[2])}%</text>`; }).join('')}
    ${MESES.map((m,i)=>`<text x="${X(i)}" y="${H+30}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4a5f7a">${rotMes(m)}</text>`).join('')}</svg>`;
}
/* 2) IPO por equipe no último mês */
function barrasEquipe(){
  const i=ultimoMes(), ch=[...new Set(AGS.map(a=>a.equipe||0))].sort((a,b)=>(a||99)-(b||99));
  return ch.map(k=>{ const l=AGS.filter(a=>(a.equipe||0)===k).flatMap(a=>a.lista), m=metMes(l,i), f=faixaIPO(m.ipo||0);
    return `<div class="hbar"><span>${k?'Equipe '+k:'Zona rural'}</span><div class="hb"><i style="width:${Math.min(100,m.ipo||0)}%;background:${f.cor}"></i></div><b>${fPct(m.ipo)} <small>${iconeRisco(f)} ${f.rot.replace('Risco ','')}</small></b></div>`; }).join('');
}
function graficosHtml(){ return `<div class="duas"><div class="cx"><h3>Armadilhas com ovos (IPO) mês a mês</h3><p class="nota" style="margin:0 0 4px">A linha mostra se a situação está melhorando (descendo) ou piorando (subindo). As faixas coloridas ao fundo mostram o nível de risco.</p>${graficoIPO()}</div>
  <div class="cx"><h3>Situação de cada equipe em ${rotMes(MESES[ultimoMes()])}</h3><p class="nota" style="margin:0 0 8px">Quanto maior a barra, mais armadilhas com ovos naquela equipe.</p>${barrasEquipe()}</div></div>`; }
/* 3) onde agir primeiro: bairros/áreas e ruas */
function rankingHtml(){
  const i=ultimoMes(), p=i-1, A=new Map(), R=new Map();
  agFil().forEach(a=>{ const e=A.get(a.area)||{nome:a.area,l:[]}; e.l.push(...a.lista); A.set(a.area,e); });
  ptsFil().forEach(o=>{ const v=vMes(o,i); if(v===null||!o.end) return; const rua=o.end.split(',')[0].trim(), e=R.get(rua)||{rua,n:0,pos:0,ov:0}; e.n++; e.ov+=v; if(v>0) e.pos++; R.set(rua,e); });
  const ar=[...A.values()].map(e=>({...e,m:metMes(e.l,i),mp:p>=0?metMes(e.l,p):null})).filter(e=>e.m.n).sort((a,b)=>b.m.ov-a.m.ov).slice(0,10);
  const ru=[...R.values()].filter(e=>e.ov>0).sort((a,b)=>b.ov-a.ov).slice(0,10), mxA=Math.max(1,...ar.map(e=>e.m.ov)), mxR=Math.max(1,...ru.map(e=>e.ov));
  const dl=(a,b)=>{ if(b===null||b===undefined||a===null) return '—'; const d=a-b; return Math.abs(d)<.05?'■ igual':d>0?`<b style="color:#e60026">▲ +${f1(d)}</b>`:`<b style="color:#1e9e3e">▼ ${f1(d)}</b>`; };
  return `<div class="duas"><div class="cx"><h3>Bairros / áreas com mais ovos</h3><p class="nota" style="margin:0 0 6px">Onde mais ovos foram encontrados em ${rotMes(MESES[i])}. A coluna "Mudança" compara o IPO com o mês anterior (pontos percentuais).</p><div class="tw"><table><thead><tr><th>Bairro / área</th><th class="n">Ovitrampas</th><th class="n">IPO</th><th class="n">Ovos</th><th>Mudança</th></tr></thead><tbody>${ar.map(e=>`<tr><td><b>${esc(e.nome)}</b><div class="barr"><i style="width:${100*e.m.ov/mxA}%"></i></div></td><td class="n">${e.m.n}</td><td class="n">${fPct(e.m.ipo)}</td><td class="n"><b>${fInt(e.m.ov)}</b></td><td>${dl(e.m.ipo,e.mp?e.mp.ipo:null)}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="cx"><h3>Ruas com mais ovos</h3><p class="nota" style="margin:0 0 6px">Soma dos ovos das armadilhas de cada rua em ${rotMes(MESES[i])}.</p><div class="tw"><table><thead><tr><th>Rua</th><th class="n">Armadilhas</th><th class="n">Com ovos</th><th class="n">Ovos</th></tr></thead><tbody>${ru.map(e=>`<tr><td><b>${esc(e.rua)}</b><div class="barr"><i style="width:${100*e.ov/mxR}%"></i></div></td><td class="n">${e.n}</td><td class="n">${e.pos}</td><td class="n"><b>${fInt(e.ov)}</b></td></tr>`).join('')}</tbody></table></div></div></div>`;
}
/* 4) reincidentes: positivas em 3 meses seguidos ou mais (até o mês atual) */
function reincidentes(){
  const i=ultimoMes(); return ptsFil().map(o=>{ let s=0; for(let k=i;k>=0;k--){ const v=vMes(o,k); if(v>0) s++; else break; } return {o,s,v:vMes(o,i)}; }).filter(x=>x.s>=3).sort((a,b)=>b.s-a.s||b.v-a.v); }
function reincHtml(){
  const L=reincidentes(), i=ultimoMes(); if(!L.length) return '<p class="nota">Nenhuma ovitrampa ficou positiva por 3 meses seguidos ou mais.</p>';
  return `<p class="nota" style="margin:0 0 6px"><b>${L.length}</b> ovitrampas tiveram ovos por 3 meses seguidos ou mais. São os focos que não se resolvem sozinhos e merecem inspeção e ação de bloqueio.</p><div class="tw" style="max-height:420px"><table><thead><tr><th>Ovitrampa</th><th>Endereço</th><th>Agente</th><th class="n">Meses seguidos</th><th>Últimos 6 meses</th><th class="n">Ovos em ${rotMes(MESES[i])}</th></tr></thead><tbody>${L.slice(0,30).map(x=>{ const a=POR_ID[x.o.id]; return `<tr><td><button type="button" class="lk" data-id="${x.o.id}"><b>${x.o.id}</b></button></td><td>${esc(x.o.end||'—')}</td><td>${a?esc(nomeAg(a)):'—'}</td><td class="n"><span class="pill mt" style="background:#7b1fa2;color:#fff;width:96px">${x.s} meses</span></td><td>${spark(MESES.slice(-6).map((_,k)=>vMes(x.o,MESES.length-6+k)),110,26)}</td><td class="n"><b>${x.v}</b></td></tr>`; }).join('')}</tbody></table></div>`;
}
function analisesRender(){
  const g=$('graficos'), r=$('ranking'), c=$('reinc'); if(!g) return;
  if(!temSerie()){ g.innerHTML=r.innerHTML=c.innerHTML=''; return; }
  g.innerHTML='<h2>Evolução e comparação</h2>'+graficosHtml();
  r.innerHTML='<h2>Onde agir primeiro</h2>'+rankingHtml();
  c.innerHTML='<h2>Ovitrampas reincidentes</h2>'+reincHtml();
}
