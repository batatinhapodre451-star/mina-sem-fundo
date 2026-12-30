/* Contratos do governo: até três ao mesmo tempo, escolhidos pelo jogador. */
import{S,R,ouvintes,aviso,ganha,premio}from'./regras.js';
import{CONTRATOS}from'./dados.js';import{abreBau}from'./direcao.js';
export const MAXC=3,tipo=c=>CONTRATOS.find(x=>x.id===c.id);
const soma=c=>(tipo(c).k||[]).reduce((a,k)=>a+(S.cont[k]||0),0);
const pesados=()=>S.presos.filter(p=>!p.ck&&p.nv>=2).length;
export const andamento=c=>{const t=tipo(c);return t.dias?[c.p,t.dias]:[Math.min(c.n,soma(c)-c.b),c.n]};
export const pronto=c=>{const[a,b]=andamento(c);return a>=b};
export const premioC=c=>({min:[6,14,30][c.k],gem:[4,8,15][c.k],bau:c.bau});
/* ofertas: quatro na mesa, trocadas a cada dia de prisão */
export function ofertas(nova){if(nova)S.of=[];const livre=CONTRATOS.filter(t=>(!t.se||t.se(S))&&![...S.ct,...S.of].some(c=>c.id===t.id));
  while(S.of.length<4&&livre.length){const t=livre.splice(Math.random()*livre.length|0,1)[0],q=Math.random(),k=S.rep<15?(q<.7?0:1):q<.35?0:q<.75?1:2;S.of.push({id:t.id,n:t.n[k],k,b:0,p:0,bau:k===2||Math.random()<.25?1:0})}return S.of}
export function aceita(i){const c=S.of[i];if(!c||S.ct.length>=MAXC)return false;S.of.splice(i,1);c.b=soma(c);S.ct.push(c);aviso('contrato');return true}
export function larga(i){if(!S.ct[i])return false;S.ct.splice(i,1);return true}
export function recebe(i){const c=S.ct[i];if(!c||!pronto(c))return'';const p=premioC(c),v=premio(p.min*60);S.ct.splice(i,1);S.gem+=p.gem;ganha(v,'contrato');aviso('missao',{v});return`+${p.gem} gemas${p.bau?'<br>'+abreBau(c.k===2?2:1):''}`}
export const temPronto=()=>S.ct.some(pronto);
ouvintes.push((n,d)=>{if(S.pr)return;if(n==='diaNovo'){for(const c of S.ct)if(tipo(c).dias)c.p=pesados()+R.pes>=c.n?c.p+1:0;R.pes=0;ofertas(true)}/* quem sai reabilitado conta como sucesso */if(n==='saiu'&&d.bom&&d.p.nv>=2)R.pes++;if(n==='fim'&&d.k==='fuga'&&!d.venceu)for(const c of S.ct)if(tipo(c).dias&&c.p<3)c.p=0});
