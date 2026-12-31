/* A rua do outro lado da calçada: os negócios de quem saiu reabilitado. Duas malhas para as seis lojas: a obra e as placas. */
import*as T from'../lib/three.min.js';import{N,fixo}from'./arte.js';import{S}from'./regras.js';import{LOJAS,abertas}from'./egressos.js';
/* lugar de cada loja, longe das árvores e dos postes */
const LOTE={padaria:-8.5,transporte:8.5,barbearia:22,livraria:-19.5,feira:-24.8,marcenaria:27},Z=25.5;
export const lugar=k=>[LOTE[k],Z];
/* onde o próximo ex-preso espera */
export const ESPERA=[2.6,1.8,23];
/* caixa sem o fundo, que ninguém vê, e face solta para janela, porta e toldo: a rua inteira cabe em 1.500 triângulos */
const limpa=g=>{g=g.toNonIndexed();g.deleteAttribute('uv');g.clearGroups();return g},CAIXA=(()=>{const g=limpa(new T.BoxGeometry(1,1,1));for(const k of['position','normal']){const a=[...g.attributes[k].array];a.splice(54,18);g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),3))}return g})(),FACE=limpa(new T.PlaneGeometry(1,1));
const cx=(m,w,h,d,c,x,y,z,ry=0,rx=0,rz=0)=>m.poe(CAIXA,c,x,y,z,rx,ry,rz,w,h,d),face=(m,w,h,c,x,y,z,ry=0,rx=0)=>m.poe(FACE,c,x,y,z,rx,ry,0,w,h,1);
/* o ícone fica deitado no telhado, virado para a câmera */
const ICONE={
  padaria(m,x,y,z){m.cl(.34,.34,1.5,'#d98a3a',x,y+.22,z,8,0,1.32);for(const i of[-.42,0,.42])cx(m,.1,.1,.6,'#ffe2a8',x+i,y+.54+i*-.25,z,.35)},
  marcenaria(m,x,y,z){cx(m,1.5,.1,.5,'#8fa3b8',x-.2,y+.3,z,0,.75);cx(m,.55,.18,.62,'#c2611a',x+.75,y+.3,z,0,.75);for(let i=0;i<5;i++)cx(m,.2,.09,.2,'#8fa3b8',x-.8+i*.3,y+.12,z+.18,.78,.75)},
  feira(m,x,y,z){m.bo(.5,'#e8425a',x,y+.38,z,1.1,.95,1.05);cx(m,.09,.32,.09,'#6d4a2c',x,y+.92,z,0,0,.2);cx(m,.36,.06,.2,'#4dbb6e',x+.22,y+.95,z,.3,.4)},
  barbearia(m,x,y,z){for(const k of[-1,1]){cx(m,.2,.1,1.25,'#5f7488',x+k*.2,y+.45,z-.25,k*.42,.6);m.cl(.24,.24,.1,'#e8425a',x+k*.42,y+.14,z+.5,8,.6);m.cl(.12,.12,.12,'#ffffff',x+k*.42,y+.15,z+.5,6,.6)}},
  livraria(m,x,y,z){for(const k of[-1,1]){cx(m,.72,.08,1,'#6a48c4',x+k*.36,y+.26,z,0,.6,k*.2);cx(m,.64,.1,.88,'#fffbe8',x+k*.34,y+.34,z,0,.6,k*.2)}cx(m,.1,.12,1,'#ffc61a',x,y+.26,z,0,.6)},
  transporte(m,x,y,z){cx(m,1.6,.62,.7,'#ffc61a',x,y+.45,z);cx(m,1.36,.24,.74,'#24446e',x-.05,y+.55,z);cx(m,1.5,.05,.6,'#ffffff',x,y+.78,z);for(const k of[-.5,.5])m.cl(.17,.17,.8,'#2c3444',x+k,y+.17,z,8,Math.PI/2)}};
const PAREDE={padaria:'#ffe3b3',marcenaria:'#dcb488',feira:'#d6efc4',barbearia:'#d5e8f7',livraria:'#e4dcf6',transporte:'#fff0b8'};
function obra(m,k,mar){
  const L=LOJAS[k],n=S.eg.l[k].n,x=LOTE[k],z=Z,c=L.cor,p=PAREDE[k],B='#ffffff';
  /* chão do lote. na ilha, um deque com boias */
  if(mar){cx(m,5.2,.16,4.6,'#b98350',x,.02,z);for(const a of[-2.4,2.4])cx(m,.24,1,.24,'#6d4a2c',x+a,-.05,z+2.1)}else cx(m,4.7,.08,4.1,'#d9d2c3',x,.02,z);
  if(n===1){/* barraca de toldo */
    for(const a of[-1.7,1.7])for(const e of[-1,.8])cx(m,.1,1.5,.1,'#8a5f38',x+a,.8,z+e);
    for(let i=0;i<5;i++)cx(m,.76,.07,2.5,i%2?B:c,x-1.52+i*.76,1.6,z-.1,0,.22);cx(m,3.2,.62,.6,'#b98350',x,.4,z-.75);cx(m,.6,.55,.6,'#d9a566',x+1.35,.34,z+.5);cx(m,.44,.12,.44,c,x+1.35,.66,z+.5);
    ICONE[k](m,x,1.62,z-.35);return[x,.74,z+1.42,-.6,1]}
  const alto=n>2,h=alto?1.45:1.3;
  /* loja de alvenaria: a frente é para a rua; a lateral que a câmera vê também tem vitrine */
  cx(m,4,h,2.8,p,x,h/2+.05,z-.1);cx(m,4.2,.14,3,c,x,h+.1,z-.1);cx(m,3.8,.05,2.6,alto?'#cfc7b8':'#e9e2d2',x,h+.18,z-.1);
  const luz=alto?['#ffe9a8',.75]:'#9fd8f2';const L2=Math.PI/2;face(m,1.5,.62,luz,x+2.01,.68,z-.35,L2);face(m,1.7,.08,B,x+2.012,.33,z-.35,L2);face(m,2.4,.7,luz,x-.5,.7,z-1.51,Math.PI);face(m,.7,1,'#6d4a2c',x+1.35,.55,z-1.51,Math.PI);
  for(let i=0;i<4;i++)cx(m,.6,.05,.47,i%2?B:c,x+2.26,1.13,z-1.05+i*.47,0,0,-.4);
  if(!alto){cx(m,.5,.5,.5,'#8a8e92',x-1.5,h+.35,z-.8);ICONE[k](m,x+.2,h+.18,z-.45);return[x,.98,z+1.5,-.5,1]}
  /* sobreloja recuada, friso aceso e canteiro */
  cx(m,1.9,.75,1.7,p,x-.95,h+.5,z-.6);cx(m,2.1,.12,1.9,c,x-.95,h+.92,z-.6);face(m,.9,.4,luz,x+.01,h+.52,z-.6,L2);face(m,1.2,.4,luz,x-.95,h+.52,z+.26);
  cx(m,4,.05,2.8,['#ffd56a',.7],x,h+.165,z-.1);
  for(const a of[2.1]){cx(m,.5,.3,.4,'#c9744f',x+a,.2,z+1.78);cx(m,.46,.26,.36,'#4dbb6e',x+a,.44,z+1.78)}
  ICONE[k](m,x+1,h+.2,z-.3);return[x,1.06,z+1.52,-.5,1.08];
}
/* todas as placas numa textura só: cada loja usa a sua faixa */
const FX=128;let tela=null,tex=null,mat=null,ks=[];
function escreve(){
  if(!tela)return;const g=tela.getContext('2d');g.clearRect(0,0,512,FX*6);
  ks.forEach((k,i)=>{const L=LOJAS[k],q=S.eg.l[k],y=i*FX;g.fillStyle=L.cor;g.beginPath();g.roundRect(3,y+3,506,FX-6,20);g.fill();g.strokeStyle=q.n>2?'#ffd56a':'#ffffff';g.lineWidth=q.n>2?10:6;g.beginPath();g.roundRect(9,y+9,494,FX-18,15);g.stroke();
    g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.font="62px 'Lilita One',sans-serif";g.fillText(L.nome,256,y+50,460);g.font="31px 'Lilita One',sans-serif";g.fillText('de '+q.d,256,y+97,440)});tex.needsUpdate=true}
export const pinta=()=>escreve();
let G=null;const caixas=[];
export function refaz(C,amb){
  if(G){C.remove(G);G.traverse(o=>o.isMesh&&o.geometry.dispose());G=null}ks=abertas();caixas.length=0;if(!ks.length)return;
  if(!tela){tela=document.createElement('canvas');tela.width=512;tela.height=FX*6;tex=new T.CanvasTexture(tela);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;mat=new T.MeshBasicMaterial({map:tex,transparent:true})}
  G=new T.Group();const m=N(),P=[];/* na ilha, um píer liga as lojas e leva quem passeia */if(amb==='ilha')cx(m,124,.12,2.6,'#c48e59',0,-.05,22.3);ks.forEach((k,i)=>{const[x,y,z,rx,e]=obra(m,k,amb==='ilha'),p=new T.PlaneGeometry(3.9*e,.98*e),u=p.attributes.uv;for(let j=0;j<4;j++)u.setY(j,1-(i+1-u.getY(j))/6);p.rotateX(rx);p.translate(x,y,z);P.push(p);caixas.push({k,b:new T.Box3(new T.Vector3(LOTE[k]-2.2,0,Z-1.7),new T.Vector3(LOTE[k]+2.2,2.2,Z+1.9))})});
  G.add(m.malha(fixo,false),new T.Mesh(T.mergeGeometries(P),mat));P.forEach(p=>p.dispose());C.add(G);escreve();
}
/* loja tocada, pelo raio da câmera */
const v=new T.Vector3();export const acha=raio=>{for(const c of caixas)if(raio.ray.intersectBox(c.b,v))return c.k;return null};
/* placa é tinta: escurece junto com a noite */
export const noite=k=>{if(mat)mat.color.setScalar(1-.38*k)};
