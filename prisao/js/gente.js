/* Quem anda na tela. A regra diz onde cada preso deve estar; aqui ele só caminha até lá. */
import{vagaSol,VEL,SALAS,H0,H1,caminho,comprimento,cela,vaga,FASES,ETAPAS}from'./dados.js';
import{ALTO,caido,alvoG,lutador}from'./combate.js';import{banco}from'./estruturas.js';import{porTurno,blocosOn_,faseBloco,blocosEm}from'./turnos.js';import{S,R,rnd,lim,tem,guarda,pressa}from'./regras.js';
export const G=[];const por=new Map();let id=1;
const cria=(k,o)=>{const p={id:id++,x:0,z:0,rot:0,cam:[],v:VEL,anda:false,fase:rnd(0,9),lug:null,ds:0,/* faixa de cada um no corredor: vizinhos de número andam em faixas bem separadas */j:(id*.618%1-.5)*1.3,esc:1,ap:[Math.random()*6|0,Math.random()*7|0,Math.random()*3|0,Math.random()*6|0,0],...o,k};G.push(p);por.set(k,p);return p};
/* em que lugar está quem ficou no meio do caminho */
function onde(p){
  if(p.z>11.3)return p.lug&&p.lug.s==='rua2'?'rua2':'rua';if(p.z<-21.75&&p.z>-25.5)return'H2';if(Math.abs(p.z-H0)<1.75)return'H0';if(Math.abs(p.z)<2)return'H1';if(Math.abs(p.x)<2)return p.z<-8?'H0':'H1';
  for(const s in SALAS){const q=SALAS[s];if(p.x>q.x0&&p.x<q.x1&&p.z>q.z0&&p.z<q.z1)return s}
  for(let c=0;c<S.celas;c++){const q=cela(c);if(Math.abs(p.x-q.x)<1.7&&p.z>q.z0-.1&&p.z<q.z1+.1)return'c'+c}return'H1';
}
/* rápido: chega no tempo da regra, mesmo saindo atrasado */
export function manda(p,l,vel=VEL,rapido=true){
  if(p.lug===l)return;const a={s:p.cam.length?onde(p):p.lug?p.lug.s:onde(p),x:p.x,z:p.z},ideal=p.lug?comprimento(p.lug,l):0;p.lug=l;p.cam=caminho(a,l,p.j);
  let d=0,x=p.x,z=p.z;for(const[u,w]of p.cam){d+=Math.hypot(u-x,w-z);x=u;z=w}vel=vel||pressa(ideal);p.v=rapido?vel*lim(d/(ideal+.4),1,1.9):vel;
}
function passo(p,dt){
  /* a passada soma aos poucos: mudar de velocidade não faz a perna pular */
  p.fase+=dt;p.pas=(p.pas||0)+dt*Math.min(17,p.v*3.4);let r=p.v*dt;p.anda=p.cam.length>0;
  while(r>0&&p.cam.length){const[x,z]=p.cam[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>.02)p.alvo=Math.atan2(dx,dz);if(d<=r){p.x=x;p.z=z;p.cam.shift();r-=d}else{p.x+=dx/d*r;p.z+=dz/d*r;r=0}}
  if(!p.cam.length&&p.lug)p.alvo=p.lug.rot;
  if(p.alvo!=null){const d=((p.alvo-p.rot+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;p.rot+=d*Math.min(1,dt*11)}
  p.pose=p.anda?'anda':p.lug?p.lug.pose:'para';
}
const some=k=>{const p=por.get(k);if(p){G.splice(G.indexOf(p),1);por.delete(k)}};
export const vis=p=>por.get('p'+p.id),visG=i=>por.get('g'+i);
/* ronda dos guardas: cada um tem um canto e passeia por perto */
const POSTOS=[['H1',5,0],['H0',5,-16],['patio',-6,8],['H1',-7,0],['comida',9,-7],['rua',10.2,12.2],['H0',-6,-16],['H1',14,0],['recep',9.6,9.6],['H0',16,-16],['H1',-15,0],['patio',-9,6],['H0',-17,-16],['H1',21,0],['rua',.5,12.2],['H0',25,-16]];
/* passarela: anda até um ponto, para, olha o pátio e segue. não troca de lado no meio do caminho */
function noAlto(p,i,c,dt){
  const q=ALTO.indexOf(i);if(p.y!==2.52)Object.assign(p,{y:2.52,z:-2,x:lim(p.x,-9,22),corre:false,cr:null,mv:false,ds:0,meta:lim(p.x,-9,22)});p.cam.length=0;p.z=-2;p.corre=false;
  const al=c&&c.k!=='tunel';if(al)p.meta=lim((c.vx!=null?c.vx:c.x)+(q-1)*2.4,-9,22);else if(!p.mv&&(p.ds-=dt)<=0){p.ds=rnd(2.5,5);p.meta=-9+q*10.5+rnd(0,9.5)}
  const d=p.meta-p.x,L=Math.abs(d);p.mv=L>(p.mv?.04:al?1:.3);p.v=al?3.6:1.5;if(p.mv)p.x+=Math.sign(d)*Math.min(L,p.v*dt);
  p.lug={s:'alto',x:p.x,z:-2,rot:p.mv?Math.sign(d)*Math.PI/2:al?Math.atan2(c.x-p.x,c.z+2):0,pose:p.mv?'anda':'para'};
}
/* escolta: um guarda para cada preso algemado, do lado dele até a Solitária */
function escolta(p,q,dt){
  const v=vis(q);if(!v)return false;if(p.esa!==q){p.esa=q;p.es=0}const D=Math.hypot(v.x-p.x,v.z-p.z);
  if(q.est==='algemado'||D>3.5){if((p.es-=dt)<=0||q.est==='algemado'&&!p.cam.length&&D>1.6){p.es=1.4;manda(p,{...v.lug,s:onde(v),x:v.x-.85,z:v.z+.15,rot:Math.PI/2,pose:'para'},7,false)}return true}
  p.cam.length=0;const tx=v.x-Math.sin(v.rot)*.75-Math.cos(v.rot)*.35,tz=v.z-Math.cos(v.rot)*.75+Math.sin(v.rot)*.35,d=Math.hypot(tx-p.x,tz-p.z),r=Math.min(d,7.5*dt),an=v.cam.length>0;if(d>.01){p.x+=(tx-p.x)/d*r;p.z+=(tz-p.z)/d*r}p.v=v.v;p.lug={s:onde(p),x:p.x,z:p.z,rot:v.rot,pose:an?'anda':'para'};return true;
}
/* ordem de prioridade: confusão, fila do ônibus, setor da sirene, corredores */
function posto(i){
  const bs=porTurno()?blocosOn_():[0],f=faseBloco(bs[(i>>1)%bs.length]),l=['H0','H1'][i>>1&1];
  if(i<2&&S.g>2&&R.fila.revista.length)return['recep',i?9.4:4.4,i?9.9:9.8,.5];
  if(i%2===0&&f.id!=='dormir'){const e=f.et.filter(tem),s=ETAPAS[e[((i>>1)/bs.length|0)%Math.max(1,e.length)]]?.sala||(f.resto==='patio'?'patio':0);if(s){const q=SALAS[s],k=q.porta<(q.x0+q.x1)/2?1:-1;return[s,q.porta+k*rnd(1,2.2),q.cima?q.z1-.9:q.z0+.9,.6]}}
  if(i===5||i===12)return['rua',i===5?10.2:.5,12.2,1];
  if(l==='H0'){const c=cela(Math.random()*S.celas|0);return['H0',c.x,-16,1]}return['H1',rnd(S.et.oeste||S.et.academia?-46:-20,24),0,1];
}
/* ---------- luta: cada guarda fica de frente para o preso que ele encara ---------- */
const dentro=(s,x,z,m=.55)=>{if(s==='H1')return[lim(x,S.et.oeste||S.et.academia?-50:-26,35),lim(z,-1.75,1.75)];if(s==='H2')return[x,lim(z,-25,-22.3)];if(s==='H0')return[lim(x,-27,27),lim(z,-17.2,-14.8)];const q=SALAS[s]||(/^c\d/.test(s)?(c=>({x0:c.x-1.6,x1:c.x+1.6,z0:c.z0,z1:c.z1}))(cela(+s.slice(1))):null);return q?[lim(x,q.x0+m,q.x1-m),lim(z,q.z0+m,q.z1-m)]:[x,lim(z,11.9,13.6)]};
/* k: ordem deste guarda entre os que encaram o mesmo preso. os três primeiros batem, o resto cerca */
function lugarLuta(c,l,k){
  const v=vis(l.p),j=c.lu.indexOf(l),x=v?v.x:l.p.lug.x,z=v?v.z:l.p.lug.z,lado=k%2?1:-1,n=(k+1)>>1;
  if(c.k==='rebeliao')return[c.s,...dentro(c.s,x+lado*n*.72,z+(j%20<10?-1:1)*(k>2?1.25:1))];
  if(c.k==='tunel'&&k>2)return['H0',lim(x+lado*(n-1)*.7,-27,27),cela(l.p.cela).cima?-17:-15];
  const mx=c.vx!=null?c.vx:c.x,sai=c.lu.length>1&&Math.hypot(x-mx,z-c.z)>.25?Math.atan2(z-c.z,x-mx):c.k==='fuga'?Math.PI/2:0,fora=k<3?0:k<9?1:2,a=sai+(fora?(k-(fora>1?9:3)+.5)*(fora>1?.62:1.05):lado*n*(c.lu.length>1?1:2.09)),r=[1.05,2,2.9][fora]*(l.p.chf?1.15:1);
  return[c.s,...dentro(c.s,x+Math.cos(a)*r,z+Math.sin(a)*r*.85)];
}
const olha=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
function encara(p,i,c,l,k,dt){
  const[s,x,z]=lugarLuta(c,l,k),v=vis(l.p),d=Math.hypot(x-p.lug.x,z-p.lug.z);
  if(!p.cam.length&&d>(c.k==='fuga'?.12:.4)){const L=Math.hypot(x-p.x,z-p.z);p.lug={s,x,z,rot:0,pose:'briga2'};p.cam=[[x,z]];p.v=lim(L*3,c.k==='fuga'?5:3.4,8.5)}
  if(!v)return;const D=Math.hypot(v.x-p.x,v.z-p.z);p.lug.rot=olha(p,v);p.lug.pose=l.r?'para':D<1.75&&k<4?'briga2':'cerca';p.par=v.id;p.corre=c.k==='fuga'&&p.cam.length>0;
}
/* os presos de pé viram contra o guarda deles; cansado, o fujão para de correr e encara */
function revolta(c){
  for(const l of c.lu){const v=vis(l.p);if(!v||l.r)continue;const g=l.al>=0?por.get('g'+l.al):null;v.par=null;if(!g||c.ch>0||l.at>0){if(c.k==='briga'){const q=vis(c.lu[l===c.lu[0]?1:0].p);if(q){v.par=Math.min(v.id,q.id);v.mei=v.id>q.id}}continue}v.mei=false;
    if(c.k==='briga'&&!l.sp){l.sp=1;const j=c.lu.indexOf(l),[x,z]=dentro(c.s,c.x+(j%2?1:-1)*(j>1?1.5:.85),c.z+(j>1?.8:0));v.lug.x=x;v.lug.z=z;v.cam=[[x,z]];v.v=3}
    if(c.k==='fuga'&&l.f>l.m*.5)continue;if(v.cam.length)continue;const D=Math.hypot(g.x-v.x,g.z-v.z);v.lug.rot=olha(v,g);v.lug.pose=D<2.1?'briga':c.k==='rebeliao'?'protesta':'cerca';v.par=v.id}
}
function guardas(dt){
  const luta=R.crise&&R.crise.lu&&R.crise.ch<=0,ord={};if(!R.crise||R.crise.ch>0){}else revolta(R.crise);
  const esc=S.presos.filter(q=>q.est==='escolta'||q.est==='algemado'&&q.ate<3),liv=[];for(let i=S.g-1;i>=0;i--)if(!(S.ob.passarela&&ALTO.includes(i))&&!caido(i))liv.push(i);
  for(let i=0;i<S.g;i++){
    const k='g'+i;let p=por.get(k);const[s,x,z]=POSTOS[i%POSTOS.length];if(!p)p=cria(k,{tipo:'guarda',x:i?19.8:x,z:i?4:z,lug:i?{s:'guarda',x:19.8,z:4,rot:0,pose:'para'}:null,ds:0,i});
    const c=R.crise;
    /* três guardas ficam na passarela e agem de cima */
    if(S.ob.passarela&&ALTO.includes(i)){noAlto(p,i,c,dt);continue}
    /* sem fôlego: senta no chão até se recuperar */
    if(caido(i)){if(!p.cai){p.cai=1;p.lug={...p.lug,s:onde(p),x:p.x,z:p.z,rot:p.rot}}p.cam.length=0;p.corre=false;p.lug.pose='caido';p.cr=c||p.cr;continue}if(p.cai){p.cai=0;p.lug={...p.lug,pose:'para'};p.ds=1}
    if(luta&&p.cr===c){const l=alvoG(i);if(l){const j=c.lu.indexOf(l),k=ord[j]=ord[j]==null?0:ord[j]+1;if(!p.cam.length||p.lug.pose==='cerca'||p.lug.pose==='briga2'&&p.cam.length<2)encara(p,i,c,l,k,dt);continue}}
    if(!c||c.k==='tunel'){const k=liv.indexOf(i);if(esc[k]&&escolta(p,esc[k],dt))continue;if(p.esa){p.esa=null;p.ds=.6}}
    if(!c&&R.troca&&R.troca.pego&&i===Math.min(2,S.g-1)&&p.tc!==R.troca){p.tc=R.troca;p.ds=8;manda(p,{s:R.troca.s,x:R.troca.x,z:R.troca.z-1.3,rot:0,pose:'para'},7,false)}
    if(c){const a=i*2.4,r=c.k==='rebeliao'?0:1.25+(i%3)*.35;const ax=c.k==='rebeliao'?lim(-9+(i%12)*1.75+(i>11?.85:0),-12,12):c.vx!=null?c.vx+Math.cos(a)*r:c.x+Math.cos(a)*r,az=c.k==='rebeliao'?(i%2?1.7:-1.7):c.z+Math.sin(a)*(c.k==='tunel'?.8:r*.6);
      if(p.cr!==c){p.cr=c;manda(p,{s:c.s,x:ax,z:az,rot:Math.atan2(c.x-ax,c.z-az),pose:'briga2'},7.2*(1+.12*S.gr.bota+.05*guarda(i).q[1]),false);/* quem está longe corre mais, para ninguém perder a luta */let d=0,u=p.x,w=p.z;for(const[a,b]of p.cam){d+=Math.hypot(a-u,b-w);u=a;w=b}p.v=Math.max(p.v,Math.min(15,d/4.6))}else if(c.k==='fuga'&&!p.cam.length){p.lug={...p.lug,x:ax,z:az};p.x+=(ax-p.x)*Math.min(1,dt*3);p.rot=c.dir||0;p.corre=true}}
    else{if(p.cr){p.cr=null;p.ds=rnd(1,2);p.corre=false}if(!p.cam.length&&(p.ds-=dt)<=0){p.ds=rnd(3,9);const[a,b,c2,w]=posto(i);manda(p,{s:a,x:b+rnd(-w,w)*.6,z:c2+rnd(-.7,.7)*w,rot:rnd(-1,1),pose:'para'},guarda(i).c==='k9'?3:2.2,false)}}
  }
}
/* quem trabalha na casa fica no posto; visita chega com a sirene */
function equipe(){
  const q=new Set(),fixa=(k,tipo,s,x,z,rot,pose)=>{q.add(k);if(!por.has(k))cria(k,{tipo,x,z,rot,lug:{s,x,z,rot,pose}})};
  const e=S.et;for(let i=0;i<e.revista.v;i++)fixa('r'+i,'revista','recep',5.55+i*2.3,8.3,-Math.PI/2,'trab');for(let i=0;i<e.foto.v;i++)fixa('f'+i,'foto','recep',6+i*2.3,5.9,-Math.PI/2,'trab');
  for(let i=0;i<e.comida.v;i++)fixa('m'+i,'cozinheiro','comida',3.6+i*1.95,-9.3,0,'trab');if(tem('oeste'))for(let i=0;i<e.oeste.v;i++)fixa('m1'+i,'cozinheiro','oeste',-47.4+i*1.95,-9.3,0,'trab');if(tem('enf'))for(let i=0;i<Math.ceil(e.enf.v/2);i++)fixa('n'+i,'enfermagem','enf',-25.4+i*3.9,-5.7,Math.PI,'trab');if(tem('biblio'))fixa('l0','biblio','biblio',27.2,-3.4,-Math.PI/2,'le');
  if(tem('condicional'))for(let i=0;i<e.condicional.v;i++)fixa('j'+i,'juiz','condicional',31.6+i*1.6,4.35,0,'le');
  if(tem('cantina'))for(let i=0;i<S.et.cantina.v;i++)fixa('xc'+i,'cozinheiro','cantina',4+i*2,-32.35,0,'trab');if(S.ob.recicla)fixa('xr','tecnico','recicla',-13.2,-29.2,Math.PI,'trab');if(S.ob.cameras)fixa('xm','revista','cameras',-6.7,-30.1,Math.PI,'le');if(S.ob.escola)fixa('xp','biblio','escola',16.2,-32,0,'trab');
  for(let i=0;i<S.es.fila;i++){const b=banco(i);fixa('xe'+i,'visita','rua',b.x,b.z,0,'senta')}
  if(tem('plantacao')&&S.ob.capataz)fixa('j9','capataz','plantacao',43,0,-Math.PI/2,'para');
  /* técnico vai até o que quebrou */
  {const c=R.fix?R.fix.c:R.pane.length?R.pane[0].c:-1;if(c>=0){q.add('t0');let p=por.get('t0');if(!p)p=cria('t0',{tipo:'tecnico',x:-24.9,z:3,lug:{s:'luz',x:-24.9,z:3}});if(p.tc!==c){p.tc=c;const o=cela(c);manda(p,{s:'c'+c,x:o.x+.5,z:o.z+.3,rot:2,pose:'trab'},5.5,false)}}}
  if(tem('visita')){const n=e.visita.v,f=blocosEm('visita').length>0;for(let i=0;i<n;i++){const k='v'+i,v=vaga('visita',i);let p=por.get(k);if(f){q.add(k);if(!p){p=cria(k,{tipo:i%3===2?'crianca':'visita',esc:i%3===2?.74:1,x:20+i*1.3,z:13.2,lug:{s:'rua2',x:20,z:13.2}});manda(p,{s:'visita',x:v.x,z:6.95,rot:Math.PI,pose:'senta'},3.8,false)}}else if(p){q.add(k);if(p.lug.s!=='rua2')manda(p,{s:'rua2',x:30+i,z:13.2,rot:0,pose:'para'},3.8,false);else if(!p.cam.length)q.delete(k)}}}
  for(let i=0;i<(S.pr?0:4);i++){const k='u'+i;q.add(k);let p=por.get(k);if(!p)p=cria(k,{tipo:'visita',x:rnd(-32,32),z:22.6,lug:{s:'rua',x:0,z:22.6}});if(!p.cam.length){p.x=i%2?-36:36;manda(p,{s:'rua',x:-p.x,z:22.3+i*.25,rot:0,pose:'para'},rnd(1.6,2.4),false)}}
  for(const p of[...G])if(/^[rfmnlvujtx]/.test(p.k)&&!q.has(p.k))some(p.k);
}
let te=0;
export function tickGente(dt){
  const viu=new Set();
  for(const q of S.presos){const k='p'+q.id;viu.add(k);let p=por.get(k);if(!p)p=cria(k,{tipo:'preso',x:q.lug.x,z:q.ck?q.de?q.de.z:15.2:q.lug.z,lug:q.ck?q.de||{s:'rua',x:7,z:15.2}:q.lug,ap:q.ap,esc:q.chf?1.3:1,q});p.q=q;manda(p,q.lug,q.est==='crise'?5.6:0)}
  for(const o of R.sai){const k='p'+o.p.id;viu.add(k);const p=por.get(k);if(!p)continue;if(p.sai!==o){p.sai=o;p.n=0}if(!p.cam.length||!p.n){p.n++;if(p.n===1)manda(p,{s:'rua',x:o.corre?-9:2.9,z:13.2,rot:0,pose:'festa'},o.corre?6.5:4.2,false);else if(p.n===2)p.esp=o.corre?0:2.2;if(p.n===2||p.n===3){manda(p,{s:'rua',x:o.corre?-60:-38,z:13.4,rot:0,pose:'para'},o.corre?7:3.4,false)}}if(p.esp>0){p.esp-=dt;p.fase+=dt;p.anda=false;p.pose='festa';p.para=true}else p.para=false}
  for(const p of[...G])if(p.tipo==='preso'&&!viu.has(p.k))some(p.k);
  guardas(dt);for(let i=S.g;por.has('g'+i);i++)some('g'+i);if((te-=dt)<=0){te=.4;equipe()}
  /* fujão corre de um lado para o outro na calçada */
  const c=R.crise;if(c&&c.k==='fuga'){const p=vis(c.g[0]);if(p&&!p.cam.length){const l=lutador(c.g[0]),q=l&&c.ch<=0?l.f/l.m:1;c.ph=(c.ph||0)+dt*.95*(q>.5?.4+.6*q:0);const x=c.x+Math.sin(c.ph)*4.5;c.dir=Math.cos(c.ph)>0?Math.PI/2:-Math.PI/2;p.x=x;p.lug.x=x;if(q>.5)p.lug.rot=c.dir}c.vx=p?p.x:c.x}
  for(const p of G)if(!p.para)passo(p,dt);
}
export function posiciona(){G.length=0;por.clear();te=0;tickGente(.01);for(const p of G)if(p.tipo==='guarda'&&!p.y){const[s,x,z]=POSTOS[p.i%POSTOS.length];Object.assign(p,{x,z,cam:[],lug:{s,x,z,rot:0,pose:'para'}})}}
