/* A cena 3D: câmera, luz, esteiras, pessoas, partículas e toques. */
import*as T from'../lib/three.min.js';
import*as A from'./arte.js';
import{LINHAS,ETAPAS,SALAS,CIDADES,XI,XF,ZF,ALT}from'./dados.js';
import{S,R,COMP,ouvintes,lugarItem,faseItem,vel,parada,lim,rnd,energiaTem,energiaUsa,pilhaMax,docaMax,gargalo}from'./regras.js';
import{G}from'./gente.js';
const tela=document.querySelector('#tela');
const REND=new T.WebGLRenderer({canvas:tela,antialias:true,powerPreference:'high-performance'});
REND.toneMapping=T.NeutralToneMapping;REND.toneMappingExposure=.86;REND.shadowMap.enabled=true;REND.shadowMap.type=T.PCFShadowMap;
const C=new T.Scene();C.fog=new T.Fog('#a9dcf6',90,170);
{const p=new T.PMREMGenerator(REND);C.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;C.environmentIntensity=.42}
const hemi=new T.HemisphereLight('#dff1ff','#b9a98a',.55),sol=new T.DirectionalLight('#fff0d2',2.5);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.normalBias=.05;sol.shadow.bias=-.0004;C.add(hemi,sol,sol.target);
const cam=new T.PerspectiveCamera(26,1,1,400);
export const vista={x:-3,z:-3,d:46,ax:-3,az:-3,ad:46};
const DIR=new T.Vector3(.62,.82,.72).normalize();
let W=1,H=1,dpr=Math.min(2,devicePixelRatio||1),sombra=true;
export function medir(){const b=tela.parentElement.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;H=b.height;REND.setPixelRatio(dpr);REND.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
new ResizeObserver(medir).observe(tela.parentElement);
/* tela em pé precisa de mais distância para caber a mesma largura */
const zoomMin=18,zoomMax=()=>W<H?120:86;
export function foca(x,z,d){vista.ax=x;vista.az=z;if(d)vista.ad=d*(W<H?1.25:1)}
const v3=new T.Vector3(),raio=new T.Raycaster(),chao=new T.Plane(new T.Vector3(0,1,0),0);
export function projeta(x,y,z){v3.set(x,y,z).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H,v3.z<1&&Math.abs(v3.x)<1.15&&Math.abs(v3.y)<1.15]}
const mira=(x,y)=>raio.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);
const noChao=(x,y)=>{mira(x,y);return raio.ray.intersectPlane(chao,new T.Vector3())};

/* ---------- partes fixas e refeitas ---------- */
/* o que fica na rua desce junto com ela quando você sobe de andar */
const rua=new T.Group();C.add(rua);let pred=null,ext=null,extId='';export const andar=()=>R.ver;const baixo=()=>-R.ver*ALT;
function refazPredio(){
  const id=R.ver+'.'+S.cid;if(id===extId)return;extId=id;for(const o of[pred,ext])larga(o);pred=A.predio(R.ver);ext=A.fora(S.cid,R.ver);C.add(pred,ext);rua.position.y=baixo();
}
/* troca o andar à vista */
export function verAndar(a){if(a===R.ver||a<0||a>=S.and)return;R.ver=a;R.itens=[];refaz();ouvintes.forEach(f=>f('vista',{a}))}
const TX=A.texEsteira(),linhas={},salas={},maqs={};
const larga=o=>{if(!o)return;C.remove(o);o.traverse(q=>{if(q.isMesh&&q.geometry)q.geometry.dispose()})};
const coletora=A.esteira(XF+0,-11.4,XF+0,ZF+.1,2.35,'#ffd52e',TX);C.add(coletora);
const selo=(txt,x,y,z,bg='#1b2a4aee',fg='#fff',s=1)=>{const c=document.createElement('canvas');c.width=320;c.height=80;const g=c.getContext('2d');const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false}));o.scale.set(3*s,.75*s,1);o.position.set(x,y,z);o.renderOrder=5;o.userData.txt='';
  o.escreve=n=>{if(o.userData.txt===n)return;o.userData.txt=n;g.clearRect(0,0,320,80);g.font="42px 'Lilita One',sans-serif";const w=Math.min(312,g.measureText(n).width+36);g.fillStyle=bg;g.beginPath();g.roundRect(160-w/2,6,w,66,22);g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(n,160,41,w-24);t.needsUpdate=true};o.escreve(txt);return o};
const placas={};
function refazLinha(i){
  larga(linhas[i]);delete linhas[i];for(let k=0;k<4;k++)delete maqs[i+'.'+k];if(LINHAS[i].a!==R.ver)return;const g=new T.Group(),l=S.lin[i],L=LINHAS[i];linhas[i]=g;C.add(g);
  if(!l.on){const m=A.N();for(let k=0;k<3;k++)m.cx(1.1,.9,1,'#c98f4e',-9+k*5.5,.45,L.z,.04,k*.4).cx(.9,.8,.9,'#d9a566',-7.8+k*5.5,.4,L.z+.3,.04,-k*.3);g.add(m.malha());return}
  const e=A.esteira(XI+.6,L.z,XF+1.1,L.z,1.5,L.cor,TX);g.add(e);g.userData.tx=e.userData.tx;const a=A.alimentador(L.cor);a.position.set(XI-.2,0,L.z);g.add(a);
  ETAPAS.forEach((_,k)=>refazMaq(i,k));
}
function refazMaq(i,k){
  if(!linhas[i])return;const id=i+'.'+k,v=maqs[id],n=S.lin[i].e[k].l,p=A.porte(n);if(v&&v.p===p&&n&&v.pai===linhas[i])return;
  if(v){v.pai.remove(v.o);v.o.traverse(q=>q.geometry&&q.geometry.dispose())}
  let o;if(n)o=A.maquina(k,p);else{const m=A.N();for(const s of[-1,1])for(let j=0;j<4;j++)m.cx(.5,.03,.16,j%2?'#ffd52e':'#fff',-1+j*.66,.03,s*1.6,0);o=new T.Group();o.add(m.malha())}
  o.position.set(ETAPAS[k].x,0,LINHAS[i].z);linhas[i].add(o);maqs[id]={o,p:n?p:-1,pai:linhas[i],pulo:0,x:ETAPAS[k].x,z:LINHAS[i].z,an:o.userData};
}
function refazSala(s){larga(salas[s]);delete salas[s];if(SALAS[s].a!==R.ver)return;const g=S.sala[s]?A.sala(s):A.salaVazia(s);salas[s]=g;C.add(g);g.userData.pulo=0}
export function refaz(){
  refazPredio();  LINHAS.forEach((_,i)=>refazLinha(i));for(const s in SALAS)refazSala(s);rotulos();
}
export function rotulos(){
  LINHAS.forEach((L,i)=>ETAPAS.forEach((e,k)=>{const id=i+'.'+k,n=L.a===R.ver&&S.lin[i].on&&S.lin[i].e[k].l;let p=placas[id];if(!n){if(p)p.visible=false;return}if(!p){p=placas[id]=selo('',e.x,4.7,L.z);C.add(p)}p.visible=true;p.escreve(`${e.nome} ${n}`);p.position.y=4.6+A.porte(n)*.2+(k===1?.6:0)}));
  for(const s in SALAS){const d=SALAS[s];let p=placas[s];if(!S.sala[s]||d.a!==R.ver){if(p)p.visible=false;continue}if(!p){p=placas[s]=selo(d.nome,(d.x0+d.x1)/2,2.9,d.z0>5&&d.x0<9?d.z1-.6:d.z0+.7,'#fffffff0','#1b2a4a',.95);C.add(p)}p.visible=true}
}
/* caminhão, dinheiro e carros da rua */
const truck=A.caminhao();truck.position.set(XF,0,18.1);rua.add(truck);
const grana=A.dinheiro();grana.position.set(-14.6,0,14.9);grana.scale.setScalar(1.3);grana.visible=false;rua.add(grana);
const drone=A.drone();drone.visible=false;C.add(drone);const DP=[0,0,0];
const carros=['#35b56a','#f7f3ea','#e8425a','#3aa7e8'].map((c,i)=>{const o=A.carro(c);o.position.set(rnd(-55,55),0,i%2?21.4:19.9);if(i%2)o.rotation.y=Math.PI;o.userData.v=(i%2?1:-1)*rnd(5,8);rua.add(o);return o});

/* ---------- tudo que se repete vai em lote ---------- */
const M=new T.Matrix4(),B=new T.Matrix4(),K=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),Z=new T.Vector3(),cor=new T.Color();
function lote(geo,n,material=A.mat,som=true){const m=new T.InstancedMesh(geo,material,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=som;m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.setColorAt(0,cor.set('#fff'));C.add(m);return m}
const bota=(m,mt,c)=>{if(m.count>=m.instanceMatrix.count)return;const i=m.count++;m.setMatrixAt(i,mt);if(c)m.setColorAt(i,cor.set(c))};
const fecha=m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
const LB=lote(A.BLOCO().geo(),90),LG=lote(A.PRESENTE().geo(),260),LC=A.BRINQ.map(f=>lote(f(false).geo(),48)),LP=A.BRINQ.map(f=>lote(f(true).geo(),48));
const GP={};for(const k in A.PECAS)GP[k]=lote(A.PECAS[k]().geo(),k==='perna'||k==='pe'||k==='braco'||k==='mao'?300:150,A.mat,!['olhos','gravata','faixa','mao','copo'].includes(k));
const aro=lote(A.N().an(.5,.06,'#ffd52e',0,0,0,Math.PI/2).geo(),6,new T.MeshBasicMaterial({vertexColors:true}),false);
const matF=new T.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.5,roughness:1,depthWrite:false});
const FUM=lote(new T.IcosahedronGeometry(.3,1),70,matF,false),CON=lote(A.N().cx(.16,.16,.05,'#ffffff',0,0,0,0).geo(),160,A.mat,false);
const fumo=[],conf=[];
const solta=(x,y,z,n,cores,f=4)=>{for(let i=0;i<n&&conf.length<158;i++)conf.push({x,y,z,vx:rnd(-f,f)*.6,vy:rnd(f*.7,f*1.5),vz:rnd(-f,f)*.6,t:rnd(.8,1.5),c:cores[i%cores.length],r:rnd(0,6)})};
const FESTA=['#ffd52e','#e8425a','#3aa7e8','#35b56a','#ffffff','#8a5be0'];

const PELE=['#ffd9b8','#f0bd93','#d99a6a','#b87447','#8d5430','#633a20'],CAB=['#1d1310','#3a2214','#6d3c1c','#a8692c','#d9a441','#9a9592','#b3342b'];
const matriz=(o,x,y,z,rx=0,ry=0,rz=0,s=1)=>o.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),Z.set(s,s,s));
function gente(t){
  for(const k in GP)GP[k].count=0;aro.count=0;
  for(const p of G){
    /* na rua todo mundo é visto, um pouco mais abaixo */const naRua=p.a===0&&(p.papel==='rua'||p.z>13.4);if(p.anim==='some'||p.a!==R.ver&&!naRua)continue;const yb=naRua?baixo():0,a=p.anim,f=p.fase*(a==='anda'?p.v*3.9:1),s=p.esc,and=a==='anda',sen=a==='senta'||a==='come'||a==='digita';
    const y=sen?-.02:and?Math.abs(Math.sin(f))*.06:a==='trab'?Math.abs(Math.sin(p.fase*5))*.025:0;
    matriz(B,p.x,y*s+yb,p.z,0,p.rot,and?Math.sin(f)*.035:0,s);
    const pele=PELE[p.pele],op=p.papel==='operador',cr=p.papel==='crianca',cab=CAB[p.cabelo];
    bota(GP.tronco,B,p.cor);if(op||p.papel==='carregador'||p.papel==='mecanico')bota(GP.faixa,B);
    M.multiplyMatrices(B,matriz(K,0,a==='olha'?Math.sin(p.fase*2)*.02:0,0,0,a==='olha'?Math.sin(p.fase*.9)*.5:0,0));bota(GP.cabeca,M,pele);bota(GP.olhos,M);
    if(p.papel==='cozinheiro')bota(GP.chef,M,'#ffffff');else if(p.papel==='gerente'){bota(GP.cabelo,M,cab);bota(GP.gravata,B)}else if(op||p.papel==='carregador'||p.papel==='mecanico')bota(GP.capacete,M,op?'#ffd52e':p.papel==='mecanico'?'#ffffff':'#e8425a');else bota(p.corte===1?GP.longo:GP.cabelo,M,cab);
    const calca=p.papel==='rua'?['#3a5a9a','#5b6472','#7a4a2c'][p.id%3]:cr?'#3a5a9a':p.papel==='cozinheiro'?'#4a5058':p.papel==='escritorio'?'#2b3142':'#2f4a7c',per=sen?-1.45:0;
    for(const l of[-1,1]){
      M.multiplyMatrices(B,matriz(K,l*.16,.62,0,sen?per:and?Math.sin(f)*l*.75:0));bota(GP.perna,M,calca);bota(GP.pe,M,cr?'#ffffff':'#3a3f4c');
      let bx=0,bz=l*.08;if(and)bx=-Math.sin(f)*l*.7;if(p.leva)bx=-1.25;else if(a==='trab')bx=-1.05+Math.sin(p.fase*7+l)*.35;else if(a==='digita')bx=-1.1+Math.sin(p.fase*14+l*2)*.08;else if(a==='come')bx=l>0?-1.25-Math.max(0,Math.sin(p.fase*3))*.95:-.9;else if(a==='bebe')bx=l>0?-2:0;else if(a==='varre')bx=-.9+Math.sin(p.fase*3)*.35;else if(a==='senta')bx=-.5;
      if(p.feliz>2.6&&!and){bx=-2.8}
      M.multiplyMatrices(B,matriz(K,l*.4,1.24,0,bx,0,bz));bota(GP.braco,M,p.cor);bota(GP.mao,M,pele);
    }
    if(p.leva){M.multiplyMatrices(B,matriz(K,0,1.12,.5));bota(GP.caixa,M)}
    if(p.papel==='faxina'){M.multiplyMatrices(B,matriz(K,.32,0,.42,a==='varre'?Math.sin(p.fase*3)*.35:-.15));bota(GP.vassoura,M)}
    if(a==='bebe'){M.multiplyMatrices(B,matriz(K,.3,1.62,.4));bota(GP.copo,M)}
    if(R.ideia&&R.ideia.id===p.id){matriz(M,p.x,2.7+yb+Math.sin(t*5)*.1,p.z,0,t*2);bota(aro,M)}
  }
  for(const k in GP)fecha(GP[k]);fecha(aro);
}
const CP=['#ff6b81','#ffc61a','#5bc0ff','#f48abb','#5fd08a','#ffa04d','#8bd06a','#58d6e0','#db86e6'];
function brinquedos(t){
  const todos=[LB,LG,...LC,...LP];for(const m of todos)m.count=0;let n=0;
  for(const o of R.itens){
    const[x,z]=lugarItem(o),f=faseItem(o),ra=o.raro?1.35+Math.sin(t*6)*.12:1,tr=!parada(o.l)&&o.s<COMP?Math.sin(t*22+o.id)*.008:0;
    matriz(M,x,.93+tr,z,0,o.s<COMP?Math.PI-.35:-.35,0,f===4?.92*ra:ra);const c=o.raro?'#ffd21f':null;
    if(o.raro){o.p=[x,1.4,z];if(Math.random()<.12)solta(x,1.6,z,1,['#fff2a0'],1.6)}
    if(!f)bota(LB,M,c||'#c3cad5');else if(f===1)bota(LC[o.l],M,c||'#c3cad5');else if(f===2)bota(LC[o.l],M,c||'#ffb59a');else if(f===3)bota(LP[o.l],M,c||'#ffffff');else bota(LG,M,c||CP[o.l]);
    n++;
  }
  /* caixas empilhadas na carroceria */
  const q=Math.min(20,R.cam.n);for(let i=0;i<q;i++){matriz(M,truck.position.x-1.5+(i%5)*.8,baixo()+1.02+(i/10|0)*.66,truck.position.z-.55+((i/5|0)%2)*1.05,0,(i*37%10)*.02,0,.86);bota(LG,M,CP[i%3])}
  /* pilha de saída ao lado de cada linha e pilha da doca: mostram onde está parando */
  for(let i=R.ver*3;i<R.ver*3+3;i++){const l=S.lin[i];if(!l.on)continue;const k=Math.min(9,Math.ceil(l.b/pilhaMax(i)*9-.15));for(let j=0;j<k;j++){matriz(M,-15.9+(j%3)*.72-.4,(j/3|0)*.6,LINHAS[i].z-1.75,0,j*.3%.4,0,.8);bota(LG,M,CP[i])}}
  {let c=0,o=0;const m=docaMax();S.lin.forEach(l=>{if(l.on){c+=l.d;o+=m}});const k=Math.min(18,Math.ceil(c/o*18-.15));for(let j=0;j<k;j++){matriz(M,-22.6+(j%3)*.85,baixo()+(j/9|0)*.7,13.9+((j/3|0)%3)*.85,0,j*.5%.3,0,.95);bota(LG,M,CP[j%3])}}
  for(const m of todos)fecha(m);
}
let ultFumo=0;
function particulas(dt,t){
  if((ultFumo-=dt)<0){ultFumo=.13;const add=(x,y,z,c)=>fumo.length<68&&fumo.push({x:x+rnd(-.08,.08),y,z:z+rnd(-.08,.08),t:0,c});
    for(let i=R.ver*3;i<R.ver*3+3;i++){const m=maqs[i+'.1'];if(m&&m.an.fumo&&!parada(i)&&Math.random()<.45)add(m.x+m.an.fumo[0],m.an.fumo[1],m.z+m.an.fumo[2],'#ffffff')}
    for(const s of['refeit','energia','forja']){const f=salas[s]&&salas[s].userData.fumo;if(f&&Math.random()<.4)add(f[0],f[1],f[2],s==='energia'?'#b9bdc6':'#fff')}
    if(R.quebra){const m=maqs[R.quebra.l+'.'+R.quebra.k];if(m){add(m.x+rnd(-.5,.5),3,m.z,'#4a4a52');add(m.x,2.6,m.z+.6,'#6a6a72');if(Math.random()<.3)solta(m.x,2.4,m.z+1.2,3,['#ffd52e','#ff8a2b'],2.6)}}}
  FUM.count=0;for(let i=fumo.length;i--;){const p=fumo[i];p.t+=dt;if(p.t>2.2){fumo.splice(i,1);continue}const k=p.t/2.2;matriz(M,p.x+k*.7,p.y+k*2.3,p.z,k*2,k,0,(.35+k*1.3)*(k>.75?(1-k)*4:1));bota(FUM,M,p.c)}fecha(FUM);
  CON.count=0;for(let i=conf.length;i--;){const p=conf[i];p.t-=dt;if(p.t<=0){conf.splice(i,1);continue}p.vy-=9*dt;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;p.r+=dt*8;matriz(M,p.x,p.y,p.z,p.r,p.r*.7,0,Math.min(1,p.t*3));bota(CON,M,p.c)}fecha(CON);
}

/* ---------- sinais do jogo na cena ---------- */
const lugarMaq=(i,k)=>[ETAPAS[k].x,LINHAS[i].z],aqui=i=>LINHAS[i].a===R.ver;
ouvintes.push((n,d)=>{
  if(n==='andar'){refaz();verAndar(d.a);for(let k=0;k<4;k++)solta(-12+k*8,3,0,16,FESTA,6);foca(-1,0,60);return}if(n==='mudou'){refaz();return}
  if((d.i!=null&&!aqui(d.i))||(d.l!=null&&d.k!=null&&LINHAS[d.l]&&!aqui(d.l)))return;
  if(n==='linha'){refazLinha(d.i);rotulos();for(let k=0;k<4;k++)solta(-14+k*5,2,LINHAS[d.i].z,14,FESTA,5);foca(-5,LINHAS[d.i].z+1,42)}
  if((n==='subiu'||n==='marco'||n==='abriu')&&d.k!=null){refazMaq(d.i,d.k);rotulos();const m=maqs[d.i+'.'+d.k];m.pulo=1;const[x,z]=lugarMaq(d.i,d.k);solta(x,3.4,z,n==='subiu'?4:26,FESTA,n==='subiu'?2.6:5)}
  if((n==='subiu'||n==='marco')&&d.cad){const z=d.cad==='T'?2:16;solta(XF,d.cad==='T'?1.6:2+baixo(),z,n==='marco'?26:5,FESTA,n==='marco'?5:3);return}
  if((n==='sala'||n==='item')&&SALAS[d.s].a===R.ver){refazSala(d.s);rotulos();const q=SALAS[d.s];salas[d.s].userData.pulo=n==='sala'?1:.35;solta((q.x0+q.x1)/2,1.6,(q.z0+q.z1)/2,n==='sala'?40:10,FESTA,5)}
  if(n==='bate'){const[x,z]=lugarMaq(d.l,d.k);solta(x,2.2,z+1.4,7,['#ffd52e','#ff8a2b','#fff'],3.5);if(maqs[d.l+'.'+d.k])maqs[d.l+'.'+d.k].pulo=.6}
  if(n==='consertou'){const[x,z]=lugarMaq(d.l,d.k);solta(x,3,z,16,['#4fe08a','#fff'],4)}
  if(n==='raro'&&d.o.p)solta(...d.o.p,34,['#ffd21f','#fff2a0','#ff8a2b'],5);
  if(n==='caixinha')solta(-14.6,.8+baixo(),14.9,18,['#35b56a','#ffd52e'],4);
  if(n==='drone')solta(...DP,30,FESTA,5);
  if(n==='missao'||n==='premio')solta(vista.x,3,vista.z,40,FESTA,6);
});

/* ---------- toque: arrasta, aproxima e escolhe ---------- */
const alvos=[];const caixa=(id,x0,x1,z0,z1,h)=>alvos.push({id,b:new T.Box3(new T.Vector3(x0,0,z0),new T.Vector3(x1,h,z1))});
caixa('T',XF-1.4,XF+1.3,-12,12.8,1.2);caixa('E',-21.5,-12.2,13.6,20,2.6);caixa('A',6.4,9.6,-13.7,-12.9,3.6);
LINHAS.forEach((l,i)=>ETAPAS.forEach((e,k)=>caixa(i+'.'+k,e.x-1.5,e.x+1.5,l.z-1.6,l.z+1.7,3.3)));LINHAS.forEach((l,i)=>caixa('L'+i,XF+1.5,XI+1.2,l.z-1.4,l.z+1.5,1.3));
for(const s in SALAS){const d=SALAS[s];caixa(s,d.x0,d.x1,d.z0,d.z1,1.2)}
let escolhe=()=>{};export const aoEscolher=f=>{escolhe=f};
/* o que está perto do dedo tem prioridade sobre o que está atrás */
/* a linha precisa estar no andar à vista; a doca acompanha a rua */
const existe=id=>id==='T'||id==='E'?true:id==='A'?true:id[0]==='L'?LINHAS[+id[1]].a===R.ver&&!S.lin[+id[1]].on:/^\d/.test(id)?LINHAS[+id[0]].a===R.ver&&S.lin[+id[0]].on:SALAS[id].a===R.ver;
function alvo(x,y){
  mira(x,y);let m=null,md=1e9;const q=new T.Vector3(),b=new T.Box3();for(const a of alvos){if(!existe(a.id))continue;b.copy(a.b);if(a.id==='E'){b.min.y+=baixo();b.max.y+=baixo()}if(raio.ray.intersectBox(b,q)){const d=q.distanceTo(raio.ray.origin);if(d<md){md=d;m=a.id}}}return m;
}
function toque(x,y){
  const perto=(px,py,pz,r)=>{const[a,b,ok]=projeta(px,py,pz);return ok&&Math.hypot(a-x,b-y)<r};
  for(const o of R.itens)if(o.raro&&o.p&&perto(...o.p,38))return escolhe('raro',o);
  if(R.ideia){const p=G.find(p=>p.id===R.ideia.id);if(p&&p.a===R.ver&&(perto(p.x,2.5,p.z,38)||perto(p.x,1.2,p.z,26)))return escolhe('ideia',p)}
  if(R.drone&&perto(...DP,52))return escolhe('drone');
  if(R.caixinha>0&&perto(-14.6,.6+baixo(),14.9,46))return escolhe('caixinha');
  const m=alvo(x,y);
  escolhe(m?'lugar':'nada',m);
}
let segura=null,segT=0;const setorDe=id=>!id?null:id==='T'||id==='E'?id:/^\d/.test(id)?'L'+id[0]:null;
const dedos=new Map();let moveu=0,pinca=0,inercia=[0,0];
const xy=e=>{const b=tela.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
tela.addEventListener('pointerdown',e=>{dedos.set(e.pointerId,xy(e));segura=null;clearTimeout(segT);if(dedos.size===1){moveu=0;const a=xy(e);segT=setTimeout(()=>{if(moveu<=7&&dedos.size===1){segura=setorDe(alvo(...a));if(segura)escolhe('segura',segura)}},380)}else{moveu=99;pinca=0}try{tela.setPointerCapture(e.pointerId)}catch(q){}inercia=[0,0]});
tela.addEventListener('pointermove',e=>{
  const a=dedos.get(e.pointerId);if(!a)return;const b=xy(e);
  if(dedos.size===1){moveu+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(moveu>7){const p=noChao(...a),q=noChao(...b);if(p&&q){const dx=lim(p.x-q.x,-6,6),dz=lim(p.z-q.z,-6,6);vista.x+=dx;vista.z+=dz;vista.ax=vista.x;vista.az=vista.z;inercia=[dx,dz]}}}
  dedos.set(e.pointerId,b);
  if(dedos.size===2){const[p,q]=[...dedos.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pinca)vista.ad=vista.d=lim(vista.d*pinca/d,zoomMin,zoomMax());pinca=d}
});
const solto=e=>{const a=dedos.get(e.pointerId),op=segura;segura=null;clearTimeout(segT);dedos.delete(e.pointerId);pinca=0;if(e.type==='pointerup'&&a&&moveu<=7&&!dedos.size&&!op)toque(...a);if(e.type==='pointerup'&&moveu>7&&!dedos.size){vista.ax+=inercia[0]*5;vista.az+=inercia[1]*5}};
tela.addEventListener('pointerup',solto);tela.addEventListener('pointercancel',solto);
tela.addEventListener('wheel',e=>{e.preventDefault();vista.ad=lim(vista.ad*Math.exp(e.deltaY*.0011),zoomMin,zoomMax())},{passive:false});
export const operando=()=>moveu<=7?segura:null;
export const aproxima=k=>{vista.ad=lim(vista.ad*k,zoomMin,zoomMax())};export const anda=(x,z)=>{vista.ax+=x;vista.az+=z};

/* ---------- quadro ---------- */
const CEU=[new T.Color('#a9dcf6'),new T.Color('#2a3a6e')],LUA=new T.Color('#060818'),LSOL=[new T.Color('#fff0d2'),new T.Color('#8fa6ff')],ceu=new T.Color();let lento=0,quadros=0,T0=0;
export function desenha(dt){
  T0+=dt;const t=T0;
  vista.ax=lim(vista.ax,-19,19);vista.az=lim(vista.az,-16,16);const k=1-Math.exp(-dt*9);vista.x+=(vista.ax-vista.x)*k;vista.z+=(vista.az-vista.z)*k;vista.d+=(vista.ad-vista.d)*k;
  cam.position.set(vista.x+DIR.x*vista.d,DIR.y*vista.d,vista.z+DIR.z*vista.d);cam.lookAt(vista.x,0,vista.z);
  C.fog.near=vista.d+45;C.fog.far=vista.d+120;
  /* dia e noite a cada 6 minutos, com a noite ainda clara para jogar */
  const n=lim(Math.sin(S.foi/360*Math.PI*2-1.4)*1.7-.55,0,1),falha=R.apagao>0?.35+(Math.sin(t*31)>.2?.12:0):energiaTem()<energiaUsa()&&Math.sin(t*9)>.93?.6:1;
  CEU[0].set(CIDADES[S.cid].ceu);ceu.copy(CEU[0]).lerp(S.cid===3?LUA:CEU[1],n);C.background=ceu;C.fog.color.copy(ceu);sol.color.copy(LSOL[0]).lerp(LSOL[1],n);sol.intensity=(2.5-1.5*n)*(falha<1?.55:1);hemi.intensity=(.55+.25*n)*falha;C.environmentIntensity=(.42-.1*n)*falha;pred.userData.vidro.emissiveIntensity=n*.9*falha;
  sol.target.position.set(vista.x,0,vista.z);const q=lim(vista.d*.62,20,40);if(Math.abs(sol.shadow.camera.right-q)>2){Object.assign(sol.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:1,far:110});sol.shadow.camera.updateProjectionMatrix()}sol.position.set(vista.x+16,42,vista.z+20);
  /* esteiras e máquinas */
  LINHAS.forEach((_,i)=>{const l=linhas[i];if(l&&l.userData.tx&&!parada(i))l.userData.tx.offset.x-=vel(i)*dt/1.3});coletora.userData.tx.offset.x-=1.9*dt/1.3;
  for(const id in maqs){const m=maqs[id],i=+id[0],on=!parada(i)&&S.lin[i].on,a=m.an;m.pulo=Math.max(0,m.pulo-dt*2.6);const s=1+Math.sin(m.pulo*Math.PI)*.13;m.o.scale.set(s,1+(s-1)*1.5+(on&&m.p>=0?Math.sin(t*11+m.x)*.006:0),s);
    if(R.quebra&&id===R.quebra.l+'.'+R.quebra.k)m.o.rotation.z=Math.sin(t*38)*.022;else m.o.rotation.z=0;
    if(a.pistao)a.pistao.position.y=2.85+m.p*.14+(on?Math.abs(Math.sin(t*2.6*(1+S.lin[i].v*.03)+i))*.5:.3);if(a.leque)a.leque.rotation.y+=on?dt*7:0;if(a.giro)a.giro.rotation.y+=dt*4;if(a.brilho)a.brilho.material.color.setRGB(1,.45+Math.sin(t*9+i)*.12,.12)}
  for(const s in salas){const u=salas[s].userData;if(u.orbe){u.orbe.rotation.y+=dt;u.orbe.position.y=2+Math.sin(t*2)*.12}if(u.brasa)u.brasa.material.color.setRGB(1,.45+Math.sin(t*8)*.13,.12);if(u.pulo>0){u.pulo=Math.max(0,u.pulo-dt*2);salas[s].scale.y=1+Math.sin(u.pulo*Math.PI)*.25}}
  /* caminhão sai cheio e outro chega */
  const c=R.cam.t;truck.position.x=XF-(c>4.5?Math.pow((9-c)/4.5,2)*48:c>0?-Math.pow(c/4.5,2)*62:0);truck.position.y=c>0?Math.abs(Math.sin(t*20))*.03:0;
  grana.visible=R.caixinha>0;if(grana.visible){grana.rotation.y=Math.sin(t)*.2;grana.position.y=Math.abs(Math.sin(t*3))*.18}
  for(const o of carros){o.position.x+=o.userData.v*dt;if(Math.abs(o.position.x)>62)o.position.x=-62*Math.sign(o.userData.v)}
  drone.visible=!!R.drone;if(R.drone){const k=R.drone.t/16;DP[0]=-25+k*50;DP[1]=6.4+Math.sin(t*2.2)*.5;DP[2]=5-Math.sin(k*Math.PI)*8;drone.position.set(...DP);drone.rotation.set(Math.sin(t*2)*.08,.5,Math.sin(t*3)*.08);for(const h of drone.userData.h)h.rotation.y+=dt*30}
  gente(t);brinquedos(t);particulas(dt,t);
  for(const id in placas)placas[id].material.opacity=lim((78-vista.d*(W<H?.72:1))/14,0,1);
  REND.render(C,cam);
  /* aparelho sofrendo: baixa a nitidez e depois a sombra */
  quadros++;if(dt>.03)lento++;if(quadros>150&&S.opts.quality==='auto'&&!S.opts.batterySaver&&S.opts.fpsLimit===60){if(lento>95){if(dpr>1.1){dpr=Math.max(1,dpr-.5);medir()}else if(sombra){sombra=false;REND.shadowMap.autoUpdate=false;sol.castShadow=false}}quadros=lento=0}
}
export const info=()=>({...REND.info.render,dpr,sombra});
export{maqs};
export function limpaPlacas(){for(const id in placas){const p=placas[id],t=p.userData.txt;p.userData.txt='';p.escreve(t)}}

/* qualidade escolhida nos ajustes; no automático o jogo baixa sozinho se o aparelho sofrer */
export function qualidade(){
  const o=S.opts,q=o.batterySaver?'low':o.quality,tela=devicePixelRatio||1;dpr=Math.min(tela,q==='low'?1:q==='medium'?1.5:2);sombra=q!=='low';sol.castShadow=sombra;REND.shadowMap.autoUpdate=true;const n=q==='medium'?1024:2048;if(sol.shadow.mapSize.x!==n){sol.shadow.mapSize.set(n,n);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}medir();
}
/* planta em miniatura, só no computador */
export function miniMapa(c){
  const g=c.getContext('2d'),e=c.width/44,X=x=>(x+22)*e,Z=z=>(z+15)*e;g.fillStyle='#e8ecf3';g.fillRect(0,0,c.width,c.height);
  for(const s in SALAS){const d=SALAS[s];if(d.a!==R.ver)continue;g.fillStyle=S.sala[s]?d.cor:'#c9d0dc';g.globalAlpha=S.sala[s]?.75:.6;g.fillRect(X(d.x0),Z(d.z0),(d.x1-d.x0)*e,(d.z1-d.z0)*e)}g.globalAlpha=1;
  for(let i=R.ver*3;i<R.ver*3+3;i++){g.fillStyle=S.lin[i].on?LINHAS[i].cor:'#c9d0dc';g.fillRect(X(XF),Z(LINHAS[i].z-.8),(XI-XF)*e,1.6*e)}g.fillStyle='#ffc61a';g.fillRect(X(XF-1),Z(-12),2*e,26*e);
  g.fillStyle='#1b2a4a';for(const p of G)if(p.a===R.ver&&p.z<13.4)g.fillRect(X(p.x)-1,Z(p.z)-1,2.4,2.4);
  g.strokeStyle='#e8425a';g.lineWidth=2;const r=vista.d*.24*Math.min(1.5,W/H);g.strokeRect(X(vista.x-r),Z(vista.z-vista.d*.22),r*2*e,vista.d*.44*e);
}
