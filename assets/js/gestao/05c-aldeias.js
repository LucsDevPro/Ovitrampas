/* gestao/05c-aldeias.js — Análise detalhada das ALDEIAS (cada uma separada) e da ZONA RURAL (Sanga 1 e Sanga 2).
   Funções usadas também pelo texto do WhatsApp (05-whatsapp.js): locaisDados(i). Regra das aldeias: 562–576 / "Al" = Lima Campo · 577–581 / "AK" = Kokue-i. */
const ALDEIAS={lima:'Aldeia Lima Campo',kokue:'Aldeia Kokue-i',ai:'Outras aldeias'};
function aldeiaDe(id){ const t=String(id).trim(), n=parseInt(t,10);
  if(/(^|[\s._-])A\.?\s?K\.?($|[\s._-])/i.test(t)||(n>=577&&n<=581)) return 'kokue';
  if(/(^|[\s._-])A\.?\s?L\.?($|[\s._-])/i.test(t)||(n>=562&&n<=576)) return 'lima';
  return 'ai'; }
const chaveExtra=e=>{ const c=categoriaPonto(e.id); return c==='malha'?'outro':c==='ai'?aldeiaDe(e.id):c; };
const respRural=()=>{ const n=[...new Set(AGS.filter(a=>!a.equipe&&a.nome).map(a=>a.nome))]; return n.length?n.join(' e '):'sem agente definido'; };
/* grupos: cada um com a lista de pontos e como ler a série (extras têm a própria; ovitrampas fixas usam SERIE) */
function locaisGrupos(){
  const g=[];
  ['lima','kokue','ai'].forEach(k=>{ const L=EXTRAS.filter(e=>chaveExtra(e)===k); if(L.length) g.push({k,tipo:'aldeia',nome:ALDEIAS[k],pts:L.map(e=>({id:e.id,end:'Aldeia '+(k==='lima'?'Lima Campo':k==='kokue'?'Kokue-i':''),s:e.serie,lat:parseFloat(e.lat),lon:parseFloat(e.lon)}))}); });
  const ags=AGS.filter(a=>!a.equipe);
  if(ags.length) g.push({k:'rural',tipo:'rural',nome:'Zona rural',resp:respRural(),subs:ags.map(a=>({nome:a.area||('Zona '+a.zona),resp:a.nome,ids:a.lista.map(o=>o.id)})),
    pts:ags.flatMap(a=>a.lista.map(o=>({id:o.id,end:o.end||'',s:SERIE[o.id]||[],fixa:true,area:a.area,lat:o.lat,lon:o.lon})))});
  return g;
}
function metPts(L,i){ let n=0,pos=0,ov=0; L.forEach(p=>{ const v=p.s[i]; if(v===null||v===undefined) return; n++; ov+=v; if(v>0) pos++; });
  return {n,pos,ov,ipo:n?100*pos/n:null,ido:pos?ov/pos:null,idv:n?ov/n:null}; }
function locaisDados(i){
  const p=i-1;
  return locaisGrupos().map(g=>{ const m=metPts(g.pts,i), mp=p>=0?metPts(g.pts,p):null;
    const itens=g.pts.map(x=>({id:x.id,end:x.end,v:x.s[i]===undefined?null:x.s[i],a:p>=0&&x.s[p]!==undefined?x.s[p]:null,fixa:x.fixa,area:x.area,lat:x.lat,lon:x.lon})).filter(x=>x.v!==null).sort((a,b)=>b.v-a.v);
    const subs=(g.subs||[]).map(s=>{ const L=g.pts.filter(x=>s.ids.indexOf(x.id)>=0); return {nome:s.nome,resp:s.resp,m:metPts(L,i),mp:p>=0?metPts(L,p):null}; });
    return {...g,m,mp,itens,subs,serie:MESES.map((_,k)=>metPts(g.pts,k))}; }).filter(g=>g.m.n>0);
}
function locaisRender(){
  const el=$('tab-'+aba); if(!el||(aba!=='aldeias'&&aba!=='rural')) return; if(!temSerie()){ el.innerHTML=''; return; }
  const i=MESES.length-1, intro=aba==='rural'?'Ovitrampas da zona rural (Sanga 1 e Sanga 2). Ficam fora da conta da malha da cidade (242 ovitrampas).':'Cada aldeia é contada separadamente e não entra na conta da malha da cidade (242 ovitrampas).';
  el.innerHTML=`<h2>${aba==='rural'?'Zona rural':'Aldeias'} · ${rotMes(MESES[i])}</h2><p class="intro">${intro} <b>Com ovos (%)</b> é a porcentagem de armadilhas que tiveram ovos (IPO).</p>`+locaisHtml(aba==='rural');
  locaisMapas(aba==='rural');
}
function locaisHtml(rural){
  const i=MESES.length-1, G=locaisDados(i).filter(g=>rural===(g.tipo==='rural')), p=i-1, ant=p>=0?rotMes(MESES[p]):'';
  const dl=(a,b)=>{ if(a===null||a===undefined||b===null||b===undefined) return '<span class="nota">—</span>'; const d=a-b; return d===0?'■ igual':d>0?`<b style="color:#e60026">▲ +${d}</b>`:`<b style="color:#1e9e3e">▼ −${-d}</b>`; };
  return G.map(g=>{ const m=g.m, fx=faixaIPO(m.ipo||0);
    const meses=`<div class="tw" style="max-height:260px"><table><thead><tr><th>Mês</th><th class="n tec">Ovitrampas</th><th class="n">Positivas</th><th class="n">Com ovos (%)</th><th class="n">Ovos</th><th class="n tec">Média nas positivas</th><th class="n tec">Média geral</th></tr></thead><tbody>${g.serie.map((s,k)=>s.n?`<tr><td>${rotMes(MESES[k])}</td><td class="n tec">${s.n}</td><td class="n">${s.pos}</td><td class="n">${fPct(s.ipo)}</td><td class="n">${s.ov}</td><td class="n tec">${s.ido===null?'—':f1(s.ido)}</td><td class="n tec">${s.idv===null?'—':f1(s.idv)}</td></tr>`:'').join('')}</tbody></table></div>`;
    const subs=g.subs.length?`<h4>Por sanga / área</h4><div class="tw"><table><thead><tr><th>Área</th><th>Agente</th><th class="n">Ovitrampas</th><th class="n">Positivas</th><th class="n">Com ovos (%)</th><th class="n">Ovos</th></tr></thead><tbody>${g.subs.map(s=>`<tr><td>${esc(s.nome)}</td><td>${esc(s.resp||'—')}</td><td class="n">${s.m.n}</td><td class="n">${s.m.pos}</td><td class="n">${fPct(s.m.ipo)}</td><td class="n">${s.m.ov}</td></tr>`).join('')}</tbody></table></div>`:'';
    const itens=`<h4>Cada ovitrampa em ${rotMes(MESES[i])}</h4><div class="tw" style="max-height:340px"><table><thead><tr><th>Ovitrampa</th><th>Local</th><th class="n">${ant||'Antes'}</th><th class="n">${rotMes(MESES[i])}</th><th>Mudança</th></tr></thead><tbody>${g.itens.map(x=>`<tr><td>${x.fixa?`<button type="button" class="lk" data-id="${x.id}"><b>${x.id}</b></button>`:'<b>'+esc(x.id)+'</b>'}</td><td>${esc(x.end||'—')}</td><td class="n">${x.a===null?'—':x.a}</td><td class="n"><b>${x.v}</b></td><td>${dl(x.v,x.a)}</td></tr>`).join('')}</tbody></table></div>`;
    return `<div class="cx loc" style="border-top:6px solid ${fx.cor}"><h3>${esc(g.nome)}${g.resp?` <small class="nota">Instalação: ${esc(g.resp)}</small>`:''}</h3>
      <p class="risco"><span class="pill" style="background:${fx.cor};color:#fff">${iconeRisco(fx)} ${fx.rot}</span> Na prática: ${esc(fraseNaPratica(m.ipo||0))}.</p>
      <div class="gnum" style="display:flex;gap:18px;flex-wrap:wrap;margin:6px 0 10px"><div><b>${m.n}</b><span> ovitrampas</span></div><div><b>${m.pos}</b><span> positivas</span></div><div><b>${fPct(m.ipo)}</b><span> com ovos</span></div><div><b>${m.ov}</b><span> ovos</span></div><div class="tec"><b>${m.ido===null?'—':f1(m.ido)}</b><span> média nas positivas</span></div><div class="tec"><b>${m.idv===null?'—':f1(m.idv)}</b><span> média geral</span></div></div>
      <h4>Mapa de calor · ${esc(g.nome)}</h4><p class="nota" style="margin:0 0 6px">Estilo mapa de temperatura: azul e verde = poucos ovos, amarelo e laranja = médio, vermelho = muitos ovos. As linhas brancas ligam pontos com a mesma quantidade. Toque numa armadilha para ver o número de ovos.</p><div class="mapaLoc" data-g="${g.k}"></div><div class="legLoc">${FAIXAS.map(([t,c],j)=>`<span>${svgFaixa(j,c,16)}${t}</span>`).join('')}</div>
      ${subs}${itens}<h4>Evolução mês a mês</h4>${meses}</div>`; }).join('')||'<p class="nota">Ainda sem contagem neste mês.</p>';
}

/* mapa de calor de cada aldeia e da zona rural (um mapa por grupo) */
const MAPAS_LOC=[];
function locaisMapas(rural,raiz,lista){
  lista=lista||MAPAS_LOC; raiz=raiz||('#tab-'+(rural?'rural':'aldeias'));
  lista.splice(0).forEach(m=>{ try{ m.remove(); }catch(e){} });
  const G=locaisDados(MESES.length-1).filter(g=>rural===(g.tipo==='rural'));
  document.querySelectorAll(raiz+' .mapaLoc').forEach(div=>{
    const g=G.find(x=>x.k===div.dataset.g); if(!g) return;
    const m=L.map(div,{scrollWheelZoom:false}), ruas=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Mapa © Esri, HERE, Garmin, OpenStreetMap'}),
      sat=L.layerGroup([L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Imagens © Esri, Maxar'})]);
    ruas.addTo(m); L.control.layers({'Ruas':ruas,'Satélite':sat},null,{collapsed:true}).addTo(m); m.on('click',()=>m.scrollWheelZoom.enable());
    const P=g.itens.filter(x=>isFinite(x.lat)&&isFinite(x.lon)), ll=P.map(x=>[x.lat,x.lon]);
    if(P.length) m.addLayer(calorCamada(P.map(x=>[x.lat,x.lon,x.v||0])));
    m.createPane&&0;
    P.slice().sort((a,b)=>a.v-b.v).forEach(x=>marcaFaixa(x.lat,x.lon,x.v).bindPopup(`<b>Ovitrampa ${esc(x.id)}</b><br>${esc(x.end||'')}<br>Ovos: <b>${x.v}</b>`).addTo(m));
    if(ll.length) m.fitBounds(ll,{padding:[30,30],maxZoom:17}); else m.setView([-22.536,-55.726],12);
    m._fit=()=>{ m.invalidateSize(); if(ll.length) m.fitBounds(ll,{padding:[30,30],maxZoom:17}); }; lista.push(m); setTimeout(()=>m.invalidateSize(),80); });
}
