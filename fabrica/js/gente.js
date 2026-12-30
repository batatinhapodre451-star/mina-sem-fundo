/* Quem anda pela fábrica: cada pessoa decide sozinha o próximo passo. Sem 3D, para rodar em teste. */
import{LINHAS,ETAPAS,SALAS,XI,ELEV}from'./dados.js';
import{S,R,it,lim,rnd,um,aviso,bateQuebra,parada}from'./regras.js';
export const G=[];let prox=1;
const EIXO=8; /* corredor principal, por onde todo mundo passa */
const PORTAO=[14,10];
export const posto=(l,k,o)=>({x:ETAPAS[k].x+[0,-.95,.95][o],z:LINHAS[l].z+2.05,via:[[ETAPAS[k].x+[0,-.95,.95][o],LINHAS[l].z+2.85]],zc:LINHAS[l].z+2.85,rot:Math.PI,sala:'L'+l,a:LINHAS[l].a});
const dentro=(s,x,z,rot=0)=>{const[a,b]=SALAS[s].porta,lat=a>9;return lat?{a:SALAS[s].a,x,z,rot,sala:s,zc:b,via:[[a+1,b]]}:{a:SALAS[s].a,x,z,rot,sala:s,zc:4.1,via:[[a,4.1],[a,b+1]]}};
export const RUA=()=>({a:0,x:14+rnd(-5,5),z:15.4,rot:0,sala:'rua',zc:PORTAO[1]+rnd(-.6,.6),via:[[14,PORTAO[1]],[14,14.6]]});
const bebedouro=()=>({a:0,x:7.1+rnd(-.5,.3),z:rnd(6.6,8),rot:Math.PI/2*-1,sala:'agua',zc:7.2,via:[]});
/* mesas e sofás na ordem em que aparecem */
export const MESAS=[[12.6,-9.4],[12.6,-7],[15.4,-9.4],[15.4,-7],[18.2,-9.4],[18.2,-7]];
export const SOFAS=[[12.4,.1,Math.PI],[15.6,.1,Math.PI],[17.2,-2.5,0],[18.6,.1,Math.PI]];
export const FLIPER=[11.6,12.8,14,15.2,16.4,17.6].map(x=>[x,-4.4]);
export const FEIRA=l=>({a:LINHAS[l].a,x:XI+.5,z:LINHAS[l].z+1.5,rot:Math.PI,sala:'L'+l,zc:LINHAS[l].z+2.85,via:[[XI+.5,LINHAS[l].z+2.85]]});
const lugares=s=>s==='refeit'?MESAS.slice(0,it('mesas')).flatMap(([x,z])=>[[x-.5,z-.85,0],[x+.5,z-.85,0],[x-.5,z+.85,Math.PI],[x+.5,z+.85,Math.PI]]):
  [...SOFAS.slice(0,it('sofas')).flatMap(([x,z,r])=>[-.75,0,.75].map(d=>[x+d,z,r])),...FLIPER.slice(0,it('jogos')).map(([x,z])=>[x,z+.8,Math.PI,1])];
const usados={refeit:new Set(),descanso:new Set()};
function reserva(p,s){const l=lugares(s),u=usados[s],o=l.map((_,i)=>i).filter(i=>!u.has(i));if(!o.length)return null;const i=um(o);u.add(i);p.vaga=[s,i];return l[i]}
function solta(p){if(p.vaga){usados[p.vaga[0]].delete(p.vaga[1]);p.vaga=null}}

function rota(p,d){
  const j=p.faixa,c=[],de=p.em?p.em.a:p.a;
  /* outro andar: vai até o elevador, troca e segue */
  if(de!==d.a){if(p.em)for(let i=p.em.via.length;i--;)c.push(p.em.via[i]);const z0=p.em?p.em.zc:p.z;c.push([EIXO+j,z0+j*.3],[ELEV[0]+j*.6,ELEV[1]],[ELEV[0]+j*.6,ELEV[1],d.a],[EIXO+j,d.zc+j*.3],...d.via)}
  else if(p.em&&p.em.sala===d.sala&&d.sala!=='rua'){if(d.sala[0]==='L')c.push([p.x,d.zc],[d.x,d.zc])}
  else{if(p.em)for(let i=p.em.via.length;i--;)c.push(p.em.via[i]);const z0=p.em?p.em.zc:p.z;c.push([EIXO+j,z0+j*.3],[EIXO+j,d.zc+j*.3],...d.via)}
  c.push([d.x,d.z]);p.cam=c;p.dest=d;p.est='anda';p.anim='anda';
}
export const vai=(p,d,f)=>{rota(p,d);p.aoChegar=f};
const espera=(p,t,anim,f)=>{p.est='fica';p.t=t;p.anim=anim;p.aoFim=f};

const CORES={operador:null,carregador:'#ff8a2b',mecanico:'#24508f',cozinheiro:'#ffffff',escritorio:'#4a5a78',faxina:'#35b5a5',cientista:'#ffffff',artesao:'#a8692c',gerente:'#1b2a4a',crianca:null};
function nasce(papel,chave,extra={}){
  const r=RUA(),p={id:prox++,papel,chave,a:0,x:r.x,z:r.z,rot:Math.PI,em:r,faixa:rnd(-.75,.75),cam:[],est:'',anim:'anda',t:0,fase:rnd(0,6),v:rnd(2.3,2.9),cansa:rnd(25,60),
    pele:Math.random()*6|0,cabelo:Math.random()*7|0,corte:Math.random()*3|0,cor:CORES[papel]||'',esc:1,...extra};
  G.push(p);return p;
}
/* quem a fábrica precisa agora */
function quadro(){
  const q=[];S.lin.forEach((l,i)=>l.on&&l.e.forEach((e,k)=>{if(e.l)for(let o=0;o<e.o;o++)q.push(['operador',`o${i}.${k}.${o}`,{l:i,k,o,cor:LINHAS[i].cor}])}));
  for(let i=0;i<it('carga');i++)q.push(['carregador','c'+i,{n:i}]);
  for(let a=0;a<S.and;a++){q.push(['faxina','f'+a,{n:a}]);if(S.lin[a*3+1].on)q.push(['faxina','g'+a,{n:a}])}
  for(const s in S.posto)if(S.posto[s]&&(s[0]!=='L'||S.lin[+s[1]].on))q.push(['gerente','b'+s,{s}]);
  if(S.sala.lab)for(let i=0;i<it('cientistas');i++)q.push(['cientista','s'+i,{n:i}]);if(S.sala.forja)for(let i=0;i<it('artesaos');i++)q.push(['artesao','a'+i,{n:i}]);
  if(S.sala.refeit)for(let i=0;i<1+(it('cozinha')>=4)+(it('cozinha')>=8);i++)q.push(['cozinheiro','k'+i,{n:i}]);
  if(S.sala.oficina)for(let i=0;i<it('mecanicos');i++)q.push(['mecanico','m'+i,{n:i}]);
  if(S.sala.escrit)for(let i=0;i<Math.min(6,1+it('gerente')+(it('vendas')>=5));i++)q.push(['escritorio','e'+i,{n:i}]);
  return q;
}
let conta='';
export function equipe(){
  const q=quadro();S.gente=q.length;const c=q.map(x=>x[1]).join();if(c===conta&&G.length>=q.length)return;conta=c;
  const tem=new Set(G.map(p=>p.chave)),quer=new Set(q.map(x=>x[1]));let i=0;
  for(const[a,b,e]of q)if(!tem.has(b)){const p=nasce(a,b,e);p.x+=(i%5)*1.1;p.z+=(i/5|0)*.4;i++;rotina(p)}
  for(let j=G.length;j--;)if(!quer.has(G[j].chave)&&G[j].papel!=='crianca'&&G[j].papel!=='guia'&&G[j].papel!=='rua'){solta(G[j]);G.splice(j,1)}
}
export function esvazia(){G.length=0;conta='';usados.refeit.clear();usados.descanso.clear()}
/* ao carregar o jogo todos já estão nos seus postos */
/* gente passando na calçada: não conta como equipe */
function pedestre(i){const p=nasce('rua','r'+i,{cor:['#e8425a','#3aa7e8','#35b56a','#ffc61a','#8a5be0','#ff7ab0'][i%6],x:rnd(-30,30),z:i%3?rnd(14.7,16):rnd(23,24.2),esc:i%5===4?.68:1});p.v=rnd(1.3,2.1);const ir=()=>{p.est='anda';p.anim='anda';const l=p.x>0?-1:1;p.dest={...p.em,rot:l*Math.PI/2};p.cam=[[l*rnd(28,36),p.z]];p.aoChegar=ir};ir()}
export function posiciona(){for(let i=0;i<9;i++)pedestre(i);equipe();for(const p of G){if(p.papel==='rua')continue;while(p.cam.length){const c=p.cam.shift();p.x=c[0];p.z=c[1];if(c[2]!=null)p.a=c[2]}chega(p);if(p.papel==='operador')p.t=p.cansa=rnd(1,45)}}

function pausa(p){
  p.presente=false;const o=[];if(S.sala.refeit)o.push('refeit');if(S.sala.descanso)o.push('descanso');
  if(Math.random()<.1){p.anim='anda';vai(p,RUA(),()=>{ /* fim do expediente: outra pessoa assume */
    p.pele=Math.random()*6|0;p.cabelo=Math.random()*7|0;p.corte=Math.random()*3|0;espera(p,rnd(1,4),'some',()=>volta(p))});return}
  const s=um(o);if(!s){vai(p,bebedouro(),()=>espera(p,rnd(2.5,4.5),'bebe',()=>volta(p)));return}
  const vaga=reserva(p,s);
  if(!vaga){R.espera=Math.min(22,R.espera+4);p.bravo=6;aviso('semlugar',{s});vai(p,bebedouro(),()=>espera(p,3,'bebe',()=>volta(p)));return}
  const[x,z,r,emPe]=vaga;
  const senta=()=>vai(p,dentro(s,x,z,r),()=>espera(p,s==='refeit'?rnd(9,14)/(1+.08*it('cozinha')):rnd(13,22),emPe?'trab':s==='refeit'?'come':'senta',()=>{solta(p);p.feliz=4;volta(p)}));
  if(s==='refeit')vai(p,dentro(s,rnd(11.4,17.8),-11.1,Math.PI),()=>espera(p,1.6/(1+.1*it('cozinha')),'trab',senta));else senta();
}
const volta=p=>rotina(p);
function rotina(p){
  if(p.papel==='operador')vai(p,posto(p.l,p.k,p.o),()=>{p.presente=true;p.cansa=rnd(26,52);espera(p,p.cansa,'trab',()=>pausa(p))});
  else if(p.papel==='carregador'){const ls=S.lin.map((l,i)=>i).filter(i=>S.lin[i].on);p.leva=false;vai(p,dentro('almox',rnd(-1.8,3.4),rnd(8.2,8.8),0),()=>espera(p,1.3,'trab',()=>{p.leva=true;vai(p,FEIRA(ls[(p.n+(p.volta=(p.volta||0)+1))%ls.length]),()=>espera(p,.8,'trab',()=>{p.leva=false;rotina(p)}))}))}
  else if(p.papel==='faxina'){const o=[()=>{const l=um(S.lin.map((x,i)=>i).filter(i=>S.lin[i].on&&LINHAS[i].a===p.n).concat(S.lin[p.n*3].on?[]:[p.n*3])),x=rnd(-15,4);return{a:p.n,x,z:LINHAS[l].z+3,rot:0,sala:'L'+l,zc:LINHAS[l].z+2.85,via:[]}},()=>({a:p.n,x:EIXO+rnd(-1,1),z:rnd(-9,9),rot:0,sala:'corr',zc:rnd(-9,9),via:[]})];const d=um(o)();if(d.sala==='corr')d.zc=d.z;vai(p,d,()=>espera(p,rnd(3,7),'varre',()=>rotina(p)))}
  else if(p.papel==='gerente'){
    if(p.s==='E')vai(p,{a:0,x:rnd(-15.6,-13),z:rnd(14.3,15),rot:-.6,sala:'doca',zc:PORTAO[1],via:[[14,PORTAO[1]],[14,14.6]]},()=>espera(p,rnd(8,16),'olha',()=>rotina(p)));
    else{const l=p.s==='T'?0:+p.s[1],x=p.s==='T'?rnd(-16.4,-15.6):um([2.6,-2,-7,-12]);vai(p,{a:LINHAS[l].a,x,z:p.s==='T'?um([-7,-2,3]):LINHAS[l].z+3.1,rot:p.s==='T'?-Math.PI/2:Math.PI,sala:'L'+l,zc:LINHAS[l].z+2.85,via:p.s==='T'?[[-15.9,LINHAS[l].z+2.85]]:[]},()=>espera(p,rnd(6,13),'olha',()=>rotina(p)))}}
  else if(p.papel==='cientista')vai(p,dentro('lab',rnd(11.2,18.6),um([-11.2,-6.6]),um([0,Math.PI])),()=>espera(p,rnd(5,11),'trab',()=>rotina(p)));
  else if(p.papel==='artesao')vai(p,dentro('forja',rnd(-8.2,1.6),um([8,10.6]),um([0,Math.PI])),()=>espera(p,rnd(5,11),'trab',()=>rotina(p)));
  else if(p.papel==='cozinheiro')vai(p,dentro('refeit',rnd(11.4,18.6),-12.35,0),()=>espera(p,rnd(2,5),'trab',()=>rotina(p)));
  else if(p.papel==='escritorio'){const x=11.6+(p.n%3)*2.9,z=p.n<3?2.75:5.35;if(p.sentou||Math.random()<.3){p.sentou=false;const l=um(S.lin.map((x,i)=>i).filter(i=>S.lin[i].on));vai(p,{a:LINHAS[l].a,x:rnd(-14,3),z:LINHAS[l].z+3,rot:Math.PI,sala:'L'+l,zc:LINHAS[l].z+2.85,via:[]},()=>espera(p,rnd(3,6),'olha',()=>rotina(p)))}else vai(p,dentro('escrit',x,z,0),()=>espera(p,rnd(18,40),'digita',()=>{p.sentou=true;rotina(p)}))}
  else if(p.papel==='mecanico'){const q=R.quebra;if(q&&!q.dono){q.dono=p.id;p.v=4.2;const d=posto(q.l,q.k,1);vai(p,{...d,x:d.x-.2,z:d.z+.1},()=>{const b=()=>{if(R.quebra===q)bateQuebra(.999);if(R.quebra===q)espera(p,.7,'trab',b);else{p.v=2.6;rotina(p)}};espera(p,.7,'trab',b)})}else if(p.em&&p.em.sala==='oficina')espera(p,1,p.anim==='olha'?'olha':'trab',()=>rotina(p));else{p.v=2.6;vai(p,dentro('oficina',-8.4+p.n*1.5,8.2,Math.PI),()=>rotina(p))}}
}
function chega(p){p.em=p.dest;p.rot=p.dest.rot;const f=p.aoChegar;p.aoChegar=null;f&&f()}

/* passeio da escola: guia na frente e as crianças em fila */
export function visita(){
  if(G.some(p=>p.papel==='guia'))return;const cor=['#ffd52e','#ff7ab0','#5fd0ff','#8ee04a','#ff8a2b'],rastro=[];
  const g=nasce('guia','v',{cor:'#d62718',rastro});for(let i=0;i<8;i++)nasce('crianca','v'+i,{cor:cor[i%5],esc:.66,seg:g,atraso:(i+1)*.85,x:g.x+.8+i*.7,z:g.z});
  const ls=[0,1,2].filter(i=>S.lin[i].on),l=um(ls),ponto=x=>({a:0,x,z:LINHAS[l].z+3,rot:Math.PI,sala:'L'+l,zc:LINHAS[l].z+2.85,via:[]}),par=[3,-3,-9,-14];let i=0;
  const passo=()=>i<par.length?vai(g,ponto(par[i++]),()=>espera(g,3.2,'olha',passo)):vai(g,RUA(),()=>{g.fim=true});passo();g.v=2.5;
}
export function tickGente(dt){
  equipe();
  for(const p of G){
    p.fase+=dt;if(p.bravo>0)p.bravo-=dt;if(p.feliz>0)p.feliz-=dt;
    if(p.seg){segue(p,dt);continue}
    if(p.est==='anda'){
      let a=p.v*dt;while(a>0&&p.cam.length){const[x,z]=p.cam[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>.01){const r=Math.atan2(dx,dz);let g=r-p.rot;g=Math.atan2(Math.sin(g),Math.cos(g));p.rot+=g*Math.min(1,dt*11)}
        if(d<=a){p.x=x;p.z=z;a-=d;const c=p.cam.shift();if(c[2]!=null)p.a=c[2]}else{p.x+=dx/d*a;p.z+=dz/d*a;a=0}}
      if(p.rastro)p.rastro.push([p.x,p.z,p.fase]);
      if(!p.cam.length)chega(p);
    }else if(p.est==='fica'&&(p.t-=dt)<=0){p.est='';const f=p.aoFim;p.aoFim=null;f&&f()}
    if(p.papel==='mecanico'&&R.quebra&&!R.quebra.dono&&p.est==='fica'){p.est='';rotina(p)}
  }
  for(let j=G.length;j--;)if(G[j].fim||G[j].seg&&G[j].seg.fim)G.splice(j,1);
  /* a linha rende conforme quem está no posto */
  const n=LINHAS.map(()=>ETAPAS.map(()=>0));for(const p of G)if(p.presente)n[p.l][p.k]++;
  S.lin.forEach((l,i)=>l.e.forEach((e,k)=>{R.pres[i][k]=e.l?Math.min(1,n[i][k]/e.o):1}));
  if(R.ideia&&R.ideia.id==null){const o=G.filter(p=>p.presente);if(o.length)R.ideia.id=um(o).id}
}
function segue(p,dt){
  const r=p.seg.rastro;let i=r.length-1,d=0;while(i>0&&d<p.atraso){d+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);i--}
  const a=d>=p.atraso&&r[i];if(!a){p.anim='olha';return}const dx=a[0]-p.x,dz=a[1]-p.z,q=Math.hypot(dx,dz);
  if(q>.04){p.anim='anda';p.rot=Math.atan2(dx,dz);const v=Math.min(q,3.6*dt);p.x+=dx/q*v;p.z+=dz/q*v}else{p.anim='olha';p.rot=Math.PI}
}
