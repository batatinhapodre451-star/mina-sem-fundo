/* Liga tudo: salvamento, relógio e teclado. */
import*as Q from'./regras.js';import{S,R}from'./regras.js';
import{tickGente,posiciona,esvazia,visita}from'./gente.js';
import*as Mu from'./mundo.js';import*as Te from'./tela.js';import{volumes}from'./som.js';
const CH='brinquedopolis-1';
const guarda=()=>{try{localStorage.setItem(CH,Q.codifica())}catch(e){}};
let novo=true;try{const t=localStorage.getItem(CH),n=t&&Q.decodifica(t);if(n){Q.poeEstado(n);novo=false}else if(t)localStorage.setItem(CH+'-ruim',t)}catch(e){}
function voltou(){if(!S.quando)return;const s=(Date.now()-S.quando)/1000;S.quando=Date.now();const v=Q.fora(s);if(v>0)Te.janela('A fábrica não parou','Enquanto você estava fora, a equipe vendeu:',Q.din(v))}
Q.ouvintes.push((n,d)=>{if(n==='ev'&&d.k==='visita')visita();if(['sala','linha','missao','raro'].includes(n))guarda()});
Mu.refaz();posiciona();
Te.aoTrocar(n=>{Q.poeEstado(n);esvazia();Mu.refaz();posiciona();guarda();volumes();Te.avisa('Pronto!')});
Mu.aoEscolher((t,o)=>{
  if(t==='raro')Q.pegaRaro(o);else if(t==='ideia')Q.pegaIdeia();else if(t==='caixinha')Q.pegaCaixinha();
  else if(t==='lugar'){if(R.quebra&&o===R.quebra.l+'.'+R.quebra.k)Q.bateQuebra();else if(o==='energia'&&R.apagao>0)Q.religa();else if(/^L\d/.test(o)&&+o[1]&&!S.lin[o[1]-1].on)Te.avisa('Abra primeiro a linha anterior');else Te.abre(o)}
  else Te.fecha();
});
Mu.medir();Mu.foca(-5,-5,innerWidth<innerHeight?54:46);Object.assign(Mu.vista,{x:Mu.vista.ax,z:Mu.vista.az,d:Mu.vista.ad+26});
if(!novo)voltou();else Te.janela('Bem-vindo à Brinquedópolis!','A equipe trabalha sozinha. Toque nas máquinas para melhorar e veja a fábrica crescer. Arraste para andar e use dois dedos para aproximar.','','Começar');
/* passo fixo: aba lenta não perde produção */
let ant=performance.now(),dv=0,ds=0;
function quadro(t){
  const dt=Math.min(.25,Math.max(0,(t-ant)/1000));ant=t;for(let r=dt;r>0;r-=.05){const p=Math.min(.05,r);Q.tick(p);tickGente(p)}
  Mu.desenha(dt);Te.baloes();if((dv+=dt)>.2){dv=0;Te.topo();Te.pinta()}if((ds+=dt)>5){ds=0;guarda()}requestAnimationFrame(quadro);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)guarda();else{voltou();ant=performance.now()}});addEventListener('pagehide',guarda);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(TEXTAREA|INPUT)$/.test(e.target.tagName))return;const k=e.key,p=Mu.vista.d*.07;
  if(k==='Escape')Te.fecha();if(k==='ArrowUp')Mu.anda(-p*.6,-p*.7);if(k==='ArrowDown')Mu.anda(p*.6,p*.7);if(k==='ArrowLeft')Mu.anda(-p*.7,p*.6);if(k==='ArrowRight')Mu.anda(p*.7,-p*.6);if(k==='+'||k==='=')Mu.aproxima(.85);if(k==='-')Mu.aproxima(1.18);if(k.toLowerCase()==='h')Q.turbo()});
document.fonts&&document.fonts.load("20px 'Lilita One'").then(()=>{Mu.limpaPlacas&&Mu.limpaPlacas()});
window.claude?.hot?.snapshot?.(()=>{guarda();return{}});
if(new URLSearchParams(location.search).has('teste'))Object.assign(window,{Q,Mu,Te,jogoG:(await import('./gente.js')).G});
Te.topo();document.querySelector('#carga').remove();requestAnimationFrame(quadro);
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
