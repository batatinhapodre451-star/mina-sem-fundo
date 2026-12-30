/* deixa o jogo abrir sem internet. Página, código e estilo: tenta a rede primeiro, para nunca prender ninguém numa versão velha.
   Letras e imagens: usa a cópia guardada. */
const CASA='mina-25';
const BASE=['./','manifest.webmanifest','jogo/estilo.css?v=25',
  ...['pagamento','extras','sistemas','baus','regras','duelo','codigo','texturas','tela','icones','painel','abas','baus-tela','mundo','duelo-tela','arcade'].map(f=>`jogo/${f}.js?v=25`),
  'assets/fontes/inter-latin-wght-normal.woff2','assets/fontes/chakra-petch-latin-600-normal.woff2','assets/fontes/chakra-petch-latin-700-normal.woff2',
  'assets/icones/icone-192.png','assets/icones/icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CASA).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mina-')&&n!==CASA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const guarda=(q,r)=>{if(r.ok){const c=r.clone();caches.open(CASA).then(k=>k.put(q,c))}return r};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/assets/')){e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>guarda(q,r))));return}
  e.respondWith(fetch(q).then(r=>guarda(q,r)).catch(()=>caches.match(q).then(r=>r||(q.mode==='navigate'?caches.match('./'):Response.error()))));
});
