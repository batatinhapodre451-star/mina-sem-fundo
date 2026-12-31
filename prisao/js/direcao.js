/* O que fica em volta da prisão: passe, missões do dia, eventos, baús e gemas. */
import{S,R,ouvintes,aviso,relogio,ganha,premio,guarda,nvG,quantos,espec,rendaDia,dia,um,conta,metaUn,podeUn}from'./regras.js';import{padraoB}from'./obras.js';
import{CONQ,CONQ_G,MODS,DIARIAS,PASSE_N,passo,premioPasse,NIVEIS,METAS_ILHA,SKINS,RARO,PECA,MOBILIA,MI}from'./dados.js';
/* ---------- calendário, no horário do aparelho ---------- */
const D=()=>new Date(relogio.agora()),chaveDia=(d=D())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const nDia=(d=D())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
/* data do aparelho para trás: eventos e missões esperam. mais de dois dias de diferença é acerto de relógio */
export const relogioVoltou=()=>relogio.on&&nDia()<S.dmax&&S.dmax-nDia()<3;
export const modHoje=()=>MODS[nDia()%MODS.length];
export const faltaDia=()=>{const d=D();return 86400-(d.getHours()*3600+d.getMinutes()*60+d.getSeconds())};
/* tempestade: 15 minutos a cada 2 horas */
const cada2=()=>{const d=D();return(d.getHours()%2)*3600+d.getMinutes()*60+d.getSeconds()};
export const naTempestade=()=>cada2()<900,faltaTemp=()=>naTempestade()?900-cada2():7200-cada2(),TEMP_T=240;
/* ilha: de sexta a domingo */
export const ilhaAberta=()=>!relogioVoltou()&&[5,6,0].includes(D().getDay());
export const semana=()=>'s'+Math.floor((nDia()+3)/7);
export const faltaIlha=()=>{const w=D().getDay();return ilhaAberta()?((7-w)%7)*86400+faltaDia():(5-w-1)*86400+faltaDia()};
export const liberado=()=>S.dias>=2&&!S.pr;
/* ---------- prêmios ---------- */
const PESOS=[null,[.68,.27,.045,.005],[0,.68,.27,.05]];
export function abreBau(tipo){
  let r=Math.random(),q=0;while(q<3&&(r-=PESOS[tipo][q])>=0)q++;q++;const s=Math.random()*3|0;let m=0;for(let i=1;i<S.g;i++)if(guarda(i).q[s]<guarda(m).q[s])m=i;const g=guarda(m);conta('bau');
  if(g.q[s]>=q){S.frj[s+'.'+q]=(S.frj[s+'.'+q]||0)+1;return`${PECA[s]} ${RARO[q].toLowerCase()} repetido: foi para a forja`}
  g.q[s]=q;aviso('equipou',{k:'raro'});return`${PECA[s]} ${RARO[q].toLowerCase()} para ${g.n}`;
}
/* forja: três iguais viram uma melhor. lendária sobrando vira gema */
export function funde(s,q){const k=s+'.'+q;if(!(S.frj[k]>=(q>3?1:3)))return'';if(q>3){delete S.frj[k];S.gem+=45;return'+45 gemas'}if((S.frj[k]-=3)<1)delete S.frj[k];
  let m=0;for(let i=1;i<S.g;i++)if(guarda(i).q[s]<guarda(m).q[s])m=i;const g=guarda(m),v=q+1;if(g.q[s]>=v){const n=s+'.'+v;S.frj[n]=(S.frj[n]||0)+1;return`${PECA[s]} ${RARO[v].toLowerCase()} guardado na forja`}g.q[s]=v;aviso('equipou',{k:'raro'});return`${PECA[s]} ${RARO[v].toLowerCase()} para ${g.n}`}
/* conquistas */
const totC=id=>id==='ordem'?['briga','tunel','fuga','rebeliao'].reduce((a,k)=>a+(S.cont[k]||0),0):id==='dias'?S.dias:S.cont[id]||0;
export const conq=c=>{const k=S.cq[c.id]||0;return{k,v:totC(c.id),n:c.n[k],g:CONQ_G[k]}};
export const temConq=()=>CONQ.some(c=>{const q=conq(c);return q.n&&q.v>=q.n});
export function pegaConq(id){const c=CONQ.find(x=>x.id===id);if(!c)return 0;const q=conq(c);if(!q.n||q.v<q.n)return 0;S.cq[id]=q.k+1;S.gem+=q.g;aviso('missao',{v:0});return q.g}
export function lenda(){let i=S.g<16?S.g++:0;if(!i&&S.g===16)for(let j=1;j<16;j++)if(guarda(j).x<guarda(i).x)i=j;Object.assign(guarda(i),{n:'Sargento Pedreira',x:2000,c:guarda(i).c||'choque',q:[4,4,4]});aviso('guarda')}
export const TXT=([k,v])=>({din:`${v} min de renda`,gem:`${v} gemas`,kit:v>1?`${v} kits de treino`:'1 kit de treino',bau:v>1?'Baú raro':'Baú de equipamento',porta:'Porta eletromagnética em 4 celas',k9:'Libera a Patrulha K9',canhao:"Jato d'água automático",estatua:'Estátua: reabilitação +25%',renda:'Renda +15% para sempre',ilha:'Renda +5% para sempre',lenda:'Guarda lendário',skin:SKINS[v]&&SKINS[v].nome}[k]);
export const ICP={din:'moeda',gem:'gema',kit:'alvo',bau:'mala',porta:'cela',k9:'pata',canhao:'gota',estatua:'trofeu',renda:'pilha',ilha:'pilha',lenda:'estrela',skin:'equipe'};
/* o que já foi ganho numa temporada passada vira gema */
export function da([k,v]){
  if(k==='din')ganha(Math.max(2500,premio(v*60)));else if(k==='gem')S.gem+=v;else if(k==='kit')S.kit+=v;else if(k==='bau')return abreBau(v);
  else if(k==='porta'){let n=0;for(let c=0;c<S.celas&&n<v;c++)if(!padraoB(c>>3)&&S.cel[c][MI.porta]<3){S.cel[c][MI.porta]=3;n++;aviso('mobilia',{b:c>>3,m:'porta',c})}if(!n){S.gem+=20;return'As portas já eram melhores: +20 gemas'}}
  else if(k==='lenda')lenda();else if(k==='ilha')S.perm.ilha=Math.min(.5,(S.perm.ilha||0)+.05);
  else if(k==='skin'?S.skins[v]:S.perm[k]){S.gem+=40;return TXT([k,v])+' repetido: +40 gemas'}
  else if(k==='skin'){S.skins[v]=1;S.skin=v}else{S.perm[k]=k==='renda'?.15:1;if(k==='estatua')aviso('estatua')}
  return TXT([k,v]);
}
/* ---------- passe ---------- */
export const somaPasse=n=>{let v=0;for(let i=1;i<=n;i++)v+=passo(i);return v};
export const patamar=()=>{let n=0,v=S.passe.p;while(n<PASSE_N&&v>=passo(n+1))v-=passo(++n);return{n,resto:v,alvo:n<PASSE_N?passo(n+1):0}};
export const pendente=()=>{const n=patamar().n;return n-S.passe.g+(S.passe.vip?n-S.passe.v:0)};
export function pegaPasse(){const n=patamar().n,l=[];while(S.passe.g<n)for(const r of premioPasse(++S.passe.g,false))l.push(da(r));while(S.passe.vip&&S.passe.v<n)for(const r of premioPasse(++S.passe.v,true))l.push(da(r));
  if(S.passe.g>=PASSE_N&&(!S.passe.vip||S.passe.v>=PASSE_N)){S.passe={t:S.passe.t+1,p:Math.max(0,S.passe.p-somaPasse(PASSE_N)),g:0,v:0,vip:0};l.push(`Começou a temporada ${S.passe.t}`)}if(l.length)aviso('missao',{v:0});return l}
/* ---------- loja: gema só se ganha jogando ---------- */
export const PRECO={vip:200,bau:30,bauR:75,hora:20};
/* adiantar: 10 minutos de renda. antes de bater a meta, no máximo 35% dela, para não pular o presídio. o preço sobe a cada uso e volta ao começo no próximo presídio */
export const adianta=()=>{const v=rendaDia()/dia()*600;return S.pr||podeUn()?v:Math.min(v,metaUn()*.35)},precoG=k=>k==='hora'?PRECO.hora*(1+(S.run.h||0)):PRECO[k];
export function compraGema(k){if(!PRECO[k]||S.gem<precoG(k)||k==='vip'&&S.passe.vip)return null;S.gem-=precoG(k);if(k==='vip'){S.passe.vip=1;aviso('programa',{});return'Trilha VIP aberta nesta temporada'}if(k==='hora'){S.run.h=(S.run.h||0)+1;const v=adianta();ganha(v);aviso('missao',{v});return''}return abreBau(k==='bau'?1:2)}
/* ---------- missões do dia ---------- */
export const doDia=()=>{if(!(S.dia.l&&S.dia.l.length===3))S.dia.l=['ordem','reab','gestao'];return S.dia.l.map(k=>DIARIAS.find(d=>d.id===k))};
export function trocaDia(id){const l=S.dia.l,i=l?l.indexOf(id):-1;if(i<0||S.dia.tr||S.dia.g[id])return false;l[i]=um(DIARIAS.filter(d=>!l.includes(d.id))).id;S.dia.tr=1;return true}
export const feita=d=>S.dia[d.id]>=d.n;
export function pegaDiaria(id){const d=DIARIAS.find(x=>x.id===id);if(!d||!feita(d)||S.dia.g[id])return 0;S.dia.g[id]=1;S.gem+=10;const v=premio(180);ganha(v);aviso('missao',{v});return v}
export const pegaIlha=()=>{const m=METAS_ILHA[S.ilha.g];if(!m||S.ilha.p<m[0])return'';S.ilha.g++;aviso('missao',{v:0});return da(m[1])};
export const novidade=()=>pendente()>0||doDia().some(d=>feita(d)&&!S.dia.g[d.id])||temConq()||!!(METAS_ILHA[S.ilha.g]&&S.ilha.p>=METAS_ILHA[S.ilha.g][0]);
function segundo(){
  if(S.pr||!relogio.on){R.mod=null;R.storm=false;return}
  if(relogioVoltou()){R.mod=null;R.storm=false;return}const hj=nDia();if(hj<S.dmax)S.dia.d=chaveDia();S.dmax=hj;
  const c=chaveDia();if(S.dia.d!==c)S.dia={d:c,ordem:0,reab:0,gestao:0,at:0,apre:0,geral:0,tr:0,l:DIARIAS.map(d=>[Math.random(),d.id]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]),g:{},aud:0};
  R.mod=liberado()?modHoje().id:null;
  if(R.mod==='auditoria'&&S.dia.aud>=0){S.dia.aud=R.seca.luz||R.falha&&R.falha.k==='luz'?0:S.dia.aud+1;if(S.dia.aud>=240){S.dia.aud=-1;S.gem+=10;const v=premio(420);ganha(v);aviso('subsidio',{v})}}
  const t=liberado()&&S.dias>=4&&naTempestade();if(t&&!R.storm)aviso('tempestade');R.storm=t;
  if(t){const d=D(),k=c+'h'+(d.getHours()>>1);if(S.st.k!==k)S.st={k,t:0,f:0,g:0};if(!S.st.f&&!S.st.g&&++S.st.t>=TEMP_T){S.st.g=1;aviso('sobreviveu',{txt:abreBau(2)})}}
}
ouvintes.push((n,d)=>{
  if(n==='segundo')segundo();if(S.pr)return;
  if(n==='saiu'&&d.bom){S.dia.reab++;S.passe.p+=NIVEIS[d.p.nv].pts*(espec(0)?1.3:1)}
  if(n==='diaNovo'&&d.limpo)S.dia.gestao++;if(n==='pagou'&&!['revista','foto','uniforme','cela'].includes(d.e))S.dia.at=(S.dia.at||0)+1;if(n==='apreendeu')S.dia.apre=(S.dia.apre||0)+1;if(n==='geral')S.dia.geral=(S.dia.geral||0)+1;
  if(n==='fim'){if(d.venceu)S.dia.ordem++;else if(d.k==='fuga'){if(!S.dia.g.ordem&&S.dia.ordem<3)S.dia.ordem=0;if(R.storm)S.st.f=1;if(S.dia.aud>0)S.dia.aud=0}}
});
