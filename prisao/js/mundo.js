/* A cena 3D: câmera, luz, pessoas, partículas e toques. */
import*as T from'../lib/three.min.js';
import*as A from'./arte.js';
import{NIVEIS,SKINS,SALAS,PRISOES,ETAPAS,BLOCOS,FASES,cela}from'./dados.js';
import{S,R,ouvintes,lim,rnd,ef,temSala,livres,guarda}from'./regras.js';
import{G,vis}from'./gente.js';
const tela=document.querySelector('#tela'),calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const REND=new T.WebGLRenderer({canvas:tela,antialias:true,powerPreference:'high-performance'});
/* a sombra é só do cenário parado e só é refeita quando algo muda; gente e veículo levam um disco escuro */
REND.toneMapping=T.NeutralToneMapping;REND.toneMappingExposure=.92;REND.shadowMap.enabled=true;REND.shadowMap.type=T.PCFShadowMap;REND.shadowMap.autoUpdate=false;
const sujo=()=>{REND.shadowMap.needsUpdate=true};
const C=new T.Scene();C.fog=new T.Fog('#a9dcf6',90,170);
{const p=new T.PMREMGenerator(REND);C.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;C.environmentIntensity=.5}
const hemi=new T.HemisphereLight('#e6f2ff','#cdb794',1.4),sol=new T.DirectionalLight('#fff0d2',2.3);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.normalBias=.06;sol.shadow.bias=-.0005;
sol.position.set(16,42,16);sol.target.position.set(0,0,-3);Object.assign(sol.shadow.camera,{left:-36,right:44,top:27,bottom:-27,near:1,far:110});C.add(hemi,sol,sol.target);
const cam=new T.PerspectiveCamera(26,1,1,400);
const D0=innerWidth<innerHeight?66:50;export const vista={x:4,z:4,d:D0,ax:4,az:4,ad:D0};
const DIR=new T.Vector3(.5,.86,.72).normalize();
let W=1,H=1,dpr=Math.min(2,devicePixelRatio||1),sombra=true;
export function medir(){const b=tela.parentElement.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;H=b.height;REND.setPixelRatio(dpr);REND.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
new ResizeObserver(medir).observe(tela.parentElement);
/* tela em pé precisa de mais distância para caber a mesma largura */
const zoomMin=18,zoomMax=()=>W<H?150:104;
/* o painel cobre parte da tela: leva o alvo para o pedaço que sobra */
export function foca(x,z,d,painel){const k=d?d*(W<H?1.3:1):vista.ad;if(painel){if(W<820){z+=k*.13;x+=k*.05}else{x+=k*.1;z-=k*.06}}vista.ax=x;vista.az=z;vista.ad=k}
const v3=new T.Vector3(),raio=new T.Raycaster(),chao=new T.Plane(new T.Vector3(0,1,0),0);
export function projeta(x,y,z){v3.set(x,y,z).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H,v3.z<1&&Math.abs(v3.x)<1.12&&Math.abs(v3.y)<1.12]}
const mira=(x,y)=>raio.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);
const noChao=(x,y)=>{mira(x,y);return raio.ray.intersectPlane(chao,new T.Vector3())};
export const longe=()=>vista.d>(W<H?96:70);

/* ---------- partes fixas e refeitas ---------- */
let chaoB=null,chaoD=-1,est=null;
function refazBase(){if(chaoD!==S.pr){larga(chaoB);chaoB=A.base(S.pr);C.add(chaoB);chaoD=S.pr;busN=-1;for(const o of carros)o.visible=!S.pr}if(est){larga(est);est=null}if(S.perm.estatua&&!S.pr){est=A.estatua();C.add(est)}}
const salas={},blocos=[],bus=new T.Group();C.add(bus);let busN=-1;
const larga=o=>{if(!o)return;o.parent&&o.parent.remove(o);o.traverse(q=>{if(q.isMesh&&q.geometry)q.geometry.dispose()})};
const selo=(txt,x,y,z,s=1)=>{const c=document.createElement('canvas');c.width=320;c.height=80;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false}));o.scale.set(3.2*s,.8*s,1);o.position.set(x,y,z);o.renderOrder=5;
  o.pinta=()=>{g.clearRect(0,0,320,80);g.font="42px 'Lilita One',sans-serif";const w=Math.min(312,g.measureText(txt).width+36);g.fillStyle='#fffffff0';g.beginPath();g.roundRect(160-w/2,6,w,66,22);g.fill();g.fillStyle='#1b2a4a';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,160,41,w-24);t.needsUpdate=true};o.pinta();return o};
const placas={};
export const limpaPlacas=()=>{for(const k in placas)placas[k].pinta()};
/* centro de cada lugar, para câmera, balão e placa */
export function centro(id){if(id==='bus')return[8,15];if(/^b\d$/.test(id)){const b=+id[1],c=cela(Math.min(b*8+7,Math.max(b*8,S.celas-1))),d=cela(b*8);return[(c.x+d.x)/2,c.z]}const d=SALAS[id];return[(d.x0+d.x1)/2,(d.z0+d.z1)/2]}
function refazSala(s){larga(salas[s]);const g=temSala(s)?A.sala(s):A.salaVazia(s);salas[s]=g;g.userData.pulo=0;C.add(g);if(temSala(s)&&!placas[s]){const d=SALAS[s];placas[s]=selo(d.nome,(d.x0+d.x1)/2,s==='agua'||s==='luz'?.7:1.5,d.cima?d.z1-.2:d.z1-.4,s==='agua'||s==='luz'?.85:1);C.add(placas[s])}sujo()}
function refazBloco(b){larga(blocos[b]);blocos[b]=A.bloco(b);C.add(blocos[b]);if(placas['b'+b]){C.remove(placas['b'+b]);delete placas['b'+b]}if(S.bl[b].on){const[x]=centro('b'+b),z=cela(b*8).cima?-21.6:-10.6;placas['b'+b]=selo(BLOCOS[b].nome,x,b<2?3.5:1.6,z,.95);C.add(placas['b'+b])}sujo()}
function refazBus(){if(busN===S.bus)return;busN=S.bus;larga(bus.children[0]);bus.add(S.pr?A.barco(S.bus):A.onibus(S.bus))}
export function refaz(){refazBase();for(const s in SALAS)refazSala(s);BLOCOS.forEach((_,b)=>refazBloco(b));refazBus()}
const van=A.caminhao();van.visible=false;C.add(van);
const carros=['#35b56a','#f7f3ea','#e8425a','#3aa7e8'].map((c,i)=>{const o=A.carro(c);o.position.set(rnd(-55,55),0,i%2?20.4:19);if(i%2)o.rotation.y=Math.PI;o.userData.v=(i%2?1:-1)*rnd(5,8);C.add(o);return o});
/* moldura do lugar escolhido */
const marca=new T.Group(),lados=[0,1,2,3].map(()=>{const o=new T.Mesh(new T.BoxGeometry(1,.05,1),new T.MeshBasicMaterial({color:'#ffd52e'}));marca.add(o);return o});marca.visible=false;C.add(marca);
export function escolhido(id){let a=null;if(id&&SALAS[id])a=SALAS[id];else if(/^b\d$/.test(id||'')){const b=+id[1],p=cela(b*8),q=cela(b*8+7);a={x0:Math.min(p.x,q.x)-1.6,x1:Math.max(p.x,q.x)+1.6,z0:p.z0,z1:p.z1}}marca.visible=!!a;if(a){const w=a.x1-a.x0+.7,d=a.z1-a.z0+.7,x=(a.x0+a.x1)/2,z=(a.z0+a.z1)/2;lados.forEach((o,i)=>{const h=i<2,k=i%2?1:-1;o.scale.set(h?w:.2,1,h?.2:d);o.position.set(x+(h?0:k*w/2),0,z+(h?k*d/2:0))})}}

/* ---------- tudo que se repete vai em lote ---------- */
const M=new T.Matrix4(),B=new T.Matrix4(),K=new T.Matrix4(),L2=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),Z=new T.Vector3(),cor=new T.Color();
function lote(geo,n,material=A.mat){const m=new T.InstancedMesh(geo,material,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.receiveShadow=material===A.mat;m.frustumCulled=false;m.count=0;m.setColorAt(0,cor.set('#fff'));C.add(m);return m}
const bota=(m,mt,c='#ffffff')=>{if(m.count>=m.instanceMatrix.count)return;const i=m.count++;m.setMatrixAt(i,mt);m.setColorAt(i,cor.set(c))};
const fecha=m=>{m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
const GP={},DUPLO=['perna','pe','braco','mao'];for(const k in A.PECAS)if(k!=='disco')GP[k]=lote(A.PECAS[k]().geo(),DUPLO.includes(k)?220:110);
const DIS=lote(A.PECAS.disco().geo(),130,new T.MeshBasicMaterial({color:'#2a2118',transparent:true,opacity:.26,depthWrite:false}));
const FUM=lote(new T.IcosahedronGeometry(.3,1),110,new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.62,depthWrite:false}));
const CON=lote(A.N().cx(.16,.16,.05,'#ffffff',0,0,0,0).geo(),200,new T.MeshBasicMaterial({vertexColors:true})),GOT=lote(A.N().cx(.035,.2,.035,'#ffffff',0,0,0,0).geo(),160,new T.MeshBasicMaterial({color:'#6fc6f2'}));
const fumo=[],conf=[];
const solta=(x,y,z,n,cores,f=4)=>{for(let i=0;i<n&&conf.length<196;i++)conf.push({x,y,z,vx:rnd(-f,f)*.6,vy:rnd(f*.7,f*1.5),vz:rnd(-f,f)*.6,t:rnd(.8,1.5),c:cores[i%cores.length],r:rnd(0,6)})};
const po=(x,y,z,c,k=1)=>{if(fumo.length<108)fumo.push({x:x+rnd(-.12,.12),y,z:z+rnd(-.12,.12),t:0,c,k})};
const poeira=(x0,x1,z0,z1)=>{for(let i=0;i<26;i++)po(rnd(x0,x1),.3,rnd(z0,z1),'#e6d6b8',1.5)};
const FESTA=['#ffd52e','#e8425a','#3aa7e8','#35b56a','#ffffff','#8a5be0'];

const PELE=['#ffd9b8','#f0bd93','#d99a6a','#b87447','#8d5430','#633a20'],CAB=['#1d1310','#3a2214','#6d3c1c','#a8692c','#d9a441','#9a9592','#b3342b'],ROUPA=['#4a86c8','#c94f6a','#4f9a62','#8a6fc0','#c9973a','#5b6472'],LAR='#ff8a2b';
const matriz=(o,x,y,z,rx=0,ry=0,rz=0,s=1)=>o.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),Z.set(s,s,s));
const NV=['#3c4454','#3c4454','#2c3444','#5a4a8a','#c9973a'],BOTA=['#3a3f4c','#8a5f38','#1b1e26','#c9973a'];
function gente(t){
  for(const k in GP)GP[k].count=0;DIS.count=0;
  for(const p of G){
    const a=p.pose||'para',s=p.esc,q=p.q,gu=p.tipo==='guarda',pr=p.tipo==='preso',and=a==='anda'||a==='corre'||p.corre,f=p.fase*(and?Math.min(17,p.v*3.4):1),sen=a==='senta'||a==='come'||a==='le',dei=a==='dorme'||a==='deita',pula=a==='protesta'||a==='festa'||a==='joga'&&Math.sin(p.fase*2+p.j*9)>.2;
    const uni=pr&&(!q.ck)&&!(p.sai&&p.sai.bom),y=sen?-.02:and?Math.abs(Math.sin(f))*.07:pula?Math.abs(Math.sin(p.fase*6+p.j*5))*.28:a==='trab'?Math.abs(Math.sin(p.fase*5))*.025:0;
    const br=a==='briga'?Math.sin(p.fase*24)*.09:0;
    if(dei)matriz(B,p.x,.72,p.z+.95,-Math.PI/2,0,0,s);else matriz(B,p.x+br,y*s-(a==='cava'?.35:0),p.z,a==='cava'?.5:0,p.rot,and?Math.sin(f)*.035:br,s);
    if(!dei){matriz(M,p.x,0,p.z,0,0,0,s);bota(DIS,M)}
    const pele=PELE[p.ap[0]],cab=CAB[p.ap[1]],banho=a==='banho',sk=SKINS[S.skin],nn=pr&&NIVEIS[q.nv],gd=gu?guarda(p.i):null,roupa=gu?sk.a:uni?banho?'#ffffff':nn.cor:p.tipo==='juiz'?'#22252d':p.tipo==='enfermagem'||p.tipo==='cozinheiro'?'#ffffff':p.tipo==='revista'||p.tipo==='foto'?'#33529c':p.tipo==='biblio'?'#7d55c8':ROUPA[p.ap[3]];
    bota(GP.tronco,B,roupa);if(uni&&!banho)bota(GP.listra,B,nn.li);if(p.tipo==='juiz')bota(GP.toga,B);
    M.multiplyMatrices(B,matriz(K,0,0,0,0,a==='para'?Math.sin(p.fase*.8+p.j*7)*.3:0,0));bota(GP.cabeca,M,pele);if(!dei)bota(GP.olhos,M);
    if(p.tipo==='cozinheiro')bota(GP.chef,M);else if(gu||p.tipo==='revista'||p.tipo==='foto'){if(gu&&S.gr.colete>2){bota(GP.elmo,M,NV[S.gr.colete]);if(S.gr.colete>3)bota(GP.viseira,M)}else bota(GP.quepe,M,gu?sk.b:'#26407e')}
    else{const e=p.ap[2];if(e!==2)bota(e===1?GP.longo:e===4?GP.moicano:e===5?GP.cacho:GP.cabelo,M,cab);if(e===2||e===3)bota(GP.barba,M,cab)}
    if(pr&&!dei){if(p.ap[4]===1)bota(GP.oculos,M);if(p.ap[4]===3)bota(GP.cicatriz,M)}
    if(p.tipo==='enfermagem')bota(GP.cruz,B);if(gu){if(gd.q[0]||S.gr.colete)bota(GP.colete,B,gd.q[0]?['','#7f8b9c','#2f7fe0','#8a4be0','#ffc61a'][gd.q[0]]:NV[S.gr.colete]);if(S.gr.colete>1||gd.c==='choque')bota(GP.ombro,B,gd.c==='choque'?'#16181d':NV[S.gr.colete]);if(gd.c==='k9'){matriz(M,p.x+Math.cos(p.rot)*.75,and?Math.abs(Math.sin(f*1.3))*.06:0,p.z-Math.sin(p.rot)*.75,0,p.rot,0);bota(GP.cao,M)}if(S.gr.radio)bota(GP.radio,B);if(S.eq===5)bota(GP.jato,B)}
    const calca=gu?sk.b:uni?banho?'#7fb8d8':nn.cal:p.tipo==='juiz'?'#22252d':p.tipo==='enfermagem'?'#8fd6b8':p.tipo==='cozinheiro'?'#4a5058':['#3a5a9a','#5b6472','#7a4a2c'][p.id%3],per=sen?-1.45:0;
    for(const l of[-1,1]){
      M.multiplyMatrices(B,matriz(K,l*.16,.62,0,sen?per:and?Math.sin(f)*l*.8:0));bota(GP.perna,M,calca);bota(GP.pe,M,gu?BOTA[S.gr.bota]:pr&&uni?'#ffffff':'#3a3f4c');
      let bx=0,bz=l*.08;
      if(and)bx=-Math.sin(f)*l*.75;else if(a==='trab'||a==='pega')bx=-1.05+Math.sin(p.fase*7+l)*.35;else if(a==='come')bx=l>0?-1.25-Math.max(0,Math.sin(p.fase*3))*.95:-.9;else if(a==='le')bx=-1.1;else if(a==='varre')bx=-.9+Math.sin(p.fase*3)*.35;else if(a==='senta')bx=-.5;else if(a==='bracos'||a==='festa'||a==='protesta')bx=-2.75+Math.sin(p.fase*8+l)*.2;else if(banho){bx=-2.4+Math.sin(p.fase*9+l*2)*.35;bz=-l*.35}else if(a==='peso')bx=-1.9-Math.sin(p.fase*2.4)*.75;else if(a==='joga')bx=l>0?-1.6+Math.sin(p.fase*5)*.9:-.7;else if(a==='cava')bx=-1.4+Math.sin(p.fase*9+l*1.5)*.6;else if(a==='briga'||a==='briga2')bx=-1.4+Math.sin(p.fase*15+l*1.6)*.7;
      if(p.tipo==='visita'&&a==='senta'&&l>0)bx=-1.9+Math.sin(p.fase*5)*.25;
      M.multiplyMatrices(B,matriz(K,l*.4,1.24,0,bx,0,bz));bota(GP.braco,M,roupa);bota(GP.mao,M,pele);if(pr&&p.ap[4]===2)bota(GP.tatu,M);
      /* o que a guarda carrega: arma na direita, escudo na esquerda */
      if(gu&&S.eq){if(l<0){const e=S.eq;bota(e===5?GP.bico:e===4?GP.choque:e===3?GP.spray:GP.cassetete,M)}else if(S.eq>=2&&S.eq<5)bota(GP.escudo,M)}
      if(a==='protesta'&&l<0&&p.id%2){matriz(K,0,0,0,Math.PI*.95);L2.multiplyMatrices(M,K);matriz(K,0,1.02,0);L2.multiply(K);bota(GP.placa,L2)}
    }
    if(a==='varre'){M.multiplyMatrices(B,matriz(K,.32,0,.42,Math.sin(p.fase*3)*.35));bota(GP.vassoura,M)}if(a==='le'){M.multiplyMatrices(B,matriz(K,0,1.12,.55,-.5));bota(GP.livro,M)}
    if(a==='peso'){M.multiplyMatrices(B,matriz(K,0,1.55+Math.sin(p.fase*2.4)*.32,.48));bota(GP.halter,M)}
  }
  for(const v of[bus,van,...carros])if(v.visible&&Math.abs(v.position.x)<50)for(const k of[-1.6,0,1.6]){matriz(M,v.position.x+k*(v===bus?1.35:.8),.001,v.position.z,0,0,0,v===bus?3.4:2.4);bota(DIS,M)}
  for(const k in GP)fecha(GP[k]);fecha(DIS);
}
let uf=0;
function particulas(dt,t){
  if((uf-=dt)<0){uf=.12;
    for(const s of['cozinha','luz']){const f=salas[s]&&salas[s].userData.fumo;if(f&&Math.random()<.35&&!(R.falha&&R.falha.k==='luz'))po(f[0],f[1],f[2],s==='luz'?'#b9bdc6':'#ffffff')}
    if(R.falha){const[x,z]=centro(R.falha.k);if(R.falha.k==='luz'){po(x,1.8,z+1,'#4a4a52');if(Math.random()<.4)solta(x+rnd(-1,1),1.8,z+1,3,['#ffd52e','#ff8a2b'],2.4)}else solta(x,2.4,z,4,['#6fc6f2','#bfeaff'],3)}
    if(R.sai.some(o=>o.corre))0;const c=R.crise;if(c&&(c.k==='briga'||c.k==='rebeliao')){const n=c.k==='briga'?4:7;for(let i=0;i<n;i++){const w=c.k==='briga'?.7:9;po(c.x+rnd(-w,w),rnd(.3,1.4),c.z+rnd(-.8,.8),i%2?'#efe4cd':'#ffffff',1.35)}if(Math.random()<.5)solta(c.x+(c.k==='briga'?0:rnd(-8,8)),1.6,c.z,2,['#ffd52e','#ffffff'],2.6)}
    if(c&&c.k==='tunel')solta(c.x,.2,c.z,2,['#a8743f','#8a5f38'],2.2);
    if(c&&S.eq===5&&c.ch<=0){const g=G.find(p=>p.tipo==='guarda');if(g)solta(c.vx||c.x,1.4,c.z,3,['#6fc6f2','#ffffff'],3)}}
  FUM.count=0;for(let i=fumo.length;i--;){const p=fumo[i];p.t+=dt;if(p.t>1.6){fumo.splice(i,1);continue}const k=p.t/1.6;matriz(M,p.x+k*.4,p.y+k*1.6,p.z,k*2,k,0,(.4+k*1.1)*p.k*(k>.7?(1-k)*3.3:1));bota(FUM,M,p.c)}fecha(FUM);
  CON.count=0;for(let i=conf.length;i--;){const p=conf[i];p.t-=dt;if(p.t<=0){conf.splice(i,1);continue}p.vy-=9*dt;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;p.r+=dt*8;matriz(M,p.x,p.y,p.z,p.r,p.r*.7,0,Math.min(1,p.t*3));bota(CON,M,p.c)}fecha(CON);
  /* chuveiro: a água some quando falta */
  GOT.count=0;const ag=ef('agua'),n=ag<.45?0:ag<1?4:14;for(const q of R.vg.banho)if(q&&n){const v=vis(q);if(v&&!v.cam.length)for(let i=0;i<n;i++){const k=(t*1.7+i*.37)%1;matriz(M,q.lug.x+Math.sin(i*2.4)*.2,2.15-k*2.1,q.lug.z+Math.cos(i*3.1)*.2);bota(GOT,M)}}fecha(GOT);
}

/* ---------- sinais do jogo na cena ---------- */
let treme=0;const mudou=new Set();const pulo=(id,k)=>{const o=salas[id];if(o)o.userData.pulo=k};
ouvintes.push((n,d)=>{
  if(d.s&&SALAS[d.s]&&['subiu','marco','vaga','forca'].includes(n)){const[x,z]=centro(d.s);refazSala(d.s);pulo(d.s,n==='subiu'?.3:.6);solta(x,2,z,n==='subiu'?5:26,FESTA,n==='subiu'?2.6:5)}
  if(n==='ala'){const q=SALAS[d.s];refazSala(d.s);pulo(d.s,1);poeira(q.x0,q.x1,q.z0,q.z1);solta(...[(q.x0+q.x1)/2,2,(q.z0+q.z1)/2],44,FESTA,6)}
  if(n==='bloco'){refazBloco(d.b);refazBloco(Math.min(3,d.b+1));const[x,z]=centro('b'+d.b);poeira(x-6,x+6,z-1,z+1);solta(x,2,z,40,FESTA,6)}
  if(n==='cela'){const b=d.c>>3,o=cela(d.c);refazBloco(b);if(S.celas%8===0&&b<3)refazBloco(b+1);poeira(o.x-1.5,o.x+1.5,o.z0,o.z1);solta(o.x,1.6,o.z,18,FESTA,4)}
  if(n==='mobilia'){mudou.add(d.b);const k=d.b*8;for(let c=k;c<Math.min(k+8,S.celas);c++)if(!(d.c>=0)||d.c===c){const o=cela(c);solta(o.x,1,o.z,3,FESTA,3)}}
  if(n==='programa'){refazSala('patio')}if(n==='estatua')refazBase();if(n==='apreendeu'){const v=vis(d.p);if(v)solta(v.x,1.8,v.z,10,['#ffd52e','#e8425a'],3)}
  if(n==='geral')for(const p of G)if(p.tipo==='guarda')solta(p.x,2,p.z,4,['#ffffff','#ffd52e'],3);
  if(['guarda','treino','equipou'].includes(n)){refazSala('guarda');pulo('guarda',.5);for(const p of G)if(p.tipo==='guarda'&&n==='equipou')solta(p.x,2,p.z,6,['#ffd52e','#ffffff'],3);solta(23,2,6,14,FESTA,4)}
  if(n==='onibus'){refazBus();solta(bus.position.x,3,16.6,16,FESTA,4)}
  if(n==='encomenda'||n==='pagou'&&d.e==='oficina')refazSala('oficina');
  if(n==='bate'){solta(d.vx||d.x,1.6,d.z,10,['#ffd52e','#ffffff'],3.6)}if(n==='acao'){for(let i=0;i<4;i++)solta(-7+i*5,1.5,0,14,d.k==='jato'?['#6fc6f2','#ffffff']:d.k==='negociar'?['#35b56a','#ffffff']:['#33529c','#ffd52e'],5)}
  if(n==='fim'&&d.venceu)solta(d.c.vx||d.c.x,2,d.c.z,30,FESTA,5);if(n==='saiu'&&d.bom)solta(2.9,2,12.4,34,FESTA,6);if(n==='religou'){const[x,z]=centro(d.k);solta(x,2.4,z,16,['#4fe08a','#fff'],4)}
  if(n==='missao')solta(vista.x,3,vista.z,40,FESTA,6);if(n==='crise'&&d.k==='rebeliao'&&!calma)treme=.7;
});

/* ---------- toque: arrasta, aproxima e escolhe ---------- */
const alvos=[];const caixa=(id,x0,x1,z0,z1,h)=>alvos.push({id,b:new T.Box3(new T.Vector3(x0,0,z0),new T.Vector3(x1,h,z1))});
for(const s in SALAS){const d=SALAS[s];caixa(s,d.x0,d.x1,d.z0,d.z1,s==='agua'?3.4:.8)}BLOCOS.forEach((_,b)=>{const p=cela(b*8),q=cela(b*8+7);caixa('b'+b,Math.min(p.x,q.x)-1.6,Math.max(p.x,q.x)+1.6,p.z0,p.z1,.8)});
let escolhe=()=>{};export const aoEscolher=f=>{escolhe=f};
function alvo(x,y){mira(x,y);let m=null,md=1e9;const q=new T.Vector3();for(const a of alvos)if(raio.ray.intersectBox(a.b,q)){const d=q.distanceTo(raio.ray.origin);if(d<md){md=d;m=a.id}}return m}
function toque(x,y){
  const dist=(px,py,pz)=>{const[a,b,ok]=projeta(px,py,pz);return ok?Math.hypot(a-x,b-y):1e9},c=R.crise;
  if(c){const w=c.k==='rebeliao';let d=dist(c.vx!=null?c.vx:c.x,1,c.z);if(w)for(const q of c.g){const v=vis(q);if(v)d=Math.min(d,dist(v.x,1,v.z))}if(d<54)return escolhe('crise')}
  if(R.falha){const[a,b]=centro(R.falha.k);if(dist(a,1.5,b)<60)return escolhe('falha')}
  if(dist(bus.position.x,1.4,16.6)<44)return escolhe('lugar','bus');
  /* gente só de perto, para não atrapalhar o toque na sala */
  if(vista.d<(W<H?52:40)){let m=null,md=24;for(const p of G)if(p.q&&S.presos.includes(p.q)){const d=dist(p.x,1.1,p.z);if(d<md){md=d;m=p}}if(m)return escolhe('preso',m.q)}
  const m=alvo(x,y);escolhe(m?'lugar':'nada',m);
}
const dedos=new Map();let moveu=0,pinca=0,inercia=[0,0];
const xy=e=>{const b=tela.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
tela.addEventListener('pointerdown',e=>{dedos.set(e.pointerId,xy(e));if(dedos.size===1)moveu=0;else{moveu=99;pinca=0}try{tela.setPointerCapture(e.pointerId)}catch(q){}inercia=[0,0]});
tela.addEventListener('pointermove',e=>{
  const a=dedos.get(e.pointerId);if(!a)return;const b=xy(e);
  if(dedos.size===1){moveu+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(moveu>7){const p=noChao(...a),q=noChao(...b);if(p&&q){const dx=lim(p.x-q.x,-6,6),dz=lim(p.z-q.z,-6,6);vista.x+=dx;vista.z+=dz;vista.ax=vista.x;vista.az=vista.z;inercia=[dx,dz]}}}
  dedos.set(e.pointerId,b);
  if(dedos.size===2){const[p,q]=[...dedos.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pinca)vista.ad=vista.d=lim(vista.d*pinca/d,zoomMin,zoomMax());pinca=d}
});
const solto=e=>{const a=dedos.get(e.pointerId);dedos.delete(e.pointerId);pinca=0;if(e.type!=='pointerup'||dedos.size||!a)return;if(moveu<=7)toque(...a);else{vista.ax+=inercia[0]*5;vista.az+=inercia[1]*5}};
tela.addEventListener('pointerup',solto);tela.addEventListener('pointercancel',solto);
tela.addEventListener('wheel',e=>{e.preventDefault();vista.ad=lim(vista.ad*Math.exp(e.deltaY*.0011),zoomMin,zoomMax())},{passive:false});
export const aproxima=k=>{vista.ad=lim(vista.ad*k,zoomMin,zoomMax())};export const anda=(x,z)=>{vista.ax+=x;vista.az+=z};

/* ---------- quadro ---------- */
const CEU=[new T.Color(PRISOES[0].ceu),new T.Color('#2a3a6e')],LSOL=[new T.Color('#fff0d2'),new T.Color('#8fa6ff')],ceu=new T.Color();let lento=0,quadros=0,T0=0,noite=0;
export function desenha(dt){
  if(mudou.size){for(const b of mudou)refazBloco(b);mudou.clear()}
  T0+=dt;const t=T0,f=FASES[R.f].id;
  vista.ax=lim(vista.ax,-27,36);vista.az=lim(vista.az,-21,18);const k=1-Math.exp(-dt*9);vista.x+=(vista.ax-vista.x)*k;vista.z+=(vista.az-vista.z)*k;vista.d+=(vista.ad-vista.d)*k;
  treme=Math.max(0,treme-dt);const tr=treme?Math.sin(t*55)*treme*.22:0;
  cam.position.set(vista.x+DIR.x*vista.d+tr,DIR.y*vista.d,vista.z+DIR.z*vista.d);cam.lookAt(vista.x+tr,0,vista.z);C.fog.near=vista.d+45;C.fog.far=vista.d+130;
  /* a noite é a hora de dormir; na falta de luz tudo escurece e pisca */
  noite+=((f==='dormir'?1:f==='jantar'?.42:f==='visita'?.12:R.storm?.5:0)-noite)*(1-Math.exp(-dt*.9));const raio2=R.storm&&!calma&&Math.sin(t*.9)>.985,el=ef('luz'),fa=raio2?1.7:R.falha&&R.falha.k==='luz'?.42+(Math.sin(t*31)>.2?.12:0):el<1?(Math.sin(t*9)>.86?.62:.82):1;
  ceu.set(PRISOES[S.pr].ceu).lerp(CEU[1],noite);C.background=ceu;C.fog.color.copy(ceu);sol.color.copy(LSOL[0]).lerp(LSOL[1],noite);sol.intensity=(2.3-1.45*noite)*(fa<.6?.6:1);hemi.intensity=(1.4-.2*noite)*fa;C.environmentIntensity=(.5-.15*noite)*fa;
  for(const s in salas){const u=salas[s].userData;if(u.bola){const j=R.vg.quadra.some(Boolean);u.bola.visible=j;u.bola.position.set(-14.75+Math.sin(t*1.1)*3,.3+Math.abs(Math.sin(t*3.2))*2.1,6.7+Math.sin(t*1.7)*2)}if(u.pulo>0){u.pulo=Math.max(0,u.pulo-dt*2);salas[s].scale.y=1+Math.sin(u.pulo*Math.PI)*.22;sujo()}}
  const b=R.bus,ease=x=>1-(1-x)**2,L=9.6;bus.visible=b.e!=='longe';bus.position.set(b.e==='vem'?L+ease(b.t/4>1?1:b.t/4)*0+(b.t/4)**2*52:b.e==='vai'?L-((5-b.t)/5)**2*70:L,b.e==='vem'||b.e==='vai'?Math.abs(Math.sin(t*18))*.03:0,16.6);
  const c=R.caminhao;van.visible=c>0;if(c>0)van.position.set(c>6?16+((c-6)/3)**2*45:c>3.5?16:16-((3.5-c)/3.5)**2*75,0,18.4);
  for(const o of carros){o.position.x+=o.userData.v*dt;if(Math.abs(o.position.x)>62)o.position.x=-62*Math.sign(o.userData.v)}
  marca.position.y=.07+Math.sin(t*4)*.02;gente(t);particulas(dt,t);chuva(t);
  for(const id in placas)placas[id].material.opacity=lim(((W<H?92:70)-vista.d)/12,0,1);
  REND.render(C,cam);
  /* aparelho sofrendo: baixa a nitidez e depois a sombra */
  quadros++;if(dt>.03)lento++;if(quadros>150){if(S.opts.quality==='auto'&&!S.opts.batterySaver&&S.opts.fpsLimit===60&&lento>95){if(dpr>1.1){dpr=Math.max(1,dpr-.5);medir()}else if(sombra){sombra=false;sol.castShadow=false;sujo()}}quadros=lento=0}
}
/* chuva da tempestade, em volta da câmera */
const CHU=lote(A.N().cx(.03,.9,.03,'#ffffff',0,0,0,0).geo(),240,new T.MeshBasicMaterial({color:'#cfe6ff',transparent:true,opacity:.55}));
function chuva(t){CHU.count=0;if(R.storm)for(let i=0;i<240;i++){const k=(t*1.6+i*.618)%1,r=vista.d*.42;matriz(M,vista.x+((i*7.31)%2-1)*r,(1-k)*14,vista.z+((i*3.77)%2-1)*r,0,0,.12);bota(CHU,M)}fecha(CHU)}
export const info=()=>({...REND.info.render,dpr,sombra});
/* qualidade escolhida nos ajustes; no automático o jogo baixa sozinho se o aparelho sofrer */
export function qualidade(){
  const o=S.opts,q=o.batterySaver?'low':o.quality;dpr=Math.min(devicePixelRatio||1,q==='low'?1:q==='medium'?1.5:2);sombra=q!=='low';sol.castShadow=sombra;const n=q==='medium'?1024:2048;if(sol.shadow.mapSize.x!==n){sol.shadow.mapSize.set(n,n);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}sujo();medir();
}
