/* Cartão que gira: mostra em 3D o lugar ou a pessoa do painel aberto. */
import*as T from'../lib/three.min.js';import*as A from'./arte.js';
import{S,guarda,temSala}from'./regras.js';import{SALAS,NIVEIS,SKINS,FACCOES,cela}from'./dados.js';
const tela=document.querySelector('#giro');let r=null,C,cam,obj=null,chave='',c0=[0,0,0],raio=6,ang=.6,alt=.75,morto=false;
const PELE=['#ffd9b8','#f0bd93','#d99a6a','#b87447','#8d5430','#633a20'],CAB=['#1d1310','#3a2214','#6d3c1c','#a8692c','#d9a441','#9a9592','#b3342b'];
function liga(){if(r||morto)return;try{r=new T.WebGLRenderer({canvas:tela,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(104,78,false);r.toneMapping=T.NeutralToneMapping;C=new T.Scene();C.add(new T.HemisphereLight('#f2f7ff','#cdb794',2));const l=new T.DirectionalLight('#fff0d2',2.2);l.position.set(6,12,8);C.add(l);cam=new T.PerspectiveCamera(30,104/78,.1,200)}catch(e){morto=true}}
function tira(){if(obj){C.remove(obj);obj.traverse(o=>{if(o.isMesh){o.geometry.dispose()}})}obj=null}
/* q: o que mostrar; k: muda quando o visual muda */
export function mostra(q,k){
  const v=!!q&&!morto&&S.opts.quality!=='low'&&!S.opts.batterySaver;tela.hidden=!v;if(!v){chave='';return}if(k===chave)return;liga();if(morto){tela.hidden=true;return}chave=k;tira();alt=.75;
  if(q.p){const p=q.p;obj=A.boneco({roupa:p.ck?'#4a86c8':NIVEIS[p.nv].cor,calca:p.ck?'#5b6472':NIVEIS[p.nv].cal,listra:!p.ck&&NIVEIS[p.nv].li,pele:PELE[p.ap[0]],cab:CAB[p.ap[1]],corte:p.ap[2],extra:p.ap[4],pe:'#ffffff',fac:p.fac&&FACCOES[p.fac].cor});c0=[0,1.05,0];raio=5.2;alt=.28}
  else if(q.g!=null){const g=guarda(q.g),s=SKINS[S.skin];obj=A.boneco({roupa:s.a,calca:s.b,quepe:s.b,pele:PELE[q.g*2%6],cab:CAB[0],colete:(g.q[0]||S.gr.colete)&&['#3c4454','#7f8b9c','#2f7fe0','#8a4be0','#ffc61a'][g.q[0]],cao:g.c==='k9'});c0=[g.c==='k9'?.35:0,1.05,0];raio=g.c==='k9'?6:5.2;alt=.28}
  else if(q.c!=null){obj=A.bloco(q.c>>3);const o=cela(q.c);c0=[o.x,.4,o.z];raio=9.5;alt=.95}
  else{const d=SALAS[q.s];obj=temSala(q.s)?A.sala(q.s):A.salaVazia(q.s);c0=[(d.x0+d.x1)/2,.5,(d.z0+d.z1)/2];raio=Math.hypot(d.x1-d.x0,d.z1-d.z0)*1.75}
  C.add(obj);
}
let ac=0;export function gira(dt){if(tela.hidden||!r||!obj||(ac+=dt)<.033)return;ang+=ac*.55;ac=0;cam.position.set(c0[0]+Math.sin(ang)*raio*Math.cos(alt),c0[1]+Math.sin(alt)*raio,c0[2]+Math.cos(ang)*raio*Math.cos(alt));cam.lookAt(...c0);r.render(C,cam)}
