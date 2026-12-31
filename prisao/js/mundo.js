/* A cena 3D: câmera, luz, pessoas, partículas e toques. */
import*as T from'../lib/three.min.js';
import*as A from'./arte.js';
import*as V from'./prestigio.js';import{CHEFES,periodo,FACCOES,UNIDADES,ESTR,NIVEIS,SKINS,SALAS,PRISOES,ETAPAS,BLOCOS,FASES,cela}from'./dados.js';import*as Es from'./estruturas.js';import{temArte,arteDe}from'./anexo.js';
import{S,R,usa,oferta,ouvintes,lim,rnd,ef,temSala,livres,guarda,estresse,molhado}from'./regras.js';
import{G,vis,visG}from'./gente.js';import{barras,foco}from'./combate.js';import{avanca}from'./padroes.js';import{padraoB,padraoS}from'./obras.js';import*as Ca from'./canteiro.js';import*as Ru from'./rua.js';import*as Eg from'./egressos.js';
const tela=document.querySelector('#tela'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,calma=()=>quieto||S.opts.calma,dedo=matchMedia('(pointer:coarse)').matches;let leve=false;
const REND=new T.WebGLRenderer({canvas:tela,antialias:true,powerPreference:'high-performance'});
/* a sombra é só do cenário parado e só é refeita quando algo muda; gente e veículo levam um disco escuro */
REND.toneMapping=T.NeutralToneMapping;REND.toneMappingExposure=.92;REND.shadowMap.enabled=true;REND.shadowMap.type=T.PCFShadowMap;REND.shadowMap.autoUpdate=false;REND.localClippingEnabled=true;
let vidroVelho=true;const sujo=()=>{REND.shadowMap.needsUpdate=true;vidroVelho=true};
const C=new T.Scene();C.fog=new T.Fog('#a9dcf6',90,170);
{const p=new T.PMREMGenerator(REND);C.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;C.environmentIntensity=.5}
const hemi=new T.HemisphereLight('#e6f2ff','#cdb794',1.4),sol=new T.DirectionalLight('#fff0d2',2.3);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.normalBias=.06;sol.shadow.bias=-.0005;
sol.position.set(16,42,16);sol.target.position.set(0,0,-3);Object.assign(sol.shadow.camera,{left:-36,right:54,top:27,bottom:-27,near:1,far:110});C.add(hemi,sol,sol.target);
const cam=new T.PerspectiveCamera(26,1,3,400);
const D0=innerWidth<innerHeight?66:50;export const vista={x:4,z:4,d:D0,ax:4,az:4,ad:D0};
const DIR=new T.Vector3(.5,.86,.72).normalize();
let noite=0,W=1,H=1,dpr=Math.min(2,devicePixelRatio||1),sombra=true;
export function medir(){const b=tela.parentElement.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;H=b.height;REND.setPixelRatio(dpr);REND.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
new ResizeObserver(medir).observe(tela.parentElement);
/* o topo cresce com o relógio dos blocos: o resto desce junto */
{const h=document.querySelector('header');new ResizeObserver(()=>tela.parentElement.style.setProperty('--cab',h.offsetHeight+'px')).observe(h)}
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
let chaoB=null,chaoD='',est=null,exe=null,rede=null;const obras={},amb=()=>S.pr?'ilha':UNIDADES[S.un%UNIDADES.length].id,mar=()=>amb()==='ilha';
function refazObra(k){larga(obras[k]);delete obras[k];if(S.ob[k]){obras[k]=A.estrutura(k);C.add(obras[k])}sujo()}
function refazRede(){larga(rede);rede=null;if(tec){rede=A.redes();C.add(rede)}}
/* a placa muda com a vocação e com os selos */
let pvo=null,pvoD='';function refazPortao(ja){const k=S.pr||!S.un?'':S.voc+JSON.stringify(S.selos);if(k===pvoD&&!ja)return;if(pvo){larga(pvo);pvo.material.map.dispose();pvo.material.dispose()}pvo=A.portao();pvoD=k;if(pvo)C.add(pvo)}
function refazBase(){refazPortao();const asa=V.oeste(),nx=Es.anexo(),kb=amb()+asa+nx;if(chaoD!==kb){larga(chaoB);chaoB=A.base(amb(),asa,nx);sol.shadow.camera.top=nx?35:27;C.add(chaoB);chaoD=kb;sol.shadow.camera.left=asa?-66:-36;sol.shadow.camera.updateProjectionMatrix();for(const h of FEIXE)if(h.i!==1)h.o.position.x=asa?-57.5:-28.7;busN=-1;for(const o of carros)o.visible=!mar()}if(est){larga(est);est=null}if(S.perm.estatua&&!S.pr){est=A.estatua();C.add(est)}refazExe();Ru.refaz(C,amb())}
function refazExe(){const v=S.exe>=5;if(!!exe===v)return;if(exe){larga(exe);exe=null}else{exe=A.exemplar();C.add(exe)}sujo()}
const salas={},blocos=[],bus=new T.Group();C.add(bus);let busN=-1;
const larga=o=>{if(!o)return;o.parent&&o.parent.remove(o);o.traverse(q=>{if(q.isMesh&&q.geometry)q.geometry.dispose()})};
const selo=(txt,x,y,z,s=1)=>{const c=document.createElement('canvas');c.width=320;c.height=80;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false}));o.scale.set(3.2*s,.8*s,1);o.position.set(x,y,z);o.renderOrder=5;
  o.pinta=()=>{g.clearRect(0,0,320,80);g.font="42px 'Lilita One',sans-serif";const w=Math.min(312,g.measureText(txt).width+36);g.fillStyle='#fffffff0';g.beginPath();g.roundRect(160-w/2,6,w,66,22);g.fill();g.fillStyle='#1b2a4a';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,160,41,w-24);t.needsUpdate=true};o.pinta();return o};
const placas={};
export const limpaPlacas=()=>{for(const k in placas)placas[k].pinta();Ru.pinta();refazPortao(true)};
/* centro de cada lugar, para câmera, balão e placa */
export function centro(id){if(id==='bus')return[8,15];if(/^b\d$/.test(id)){const b=+id[1],c=cela(Math.min(b*8+7,Math.max(b*8,S.celas-1))),d=cela(b*8);return[(c.x+d.x)/2,c.z]}const d=SALAS[id];return[(d.x0+d.x1)/2,(d.z0+d.z1)/2]}
function refazSala(s){larga(salas[s]);const g=!V.libera(s)||Es.oculta(s)?new T.Group():temSala(s)?temArte(s)&&!(s==='cantina'&&padraoS(s))?arteDe(s):A.sala(s):A.salaVazia(s);salas[s]=g;g.userData.pulo=0;C.add(g);if(temSala(s)&&!placas[s]){const d=SALAS[s];placas[s]=selo(d.nome,(d.x0+d.x1)/2,s==='agua'||s==='luz'?.7:1.5,d.cima?d.z1-.2:d.z1-.4,s==='agua'||s==='luz'?.85:1);C.add(placas[s])}sujo()}
function refazBloco(b){larga(blocos[b]);avanca(b,padraoB(b));blocos[b]=A.bloco(b);C.add(blocos[b]);if(placas['b'+b]){C.remove(placas['b'+b]);delete placas['b'+b]}if(S.bl[b].on){const[x]=centro('b'+b),z=cela(b*8).cima?-21.6:-10.6;placas['b'+b]=selo(BLOCOS[b].nome,x,cela(b*8).cima?3.5:1.6,z,.95);C.add(placas['b'+b])}sujo()}
function refazBus(){if(busN===S.bus)return;busN=S.bus;larga(bus.children[0]);bus.add(mar()?A.barco(S.bus):A.onibus(S.bus))}
export function refaz(){Ca.limpa();refazBase();for(const s in SALAS)refazSala(s);BLOCOS.forEach((_,b)=>refazBloco(b));refazBus();for(const k in ESTR)refazObra(k);refazRede()}
const van=A.caminhao();van.visible=false;C.add(van);
const carros=['#35b56a','#f7f3ea','#e8425a','#3aa7e8'].map((c,i)=>{const o=A.carro(c);o.position.set(rnd(-55,55),0,i%2?20.4:19);if(i%2)o.rotation.y=Math.PI;o.userData.v=(i%2?1:-1)*rnd(5,8);C.add(o);return o});
/* moldura do lugar escolhido */
const marca=new T.Group(),lados=[0,1,2,3].map(()=>{const o=new T.Mesh(new T.BoxGeometry(1,.05,1),new T.MeshBasicMaterial({color:'#ffd52e'}));marca.add(o);return o});marca.visible=false;C.add(marca);
export function escolhido(id){let a=null;if(id&&SALAS[id])a=SALAS[id];else if(/^b\d$/.test(id||'')){const b=+id[1],p=cela(b*8),q=cela(b*8+7);a={x0:Math.min(p.x,q.x)-1.6,x1:Math.max(p.x,q.x)+1.6,z0:p.z0,z1:p.z1}}marca.visible=!!a;if(a){const w=a.x1-a.x0+.7,d=a.z1-a.z0+.7,x=(a.x0+a.x1)/2,z=(a.z0+a.z1)/2;lados.forEach((o,i)=>{const h=i<2,k=i%2?1:-1;o.scale.set(h?w:.2,1,h?.2:d);o.position.set(x+(h?0:k*w/2),0,z+(h?k*d/2:0))})}}

/* ---------- tudo que se repete vai em lote ---------- */
const M=new T.Matrix4(),B=new T.Matrix4(),K=new T.Matrix4(),L2=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),Z=new T.Vector3(),cor=new T.Color();
function lote(geo,n,material=A.fixo){const m=new T.InstancedMesh(geo,material,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.receiveShadow=material===A.fixo;m.frustumCulled=false;m.count=0;m.setColorAt(0,cor.set('#fff'));C.add(m);return m}
const bota=(m,mt,c='#ffffff')=>{if(m.count>=m.instanceMatrix.count)return;const i=m.count++;m.setMatrixAt(i,mt);m.setColorAt(i,cor.set(c))};
const fecha=m=>{m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
const GP={},DUPLO=['perna','pe','braco','mao','anel'];for(const k in A.PECAS)if(k!=='disco')GP[k]=lote(A.PECAS[k]().geo(),DUPLO.includes(k)?340:170);
const GEOS={};for(const k in GP)GEOS[k]=[GP[k].geometry,A.deLonge(()=>A.PECAS[k]().geo())];let simples=false;
const DIS=lote(A.PECAS.disco().geo(),200,new T.MeshBasicMaterial({color:'#2a2118',transparent:true,opacity:.26,depthWrite:false}));
const FUM=lote(new T.IcosahedronGeometry(.3,1),110,new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.62,depthWrite:false}));
const CON=lote(A.N().cx(.16,.16,.05,'#ffffff',0,0,0,0).geo(),200,new T.MeshBasicMaterial({vertexColors:true})),GOT=lote(A.N().cx(.035,.2,.035,'#ffffff',0,0,0,0).geo(),160,new T.MeshBasicMaterial({color:'#6fc6f2'}));
/* todo vidro da prisão num lote só, e as poças de luz das salas reformadas em outro */
const VID=lote(new T.BoxGeometry(1,1,1),900,new T.MeshLambertMaterial({transparent:true,opacity:.36,depthWrite:false,clippingPlanes:[A.corte]}));VID.renderOrder=2;
function refazVidro(){vidroVelho=false;VID.count=LUZP.count=0;for(const o of[...blocos,...Object.values(salas)]){const u=o&&o.userData;if(!u)continue;for(const[x,y,z,w,h,d,c]of u.vd||[]){M.compose(P.set(x,y,z),Q.identity(),Z.set(w,h,d));bota(VID,M,c)}for(const[x,z,s,c]of u.lz||[]){M.compose(P.set(x,.07,z),Q.identity(),Z.set(s,1,s));bota(LUZP,M,c)}}fecha(VID);fecha(LUZP)}
const fumo=[],conf=[],moedas=[];
const ANEL=lote(A.PECAS.anel().geo(),80,new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.75,depthWrite:false}));
const solta=(x,y,z,n,cores,f=4)=>{for(let i=0;i<n&&conf.length<196;i++)conf.push({x,y,z,vx:rnd(-f,f)*.6,vy:rnd(f*.7,f*1.5),vz:rnd(-f,f)*.6,t:rnd(.8,1.5),c:cores[i%cores.length],r:rnd(0,6)})};
const po=(x,y,z,c,k=1)=>{if(fumo.length<108)fumo.push({x:x+rnd(-.12,.12),y,z:z+rnd(-.12,.12),t:0,c,k})};
const poeira=(x0,x1,z0,z1)=>{for(let i=0;i<26;i++)po(rnd(x0,x1),.3,rnd(z0,z1),'#e6d6b8',1.5)};
const FESTA=['#ffd52e','#e8425a','#3aa7e8','#35b56a','#ffffff','#8a5be0'];
Ca.prepara({cena:C,vista,lote,fecha,solta,po,poeira,sujo,lim,festa:FESTA,poe:(m,x,y,z,ry,tomba,w,s,c)=>{M.compose(P.set(x,y,z),Q.setFromEuler(E.set(tomba,ry,0,'YXZ')),Z.set(w,s,s));E.order='XYZ';bota(m,M,c)}});

const PELE=['#ffd9b8','#f0bd93','#d99a6a','#b87447','#8d5430','#633a20'],CAB=['#1d1310','#3a2214','#6d3c1c','#a8692c','#d9a441','#9a9592','#b3342b'],ROUPA=['#4a86c8','#c94f6a','#4f9a62','#8a6fc0','#c9973a','#5b6472'],LAR='#ff8a2b';
const matriz=(o,x,y,z,rx=0,ry=0,rz=0,s=1)=>o.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),Z.set(s,s,s));
const NV=['#3c4454','#3c4454','#2c3444','#5a4a8a','#c9973a'],BOTA=['#3a3f4c','#8a5f38','#1b1e26','#c9973a'];
/* uniforme de quem é de alta periculosidade */const PERIGO={cor:'#c3122f',cal:'#16181d',li:'#16181d'};
function gente(t){
  const cL=R.crise,alvoL=cL&&cL.lu&&cL.ch<=0&&cL.lu.length>1?(foco(cL)||{}).p:null;
  for(const k in GP)GP[k].count=0;DIS.count=0;ANEL.count=0;const jorra=R.crise&&R.crise.k==='rebeliao'&&S.eq===5&&R.crise.ch<=0;
  /* de longe não dá para ver óculos, listra nem tatuagem: desenha menos */const fino=vista.d<(W<H?100:72)||mix>.1,lg=!fino||S.presos.length>60&&vista.d>(W<H?40:32)&&mix<=.1;if(lg!==simples){simples=lg;for(const k in GP)GP[k].geometry=GEOS[k][+lg]}
  for(const p of Ca.OPERARIOS.length?[...G,...Ca.OPERARIOS]:G){
    const a=p.pose||'para',s=p.esc,q=p.q,gu=p.tipo==='guarda',pr=p.tipo==='preso',and=a==='anda'||a==='corre'||p.corre,f=(and?p.pas||0:p.fase),sen=a==='castigo'||a==='senta'||a==='come'||a==='le',dei=a==='dorme'||a==='deita',pula=a==='protesta'||a==='festa'||a==='joga'&&Math.sin(p.fase*2+p.j*9)>.2;
    const uni=pr&&(!q.ck)&&!(p.sai&&p.sai.bom),y=sen?-.02:and?Math.abs(Math.sin(f))*.07:pula?Math.abs(Math.sin(p.fase*6+p.j*5))*.28:a==='trab'||a==='enxada'?Math.abs(Math.sin(p.fase*5))*.025:0;
    /* golpe: um avança e bate enquanto o outro, meio tempo depois, recua */
    const lt=a==='briga'||a==='briga2',vol=lt?t*1.35+(p.par||p.id)*.37+(gu||p.mei?.5:0):0,u=vol%1,soc=lt&&!and&&u<.3?Math.sin(u/.3*Math.PI):0,rec=lt&&!and&&u>.5&&u<.8?Math.sin((u-.5)/.3*Math.PI):0,av=soc*.3-rec*.2;if(lt){if(!and&&p.uu<.15&&u>=.15)pow(p);p.uu=u}
    const ajo=a==='rende',cai=a==='caido',br=0,alt=p.y||0,manco=pr&&q.ferido>0&&and,carrega=pr&&q.et==='oficina'&&q.est==='usa'&&and,corr=and&&p.v>5,emp=jorra&&a==='protesta'?Math.abs(Math.sin(t*2+p.j*4))*.5*(p.lug.z<0?1:-1):0,bravo=pr&&!q.ck&&!p.sai&&q.est!=='crise'&&estresse(q)>75;
    if(dei)matriz(B,p.x,.72+(p.lug.alto||0),p.z+.95,-Math.PI/2,0,0,s);else matriz(B,p.x+Math.sin(p.rot)*av+(a==='cava'?Math.sin(p.fase*30)*.02:0),alt+y*s+soc*.06-(ajo?.3:cai?.46:a==='cava'?.35:0)-(manco?Math.max(0,Math.sin(f))*.09:0),p.z+emp+Math.cos(p.rot)*av,cai?-.22:lt?soc*.3-rec*.38:a==='cava'?.5:carrega?.24:corr?.2:emp?-.25:0,p.rot,manco?.1+Math.sin(f)*.13:and?Math.sin(f)*(corr?.07:.035):br,s);
    if(!dei){matriz(M,p.x,alt,p.z,0,0,0,s);bota(DIS,M);const ouro=pr&&(q.reab>=100||p.sai&&p.sai.bom);if(q&&q===alvoL){matriz(M,p.x,alt+.02,p.z,0,0,0,1.25+Math.sin(t*9)*.12);bota(ANEL,M,'#ffffff')}else if(ouro||bravo){matriz(M,p.x,alt,p.z,0,0,0,ouro?1+Math.sin(t*2.4)*.05:.85+Math.abs(Math.sin(t*4.5))*.35);bota(ANEL,M,ouro?'#ffd52e':'#ff2a3c')}}
    const pele=PELE[p.ap[0]],cab=CAB[p.ap[1]],banho=a==='banho',sk=SKINS[S.skin],nn=pr&&(q.chf?PERIGO:NIVEIS[q.nv]),gd=gu?guarda(p.i):null,roupa=gu?sk.a:uni?banho?'#ffffff':nn.cor:p.tipo==='juiz'?'#22252d':p.tipo==='enfermagem'||p.tipo==='cozinheiro'?'#ffffff':p.tipo==='revista'||p.tipo==='foto'?'#33529c':p.tipo==='biblio'?'#7d55c8':p.tipo==='tecnico'||p.tipo==='capataz'?'#ffc61a':ROUPA[p.ap[3]];
    bota(GP.tronco,B,roupa);if(fino&&uni&&!banho)bota(GP.listra,B,nn.li);if(p.tipo==='juiz')bota(GP.toga,B);
    M.multiplyMatrices(B,matriz(K,0,0,0,0,a==='para'?Math.sin(p.fase*.8+p.j*7)*.3:0,0));bota(GP.cabeca,M,pele);if(fino&&!dei)bota(GP.olhos,M);if(p.tipo==='capataz'||pr&&a==='enxada')bota(GP.palha,M);
    if(p.tipo==='tecnico')bota(GP.capacete,M,'#ffc61a');else if(p.tipo==='cozinheiro')bota(GP.chef,M);else if(gu||p.tipo==='revista'||p.tipo==='foto'){if(gu&&(S.gr.colete>2||gd.c==='blindado')){bota(GP.elmo,M,gd.c==='blindado'?'#2c3444':NV[S.gr.colete]);if(S.gr.colete>3||gd.c==='blindado')bota(GP.viseira,M)}else if(gu&&gd.c==='comandante'){bota(GP.coroa,M);bota(GP.quepe,M,'#8a1f33')}else bota(GP.quepe,M,gu?sk.b:'#26407e')}
    else{const e=p.ap[2];if(e!==2)bota(e===1?GP.longo:e===4?GP.moicano:e===5?GP.cacho:GP.cabelo,M,cab);if(e===2||e===3)bota(GP.barba,M,cab)}
    if(fino&&pr&&!dei){if(p.ap[4]===1)bota(GP.oculos,M);if(p.ap[4]===3)bota(GP.cicatriz,M)}
    if(p.tipo==='enfermagem'||gu&&gd.c==='medico')bota(GP.cruz,B);if(gu){if(gd.q[0]||S.gr.colete)bota(GP.colete,B,gd.q[0]?['','#7f8b9c','#2f7fe0','#8a4be0','#ffc61a'][gd.q[0]]:NV[S.gr.colete]);if(S.gr.colete>1||gd.c==='choque'||gd.c==='blindado')bota(GP.ombro,B,gd.c==='blindado'?'#7f8b9c':gd.c==='choque'?'#16181d':NV[S.gr.colete]);if(gd.c==='k9'){matriz(M,p.x+Math.cos(p.rot)*.75,and?Math.abs(Math.sin(f*1.3))*.06:0,p.z-Math.sin(p.rot)*.75,0,p.rot,0);if(!alt)bota(GP.cao,M)}if(fino&&S.gr.radio)bota(GP.radio,B);if(S.eq===5)bota(GP.jato,B)}
    const calca=gu?sk.b:uni?banho?'#7fb8d8':nn.cal:p.tipo==='juiz'?'#22252d':p.tipo==='enfermagem'?'#8fd6b8':p.tipo==='cozinheiro'?'#4a5058':['#3a5a9a','#5b6472','#7a4a2c'][p.id%3],per=sen||cai?-1.45:0;
    for(const l of[-1,1]){
      M.multiplyMatrices(B,matriz(K,l*.16,.62,0,sen||cai?per:ajo?1.35:and?Math.sin(f)*l*.8:lt?l*.32:a==='cerca'?l*.22:0));bota(GP.perna,M,calca);bota(GP.pe,M,gu?BOTA[S.gr.bota]:pr&&uni?'#ffffff':'#3a3f4c');
      let bx=0,bz=l*.08;
      if(and)bx=-Math.sin(f)*l*.75;else if(a==='trab'||a==='pega')bx=-1.05+Math.sin(p.fase*7+l)*.35;else if(a==='come')bx=l>0?-1.25-Math.max(0,Math.sin(p.fase*3))*.95:-.9;else if(a==='le')bx=-1.1;else if(a==='varre')bx=-.9+Math.sin(p.fase*3)*.35;else if(a==='senta')bx=-.5;else if(a==='bracos'||a==='festa'||a==='protesta')bx=-2.75+Math.sin(p.fase*8+l)*.2;else if(banho){bx=-2.4+Math.sin(p.fase*9+l*2)*.35;bz=-l*.35}else if(a==='peso')bx=-1.9-Math.sin(p.fase*2.4)*.75;else if(a==='joga')bx=l>0?-1.6+Math.sin(p.fase*5)*.9:-.7;else if(a==='cava')bx=-1.4+Math.sin(p.fase*9+l*1.5)*.6;else if(a==='soco')bx=-1.4+Math.sin(p.fase*15+l*1.6)*.7;
      else if(lt){/* preso soca com um braço de cada vez; guarda desce o cassetete e segura o escudo */const bate=gu?l<0:l===(Math.floor(vol)%2?1:-1);bx=bate?gu?-2.5+soc*1.5:-1.05-soc*.6:-1.3+rec*.5;bz=bate?0:-l*.35}else if(a==='cerca'){bx=gu&&l<0?-1.9:-1.05;bz=-l*.15}else if(ajo){bx=-2.7;bz=-l*.55}else if(cai){bx=.55;bz=l*.35}
      if(corr){bx*=1.5}if(carrega)bx=-1.35;if(bravo&&and){bx=-.55-Math.sin(f)*l*.35;bz=-l*.12}if(gu&&a==='para'){const w=(p.fase*.25+p.id)%3;if(l>0){bx=.25;bz=.75}else if(w<1&&S.gr.radio){bx=-2.2;bz=.5}}if(a==='enxada')bx=-1.25+Math.sin(p.fase*4.6)*.65;if(a==='algema'||q&&q.est==='escolta'){bx=.6;bz=-l*.32}if(a==='castigo'){bx=-.75;bz=-l*.2}if(a==='troca')bx=l>0?-1.2+Math.sin(p.fase*2)*.25:-.3;
      if(p.tipo==='visita'&&a==='senta'&&l>0)bx=-1.9+Math.sin(p.fase*5)*.25;
      M.multiplyMatrices(B,matriz(K,l*.4,1.24,0,bx,0,bz));bota(GP.braco,M,roupa);bota(GP.mao,M,pele);if(fino&&pr&&p.ap[4]===2)bota(GP.tatu,M);if(pr&&q.fac&&l>0&&!q.ck)bota(GP.fita,M,FACCOES[q.fac].cor);
      if(a==='enxada'&&l>0)bota(GP.enxada,M);if(l>0&&q&&(q.est==='algemado'||q.est==='escolta')){M.multiplyMatrices(B,matriz(K,0,.82,-.36));bota(GP.algema,M)}
      /* o que a guarda carrega: arma na direita, escudo na esquerda */
      if(gu&&gd.c==='atirador'){if(l<0)bota(GP.rifle,M)}else if(gu&&gd.c==='blindado'){if(l>0)bota(GP.escudo,M,'#8d97a6');else if(S.eq)bota(GP.cassetete,M)}else if(gu&&S.eq){if(l<0){const e=S.eq;bota(e===5?GP.bico:e===4?GP.choque:e===3?GP.spray:GP.cassetete,M)}else if(S.eq>=2&&S.eq<5)bota(GP.escudo,M)}
      if(a==='protesta'&&l<0&&p.id%2){matriz(K,0,0,0,Math.PI*.95);L2.multiplyMatrices(M,K);matriz(K,0,1.02,0);L2.multiply(K);bota(GP.placa,L2)}
    }
    if(carrega){M.multiplyMatrices(B,matriz(K,0,1.02,.5));bota(GP.caixa,M)}
    if(a==='varre'){M.multiplyMatrices(B,matriz(K,.32,0,.42,Math.sin(p.fase*3)*.35));bota(GP.vassoura,M)}if(a==='le'){M.multiplyMatrices(B,matriz(K,0,1.12,.55,-.5));bota(GP.livro,M)}
    if(a==='peso'){M.multiplyMatrices(B,matriz(K,0,1.55+Math.sin(p.fase*2.4)*.32,.48));bota(GP.halter,M)}
  }
  /* lixo na esteira da usina: entra solto, sai prensado */
  if(S.ob.recicla){const e=R.f===7?0:Math.min(5,Math.ceil(S.es.lx/4));for(let i=0;i<e;i++){const u=(t*.09+i/5)%1,x=-19+u*5.6;if(x>-16.6&&x<-14.6)continue;matriz(M,x,1.06,-31.2,0,i,0,u<.5?.8:.62);bota(GP.caixa,M,u<.5?['#7fc48f','#e0b27f','#8fb8e0'][i%3]:'#4fae6a')}}
  for(const v of[bus,van,...carros])if(v.visible&&Math.abs(v.position.x)<50)for(const k of[-1.6,0,1.6]){matriz(M,v.position.x+k*(v===bus?1.35:.8),.001,v.position.z,0,0,0,v===bus?3.4:2.4);bota(DIS,M)}
  for(const k in GP)if(k!=='moeda')fecha(GP[k]);fecha(DIS);fecha(ANEL);
}
let uf=0;
function particulas(dt,t){
  if((uf-=dt)<0){uf=.12;
    if(salas.recicla&&salas.recicla.userData.fumo&&R.f!==7&&Math.random()<.3)po(...salas.recicla.userData.fumo,'#d7f0dd');
    for(const s of['cozinha','luz']){const f=salas[s]&&salas[s].userData.fumo;if(f&&Math.random()<(s==='luz'?lim(.12+.5*usa('luz')/oferta('luz'),.12,.8):.35)&&!(R.falha&&R.falha.k==='luz'))po(f[0],f[1],f[2],s==='luz'?'#b9bdc6':'#ffffff')}
    if(vista.d<110)for(const s in salas){const f=salas[s].userData.vapor;if(f&&Math.random()<.3)po(f[0],f[1],f[2],'#ffffff',.8)}
    if(R.falha){const[x,z]=centro(R.falha.k);if(R.falha.k==='luz'){po(x,1.8,z+1,'#4a4a52');if(Math.random()<.4)solta(x+rnd(-1,1),1.8,z+1,3,['#ffd52e','#ff8a2b'],2.4)}else solta(x,2.4,z,4,['#6fc6f2','#bfeaff'],3)}
    /* aspersores girando e cano da horta estourado */
    const h=salas.plantacao&&salas.plantacao.userData.aspe;if(h&&vista.d<95&&S.saf.e===1&&!R.ramal)for(const[x,y,z]of h)if(Math.random()<.45){const g=t*4+x;solta(x+Math.cos(g)*.3,y,z+Math.sin(g)*.3,1,['#8fd8ff','#dff4ff'],1.6)}if(R.ramal&&!R.ramal.f)solta(37.9,.3,-.4,5,['#6fc6f2','#bfeaff'],3.6);
    /* pane de bloco e cela avariada */
    for(const p of R.pane){const o=cela(p.c);if(p.k==='cano')solta(o.x+.4,.3,-16,5,['#6fc6f2','#bfeaff'],3.4);else if(Math.random()<.6){solta(o.x,1.6,o.z,3,['#ffd52e','#7df0ff'],2.4);po(o.x,1.4,o.z,'#4a4a52')}}
    const c=R.crise;if(c&&S.eq===4&&c.ch<=0&&Math.random()<.7){const x=(c.vx!=null?c.vx:c.x)+(c.k==='rebeliao'?rnd(-8,8):rnd(-.6,.6));solta(x,1.1,c.z,4,['#7df0ff','#3a8fff','#ffffff'],2.8)}
    if(c&&S.ob.passarela&&c.ch<=0&&c.k!=='tunel')for(const g of G)if(g.y>1&&Math.random()<.4)solta(g.x+(rnd(-1,1)),1.6,(c.z-2)/2,2,S.eq===5?['#6fc6f2','#ffffff']:['#ffffff','#ffd52e'],2);if(c&&(c.k==='briga'||c.k==='rebeliao'||c.k==='chefe')){/* a poeira não pode tapar a luta */const n=c.k==='rebeliao'?3:c.ch>0?3:1;for(let i=0;i<n;i++){const w=c.k!=='rebeliao'?.7:9;po(c.x+rnd(-w,w),rnd(.1,.5),c.z+rnd(-.8,.8),i%2?'#efe4cd':'#ffffff',.9)}if(Math.random()<.5)solta(c.x+(c.k==='briga'?0:rnd(-8,8)),1.6,c.z,2,['#ffd52e','#ffffff'],2.6)}
    if(c&&c.k==='tunel')solta(c.x,.2,c.z,2,['#a8743f','#8a5f38'],2.2);
    if(c&&S.eq===5&&c.ch<=0){const g=G.find(p=>p.tipo==='guarda');if(g)solta(c.vx||c.x,1.4,c.z,3,['#6fc6f2','#ffffff'],3)}}
  FUM.count=0;for(let i=fumo.length;i--;){const p=fumo[i];p.t+=dt;if(p.t>1.6){fumo.splice(i,1);continue}const k=p.t/1.6;matriz(M,p.x+k*.4,p.y+k*1.6,p.z,k*2,k,0,(.4+k*1.1)*p.k*(k>.7?(1-k)*3.3:1));bota(FUM,M,p.c)}fecha(FUM);
  sinais(dt,t);GP.moeda.count=0;for(let i=moedas.length;i--;){const p=moedas[i];p.t+=dt;if(p.t>1.25){moedas.splice(i,1);continue}matriz(M,p.x,p.y+p.t*1.35,p.z,0,p.t*7,0,p.t<.15?p.t/.15:p.t>.95?(1.25-p.t)/.3:1);bota(GP.moeda,M)}fecha(GP.moeda);
  CON.count=0;for(let i=conf.length;i--;){const p=conf[i];p.t-=dt;if(p.t<=0){conf.splice(i,1);continue}p.vy-=9*dt;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;p.r+=dt*8;matriz(M,p.x,p.y,p.z,p.r,p.r*.7,0,Math.min(1,p.t*3));bota(CON,M,p.c)}fecha(CON);
  /* chuveiro: a água some quando falta */
  GOT.count=0;const ag=ef('agua'),n=ag<.45?0:ag<1?4:14;for(const q of R.vg.banho)if(q&&n){const v=vis(q);if(v&&!v.cam.length)for(let i=0;i<n;i++){const k=(t*1.7+i*.37)%1;matriz(M,q.lug.x+Math.sin(i*2.4)*.2,2.15-k*2.1,q.lug.z+Math.cos(i*3.1)*.2);bota(GOT,M)}}fecha(GOT);
}

/* ---------- luta: barras de vida, bandeira de rendição e estrelas, tudo num lote só ---------- */
const BARRA=(()=>{
  const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;g.lineJoin=g.lineCap='round';
  /* preso: disco laranja com punho; guarda: escudo azul; bandeira branca; estrela */
  g.fillStyle='#fff';g.beginPath();g.arc(32,32,31,0,7);g.fill();g.fillStyle='#e8590c';g.beginPath();g.arc(32,32,25,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(17,24,30,20,6);g.fill();for(let i=0;i<4;i++){g.beginPath();g.roundRect(17+i*7.7,16,6.9,14,3);g.fill()}g.fillStyle='#e8590c';g.fillRect(19,32,17,3);
  const es=(k,q)=>{g.fillStyle=q;g.beginPath();g.moveTo(96,32-30*k);g.lineTo(96+27*k,32-20*k);g.quadraticCurveTo(96+27*k,32+18*k,96,32+31*k);g.quadraticCurveTo(96-27*k,32+18*k,96-27*k,32-20*k);g.closePath();g.fill()};es(1,'#fff');es(.8,'#1c5fd0');g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.moveTo(85,32);g.lineTo(93,40);g.lineTo(108,23);g.stroke();
  g.strokeStyle='#1b2a4a';g.lineWidth=10;g.beginPath();g.moveTo(140,8);g.lineTo(140,60);g.stroke();g.lineWidth=5;g.fillStyle='#fff';g.beginPath();g.moveTo(143,9);g.quadraticCurveTo(160,2,184,12);g.lineTo(184,42);g.quadraticCurveTo(160,32,143,40);g.closePath();g.fill();g.stroke();
  g.fillStyle='#ffd52e';g.strokeStyle='#8a5a00';g.lineWidth=4;g.beginPath();for(let i=0;i<10;i++){const r=i%2?12:28,w=i*Math.PI/5-Math.PI/2;g.lineTo(224+Math.cos(w)*r,33+Math.sin(w)*r)}g.closePath();g.fill();g.stroke();
  const m=new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false});
  /* cor da vaga leva dados: r é a vida, g o tipo (0 preso, 1 guarda, 2 bandeira, 3 estrela) */
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
    float tp=floor(vColor.g*4.+.5),vi=vColor.r;vec2 q=vMapUv;vec4 o=vec4(0.);
    if(tp>1.5)o=texture2D(map,vec2((clamp(q.x,.02,.98)+tp)*.25,q.y));
    else{vec2 m=q*vec2(4.2,1.);float r=tp<.5?.29:.05;vec2 w=abs(m-vec2(2.42,.5))-vec2(1.72,.3)+r;float d=length(max(w,0.))+min(max(w.x,w.y),0.)-r;
      vec3 cheia=tp<.5?vec3(1.,.27,.02):vec3(.03,.25,.92);if(vi<.3)cheia=mix(cheia,vec3(1.),.18);
      if(d<0.){o=vec4(1.);if(d<-.085){float x=(m.x-.99)/2.98;o.rgb=x<vi?cheia*(m.y>.55?1.25:.95):vec3(.012,.018,.045);}}
      if(m.x<1.){vec4 k=texture2D(map,vec2((clamp(m.x,.02,.98)+tp)*.25,m.y));o=vec4(mix(o.rgb,k.rgb,k.a),max(o.a,k.a));}}
    if(o.a<.05)discard;diffuseColor=vec4(o.rgb,o.a*opacity);`)};
  const l=lote(new T.PlaneGeometry(1,1),220,m);l.renderOrder=6;return l})();
const pows=[],pow=p=>{if(vista.d<115&&pows.length<40)pows.push({x:p.x+Math.sin(p.rot)*.62,y:(p.y||0)+1.3*p.esc,z:p.z+Math.cos(p.rot)*.62,t:0,r:rnd(-.5,.5)})};
const placa3=(x,y,z,w,h,v,tp,r=0)=>{if(BARRA.count>=220)return;const i=BARRA.count++;Q.copy(cam.quaternion);if(r)Q.multiply(QR.setFromEuler(E.set(0,0,r)));BARRA.setMatrixAt(i,M.compose(P.set(x,y,z),Q,Z.set(w,h,1)));BARRA.setColorAt(i,cor.setRGB(v,tp/4,0))},QR=new T.Quaternion();
function sinais(dt,t){
  BARRA.count=0;const px=H/(2*Math.tan(13*Math.PI/180)*vista.d),k=lim(36/(1.2*px),1,1.55),l=barras();
  for(const b of l){const v=b.p?vis(b.p):visG(b.i);if(!v)continue;if(b.t===2)placa3(v.x+.12,1.98*v.esc,v.z,.62*k,.62*k,0,2);else if(b.t<2){/* a barra do chefe é maior e fica acima das outras */const g=!b.t&&b.p.chf&&R.crise&&R.crise.k==='chefe'?2:v.esc>1?1.35:1;placa3(v.x,(v.y||0)+2.28*v.esc+(b.t?0:.06)+(g===2?.5:0),v.z,1.2*k*g,.286*k*g,b.v,b.t)}}
  for(const g of G)if(g.pose==='caido')for(let i=0;i<3;i++){const w=t*3.2+i*2.09;placa3(g.x+Math.cos(w)*.42,1.52+Math.sin(w*2)*.05,g.z+Math.sin(w)*.42,.44*k,.44*k,0,3,Math.sin(w)*.4)}
  for(let i=pows.length;i--;){const p=pows[i];p.t+=dt;if(p.t>.26){pows.splice(i,1);continue}const s=(.35+Math.sin(p.t/.26*Math.PI)*.5)*k;placa3(p.x,p.y+p.t*.8,p.z,s,s,0,3,p.r)}fecha(BARRA)}

/* ---------- noite: poças de luz, holofotes das torres e piso molhado ---------- */
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'#ffffff');r.addColorStop(.4,'#8a8a8a');r.addColorStop(1,'#000000');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const soma=(o={})=>new T.MeshBasicMaterial({transparent:true,blending:2,depthWrite:false,fog:false,toneMapped:false,...o});
const plano=()=>{const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);return g};
const POCA=lote(plano(),60,soma({map:halo}));{const o=[];for(let x=-24;x<=32;x+=8)o.push([x,0,7]);for(let x=-24;x<=24;x+=8)o.push([x,-16,7]);o.push([-6,6.5,9],[-14.7,6.5,9],[6.5,6.5,7],[0,12.5,6],[9,13,7],[23,12.5,7]);for(let x=-44;x<=44;x+=11)o.push([x,20.5,8]);for(const[x,z,s]of o){M.compose(P.set(x,.06,z),Q.identity(),Z.set(s,1,s));bota(POCA,M,'#ffcf87')}fecha(POCA)}
const LUZP=lote(plano(),110,soma({map:halo}));
const FEIXE=(()=>{const g=new T.ConeGeometry(1,1,22,1,true);g.translate(0,-.5,0);g.rotateX(-Math.PI/2);return[[-28.7,-21.75],[36.2,-21.75],[-28.7,11.4]].map(([x,z],i)=>{const o=new T.Mesh(g,soma({side:T.DoubleSide,opacity:.1})),p=new T.Mesh(plano(),soma({map:halo}));o.position.set(x,5.9,z);p.position.y=.07;C.add(o,p);return{o,p,i,x:0,z:0}})})();
function holofotes(dt,t){const c=R.crise,f=c&&c.k==='fuga',on=Math.max(noite,R.clima==='neblina'?.5:0)*(R.falha&&R.falha.k==='luz'?0:1);for(const h of FEIXE){const lado=h.i===1?1:-1,x=f?(c.vx!=null?c.vx:c.x):h.i===2?-6+Math.sin(t*.35)*9:lado*(12+Math.sin(t*.3+h.i)*12),z=f?c.z:h.i===2?8+Math.cos(t*.27)*4:-15+Math.cos(t*.23+h.i)*5,k=1-Math.exp(-dt*(f?5:2));h.x+=(x-h.x)*k;h.z+=(z-h.z)*k;const cor=f?'#ff3040':'#fff0c0';h.o.visible=h.p.visible=on>.04;h.o.material.color.set(cor);h.p.material.color.set(cor);h.o.material.opacity=.1*on;h.p.material.opacity=.85*on;v3.set(h.x,0,h.z);const d=h.o.position.distanceTo(v3);h.o.lookAt(v3);h.o.scale.set(1.9,1.9,d);h.p.position.x=h.x;h.p.position.z=h.z;h.p.scale.set(5.4,1,5.4)}}
const AGUA=new T.Mesh(plano(),new T.MeshStandardMaterial({color:'#5a7a9a',roughness:.06,metalness:.5,transparent:true,opacity:0,depthWrite:false}));AGUA.position.set(3.7,.03,16.3);AGUA.scale.set(140,1,10.4);AGUA.visible=false;C.add(AGUA);
const AGUA2=new T.Mesh(plano(),AGUA.material);AGUA2.position.set(-10.5,.035,6.5);AGUA2.scale.set(17,1,9);AGUA2.visible=false;C.add(AGUA2);
/* ---------- raio-X e visão técnica ---------- */
let rx=false,tec=false;
export const raioX=v=>{if(v!=null)rx=v;return rx};export const tecnica=v=>{if(v!=null){tec=v;refazRede()}return tec};
const VEU=new T.Mesh(plano(),new T.MeshBasicMaterial({color:'#0b1a33',transparent:true,opacity:.62,depthTest:false,depthWrite:false,fog:false}));VEU.scale.set(400,1,400);VEU.renderOrder=3;VEU.visible=false;C.add(VEU);
const CONTA=lote(A.N().cx(.3,.06,.3,'#ffffff',0,0,0,0).geo(),90,new T.MeshBasicMaterial({transparent:true,depthTest:false,fog:false}));CONTA.renderOrder=5;
function tecnicos(t){VEU.visible=tec;CONTA.count=0;if(tec&&rede){for(const k of['agua','luz']){const mal=R.falha&&R.falha.k===k||R.seca[k]||R.pane.some(p=>p.k===(k==='agua'?'cano':'quadro'));rede.userData[k].material.color.set(mal&&Math.sin(t*7)>0?'#ff4a5a':'#ffffff');if(!(R.falha&&R.falha.k===k))for(let i=0;i<20;i++){const u=(t*.06+i/20)%1,z=k==='agua'?.6:-.6;matriz(M,-26+u*59,.13,z);bota(CONTA,M,k==='agua'?'#dff4ff':'#fffbe0');if(i<8){matriz(M,z,.13,z-((t*.12+i/8)%1)*(k==='agua'?16.3:15.7));bota(CONTA,M,k==='agua'?'#dff4ff':'#fffbe0')}}}}fecha(CONTA)}
let furo=null,furoC=null;
/* ---------- câmera que segue alguém ---------- */
let alvoS=null,mix=0,quemS='';const olhoS=new T.Vector3(),miraS=new T.Vector3();
export const seguindo=()=>alvoS?quemS:'';
export function segue(f,nome){alvoS=f;quemS=nome||'';if(f){const a=f();if(!a){alvoS=null;return}}}
export const daPessoa=k=>()=>{const p=G.find(k);return p&&{x:p.x,y:p.y||0,z:p.z,rot:p.rot}},doBus=()=>bus.visible?{x:bus.position.x,y:1.2,z:16.6,rot:-Math.PI/2,l:1.9}:null;
/* ---------- sinais do jogo na cena ---------- */
let treme=0;const mudou=new Set();const pulo=(id,k)=>{const o=salas[id];if(o)o.userData.pulo=k};
ouvintes.push((n,d)=>{
  if(d.s&&SALAS[d.s]&&['subiu','marco','vaga','forca'].includes(n)){const[x,z]=centro(d.s);refazSala(d.s);pulo(d.s,n==='subiu'?.3:.6);solta(x,2,z,n==='subiu'?5:26,FESTA,n==='subiu'?2.6:5)}
  if(['lavoura','safra','ramal','solitaria'].includes(n)){const s=n==='solitaria'?n:'plantacao';if(temSala(s)){refazSala(s);if(n==='lavoura'||n==='solitaria'){pulo(s,.6);const[x,z]=centro(s);solta(x,2,z,28,FESTA,5)}}}
  if(n==='exemplar'||n==='boletim')refazExe();if(n==='cumpriu'){const v=vis(d.p);if(v)solta(v.x,2,v.z,8,['#4fe08a','#ffffff'],3)}if(n==='recusa'){const v=vis(d.p);if(v)solta(v.x,2,v.z,8,['#e8425a','#ffd52e'],3)}
  /* a primeira obra do anexo abre o muro e mostra os outros lotes */if(n==='ala'&&Es.ANEXO.includes(d.s)&&chaoD!==amb()+V.oeste()+true){refazBase();for(const s of Es.ANEXO)refazSala(s);refazObra('solar')}if(n==='vigia')refazSala('cameras');
  if(n==='reforma'){if(/^b\d$/.test(d.id))refazBloco(+d.id[1]);else{refazSala(d.id);pulo(d.id,.8)}Ca.entrega(d.id)}
  if(n==='ala'){const q=SALAS[d.s];refazSala(d.s);pulo(d.s,1);poeira(q.x0,q.x1,q.z0,q.z1);solta(...[(q.x0+q.x1)/2,2,(q.z0+q.z1)/2],44,FESTA,6)}
  if(n==='bloco'){refazBloco(d.b);refazBloco(Math.min(3,d.b+1));const[x,z]=centro('b'+d.b);poeira(x-6,x+6,z-1,z+1);solta(x,2,z,40,FESTA,6)}
  if(n==='cela'){const b=d.c>>3,o=cela(d.c);refazBloco(b);if(S.celas%8===0&&b<BLOCOS.length-1)refazBloco(b+1);poeira(o.x-1.5,o.x+1.5,o.z0,o.z1);solta(o.x,1.6,o.z,18,FESTA,4)}
  if(n==='mobilia'){mudou.add(d.b);const k=d.b*8;for(let c=k;c<Math.min(k+8,S.celas);c++)if(!(d.c>=0)||d.c===c){const o=cela(c);solta(o.x,1,o.z,3,FESTA,3)}}
  if(n==='vocacao')refazPortao();if(n==='programa'){refazSala('patio')}if(n==='estatua')refazBase();if(n==='apreendeu'){const v=vis(d.p);if(v)solta(v.x,1.8,v.z,10,['#ffd52e','#e8425a'],3)}
  if(n==='geral')for(const p of G)if(p.tipo==='guarda')solta(p.x,2,p.z,4,['#ffffff','#ffd52e'],3);
  if(['guarda','treino','equipou'].includes(n)){refazSala('guarda');pulo('guarda',.5);for(const p of G)if(p.tipo==='guarda'&&n==='equipou')solta(p.x,2,p.z,6,['#ffd52e','#ffffff'],3);solta(23,2,6,14,FESTA,4)}
  if(n==='onibus'){refazBus();solta(bus.position.x,3,16.6,16,FESTA,4)}
  if(n==='encomenda'||n==='pagou'&&d.e==='oficina')refazSala('oficina');
  if(n==='bate'){solta(d.vx||d.x,1.6,d.z,10,['#ffd52e','#ffffff'],3.6)}if(n==='acao'){for(let i=0;i<4;i++)solta(-7+i*5,1.5,0,14,d.k==='jato'?['#6fc6f2','#ffffff']:d.k==='negociar'?['#35b56a','#ffffff']:['#33529c','#ffd52e'],5)}
  if(n==='fim'&&d.venceu)solta(d.c.vx||d.c.x,2,d.c.z,30,FESTA,5);if(n==='saiu'&&d.bom)solta(2.9,2,12.4,34,FESTA,6);if(n==='religou'){const[x,z]=centro(d.k);solta(x,2.4,z,16,['#4fe08a','#fff'],4)}
  if(n==='pagou'&&vista.d<80&&moedas.length<36){const v=vis(d.p);if(v&&!moedas.some(o=>o.t<.2&&Math.hypot(o.x-v.x,o.z-v.z)<1))moedas.push({x:v.x,y:2.1,z:v.z,t:0})}
  if(n==='estrutura'){refazObra(d.k);refazRede();const o={cobertura:[-6,6.5],doca:[23,12.5],eclusa:[7,12.7],passarela:[5,-2],solar:[0,-21],drone:[0,8],terapia:[-23,12.8]}[d.k]||(['disciplinar'].includes(d.k)?[32,-16]:d.k==='manut'?[-26,6]:d.k==='expresso'?[7,8]:d.k==='patio2'?[23,12.5]:[42,0]);if(temSala('plantacao'))refazSala('plantacao');if(d.k==='disciplinar')refazSala('solitaria');solta(o[0],2.6,o[1],44,FESTA,6)}
  if(n==='lote'||n==='carga')refazObra('doca');if(n==='dano'){mudou.add(d.b);const o=cela(d.c);for(let i=0;i<12;i++)po(o.x+rnd(-1,1),.6,o.z+rnd(-1,1),'#6b6560',1.6);if(!calma())treme=.3}
  if(n==='reparou'){if(d.todos)for(let b=0;b<BLOCOS.length;b++)mudou.add(b);else{mudou.add(d.b);if(d.c!=null){const o=cela(d.c);solta(o.x,1,o.z,14,['#4fe08a','#ffffff'],4)}}}
  if(['ala','bloco','cela'].includes(n))refazRede();
  if(n==='beliche'){refazBloco(d.b);const[x,z]=centro('b'+d.b);solta(x,2,z,44,FESTA,6)}if(n==='levantou'){solta(d.c.x,1.6,d.c.z,22,['#ff2a3c','#ffd52e','#ffffff'],5);if(!calma())treme=.45}if(n==='derrubou'&&!calma())treme=.35;if(n==='guardaCaiu'){const v=visG(d.i);if(v)for(let i=0;i<9;i++)po(v.x+rnd(-.4,.4),.25,v.z+rnd(-.4,.4),'#efe4cd',1.1)}if(n==='rendeu'){const v=vis(d.p);if(v)solta(v.x,1.6,v.z,7,['#ffffff','#ffd52e'],3)}if(n==='entrou')for(const p of d.l){const v=vis(p);if(v)solta(v.x,2,v.z,8,['#ff8a2b','#ffffff'],3)}
  if(n==='loja'){Ru.refaz(C,amb());const[x,z]=Ru.lugar(d.k);solta(x,2,z,40,FESTA,5);if(d.n===1)poeira(x-2,x+2,z-1.5,z+1.5)}
  if(n==='missao')solta(vista.x,3,vista.z,40,FESTA,6);if(n==='crise'&&(d.k==='rebeliao'||d.k==='chefe')&&!calma())treme=.7;
});

/* ---------- toque: arrasta, aproxima e escolhe ---------- */
const alvos=[];const caixa=(id,x0,x1,z0,z1,h)=>alvos.push({id,b:new T.Box3(new T.Vector3(x0,0,z0),new T.Vector3(x1,h,z1))});
for(const s in SALAS){const d=SALAS[s];caixa(s,d.x0,d.x1,d.z0,d.z1,s==='agua'?3.4:.8)}BLOCOS.forEach((_,b)=>{const p=cela(b*8),q=cela(b*8+7);caixa('b'+b,Math.min(p.x,q.x)-1.6,Math.max(p.x,q.x)+1.6,p.z0,p.z1,.8)});
let escolhe=()=>{};export const aoEscolher=f=>{escolhe=f};
function alvo(x,y){mira(x,y);let m=null,md=1e9;const q=new T.Vector3();for(const a of alvos)if(V.libera(a.id)&&!Es.oculta(a.id)&&raio.ray.intersectBox(a.b,q)){const d=q.distanceTo(raio.ray.origin);if(d<md){md=d;m=a.id}}return m}
function toque(x,y){
  const dist=(px,py,pz)=>{const[a,b,ok]=projeta(px,py,pz);return ok?Math.hypot(a-x,b-y):1e9},c=R.crise;
  if(c){const w=c.k==='rebeliao';let d=dist(c.vx!=null?c.vx:c.x,1,c.z);if(w)for(const q of c.g){const v=vis(q);if(v)d=Math.min(d,dist(v.x,1,v.z))}if(d<54)return escolhe('crise')}
  if(R.falha){const[a,b]=centro(R.falha.k);if(dist(a,1.5,b)<60)return escolhe('falha')}
  if(dist(bus.position.x,1.4,16.6)<44)return escolhe('lugar','bus');
  /* gente só de perto, para não atrapalhar o toque na sala */
  if(vista.d<(W<H?52:40)){let m=null,md=24;for(const p of G)if(p.q&&S.presos.includes(p.q)){const d=dist(p.x,1.1,p.z);if(d<md){md=d;m=p}}for(const p of G)if(p.tipo==='guarda'){const d=dist(p.x,1.1+(p.y||0),p.z);if(d<md){md=d;m=p}}if(m)return m.q?escolhe('preso',m.q):escolhe('guarda',m.i)}
  const m=alvo(x,y);if(!m&&Ru.acha(raio))return escolhe('lugar','rua');escolhe(m?'lugar':'nada',m);
}
const dedos=new Map();let moveu=0,pinca=0,inercia=[0,0];
const xy=e=>{const b=tela.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
tela.addEventListener('pointerdown',e=>{dedos.set(e.pointerId,xy(e));if(dedos.size===1)moveu=0;else{moveu=99;pinca=0}try{tela.setPointerCapture(e.pointerId)}catch(q){}inercia=[0,0]});
tela.addEventListener('pointermove',e=>{
  const a=dedos.get(e.pointerId);if(!a)return;const b=xy(e);
  if(dedos.size===1){moveu+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(moveu>7){alvoS=null;const p=noChao(...a),q=noChao(...b);if(p&&q){const dx=lim(p.x-q.x,-6,6),dz=lim(p.z-q.z,-6,6);vista.x+=dx;vista.z+=dz;vista.ax=vista.x;vista.az=vista.z;inercia=[dx,dz]}}}
  dedos.set(e.pointerId,b);
  if(dedos.size===2){const[p,q]=[...dedos.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pinca)vista.ad=vista.d=lim(vista.d*pinca/d,zoomMin,zoomMax());pinca=d}
});
const solto=e=>{const a=dedos.get(e.pointerId);dedos.delete(e.pointerId);pinca=0;if(e.type!=='pointerup'||dedos.size||!a)return;if(moveu<=7)toque(...a);else{vista.ax+=inercia[0]*5;vista.az+=inercia[1]*5}};
tela.addEventListener('pointerup',solto);tela.addEventListener('pointercancel',solto);
tela.addEventListener('wheel',e=>{e.preventDefault();vista.ad=lim(vista.ad*Math.exp(e.deltaY*.0011),zoomMin,zoomMax())},{passive:false});
export const aproxima=k=>{vista.ad=lim(vista.ad*k,zoomMin,zoomMax())};export const anda=(x,z)=>{vista.ax+=x;vista.az+=z};

/* ---------- quadro ---------- */
/* a luz acompanha a sirene: cor e força do sol, luz geral, céu (e quanto dele), noite e posição do sol */
/* três períodos: dia, tarde e noite. a troca é lenta e sempre para o mesmo lado, sem piscar */
const LUZ=[['#fff4e0',2.5,1.4,'#ffffff',0,0,16,42,16,'#e6f2ff'],['#ffa552',2.4,1.15,'#ffb27a',.8,.12,-27,30,17,'#ffd6ac'],['#8fa6ff',.62,.62,'#1b2858',1,1,-13,42,14,'#8ea2f7']];
const ceuA=new T.Color(PRISOES[0].ceu),solA=new T.Color('#fff0d2'),aux=new T.Color(),LA={i:2.3,h:1.4,m:0},MX={k:null,v:1,f:1};let ceu=new T.Color(),alturaC=4,neb=0,mol=0;let lento=0,quadros=0,T0=0;
export function desenha(dt){
  if(mudou.size){for(const b of mudou)refazBloco(b);mudou.clear()}
  T0+=dt;const t=T0,f=FASES[R.f].id;
  vista.ax=lim(vista.ax,V.oeste()?-55:-27,46);vista.az=lim(vista.az,Es.anexo()?-33:-29,Eg.mostra()?31:18);const k=1-Math.exp(-dt*9);vista.x+=(vista.ax-vista.x)*k;vista.z+=(vista.az-vista.z)*k;vista.d+=(vista.ad-vista.d)*k;
  treme=Math.max(0,treme-dt);const tr=treme?Math.sin(t*55)*treme*.22:0;
  const al=alvoS&&alvoS();if(alvoS&&!al)alvoS=null;mix+=((al?1:0)-mix)*(1-Math.exp(-dt*3.2));if(mix<.002)mix=0;if(al){vista.ax=al.x;vista.az=al.z}
  v3.set(vista.x+DIR.x*vista.d+tr,DIR.y*vista.d,vista.z+DIR.z*vista.d);
  if(mix){if(al){const l=(al.l||1)*(W<H?1.25:1),s=Math.sin(al.rot),c=Math.cos(al.rot);const e=1-Math.exp(-dt*4);P.set(al.x-s*8.5*l,al.y+6.2*l,al.z-c*8.5*l);if(mix<.05)olhoS.copy(P),miraS.set(al.x,al.y+1,al.z);else{olhoS.lerp(P,e);miraS.lerp(P.set(al.x+s*2,al.y+1,al.z+c*2),e*1.5>1?1:e*1.5)}}v3.lerp(olhoS,mix);cam.position.copy(v3);P.set(vista.x,0,vista.z).lerp(miraS,mix);cam.lookAt(P)}
  else{cam.position.copy(v3);cam.lookAt(vista.x+tr,0,vista.z)}
  const dc=mix>.5?14:vista.d;neb+=((R.clima==='neblina'&&!['sol','trabalho','plantio'].includes(f)?1:R.clima==='neblina'?.45:0)-neb)*(1-Math.exp(-dt*.6));mol+=((molhado()?1:0)-mol)*(1-Math.exp(-dt*.5));
  C.fog.near=dc+45-neb*50;C.fog.far=dc+130-neb*78;
  /* cada sirene muda a luz; na falta de luz tudo escurece e pisca */
  const pe=periodo(f),L0=LUZ[pe],kl=MX.k===null?1:1-Math.exp(-dt*.7);if(MX.k===null){MX.k=pe;sol.position.set(L0[6],L0[7],L0[8]);sujo()}noite+=(Math.max(L0[5],R.storm?.45:0)-noite)*kl;LA.i+=(L0[1]*(1-.45*mol)*(1-.3*neb)-LA.i)*kl;LA.h+=(L0[2]-LA.h)*kl;solA.lerp(aux.set(L0[0]),kl);hemi.color.lerp(aux.set(L0[9]),kl);
  aux.set(S.pr?PRISOES[1].ceu:UNIDADES[S.un%UNIDADES.length].ceu).lerp(ceu.set(L0[3]),L0[4]).lerp(ceu.set('#8794a5'),mol*.55*(1-noite)).lerp(ceu.set('#dfe6ea'),neb*.7*(1-noite*.6));ceuA.lerp(aux,kl);ceu.copy(ceuA);
  /* pouca energia só escurece um pouco, devagar */
  MX.f+=((R.falha&&R.falha.k==='luz'?.55:R.seca.luz||R.storm?.85:1)-MX.f)*(1-Math.exp(-dt*1.5));const fa=MX.f;
  /* o sol só muda de lugar com a luz dele apagada: a sombra não anda aos pulos */
  if(MX.k!==pe){MX.v-=dt/1.6;if(MX.v<=0){MX.v=0;MX.k=pe;sol.position.set(L0[6],L0[7],L0[8]);sujo()}}else MX.v=Math.min(1,MX.v+dt/1.6);
  C.background=ceu;C.fog.color.copy(ceu);sol.color.copy(solA);sol.intensity=LA.i*(.4+.6*fa)*MX.v;hemi.intensity=(LA.h+(1-MX.v)*.35*LA.i)*fa;C.environmentIntensity=(.5-.36*noite)*fa;
  if(vidroVelho)refazVidro();A.BRILHO.value=(.42+.75*noite)*(.35+.65*fa);LUZP.visible=LUZP.count>0&&noite>.03;LUZP.material.opacity=noite*.5*fa;Ru.noite(noite);POCA.visible=noite>.03;POCA.material.opacity=noite*.36*lim((fa-.5)*2.6,0,1);holofotes(dt,t);AGUA.visible=AGUA2.visible=mol>.02;AGUA.material.opacity=mol*.34;
  /* raio-X: as paredes descem de leve. de muito perto acontece sozinho */
  const ab=rx||tec||vista.d<(W<H?27:21)&&!mix;alturaC+=((ab?.8:3.4)-alturaC)*(1-Math.exp(-dt*5));A.corte.constant=alturaC;tecnicos(t);
  /* portão duplo: um lado só abre com o outro fechado */
  if(obras.eclusa){const u=obras.eclusa.userData,b=R.bus.e==='para'&&R.bus.desce>0,k=1-Math.exp(-dt*5);u.a=(u.a||0)+((b?1:0)-(u.a||0))*k;u.fora.position.x=6.9-lim(u.a*2-1,0,1)*2.5;u.dentro.position.x=6.9-lim(1-u.a*2,0,1)*2.5}
  if(obras.drone){const o=obras.drone,c=R.crise,fu=c&&(c.k==='fuga'||c.k==='rebeliao'),u=t*.16,k=1-Math.exp(-dt*2);const x=fu?(c.vx!=null?c.vx:c.x)+Math.sin(t)*1.5:3.7+Math.cos(u)*30,z=fu?c.z+Math.cos(t)*1.5:-5+Math.sin(u)*15;o.position.x+=(x-o.position.x)*k;o.position.z+=(z-o.position.z)*k;o.position.y=4.6+Math.sin(t*2)*.2;o.children[0].rotation.y=0;o.rotation.y=t*.4;o.children[0].scale.setScalar(.92+Math.abs(Math.sin(t*40))*.16)}
  {const c=R.crise,tu=c&&c.k==='tunel'?c:null;if(tu!==furoC){furoC=tu;larga(furo);furo=null;if(tu){furo=A.tunel(tu.x,tu.z);C.add(furo)}}}
  for(const s in salas){const u=salas[s].userData;if(u.bola){const j=R.vg.quadra.some(Boolean);u.bola.visible=j;u.bola.position.set(-14.75+Math.sin(t*1.1)*3,.3+Math.abs(Math.sin(t*3.2))*2.1,6.7+Math.sin(t*1.7)*2)}if(u.pulo>0){u.pulo=Math.max(0,u.pulo-dt*2);salas[s].scale.y=1+Math.sin(u.pulo*Math.PI)*.22;sujo()}}
  const b=R.bus,ease=x=>1-(1-x)**2,L=9.6;bus.visible=b.e!=='longe';bus.position.set(b.e==='vem'?L+ease(b.t/4>1?1:b.t/4)*0+(b.t/4)**2*52:b.e==='vai'?L-((5-b.t)/5)**2*70:L,b.e==='vem'||b.e==='vai'?Math.abs(Math.sin(t*18))*.03:0,16.6);
  const c=R.caminhao;van.visible=c>0;if(c>0)van.position.set(c>6?16+((c-6)/3)**2*45:c>3.5?16:16-((3.5-c)/3.5)**2*75,0,18.4);
  for(const o of carros){o.position.x+=o.userData.v*dt;if(Math.abs(o.position.x)>62)o.position.x=-62*Math.sign(o.userData.v)}
  marca.position.y=.07+Math.sin(t*4)*.02;gente(t);Ca.anda(dt,t);particulas(dt,t);chuva(t);
  {const o=R.crise?0:lim(((W<H?92:70)-vista.d)/12,0,1);for(const id in placas){placas[id].material.opacity=o;placas[id].visible=o>0}}
  REND.render(C,cam);
  /* aparelho sofrendo: baixa a nitidez e depois a sombra */
  quadros++;if(dt>.03)lento++;if(quadros>150){if(S.opts.quality==='auto'&&!S.opts.batterySaver&&S.opts.fpsLimit===60&&lento>95){if(dpr>1.1){dpr=Math.max(1,dpr-.5);medir()}else if(sombra){leve=true;sombra=false;sol.castShadow=false;sujo()}}quadros=lento=0}
}
/* chuva da tempestade, em volta da câmera */
const CHU=lote(A.N().cx(.03,.9,.03,'#ffffff',0,0,0,0).geo(),240,new T.MeshBasicMaterial({color:'#cfe6ff',transparent:true,opacity:.55}));
function chuva(t){CHU.count=0;if(molhado()&&!leve)for(let i=0;i<240;i++){const k=(t*1.6+i*.618)%1,r=vista.d*.42;matriz(M,vista.x+((i*7.31)%2-1)*r,(1-k)*14,vista.z+((i*3.77)%2-1)*r,0,0,.12);bota(CHU,M)}fecha(CHU)}
export const info=()=>({...REND.info.render,dpr,sombra});
/* qualidade escolhida nos ajustes; no automático o jogo baixa sozinho se o aparelho sofrer */
export function qualidade(){
  const o=S.opts,q=o.batterySaver?'low':o.quality;dpr=Math.min(devicePixelRatio||1,q==='low'?1:q==='medium'||q==='auto'&&dedo?1.5:2);leve=q==='low';sombra=q!=='low';sol.castShadow=sombra;const n=q==='medium'?1024:2048;if(sol.shadow.mapSize.x!==n){sol.shadow.mapSize.set(n,n);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}sujo();medir();
}
