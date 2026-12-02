/* sw.js — service worker do sistema de ovitrampas.
   · Arquivos do sistema: guardados na instalação (o sistema abre sem internet).
   · Bibliotecas pesadas (PDF, ZIP, QR, mapa vetorial): guardadas em segundo plano, sem atrasar a instalação.
   · data/manifest.json: sempre tenta a rede e cai no que está guardado.
   · data/*.json?v=…: versionados; uma vez guardados, não são baixados de novo.
   · Páginas: rede primeiro (para receber atualizações), guardado como reserva. */
const VERSAO='311c4a31';
const C_SISTEMA='ovi-sistema-'+VERSAO, C_DADOS='ovi-dados';
const CRITICOS=[
"./",
"index.html",
"gestao.html","publico.html",
"assets/css/app.css?v=311c4a31",
"assets/css/base.css?v=311c4a31",
"assets/css/gestao.css?v=311c4a31",
"assets/css/tema-escuro.css?v=0",
"assets/css/tokens.css?v=311c4a31",
"assets/fonts/archivo-400.woff2",
"assets/fonts/archivo-600.woff2",
"assets/fonts/archivo-800.woff2",
"assets/fonts/unbounded-700.woff2",
"assets/fonts/unbounded-900.woff2",
"assets/fonts/bricolage-400.woff2",
"assets/fonts/bricolage-600.woff2",
"assets/fonts/bricolage-800.woff2",
"assets/img/favicon.png",
"assets/img/icone-192.png",
"assets/img/logo-2x.png",
"assets/img/logo.png",
"assets/vendor/leaflet.js?v=311c4a31",
"assets/vendor/leaflet-heat.js?v=311c4a31",
"assets/vendor/leaflet.css?v=311c4a31",
"assets/vendor/images/layers.png",
"assets/vendor/images/layers-2x.png",
"assets/vendor/images/marker-icon.png",
"assets/js/app/01-dados.js?v=311c4a31",
"assets/js/app/02-mapa.js?v=311c4a31",
"assets/js/app/03-agrupar-validar.js?v=311c4a31",
"assets/js/app/04-grid.js?v=311c4a31",
"assets/js/app/05-relatorio.js?v=311c4a31",
"assets/js/app/06-print.js?v=311c4a31",
"assets/js/app/07-agentes-lote.js?v=311c4a31",
"assets/js/app/08b-ruas.js?v=311c4a31",
"assets/js/app/08-importar.js?v=311c4a31",
"assets/js/app/09-indicadores.js?v=311c4a31",
"assets/js/app/10-rota.js?v=311c4a31",
"assets/js/app/11-grid-analise.js?v=311c4a31",
"assets/js/app/12-offline.js?v=311c4a31",
"assets/js/app/13-publicar.js?v=311c4a31",
"assets/js/app/14-inicio.js?v=311c4a31",
"assets/js/boot.js?v=311c4a31",
"assets/js/gestao/01-base.js?v=311c4a31",
"assets/js/gestao/02-anual-focos.js?v=311c4a31",
"assets/js/gestao/03-alertas-hist.js?v=311c4a31",
"assets/js/gestao/04-imprimir.js?v=311c4a31",
"assets/js/gestao/05-whatsapp.js?v=311c4a31",
"assets/js/gestao/05b-zap-imagem.js?v=0",
"assets/js/gestao/05c-aldeias.js?v=0",
"assets/js/gestao/05d-faixa-agora.js?v=0",
"assets/js/gestao/05e-analises.js?v=0",
"assets/js/gestao/05f-tabelas.js?v=0",
"assets/js/gestao/06-extras.js?v=311c4a31",
"assets/js/ui.js?v=311c4a31"
];
const PESADOS=[
"assets/vendor/html2canvas.min.js?v=311c4a31",
"assets/vendor/jspdf.umd.min.js?v=311c4a31",
"assets/vendor/jszip.min.js?v=311c4a31",
"assets/vendor/maplibre-gl.css?v=311c4a31",
"assets/vendor/maplibre-gl.js?v=311c4a31",
"assets/vendor/qrcode.js?v=311c4a31"
];

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(C_SISTEMA);
    await c.addAll(CRITICOS);
    PESADOS.forEach(u=>c.add(u).catch(()=>{}));          /* em segundo plano */
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys()) if(k.startsWith('ovi-sistema-')&&k!==C_SISTEMA) await caches.delete(k);
    await self.clients.claim();
  })());
});

const mesmaOrigem=u=>new URL(u).origin===self.location.origin;
async function redePrimeiro(req,cacheNome,ms){
  const c=await caches.open(cacheNome);
  try{
    const r=await Promise.race([fetch(req),new Promise((_,rej)=>setTimeout(()=>rej(new Error('lento')),ms||5000))]);
    if(r&&r.ok) c.put(req,r.clone());
    return r;
  }catch(err){
    const g=await c.match(req,{ignoreSearch:false})||await c.match(req,{ignoreSearch:true});
    if(g) return g;
    throw err;
  }
}
async function cachePrimeiro(req,cacheNome){
  const c=await caches.open(cacheNome), g=await c.match(req);
  if(g) return g;
  const r=await fetch(req); if(r&&r.ok) c.put(req,r.clone()); return r;
}
async function dadoVersionado(req){
  const c=await caches.open(C_DADOS), g=await c.match(req);
  if(g) return g;
  const r=await fetch(req);
  if(r&&r.ok){
    const u=new URL(req.url);                              /* descarta versões antigas do mesmo arquivo */
    for(const k of await c.keys()){ const x=new URL(k.url); if(x.pathname===u.pathname&&x.search!==u.search) c.delete(k); }
    c.put(req,r.clone());
  }
  return r;
}
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET'||!mesmaOrigem(req.url)) return;
  const u=new URL(req.url), p=u.pathname;
  if(req.mode==='navigate'){
    e.respondWith(redePrimeiro(req,C_SISTEMA,4000).catch(async()=>(await caches.match(u.pathname.endsWith('gestao.html')?'gestao.html':'index.html',{ignoreSearch:true}))||Response.error()));
    return;
  }
  if(/\/data\/manifest\.json$/.test(p)){ e.respondWith(redePrimeiro(req,C_DADOS,4000)); return; }
  if(/\/data\/[^/]+\.json$/.test(p)){ e.respondWith(dadoVersionado(req)); return; }
  if(/\/assets\//.test(p)){ e.respondWith(cachePrimeiro(req,C_SISTEMA).catch(()=>caches.match(req,{ignoreSearch:true}))); return; }
});
