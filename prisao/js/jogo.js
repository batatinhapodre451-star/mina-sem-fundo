/* Liga tudo: salvamento, relógio e teclado. */
import*as Q from'./regras.js';import{S}from'./regras.js';
import{tickGente,posiciona}from'./gente.js';import*as Mu from'./mundo.js';import*as Te from'./tela.js';
const CH='xilindro-1',CP=CH+'-copias',le=k=>{try{return localStorage.getItem(k)}catch(e){return null}},grava=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let copias=[];try{copias=(JSON.parse(le(CP))||[]).filter(c=>c&&c.s)}catch(e){}
function guarda(){const s=Q.codifica();grava(CH,s);const c=Q.gira(copias,Date.now(),s);if(c!==copias){copias=c;grava(CP,JSON.stringify(c))}}
Te.poeCopias(()=>copias.filter(Boolean));
const t0=le(CH),n0=t0&&Q.decodifica(t0);if(n0)Q.poeEstado(n0);else if(t0)grava(CH+'-ruim',t0);
let parou=S.quando;
function voltou(){if(!parou)return;const s=(Date.now()-parou)/1000,h=Q.horasFora()*3600;parou=0;const v=Q.fora(s);if(v>0)Te.janela('A prisão não parou',`Você ficou ${Te.tempo(s)} fora${s>h?`, e ela rende por até ${Te.tempo(h)}`:''}. A equipe juntou:`,Q.din(v))}
Q.ouvintes.push(n=>{if(['ala','bloco','cela','missao','saiu','programa','equipou','marco'].includes(n))guarda()});
Mu.refaz();posiciona();Te.aplica();
Te.aoTrocar(n=>{const c={t:Date.now(),s:Q.codifica()};copias=copias[0]?[c,...copias.slice(1)]:[c];grava(CP,JSON.stringify(copias));Q.poeEstado(n);Mu.refaz();posiciona();Te.aplica();guarda();Te.avisa('Pronto!')});
Mu.aoEscolher((t,o)=>{if(t==='crise')Q.bate();else if(t==='falha')Q.religa();else if(t==='preso')Te.abre(o.id);else if(t==='lugar')Te.abre(o);else Te.fecha()});
/* save que chega por link */
const doLink=()=>{if(!location.hash.startsWith('#save='))return;const c=decodeURIComponent(location.hash.slice(6));history.replaceState(null,'',location.pathname+location.search);Te.oferece(c)};addEventListener('hashchange',doLink);
/* passo fixo; a prisão só anda com a tela à vista, o resto vira renda de volta */
let ant=performance.now(),dv=0,ds=0;
function quadro(t){
  requestAnimationFrame(quadro);if((S.opts.fpsLimit===30||S.opts.batterySaver)&&t-ant<31)return;
  const dt=Math.min(.25,Math.max(0,(t-ant)/1000));ant=t;for(let r=dt;r>0;r-=.05){const p=Math.min(.05,r);Q.tick(p);tickGente(p)}
  Mu.desenha(dt);Te.baloes();Te.vendas(dt);if((dv+=dt)>.2){dv=0;Te.topo();Te.pinta()}if((ds+=dt)>5){ds=0;guarda()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){guarda();parou=Date.now()}else{voltou();ant=performance.now()}});addEventListener('pagehide',guarda);addEventListener('beforeunload',guarda);
const ABAS=['lista','presos','guarda','programas'];
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(TEXTAREA|INPUT)$/.test(e.target.tagName)||!document.querySelector('#modal').hidden)return;const k=e.key,l=k.toLowerCase(),p=Mu.vista.d*.07;
  if(k==='Escape')Te.fecha();if(k==='ArrowUp')Mu.anda(-p*.5,-p*.75);if(k==='ArrowDown')Mu.anda(p*.5,p*.75);if(k==='ArrowLeft')Mu.anda(-p*.75,p*.5);if(k==='ArrowRight')Mu.anda(p*.75,-p*.5);if(k==='+'||k==='=')Mu.aproxima(.85);if(k==='-')Mu.aproxima(1.18);
  if(l==='u')Te.upar();if(l==='e'&&!document.querySelector('#ev').hidden)Te.ajuda();const a=ABAS[+k-1];if(a&&(a!=='programas'||S.estT))Te.aberto()===a?Te.fecha():Te.abre(a)});
document.fonts&&document.fonts.load("20px 'Lilita One'").then(()=>Mu.limpaPlacas());
window.claude?.hot?.snapshot?.(()=>{guarda();return{}});
if(new URLSearchParams(location.search).has('teste'))Object.assign(window,{Q,Mu,Te,jogoG:(await import('./gente.js')).G});
Te.topo();document.querySelector('#carga').remove();requestAnimationFrame(quadro);
if(!n0)Te.janela('Bem-vindo ao Xilindró','O ônibus traz os presos e cada etapa paga por quem é atendido. Toque num lugar para melhorar: paga mais e demora menos.','','Abrir o portão');else voltou();
doLink();
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
