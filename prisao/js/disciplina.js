/* Disciplina: Plantação, Solitária, regime de trabalho e a nota do dia. As regras gerais chamam estas funções. */
import{S,R,aviso,ganha,conta,premio,lim,rnd,um,fama,larga,rumo,vaiPara,paga,tal,dec,pg,tem,traco,valor,atende,duracao,molhado,quantos,tranca,confisca,comeca,sabe,niv,celasDe}from'./regras.js';
import{REGIMES,CULTURAS,LAVOURA,SOLIT,FASES,vagaSol,ESTR}from'./dados.js';
export const emDisc=p=>p.est==='algemado'||p.est==='escolta'||p.est==='solitaria';
export const domado=p=>p.dom>=S.dias&&p.dom>0;
export const regime=()=>tem('plantacao')?S.reg:0;
export function poeRegime(n){if(!tem('plantacao')||!REGIMES[n]||S.reg===n)return false;S.reg=n;aviso('regime',{n});return true}

/* ---------- plantação ---------- */
export const abrigo=()=>S.hn>=3,ruimTempo=()=>!abrigo()&&!S.ob.sombrite&&(molhado()||R.mod==='calor');
export const fHorta=()=>LAVOURA[S.hn].v*CULTURAS[S.cul].v*(dec('enxada')?1.6:1)*(R.ramal&&!R.ramal.f?.5:R.ramal?.7:1);
export const tHorta=()=>LAVOURA[S.hn].t*CULTURAS[S.cul].t*(1-.06*tal('mecan'));
export const aguaHorta=()=>R.ramal&&R.ramal.f||S.ob.cisterna&&molhado()?0:1-.08*tal('mecan');
export const fresca=()=>tem('plantacao')&&S.cx>=1;
export const custoLav=()=>LAVOURA[S.hn+1]?LAVOURA[S.hn+1].c:Infinity;
export function sobeLav(){if(!tem('plantacao')||!paga(custoLav()))return false;S.hn++;sabe(20);aviso('lavoura',{s:'plantacao'});return true}
export function planta(k){if(!CULTURAS[k]||S.cul===k)return false;S.cul=k;S.saf={e:0,p:0};aviso('safra',{e:0});return true}
const avanca=()=>{S.saf={e:(S.saf.e+1)%3,p:0};aviso('safra',{e:S.saf.e})};
/* quanto o atendimento paga em cada estágio: plantar, cuidar, colher */
export const PAGA_SAF=[.7,.85,1.45];
export function colheu(p){
  const s=S.saf,v=S.et.plantacao.v;R.col++;conta('horta');
  if(s.e===2){if(S.cul==='ervas')S.sup.enf=Math.min(100,S.sup.enf+8);else S.cx=Math.min(120,S.cx+CULTURAS[S.cul].cx*(dec('enxada')?2:1)*(1+S.hn*.4))}
  if(s.e!==1){s.p+=100/(v*(s.e?2.2:1.2));if(s.p>=100)avanca()}
}
/* de 0 a 1: chance de este preso cruzar os braços na horta */
export function chanceRecusa(p){
  if(domado(p))return 0;
  let q=REGIMES[regime()].rec+CULTURAS[S.cul].rec+(dec('enxada')?.15:0)+(ruimTempo()?.08:0)+(p.fac==='colar'?.08:0)+(traco(p,'brigao')?.05:0)+(p.bem<45?.1:0)
    -(S.ob.sombrite?.08:0)-(S.ob.uniforme?.05:0)-(S.ob.capataz?.07:0)-(S.ob.terapia?.05:0)-(dec('racao')?.06:0)-(fresca()?.03:0)-LAVOURA[S.hn].rec-(S.sol.n>4?.06:0);
  if(traco(p,'calmo')||traco(p,'estudioso'))q*=.15;if(p.x9)q*=.5;return lim(q*(1-.1*pg('peculio')),0,.75);
}
/* só é testado quem já chegou ao canteiro: porta cheia nunca vira castigo */
export function recusou(p){
  if(Math.random()>=chanceRecusa(p))return false;larga(p);p.feito=true;R.rec++;conta('recusa');
  const n=S.presos.filter(q=>q.est==='algemado').length;p.lug={s:'plantacao',x:38.4+(n%9)*.9,z:-1.3,rot:0,pose:'algema'};
  aviso('recusa',{p});castiga(p,'recusa');return true;
}
/* cano da lavoura: estoura de vez em quando; fechar a válvula poupa a água da prisão */
export function valvula(){if(!R.ramal)return false;R.ramal.f=R.ramal.f?0:1;return true}
export const custoRamal=()=>premio(12);
export function consertaRamal(){if(!R.ramal||!paga(custoRamal()))return false;R.ramal=null;aviso('ramal',{ok:1});return true}
function horta(dt){
  if(!tem('plantacao'))return;const s=S.saf,f=FASES[R.f].id;
  if(s.e===1&&!(R.ramal&&!R.ramal.f)){s.p+=dt*2.2*(molhado()?1.4:1)*(R.mod==='calor'&&!abrigo()&&!S.ob.sombrite?.7:1)*(S.hn>=2?1.35:1)/CULTURAS[S.cul].t;if(s.p>=100)avanca()}
  if(R.ramal){if((R.ramal.t-=dt*(S.ob.manut?1.6:1))<=0){R.ramal=null;aviso('ramal',{ok:1})}else if(!R.ramal.f)S.res.agua=Math.max(0,S.res.agua-.35*dt)}
  else if(S.dias>3&&(R.ramT-=dt)<=0){R.ramT=rnd(700,1200);R.ramal={t:75,f:0};aviso('ramal',{})}
  /* greve no canteiro: só nos regimes duros, no máximo uma vez por dia */
  const g=R.gre;if(g){if((g.t-=dt)<=0)decideGreve(false)}
  else if(f==='plantio'&&regime()>0&&S.dias>2&&!R.crise&&R.greD!==S.dias&&R.ft<22){R.greD=S.dias;if(Math.random()<.1*regime()&&naHorta().length>2){R.gre={t:15,v:premio(45)};aviso('greve')}}
}
const naHorta=()=>S.presos.filter(p=>p.et==='plantacao');
export function decideGreve(sim){
  const g=R.gre;if(!g||sim&&S.din<g.v)return false;R.gre=null;if(sim){S.din-=g.v;R.ten=Math.max(0,R.ten-5);aviso('greveFim',{sim});return true}
  for(const p of naHorta().filter(p=>!domado(p)).slice(0,2)){larga(p);p.feito=true;castiga(p,'greve')}R.ten=Math.min(100,R.ten+20);R.dob=1;aviso('greveFim',{sim});return true;
}

/* ---------- solitária ---------- */
export const tetoSol=()=>S.ob.disciplinar?8:4,vagasSol=()=>S.sol.v,presosSol=()=>R.sol.filter(Boolean).length,esperaSol=()=>S.presos.filter(p=>p.est==='algemado').length;
export const livreSol=()=>{for(let i=0;i<S.sol.v;i++)if(!R.sol[i])return i;return-1};
export const custoVagaSol=()=>S.sol.v>=tetoSol()?Infinity:3e3*7**(S.sol.v-2),custoSol=()=>SOLIT[S.sol.n]?SOLIT[S.sol.n].c:Infinity;
export function maisVagaSol(){if(!paga(custoVagaSol()))return false;S.sol.v++;sabe(5);aviso('solitaria',{s:'solitaria'});return true}
export function sobeSol(){if(!paga(custoSol()))return false;S.sol.n++;sabe(10);aviso('solitaria',{s:'solitaria'});return true}
export const castigoT=(grave,n=S.sol.n)=>SOLIT[n-1].t*(grave?1.5:1)/(1+.12*tal('ferro'));
/* manda para a Solitária: algemado, espera guarda e vaga; nunca some nem trava */
export function castiga(p,mot,grave=false){
  if(!S.presos.includes(p)||p.ck||emDisc(p))return false;larga(p);p.mot=mot;p.grave=grave;p.est='algemado';p.t=0;p.esp=0;p.slot=-1;p.lug={...p.lug,pose:'algema'};
  p.ate=4*(1-.15*S.gr.radio)*(S.ob.disciplinar?.35:1)*(regime()>1?1.25:1)*(S.ob.passarela?.8:1);aviso('algemou',{p,mot});return true;
}
/* briga: vão os dois; com uma vaga só, vai quem começou */
export function castigaBriga(g,arma){
  const l=g.filter(p=>S.presos.includes(p)&&!p.ck),liv=S.sol.v-presosSol()-esperaSol(),ini=l.find(p=>traco(p,'brigao'))||l[0],q=liv===1?[ini]:l;
  for(const p of l)if(!q.includes(p)||!p||!castiga(p,'briga',arma||traco(p,'reincidente')))rumo(p);
}
const escoltas=()=>S.presos.filter(p=>p.est==='escolta').length;
export function escoltaJa(p){if(p.est!=='algemado')return false;p.ate=0;if(livreSol()<0)return false;leva(p);return true}
function leva(p){const i=livreSol();if(i<0)return;p.slot=i;R.sol[i]=p;vaiPara(p,vagaSol(i),'escolta')}
function solto(p){
  const n=S.sol.n;if(R.sol[p.slot]===p)R.sol[p.slot]=null;p.slot=-1;p.dom=S.dias+1;p.est='livre';p.t=0;p.feito=true;
  if(n<2)for(const k of['lazer','seg'])p.nec[k]=Math.max(0,p.nec[k]-12);if(n>2)p.ferido=0;if(n>3&&Math.random()<.1)p.reab=Math.min(100,p.reab+5);if(n>4)p.reab=Math.min(100,p.reab+4);
  const v=premio(3);ganha(v,'disciplina');conta('castigo');aviso('cumpriu',{p,v});rumo(p);
}
/* chamado para cada preso em disciplina */
export function discPreso(p,dt){
  if(p.est==='solitaria'){p.nec.fome=Math.max(p.nec.fome,25);p.nec.hig=Math.max(p.nec.hig,20);if(p.t<=0)solto(p);return}
  if(p.est==='escolta'){if(p.t<=0){p.est='solitaria';p.dur=p.t=castigoT(p.grave);R.ten=Math.max(0,R.ten-3-.4*tal('ferro'));aviso('preso',{p})}return}
  p.esp+=dt;if(R.crise&&R.crise.k==='rebeliao')return;if((p.ate-=dt)<=0&&livreSol()>=0&&escoltas()<Math.max(1,S.g>>1)+(S.ob.disciplinar?1:0))leva(p);
  else if(p.ate<=0&&livreSol()<0){if(!R.lot){R.lot=1;aviso('lotada')}if(p.esp>110){p.est='livre';p.t=0;R.ten=Math.min(100,R.ten+4);aviso('impune',{p});rumo(p)}}
}
export function voltaSol(p,seg){const i=livreSol();if(i<0||!(seg>0))return;p.slot=i;R.sol[i]=p;p.lug=vagaSol(i);p.est='solitaria';p.t=p.dur=seg}

/* ---------- tensão crítica: 8 segundos para agir ---------- */
export const CRIT=8;
export function acalma(){
  if(!R.crit)return false;const q=S.bl.map((x,b)=>x.on?S.presos.filter(p=>p.cela>>3===b).reduce((a,p)=>a+110-p.bem,0):-1),b=q.indexOf(Math.max(...q));
  if(tranca(b))return true;if(quantos('negociador')&&!R.critN){R.critN=1;R.ten=Math.max(0,R.ten-15);aviso('conversou');return true}return false;
}

/* ---------- virada do dia: chamada, meta, exemplo e boletim ---------- */
export const meta=()=>tem('plantacao')?Math.max(2,Math.floor(Math.min(S.presos.length,atende('plantacao',duracao(FASES.find(f=>f.id==='plantio'))))*.5)):0;
export const exemplar=()=>S.exe>=5;
export function viraDia(){
  /* chamada: bloco completo rende; túnel adiantado aparece na falta */
  let n=0,falta=null;S.bl.forEach((x,b)=>{const l=x.on?S.presos.filter(p=>!p.ck&&p.cela>>3===b):[];if(l.length<2)return;const f=l.find(p=>p.tun>45);if(f)falta=falta||f;else if(!l.some(emDisc))n++});
  let v=0;if(S.dias>1&&n){v=premio(2*n);ganha(v,'disciplina')}
  const m=meta(),sev=regime()>1&&R.metaD===S.reg;let multa=0;if(sev&&R.col<m){multa=Math.min(S.din*.1,premio(40));S.din-=multa;fama(-1.5);aviso('metaFalha',{m,c:R.col,multa})}
  const calmo=R.rec===0&&S.sem>0;S.exe=S.dias>1&&calmo&&tem('plantacao')?S.exe+1:0;if(S.exe===5)aviso('exemplar');
  if(tem('plantacao')&&S.dias>2){const p=[R.col>=m,R.rec<=1+(S.presos.length>>3)&&S.sem>0,R.renda>=(S.bol.r||0)*.97],k=p.filter(Boolean).length;S.bol={n:k>2?'A':k>1?'B':'C',p:p.map(x=>x?1:0),r:R.renda,c:R.col,x:R.rec};if(k>2){fama(.4);R.revT*=.9;R.carT*=.9}aviso('boletim',{...S.bol,v,n2:n})}
  R.col=0;R.rec=0;R.lot=0;R.metaD=S.reg;if(falta&&!R.crise&&Math.random()<.5)comeca('tunel',falta);
}
/* detector no portão da horta e da oficina */
export function detector(p){if(S.ob.detector&&p.it&&Math.random()<.85)confisca(p,5)}
/* portas boas em todo o bloco encurtam a espera para trancar de novo */
export const lockEm=()=>Math.max(60,240-25*tal('protocolo')-15*S.bl.filter((x,b)=>x.on&&celasDe(b).length===8&&celasDe(b).every(c=>niv(c,'porta')>=3)).length);
export const cargaEm=()=>Math.max(40,160-15*S.dc)*(S.ob.patio2?.5:1);
export const custoDoca=()=>S.dc>=4?Infinity:2e4*8**S.dc;
export function sobeDoca(){if(!S.ob.doca||!paga(custoDoca()))return false;S.dc++;aviso('estrutura',{k:'doca'});return true}
/* o que sobra da horta vai no caminhão */
export const SOBRA=30,valorSobra=()=>tem('plantacao')?Math.max(0,Math.floor(S.cx)-SOBRA)*valor('plantacao')*(S.ob.agro?.45:.12)*(S.cul==='cafe'?2:1):0;
export const podeObra=k=>!ESTR[k].se||temOb(ESTR[k].se);const temOb=e=>tem(e)||!!S.ob[e];
export function tickDisc(dt){horta(dt)}
