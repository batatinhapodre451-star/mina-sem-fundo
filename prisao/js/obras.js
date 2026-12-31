/* Reforma de salas e blocos, contas com hora marcada, dívida e extrato. As regras gerais chamam estas funções.
   Padrão: 0 Básico, 1 Reformado, 2 Moderno, 3 Modelo. id de obra: nome da sala ou 'b0' a 'b5'. */
import{S,R,aviso,paga,sabe,tem,cN,niv,nivB,celasDe,hora,lim}from'./regras.js';
import{ETAPAS,MOBILIA,MI,BLOCOS,SALAS,etapasDa}from'./dados.js';import{abateConta}from'./estruturas.js';
export const PADROES=['Básico','Reformado','Moderno','Modelo'],ULTIMO=3;
export const padraoB=b=>S.pb&&S.pb[b]||0,padraoS=s=>S.ps&&S.ps[s]||0;
const ehB=id=>/^b\d$/.test(id);
export const padrao=id=>ehB(id)?padraoB(+id[1]):padraoS(id);
/* progresso de 0 a 1, ou null quando não há obra ali */
export const obraDe=id=>(S.rf||[]).find(o=>o.id===id)||null;
export const emObra=id=>{const o=obraDe(id);return o?lim(1-o.t/o.T,0,1):null};

/* ---------- tetos ---------- */
export const TETOS=[50,100,150,Infinity];
export const teto=e=>TETOS[padraoS(ETAPAS[e].sala)],folga=e=>Math.max(0,teto(e)-S.et[e].n);
/* padrão de um nível vindo de save antigo */
export const padraoDe=n=>n>150?3:n>100?2:n>50?1:0;
export const temPadrao=s=>etapasDa(s).length>0;
/* cada padrão da sala: 25% a mais de ganho e atendimento 8% mais rápido */
export const REF={ganho:1.25,tempo:.92,preco:[6,10,10],bloco:[1,.25,.25],sala:[20,40,60],cela:[40,80,120],volta:5,item:2500};
export const ganhoS=(s,p=padraoS(s))=>REF.ganho**p,tempoS=(s,p=padraoS(s))=>REF.tempo**p;

/* ---------- celas ---------- */
export const MULT_B=[1,90,2e4,2e6,6e7,1.5e9];
/* os quatro que aumentam a diária encarecem mais depressa; os de segurança, menos */
export const custoItem=(b,p,j,n,l=8)=>MOBILIA[j].c*MULT_B[b]*(p?REF.item*60**(p-1):1)*(p||j>3?4:7)**n*l/6;
export const custoPadrao=(b,p)=>{let v=0;for(let j=0;j<MOBILIA.length;j++)for(let n=0;n<4;n++)v+=custoItem(b,p,j,n);return v};
/* nível da cela: 10 a 50 */
export const nivelCela=c=>S.cel[c].reduce((a,n)=>a+n+1,0);
export const DIVIDE=[.75,.82,.9,1],APERTO=[6,4,2,0];

/* ---------- reforma ---------- */
export const jaFez=id=>((S.pm||{})[id]||0)>padrao(id);
export const custoRef=id=>{const p=padrao(id);if(p>=ULTIMO)return Infinity;const v=ehB(id)?REF.bloco[p]*custoPadrao(+id[1],p):REF.preco[p]*etapasDa(id).filter(tem).reduce((a,e)=>a+cN(e),0);return v*(jaFez(id)?.5:1)};
export const tempoRef=id=>jaFez(id)?REF.volta:(ehB(id)?REF.cela:REF.sala)[padrao(id)];
export const turmas=()=>S.ob.manut?2:1;
/* o que ainda falta, sem contar dinheiro: [feito, total, frase] */
export function faltaRef(id){
  if(ehB(id)){const b=+id[1],l=celasDe(b);let v=0;for(const c of l)v+=nivelCela(c);const f=l.filter(c=>nivelCela(c)>=50).length;return{v,n:400,ok:f===8,txt:l.length<8?`Pede as 8 celas prontas: ${l.length} de 8`:`Pede as 8 celas no nível 50: ${f} de 8`}}
  const l=etapasDa(id),t=TETOS[padraoS(id)],a=l.filter(tem),f=a.filter(e=>S.et[e].n<t);
  return{v:a.reduce((q,e)=>q+Math.min(t,S.et[e].n),0),n:t*l.length,ok:a.length>0&&a.length===l.length&&!f.length,txt:f.length?`Leve ao nível ${t}: ${f.map(e=>ETAPAS[e].nome).join(', ')}`:''};
}
export const pronta=id=>padrao(id)<ULTIMO&&!obraDe(id)&&faltaRef(id).ok;
export const podeRef=id=>pronta(id)&&S.rf.length<turmas();
export function reforma(id){
  if(!(ehB(id)?S.bl[+id[1]]&&S.bl[+id[1]].on:temPadrao(id))||!podeRef(id))return false;const T=tempoRef(id);if(!paga(custoRef(id)))return false;
  S.rf.push({id,t:T,T});sabe(20);aviso('obra',{id});return true;
}
function termina(o){
  const id=o.id,p=Math.min(ULTIMO,padrao(id)+1);if(ehB(id)){const b=+id[1];S.pb[b]=p;for(let c=b*8;c<b*8+8;c++)S.cel[c].fill(0)}else S.ps[id]=p;
  S.pm[id]=Math.max(S.pm[id]||0,p);S.cont.reforma=(S.cont.reforma||0)+1;aviso('reforma',{id,p});
}
/* anda com o ritmo do jogo; com o jogo fechado, com o tempo real */
export function obras(dt){if(!S.rf.length)return;for(const o of S.rf)o.t-=dt;const f=S.rf.filter(o=>o.t<=0);if(!f.length)return;S.rf=S.rf.filter(o=>o.t>0);for(const o of f)termina(o)}
/* terminar na hora, com gemas: 1 a cada 15 segundos que faltam, no mínimo 2 */
export const gemaObra=id=>{const o=obraDe(id);return o?Math.max(2,Math.ceil(o.t/15)):Infinity};
export function terminaJa(id){const o=obraDe(id),g=gemaObra(id);if(!o||S.gem<g)return false;S.gem-=g;S.rf=S.rf.filter(x=>x!==o);termina(o);return true}
export const nomeObra=id=>ehB(id)?BLOCOS[+id[1]].nome:SALAS[id].nome;
export const reformaveis=()=>[...Object.keys(SALAS).filter(s=>temPadrao(s)&&etapasDa(s).some(tem)),...BLOCOS.map((_,b)=>'b'+b).filter((_,b)=>S.bl[b].on)];

/* ---------- contas: água e energia às 12:00, salários às 0:00 ---------- */
export const CONTAS={agua:{nome:'Água e energia',h:12,a:'a',d:'da',u:'ua'},sal:{nome:'Salários',h:24,a:'s',d:'ds',u:'us'}};
/* tudo que sai do caixa sem ser compra. nome novo entra aqui */
export const EXT={agua:'Água e energia',sal:'Salários',divida:'Conta atrasada',multa:'Multa de fuga',meta:'Meta da horta não cumprida',greve:'Bônus da greve',acordo:'Acordo com o líder'},EXT_N=10;
const nota=(k,v)=>{if(!(v>0))return;aviso('caixa',{k,v});const u=S.ext[0];if(k==='divida'&&u&&u.k===k&&u.d===S.dias){u.v+=v;u.h=hora();return}S.ext.unshift({k,v,d:S.dias,h:hora()});S.ext.length=Math.min(EXT_N,S.ext.length)};
/* tira do caixa e anota. nunca deixa negativo; devolve o que saiu */
export function desconta(k,v){v=Math.min(S.din,Math.max(0,v||0));S.din-=v;nota(k,v);return v}
export const divida=()=>S.cta.da+S.cta.ds,atrasado=()=>S.cta.ds>0;
/* parte de cada entrada que vai para a conta atrasada: salário primeiro */
export const ABATE=.25;
export function abate(v){if(!(v>0)||!(divida()>0))return;let q=Math.min(v*ABATE,divida(),S.din);nota('divida',q);S.din-=q;R.pago+=q;const c=S.cta;for(const k of['ds','da']){const x=Math.min(q,c[k]);c[k]-=x;q-=x}}
export const junta=(agua,sal)=>{S.cta.a+=agua;S.cta.s+=sal};
function cobra(k){const q=CONTAS[k],c=S.cta,v=c[q.a]-(k==='agua'?abateConta(c[q.a]):0);c[q.u]=S.dias;c[q.a]=0;if(!(v>0))return;const p=desconta(k,v);c[q.d]+=v-p;R.pago+=p;aviso('conta',{k,v,p,d:v-p})}
/* passou da hora e ainda não cobrou hoje. o dia da prisão começa às 6:00 */
export function vence(){const h=(hora()+18)%24;for(const k in CONTAS)if(S.cta[CONTAS[k].u]!==S.dias&&h>=CONTAS[k].h-6)cobra(k)}
export function viraConta(){for(const k in CONTAS)if(S.cta[CONTAS[k].u]!==S.dias)cobra(k)}
export const proxConta=()=>{const k=S.cta.ua!==S.dias?'agua':S.cta.us!==S.dias?'sal':'agua';return{k,h:CONTAS[k].h%24,v:S.cta[CONTAS[k].a],nome:CONTAS[k].nome}};

/* ---------- save ---------- */
export function leSave(b,o,x){
  const{ob,num,int}=x,ps=ob(o.ps),pb=Array.isArray(o.pb)?o.pb:[],pm=ob(o.pm);
  for(const s in SALAS){const l=etapasDa(s).filter(e=>b.et[e]);if(!l.length)continue;const p=Math.max(int(ps[s],0,0,ULTIMO),padraoDe(Math.max(...l.map(e=>b.et[e].n))));if(p)b.ps[s]=p}
  b.pb=BLOCOS.map((_,i)=>b.bl[i].on&&b.celas>=(i+1)*8?int(pb[i],0,0,ULTIMO):0);
  for(const id of[...Object.keys(SALAS).filter(temPadrao),...BLOCOS.map((_,i)=>'b'+i)]){const p=Math.max(int(pm[id],0,0,ULTIMO),ehB(id)?b.pb[+id[1]]:b.ps[id]||0);if(p)b.pm[id]=p}
  for(const q of(Array.isArray(o.rf)?o.rf:[]).map(ob).slice(0,2)){const id=q.id,p=typeof id==='string'?ehB(id)?b.pb[+id[1]]:temPadrao(id)&&etapasDa(id).some(e=>b.et[e])?b.ps[id]||0:ULTIMO:ULTIMO;if(p==null||p>=ULTIMO||ehB(id)&&(!b.bl[+id[1]]||b.celas<(+id[1]+1)*8)||b.rf.some(r=>r.id===id))continue;const T=num(q.T,20,1,600);b.rf.push({id,T,t:num(q.t,T,0,T)})}
  const c=ob(o.cta);for(const k of['a','s','da','ds'])b.cta[k]=num(c[k],0);for(const k of['ua','us'])b.cta[k]=int(c[k],-1,-1,1e9);
  b.ext=(Array.isArray(o.ext)?o.ext:[]).map(ob).filter(e=>EXT[e.k]).slice(0,EXT_N).map(e=>({k:e.k,v:num(e.v,0),d:int(e.d,0,0,1e9),h:num(e.h,0,0,24)}));b.ens=o.ens?1:0;
}
/* algum lugar chegou ao teto: hora de explicar a reforma */
export const bateuTeto=()=>Object.keys(S.et).some(e=>folga(e)<1);
