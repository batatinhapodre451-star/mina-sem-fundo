/* Rotina por bloco: com dois blocos ou mais, cada um faz a mesma sequência começando em um ponto diferente. Sem tela e sem 3D. */
import{S,R,tem}from'./regras.js';
import{FASES}from'./dados.js';
/* sem Plantação são seis turnos um pouco mais curtos: o dia não fica maior do que era */
export const turnoT=()=>R.qd.pl?38:36;
const COM=[0,3,4,1,6,2],SEM=[0,3,1,4,2,5]; /* partida de A a F, com e sem Plantação */
const seqDe=pl=>pl?[0,1,2,3,4,5,6]:[0,1,3,4,5,6];
/* depois de uma negociação, o próximo Trabalho vira tempo no pátio */
export const FOLGA={id:'folga',nome:'Folga',et:[],resto:'patio'};
export const blocosOn=()=>S.bl.filter(b=>b.on).length;
/* R.qd: null enquanto a prisão toda segue junta; {pl} com o quadro por turnos valendo */
export const porTurno=()=>!!R.qd;
/* a cada amanhecer o quadro se acerta com os blocos e a Plantação que existem */
export function acerta(){const a=R.qd;R.qd=blocosOn()>1?{pl:tem('plantacao')?1:0}:null;return!a!==!R.qd||!!a&&a.pl!==R.qd.pl}
export const pula=f=>f.id==='plantio'&&(R.qd?!R.qd.pl:!tem('plantacao'));
const crua=(b,k,pl)=>{const s=seqDe(pl);return FASES[s[(k+(pl?COM:SEM)[b])%s.length]]};
/* o que o bloco b faz agora */
export function faseBloco(b){
  const f=FASES[R.f],g=f.id==='dormir'?f:!R.qd?f:crua(b,seqDe(R.qd.pl).indexOf(R.f),R.qd.pl);
  return g.id==='trabalho'&&R.fg&&R.fg[b]?FOLGA:g;
}
export const fasePreso=p=>faseBloco(p.cela>>3);
/* blocos que estão nesta fase agora */
export const blocosEm=id=>S.bl.map((_,b)=>b).filter(b=>S.bl[b].on&&faseBloco(b).id===id);
/* a folga vale uma vez para cada bloco, no próximo Trabalho dele */
export function folgas(){
  R.fg=null;if(R.folga===true)R.folga=S.bl.map(b=>b.on?1:0);if(!R.folga)return;
  R.folga.forEach((x,b)=>{if(x&&S.bl[b].on&&faseBloco(b).id==='trabalho'){(R.nfg=R.nfg||{})[b]=1;R.folga[b]=0}});
  R.fg=R.nfg||null;R.nfg=null;if(!R.folga.some(Boolean))R.folga=false;
}
/* segundos que o bloco espera para sair, e depois cada cela dele */
export const saiEm=p=>{const b=p.cela>>3;return R.qd?b+(p.cela%8)*.9+espera(b):0};
/* dois blocos na refeição: o segundo entra depois, para os picos não se somarem */
const espera=b=>{const f=faseBloco(b);if(f.id!=='comida'&&f.id!=='jantar')return 0;const l=comendo();return l.length>1&&l[1]===b?10:0};
export const comendo=()=>S.bl.map((_,b)=>b).filter(b=>S.bl[b].on&&['comida','jantar'].includes(faseBloco(b).id));

/* ---------- relógio ---------- */
export const hIni=(i=R.f)=>{if(!R.qd)return FASES[i].h;const s=seqDe(R.qd.pl),k=FASES[i].id==='dormir'?s.length:s.indexOf(i);return 6+k*(R.qd.pl?11/6:13/6)};
export const hDur=(i=R.f)=>!R.qd?FASES[i].d:FASES[i].id==='dormir'?30-hIni(i):R.qd.pl?11/6:13/6;
/* a primeira refeição da manhã é Café; assim nenhum bloco tem o mesmo nome duas vezes no dia */
const come=f=>f.id==='comida'||f.id==='jantar';
export const nomeRef=(h,primeira)=>primeira&&h<11?'Café':h<=15?'Almoço':'Jantar';
export function nomeFase(b,i=R.f){
  const f=i===R.f?faseBloco(b):FASES[i].id==='dormir'||!R.qd?FASES[i]:crua(b,seqDe(R.qd.pl).indexOf(i),R.qd.pl);if(!R.qd||!come(f))return f.nome;
  const s=seqDe(R.qd.pl),k=s.indexOf(i);return nomeRef(hIni(i),!s.slice(0,k).some((_,j)=>come(crua(b,j,R.qd.pl))));
}
export const relogioTxt=h=>{h=(h+1e-6)%24;return String(h|0).padStart(2,'0')+':'+String(Math.floor(h%1*60+.01)).padStart(2,'0')};
export const blocosOn_=()=>S.bl.map((_,b)=>b).filter(b=>S.bl[b].on);
/* as fases de cada turno do dia, por bloco; sem quadro, uma fase só */
export const colunas=()=>FASES.filter(f=>!pula(f)).map((f,k)=>!R.qd?[f]:S.bl.map((_,b)=>f.id==='dormir'?f:crua(b,k,R.qd.pl)));
/* tabela do dia: uma coluna por turno, uma linha por bloco aberto */
export function quadro(){
  const l=FASES.map((_,i)=>i).filter(i=>!pula(FASES[i])),bl=S.bl.map((_,b)=>b).filter(b=>S.bl[b].on);
  return{agora:l.indexOf(R.f),horas:l.map(i=>hIni(i)),linhas:bl.map(b=>({b,f:l.map((i,k)=>{const f=i===R.f?faseBloco(b):FASES[i].id==='dormir'||!R.qd?FASES[i]:crua(b,k,R.qd.pl);return{id:f.id,nome:nomeFase(b,i)}})}))};
}
/* a caminhada até a sala, além dos 9 segundos que a conta já desconta */
export const anda=(b,e)=>0;
