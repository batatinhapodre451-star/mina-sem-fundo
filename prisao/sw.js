/* abre sem internet: tenta a rede primeiro e guarda uma cópia */
const CASA='xilindro-v3.2.0',BASE=['./','estilo.css?v=320','manifest.webmanifest','js/jogo.js?v=320',...['dados','regras','disciplina','prestigio','gente','direcao','contratos','giro','desafios','diagnostico','arte','mundo','tela','som','icones','codigo'].map(f=>`js/${f}.js`),'lib/three.min.js','fontes/lilita-one-latin-400-normal.woff2','fontes/nunito-latin-wght-normal.woff2','icones/icone-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CASA).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('xilindro-v')&&n!==CASA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith((q.mode==='navigate'?fetch(q):fetch(q,{cache:'no-cache'})).then(r=>{if(r.ok){const c=r.clone();caches.open(CASA).then(k=>k.put(q,c))}return r}).catch(()=>caches.open(CASA).then(k=>k.match(q).then(r=>r||(q.mode==='navigate'?k.match('./'):Response.error())))))});
