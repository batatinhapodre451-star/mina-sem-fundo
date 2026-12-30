/* Prestígio: cada presídio novo paga mais e libera coisas. Aqui ficam o que está liberado, beliches e presos de alta periculosidade. */
import{S,R,aviso,paga,sabe,tem,tal,celasDe,lim,um,quantos,estresse}from'./regras.js';import{padraoB,DIVIDE}from'./obras.js';import{ergue,patada}from'./combate.js';
import{PREST,PAGA_UN,LIBERA,BLOCOS,CELAS,CHEFES,GUARDA,CLASSES,BELICHE,SALAS}from'./dados.js';
export const un=()=>S.pr?0:S.un;
export const libera=k=>un()>=(LIBERA[k]||0);
export const falta=k=>Math.max(0,(LIBERA[k]||0)-un());
/* a ala oeste só existe a partir do segundo presídio */
export const oeste=()=>un()>0;
export const pagaUn=(n=un())=>n<PAGA_UN.length?PAGA_UN[n]:PAGA_UN[PAGA_UN.length-1]*2.2**(n-PAGA_UN.length+1);
export const blocos=()=>BLOCOS.filter((_,b)=>libera('b'+b)).length,tetoCelas=()=>Math.min(CELAS,blocos()*8);
export const tetoG=()=>Math.min(GUARDA.lim,GUARDA.max+2*un());
export const novidades=n=>PREST[n]||null;
/* ---------- beliches ---------- */
export const dupla=c=>!!S.bel[c>>3];
export const lugares=()=>{let n=0;for(let c=0;c<S.celas;c++)n+=dupla(c)?2:1;return n};
export const colegas=p=>S.presos.filter(q=>q.cela===p.cela&&q!==p);
/* primeiro uma cela vazia; depois a cama de cima */
export function vagaCela(){
  const n=Array(S.celas).fill(0);for(const p of S.presos)n[p.cela]++;let i=n.findIndex(x=>!x);if(i<0)i=n.findIndex((x,c)=>x===1&&dupla(c));
  if(i<0)return null;return{c:i,l:S.presos.some(p=>p.cela===i&&!p.lei)?1:0};
}
/* cada um com a sua cama, sem repetir */
export function leitos(){const v={};for(const p of S.presos){p.lei=v[p.cela]||0;v[p.cela]=1}}
export const custoBel=b=>S.bl[b].on&&!S.bel[b]&&libera('beliche')?BELICHE.c[b]:Infinity;
export function beliche(b){if(!S.bl[b]||celasDe(b).length<8||!paga(custoBel(b)))return false;S.bel[b]=1;sabe(25);aviso('beliche',{b});return true}
/* quem divide a cela paga menos cada um, mas os dois pagam */
export const parte=p=>dupla(p.cela)&&colegas(p).length?DIVIDE[padraoB(p.cela>>3)]:1;
/* ---------- presos de alta periculosidade ---------- */
export const chefes=()=>S.presos.filter(p=>p.chf);
export const tetoChefes=()=>libera('chefes')?Math.min(4,un()):0;
export function sorteiaChefe(){
  if(chefes().length>=tetoChefes()||S.dias<3||S.g<4||Math.random()>.12)return'';const u=new Set(chefes().map(p=>p.chf));return um(Object.keys(CHEFES).filter(k=>!u.has(k)))||'';
}
/* chefe pronto para explodir: solto, sem castigo recente */
export const prontos=()=>chefes().filter(p=>!p.ck&&!(p.dom>=S.dias&&p.dom>0)&&['livre','fila','faz'].includes(p.est)&&estresse(p)>20);
/* quanto a guarda rende contra chefe e rebelião */
export const contra=k=>k==='chefe'?.75*(1+.35*Math.min(4,quantos('blindado'))):k==='rebeliao'?1+.15*Math.min(4,quantos('blindado')):1;
export const pode=c=>libera('g_'+c)&&(!CLASSES[c].ars||!!S.ob.arsenal);
export const porque=c=>!libera('g_'+c)?`Presídio ${LIBERA['g_'+c]+1}`:'Pede o Arsenal';
/* caiu: levanta até acabar o fôlego. true enquanto ainda não terminou */
export function levanta(c){
  if(!(c.vid>1))return false;c.vid--;ergue(c);c.t=Math.min(80,c.t+14);c.ch=Math.max(c.ch,1.6);aviso('levantou',{c});return true;
}
/* de tempos em tempos ele derruba a guarda, que precisa se juntar de novo */
export function furia(c,dt){if(c.k!=='chefe'||c.ch>0)return;c.fu=(c.fu||0)+dt;if(c.fu>9){c.fu=0;if(quantos('blindado')<2){c.ch=2;aviso('derrubou',{c,l:patada()})}}}
