/* Obra de reforma vista na cena: tapume, andaime, cones, dois operários, barra de tempo e a festa da entrega.
   A sala segue aberta: todo vão de porta fica livre. A malha da sala só é refeita na entrega. */
import*as T from'../lib/three.min.js';
import{N,PECAS,fixo}from'./arte.js';
import{S}from'./regras.js';import{SALAS,cela}from'./dados.js';
const LAR='#ff8a2b',ESC='#2c3444',CZ='#aab3c0',TAB='#d9a566',VAOS={recep:[2.95,6.9],visita:[14.7]};
/* retângulo do lugar e vãos de cada lado */
export function area(id){
  if(id[0]==='b'&&!SALAS[id]){const b=+id[1],l=Array.from({length:8},(_,i)=>cela(b*8+i)),xs=l.map(o=>o.x),o=l[0];return{x0:Math.min(...xs)-1.6,x1:Math.max(...xs)+1.6,z0:o.z0,z1:o.z1,frente:o.cima?1:-1,vaos:xs.map(x=>x+.6),meio:.8,b,tras:[],oeste:[]}}
  const d=SALAS[id];return{x0:d.x0,x1:d.x1,z0:d.z0,z1:d.z1,frente:d.cima||d.H<-20?1:-1,vaos:[d.porta],meio:1.15,tras:VAOS[id]||[],oeste:id==='plantacao'?[0]:[],aberta:id==='cantina'}}
/* tapumes: [x, z, giro, largura], de costas para a sala */
export function tapumes(id){
  const a=area(id),l=[],F=.2;const lado=(p0,p1,vaos,meio,f)=>{const v=vaos.filter(q=>q>p0&&q<p1).sort((q,r)=>q-r),ks=[p0,...v.flatMap(q=>[q-meio,q+meio]),p1];for(let i=0;i<ks.length;i+=2){const L=ks[i+1]-ks[i];if(L<.45)continue;const n=Math.max(1,Math.round(L/1.45));for(let j=0;j<n;j++)f(ks[i]+L*(j+.5)/n,L/n-.06)}};
  const fz=a.frente>0?a.z1:a.z0,tz=a.frente>0?a.z0:a.z1;if(!a.aberta)lado(a.x0,a.x1,a.vaos,a.meio,(x,w)=>l.push([x,fz+F*a.frente,a.frente>0?0:Math.PI,w]));lado(a.x0,a.x1,a.tras,1.1,(x,w)=>l.push([x,tz-F*a.frente,a.frente>0?Math.PI:0,w]));
  lado(a.z0,a.z1,a.oeste,1.6,(z,w)=>l.push([a.x0-F,z,-Math.PI/2,w]));lado(a.z0,a.z1,[],1,(z,w)=>l.push([a.x1+F,z,Math.PI/2,w]));return l}
/* andaime, cones e material numa malha só */
function malhaObra(id){
  const a=area(id),m=N(),bl=a.b!=null,longe=a.vaos[0]<(a.x0+a.x1)/2?1:-1,fz=a.frente>0?a.z1:a.z0,z=bl?(a.frente>0?a.z0:a.z1):fz,x=bl?(a.x0+a.x1)/2:longe>0?a.x1-1.35:a.x0+1.35;
  for(const e of[-1,1])for(const f of[-1,1])m.cx(.08,2.9,.08,LAR,x+e*1,1.45,z+f*.42,0);for(const f of[-1,1])m.cx(2.7,.05,.05,CZ,x,1,z+f*.42,0,0,0,.72*f).cx(2.1,.06,.06,LAR,x,2.55,z+f*.42,0).cx(2.1,.06,.06,LAR,x,2.88,z+f*.42,0);
  for(let i=0;i<3;i++)m.cx(2.2,.06,.27,i%2?'#c08a50':TAB,x,1.72,z-.29+i*.29,0);m.cl(.13,.11,.24,'#3aa7e8',x+.8,1.87,z+.2,8).cl(.12,.12,.02,'#ffffff',x+.8,2,z+.2,8);
  const cone=(x,z)=>m.cx(.44,.05,.44,ESC,x,.03,z,0).co(.17,.6,LAR,x,.34,z,0,0,8).cl(.115,.135,.12,'#ffffff',x,.32,z,8);
  for(const e of[a.x0+.3,a.x1-.3])if(bl||Math.abs(e-a.vaos[0])>2)cone(e,fz+a.frente*.6);if(!bl){cone(a.vaos[0]-1.35,fz+a.frente*.6);cone(a.vaos[0]+1.35,fz+a.frente*.6)}
  /* pilha de tábuas e sacos, encostada no canto de dentro */
  const px=longe>0?a.x1-1.1:a.x0+1.1,pz=fz-a.frente*(bl?-.75:.6);if(!bl){for(let i=0;i<4;i++)m.cx(1.5,.09,.24,i%2?TAB:'#c08a50',px,.06+i*.1,pz+(i%2)*.06,0,i*.05);for(let i=0;i<3;i++)m.cx(.5,.2,.34,'#e8e2d4',px-longe*1.2,.12+i*.19,pz,.05,i*.3)}
  const g=new T.Group();g.add(m.malha(fixo));return{g,x,z,cx:(a.x0+a.x1)/2,a,longe,fz}}
let P=null;const lista=new Map();export const OPERARIOS=[];
export const conta=()=>({obras:lista.size,operarios:OPERARIOS.length});
/* mundo.js empresta a cena e as partículas */
export function prepara(q){P=q;
  const g=N().cx(1,1.12,.06,'#ffffff',0,.6,0,0).cx(1,.2,.07,'#ffc61a',0,.98,0,0);for(let i=0;i<4;i++)g.cx(.12,.2,.075,ESC,-.36+i*.24,.98,0,0);for(const e of[-.36,.36])g.cx(.06,.5,.06,ESC,e,.25,-.1,0,0,.3);
  P.TAP=P.lote(g.geo(),230,fixo)}
function painel(){const c=document.createElement('canvas');c.width=256;c.height=72;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false}));o.renderOrder=6;let u='';
  o.pinta=(k,s)=>{const v=Math.round(k*50)+'|'+s;if(v===u)return;u=v;const g=c.getContext('2d');g.clearRect(0,0,256,72);g.fillStyle='#1b2a4a';g.beginPath();g.roundRect(2,2,252,68,22);g.fill();g.fillStyle='#ffffff30';g.beginPath();g.roundRect(18,22,150,28,14);g.fill();g.fillStyle='#ffc61a';g.beginPath();g.roundRect(18,22,Math.max(28,150*k),28,14);g.fill();g.fillStyle='#fff';g.font="34px 'Lilita One',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(s+'s',209,37);t.needsUpdate=true};return o}
function abre(o){const id=o.id,m=malhaObra(id),pl=painel();m.g.add(pl);pl.position.set(m.cx,3.6,m.fz);P.cena.add(m.g);const f=m.a.frente;
  const gente=[[m.x-.15,1.75,m.z,f>0?Math.PI:0],[m.a.b!=null?m.x+2.2:m.longe>0?m.a.x1-3:m.a.x0+3,0,m.a.b!=null?m.z-f*.75:m.fz+f*.72,m.a.b!=null?(f>0?0:Math.PI):f>0?Math.PI:0]].map(([x,y,z,rot],i)=>({id:900+i,k:'w'+id+i,tipo:'tecnico',pose:'trab',x,y,z,rot,fase:i*2,j:0,esc:1,ap:[(i*3+1)%6,i*2,0,i,0],cam:[],lug:{s:id,x,z},ds:0,v:0}));
  const c={id,m,pl,l:tapumes(id),gente,q:null,p:0};lista.set(id,c);OPERARIOS.push(...gente);P.sujo();return c}
const tiraGente=c=>{for(const p of c.gente){const i=OPERARIOS.indexOf(p);if(i>=0)OPERARIOS.splice(i,1)}};
function fecha(c){tiraGente(c);P.cena.remove(c.m.g);c.m.g.children[0].geometry.dispose();c.pl.material.map.dispose();c.pl.material.dispose();P.sujo()}
/* some sem festa: troca de prisão ou save novo */
export function limpa(){for(const c of lista.values())fecha(c);lista.clear()}
/* entrega: o tapume cai para fora e o brilho sobe em volta; tudo acaba em um segundo e meio */
export function entrega(id){let c=lista.get(id);if(!c)c=abre({id});if(c.q!=null)return;fecha(c);c.q=0;const a=c.m.a;P.poeira(a.x0,a.x1,a.z0,a.z1);P.solta(c.m.cx,1.8,(a.z0+a.z1)/2,50,P.festa,6)}
export function anda(dt,t){
  for(const o of S.rf){const c=lista.get(o.id);if(!c)abre(o);else if(c.q!=null){lista.delete(o.id);abre(o)}}
  const n=P.TAP;n.count=0;
  for(const c of lista.values()){const o=S.rf.find(r=>r.id===c.id);if(c.q==null&&!o){fecha(c);lista.delete(c.id);continue}
    if(c.q==null){const k=P.vista.d;c.pl.pinta(P.lim(1-o.t/o.T,0,1),Math.max(0,Math.ceil(o.t)));const s=P.lim(k*.075,2.6,7.5);c.pl.scale.set(s,s*.281,1);for(const p of c.gente)p.fase+=dt;if((c.p-=dt)<0){c.p=.35;const g=c.gente[c.gente[0].fase%2>1?1:0];P.po(g.x,g.y+.5,g.z,'#eadcc0',.75);if(k<60)P.solta(g.x,g.y+1.1,g.z+.2,1,['#ffd52e','#ffffff'],1.6)}}
    else{c.q+=dt;if(c.q>1.4){lista.delete(c.id);continue}if((c.p-=dt)<0&&c.q<.9){c.p=.12;const q=c.l[Math.random()*c.l.length|0];P.solta(q[0],.4,q[1],3,['#ffd52e','#ffffff'],5)}}
    c.l.forEach(([x,z,r,w],i)=>{const u=c.q==null?0:P.lim((c.q-(i%5)*.05)/.55,0,1),s=c.q>1.05?P.lim((1.4-c.q)/.35,0,1):1;P.poe(n,x,.02,z,r,u*u*1.5,w*s,s,i%2?'#ffffff':LAR)})}
  P.fecha(n)}
