/* Liga tudo: salvamento, relógio e teclado. */
import*as Q from'./regras.js';import{S}from'./regras.js';
import{tickGente,posiciona}from'./gente.js';import*as Mu from'./mundo.js';import*as Te from'./tela.js';import*as Di from'./direcao.js';import*as Jo from'./jornal.js';import'./contratos.js';import{gira}from'./giro.js';import{tique,aberto}from'./desafios.js';import{VERSAO,conta}from'./diagnostico.js';
const CH='xilindro-1',CP=CH+'-copias',le=k=>{try{return localStorage.getItem(k)}catch(e){return null}},grava=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){/* sem espaço: abre mão das cópias antigas, nunca do jogo de agora */if(k===CH||k===CI)try{localStorage.removeItem(CP);localStorage.setItem(k,v)}catch(x){}}};
let copias=[];try{copias=(JSON.parse(le(CP))||[]).filter(c=>c&&c.s)}catch(e){}
const CI=CH+'-ilha';
function guarda(){const s=Q.codifica();if(S.pr){grava(CI,s);return}grava(CH,s);const c=Q.gira(copias,Date.now(),s);if(c!==copias){copias=c;grava(CP,JSON.stringify(c))}}
Te.poeCopias(()=>copias.filter(Boolean));
const t0=le(CH),n0=t0&&Q.decodifica(t0);if(n0)Q.poeEstado(n0);else if(t0)grava(CH+'-ruim',t0);
/* ilha do fim de semana: outra prisão, outro save. a vila fica guardada e rende enquanto isso */
const daIlha=()=>{const t=le(CI),n=t&&Q.decodifica(t);return n&&n.pr===1?n:null};
function contaIlha(n){const k=le(CI+'-semana')||'';if(!n)return;if(S.ilha.k!==k)S.ilha={k,p:0,g:0};S.ilha.p=Math.max(S.ilha.p,n.cont.reab||0)}
if(!S.pr)contaIlha(daIlha());
function viaja(){
  guarda();if(S.pr){const n=daIlha(),v=Q.decodifica(le(CH));if(!v)return;v.opts=S.opts;Q.poeEstado(v);contaIlha(n);parou=S.quando}
  else{if(!Di.ilhaAberta())return;const k=Di.semana(),o=S.opts;let n=le(CI+'-semana')===k?daIlha():null;if(!n){n=Q.novoJogo();n.pr=1;n.din=400;n.mis=999}n.opts=o;grava(CI+'-semana',k);if(S.ilha.k!==k){S.ilha={k,p:0,g:0};guarda()}Q.poeEstado(n)}
  Mu.refaz();posiciona();Te.aplica();guarda();if(S.pr)Te.avisa('Bem-vindo à Ilha de Ferro!');else voltou();
}
Te.aoViajar(viaja);
let parou=S.quando;
function voltou(){if(!parou)return;const s=(Date.now()-parou)/1000,h=Q.horasFora()*3600;parou=0;const ob=S.rf.map(o=>o.id),v=Q.fora(s);if(v>0)Te.janela('A prisão não parou',Jo.capaVolta(Te.tempo(s),s>h?Te.tempo(h):'',v,ob.filter(i=>!S.rf.some(o=>o.id===i))),'')}
Jo.ligar();Q.ouvintes.push(n=>{if(['loja','ala','bloco','cela','missao','saiu','programa','equipou','marco','estrutura','contrato','separou','x9','lavoura','solitaria','regime','obra','reforma','conta'].includes(n))guarda()});
Mu.refaz();posiciona();Te.aplica();
Te.aoTrocar(n=>{n.pr=0;const c={t:Date.now(),s:Q.codifica()};copias=copias[0]?[c,...copias.slice(1)]:[c];grava(CP,JSON.stringify(copias));Q.poeEstado(n);Mu.refaz();posiciona();Te.aplica();guarda();Te.avisa('Pronto!')});
Mu.aoEscolher((t,o)=>{if(t==='crise')Q.bate();else if(t==='falha')Q.religa();else if(t==='preso')Te.abre(o.id);else if(t==='guarda')Te.abre('g'+o);else if(t==='lugar')Te.abre(o);else Te.fecha()});
/* save que chega por link */
const doLink=()=>{if(!location.hash.startsWith('#save='))return;const c=decodeURIComponent(location.hash.slice(6));history.replaceState(null,'',location.pathname+location.search);Te.oferece(c)};addEventListener('hashchange',doLink);
/* passo fixo; a prisão só anda com a tela à vista, o resto vira renda de volta */
let ant=performance.now(),dv=0,ds=0;
function quadro(t){
  requestAnimationFrame(quadro);if((S.opts.fpsLimit===30||S.opts.batterySaver)&&t-ant<31)return;
  const dt=Math.min(.25,Math.max(0,(t-ant)/1000));ant=t;conta(t);tique(dt);/* no máximo 6 passos por quadro. com desafio aberto na confusão, o tempo anda pela metade */for(let r=Te.parado||aberto()&&!Q.R.crise?0:Math.min(.3,dt*S.opts.vel*(aberto()?.5:1));r>0;r-=.05){const p=Math.min(.05,r);Q.tick(p);tickGente(p)}
  Mu.desenha(dt);Te.baloes();Te.vendas(dt);gira(dt);if((dv+=dt)>.2){dv=0;Te.topo();Te.pinta()}if((ds+=dt)>5){ds=0;guarda()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){guarda();parou=Date.now()}else{voltou();ant=performance.now()}});addEventListener('pagehide',guarda);addEventListener('beforeunload',guarda);
const ABAS=['lista','celas','guarda','passe','talentos'];
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(TEXTAREA|INPUT)$/.test(e.target.tagName)||!document.querySelector('#modal').hidden)return;const k=e.key,l=k.toLowerCase(),p=Mu.vista.d*.07;
  if(k==='Escape')Te.fecha();if(k==='ArrowUp')Mu.anda(-p*.5,-p*.75);if(k==='ArrowDown')Mu.anda(p*.5,p*.75);if(k==='ArrowLeft')Mu.anda(-p*.75,p*.5);if(k==='ArrowRight')Mu.anda(p*.75,-p*.5);if(k==='+'||k==='=')Mu.aproxima(.85);if(k==='-')Mu.aproxima(1.18);
  if(l==='u')Te.upar();if(l==='x')Te.verRaio();if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();document.querySelector('#bVel').click()}if(l==='t')Te.verTec();if(l==='e'&&!document.querySelector('#ev').hidden)Te.ajuda();const a=ABAS[+k-1];if(l==='r')document.querySelector('#revista').click();if(a&&!document.querySelector(`nav [data-pag=${a}]`).hidden)Te.aberto()===a?Te.fecha():Te.abre(a)});
document.fonts&&document.fonts.load("20px 'Lilita One'").then(()=>Mu.limpaPlacas());
window.claude?.hot?.snapshot?.(()=>{guarda();return{}});
if(new URLSearchParams(location.search).has('teste'))Object.assign(window,{Q,Mu,Te,Di,viaja,jogoG:(await import('./gente.js')).G});
Te.topo();document.querySelector('#carga').remove();requestAnimationFrame(quadro);
if(!n0)Te.janela('Bem-vindo ao Xilindró','O ônibus traz os presos e cada etapa paga por quem é atendido. Toque num lugar para melhorar: paga mais e demora menos.','','Abrir o portão',()=>Te.guia());else voltou();
doLink();
/* novidades, uma vez por versão */
if(n0&&le(CH+'-versao')!==VERSAO)fetch('data/version.json?v='+VERSAO).then(r=>r.json()).then(j=>{if(document.querySelector('#modal').hidden)Te.janela('Novidades',j.novidades.map(x=>String(x).replace(/[<&]/g,'')).join('<br><br>'),'','Bora')}).catch(()=>{});grava(CH+'-versao',VERSAO);
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
