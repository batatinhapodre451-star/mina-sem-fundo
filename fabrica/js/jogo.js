/* Liga tudo: salvamento, relógio e teclado. */
import*as Q from'./regras.js';import{S,R}from'./regras.js';
import{tickGente,posiciona,esvazia,visita}from'./gente.js';
import*as Mu from'./mundo.js';import*as Te from'./tela.js';
const CH='brinquedopolis-2',V1='brinquedopolis-1',CP=CH+'-copias',le=k=>{try{return localStorage.getItem(k)}catch(e){return null}},grava=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let copias=[];try{copias=(JSON.parse(le(CP))||[]).filter(c=>c&&c.s)}catch(e){}
function guarda(){const s=Q.codifica();grava(CH,s);const c=Q.gira(copias,Date.now(),s);if(c!==copias){copias=c;grava(CP,JSON.stringify(c))}}
Te.poeCopias(()=>copias.filter(Boolean));
let novo=true,veio1=false;for(const k of[CH,V1]){const t=le(k),n=t&&Q.decodifica(t);if(n){Q.poeEstado(n);novo=false;veio1=k===V1;break}if(t)grava(k+'-ruim',t)}
function voltou(){if(!S.quando)return;const s=(Date.now()-S.quando)/1000;S.quando=Date.now();const v=Q.fora(s),h=Q.horasFora()*3600;if(v>0)Te.janela('A fábrica não parou',`Você ficou ${Te.tempo(s)} fora${s>h?`, e ela rende por até ${Te.tempo(h)}`:''}. A equipe vendeu:`,Q.din(v))}
Q.ouvintes.push((n,d)=>{if(n==='ev'&&d.k==='visita')visita();if(['sala','linha','andar','missao','raro','bau','pesquisa','premio','mudou'].includes(n))guarda()});
Mu.refaz();posiciona();Te.aplica();
Te.aoTrocar((n,mesmo)=>{if(!mesmo){if(copias[0])copias[0]={t:Date.now(),s:Q.codifica()};else copias=[{t:Date.now(),s:Q.codifica()}];grava(CP,JSON.stringify(copias));Q.poeEstado(n)}esvazia();Mu.refaz();posiciona();Te.aplica();guarda();if(!mesmo)Te.avisa('Pronto!')},guarda);
Mu.aoEscolher((t,o)=>{
  if(t==='raro')Q.pegaRaro(o);else if(t==='ideia')Q.pegaIdeia();else if(t==='caixinha')Q.pegaCaixinha();else if(t==='drone')Q.pegaDrone();else if(t==='segura')Q.opera(o);
  else if(t==='lugar'){if(R.quebra&&o===R.quebra.l+'.'+R.quebra.k)Q.bateQuebra();else if(o==='energia'&&R.apagao>0)Q.religa();else Te.abre(o)}
  else Te.fecha();
});
const pe=innerWidth<innerHeight;Mu.medir();Mu.foca(pe?2:-4,pe?-8:-4,pe?58:50);Object.assign(Mu.vista,{x:Mu.vista.ax,z:Mu.vista.az,d:Mu.vista.ad+26});
if(novo)Te.janela('Bem-vindo à Brinquedópolis!','A linha faz os brinquedos, a esteira amarela leva e o caminhão vende. No começo, toque em Operar para dar uma força. Depois contrate gerentes e deixe com eles.','','Começar');
else if(veio1){S.quando=0;Te.janela('A fábrica cresceu','Seu progresso veio junto. Agora existem transporte, gerentes, pesquisa, andares e outras cidades. Comece pelas missões.','','Ver')}else voltou();
/* save que chega por link */
const doLink=()=>{if(!location.hash.startsWith('#save='))return;const c=decodeURIComponent(location.hash.slice(6));history.replaceState(null,'',location.pathname+location.search);Te.oferece(c)};addEventListener('hashchange',doLink);doLink();
/* passo fixo: aba lenta não perde produção */
let ant=performance.now(),dv=0,ds=0,dop=0;
function quadro(t){
  requestAnimationFrame(quadro);if((S.opts.fpsLimit===30||S.opts.batterySaver)&&t-ant<31)return;
  const dt=Math.min(.25,Math.max(0,(t-ant)/1000));ant=t;for(let r=dt;r>0;r-=.05){const p=Math.min(.05,r);Q.tick(p);tickGente(p)}
  const op=Mu.operando()||Te.operando();if(op&&(dop+=dt)>.4){dop=0;Q.opera(op)}
  Mu.desenha(dt);Te.baloes();Te.vendas();if((dv+=dt)>.2){dv=0;Te.topo();Te.pinta()}if((ds+=dt)>5){ds=0;guarda()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)guarda();else{voltou();ant=performance.now()}});addEventListener('pagehide',guarda);addEventListener('beforeunload',guarda);
const ABAS=['fabrica','pesquisa','gerentes','prestigio','loja'];
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(TEXTAREA|INPUT)$/.test(e.target.tagName))return;const k=e.key,l=k.toLowerCase(),p=Mu.vista.d*.07;
  if(!document.querySelector('#modal').hidden)return;
  if(k==='Escape')Te.fecha();if(k==='ArrowUp')Mu.anda(-p*.6,-p*.7);if(k==='ArrowDown')Mu.anda(p*.6,p*.7);if(k==='ArrowLeft')Mu.anda(-p*.7,p*.6);if(k==='ArrowRight')Mu.anda(p*.7,-p*.6);if(k==='+'||k==='=')Mu.aproxima(.85);if(k==='-')Mu.aproxima(1.18);
  if(l==='h')Q.turbo();if(l==='u')Te.uparT();if(l==='g')Q.habProntas().forEach(Q.habilita);if(l==='c')Q.pegaTudo();if(k==='PageUp')Mu.verAndar(R.ver+1);if(k==='PageDown')Mu.verAndar(R.ver-1);const a=ABAS[+k-1];if(a)Te.aberto()===a?Te.fecha():Te.abre(a)});
document.fonts&&document.fonts.load("20px 'Lilita One'").then(()=>Mu.limpaPlacas());
window.claude?.hot?.snapshot?.(()=>{guarda();return{}});
if(new URLSearchParams(location.search).has('teste'))Object.assign(window,{Q,Mu,Te,jogoG:(await import('./gente.js')).G});
Te.topo();document.querySelector('#carga').remove();requestAnimationFrame(quadro);
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
