/* Economia da fábrica. Não conhece tela nem 3D: roda também no Node. */
import{LINHAS,ETAPAS,MARCOS,SALAS,COLECAO,MISSOES,XI,XF,ZF}from'./dados.js';
export const novoJogo=()=>({v:1,din:20,total:0,quando:0,
  lin:LINHAS.map((l,i)=>({on:!i,v:1,e:ETAPAS.map((_,k)=>({l:!i&&(k===0||k===3)?1:0,o:1}))})),
  sala:{almox:1,energia:1},it:{estoque:1,gerador:1,carga:1},col:{},mis:0,gente:0,foi:0,caixas:0,opts:{som:.8,mus:.45,vib:true}});
const novoMomento=()=>({itens:[],sp:[0,0,0],pres:LINHAS.map(()=>ETAPAS.map(()=>1)),quebra:null,evT:100,ulti:'',apagao:0,visita:0,ideia:null,cam:{n:0,v:0,t:0},caixinha:0,turbo:0,turboT:0,animo:55,espera:0,balde:0,baldeT:0,renda:0,id:1});
export let S=novoJogo(),R=novoMomento();
export const poeEstado=n=>{S=n;R=novoMomento();R.animo=alvoAnimo()};
export const ouvintes=[];export const aviso=(n,d={})=>{for(const f of ouvintes)f(n,d)};
export const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0];
const ESC=['','mil','mi','bi','tri','qua','qui','sex','set','oct','non','dec'];
export function fmt(n){
  if(n<1e3)return n<10&&n%1>.004?n.toFixed(2).replace('.',','):String(Math.floor(n+1e-9));
  const e=Math.min(ESC.length-1,Math.floor(Math.log10(n)/3+1e-9)),v=n/10**(e*3);if(v>=1e3)return n.toExponential(2).replace('.',',').replace('e+','e');
  const c=v<10?2:v<100?1:0,f=10**c;return(Math.floor(v*f+1e-9)/f).toFixed(c).replace('.',',')+' '+ESC[e];
}
export const din=n=>'R$ '+fmt(n);
export const it=id=>S.it[id]||0;

/* ---------- valores ---------- */
export const marcos=l=>MARCOS.filter(m=>l>=m).length+Math.max(0,Math.floor((l-500)/100));
export const proxMarco=l=>MARCOS.find(m=>m>l)||Math.floor(l/100+1)*100;
export const antMarco=l=>[...MARCOS].reverse().find(m=>m<=l)||0;
const peso=(l,o)=>l?(1+.16*(l-1))*Math.pow(1.8,marcos(l))*(1+.45*(o-1)):0;
export const bonus=()=>Math.pow(1.12,it('vendas'))*(1+.06*Object.keys(S.col).length);
/* preço de um brinquedo pronto da linha */
export const preco=i=>LINHAS[i].base*ETAPAS.reduce((a,e,k)=>a+e.w*peso(S.lin[i].e[k].l,S.lin[i].e[k].o),0)*bonus();
export const energiaUsa=()=>S.lin.reduce((a,l)=>a+(l.on?l.e.reduce((b,e)=>b+(e.l?1+Math.min(4,Math.floor(e.l/25)):0),0):0),0)+Object.keys(S.sala).filter(k=>k!=='energia').length;
export const energiaTem=()=>2+4*it('gerador')+9*it('solar');
export const materiaUsa=()=>S.lin.reduce((a,l)=>a+(l.on?1+l.v:0),0);
export const materiaTem=()=>1+3*it('estoque')+2*it('carga');
const falta=(tem,usa)=>tem>=usa?1:Math.max(.35,tem/usa);
export const alvoAnimo=()=>lim(45+(S.sala.refeit?8+2.5*it('cozinha'):0)+(S.sala.descanso?6+2.5*it('jogos'):0)-R.espera,10,100);
export const fatorAnimo=()=>.75+R.animo/200;
export const parada=i=>!!(R.quebra&&R.quebra.l===i);
/* brinquedos por segundo; cheio=true ignora faltas passageiras */
export function ritmo(i,cheio){
  const l=S.lin[i];if(!l.on||!cheio&&parada(i))return 0;
  const ab=l.e.map((e,k)=>k).filter(k=>l.e[k].l>0),pres=cheio?.7:ab.reduce((a,k)=>a+R.pres[i][k],0)/ab.length;
  return .42*(1+.11*(l.v-1))*(.3+.7*pres)*fatorAnimo()*falta(energiaTem(),energiaUsa())*falta(materiaTem(),materiaUsa())*(!cheio&&R.apagao>0?.35:1)*(!cheio&&R.turbo>0?2:1);
}
export const rendaCheia=()=>LINHAS.reduce((a,_,i)=>a+(S.lin[i].on?ritmo(i,true)*preco(i):0),0);
export const vel=i=>1.5*(1+.03*(S.lin[i].v-1))*(R.turbo>0?1.5:1);

/* ---------- custos ---------- */
const CB=i=>LINHAS[i].base*[9,46,60][i];
export const custoNivel=(i,k,n=1)=>{const l=S.lin[i].e[k].l;return l?CB(i)*ETAPAS[k].w*Math.pow(1.155,l-1)*(Math.pow(1.155,n)-1)/.155:custoEtapa(i,k)};
export const custoEtapa=(i,k)=>i?LINHAS[i].base*[0,120,420,0][k]*(i>1?1.6:1):ETAPAS[k].custo;
export const maxNivel=(i,k)=>{const l=S.lin[i].e[k].l;return l?Math.max(0,Math.floor(Math.log(S.din*.155/(CB(i)*ETAPAS[k].w*Math.pow(1.155,l-1))+1)/Math.log(1.155)+1e-9)):0};
export const custoOper=(i,k)=>CB(i)*ETAPAS[k].w*[9,150][S.lin[i].e[k].o-1];
export const custoVel=i=>CB(i)*3.2*Math.pow(1.5,S.lin[i].v-1);
export const VELMAX=25;
export const defItem=id=>{for(const s in SALAS){const d=SALAS[s].itens.find(x=>x.id===id);if(d)return{...d,s}}};
export const custoItem=id=>{const d=defItem(id);return d.custo*Math.pow(d.f,Math.max(0,it(id)-(d.ini||(S.sala[d.s]&&['estoque','gerador','carga'].includes(id)?1:0))))};

/* ---------- compras ---------- */
const paga=c=>S.din>=c&&(S.din-=c,true);
export function sobeEtapa(i,k,n=1){
  const l=S.lin[i],e=l&&l.e[k];if(!e||!l.on)return false;
  if(!e.l){if(!paga(custoEtapa(i,k)))return false;e.l=1;aviso('abriu',{i,k});return true}
  if(n==='max')n=Math.max(1,maxNivel(i,k));if(!(n>=1)||!paga(custoNivel(i,k,n)))return false;
  const a=marcos(e.l);e.l+=n;aviso(marcos(e.l)>a?'marco':'subiu',{i,k});return true;
}
export function contrata(i,k){const e=S.lin[i].e[k];if(!e.l||e.o>=3||!paga(custoOper(i,k)))return false;e.o++;aviso('contratou',{i,k});return true}
export function sobeVel(i){if(!S.lin[i].on||S.lin[i].v>=VELMAX||!paga(custoVel(i)))return false;S.lin[i].v++;aviso('subiu',{i});return true}
export function abreLinha(i){if(S.lin[i].on||i&&!S.lin[i-1].on||!paga(LINHAS[i].custo))return false;S.lin[i].on=true;S.lin[i].e[0].l=S.lin[i].e[3].l=1;aviso('linha',{i});return true}
export function abreSala(s){if(S.sala[s]||!paga(SALAS[s].custo))return false;S.sala[s]=1;for(const d of SALAS[s].itens)if(d.ini)S.it[d.id]=d.ini;aviso('sala',{s});return true}
export function sobeItem(id){const d=defItem(id);if(!d||!S.sala[d.s]||it(id)>=d.max||!paga(custoItem(id)))return false;S.it[id]=it(id)+1;aviso('item',{id,s:d.s});return true}

/* ---------- dinheiro e recompensas ---------- */
export function ganha(v,conta){S.din+=v;S.total+=v;if(conta)R.balde+=v}
/* recompensa em segundos de produção, sem passar vergonha no começo */
export const premio=s=>Math.max(rendaCheia()*s,8);
export function pegaCaixinha(){if(!(R.caixinha>0))return 0;const v=R.caixinha;R.caixinha=0;ganha(v);aviso('caixinha',{v});return v}
export function pegaRaro(o){
  if(!o||!o.raro)return false;o.raro=false;const f=COLECAO.map((_,k)=>k).filter(k=>!S.col[k]),k=f.length?um(f):-1,v=premio(k<0?90:40);
  if(k>=0)S.col[k]=1;ganha(v);aviso('raro',{k,v,o});return true;
}
export function pegaIdeia(){if(!R.ideia)return 0;const v=premio(25),id=R.ideia.id;R.ideia=null;ganha(v);aviso('ideia',{v,id});return v}
export function bateQuebra(forca=1){const q=R.quebra;if(!q)return false;q.f-=forca;aviso('bate',q);if(q.f<=0){R.quebra=null;const v=forca>=1?premio(12):0;if(v)ganha(v);aviso('consertou',{l:q.l,k:q.k,v})}return true}
export function religa(){if(!(R.apagao>0))return false;R.apagao=0;const v=premio(15);ganha(v);aviso('luz',{v});return true}
export function turbo(){if(R.turboT>0)return false;R.turbo=30;R.turboT=210;aviso('turbo');return true}
export const missao=()=>MISSOES[S.mis]||null;
export const valorMissao=()=>Math.max(rendaCheia()*(S.mis<9?25:70),12);
export function pegaMissao(){const m=missao();if(!m||!m.ok(S))return false;const v=valorMissao();S.mis++;ganha(v);aviso('missao',{v});return true}

/* ---------- acontecimentos ---------- */
export function comeca(k){
  if(k==='quebra'){const o=[];S.lin.forEach((l,i)=>l.on&&l.e.forEach((e,j)=>e.l&&o.push([i,j])));const[l,j]=um(o);R.quebra={l,k:j,f:3,m:3,t:0}}
  if(k==='apagao')R.apagao=25;if(k==='visita')R.visita=55;if(k==='ideia')R.ideia={id:null,t:25};
  R.ulti=k;aviso('ev',{k});
}
function eventos(dt){
  R.evT-=dt;if(R.evT>0)return;R.evT=rnd(50,85);
  const n=S.lin.reduce((a,l)=>a+l.e.filter(e=>e.l).length,0),o=['ideia'];if(n>=3)o.push('visita');if(n>=4)o.push('apagao');if(n>=3&&!R.quebra&&Math.random()>.12*it('manut'))o.push('quebra','quebra');
  const c=o.filter(k=>k!==R.ulti);if(c.length)comeca(um(c));
}

/* ---------- esteira ---------- */
export const COMP=XI-XF;
/* posição do brinquedo na esteira a partir da distância andada */
export const lugarItem=o=>o.s<COMP?[XI-o.s,LINHAS[o.l].z]:[XF+(o.l-1)*.72,LINHAS[o.l].z+o.s-COMP];
export const fimItem=l=>COMP+ZF-LINHAS[l].z;
/* 0 bloco, 1 moldado, 2 assado, 3 pintado, 4 presente */
export function faseItem(o){const x=XI-o.s;let f=0;for(let k=0;k<4;k++)if(x<ETAPAS[k].x&&S.lin[o.l].e[k].l)f=k+1;return f}
export function tick(dt){
  S.foi+=dt;
  for(let i=0;i<3;i++){
    const r=ritmo(i);if(!r)continue;
    /* espaço mínimo entre brinquedos: o que passar disso vira valor do mesmo pacote */
    const iv=Math.max(1/r,1.25/vel(i));R.sp[i]+=dt;
    if(R.sp[i]>=iv){R.sp[i]=Math.min(R.sp[i]-iv,iv);R.itens.push({id:R.id++,l:i,s:0,v:preco(i)*r*iv,raro:Math.random()<.006&&S.foi>90})}
  }
  for(const o of R.itens)if(!(o.s<COMP&&parada(o.l)))o.s+=vel(o.l)*dt;
  for(let j=R.itens.length;j--;){const o=R.itens[j];if(o.s<fimItem(o.l))continue;R.itens.splice(j,1);const v=o.v*(R.visita>0?1.5:1);ganha(v,true);S.caixas++;R.cam.n++;R.cam.v+=v;aviso('vendeu',{v,o});
    if(R.cam.n>=20&&R.cam.t<=0){R.cam.t=9;R.caixinha=Math.min(R.caixinha+R.cam.v*.15,R.cam.v*.6);R.cam.n=0;R.cam.v=0;aviso('caminhao')}}
  if(R.cam.t>0)R.cam.t-=dt;
  if(R.caixinha>0&&it('gerente')&&R.cam.t<=0)pegaCaixinha();
  if(R.apagao>0&&(R.apagao-=dt)<=0){R.apagao=0;aviso('luz',{v:0})}
  if(R.visita>0)R.visita=Math.max(0,R.visita-dt);
  if(R.ideia&&(R.ideia.t-=dt)<=0)R.ideia=null;
  if(R.quebra){R.quebra.t+=dt;if(R.quebra.t>45){const q=R.quebra;R.quebra=null;aviso('consertou',{l:q.l,k:q.k,v:0})}}
  if(R.turbo>0)R.turbo=Math.max(0,R.turbo-dt);if(R.turboT>0)R.turboT=Math.max(0,R.turboT-dt);
  R.espera=Math.max(0,R.espera-dt*.25);R.animo+=(alvoAnimo()-R.animo)*Math.min(1,dt*.05);
  eventos(dt);
  R.baldeT+=dt;if(R.baldeT>=1){R.renda=R.renda?R.renda+(R.balde/R.baldeT-R.renda)*.12:R.balde/R.baldeT*.3;R.balde=0;R.baldeT=0}
}

/* ---------- fora do jogo e salvamento ---------- */
export const horasFora=()=>3+it('gerente');
export function fora(seg){seg=lim(seg,0,horasFora()*3600);if(seg<60)return 0;const v=rendaCheia()*seg*.5;ganha(v);return v}
export const codifica=()=>{S.quando=Date.now();return JSON.stringify(S)};
export function decodifica(t){
  let o;try{o=JSON.parse(t)}catch(e){return null}if(!o||typeof o!=='object'||!Array.isArray(o.lin)||!o.it||!o.sala)return null;
  const b=novoJogo(),n=(v,d,a=0,z=1e300)=>Number.isFinite(v)?lim(v,a,z):d,q=(...a)=>Math.floor(n(...a));
  for(const k of['din','total','quando','foi','caixas'])b[k]=n(o[k],b[k]);b.mis=q(o.mis,0,0,MISSOES.length);
  b.lin.forEach((l,i)=>{const p=o.lin[i]||{};l.on=!i||!!p.on;l.v=q(p.v,1,1,VELMAX);l.e.forEach((e,k)=>{const x=(p.e||[])[k]||{},m=l.on&&(k===0||k===3)?1:0;e.l=l.on?q(x.l,m,m,5e3):0;e.o=q(x.o,1,1,3)})});
  for(const s in SALAS)if(o.sala[s]){b.sala[s]=1;for(const d of SALAS[s].itens){const m=d.ini||b.it[d.id]||0,v=q(o.it[d.id],m,m,d.max);if(v)b.it[d.id]=v}}
  for(let k=0;k<COLECAO.length;k++)if((o.col||{})[k])b.col[k]=1;
  if(o.opts)b.opts={som:n(o.opts.som,.8,0,1),mus:n(o.opts.mus,.45,0,1),vib:o.opts.vib!==false};
  return b;
}
