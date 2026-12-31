/* Combate: vida de presos e guardas, quem bate em quem, rendição, guarda caído e quem vai para a Solitária. Sem tela e sem 3D.
   A resistência da confusão (c.f) é sempre a soma das vidas de quem luta (c.lu): não existe segunda conta de vitória. */
import*as Vo from'./vocacao.js';import{S,R,aviso,guarda,nvG,quantos,traco,premio,ganha,lim,larga,vaiPara,conta}from'./regras.js';
import{castiga,presosSol,esperaSol,domado}from'./disciplina.js';
import{naCela,ehCela,SALAS,H2}from'./dados.js';
export const VIDA=[60,80,110,150],VIDA_CHF=260,DANO=[1.5,2.2,3.2,4.5],DANO_CHF=10;
/* guardas da passarela agem de cima: ninguém alcança */
export const ALTO=[3,6,10],noAlto=i=>!!S.ob.passarela&&ALTO.includes(i);
export const LEVANTA=40,PISO=.4,CAPT_DIA=12,PAGA_CAPT={tunel:12,fuga:12,rebeliao:4},MAX_CAPT=8,PAGA_VOLTA=1,MAX_VOLTA=12;
const lamina=p=>p.it==='espeto'||p.it==='enxada';
export const vidaPreso=p=>(p.chf?VIDA_CHF:VIDA[p.nv])*(traco(p,'brigao')?1.25:1);
/* quem luta pesa na resistência: um Supermax fugindo dá mais trabalho que um Mínima */
export const fibra=(k,g)=>{if(k==='rebeliao'||k==='chefe')return 1;const l=S.presos.filter(p=>!p.ck),m=l.reduce((a,p)=>a+vidaPreso(p),0)/Math.max(1,l.length);return m?lim(g.reduce((a,p)=>a+vidaPreso(p),0)/g.length/m,.6,1.8):1};
export const danoPreso=(p,arm=lamina(p))=>(p.chf?DANO_CHF:DANO[p.nv])*(arm?1.5:1);

/* ---------- guardas ---------- */
export const vidaGuarda=i=>100+15*S.gr.colete+5*(nvG(guarda(i))-1);
const gd=i=>{const l=R.gd||(R.gd=[]);return l[i]||(l[i]={d:0,t:0,al:-1,c:null})};
export const caido=i=>!!(R.gd&&R.gd[i]&&R.gd[i].t>0),faltaG=i=>caido(i)?R.gd[i].t:0;
export const restoG=i=>Math.max(0,vidaGuarda(i)-(R.gd&&R.gd[i]?R.gd[i].d:0));
export const dePe=()=>{let n=0;for(let i=0;i<S.g;i++)if(!caido(i))n++;return n};
/* durante a confusão a guarda vale pelo que está de pé, com um piso */
export const fracao=()=>Math.max(PISO,dePe()/Math.max(1,S.g));
export const tempoCaido=()=>Math.max(12,LEVANTA*(1-.25*quantos('medico')));
const naLuta=()=>{const l=[];for(let i=0;i<S.g;i++)if(!noAlto(i)&&!caido(i))l.push(i);return l};
function machuca(i,d){const g=gd(i);if(g.t>0)return;g.d+=d;if(g.d>=vidaGuarda(i)){g.d=vidaGuarda(i);g.t=tempoCaido();g.al=-1;const c=R.crise;if(c)c.gc=(c.gc||0)+1;aviso('guardaCaiu',{i,c,n:dePe()})}}
/* fora da confusão todo mundo se recupera; quem caiu espera a vez */
export function descansa(dt){
  if(R.pos&&(R.pos.t-=dt)<=0)R.pos=null;if(R.crise||!R.gd)return;
  R.gd.forEach((g,i)=>{if(g.t>0){if((g.t-=dt)<=0){g.t=0;g.d=0;if(i<S.g)aviso('guardaVoltou',{i})}}else if(g.d>0)g.d=Math.max(0,g.d-vidaGuarda(i)/12*dt)});
}

/* ---------- presos ---------- */
const soma=c=>{let v=0;for(const l of c.lu)v+=l.f;return c.f=v};
/* reparte a resistência pelo peso de cada um. o chefe com capangas dá o mesmo trabalho de antes, somando as quedas */
export function monta(c){
  const w=c.g.map(vidaPreso),t=w.reduce((a,b)=>a+b,0);if(c.vid0>1&&c.g.length>1)c.F*=c.vid0/(1+(c.vid0-1)*w[0]/t);
  const li=c.k==='rebeliao'?[...c.g].sort((a,b)=>a.bem-b.bem)[0]:null;R.pos=null;
  c.lu=c.g.map((p,i)=>({p,w:w[i],m:c.F*w[i]/t,f:c.F*w[i]/t,r:0,al:-1,at:0,ar:lamina(p),li:p===li}));soma(c);
}
/* alguém mexeu na soma por fora: as vidas acompanham */
export function acerta(c){
  let v=0,m=0;for(const l of c.lu){v+=l.f;m+=l.m}
  if(m>0&&Math.abs(m-c.F)>1e-6*c.F)for(const l of c.lu)l.m*=c.F/m;
  if(Math.abs(v-c.f)>1e-6*c.F){const vi=c.lu.filter(l=>!l.r),t=vi.reduce((a,l)=>a+l.m,0);for(const l of vi)l.f=v>0?l.f*Math.max(0,c.f)/v:l.m*c.f/t}
}
export const foco=c=>{let m=null;for(const l of c.lu)if(!l.r&&(!m||(c.k==='chefe'&&m===c.lu[0])||l.f<m.f&&!(c.k==='chefe'&&l===c.lu[0])))m=l;return m};
function rende(c,l){l.f=0;l.r=1;l.p.lug={...l.p.lug,pose:'rende'};if(!(c.vid>1&&l===c.lu[0]))aviso('rendeu',{c,p:l.p})}
/* caminho único de todo dano em preso. todos: jato, tranca e canhão; senão, o mais perto de se render */
export function fere(c,d,todos=false){
  acerta(c);const e=c.F*1e-9;
  if(todos)for(let v=c.lu.filter(l=>!l.r);d>e&&v.length;v=v.filter(l=>!l.r)){const t=v.reduce((a,l)=>a+l.m,0),u=Math.min(d/t,...v.map(l=>l.f/l.m));for(const l of v){l.f-=u*l.m;if(l.f<=e)rende(c,l)}d-=u*t}
  else for(let l;d>e&&(l=foco(c));){const q=Math.min(d,l.f);l.f-=q;d-=q;if(l.f<=e)rende(c,l)}
  soma(c);
}
/* recusar o acordo: quem está de pé ganha 30% de vida; rendido continua rendido */
export function anima(c,k=.3){for(const l of c.lu){l.m*=1+k;if(!l.r)l.f*=1+k}c.F=c.lu.reduce((a,l)=>a+l.m,0);soma(c)}
/* o chefe caiu e levantou: só ele volta */
export function ergue(c){const l=c.lu[0];l.f=l.m;l.r=0;l.p.lug={...l.p.lug,pose:'briga'};soma(c)}

/* a luta acontece onde dá para ver: quem começa dentro de uma sala com móveis sai para o corredor */
export function palco(l){
  if(ehCela(l.s))return{s:'H0',x:lim(l.x,-24,24),z:-16};const q=SALAS[l.s];if(!q||l.s==='patio'||l.s==='quadra')return{s:l.s,x:l.x,z:l.z};
  /* do lado contrário ao da fila que sai da porta */const x=q.porta-(q.porta>0||q.porta<-29?3.4:-3.4);return q.H===H2?{s:'H2',x,z:H2}:q.lat?{s:'H1',x:31,z:0}:{s:'H1',x,z:0};
}

/* ---------- briga puxa briga: até dois entram ---------- */
const junta=(a,b)=>Math.hypot(a.lug.x-b.lug.x,a.lug.z-b.lug.z);
function maisGente(c){
  c.mais=1;const a=c.g[0],n=S.presos.filter(p=>!p.ck);if(n.length<12)return;
  const l=n.filter(p=>!c.g.includes(p)&&['livre','faz','mesa','fila'].includes(p.est)&&!domado(p)&&!traco(p,'calmo')&&!p.chf&&p.lug.s!=='rua'&&!ehCela(p.lug.s)&&(traco(p,'brigao')||p.fac&&c.g.some(q=>q.fac===p.fac))&&junta(p,a)<7&&Math.random()<.35).sort((x,y)=>junta(x,a)-junta(y,a)).slice(0,2);
  const k=c.F/c.lu.reduce((s,q)=>s+q.w,0);for(const p of l){const i=c.g.length;larga(p);vaiPara(p,{s:c.s,x:c.x+(i%2?1.15:-1.15),z:c.z+(i%2?.35:-.35),rot:i%2?-Math.PI/2:Math.PI/2,pose:'briga'},'crise');const w=vidaPreso(p);c.g.push(p);c.lu.push({p,w,m:w*k,f:w*k,r:0,al:-1,at:p.t,ar:lamina(p)});c.F+=w*k}
  if(l.length){soma(c);aviso('entrou',{c,l})}
}

/* ---------- quem bate em quem ---------- */
const perto=(a,b)=>Math.abs(a%10-b%10)+(a%20>9!==b%20>9?3:0);
function pares(c){
  const gl=naLuta(),n=c.lu.length,qt=c.lu.map(()=>0),car={};let vivos=0;for(const l of c.lu)if(!l.r)vivos++;if(!vivos)return gl;
  for(const i of gl){const g=gd(i);if(g.c!==c){g.c=c;g.al=-1;g.novo=1}else if(g.al>=0&&c.lu[g.al].r){g.ex=g.al;g.al=-1}if(g.al>=0)qt[g.al]++}
  gl.forEach((i,k)=>{const g=gd(i);if(g.al>=0)return;const q=g.novo?gl.length<n?Math.floor((k+.5)*n/gl.length):k%n:g.ex||0;g.novo=0;let m=-1,mv=1e9;c.lu.forEach((l,j)=>{if(l.r)return;const v=qt[j]*100+(gl.length<n?perto(j,q):Math.abs(j-q));if(v<mv){mv=v;m=j}});g.al=m;qt[m]++});
  for(const l of c.lu)if(!l.r&&l.al>=0){if(caido(l.al)||l.al>=S.g||noAlto(l.al))l.al=-1;else car[l.al]=(car[l.al]||0)+1}
  c.lu.forEach((l,j)=>{if(l.r||l.al>=0||!gl.length)return;let m=-1,mv=1e9;for(const i of gl){const g=gd(i),v=(car[i]||0)*100+(g.al===j?0:10+perto(g.al,j))+g.d*.01;if(v<mv){mv=v;m=i}}l.al=m;car[m]=(car[m]||0)+1});
  return gl;
}
/* um passo da luta. a força da guarda, que tira vida dos presos, entra por fere() em regras.js */
export function luta(c,dt){
  acerta(c);
  if(c.ch>0){if(c.k==='briga'){/* os dois se batem até a guarda chegar */for(const l of c.lu){const q=c.lu[l===c.lu[0]?1:0],d=danoPreso(l.p,l.ar)*dt*q.m/q.w;if(q.f>q.m*.75)q.f-=d}soma(c);if(!c.mais&&c.ch<2.5)maisGente(c);som(c,dt)}return}
  const gl=pares(c);if(!gl.length)return;
  /* sozinho contra muitos, o chefe troca de alvo e apanha a guarda toda */
  if(c.k==='chefe'&&(c.gi=(c.gi||0)+dt)>2){c.gi=0;const l=c.lu[0],o=gl.filter(i=>i!==l.al);if(!l.r&&o.length)l.al=o.sort((a,b)=>gd(a).d-gd(b).d)[0]}
  for(const l of c.lu){if(l.r||(l.at-=dt)>0||l.al<0||caido(l.al))continue;machuca(l.al,danoPreso(l.p,l.ar)*dt)}som(c,dt);
}
const som=(c,dt)=>{if((c.sg=(c.sg||0)+dt)>.42){c.sg=0;aviso('golpe',{c})}};
/* o chefe derruba até três guardas de perto */
export function patada(n=3,d=30){const l=naLuta().sort(()=>Math.random()-.5).slice(0,n);for(const i of l)machuca(i,d);return l}

/* ---------- depois da luta ---------- */
export const lugaresSol=()=>lim(Math.max(0,S.sol.v-presosSol()-esperaSol())+2,2,MAX_CAPT);
const ordem=(c,l)=>(l.p.chf?1e4:0)+(l.li?1e3:0)+(l.ar?100:0)+(traco(l.p,'reincidente')?10:0)+l.p.nv;
export const cotaCapt=()=>Math.max(0,CAPT_DIA-(S.cap&&S.cap.d===S.dias?S.cap.n:0));
/* rendidos: os piores vão para a Solitária e valem bônus; o resto volta para a cela. devolve o resumo para o aviso */
export function prende(c,venceu){
  if(c.acordo||c.k==='fuga'&&!venceu)return null;const k=c.k,l=c.lu.filter(l=>S.presos.includes(l.p)&&(venceu||l.r||k==='briga')).sort((a,b)=>ordem(c,b)-ordem(c,a));if(!l.length)return null;
  const vai=l.slice(0,lugaresSol()),volta=l.slice(vai.length),cota=Math.min(cotaCapt(),vai.length),s=(PAGA_CAPT[k]||0)*cota+(k==='rebeliao'?PAGA_VOLTA*Math.min(MAX_VOLTA,volta.length):0);let v=0;
  if(s){v=premio(s)*Vo.capt();ganha(v,'captura');S.cap={d:S.dias,n:CAPT_DIA-cotaCapt()+cota}}
  let n=0;for(const q of vai){q.p.est='livre';if(castiga(q.p,k,q.ar||k==='chefe'||traco(q.p,'reincidente'))){q.p.cap=1;n++}}conta('capt',n);
  for(const{p}of volta){p.est='livre';vaiPara(p,naCela(p.cela,'para',p.lei),'livre');p.t+=20}
  return{n,v,volta:volta.length,foi:new Set(l.map(q=>q.p)),cheio:PAGA_CAPT[k]&&cota<n};
}

/* ---------- o que a tela mostra ---------- */
/* tipo: 0 preso, 1 guarda, 2 rendido, 3 guarda caído. v: vida de 0 a 1 */
export function barras(){
  const c=R.crise||R.pos&&R.pos.c,o=[];if(!c||!c.lu)return o;const alvo=new Set(),n={};for(const l of c.lu){o.push({p:l.p,t:l.r?2:0,v:l.f/l.m});if(!l.r&&l.al>=0)alvo.add(l.al)}
  if(!c.lu.some(l=>l.al>=0))return o;const e=!R.crise;
  for(let i=0;i<S.g;i++){const g=R.gd&&R.gd[i];if(!g||noAlto(i)||g.c!==c)continue;if(g.t>0)o.push({i,t:3,v:0});else{n[g.al]=(n[g.al]||0)+1;if(g.d>.5||alvo.has(i)||!e&&n[g.al]<2)o.push({i,t:1,v:restoG(i)/vidaGuarda(i)})}}return o;
}
export function placar(c){
  let pe=0,vg=0,mg=0;for(const l of c.lu)if(!l.r)pe++;for(let i=0;i<S.g;i++){const m=vidaGuarda(i);mg+=m;vg+=caido(i)?0:restoG(i)}
  const a=c.f/c.F,b=vg/mg;return{pe,re:c.lu.length-pe,gp:dePe(),gc:S.g-dePe(),pr:a,gu:b,k:b/(a+b||1)};
}
export const lutador=p=>{const c=R.crise;return c&&c.lu&&c.lu.find(l=>l.p===p)||null};
export const alvoG=i=>{const c=R.crise,g=R.gd&&R.gd[i];return c&&g&&g.c===c&&g.al>=0&&c.lu[g.al]?c.lu[g.al]:null};
