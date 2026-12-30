/* Modelos 3D: tudo montado com formas simples, juntadas por peça para pesar pouco. */
import*as T from'../lib/three.min.js';
import{SALAS,ETAPAS,BLOCOS,MESAS,CELAS,cela,vaga}from'./dados.js';
import{S,tem,marcos,lim}from'./regras.js';
const cor=new T.Color(),m4=new T.Matrix4(),e3=new T.Euler(),q4=new T.Quaternion();
const guard={};const geo=(k,f)=>guard[k]||(guard[k]=(g=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');if(g.groups)g.clearGroups();return g})(f()));
export const mat=new T.MeshLambertMaterial({vertexColors:true});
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
const TIJ=['#c9744f','#d3805a','#bf6a46','#cd7954'];
const PISO={
  fabrica:g=>{g.fillStyle='#d8ccb7';g.fillRect(0,0,256,256);g.fillStyle='#cec1aa';g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);g.strokeStyle='#b5a78e';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);grao(g,256,256,1400,.16)},
  xadrez:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#f7f3ea':'#86c7a0';g.fillRect(x*64,y*64,64,64);g.fillStyle='#ffffff2a';g.fillRect(x*64,y*64,64,5)}grao(g,256,256,500,.08)},
  taco:g=>{for(let y=0;y<8;y++)for(let x=-1;x<4;x++){g.fillStyle=['#b98350','#c48e59','#ad7846','#bd8853'][(x*3+y*5+12)%4];g.fillRect(x*85+(y%2)*42,y*32,84,31);g.fillStyle='#0001';for(let i=0;i<4;i++)g.fillRect(x*85+(y%2)*42,y*32+Math.random()*30,84,1)}grao(g,256,256,600,.1)},
  cimento:g=>{g.fillStyle='#a9adb0';g.fillRect(0,0,256,256);grao(g,256,256,3500,.2);g.strokeStyle='#8a8e92';g.lineWidth=3;g.strokeRect(0,0,256,256)},
  grama:g=>{g.fillStyle='#78b95c';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=['#6bab50','#86c668','#72b257'][i%3];g.fillRect(Math.random()*256,Math.random()*256,2,5)}},
  rua:g=>{g.fillStyle='#575d67';g.fillRect(0,0,256,256);grao(g,256,256,4500,.13);g.fillStyle='#f0e6c8';g.fillRect(20,122,130,11)},
  calcada:g=>{g.fillStyle='#c9c5bc';g.fillRect(0,0,256,256);g.strokeStyle='#aaa598';g.lineWidth=4;g.strokeRect(0,0,128,128);g.strokeRect(128,0,128,128);g.strokeRect(0,128,128,128);g.strokeRect(128,128,128,128);grao(g,256,256,1500,.14)},
  azulejo:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x*3+y*5)%7<2?'#c4e8ee':'#dcf2f5';g.fillRect(x*64+2,y*64+2,60,60);g.fillStyle='#ffffff55';g.fillRect(x*64+2,y*64+2,60,8)}},
  terra:g=>{g.fillStyle='#cfae7c';g.fillRect(0,0,256,256);grao(g,256,256,3500,.2);for(let i=0;i<20;i++){g.fillStyle='#bf9d6b';g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,4+Math.random()*9,3+Math.random()*4,0,0,7);g.fill()}},
  cela:g=>{g.fillStyle='#bfc4cc';g.fillRect(0,0,256,256);grao(g,256,256,2600,.16);g.strokeStyle='#a5abb5';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128)},
  corredor:g=>{g.fillStyle='#d9d2c2';g.fillRect(0,0,256,256);g.fillStyle='#cfc7b4';g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);grao(g,256,256,1500,.13)},
  tijolo:g=>{g.fillStyle='#e6dac4';g.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){g.fillStyle=TIJ[(x*2+y+6)%4];g.fillRect(x*64+(y%2)*32+2,y*32+2,60,28);g.fillStyle='#ffffff22';g.fillRect(x*64+(y%2)*32+2,y*32+2,60,4)}grao(g,256,256,900,.12)}};
const _pm={};
export function piso(n,x0,x1,z0,z1,y=0,l=4){const w=x1-x0,d=z1-z0,k=n+w+d;const m=_pm[k]||(_pm[k]=new T.MeshLambertMaterial({map:tex(256,256,PISO[n],w/l,d/l)}));const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,y,(z0+z1)/2);o.receiveShadow=true;return o}

/* ---------- salas ---------- */
const H=1.05,W='#f4ead6',ESC='#2c3444',CZ='#97a1b0';
/* o acabamento sobe com o nível: madeira, aço, dourado */
const porte=n=>marcos(n),TR=['#b98350','#8fa3bd','#8fa3bd','#ffc61a','#ffc61a','#ffc61a','#ffc61a','#ffc61a'];
/* vãos: portas no meio da parede. sombra pintada no pé da parede */
function mur(m,cor,x0,z0,x1,z1,vaos=[],h=H,corpo=W){
  const hz=z0===z1,a=hz?x0:z0,b=hz?x1:z1,ks=[a,...vaos.flatMap(v=>[v-.95,v+.95]),b];
  for(let i=0;i<ks.length;i+=2){const L=ks[i+1]-ks[i];if(L<.12)continue;const c=(ks[i]+ks[i+1])/2,X=hz?c:x0,Z=hz?z0:c;
    m.cx(hz?L:.2,h,hz?.2:L,corpo,X,h/2,Z,0).cx(hz?L+.06:.28,.12,hz?.28:L+.06,cor,X,h+.04,Z,.03).cx(hz?L:.34,.02,hz?.34:L,'#8a7d68',X,.022,Z,0)}
}
const planta=(m,x,z,s=1)=>m.cl(.26*s,.2*s,.45*s,'#e07a4a',x,.23*s,z,12).es(.38*s,'#3f9a4a',x,.8*s,z,1,1.2,1).es(.24*s,'#57b85c',x+.2*s,1.1*s,z+.1);
export function salaVazia(s){const d=SALAS[s],g=new T.Group(),m=N(),w=d.x1-d.x0,l=d.z1-d.z0,x=(d.x0+d.x1)/2,z=(d.z0+d.z1)/2;
  g.add(piso('terra',d.x0,d.x1,d.z0,d.z1,.01,5));for(const[a,b,c,e]of[[x,d.z0+.25,w,.2],[x,d.z1-.25,w,.2],[d.x0+.25,z,.2,l],[d.x1-.25,z,.2,l]])for(let i=0;i<6;i++){const hz=c>e,t=(i+.5)/6-.5;m.cx(hz?c/6*.55:.2,.03,hz?.2:e/6*.55,i%2?'#ffd52e':'#ffffff',a+(hz?t*c:0),.03,b+(hz?0:t*e),0)}
  for(let i=0;i<5;i++)m.cx(.9,.34,.44,'#c9744f',x-1.2+(i%2),.17+(i>>1)*.34,z-.5,.04,.05*i);m.co(.3,.7,'#ff8a2b',x+1.2,.35,z+.6).cl(.2,.24,.12,'#fff',x+1.2,.38,z+.6,12);g.add(m.malha());return g}
export function sala(s){
  const d=SALAS[s],g=new T.Group(),m=N(),b=N(),an={},E=S.et[s],n=E?E.v:0,p=E?porte(E.n):0,tr=TR[p];
  const VG=(e,f)=>{for(let i=0;i<S.et[e].v;i++){const v=vaga(e,i);f(v.x,v.z,i)}};
  g.add(piso({banho:'azulejo',comida:'xadrez',cozinha:'xadrez',patio:'grama',enf:'azulejo',biblio:'taco',visita:'taco',quadra:'terra'}[s]||'cimento',d.x0,d.x1,d.z0,d.z1,.012,3.4));
  if(s==='patio'||s==='quadra'||s==='agua'||s==='luz'){/* cerca de tela */
    const P=[[d.x0,d.z0,d.x1,d.z0,1],[d.x0,d.z1,d.x1,d.z1],[d.x0,d.z0,d.x0,d.z1],[d.x1,d.z0,d.x1,d.z1]];for(const[x0,z0,x1,z1,po]of P){const hz=z0===z1,L=hz?x1-x0:z1-z0,k=Math.round(L/1.6);for(let i=0;i<=k;i++){const q=(hz?x0:z0)+L*i/k;if(po&&Math.abs(q-d.porta)<.8)continue;b.cl(.05,.05,1.5,'#ffffff',hz?q:x0,.75,hz?z0:q,6)}for(const y of[.5,1,1.46]){if(po){const a=d.porta-.95-x0,c=x1-d.porta-.95;if(a>.1)b.cx(a,.03,.03,'#ffffff',x0+a/2,y,z0,0);if(c>.1)b.cx(c,.03,.03,'#ffffff',x1-c/2,y,z0,0)}else b.cx(hz?L:.03,.03,hz?.03:L,'#ffffff',(x0+x1)/2,y,(z0+z1)/2,0)}}
  }else if(s==='recep'){mur(m,d.cor,d.x0,d.z0,d.x1,d.z0,[d.porta]);mur(m,d.cor,d.x0,d.z1,d.x1,d.z1,[2.95,6.9]);mur(m,d.cor,d.x0,d.z0,d.x0,d.z1);mur(m,d.cor,d.x1,d.z0,d.x1,d.z1)}
  else{const zp=d.cima?d.z1:d.z0,zf=d.cima?d.z0:d.z1;mur(m,d.cor,d.x0,zp,d.x1,zp,[d.porta]);mur(m,d.cor,d.x0,zf,d.x1,zf,s==='visita'?[14.7]:[]);mur(m,d.cor,d.x0,d.z0,d.x0,d.z1);mur(m,d.cor,d.x1,d.z0,d.x1,d.z1)}
  if(s==='recep'){
    const t=['revista','foto','uniforme'].map(e=>TR[porte(S.et[e].n)]);
    VG('revista',(x,z)=>{for(const k of[-1,1])m.cx(.16,2.1,.5,t[0],x+k*.62,1.05,z,.05);m.cx(1.4,.26,.52,'#3a8fd8',x,2.15,z,.06).es(.09,'#4fe08a',x+.4,2.16,z+.28).cx(.7,.75,.5,'#5b6472',x+1.15,.37,z+.75,.04).cx(.5,.2,.36,'#ff9a3d',x+1.15,.84,z+.75,.04)});
    VG('foto',(x,z)=>{m.cx(.12,1.95,1.5,'#ffffff',x-.62,.98,z,.02).cx(.16,.1,1.6,t[1],x-.62,1.98,z,.02);for(let i=0;i<5;i++)m.cx(.02,.04,i%2?.5:.9,'#5b6472',x-.55,.7+i*.28,z,0);m.cl(.03,.05,1.1,ESC,x+.75,.55,z,8).cx(.3,.26,.36,ESC,x+.75,1.2,z,.05).cl(.1,.1,.14,'#8fd8ff',x+.56,1.2,z,12,0,Math.PI/2)});
    VG('uniforme',(x,z)=>{m.cx(1.7,.9,.5,t[2],x,.45,z-.95,.05).cx(1.8,.08,.6,W,x,.93,z-.95,.03);for(let i=0;i<6;i++)m.cx(.42,.12,.36,i%3===2?'#ffffff':'#ff8a2b',x-.55+(i%3)*.55,1.03+(i>2)*.13,z-.95,.03)});planta(m,10.4,10.3);
    m.cx(3.2,.8,.16,'#1b2a4a',9.1,1.75,11.05,.06);for(const x of[7.8,10.4])m.cx(.12,1.4,.12,'#1b2a4a',x,.7,11.05,0);
  }
  if(s==='banho'){VG('banho',(x,z)=>{b.cl(.05,.05,2.3,'#ffffff',x,1.15,z-.6,8).cx(.07,.07,.6,'#ffffff',x,2.28,z-.3,.02).cl(.2,.09,.12,'#ffffff',x,2.22,z-.03,14);m.cx(1.1,1.4,.1,p>2?'#ffe9a0':'#9fdbe6',x,.7,z-.72,.02).cl(.16,.16,.02,'#6f8e96',x,.03,z,12).cx(.24,.05,.14,tr,x+.32,1.05,z-.62,.02)});for(let i=0;i<4;i++)m.cx(.5,.1,.3,['#fff','#ffb0c0','#fff','#bfe6ff'][i],-8.9+i*.6,.5,-2.6,.04);m.cx(2.6,.42,.5,'#b98350',-8,.22,-2.6,.04)}
  if(s==='comida'){VG('comida',(x,z,i)=>{m.cx(1.85,.95,.7,W,x,.47,z-.85,.05).cx(1.95,.09,.85,tr,x,.98,z-.85,.03).cl(.28,.26,.22,'#e8425a',x-.45,1.1,z-.85,14).cl(.28,.26,.22,CZ,x+.35,1.1,z-.85,14).es(.22,['#6b3f22','#f5e6c0'][i%2],x-.45,1.17,z-.85,1,.4,1).es(.22,'#f7f3ea',x+.35,1.17,z-.85,1,.4,1)});
    MESAS.forEach(([x,z],i)=>{if(i*4>=Math.max(8,S.celas))return;m.cx(1.7,.1,.72,'#ffffff',x,.78,z,.05).cx(1.74,.06,.76,tr,x,.72,z,.03).cl(.1,.16,.7,'#5b6472',x,.36,z,10);for(const k of[-1,1])m.cx(1.6,.1,.38,'#e9a23b',x,.42,z+k*.72,.04).cx(.1,.4,.3,'#5b6472',x,.2,z+k*.72,0);m.cl(.05,.06,.2,'#d62718',x,.92,z,8)})}
  if(s==='patio'){VG('patio',(x,z,i)=>{const q=vaga('patio',i).pose;if(q==='senta')m.cx(1.05,.1,.5,'#b98350',x,.45,z+.02,.03).cx(1.05,.5,.08,'#b98350',x,.8,z+.27,.03).cx(.1,.42,.4,'#5b6472',x-.4,.22,z,0).cx(.1,.42,.4,'#5b6472',x+.4,.22,z,0);else m.cx(1.5,.05,1.2,'#5b6472',x,.03,z,.02).cx(.5,.4,.5,tr,x+.62,.2,z-.55,.04)});planta(m,-9.4,10.3,1.5);planta(m,-2.7,10.2,1.5);
    m.cl(.05,.05,3.4,CZ,-6.4,1.7,10.5,8).cx(1.5,.9,.05,'#35a35a',-5.6,2.9,10.5,0).cx(.9,.4,.06,'#ffd52e',-5.6,2.9,10.5,.1).es(.16,'#2f6fd0',-5.6,2.9,10.53,1,1,.4)}
  if(s==='quadra'){const L='#ffffff';g.add(piso('cimento',-18.6,-10.9,3,10.4,.02,3.4));m.cx(7.4,.02,6.6,'#e58a50',-14.75,.025,6.7,0).cx(7.1,.02,.08,L,-14.75,.04,6.7,0);for(const x of[-18.3,-11.2])m.cx(.08,.02,6.4,L,x,.04,6.7,0);for(const z of[3.5,9.9])m.cx(7.1,.02,.08,L,-14.75,.04,z,0);b.an(.9,.04,L,-14.75,.04,6.7,Math.PI/2);
    for(const k of[-1,1]){const x=-14.75+k*3.5;b.cl(.07,.09,3,L,x+k*.25,1.5,6.7,8);m.cx(.1,.95,1.4,'#ffffff',x,2.9,6.7,.03).cx(.12,.4,.5,'#e8425a',x-k*.01,2.8,6.7,0);b.an(.26,.035,'#ff8a2b',x-k*.35,2.6,6.7,Math.PI/2)}an.bola=N().es(.2,'#ff8a2b',0,0,0).malha();g.add(an.bola)}
  if(s==='guarda'){m.cx(3,.09,1.1,'#b98350',24.6,.78,6.2,.04).cx(.1,.75,1,ESC,23.3,.38,6.2,0).cx(.1,.75,1,ESC,25.9,.38,6.2,0);const t=1+S.gr.radio;for(let i=0;i<t;i++)m.cx(.62,.45,.07,'#16202f',23.7+i*.72,1.12,6.2,.02).cx(.54,.37,.02,['#7df0c0','#8fd8ff','#ffe07a','#ff9ad0'][i],23.7+i*.72,1.12,6.25,0);
    for(let i=0;i<Math.min(8,S.g);i++)m.cx(.78,1.75,.6,i%2?'#3f63b0':'#4a72c4',20.2+i*.88,.88,10.55,.04).cx(.5,.05,.03,'#cfd8e4',20.2+i*.88,1.3,10.23,0).es(.05,'#ffd52e',20.45+i*.88,.9,10.22);
    /* painel com o que a guarda já tem */m.cx(4.4,1.2,.1,'#6d4a2c',23.2,1.5,2.18,.03);for(let i=1;i<=S.eq;i++){const x=21.3+i*.72;if(i===1)m.cl(.05,.05,.9,'#1b1e26',x,1.5,2.28,8);if(i===2)m.cx(.55,.85,.05,'#9fd0ff',x,1.5,2.28,.08);if(i===3)m.cl(.1,.1,.42,'#e8425a',x,1.45,2.3,12).cl(.05,.05,.1,ESC,x,1.72,2.3,8);if(i===4)m.cx(.36,.18,.1,'#ffc61a',x,1.6,2.28,.03).cx(.13,.32,.1,ESC,x-.1,1.4,2.28,.03);if(i===5)m.cl(.16,.16,.5,'#2f9be0',x,1.5,2.32,12).cx(.08,.08,.5,ESC,x+.25,1.6,2.4,.02)}
    m.cl(.05,.05,.5,ESC,27,.25,4,8);planta(m,27.3,10.2);for(let i=0;i<S.tr&&i<5;i++)m.cx(.5,.5,.03,'#ffffff',26.2,1.4,2.2,.02);if(S.tr)m.cl(.45,.45,.12,'#e8425a',27.1,1.35,2.25,18,Math.PI/2).cl(.3,.3,.13,'#fff',27.1,1.35,2.26,18,Math.PI/2).cl(.14,.14,.14,'#e8425a',27.1,1.35,2.27,14,Math.PI/2)}
  if(s==='agua'){const l=S.agua,r=.85+Math.min(10,l)*.07,h=2.2+Math.min(10,l)*.16,q=l>=14?2:1;for(let i=0;i<q;i++){const z=q>1?5+i*3.6:6.8,R=q>1?r*.95:r;for(const a of[.8,2.4,3.9,5.5])b.cl(.08,.1,h,'#ffffff',-21.5+Math.cos(a)*R*.8,h/2,z+Math.sin(a)*R*.8,8);m.cl(R,R,1.5,'#2f9be0',-21.5,h+.75,z,22).cl(R+.05,R+.05,.12,'#ffffff',-21.5,h+.5,z,22).cl(.1,R+.1,.5,'#1b6fae',-21.5,h+1.75,z,22);b.cl(.07,.07,h,'#ffffff',-21.5,h/2,z,8)}an.gota=[-21.5,h,6.8]}
  if(s==='luz'){const l=S.luz,t=1+Math.min(3,l/4|0);for(let i=0;i<t;i++){const z=9.4-i*1.75;m.cx(2.5,1.3,1.15,l>=12?'#f2a81e':'#f2c81e',-26,.82,z,.14).cx(2.6,.22,1.25,ESC,-26,.12,z,.04).cx(.5,.6,.05,'#1b2a4a',-25.2,.95,z+.6,.02).es(.06,'#4fe08a',-25.2,1.08,z+.64);b.cl(.1,.1,1.1,'#ffffff',-26.9,1.95,z,10);for(let j=0;j<4;j++)m.cx(.07,.65,.05,ESC,-26.7+j*.24,.9,z+.59,0)}an.fumo=[-26.9,2.6,9.4]}
  if(s==='cozinha'){VG('cozinha',(x,z,i)=>{b.cx(1.6,.95,.75,'#ffffff',x,.47,z-.85,.05);m.cx(1.64,.06,.8,ESC,x,.97,z-.85,.02).cx(.8,.4,.03,ESC,x,.45,z-.47,.02).cx(1.5,.07,.05,tr,x,.76,z-.45,.02).cl(.26,.26,.32,['#e8425a','#3aa7e8','#ffc61a','#35b56a'][i],x-.38,1.16,z-.85,14).cl(.24,.2,.1,ESC,x+.38,1.05,z-.85,14).cx(.4,.04,.06,ESC,x+.75,1.08,z-.85,.01)});an.fumo=[12,1.5,-8.95];m.cx(1.2,.5,1.2,'#d9a566',15.2,.25,-2.9,.04).es(.2,'#e8425a',14.95,.6,-2.9).es(.2,'#ffc61a',15.35,.6,-2.75).es(.2,'#57b85c',15.2,.6,-3.15)}
  if(s==='oficina'){VG('oficina',(x,z,i)=>{m.cx(1.5,.1,.75,'#b98350',x,.86,z-.8,.03);for(const k of[-1,1])m.cx(.1,.82,.6,tr,x+k*.6,.41,z-.8,0);if(i%2)m.cx(.5,.34,.4,'#d9a566',x,1.08,z-.8,.03);else m.cx(.55,.08,.4,'#d9a566',x,1.12,z-.8,.03).cx(.06,.22,.06,'#a8743f',x-.2,1,z-.8,0).cx(.06,.22,.06,'#a8743f',x+.2,1,z-.8,0);b.cx(.4,.06,.08,'#ffffff',x+.45,.95,z-.65,.02)});m.cx(1.6,.12,1.1,'#8a5f38',21.6,.08,-2.9,.02);const q=Math.ceil((S.enc||0)/2);for(let i=0;i<q;i++)m.cx(.48,.42,.42,'#d9a566',21.1+(i%3)*.5,.36+(i/3|0)*.44,-2.9,.03)}
  if(s==='lavanderia'){VG('lavanderia',(x,z,i)=>{m.cx(1.25,1.25,.85,'#ffffff',x,.62,z-.95,.08).cx(1.27,.22,.87,tr,x,1.15,z-.95,.05);b.an(.33,.05,'#ffffff',x,.6,z-.51);m.cl(.29,.29,.04,'#7fc8e8',x,.6,z-.52,18,Math.PI/2).cx(.3,.14,.02,'#ff8a2b',x,.52,z-.5,.04)});for(let i=0;i<3;i++)m.cl(.36,.28,.45,'#e9a23b',-16.3+i*.9,.23,-2.8,14).es(.3,i%2?'#fff':'#ff8a2b',-16.3+i*.9,.46,-2.8,1,.5,1)}
  if(s==='enf'){VG('enf',(x,z,i)=>{b.cx(1,.1,2.2,'#ffffff',x,.42,z,.04);for(const k of[-1,1])for(const q of[-1,1])b.cl(.04,.04,.4,'#ffffff',x+k*.42,.2,z+q*.95,6);m.cx(.95,.16,2.1,'#ffffff',x,.52,z,.06).cx(.97,.08,1.1,'#8fd6b8',x,.6,z+.45,.04).cx(.7,.12,.4,'#dff2ff',x,.65,z-.8,.05).cx(.5,.6,.45,W,x+.95,.3,z-.85,.04).cl(.1,.1,.22,'#e8425a',x+.95,.7,z-.85,10)});m.cx(1.3,1.3,.08,'#ffffff',-19,1.4,-9.85,.04).cx(.9,.28,.1,'#e8425a',-19,1.4,-9.8,.02).cx(.28,.9,.1,'#e8425a',-19,1.4,-9.8,.02)}
  if(s==='visita'){VG('visita',(x,z)=>{m.cx(.9,.08,.9,tr,x,.78,z+.87,.03).cx(.5,.08,.45,'#e9a23b',x,.42,z,.04).cl(.05,.12,.4,ESC,x,.2,z,8).cx(.5,.08,.45,'#e9a23b',x,.42,z+1.75,.04).cl(.05,.12,.4,ESC,x,.2,z+1.75,8).cx(.05,1.25,.9,W,x+.49,.63,z+.87,.01);b.cx(.86,.7,.03,'#bfeaff',x,1.18,z+.87,0)});m.cx(1.6,.5,.6,'#e8a0c0',16.9,.25,10.2,.1);planta(m,12.2,10.2)}
  if(s==='biblio'){const C=['#e8425a','#2f8fe0','#ffc61a','#35b56a','#8a5be0'];for(let k=0;k<2;k++){const x=24.3+k*2.5;m.cx(2.3,1.9,.45,'#8a5f38',x,.95,-9.65,.04);for(let y=0;y<3;y++)for(let i=0;i<9;i++)m.cx(.17,.4,.1,C[(i*3+y*2+k)%5],x-.92+i*.23,.42+y*.58,-9.4,.01)}VG('biblio',(x,z,i)=>{m.cx(1.15,.08,.6,'#b98350',x,.78,z+.62,.03).cx(.08,.75,.5,tr,x-.5,.38,z+.62,0).cx(.08,.75,.5,tr,x+.5,.38,z+.62,0).cx(.4,.05,.3,C[i%5],x,.85,z+.6,.01)})}
  g.add(m.malha(),b.malha(metal));g.userData=an;return g;
}
/* ---------- celas: um bloco inteiro por peça ---------- */
export function bloco(b){
  const g=new T.Group(),m=N(),t=N(),q=S.bl[b],cor=BLOCOS[b].cor,k0=b*8,l=b%2?-1:1;
  for(let i=0;i<8;i++){const c=k0+i,o=cela(c),x=o.x,z=o.z,on=q.on&&c<S.celas,zf=o.cima?o.z0:o.z1,zp=o.cima?o.z1:o.z0,s=o.cima?1:-1,X=1.625;
    if(!on){if(q.on||S.celas>=k0){for(const k of[-1,1])m.cx(.6,.03,.14,k>0?'#ffd52e':'#fff',x+k*.8,.03,zp,0);if(q.on&&c===S.celas)m.cx(.7,.3,.35,'#c9744f',x-.4,.15,z,.04).cx(.7,.3,.35,'#d3805a',x-.3,.45,z,.04,.2).co(.25,.6,'#ff8a2b',x+.7,.3,z)}continue}
    g.add(piso('cela',x-X,x+X,o.z0,o.z1,.014,3.25));
    m.cx(.16,H,o.z1-o.z0,W,x+l*X,H/2,z+(o.cima?-.05:-.05),0).cx(.22,.1,o.z1-o.z0,cor,x+l*X,H+.03,z-.05,.02);if(!i)m.cx(.16,H,o.z1-o.z0,W,x-l*X,H/2,z-.05,0).cx(.22,.1,o.z1-o.z0,cor,x-l*X,H+.03,z-.05,.02);
    if(!o.cima)m.cx(3.25,H,.16,W,x,H/2,zf,0).cx(3.3,.1,.22,cor,x,H+.03,zf,.02);
    /* grade, com a porta aberta */for(let j=0;j<11;j++){const bx=x-X+.16+j*.293;if(Math.abs(bx-x-.55)<.52)continue;t.cl(.03,.03,1.35,'#ffffff',bx,.68,zp,6)}t.cx(1.55,.05,.05,'#ffffff',x-.78,1.34,zp,0).cx(.5,.05,.05,'#ffffff',x+1.36,1.34,zp,0);for(let j=0;j<4;j++)t.cl(.03,.03,1.3,'#ffffff',x+1.09,.66,zp-s*(.12+j*.25),6);
    /* cama */const cx=x-.85,cz=z-.35,n=q.cama;if(!n)m.cx(.95,.16,2,'#c9b58c',cx,.1,cz,.06).cx(.6,.1,.35,'#e9dfc6',cx,.22,cz-.75,.04);else{const f=[0,CZ,CZ,'#a8743f','#8a5be0'][n];for(const a of[-1,1])for(const e of[-1,1])m.cx(.08,.4,.08,f,cx+a*.44,.2,cz+e*.95,0);m.cx(1,.1,2.05,f,cx,.36,cz,.02).cx(.92,n>3?.26:.16,1.95,'#ffffff',cx,.48,cz,.06).cx(.96,n>3?.3:.18,1.1,['','#cfd6e0','#3aa7e8','#e8425a','#ffc61a'][n],cx,.5,cz+.42,.05).cx(.65,.14,.38,'#fff',cx,.64,cz-.75,.05);if(n>=3)m.cx(1,.85,.1,f,cx,.5,cz-1.05,.05)}
    /* vaso e pia */const vx=x+1.18,vz=z-1.15,v=q.vaso;if(!v)m.cl(.22,.17,.32,'#7f8b9c',vx,.16,vz,12);else{m.cl(.22,.16,.36,'#ffffff',vx,.18,vz,14).cl(.24,.24,.06,v>2?'#ffc61a':'#dfe6ee',vx,.38,vz,14).cx(.44,.5,.2,'#ffffff',vx,.5,vz-.32,.05);if(v>1)m.cx(.36,.14,.5,'#ffffff',x+1.38,.72,z-.35,.05).cl(.05,.05,.6,'#dfe6ee',x+1.38,.36,z-.35,8);if(v>2)m.cx(.04,.55,.5,'#a8def8',x+1.5,1.25,z-.35,.02).cx(.06,.62,.56,'#ffc61a',x+1.53,1.25,z-.35,.02)}
    /* janela, livro, rádio, TV */const w=q.janela,wy=o.cima?1.75:.98,wz=zf+(o.cima?.12:0),ws=[0,.6,1,1.5][w];if(w){if(!o.cima)m.cx(ws+.35,1.15,.2,W,x,.85,zf,.02);m.cx(ws+.16,.86,.12,'#ffffff',x,wy,wz,.03).cx(ws,.68,.16,'#a8def8',x,wy,wz,0);for(let j=1;j<4;j++)t.cl(.02,.02,.7,'#ffffff',x-ws/2+ws*j/4,wy,wz+.1,6);if(w>2)for(const a of[-1,1])m.cx(.3,.95,.1,cor,x+a*(ws/2+.1),wy,wz+.08,.04)}
    const y=q.tv;if(y){const tx=x+.35,tz=z-1.25;m.cx(.62,.5,.4,'#a8743f',tx,.25,tz,.03);if(y===1)for(let j=0;j<4;j++)m.cx(.1,.28,.22,['#e8425a','#2f8fe0','#ffc61a','#35b56a'][j],tx-.18+j*.12,.64,tz,.01);if(y===2)m.cx(.46,.28,.2,'#e8425a',tx,.64,tz,.05).cl(.08,.08,.03,'#1b1e26',tx-.1,.64,tz+.11,12,Math.PI/2);if(y===3)m.cx(.75,.5,.1,'#16202f',tx,.8,tz,.03).cx(.66,.41,.02,'#7fd8ff',tx,.8,tz+.06,0)}
  }
  g.add(m.malha(),t.malha(metal));return g;
}
/* ---------- prédio, muro e rua ---------- */
export function base(){
  const g=new T.Group(),m=N(),b=N();
  g.add(piso('grama',-80,80,-80,80,-.06,7),piso('terra',-28.4,28.4,-21.6,11.4,-.01,6),piso('corredor',-28.4,28.4,-2,2,.004,3.4),piso('corredor',-28.4,28.4,-17.7,-14.3,.004,3.4),piso('corredor',-2,2,-21.4,-2,.005,3.4),piso('calcada',-70,70,11.4,14.2,.002,3),piso('rua',-70,70,14.2,21.4,-.02,6.4),piso('calcada',-70,70,21.4,23.6,-.01,3),piso('calcada',-2,2,2,11.5,.004,3));
  const mt=l=>new T.MeshLambertMaterial({map:tex(256,256,PISO.tijolo,l/4.4,.95)}),M=(w,h,d,x,y,z,ry)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt(Math.max(w,d)));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)};
  M(58,3,.5,0,1.5,-21.75);M(.5,3,33.4,-28.7,1.5,-5.1);m.cx(58.4,.24,.8,W,0,3.1,-21.75,.05).cx(.8,.24,33.6,W,-28.7,3.1,-5.1,.05);
  /* rolo de arame em cima do muro */for(let i=0;i<64;i++)b.an(.26,.022,'#ffffff',-28.4+i*.9,3.42,-21.75,0,1.2);for(let i=0;i<36;i++)b.an(.26,.022,'#ffffff',-28.7,3.42,-21+i*.9,0,.4);
  m.cx(.3,1.1,33,W,28.6,.55,-5.1,0).cx(.38,.12,33.1,'#c9744f',28.6,1.12,-5.1,.03);
  for(const[x,z]of[[-28.7,-21.75],[28.6,-21.75],[-28.7,11.4]]){for(const a of[-.8,.8])for(const e of[-.8,.8])m.cx(.18,5,.18,'#8a5f38',x+a,2.5,z+e,0);m.cx(2.4,.2,2.4,'#b98350',x,4.9,z,.04).cx(2.3,.8,.12,W,x,5.4,z+1.1,.02).cx(2.3,.8,.12,W,x,5.4,z-1.1,.02).cx(.12,.8,2.3,W,x+1.1,5.4,z,.02).cx(.12,.8,2.3,W,x-1.1,5.4,z,.02);for(const a of[-1,1])for(const e of[-1,1])m.cx(.12,1.5,.12,'#8a5f38',x+a,5.9,z+e,0);m.co(2.1,1.1,'#2f4a8c',x,7.1,z,0,0,4).cl(.22,.3,.4,'#ffe98a',x+.9,5.9,z+1.1,12,Math.PI/2)}
  /* portão */for(const x of[-1.9,1.9])m.cx(.5,2.6,.5,'#5b6472',x,1.3,11.4,.06);m.cx(4.6,.7,.3,'#1b2a4a',0,2.75,11.4,.08);for(let i=0;i<11;i++)b.cl(.035,.035,1.9,'#ffffff',-1.5+i*.3,.95,11.4,6);b.cx(3.3,.06,.06,'#ffffff',0,1.88,11.4,0);
  for(let i=0;i<14;i++){const x=-28+i*2;if(x>-10.5&&x<-1)continue;if(x<-1)b.cl(.05,.05,1.5,'#ffffff',x,.75,11.4,6)}
  /* parada do ônibus */m.cx(3.4,.03,.5,'#ffd52e',7,.02,14,0).cl(.05,.05,2.2,CZ,10.8,1.1,13.9,8).cx(.7,.7,.07,'#2f8fe0',10.8,2.2,13.9,.06);
  const P=[[-34,-9,1.1],[-33,2,.9],[-34,8,1.2],[-20,-26,1.1],[-7,-27,1.3],[6,-26,1],[19,-27,1.2],[34,-15,1],[33,-5,1.2],[34,5,1],[-40,-18,1.4],[-14,26.5,1],[2,28,1.2],[16,26.5,1.1],[-30,27,1.2],[31,27,1]];for(const[x,z,s]of P)m.cl(.2*s,.3*s,1.5*s,'#8a5a34',x,.7*s,z,8).es(1.2*s,'#4a9e4a',x,2.2*s,z).es(.85*s,'#62b85a',x+.55*s,2.9*s,z+.2*s);
  const casa=(x,z,w,h,d,c,t)=>{m.cx(w,h,d,c,x,h/2,z,.08).cx(w+.5,.4,d+.5,t,x,h+.15,z,.1);for(let i=0;i<Math.floor(w/1.7);i++)for(let y=1.4;y<h-.6;y+=2)m.cx(.8,1,.06,'#a8def8',x-w/2+1.1+i*1.7,y,z+d/2+.02,0)};
  casa(-42,-32,9,7,7,'#f3b562','#d9566a');casa(-26,-35,8,5,6,'#8fc9b5',W);casa(-6,-36,10,7,7,'#e98f7a',W);casa(14,-35,8,6,6,'#f7e3a0','#2f8fe0');casa(33,-33,9,8,7,'#b7a3dd',W);casa(43,-8,7,6,9,'#8fc9e8','#e8425a');casa(-46,-4,7,5,9,'#f7e3a0','#35b56a');
  for(let x=-44;x<=44;x+=11)m.cl(.07,.1,4,'#5b6472',x,2,22,8).cx(.12,.1,1.2,'#5b6472',x,4,21.5,.02).es(.2,'#fff2c0',x,3.9,21);
  g.add(m.malha(),b.malha(metal));return g;
}
export function onibus(n){const m=N(),b=N(),c=n>=8?'#ffc61a':n>=4?'#2f9be0':'#e07a3a',L=6.4+Math.min(8,n)*.18;m.cx(L,1.9,2.2,c,0,1.55,0,.22).cx(L+.04,.26,2.24,W,0,1.1,0,.05).cx(L-.5,.16,1.9,W,0,2.55,0,.06).cx(L+.06,.24,2.1,ESC,0,.62,0,.05);
  for(let i=0;i<5;i++){const x=-L/2+1.7+i*(L-2.2)/5;m.cx(.85,.72,2.26,'#a8def8',x,1.88,0,.04);for(let j=0;j<3;j++)b.cl(.025,.025,.72,'#ffffff',x-.25+j*.25,1.88,1.16,6).cl(.025,.025,.72,'#ffffff',x-.25+j*.25,1.88,-1.16,6)}m.cx(.08,.9,1.8,'#a8def8',-L/2-.02,1.85,0,.04).cx(.7,1.5,.06,ESC,-L/2+.75,1.35,-1.12,.03);for(const z of[-.7,.7])m.es(.14,'#fff2c0',-L/2-.03,.95,z);m.cx(.5,.14,.9,'#e8425a',-L/2+1,2.7,0,.04).cx(.5,.14,.4,'#3aa7e8',-L/2+1,2.71,.3,.04);
  for(const x of[-L/2+1.3,L/2-1.3])for(const z of[-1,1]){m.cl(.46,.46,.3,'#22252d',x,.46,z,18,Math.PI/2);b.cl(.2,.2,.33,'#ffffff',x,.46,z,12,Math.PI/2)}const g=new T.Group();g.add(m.malha(mat,false),b.malha(metal,false));return g}
export function caminhao(){const m=N(),b=N();m.cx(4.6,.3,2.3,'#2c3444',0,.85,0,.05).cx(4.6,.9,.12,'#e8425a',0,1.4,1.1,.03).cx(4.6,.9,.12,'#e8425a',0,1.4,-1.1,.03).cx(.12,.9,2.3,'#e8425a',2.25,1.4,0,.03).cx(.12,1.3,2.3,'#e8425a',-2.25,1.6,0,.03).cx(1.9,2.1,2.3,'#ffd52e',-3.4,1.75,0,.25).cx(.12,.8,1.9,'#a8def8',-4.33,2.15,0,.03).cx(1,.75,2.34,'#a8def8',-3.5,2.15,0,.05).cx(.3,.3,2.3,'#f4ead6',-4.4,.85,0,.06);for(const x of[-3.4,.2,1.5])for(const z of[-1,1]){m.cl(.5,.5,.35,'#22252d',x,.5,z,18,Math.PI/2);b.cl(.22,.22,.38,'#ffffff',x,.5,z,12,Math.PI/2)}const g=new T.Group();g.add(m.malha(mat,false),b.malha(metal,false));return g}
export function carro(c){const m=N().cx(3.2,.7,1.5,c,0,.65,0,.2).cx(1.7,.65,1.35,c,-.1,1.25,0,.2).cx(1.74,.42,1.2,'#a8def8',-.1,1.28,0,.05).cx(1.2,.42,1.39,'#a8def8',-.1,1.28,0,.05);for(const x of[-1,1])for(const z of[-.7,.7])m.cl(.33,.33,.25,'#22252d',x,.34,z,14,Math.PI/2);for(const z of[-.45,.45])m.es(.13,'#fff2c0',-1.58,.7,z);const g=new T.Group();g.add(m.malha(mat,false));return g}
/* ---------- gente: peças soltas para desenhar todos de uma vez ---------- */
const w='#ffffff';
export const PECAS={
  tronco:()=>N().cx(.62,.66,.4,w,0,.98,0,.13),perna:()=>N().cx(.24,.5,.27,w,0,-.24,0,.08),pe:()=>N().cx(.25,.15,.38,'#ffffff',0,-.5,.05,.06),braco:()=>N().cx(.17,.5,.2,w,0,-.22,0,.07),mao:()=>N().es(.1,w,0,-.5,0),
  cabeca:()=>N().cx(.56,.54,.52,w,0,1.6,0,.2),olhos:()=>N().es(.045,'#16181d',-.13,1.62,.26).es(.045,'#16181d',.13,1.62,.26),
  capacete:()=>N().poe(geo('cap',()=>new T.SphereGeometry(.34,14,8,0,7,0,1.6)),w,0,1.72,0).cl(.38,.38,.05,w,0,1.73,.05,16).cx(.1,.08,.6,w,0,2.04,0,.03),
  cabelo:()=>N().cx(.6,.24,.56,w,0,1.84,-.01,.12).cx(.6,.42,.18,w,0,1.7,-.24,.08),longo:()=>N().cx(.62,.24,.58,w,0,1.84,-.01,.12).cx(.64,.72,.2,w,0,1.54,-.25,.09),
  chef:()=>N().cl(.27,.24,.22,w,0,1.92,0,14).es(.32,w,0,2.12,0,1,.65,1),faixa:()=>N().cx(.64,.1,.42,'#ffd52e',0,.86,0,.02).cx(.64,.08,.42,'#ffd52e',0,1.12,0,.02),caixa:()=>N().cx(.6,.46,.5,'#d9a566',0,0,0,.03).cx(.62,.47,.12,'#f4ead6',0,.0,0,.01),
  vassoura:()=>N().cl(.03,.03,1.5,'#b98350',0,.8,0,6).cx(.42,.16,.14,'#ffc61a',0,.08,0,.03),listra:()=>N().cx(.635,.09,.415,'#ffffff',0,.84,0,.02).cx(.635,.09,.415,'#ffffff',0,1.08,0,.02),
  quepe:()=>N().cl(.33,.3,.16,w,0,1.93,0,16).cl(.37,.33,.08,w,0,2.03,0,16).cx(.4,.05,.24,'#16181d',0,1.87,.3,.02).es(.055,'#ffd52e',0,1.96,.32),cruz:()=>N().cx(.24,.08,.03,'#e8425a',0,1.05,.21,0).cx(.08,.24,.03,'#e8425a',0,1.05,.21,0),
  colete:()=>N().cx(.68,.46,.46,w,0,1.04,0,.06).cx(.2,.13,.05,'#5b6472',-.16,.95,.24,.02).cx(.2,.13,.05,'#5b6472',.16,.95,.24,.02),radio:()=>N().cx(.12,.2,.1,'#16181d',-.24,1.24,.22,.02).cl(.012,.012,.26,'#16181d',-.27,1.42,.22,6).es(.03,'#4fe08a',-.24,1.27,.28),
  cassetete:()=>N().cl(.04,.05,.62,'#1b1e26',0,-.55,.26,8,Math.PI/2),escudo:()=>N().cx(.62,.95,.06,'#9fd0ff',0,-.42,.34,.08).cx(.5,.14,.07,'#1b2a4a',0,-.3,.36,.02),spray:()=>N().cl(.07,.07,.26,'#e8425a',0,-.5,.12,10).cl(.04,.04,.06,'#16181d',0,-.34,.12,8),
  choque:()=>N().cx(.1,.13,.34,'#ffc61a',0,-.52,.18,.03).cx(.08,.2,.09,'#16181d',0,-.6,.05,.02).es(.045,'#7df0ff',0,-.5,.36),jato:()=>N().cl(.17,.17,.52,'#2f9be0',-.13,1.02,-.34,12).cl(.17,.17,.52,'#2f9be0',.17,1.02,-.34,12).cx(.5,.08,.2,'#16181d',0,1.02,-.3,.02),bico:()=>N().cl(.05,.08,.6,'#5b6472',0,-.52,.28,10,Math.PI/2).cl(.09,.05,.1,'#ffc61a',0,-.52,.6,10,Math.PI/2),
  livro:()=>N().cx(.4,.04,.28,'#ffffff',0,0,0,.01).cx(.42,.03,.3,'#e8425a',0,-.03,0,.01),halter:()=>N().cl(.03,.03,1.1,'#cfd4dc',0,0,0,8,0,Math.PI/2).cl(.16,.16,.1,'#2c3444',-.48,0,0,14,0,Math.PI/2).cl(.16,.16,.1,'#2c3444',.48,0,0,14,0,Math.PI/2),bolsa:()=>N().cx(.44,.4,.2,'#b98350',0,-.7,0,.06),placa:()=>N().cl(.03,.03,.7,'#b98350',0,-.7,.15,6).cx(.7,.42,.05,'#ffffff',0,-1.1,.15,.02).cx(.44,.06,.06,'#e8425a',0,-1.03,.15,0).cx(.3,.06,.06,'#e8425a',0,-1.16,.15,0),disco:()=>N().cl(.42,.42,.01,'#ffffff',0,.03,0,14)};
