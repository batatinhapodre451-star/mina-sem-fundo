/* Modelos 3D: tudo montado com formas simples, juntadas por peça para pesar pouco. */
import*as T from'../lib/three.min.js';
import{LINHAS,ETAPAS,SALAS,COLECAO,XI,XF,ALT}from'./dados.js';
import{S,it,marcos,lim}from'./regras.js';
import{MESAS,SOFAS,FLIPER}from'./gente.js';
const cor=new T.Color(),m4=new T.Matrix4(),e3=new T.Euler(),q4=new T.Quaternion();
const guard={};const geo=(k,f)=>guard[k]||(guard[k]=(g=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');if(g.groups)g.clearGroups();return g})(f()));
export const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.04});
export const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.6});
/* junta várias formas coloridas numa peça só */
export class Monta{
  constructor(){this.g=[]}
  poe(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
    const n=g.clone(),k=n.attributes.position.count,a=new Float32Array(k*3);cor.set(c);for(let i=0;i<k;i++){a[i*3]=cor.r;a[i*3+1]=cor.g;a[i*3+2]=cor.b}n.setAttribute('color',new T.BufferAttribute(a,3));
    m4.compose(new T.Vector3(x,y,z),q4.setFromEuler(e3.set(rx,ry,rz)),new T.Vector3(sx,sy,sz));n.applyMatrix4(m4);this.g.push(n);return this}
  cx(w,h,d,c,x,y,z,r=.1,ry=0,rx=0,rz=0){r=Math.min(r,w/2.05,h/2.05,d/2.05);return this.poe(r<.02?geo(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d)):geo(`r${w},${h},${d},${r}`,()=>new T.RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z,rx,ry,rz)}
  cl(a,b,h,c,x,y,z,s=16,rx=0,rz=0){return this.poe(geo(`c${a},${b},${h},${s}`,()=>new T.CylinderGeometry(a,b,h,s)),c,x,y,z,rx,0,rz)}
  es(r,c,x,y,z,sx=1,sy=sx,sz=sx){return this.poe(geo('s'+r,()=>new T.SphereGeometry(r,12,8)),c,x,y,z,0,0,0,sx,sy,sz)}
  an(r,t,c,x,y,z,rx=0,ry=0,rz=0){return this.poe(geo(`t${r},${t}`,()=>new T.TorusGeometry(r,t,8,20)),c,x,y,z,rx,ry,rz)}
  co(r,h,c,x,y,z,rx=0,rz=0,s=14){return this.poe(geo(`k${r},${h},${s}`,()=>new T.ConeGeometry(r,h,s)),c,x,y,z,rx,0,rz)}
  geo(){return this.g.length?T.mergeGeometries(this.g):null}
  malha(m=mat,som=true){const g=this.geo();if(!g)return new T.Group();const o=new T.Mesh(g,m);o.castShadow=som;o.receiveShadow=true;return o}
}
export const N=()=>new Monta();
export const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t};
const grao=(g,w,h,n,a=.1)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'60,45,30'},${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}};
/* pisos e paredes com textura */
const TIJ=[['#3f86c9','#4a92d4','#397dbd','#4389cc'],['#d9826a','#e08d74','#cf7760','#dc8770'],['#5ba58a','#66b096','#529b80','#60aa90']];
let tij=0;
const PISO={
  fabrica:g=>{g.fillStyle='#d8ccb7';g.fillRect(0,0,256,256);g.fillStyle='#cec1aa';g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);g.strokeStyle='#b5a78e';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);grao(g,256,256,1400,.16)},
  xadrez:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#f7f3ea':'#86c7a0';g.fillRect(x*64,y*64,64,64);g.fillStyle='#ffffff2a';g.fillRect(x*64,y*64,64,5)}grao(g,256,256,500,.08)},
  tapete:g=>{g.fillStyle='#d8705f';g.fillRect(0,0,256,256);g.fillStyle='#e58a72';for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x+y)%2){g.beginPath();g.arc(x*32+16,y*32+16,7,0,7);g.fill()}grao(g,256,256,4000,.14)},
  taco:g=>{for(let y=0;y<8;y++)for(let x=-1;x<4;x++){g.fillStyle=['#b98350','#c48e59','#ad7846','#bd8853'][(x*3+y*5+12)%4];g.fillRect(x*85+(y%2)*42,y*32,84,31);g.fillStyle='#0001';for(let i=0;i<4;i++)g.fillRect(x*85+(y%2)*42,y*32+Math.random()*30,84,1)}grao(g,256,256,600,.1)},
  cimento:g=>{g.fillStyle='#a9adb0';g.fillRect(0,0,256,256);grao(g,256,256,3500,.2);g.strokeStyle='#8a8e92';g.lineWidth=3;g.strokeRect(0,0,256,256)},
  grama:g=>{g.fillStyle='#78b95c';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=['#6bab50','#86c668','#72b257'][i%3];g.fillRect(Math.random()*256,Math.random()*256,2,5)}},
  rua:g=>{g.fillStyle='#575d67';g.fillRect(0,0,256,256);grao(g,256,256,4500,.13);g.fillStyle='#f0e6c8';g.fillRect(20,122,130,11)},
  calcada:g=>{g.fillStyle='#c9c5bc';g.fillRect(0,0,256,256);g.strokeStyle='#aaa598';g.lineWidth=4;g.strokeRect(0,0,128,128);g.strokeRect(128,0,128,128);g.strokeRect(0,128,128,128);g.strokeRect(128,128,128,128);grao(g,256,256,1500,.14)},
  areia:g=>{g.fillStyle='#ecd9a4';g.fillRect(0,0,256,256);grao(g,256,256,4000,.2);g.strokeStyle='#dcc68c';g.lineWidth=4;for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,20+i*42);g.bezierCurveTo(80,i*42,170,44+i*42,256,20+i*42);g.stroke()}},
  neve:g=>{g.fillStyle='#eef4fa';g.fillRect(0,0,256,256);for(let i=0;i<500;i++){g.fillStyle=i%2?'#dfe9f4':'#fff';g.beginPath();g.arc(Math.random()*256,Math.random()*256,1+Math.random()*5,0,7);g.fill()}},
  lua:g=>{g.fillStyle='#9a9caa';g.fillRect(0,0,256,256);grao(g,256,256,3000,.2);for(let i=0;i<9;i++){const x=Math.random()*220+18,y=Math.random()*220+18,r=6+Math.random()*16;g.fillStyle='#858795';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#a9abb8';g.beginPath();g.arc(x+2,y+2,r*.75,0,7);g.fill()}},
  tijolo:g=>{g.fillStyle='#e6dac4';g.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){g.fillStyle=TIJ[tij][(x*2+y+6)%4];g.fillRect(x*64+(y%2)*32+2,y*32+2,60,28);g.fillStyle='#ffffff22';g.fillRect(x*64+(y%2)*32+2,y*32+2,60,4)}grao(g,256,256,900,.12)}};
const _pm={};
export function piso(n,x0,x1,z0,z1,y=0,l=4){const w=x1-x0,d=z1-z0,k=n+w+d;const m=_pm[k]||(_pm[k]=new T.MeshStandardMaterial({map:tex(256,256,PISO[n],w/l,d/l),roughness:.75}));const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,y,(z0+z1)/2);o.receiveShadow=true;return o}

/* ---------- brinquedos ---------- */
const BR='#ffffff';
export const BRINQ=[
  c=>{const a=c?'#ffd21f':BR,b=c?'#ff7a1c':BR,m=N().es(.42,a,0,.34,0,1.25,.85,1).es(.29,a,.26,.84,0).co(.17,.36,a,-.52,.55,0,0,.9).es(.14,b,.55,.79,0,1.1,.5,1.1);for(const k of[-1,1]){m.es(.22,c?'#f5bd0a':BR,-.06,.4,k*.38,1.2,.7,.4);if(c)m.es(.06,'#16181d',.46,.93,k*.13)}return m},
  c=>{const m=N().cx(1.2,.36,.66,c?'#e8425a':BR,0,.36,0,.12).cx(.62,.34,.56,c?'#e8425a':BR,-.06,.68,0,.12);if(c)m.cx(.64,.2,.58,'#bfeaff',-.06,.69,0,.04).cx(.3,.2,.6,'#bfeaff',-.06,.7,0,.04).cx(1.22,.08,.2,'#fff',0,.4,0,.02).es(.08,'#fff6b0',.6,.4,.2).es(.08,'#fff6b0',.6,.4,-.2);for(const x of[-.36,.36])for(const z of[-.32,.32]){m.cl(.19,.19,.14,c?'#22252d':BR,x,.2,z,14,Math.PI/2);if(c)m.cl(.09,.09,.16,'#d8dee6',x,.2,z,10,Math.PI/2)}return m},
  c=>{const a=c?'#3bc4c4':BR,b=c?'#ffd52e':BR,m=N().cx(.6,.5,.44,a,0,.5,0,.1).cx(.5,.4,.42,b,0,.98,0,.1).cl(.03,.03,.2,c?'#5b6472':BR,0,1.26,0,8).es(.07,c?'#e8425a':BR,0,1.38,0);for(const k of[-1,1]){m.cx(.18,.28,.24,c?'#5b6472':BR,k*.16,.14,0,.05).cx(.14,.42,.18,b,k*.4,.52,0,.06);if(c)m.cl(.07,.07,.05,'#16181d',k*.11,1,.21,10,Math.PI/2)}if(c)m.cx(.3,.16,.04,'#e8425a',0,.54,.22,.02);return m},
  c=>{const p=c?'#ffd9b8':BR,v=c?'#f06aa0':BR,m=N().co(.44,.75,v,0,.4,0).cx(.36,.3,.3,v,0,.72,0,.08).es(.27,p,0,1.08,0).cx(.6,.2,.56,c?'#6d3c1c':BR,0,1.24,-.03,.1).cx(.6,.5,.18,c?'#6d3c1c':BR,0,1.04,-.22,.07);for(const k of[-1,1]){m.cx(.1,.36,.12,p,k*.3,.66,0,.04,0,0,k*.5);if(c)m.es(.045,'#16181d',k*.1,1.1,.25)}if(c)m.cx(.26,.12,.1,'#ffd52e',.2,1.36,.12,.03);return m},
  c=>{const v=c?'#35b56a':BR,e=c?'#22252d':BR,m=N().cx(1.2,.16,.6,e,0,.28,0,.04).cl(.27,.27,.75,v,.18,.6,0,14,0,Math.PI/2).cx(.42,.68,.6,c?'#e8425a':BR,-.38,.7,0,.06).cx(.52,.1,.7,c?'#ffd52e':BR,-.38,1.08,0,.03).cl(.1,.07,.32,e,.38,.98,0,10);for(const x of[-.4,0,.4])for(const z of[-.3,.3])m.cl(.17,.17,.1,c?'#ffc61a':BR,x,.18,z,12,Math.PI/2);return m},
  c=>{const m=N().cl(.27,.3,.8,c?'#f4f6fa':BR,0,.66,0,14).co(.27,.42,c?'#ff8a2b':BR,0,1.27,0).cl(.2,.27,.14,c?'#5b6472':BR,0,.2,0,12);for(let i=0;i<3;i++){const a=i*2.1;m.cx(.34,.42,.08,c?'#ff8a2b':BR,Math.cos(a)*.35,.34,-Math.sin(a)*.35,.03,a)}if(c)m.cl(.12,.12,.06,'#3aa7e8',0,.85,.27,12,Math.PI/2);return m},
  c=>{const v=c?'#5fb040':BR,m=N().es(.4,v,-.08,.55,0,1.15,.95,.85).es(.2,v,.3,.95,0,1,1.4,.9).cx(.46,.28,.32,v,.48,1.18,0,.1).co(.2,.7,v,-.6,.5,0,0,1.2);for(const x of[-.3,.16])for(const z of[-.2,.2])m.cl(.12,.14,.36,v,x,.18,z,10);for(let i=0;i<4;i++)m.co(.1,.2,c?'#ffc61a':BR,-.42+i*.2,.95+(i===1||i===2?.05:-.03),0,0,0,6);if(c)for(const k of[-1,1])m.es(.05,'#16181d',.52,1.26,k*.15);return m},
  c=>{const v=c?'#2bb8c4':BR,e=c?'#2c3444':BR,m=N().cx(.6,.24,.5,v,0,.62,0,.1).es(.13,c?'#ffd52e':BR,.3,.56,0);for(const x of[-1,1])for(const z of[-1,1]){m.cx(.46,.07,.07,e,x*.36,.68,z*.32,.02,-x*z*.7).cl(.24,.24,.03,c?'#cfeff3':BR,x*.52,.8,z*.46,14).cl(.05,.05,.16,e,x*.52,.73,z*.46,8)}for(const z of[-.2,.2])m.cx(.6,.05,.05,e,0,.3,z,0).cx(.05,.28,.05,e,.18,.42,z,0).cx(.05,.28,.05,e,-.18,.42,z,0);return m},
  c=>{const m=N().cl(.68,.5,.16,c?'#c94fd8':BR,0,.5,0,20).cl(.4,.68,.16,c?'#e08bea':BR,0,.65,0,20).es(.36,c?'#a8f0ff':BR,0,.74,0,1,.85,1).cl(.36,.24,.12,c?'#5b3a78':BR,0,.38,0,16);if(c)for(let i=0;i<8;i++)m.es(.06,'#ffd52e',Math.cos(i*.785)*.6,.56,Math.sin(i*.785)*.6);return m}];
export const BLOCO=()=>N().cx(.72,.62,.72,'#ffffff',0,.33,0,.1);
export const PRESENTE=()=>{const m=N().cx(.86,.7,.86,'#ffffff',0,.35,0,.05).cx(.9,.72,.17,'#ffe9b0',0,.36,0,.02).cx(.17,.72,.9,'#ffe9b0',0,.36,0,.02);for(const k of[-1,1])m.an(.13,.045,'#ffe9b0',k*.13,.8,0,.3);return m};

/* ---------- esteira ---------- */
export const texEsteira=()=>tex(128,128,g=>{g.fillStyle='#343a46';g.fillRect(0,0,128,128);g.fillStyle='#424a59';g.fillRect(0,0,9,128);g.fillStyle='#2b303a';g.fillRect(9,0,4,128);g.strokeStyle='#ffd52e';g.lineWidth=8;g.beginPath();g.moveTo(76,40);g.lineTo(50,64);g.lineTo(76,88);g.stroke()});
/* tira de L metros ao longo de -x; larg é a largura */
export function esteira(x0,z0,x1,z1,larg,cor,t){
  const g=new T.Group(),L=Math.hypot(x1-x0,z1-z0),m=N(),p=N(),tx=t.clone();tx.repeat.set(L/1.3,larg/1.5);tx.needsUpdate=true;
  const f=new T.Mesh(new T.PlaneGeometry(L,larg),new T.MeshStandardMaterial({map:tx,roughness:.8}));f.rotation.x=-Math.PI/2;f.position.y=.92;f.receiveShadow=true;g.add(f);
  m.cx(L,.14,larg,'#262b35',0,.83,0,0);for(const s of[-1,1]){m.cx(L,.36,.16,cor,0,.82,s*(larg/2+.06),.05);for(let x=-L/2+.4;x<L/2;x+=2)p.cl(.09,.12,.66,'#97a1b0',x,.33,s*(larg/2-.05),10)}
  g.add(m.malha(),p.malha(metal));g.position.set((x0+x1)/2,0,(z0+z1)/2);g.rotation.y=Math.atan2(z1-z0,-(x1-x0));g.userData.tx=tx;return g;
}
/* ---------- máquinas: o porte muda nos marcos 10, 25, 50 e 100 ---------- */
export const porte=l=>l>=100?4:l>=50?3:l>=25?2:l>=10?1:0;
const CM=[['#d9566a','#e8425a','#e02f4b','#c81f3c','#a8142f'],['#e39a55','#ff8a2b','#fa7a14','#ea6605','#c94f00'],['#63aed6','#3aa7e8','#1f95dd','#107fc6','#0a66a6'],['#a084cf','#8a5be0','#7845d4','#6530c0','#5120a3']];
export function maquina(k,p){
  const g=new T.Group(),m=N(),b=N(),c=CM[k][p],h=2.25+p*.14,det=p>=3?'#ffc61a':p>=1?'#f4ead6':'#cfd4dc',esc='#2c3444',an={},lado=p===0?'#c08a55':p<3?'#aeb8c6':p===3?'#ffc61a':'#20263a';
  /* madeira até o 10, ferro, ouro no 50 e neon no 100 */
  for(const s of[-1,1]){m.cx(2.3,h,.5,lado,0,h/2,s*1.18,.13);if(p===0)for(let i=0;i<3;i++)m.cx(2.32,.05,.52,'#8f6237',0,.55+i*.55,s*1.18,0);if(p===1||p===2)for(const x of[-.95,.95])for(const y of[.45,h-.45])m.es(.07,'#6d7788',x,y,s*1.44);m.cx(2.42,.22,.62,esc,0,.11,s*1.18,.05);if(p>=1)m.cx(2.36,.16,.54,det,0,h*.62,s*1.18,.04)}
  m.cx(2.4,.75,2.9,c,0,h,0,.16);if(p>=2)m.cx(2.5,.16,3,det,0,h-.36,0,.05);
  for(const s of[-1,1])m.cx(.05,.7,1.75,'#1b212d',s*1.17,1.42,0,.02);
  /* painel do operador */
  m.cx(.85,.5,.12,'#1b2a4a',.55,1.25,1.46,.05,0,-.25);for(let i=0;i<3;i++)m.es(.06,['#4fe08a','#ffd52e','#ff6a5a'][i],.32+i*.22,1.28,1.54);
  if(k===0){const e=N().cl(.36,.36,1.3,'#ffffff',0,0,0,18).cl(.7,.7,.32,p>=3?'#ffc61a':'#ffd52e',0,.7,0,20);an.pistao=e.malha(metal);an.pistao.position.y=h+.9;g.add(an.pistao);for(const s of[-1,1])b.cl(.1,.1,1.5+p*.1,'#ffffff',s*.85,h+1,0,10);m.cx(2.1,.22,.8,esc,0,h+1.8+p*.05,0,.08)}
  if(k===1){for(let i=0;i<(p>=2?2:1);i++)m.cl(.22,.28,1.5+p*.12,esc,.5-i*.9,h+1.05,-.7,14).cl(.29,.29,.16,det,.5-i*.9,h+1.75+p*.06,-.7,14);an.fumo=[.5,h+1.95+p*.12,-.7];an.brilho=new T.Mesh(new T.PlaneGeometry(.8,.62),new T.MeshBasicMaterial({color:'#ff9a2e'}));an.brilho.position.set(-.55,1.3,1.445);g.add(an.brilho);m.cx(.96,.78,.06,esc,-.55,1.3,1.42,.04)}
  if(k===2){['#ffd21f','#e8425a','#35b56a',...(p>=2?['#7d55d8']:[])].forEach((q,i,a)=>{const x=(i-(a.length-1)/2)*.62;m.cl(.26,.26,.9+p*.06,q,x,h+.8,0,16);b.cl(.29,.29,.1,'#ffffff',x,h+1.28+p*.03,0,16);b.cl(.05,.05,.5,'#ffffff',x,h+1.4,.0,8)});an.leque=N().cx(1.1,.05,.16,'#dfe6ee',0,0,0,.02).cx(.16,.05,1.1,'#dfe6ee',0,0,0,.02).malha();an.leque.position.set(-.55,1.32,1.5);an.leque.rotation.x=Math.PI/2;an.leque.scale.setScalar(.62);g.add(an.leque);m.cl(.4,.4,.08,esc,-.55,1.32,1.44,18,Math.PI/2)}
  if(k===3){m.cx(1.15,.75,1.15,'#d9a566',0,h+.75,0,.03).cx(1.18,.77,.18,'#f4ead6',0,h+.76,0,.02);for(let i=0;i<p;i++)m.cx(.42,.4,.42,['#e8425a','#35b56a','#3aa7e8','#ffc61a'][i],-.9+(i%2)*1.8,h+.56,-.8+(i>1)*1.6,.03);m.cl(.32,.32,.5,'#ff7ab0',-.55,1.3,1.5,16,0,Math.PI/2)}
  if(p>=4){const ne=N();for(const s of[-1,1])for(const y of[.35,1,1.65])ne.cx(2.34,.07,.54,'#ffffff',0,y,s*1.18,0);const nn=new T.Mesh(ne.geo(),new T.MeshBasicMaterial({color:['#ff5f8f','#ffb03a','#4fe3ff','#c58bff'][k]}));g.add(nn);an.neon=nn}
  if(p>=4){an.giro=N().cl(.16,.16,.22,'#ff5a3a',0,0,0,12).cx(.34,.1,.1,'#fff2c0',0,0,0,.02).malha();an.giro.position.set(.95,h+.52,1.1);g.add(an.giro)}
  if(p>=3)for(const s of[-1,1])b.cl(.07,.07,2.9,'#ffffff',s*1.05,h+.44,0,10,Math.PI/2);
  g.add(m.malha(),b.malha(metal));g.userData=an;return g;
}
export function alimentador(cor){const g=new T.Group(),m=N(),b=N();for(const a of[-.75,.75])for(const z of[-1,1])b.cl(.08,.08,3,'#ffffff',a,1.5,z,10);m.cx(1.9,.8,2.5,'#35b56a',0,3,0,.16).cl(1.05,.5,.95,'#ffd52e',0,3.85,0,20).cl(.34,.34,.6,'#2c3444',0,2.4,0,14).cx(1.94,.14,2.54,cor,0,2.75,0,.04);g.add(m.malha(),b.malha(metal));return g}

/* ---------- salas ---------- */
const PAREDE=1.05;
export function salaVazia(s){const d=SALAS[s],g=new T.Group(),m=N(),w=d.x1-d.x0,l=d.z1-d.z0,x=(d.x0+d.x1)/2,z=(d.z0+d.z1)/2;const n=6;
  for(const[a,b,c,e]of[[x,d.z0+.2,w,.22],[x,d.z1-.2,w,.22],[d.x0+.2,z,.22,l],[d.x1-.2,z,.22,l]])for(let i=0;i<n;i++){const hz=c>e,t=(i+.5)/n-.5;m.cx(hz?c/n*.55:.22,.03,hz?.22:e/n*.55,i%2?'#ffd52e':'#ffffff',a+(hz?t*c:0),.03,b+(hz?0:t*e),0)}
  for(let i=0;i<4;i++)m.cx(.9,.8,.9,'#c98f4e',x-1.6+i%2,.4+(i>1)*.0,z-.6+(i>>1)*1.1,.04,.2*i);m.cl(.06,.06,1.2,'#8d96a6',x+1.3,.6,z+.4,8).cx(1.1,.6,.08,'#ffd52e',x+1.3,1.3,z+.4,.03,.6);g.add(m.malha());return g}
const ESTANTE=['#e8425a','#2f8fe0','#ffc61a','#35b56a'];
export function sala(s){
  const d=SALAS[s],g=new T.Group(),m=N(),b=N(),an={},H=PAREDE,W='#f4ead6',lat=d.x0>9,[px,pz]=d.porta;
  g.add(piso({refeit:'xadrez',descanso:'tapete',escrit:'taco',trofeus:'tapete'}[s]||'cimento',d.x0,d.x1,d.z0,d.z1,.015,s==='refeit'?4:3.4));
  const mur=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);if(L<.1)return;const hz=z0===z1,X=(x0+x1)/2,Z=(z0+z1)/2;m.cx(hz?L+.2:.2,H,hz?.2:L+.2,W,X,H/2,Z,0).cx(hz?L+.26:.28,.12,hz?.28:L+.26,d.cor,X,H+.04,Z,.03)};
  if(lat){mur(d.x0,d.z0,d.x0,pz-.9);mur(d.x0,pz+.9,d.x0,d.z1);mur(d.x0,d.z0,d.x1,d.z0);mur(d.x0,d.z1,d.x1,d.z1)}else{mur(d.x0,d.z0,px-.9,d.z0);mur(px+.9,d.z0,d.x1,d.z0);mur(d.x0,d.z0,d.x0,d.z1);mur(d.x1,d.z0,d.x1,d.z1)}
  const planta=(x,z)=>m.cl(.26,.2,.45,'#e07a4a',x,.23,z,12).es(.38,'#3f9a4a',x,.8,z,1,1.2,1).es(.24,'#57b85c',x+.2,1.1,z+.1);
  if(s==='refeit'){
    m.cx(8.4,1,.9,'#f7f3ea',14.8,.5,-11.75,.06).cx(8.5,.1,1.05,'#35b56a',14.8,1.04,-11.75,.03);const n=it('cozinha');b.cx(1.4,1.05,.7,'#ffffff',12,.52,-12.6,.05).cx(1.4,1.9,.8,'#ffffff',18.6,.95,-12.55,.08);m.cl(.32,.32,.35,'#e8425a',11.8,1.25,-12.6,14).cl(.26,.26,.25,'#3aa7e8',12.4,1.2,-12.6,14);an.fumo=[12,1.5,-12.6];
    for(let i=0;i<Math.min(8,2+n);i++){const x=11.6+i*.95;m.cl(.24,.2,.07,'#ffffff',x,1.13,-11.65,14).es(.15,['#e8a23a','#7cc36a','#d9566a','#f5e6c0'][i%4],x,1.2,-11.65,1,.6,1)}if(n>=5)b.cx(2,.3,.9,'#ffffff',12,2.4,-12.6,.06).cx(.5,.9,.5,'#ffffff',12,2.9,-12.6,.04);
    MESAS.forEach(([x,z],i)=>{if(i>=it('mesas'))return;m.cx(2,.1,.95,'#ffffff',x,.78,z,.05).cx(2.04,.06,.99,'#e8425a',x,.72,z,.03).cl(.1,.16,.7,'#5b6472',x,.36,z,10);for(const k of[-1,1]){m.cx(1.9,.1,.42,'#e9a23b',x,.44,z+k*.86,.04);for(const q of[-.7,.7])m.cx(.1,.4,.3,'#5b6472',x+q,.2,z+k*.86,0)}m.cl(.07,.07,.2,'#d62718',x,.92,z,8)});planta(19.3,-6.3);
  }
  if(s==='descanso'){
    SOFAS.forEach(([x,z,r],i)=>{if(i>=it('sofas'))return;const c=['#3aa7e8','#ffc61a','#35b56a','#8a5be0'][i],k=r?1:-1;m.cx(2.6,.42,.85,c,x,.3,z,.12).cx(2.6,.75,.28,c,x,.62,z+k*.36,.1);for(const q of[-1.25,1.25])m.cx(.26,.62,.88,c,x+q,.4,z,.1)});
    m.cx(1.5,.09,.7,'#b98350',13.4,.42,-1.5,.04).cx(.1,.4,.5,'#8a5f38',12.9,.2,-1.5,0).cx(.1,.4,.5,'#8a5f38',13.9,.2,-1.5,0).cl(.1,.08,.16,'#fff',13.2,.54,-1.4,8).cx(.4,.05,.3,'#e8425a',13.8,.49,-1.6,0);
    FLIPER.forEach(([x,z],i)=>{if(i>=it('jogos'))return;const c=['#e8425a','#3aa7e8','#ffc61a','#35b56a','#8a5be0','#ff8a2b'][i],r=0;m.poe(geo('ar',()=>new T.RoundedBoxGeometry(.8,1.7,.7,2,.08)),c,x,.85,z,0,r,0);const dx=Math.sin(r),dz=Math.cos(r);const t=new T.Mesh(new T.PlaneGeometry(.6,.5),new T.MeshBasicMaterial({color:['#8ef0ff','#ffe98a','#ffa8d8'][i%3]}));t.position.set(x+dx*.36,1.25,z+dz*.36);t.rotation.y=r;g.add(t);m.cx(.7,.1,.3,'#1b2a4a',x+dx*.42,.86,z+dz*.42,.03,r)});planta(10.3,-4.3);planta(19.4,-4.4);
  }
  if(s==='escrit'){
    const n=Math.min(6,1+it('gerente')+(it('vendas')>=5));for(let i=0;i<6;i++){if(i>=Math.max(3,n))continue;const x=11.6+(i%3)*2.9,z=i<3?2.75:5.35;m.cx(1.7,.09,.8,'#f7f3ea',x,.78,z+.75,.03).cx(.09,.74,.7,'#7d55d8',x-.78,.37,z+.75,0).cx(.09,.74,.7,'#7d55d8',x+.78,.37,z+.75,0).cx(.6,.42,.05,'#1b2a4a',x,1.1,z+.9,.02).cx(.1,.2,.1,'#1b2a4a',x,.88,z+.9,0).cx(.45,.03,.2,'#cfd4dc',x,.84,z+.55,0).cx(.5,.09,.5,'#2c3444',x,.45,z,.04).cx(.5,.6,.09,'#2c3444',x,.8,z-.25,.04);if(i%2)m.cx(.3,.14,.24,'#ffd52e',x+.6,.88,z+.7,.02)}
    planta(19.3,6.4);b.cx(.9,1.3,.5,'#ffffff',19.3,.65,2.2,.04);if(it('vendas')>=3)m.cl(.16,.24,.2,'#a8692c',19.3,1.4,2.2,10).cl(.24,.1,.35,'#ffc61a',19.3,1.65,2.2,12);
  }
  if(s==='almox'){
    const n=it('estoque');for(let r=0;r<4;r++){if(n<r*3+1)continue;const z=9.6+(r>1)*2.1,x=-.9+(r%2)*4.2;for(const a of[-1.8,1.8])for(const e of[-.4,.4])b.cx(.1,2.1,.1,'#ffffff',x+a,1.05,z+e,0);for(let y=0;y<3;y++){m.cx(3.7,.08,.95,'#ff8a2b',x,.35+y*.78,z,.02);const q=lim(n-r*3-y+1,0,4)|0;for(let i=0;i<q;i++)m.cx(.72,.56,.7,['#c98f4e','#d9a566','#b87f42'][(i+y)%3],x-1.35+i*.9,.68+y*.78,z,.03)}}
    m.cx(1.2,.12,1,'#b98350',-2.2,.1,6.7,.02);for(let i=0;i<4;i++)m.cx(.52,.45,.46,'#d9a566',-2.48+(i%2)*.56,.4,6.45+(i>>1)*.5,.03);
  }
  if(s==='energia'){
    const n=it('gerador'),t=1+Math.min(3,Math.floor(n/5));for(let i=0;i<t;i++){const z=7+i*1.65;m.cx(2.6,1.35,1.2,n>=12?'#f2a81e':'#f2c81e',-14.2,.85,z,.14).cx(2.7,.22,1.3,'#2c3444',-14.2,.12,z,.04).cx(.5,.7,.06,'#1b2a4a',-13.3,.95,z+.6,.02);b.cl(.12,.12,1.2,'#ffffff',-15.1,2,z,10);for(let j=0;j<4;j++)m.cx(.07,.7,.05,'#2c3444',-14.9+j*.24,.9,z+.61,0)}
    an.fumo=[-15.1,2.7,7];an.raio=[-14.2,2,7];b.cx(1.1,1.8,.5,'#ffffff',-11.2,.9,12.4,.05);m.cx(.5,.6,.05,'#e8425a',-11.2,1.2,12.12,.02);
    for(let i=0;i<it('solar');i++){const x=-12.1+(i%2)*1.2,z=7.4+(i>>1)*1.6;m.cx(1.1,.06,1.3,'#1f4f9a',x,.75,z,.01,0,-.5).cx(1.02,.03,.04,'#9fd0ff',x,.8,z,0,0,-.5).cx(.04,.03,1.2,'#9fd0ff',x,.79,z,0,0,-.5).cl(.05,.05,.7,'#8d96a6',x,.35,z,8)}
  }
  if(s==='oficina'){
    m.cx(4.6,.12,.9,'#b98350',-6.8,.9,7.35,.03);for(const x of[-8.9,-4.7])m.cx(.14,.88,.8,'#5b6472',x,.44,7.35,0);b.cl(.1,.1,.5,'#ffffff',-7.6,1.05,7.3,10,0,Math.PI/2).an(.16,.05,'#ffffff',-6.4,1,7.3,Math.PI/2);m.cx(.5,.35,.4,'#e8425a',-5.4,1.14,7.3,.05);for(let i=0;i<=it('manut');i++)m.cx(.85,1.5,.6,['#e8425a','#2f8fe0','#ffc61a'][i%3],-9+i*.9,.75,12.4,.05).cx(.6,.05,.03,'#fff',-9+i*.9,1.1,12.08,0);m.an(.42,.17,'#22252d',-4.7,.2,10.8,Math.PI/2).an(.42,.17,'#22252d',-4.7,.52,10.8,Math.PI/2);
  }
  if(s==='lab'){
    const n=it('labo');for(const z of[-12.1,-5.4])m.cx(7.6,.9,.9,'#f7f3ea',14.8,.45,z,.05).cx(7.7,.1,1,'#2bb8c4',14.8,.94,z,.03);
    for(let i=0;i<Math.min(8,2+n);i++){const x=11.5+i*.95,z=i%2?-5.4:-12.1;m.cl(.1,.24,.4,['#7df0c0','#ff9ad0','#8fd8ff','#ffe07a'][i%4],x,1.2,z,14).cl(.09,.09,.16,'#ffffff',x,1.45,z,10)}
    const R=.8+Math.min(6,n)*.06;an.orbe=new T.Mesh(new T.IcosahedronGeometry(R,1),new T.MeshStandardMaterial({color:'#7df0ff',emissive:'#2bb8c4',emissiveIntensity:.8,roughness:.2}));an.orbe.position.set(14.8,2,-8.7);g.add(an.orbe);m.cl(1.3,1.6,.5,'#2c3444',14.8,.25,-8.7,20).cl(1,1,.12,'#2bb8c4',14.8,.55,-8.7,20);for(const a of[0,2.1,4.2])b.cl(.07,.07,3,'#ffffff',14.8+Math.cos(a)*1.4,1.5,-8.7+Math.sin(a)*1.4,8);b.an(1.4,.07,'#ffffff',14.8,3,-8.7,Math.PI/2);
    for(let i=0;i<Math.min(4,1+(n/3|0));i++){m.cx(.8,1.8,.9,'#2c3444',19.2,.9,-11.4+i*1.4,.05);for(let y=0;y<4;y++)m.cx(.03,.08,.6,['#4fe08a','#ffd52e','#7df0ff'][(i+y)%3],18.78,.5+y*.35,-11.4+i*1.4,0)}
  }
  if(s==='forja'){
    const n=it('bancada');for(const z of[9.3]){m.cx(9.4,.14,1.3,'#b98350',-2.9,.95,z,.04);for(let i=0;i<4;i++)m.cx(.18,.9,1.1,'#5b6472',-7.2+i*2.9,.45,z,0)}
    for(let i=0;i<Math.min(5,2+(n/2|0));i++){const x=-7+i*2;BRINQ[i%9](true).g.forEach(q=>{const c=q.clone();c.applyMatrix4(new T.Matrix4().makeScale(.62,.62,.62));c.translate(x,1.02,9.3);m.g.push(c)})}
    m.cx(2.2,1.7,1.4,'#8b4a3a',-7.6,.85,12,.1).cx(1.1,.8,.1,'#2c3444',-7.6,.75,11.28,.03).cl(.4,.5,1.4,'#8b4a3a',-7.6,2.3,12.1,12);an.fumo=[-7.6,3.2,12.1];an.brasa=new T.Mesh(new T.PlaneGeometry(.9,.6),new T.MeshBasicMaterial({color:'#ff8a2b'}));an.brasa.position.set(-7.6,.75,11.22);an.brasa.rotation.y=Math.PI;g.add(an.brasa);
    m.cx(1,.35,.5,'#5b6472',-4.6,.95,12,.08).cx(.5,.7,.4,'#3c4556',-4.6,.45,12,.05);for(let i=0;i<4;i++)m.cx(.9,1.5,.5,ESTANTE[i],-2.4+i*1.5,.75,12.4,.05).cx(.7,.05,.03,'#fff',-2.4+i*1.5,1,12.13,0);
  }
  if(s==='trofeus'){
    COLECAO.forEach(([,c],i)=>{const x=11.4+(i%4)*2.5,z=-11.7+(i/4|0)*2.7,on=S.col[i];m.cx(1,.9,1,'#f7f3ea',x,.45,z,.06).cx(1.08,.1,1.08,'#7d55d8',x,.93,z,.03);if(on){BRINQ[i%9](false).g.forEach(q=>{const k=q.clone(),a=k.attributes.color,o=new T.Color('#ffc61a');for(let j=0;j<a.count;j++)a.setXYZ(j,o.r,o.g,o.b);k.applyMatrix4(new T.Matrix4().makeScale(.7,.7,.7));k.translate(x,1,z);b.g.push(k)})}else m.cx(.4,.5,.06,'#b9c0cc',x,1.25,z,.03)});
  }
  g.add(m.malha(),b.malha(metal));g.userData=an;return g;
}

/* ---------- prédio e rua ---------- */
/* parte de dentro: piso, paredes e muretas do andar */
export function predio(andar){
  const g=new T.Group(),m=N(),W='#f4ead6';tij=andar%3;
  g.add(piso(['fabrica','taco','cimento'][andar]||'fabrica',-20.5,20.3,-13.5,13.2,0,andar===1?6:4.4));
  const mt=l=>new T.MeshStandardMaterial({map:tex(256,256,PISO.tijolo,l/4.4,1.2),roughness:.8});
  const f=new T.Mesh(new T.BoxGeometry(41,5,.4),mt(41));f.position.set(-.1,2.5,-13.7);const e=new T.Mesh(new T.BoxGeometry(27,5,.4),mt(27));e.position.set(-20.6,2.5,-.2);e.rotation.y=Math.PI/2;for(const o of[f,e]){o.castShadow=o.receiveShadow=true;g.add(o)}
  m.cx(41.6,.34,.8,W,-.1,5.1,-13.7,.08).cx(.8,.34,27.4,W,-20.6,5.1,-.2,.08);
  const vd=new T.MeshStandardMaterial({color:'#a8def8',emissive:'#ffdf9a',emissiveIntensity:0,roughness:.15});g.userData.vidro=vd;
  const jan=(x,z,r)=>{const o=new T.Mesh(new T.PlaneGeometry(2.6,1.7),vd);o.position.set(x+(r?.24:0),3,z+(r?0:.24));o.rotation.y=r?Math.PI/2:0;g.add(o);m.cx(r?.12:2.9,.16,r?2.9:.12,W,x+(r?.24:0),3.92,z+(r?0:.24),.02).cx(r?.2:2.9,.16,r?2.9:.2,W,x+(r?.28:0),2.08,z+(r?0:.28),.02).cx(.12,1.8,.12,W,x+(r?.25:0),3,z+(r?0:.25),0);for(const s of[-1.38,1.38])m.cx(.14,1.9,.14,W,x+(r?.24:s),3,z+(r?s:.24),0)};
  for(const x of[-16,-11,-6,-1,4,14,18.4])jan(x,-13.7,0);for(let z=-10;z<12;z+=5)jan(-20.6,z,1);
  const mu=(x0,z0,x1,z1)=>{const hz=z0===z1,L=Math.abs(hz?x1-x0:z1-z0);m.cx(hz?L:.24,.95,hz?.24:L,W,(x0+x1)/2,.47,(z0+z1)/2,0).cx(hz?L+.1:.34,.14,hz?.34:L+.1,['#2f8fe0','#e8425a','#35b56a'][andar],(x0+x1)/2,1,(z0+z1)/2,.03)};
  mu(-20.6,13.2,-19.4,13.2);if(!andar){mu(-16.4,13.2,12.6,13.2);mu(15.4,13.2,20.3,13.2)}else mu(-16.4,13.2,20.3,13.2);mu(20.3,-13.5,20.3,13.2);
  if(!andar){for(const x of[12.6,15.4])m.cx(.5,3,.5,'#e8425a',x,1.5,13.2,.08);m.cx(3.7,.9,.4,'#ffd52e',14,3.2,13.2,.12);for(const x of[13.2,14.8])m.cx(.3,1,.9,'#2c3444',x,.5,11.6,.06).es(.1,'#4fe08a',x,1.08,11.6);
    m.cx(1.1,1.1,.6,'#f7f3ea',7.1,.55,9.2,.05).cl(.2,.2,.45,'#8fd8ff',6.4,1.1,6.05,12).cx(.45,.9,.45,'#f7f3ea',6.4,.45,6.05,.05)}
  else{/* escorregador que leva os presentes para a doca */m.cx(2.7,.2,6.4,'#e8425a',-18,-1.4,17,.05,0,.95).cx(.2,.7,6.4,'#ffc61a',-16.7,-1.15,17,.05,0,.95).cx(.2,.7,6.4,'#ffc61a',-19.3,-1.15,17,.05,0,.95);
    for(const[x,z]of[[12,10],[16,11],[18.6,8.6]])m.cl(.5,.4,.8,'#e07a4a',x,.4,z,12).es(.7,'#3f9a4a',x,1.4,z,1,1.2,1).es(.45,'#57b85c',x+.4,1.9,z+.2);
    for(let i=0;i<4;i++)m.cx(1,.85,1,'#d9a566',11.6+(i%2)*1.1,.42+(i>>1)*.86,5+(i%2)*.1,.04,i*.2)}
  /* elevador */
  m.cx(3.2,3.6,.5,'#5b6472',8,1.8,-13.4,.08).cx(2.4,2.9,.1,'#cfd8e4',8,1.45,-13.1,.03).cx(.07,2.9,.14,'#5b6472',8,1.45,-13.08,0).cx(1,.4,.12,'#1b2a4a',8,3.25,-13.1,.04).es(.09,'#4fe08a',7.7,3.25,-13).es(.09,'#ffd52e',8.3,3.25,-13);
  for(let p=0;p<3;p++)for(let i=0;i<14;i++)m.cx(.9,.02,.12,'#ffd52e',-17+i*1.6,.015,-6.5+p*5,0);
  for(let i=0;i<16;i++)for(const x of[6.6,9.35])m.cx(.12,.02,.9,'#ffd52e',x,.015,-12.4+i*1.6,0);
  g.add(m.malha());return g;
}
/* parte de fora, que muda com a cidade e desce quando você sobe de andar */
export function fora(cid,andar){
  const g=new T.Group(),m=N(),y0=-andar*ALT;
  g.add(piso(['grama','areia','neve','lua'][cid],-75,75,-75,75,-.06,7),piso('calcada',-60,60,13.3,16.4,-.02,3),piso('rua',-60,60,16.4,22.6,-.03,6.2),piso('calcada',-60,60,22.6,24.6,-.02,3));
  /* andares de baixo vistos por fora */
  for(let a=0;a<andar;a++){m.cx(41,ALT,27,['#5b97cf','#dd8a72'][a],-.1,a*ALT+ALT/2-.06,-.15,0).cx(41.5,.3,27.5,'#f4ead6',-.1,(a+1)*ALT-.25,-.15,.03);for(let x=-16;x<20;x+=4)if(x<-19||x>-15||1)m.cx(2.2,1.7,.12,'#a8def8',x,a*ALT+2.8,13.38,.02);for(let z=-10;z<12;z+=4)m.cx(.12,1.7,2.2,'#a8def8',20.45,a*ALT+2.8,z,.02)}
  const P=[[-24,-9,1.1],[-25,-2,.9],[-24,6,1.2],[-16,-17,1.1],[-7,-18,1.3],[3,-17,1],[12,-18,1.2],[21,-17,1],[25,-9,1.2],[24,-1,1],[25.5,7,1.1],[-30,12,1],[30,12,1.2],[-32,-14,1.4],[33,-15,1.3],[-11,27,1],[2,28,1.2],[16,27,1.1],[-26,28,1.2],[29,28,1]];
  const ARVORE=[(x,z,s)=>m.cl(.2*s,.3*s,1.5*s,'#8a5a34',x,.7*s,z,8).es(1.2*s,'#4a9e4a',x,2.2*s,z).es(.85*s,'#62b85a',x+.55*s,2.9*s,z+.2*s),
    (x,z,s)=>{for(let i=0;i<4;i++)m.cl(.16*s,.2*s,.95*s,'#a8743f',x+i*i*.05*s,.45*s+i*.9*s,z,8,0,-.06*i);for(let i=0;i<6;i++){const a=i*1.05;m.cx(1.9*s,.08,.5*s,i%2?'#4fae58':'#3f9a4a',x+.45*s+Math.cos(a)*.9*s,3.75*s,z-Math.sin(a)*.9*s,.03,a,0,-.28)}m.es(.16*s,'#7a4a2c',x+.55*s,3.5*s,z+.2)},
    (x,z,s)=>{m.cl(.2*s,.28*s,.9*s,'#7a5232',x,.4*s,z,8);for(let i=0;i<3;i++)m.co((1.35-i*.32)*s,1.4*s,i%2?'#3a7d62':'#33705a',x,(1.3+i*.85)*s,z).co((1-i*.26)*s,.55*s,'#ffffff',x,(1.85+i*.85)*s,z)},
    (x,z,s)=>m.es(.9*s,'#83859a',x,.3*s,z,1.2,.8,1).es(.5*s,'#a2a4b6',x+.8*s,.2*s,z+.5)][cid];for(const[x,z,s]of P)ARVORE(x,z,s);
  const TETO=cid===2?'#ffffff':null,casa=(x,z,w,h,d,c,t)=>{if(cid===3){m.es(w*.55,c,x,0,z,1,.9,1).cl(.8,.8,1.6,'#e4e8f2',x,.8,z+w*.5,14,Math.PI/2).cl(w*.56,w*.58,.5,t,x,.25,z,20);return}
    m.cx(w,h,d,c,x,h/2,z,.08).cx(w+.5,.4,d+.5,TETO||t,x,h+.15,z,.1);for(let i=0;i<Math.floor(w/1.7);i++)for(let y=1.4;y<h-.6;y+=2)m.cx(.8,1,.06,'#a8def8',x-w/2+1.1+i*1.7,y,z+d/2+.02,0)};
  casa(-34,-26,9,7,7,'#f3b562','#d9566a');casa(-19,-28,8,5,6,'#8fc9b5','#f4ead6');casa(-4,-29,10,8,7,'#e98f7a','#f4ead6');casa(12,-28,8,6,6,'#f7e3a0','#2f8fe0');casa(27,-27,9,9,7,'#b7a3dd','#f4ead6');casa(38,-6,7,6,9,'#8fc9e8','#e8425a');casa(-39,-2,7,5,9,'#f7e3a0','#35b56a');
  if(cid===1){g.add((()=>{const o=new T.Mesh(new T.PlaneGeometry(150,40),new T.MeshStandardMaterial({color:'#3fb8dc',roughness:.2}));o.rotation.x=-Math.PI/2;o.position.set(0,-.03,46);return o})());for(let i=0;i<7;i++){const x=-33+i*11;m.cl(.06,.06,2.4,'#f4ead6',x,1.2,26,8).co(1.5,.6,['#e8425a','#ffc61a','#3aa7e8'][i%3],x,2.5,26)}}
  if(cid===2)for(let i=0;i<4;i++){const x=-28+i*18,z=26.5;m.es(.8,'#ffffff',x,.6,z).es(.58,'#ffffff',x,1.6,z).es(.4,'#ffffff',x,2.35,z).co(.09,.5,'#ff8a2b',x,2.35,z+.5,Math.PI/2).cx(.7,.12,.7,'#e8425a',x,2,z,.04)}
  if(cid===3)m.es(7,'#3f8fe0',-46,14,-52).es(6.6,'#59b86a',-45,15,-50.4,.8,.7,.8);
  for(let x=-40;x<=40;x+=11)m.cl(.07,.1,4,'#5b6472',x,2,22.9,8).cx(.12,.1,1.2,'#5b6472',x,4,22.4,.02).es(.2,'#fff2c0',x,3.9,21.9);
  g.add(m.malha());g.position.y=y0;return g;
}
export function caminhao(){const m=N(),b=N();m.cx(4.6,.3,2.3,'#2c3444',0,.85,0,.05).cx(4.6,.9,.12,'#e8425a',0,1.4,1.1,.03).cx(4.6,.9,.12,'#e8425a',0,1.4,-1.1,.03).cx(.12,.9,2.3,'#e8425a',2.25,1.4,0,.03).cx(.12,1.3,2.3,'#e8425a',-2.25,1.6,0,.03).cx(1.9,2.1,2.3,'#ffd52e',-3.4,1.75,0,.25).cx(.12,.8,1.9,'#a8def8',-4.33,2.15,0,.03).cx(1,.75,2.34,'#a8def8',-3.5,2.15,0,.05).cx(.3,.3,2.3,'#f4ead6',-4.4,.85,0,.06);for(const x of[-3.4,.2,1.5])for(const z of[-1,1]){m.cl(.5,.5,.35,'#22252d',x,.5,z,18,Math.PI/2);b.cl(.22,.22,.38,'#ffffff',x,.5,z,12,Math.PI/2)}const g=new T.Group();g.add(m.malha(),b.malha(metal));return g}
export function carro(c){const m=N().cx(3.2,.7,1.5,c,0,.65,0,.2).cx(1.7,.65,1.35,c,-.1,1.25,0,.2).cx(1.74,.42,1.2,'#a8def8',-.1,1.28,0,.05).cx(1.2,.42,1.39,'#a8def8',-.1,1.28,0,.05);for(const x of[-1,1])for(const z of[-.7,.7])m.cl(.33,.33,.25,'#22252d',x,.34,z,14,Math.PI/2);for(const z of[-.45,.45])m.es(.13,'#fff2c0',-1.58,.7,z);const g=new T.Group();g.add(m.malha());return g}
export function dinheiro(){const m=N();for(let i=0;i<9;i++)m.cx(.8,.16,.42,i%2?'#35b56a':'#2a9a58',(i%3)*.5-.5,.1+(i/3|0)*.17,((i*7)%3)*.22-.2,.03,i*.4).cx(.16,.17,.43,'#f4ead6',(i%3)*.5-.5,.1+(i/3|0)*.17,((i*7)%3)*.22-.2,.01,i*.4);return m.malha()}

/* ---------- gente: peças soltas para desenhar todos de uma vez ---------- */
const w='#ffffff';
export const PECAS={
  tronco:()=>N().cx(.62,.66,.4,w,0,.98,0,.13),perna:()=>N().cx(.24,.5,.27,w,0,-.24,0,.08),pe:()=>N().cx(.25,.15,.38,'#ffffff',0,-.5,.05,.06),braco:()=>N().cx(.17,.5,.2,w,0,-.22,0,.07),mao:()=>N().es(.1,w,0,-.5,0),
  cabeca:()=>N().cx(.56,.54,.52,w,0,1.6,0,.2),olhos:()=>N().es(.045,'#16181d',-.13,1.62,.26).es(.045,'#16181d',.13,1.62,.26),
  capacete:()=>N().poe(geo('cap',()=>new T.SphereGeometry(.34,14,8,0,7,0,1.6)),w,0,1.72,0).cl(.38,.38,.05,w,0,1.73,.05,16).cx(.1,.08,.6,w,0,2.04,0,.03),
  cabelo:()=>N().cx(.6,.24,.56,w,0,1.84,-.01,.12).cx(.6,.42,.18,w,0,1.7,-.24,.08),longo:()=>N().cx(.62,.24,.58,w,0,1.84,-.01,.12).cx(.64,.72,.2,w,0,1.54,-.25,.09),
  chef:()=>N().cl(.27,.24,.22,w,0,1.92,0,14).es(.32,w,0,2.12,0,1,.65,1),faixa:()=>N().cx(.64,.1,.42,'#ffd52e',0,.86,0,.02).cx(.64,.08,.42,'#ffd52e',0,1.12,0,.02),caixa:()=>N().cx(.6,.46,.5,'#d9a566',0,0,0,.03).cx(.62,.47,.12,'#f4ead6',0,.0,0,.01),
  vassoura:()=>N().cl(.03,.03,1.5,'#b98350',0,.8,0,6).cx(.42,.16,.14,'#ffc61a',0,.08,0,.03),gravata:()=>N().cx(.3,.3,.05,'#ffffff',0,1.17,.2,.02).cx(.1,.34,.05,'#ffc61a',0,1.1,.225,.02),copo:()=>N().cl(.08,.06,.16,'#8fd8ff',0,0,0,10)};

/* drone de presente */
export function drone(){const m=N().cx(1.1,.35,.9,'#ffffff',0,0,0,.14).cx(1.12,.12,.92,'#e8425a',0,.05,0,.04).es(.16,'#7df0ff',0,-.02,.48);for(const x of[-1,1])for(const z of[-1,1])m.cx(.9,.09,.09,'#2c3444',x*.65,.08,z*.5,.02,-x*z*.6).cl(.07,.07,.2,'#2c3444',x*.98,.16,z*.72,8);m.cl(.03,.03,.6,'#2c3444',0,-.45,0,6).cx(.95,.8,.95,'#ffc61a',0,-1.1,0,.06).cx(.98,.82,.2,'#e8425a',0,-1.1,0,.02).cx(.2,.82,.98,'#e8425a',0,-1.1,0,.02);
  const g=new T.Group(),h=[];g.add(m.malha());for(const x of[-1,1])for(const z of[-1,1]){const p=N().cx(1,.03,.13,'#9fb0c6',0,0,0,0).malha(mat,false);p.position.set(x*.98,.28,z*.72);g.add(p);h.push(p)}g.userData.h=h;return g}
