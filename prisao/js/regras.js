/* As regras: dinheiro, fila, rotina e crise. Não conhece a tela nem o 3D. */
import{DECRETOS,DIARIAS,CONQ,CONTRATOS,FACCOES,ESTR,SUP,DEMANDAS,PRISOES,VEL,FASES,NEC,ETAPAS,CHECKIN,MARCOS,BLOCOS,CELAS,CELA,MOBILIA,SONO,EQUIP,TRILHAS,GUARDA,FORCAS,ONIBUS,PROGRAMAS,MI,NIVEIS,TRACOS,NOMESG,TRAB,REPUT,OBRAS,MODS,CLASSES,SKINS,PASSE_N,DE_INICIO,NOMES,CRIMES,MISSOES,vaga,fila,mesa,naCela,ehCela,comprimento,cela,REGIMES,CULTURAS,SOLIT,LAVOURA,META_UN,CHEFES,CHEFE_PAGA,MIS_REF}from'./dados.js';import*as V from'./prestigio.js';
import*as Z from'./disciplina.js';import*as Tu from'./turnos.js';import*as Es from'./estruturas.js';import*as O from'./obras.js';import*as K from'./combate.js';import*as Vo from'./vocacao.js';import*as Eg from'./egressos.js';import*as Jo from'./jornal.js';
export const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0];
export const OPTS=()=>({notation:'suffix',floatingNumbers:true,batterySaver:false,quality:'auto',fpsLimit:60,masterVolume:.8,musicVolume:.4,sfxVolume:.8,vibration:true,aneis:true,uiScale:1,sirenVolume:.8,calma:false,vel:1,minis:true});
const mob=on=>({on});
/* relógio de verdade: só os eventos usam. os testes desligam */
export const relogio={agora:()=>Date.now(),on:true};
const FORA=['enf','condicional'];
export const novoJogo=()=>{const et={};for(const e in ETAPAS)if(!ETAPAS[e].ala)et[e]={n:1,v:ETAPAS[e].ini||1};
  return{v:1,pr:0,din:30,total:0,melhor:0,est:0,estT:0,quando:0,foi:0,dias:0,et,celas:2,bl:BLOCOS.map((_,i)=>mob(!i)),g:1,tr:0,eq:0,gr:{colete:0,bota:0,radio:0},agua:0,luz:0,bus:0,enc:0,presos:[],prox:1,pg:{},mis:0,cont:{},cel:Array.from({length:CELAS},()=>Array(MOBILIA.length).fill(0)),ob:{},gs:[],rep:0,xp:0,tal:{},gem:0,kit:0,sem:0,volta:0,res:{agua:100,luz:100},perm:{},skins:{azul:1},skin:'azul',dia:{d:'',ordem:0,reab:0,gestao:0,g:{},aud:0},st:{k:'',t:0,f:0,g:0},passe:{t:1,p:0,g:0,v:0,vip:0},ilha:{k:'',p:0,g:0},av:Array(CELAS).fill(0),sup:Object.fromEntries(Object.keys(SUP).map(k=>[k,100])),lote:0,ct:[],of:[],ed:0,un:0,run:{t:0,r:0},dec:[],frj:{},cq:{},soc:0,busP:0,reg:0,sol:{n:1,v:2},cap:{d:-1,n:0},hn:0,cul:'verdura',saf:{e:0,p:0},cx:0,dc:0,exe:0,bol:{},dmax:0,bel:BLOCOS.map(()=>0),ps:{},pb:BLOCOS.map(()=>0),pm:{},rf:[],cta:{a:0,s:0,da:0,ds:0,ua:-1,us:-1},ext:[],mr:[],mv:2,ens:0,es:Es.novoEs(),eg:Eg.novoEg(),jn:Jo.novoJn(),v34:1,voc:'',selos:{},opts:OPTS()}};
const filas=()=>Object.fromEntries(Object.keys(ETAPAS).map(e=>[e,[]]));
const novoMomento=()=>({f:0,ft:FASES[0].t,fila:filas(),vg:filas(),sai:[],bus:{e:'longe',t:3,desce:0,sobra:0},crise:null,crT:75,ten:0,paz:0,falha:null,falT:260,renda:0,rT:0,pago:0,perdeu:{},mesas:new Set(),caminhao:0,seca:{agua:false,luz:false},limpo:true,rev:null,revT:0,mod:null,storm:false,sT:0,clima:'sol',troca:null,trT:25,neg:null,lock:null,lockT:0,pane:[],fix:null,carT:40,folga:false,gan:{},ganT:0,sol:Array(8).fill(null),crit:0,critN:0,gre:null,greD:-1,ramal:null,ramT:600,dob:0,col:0,rec:0,pes:0,lot:0,metaD:-1,qd:null,fg:null});
export let S=novoJogo(),R=novoMomento();
export const ouvintes=[];export const aviso=(n,d={})=>{for(const f of ouvintes)f(n,d)};
/* quem estava na prisão ao salvar volta para a própria cela; tensão e crise não atravessam o jogo fechado */
export const poeEstado=n=>{S=n;R=novoMomento();Tu.acerta();R.ft=duracao(FASES[0]);for(const p of S.presos)Object.assign(p,{lug:naCela(p.cela,'para',p.lei),est:'livre',t:0,et:null,vi:-1,feito:true,ck:0,mesa:null,ferido:0,slot:-1});for(const p of S.presos)Z.voltaSol(p,p.cas);R.renda=rendaS()};

/* ---------- números ---------- */
const SUF=['','mil','mi','bi','tri','qua','qui','sex','set','oct','non','dec'],LET=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
export function fmt(n){
  if(!Number.isFinite(n))return'0';if(n<0)return'-'+fmt(-n);const v=(x,c)=>x.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c});
  if(n<1000)return n>=100||Math.abs(n-Math.round(n))<.05?String(Math.round(n)):v(n,n<10?2:1);
  const e=Math.floor(Math.log10(n)+1e-12);if(S.opts.notation==='scientific'||e>=36)return v(n/10**e,2)+'e'+e;let g=Math.floor(e/3),m=n/1000**g;if(m>=999.5&&g<11){m/=1000;g++}
  return v(m,m>=99.95?0:m>=9.995?1:2)+(S.opts.notation==='letters'?LET[g]:' '+SUF[g]);
}
export const din=n=>'R$ '+fmt(n);
export const pg=id=>S.pg[id]||0;
export const tem=e=>!!S.et[e];
export const temSala=s=>DE_INICIO.includes(s)||tem(s)||!!S.ob[s];

/* ---------- quanto paga e quanto demora ---------- */
export const marcos=n=>MARCOS.filter(m=>n>=m).length;
/* o próximo alvo de uma etapa: marco ou teto do padrão */
export const alvoE=e=>Math.min(O.teto(e),proxMarco(S.et[e].n));
export const proxMarco=n=>MARCOS.find(m=>m>n)||Math.floor(n/100+1)*100;
export const antMarco=n=>[...MARCOS].reverse().find(m=>m<=n)||1;
export const MARCOS_ATE=n=>n<MARCOS[MARCOS.length-1];
export const tal=id=>S.tal[id]||0;
export const dec=k=>S.dec.includes(k);
export const geral=()=>(dec('racao')?.92:1)*(1+.2*pg('verba'))*PRISOES[S.pr].m*(S.pr?1:(1+.15*S.ed)*V.pagaUn()*(espec(5)?1.2:1))*(1+(S.perm.renda||0)+(S.perm.ilha||0))*(R.mod==='calor'?1.35:1)*(S.exe>=5?1.05:1);
/* celas: cada uma tem os seus dez módulos */
/* nivB: nível cru, para preço, painel, diária e arte. niv: nível de efeito, sempre cheio em bloco reformado */
export const nivB=(c,m)=>S.cel[c][MI[m]],niv=(c,m)=>O.padraoB(c>>3)?4:nivB(c,m);
export const celasDe=b=>Array.from({length:Math.max(0,Math.min(8,S.celas-b*8))},(_,i)=>b*8+i);
export const minMob=(b,m)=>{const l=celasDe(b);return l.length?Math.min(...l.map(c=>niv(c,m))):0};
export const minB=(b,m)=>{const l=celasDe(b);return l.length?Math.min(...l.map(c=>nivB(c,m))):0};
const mediaMob=m=>{let v=0;for(let c=0;c<S.celas;c++)v+=niv(c,m);return v/S.celas};
export const espec=b=>S.celas>=(b+1)*8&&MOBILIA.every(m=>minMob(b,m.id)>=2);
/* o que aumenta o pagamento do trabalho vale também para o piso da etapa: hora extra e regime pagam sempre o combinado */
const bonusT=e=>(TRAB.includes(e)?(espec(1)?1.4:1)*(1+.1*tal('curso'))*(dec('extra')?1.4:1):1)*(TRAB.includes(e)||e==='plantacao'?REGIMES[Z.regime()].pag:1);
const extraE=e=>(CHECKIN.includes(e)?(1+S.rep*.005)*(espec(3)?1.5:1):1)*bonusT(e)*(e==='visita'&&R.mod==='massa'?3:1)*(e==='cantina'?Es.pagaCant():1)*(SUP[e]&&S.ob.doca?S.sup[e]>0?1.25:.8:1)*(e==='plantacao'?Z.fHorta():1)*((e==='comida'||e==='oeste'||e==='cozinha')&&Z.fresca()?1.15:1)*(e==='comida'||e==='oeste'?espec(4)?1.4:1:1);
const bruto=(e,n=S.et[e].n)=>ETAPAS[e].v*(1+.24*(n-1))*2**marcos(n)*geral()*extraE(e);
/* piso de uma etapa muito atrasada, medido pela outra que disputa os mesmos presos (faxina, outro refeitório, cantina).
   sem ele, a reforma põe mais gente numa sala que paga pouco e a renda cai. a curva é suave: todo nível continua pagando mais */
const RIVAL={comida:'oeste',oeste:'comida',visita:'cantina',biblio:'cantina'};
const pisoE=e=>{const o=RIVAL[e];return o?tem(o)?bruto(o)*O.ganhoS(ETAPAS[o].sala)*.5:0:TRAB.includes(e)||e==='plantacao'?semQ('comida')*.4*bonusT(e):e==='banho'?semQ('comida')*.27:0};
/* o piso também cresce com o nível: 1% por nível, até o 150. o refeitório fica de fora porque ele é a medida */
const pisoN=(e,n=S.et[e].n)=>pisoE(e)*(e==='comida'||e==='oeste'?1:1+.01*Math.min(150,n));
export const noPiso=(e,n)=>bruto(e,n)<pisoN(e,n)*2;
const suave=(a,p)=>p>a*.02?a>p?a*(1+(p/a)**4)**.25:p*(1+(a/p)**4)**.25:a;
const semQ=(e,n)=>suave(bruto(e,n),pisoN(e,n))*O.ganhoS(ETAPAS[e].sala)*(e==='plantacao'?Vo.horta():1);
/* a loja do ex-preso entra aqui, e não em semQ, para não mexer no piso das outras salas */
export const valor=(e,n)=>semQ(e,n)*Eg.sala(e)*(R.rod&&R.rod[e]||1);
export const tempo=(e,n=S.et[e].n)=>ETAPAS[e].t*(.25+.75*.955**(n-1))*O.tempoS(ETAPAS[e].sala)/(CHECKIN.includes(e)?(1+.05*(S.g-1))/(1-.1*tal('expresso'))*(dec('triagem')?1/.75:1)*(S.ob.expresso?1/.7:1):1)*(e==='plantacao'?Z.tHorta():1)*(e==='enf'&&S.cul==='ervas'&&tem('plantacao')?.75:1);
/* falta de água ou luz alonga o atendimento */
export const usa=k=>{let u=0;for(const e in S.et)u+=S.et[e].v*ETAPAS[e][k==='agua'?'a':'l']*(e==='plantacao'&&k==='agua'?Z.aguaHorta():1);
  for(let c=0;c<S.celas;c++)u+=k==='agua'?(niv(c,'vaso')>3?.35:.5):.35*(1-.12*niv(c,'janela'))+.04*(niv(c,'luz')+niv(c,'porta'));
  if(dec('racional'))u*=.75;return Math.ceil(u*(1-.08*tal('gasto'))*(k==='agua'&&R.mod==='calor'?1.8:1))};
export const oferta=(k,n=S[k])=>Math.round((FORCAS[k].base+FORCAS[k].mais*n)*1.07**n*(k==='luz'&&S.ob.solar?1.2:1));
export const ef=k=>R.falha&&R.falha.k===k?.35:Math.min(1,oferta(k)*(k==='luz'&&R.storm?.45+.55*Math.abs(Math.sin(S.foi/7)):1)/usa(k));
/* o reservatório enche e esvazia; abaixo de 15% tudo cai para 25% até voltar a 45% */
export const anda=k=>R.seca[k]?.25:1;
function reserva(dt){for(const k in FORCAS){const u=usa(k),f=R.falha&&R.falha.k===k,o=f?0:oferta(k)*(ef(k)<1?ef(k)*u/oferta(k):1),d=(o-u*(R.seca[k]?.25:1))/u*100/75+(k==='agua'&&S.ob.cisterna&&molhado()?.5:0);
  S.res[k]=lim(S.res[k]+Math.min(2.5,d)*dt,0,100);const a=R.seca[k];R.seca[k]=a?S.res[k]<45:S.res[k]<15;if(R.seca[k]&&!a)aviso('seca',{k});if(S.res[k]<85)R.limpo=false}}
const lento=e=>{const d=ETAPAS[e];return Math.min(d.a?anda('agua'):1,d.l?anda('luz'):1)};
export const demora=(e,n)=>tempo(e,n)/lento(e);
export const somaMob=c=>{let v=0;for(let i=0;i<4;i++)v+=S.cel[c][i];return v},outraMob=c=>{let v=0;for(let i=4;i<MOBILIA.length;i++)v+=S.cel[c][i];return v};
/* a diária da cela cresce com a mobília; o sono encurta */
const CHEIA=1.62**16*1.05**24,PASSO_P=1.15*1.05**40;
const mobP=(p,x,y)=>p?CHEIA*PASSO_P**(p-1)*1.15*1.05**(x+y):1.62**x*1.05**y;
export const valorCela=(c,x=somaMob(c),y=outraMob(c),p=O.padraoB(c>>3))=>SONO.v*mobP(p,x,y)*(1+.5*(c>>3))*geral()*(S.av[c]?.6:1)*(emPane(c>>3)?.8:1);
export const tempoSono=(c,x=O.padraoB(c>>3)?16:somaMob(c))=>SONO.t*(.4+.6*.92**x);
export const humor=p=>.6+.8*p.bem/100;
/* quanto este preso paga a mais que o de segurança mínima */
export const traco=(p,t)=>p.tr.includes(t);
export const peso=(p,e)=>NIVEIS[p.nv].pag*(p.chf?CHEFE_PAGA:1)*(traco(p,'reincidente')?2:1)*(traco(p,'magnata')&&(e==='visita'||CHECKIN.includes(e))?2:1)*(p.fac==='colar'?1.5:p.fac==='ferro'&&TRAB.includes(e)?1.3:1);
export const estresse=p=>lim(112-p.bem*1.1-5*niv(p.cela,'janela')-(traco(p,'calmo')?15:0)+(p.ferido>0?15:0)+(V.dupla(p.cela)?O.APERTO[O.padraoB(p.cela>>3)]:0),0,100);
export const chanceNv=()=>{const v=Vo.rep(),r=lim(S.rep+(R.mod==='transf'?20:0)+v,0,v?120:100),w=[1,r<12?0:(r-6)/60,r<38?0:(r-32)/120,r<68?0:(r-62)/250],t=w.reduce((a,b)=>a+b);return w.map(x=>x/t)};
const pagMedio=()=>chanceNv().reduce((a,x,i)=>a+x*NIVEIS[i].pag,0);
/* guardas: cada um tem experiência, classe e equipamento raro */
export const guarda=i=>S.gs[i]||(S.gs[i]={n:NOMESG[i%NOMESG.length],x:0,c:'',q:[0,0,0]});
export const nvG=g=>Math.min(10,1+Math.floor(Math.sqrt(g.x/20)));
const turma=()=>Array.from({length:S.g},(_,i)=>guarda(i));
export const quantos=c=>turma().filter(g=>g.c===c).length;
export const forcaG=g=>(1+.06*(nvG(g)-1))*(1+[0,.05,.1,.2,.4][g.q[0]])*(g.c==='choque'?1.25:1);
const mediaG=()=>(quantos('comandante')?1.15:1)*turma().reduce((a,g)=>a+forcaG(g),0)/S.g*(1+.1*tal('conten'));
const mediaQ=j=>turma().reduce((a,g)=>a+g.q[j],0)/S.g;
export const temK9=()=>!!(S.ob.canil||S.perm.k9);
export function classe(i,c){const g=guarda(i);if(i>=S.g||!CLASSES[c]||g.c===c||nvG(g)<5||c==='k9'&&!temK9()||!V.pode(c))return false;g.c=c;aviso('equipou',{k:'classe'});return true}
export function kit(i){if(S.kit<1||i>=S.g||nvG(guarda(i))>=10)return false;S.kit--;guarda(i).x+=80;aviso('treino');return true}
/* direção */
export const nivelDir=()=>1+Math.floor(Math.sqrt(S.xp/20)),pontos=()=>nivelDir()-1-Object.values(S.tal).reduce((a,b)=>a+b,0);
export const sabe=n=>{const a=nivelDir();S.xp+=n;if(nivelDir()>a){S.gem+=5;aviso('diretor',{n:nivelDir()})}};
export const TETO={conten:10,torre:3,revista:4,reab:10,curso:5,escuta:5,gasto:8,reparo:3,expresso:5,protocolo:4,ferro:5,mecan:5};
export function talento(id){if(!TETO[id]||tal(id)>=TETO[id]||pontos()<1)return false;S.tal[id]=tal(id)+1;aviso('programa',{id});return true}
export const fama=v=>{S.rep=lim(S.rep+(v>0?v*(1.25-S.rep/110):v),0,100)};
export const bemGeral=()=>S.presos.length?S.presos.reduce((a,p)=>a+p.bem,0)/S.presos.length:70;
export const perigo=()=>1+.4*(Object.keys(S.et).length-6-(S.et.condicional?1:0))+.7*(S.bl.filter(b=>b.on).length-1)+.3*(S.presos.length?S.presos.reduce((a,p)=>a+p.nv+(traco(p,'reincidente')?1:0),0)/S.presos.length:0);
export const forca=(g=S.g,t=S.tr,q=S.eq,c=S.gr.colete)=>g*(1+.2*t)*EQUIP[q].f*(1+.15*c)*mediaG()*(S.ob.passarela?1.2:1)*(O.atrasado()?.9:1);
export const segura=()=>{const f=forca();return 100*f/(f+Math.max(2,S.presos.length)*.24*perigo())};
export const busT=(n=S.bus)=>Math.max(16,ONIBUS.t0*.88**n*(R.mod==='transf'?.5:1))*Eg.volta(),busN=(n=S.bus)=>ONIBUS.q0+Math.floor(n/2)+Math.floor(S.rep/34);
/* fase sem lugar pronto passa mais depressa */
export const pula=f=>Tu.pula(f);
export const duracao=f=>pula(f)?0:R.qd?f.id==='dormir'?f.t:Tu.turnoT():f.id==='visita'&&!f.et.some(tem)?14:f.id==='sol'&&Z.regime()?f.t*.85:f.t;
/* hora da prisão, de 0 a 24. todos usam só esta conta */
export const hora=()=>(Tu.hIni()+Tu.hDur()*(1-lim(R.ft/duracao(FASES[R.f]),0,1)))%24;
export const dia=()=>FASES.reduce((a,f)=>a+duracao(f),0);
/* tempo que a fase realmente atende: o regime duro encurta o banho de sol também no quadro por turnos */
const util=f=>duracao(f)*(R.qd&&f.id==='sol'&&Z.regime()?.85:1);

/* ---------- renda média, usada no topo, no jogo fechado e nos prêmios ---------- */
export const atende=(e,T)=>Math.floor(S.et[e].v*Math.max(0,T-(e==='plantacao'?17:9))/(demora(e)+1));
export const faxina=()=>valor('comida')*.4;
export const ENC=12,valorEnc=()=>tem('oficina')?valor('oficina')*ENC*.5:0;
/* cada turno do quadro, com os grupos que andam juntos: a prisão toda, ou um grupo por bloco.
   com blocos em rodízio a mesma sala atende várias vezes por dia. cada atendimento paga menos, na conta para a fase render
   no máximo RODIZIO vezes o que rendia com todos ao mesmo tempo, e nunca menos do que isso. sala com folga paga FOLGADA a mais */
export const RODIZIO=1.15,FOLGADA=1.05;const fam=f=>f.id==='jantar'?'comida':f.id;
export function porFase(){
  /* quem está na revista de entrada ou na disciplina não usa sala nenhuma */const at=R.qd?S.presos.filter(p=>!p.ck&&!Z.emDisc(p)):S.presos;
  const h0=at.reduce((a,p)=>a+humor(p)*peso(p),0)/(at.length||1),gr=R.qd?S.bl.map((x,b)=>x.on?at.filter(p=>p.cela>>3===b):[]):[at],h=gr.map(l=>l.length&&R.qd?l.reduce((a,p)=>a+humor(p)*peso(p),0)/l.length:h0),hp=R.qd?h.map(x=>x*PRE()):h,novo={},junto={},P=at.length,rec=1-REGIMES[Z.regime()].rec*.5;
  const paga1=(o,f,e,k,q)=>k&&(o[fam(f)]=(o[fam(f)]||0)+k*q*(valor(e)*(e==='plantacao'?rec:1)+(e==='oficina'?valorEnc()/ENC:0)));
  for(const col of Tu.colunas()){const usa={};gr.forEach((l,b)=>{
    const f=R.qd?col[b]:col[0];let r=l.length;if(f.id==='trabalho')r-=l.filter(p=>p.esc).length;if(!r)return;if(f.id==='jantar'&&tem('enf'))novo.enf=(novo.enf||0)+h[b]*Math.min(r,atende('enf',R.qd?17:26))*valor('enf');if(f.id==='dormir'){let w=0;for(const p of l)w+=valorCela(p.cela)*V.parte(p);novo.cela=(novo.cela||0)+w*h[b];return}
    for(const e of ordemB(f,b,col)){const k=Math.min(r,Math.max(0,atende(e,util(f)-(R.qd?Tu.anda(b,e):0))-(usa[e]||0)));usa[e]=(usa[e]||0)+k;paga1(novo,f,e,k,hp[b]);r-=k}if(f.id==='visita')paga1(novo,f,'cantina',Es.lanches(l.length,util(f),usa),hp[b]);if(f.resto==='faxina')novo[f.id]=(novo[f.id]||0)+r*faxina()*hp[b]})}
  if(R.qd){for(const f of FASES)if(f.id!=='dormir'&&!pula(f)){let r=P;const u={},T=f.id==='sol'&&Z.regime()?f.t*.85:f.t;if(f.id==='trabalho')r-=Es.alunos().length;for(const e of ordem(f)){const k=Math.min(r,atende(e,T));paga1(junto,f,e,k,h0);r-=k;if(e==='cantina')u.cantina=k}if(f.id==='visita')paga1(junto,f,'cantina',Es.lanches(P,T,u),h0);if(f.resto==='faxina')junto[f.id]=(junto[f.id]||0)+r*faxina()*h0}if(tem('enf'))junto.enf=Math.min(P,atende('enf',26))*valor('enf')*h0}
  return{novo,junto};
}
export const semRod=f=>{const r=R.rod;R.rod=null;const v=f();R.rod=r;return v};export const quota=({novo,junto},k)=>junto[k]!=null&&novo[k]>0?Math.min(FOLGADA,RODIZIO*junto[k]/novo[k]):1;
/* chamado a cada segundo e a cada sirene */
function rodizio(){if(!R.qd||!S.presos.length){R.rod=null;return}const x=semRod(porFase),o={};for(const f of FASES)if(f.id!=='dormir')for(const e of f.et)o[e]=quota(x,fam(f));o.enf=quota(x,'enf');R.rod=o}
export function rendaDia(){
  const P=S.presos.length;if(!P)return 0;const x=semRod(porFase);let v=0;for(const k in x.novo)v+=x.novo[k]*(R.qd?quota(x,k):1);
  const giro=Math.min(P/4.5,busN()*dia()/busT());for(const e of CHECKIN)v+=giro*valor(e)*pagMedio();return v;
}
export const premio=s=>Math.max(R.renda*s,12);

/* ---------- compras ---------- */
export const paga=c=>S.din>=c&&(S.din-=c,true);
export const custoN=(c,r,n)=>c*(r**n-1)/(r-1);
export const cN=e=>ETAPAS[e].c*ETAPAS[e].r**(S.et[e].n-1);
/* o teto do padrão corta a compra: 10 níveis com folga de 3 compram 3 e cobram 3 */
export const cabe=(e,k)=>Math.min(k,O.folga(e));
export const custoEtapa=(e,k=1)=>(k=cabe(e,k))<1?Infinity:custoN(cN(e),ETAPAS[e].r,k);
export const maxEtapa=e=>cabe(e,Math.max(0,Math.floor(Math.log(1+S.din*(ETAPAS[e].r-1)/cN(e))/Math.log(ETAPAS[e].r)+1e-9)));
export const custoVaga=e=>S.et[e].v>=ETAPAS[e].vm?Infinity:ETAPAS[e].cv*ETAPAS[e].fv**(S.et[e].v-(ETAPAS[e].ini||1));
export const custoAla=e=>OBRAS[e]?OBRAS[e].c:ETAPAS[e].ala;
export const faltaUn=e=>V.falta(e);
export const faltaRep=e=>S.pr?0:Math.max(0,(REPUT[e]||0)-S.rep);
export const custoCela=()=>CELA.c*CELA.r**(S.celas-2);
export const podeCela=()=>S.celas<V.tetoCelas()&&S.bl[S.celas>>3].on;
export const podeBloco=b=>!S.bl[b].on&&S.celas>=b*8&&V.libera('b'+b);
export const custoMob=(b,m,c=-1)=>{const n=c<0?minB(b,m):nivB(c,m),l=c<0?celasDe(b).filter(q=>nivB(q,m)===n).length:1;return n>=4?Infinity:O.custoItem(b,O.padraoB(b),MI[m],n,l)};
/* sobe de uma vez tudo que está mais atrasado no bloco */
/* g: 0 os quatro que aumentam a diária, 1 os seis de segurança, nada para todos */
const atraso=(b,g)=>{const M=g===0?MOBILIA.slice(0,4):g===1?MOBILIA.slice(4):MOBILIA,n=Math.min(...M.map(m=>minB(b,m.id)));return n>=4?[]:M.filter(m=>minB(b,m.id)===n)};
export const custoRodada=(b,g)=>{const l=atraso(b,g);return l.length?l.reduce((a,m)=>a+custoMob(b,m.id),0):Infinity};
export function rodada(b,g){const l=atraso(b,g);if(!S.bl[b].on||!l.length||S.din<custoRodada(b,g))return false;for(const m of l)mobilia(b,m.id);return true}
export const custoG=()=>S.g>=V.tetoG()?Infinity:GUARDA.c*GUARDA.r**(S.g-1),custoTr=()=>S.tr>=GUARDA.tm?Infinity:GUARDA.tc*GUARDA.tr**S.tr,custoEq=()=>EQUIP[S.eq+1]?EQUIP[S.eq+1].c:Infinity,custoGr=k=>S.gr[k]>=TRILHAS[k].max?Infinity:TRILHAS[k].c*TRILHAS[k].r**S.gr[k];
export const custoForca=k=>FORCAS[k].c*FORCAS[k].r**S[k],custoBus=()=>S.bus>=ONIBUS.max?Infinity:ONIBUS.c*ONIBUS.r**S.bus;
export function sobe(e,k=1){if(!tem(e)||!((k=cabe(e,k))>=1)||!paga(custoEtapa(e,k)))return false;const a=marcos(S.et[e].n);S.et[e].n+=k;sabe(k);aviso(marcos(S.et[e].n)>a?'marco':'subiu',{e,s:ETAPAS[e].sala});return true}
export function maisVaga(e){if(!tem(e)||!paga(custoVaga(e)))return false;S.et[e].v++;sabe(3);aviso('vaga',{e,s:ETAPAS[e].sala});return true}
export function abreAla(e){if(!(ETAPAS[e]||OBRAS[e])||temSala(e)||faltaUn(e)>0||faltaRep(e)>0||!paga(custoAla(e)))return false;sabe(30);if(OBRAS[e]){S.ob[e]=1;aviso('ala',{e,s:e});return true}S.et[e]={n:1,v:ETAPAS[e].ini||1};aviso('ala',{e,s:e});return true}
export function abreBloco(b){if(!BLOCOS[b]||!podeBloco(b)||!paga(BLOCOS[b].c))return false;S.bl[b].on=true;S.celas++;sabe(40);aviso('bloco',{b});return true}
export function maisCela(){if(!podeCela()||!paga(custoCela()))return false;const b=S.celas>>3,l=MOBILIA.map(m=>minB(b,m.id));S.cel[S.celas]=l;S.celas++;sabe(5);aviso('cela',{c:S.celas-1});return true}
export function mobilia(b,m,c=-1){if(!S.bl[b].on||!paga(custoMob(b,m,c)))return false;const n=minB(b,m);for(const q of c<0?celasDe(b).filter(q=>nivB(q,m)===n):[c])S.cel[q][MI[m]]++;sabe(c<0?3:1);aviso('mobilia',{b,m,c});return true}
export function contrata(){if(!paga(custoG()))return false;S.g++;aviso('guarda');return true}
export function treina(){if(!paga(custoTr()))return false;S.tr++;aviso('treino');return true}
export function equipa(){if(!paga(custoEq()))return false;S.eq++;aviso('equipou');return true}
export function trilha(k){if(!paga(custoGr(k)))return false;S.gr[k]++;aviso('equipou',{k});return true}
export function maisForca(k){if(!paga(custoForca(k)))return false;S[k]++;aviso('forca',{k,s:k});return true}
export function maisBus(){if(!paga(custoBus()))return false;S.bus++;aviso('onibus');return true}
export const custoPg=id=>{const p=PROGRAMAS.find(x=>x.id===id);return Math.ceil(p.c*p.f**pg(id))};
export function programa(id){const p=PROGRAMAS.find(x=>x.id===id);if(!p||pg(id)>=p.max||S.est<custoPg(id))return false;S.est-=custoPg(id);S.pg[id]=pg(id)+1;aviso('programa',{id});return true}
/* tudo que dá para comprar agora, para a lista, os balões e o Upar tudo */
export function compras(){
  const o=[],p=(id,c,f,novo)=>{if(Number.isFinite(c))o.push({id,c,f,novo})};
  for(const e in ETAPAS)if(tem(e)){p(ETAPAS[e].sala,custoEtapa(e),()=>sobe(e));p(ETAPAS[e].sala,custoVaga(e),()=>maisVaga(e))}else if(!faltaUn(e))p(e,custoAla(e),()=>abreAla(e),true);
  for(const e in OBRAS)if(!S.ob[e]&&!faltaUn(e))p(e,custoAla(e),()=>abreAla(e),true);
  BLOCOS.forEach((b,i)=>{if(S.bl[i].on)for(const m of MOBILIA)p('b'+i,custoMob(i,m.id),()=>mobilia(i,m.id));else if(podeBloco(i))p('b'+i,b.c,()=>abreBloco(i),true);if(celasDe(i).length===8)p('b'+i,V.custoBel(i),()=>V.beliche(i))});
  if(podeCela())p('b'+(S.celas>>3),custoCela(),maisCela);p('guarda',custoG(),contrata);p('guarda',custoTr(),treina);p('guarda',custoEq(),equipa);for(const k in TRILHAS)p('guarda',custoGr(k),()=>trilha(k));for(const k in FORCAS)if(ef(k)<1||S[k]<30)p(k,custoForca(k),()=>maisForca(k));p('bus',custoBus(),maisBus);if(tem('plantacao'))p('plantacao',Z.custoLav(),Z.sobeLav);if(S.cont.castigo||S.cont.recusa){p('solitaria',Z.custoVagaSol(),Z.maisVagaSol);p('solitaria',Z.custoSol(),Z.sobeSol)}for(const id of O.reformaveis())if(O.podeRef(id))o.push({id,c:O.custoRef(id),f:()=>O.reforma(id),ref:1});return o;
}
/* não gasta o que já está separado para a próxima conta, e nunca reforma sozinho */
export function uparTudo(parte=.2){let n=0;while(n<200){const c=compras().filter(x=>!x.novo&&!x.ref&&x.c<=(S.din-O.proxConta().v)*parte).sort((a,b)=>a.c-b.c)[0];if(!c||!c.f())break;n++}return n}

/* ---------- dinheiro ---------- */
export const ganha=(v,k='bonus')=>{S.din+=v;S.total+=v;R.gan[k]=(R.gan[k]||0)+v;O.abate(v)};
/* custo de manter a casa, em parte da renda: salário de cada guarda, água e energia */
export const OP={sal:()=>.006*S.g,agua:()=>.02,luz:()=>S.ob.solar?.012:.02},op=()=>OP.sal()+OP.agua()+OP.luz(),liquida=()=>R.renda*(1-op());
/* ganho médio por minuto de cada fonte, nos últimos dois minutos ou pouco mais */
const JAN=120;export const porMin=k=>(R.gan[k]||0)/(JAN*(1-Math.exp(-Math.max(5,R.ganT)/JAN)))*60;
function contas(){R.ganT++;for(const k in R.gan)R.gan[k]*=Math.exp(-1/JAN);O.junta(R.renda*(OP.agua()+OP.luz()),R.renda*OP.sal());O.vence()}
export const conta=(k,n=1)=>{S.cont[k]=(S.cont[k]||0)+n};
function recebe(p,e,v){v*=humor(p)*peso(p,e);ganha(v,e);aviso('pagou',{e,v,p})}

/* ---------- presos ---------- */
export const livres=()=>V.lugares()-S.presos.length;
export const media=p=>Object.keys(NEC).reduce((a,k)=>a+p.nec[k],0)/5;
const sorteiaNv=()=>{let r=Math.random();const c=chanceNv();for(let i=0;i<3;i++)if((r-=c[i])<0)return i;return 3};
const sorteiaTr=()=>{const l=[];if(S.volta>0&&Math.random()<.4){S.volta--;l.push('reincidente')}const k=Object.keys(TRACOS).filter(t=>t!=='reincidente');for(const q of[.35,.12])if(l.length<2&&Math.random()<q){const t=um(k);if(!l.includes(t)&&!(t==='calmo'&&l.includes('brigao'))&&!(t==='brigao'&&l.includes('calmo')))l.push(t)}return l};
/* objeto proibido: aparece nas etapas, some na revista */
const acha=(p,it,q)=>{if(!p.it&&S.dias>1&&Math.random()<q*(R.mod==='massa'?1.5:1)*(dec('visita')?1.5:1)*(dec('triagem')?1.5:1)*(1+.3*p.nv)/(1+.015*S.et.revista.n)){p.it=it;p.fr=p.fk=0}};
const rival=(a,b)=>a.fac&&b.fac&&a.fac!==b.fac;
/* parte da turma de facção que divide bloco com rival */
export const mistura=()=>{const f=S.presos.filter(p=>p.fac);if(f.length<2)return 0;const n=f.filter(p=>f.some(q=>rival(p,q)&&q.cela>>3===p.cela>>3)).length;return n/f.length*(S.bl[1].on?1:.5)};
/* muda os presos de cela para cada facção ficar no seu bloco. quem cavava começa do zero */
export function separa(){
  if(R.crise||R.rev||R.lock||!S.bl[1].on)return false;const vaz=BLOCOS.map((_,b)=>celasDe(b).flatMap(c=>V.dupla(c)?[c,c]:[c])),pos=BLOCOS.map(()=>[]),g=k=>S.presos.filter(p=>p.fac===k),ks=Object.keys(FACCOES).sort((a,b)=>g(b).length-g(a).length);
  for(const p of[...ks.flatMap(g),...S.presos.filter(p=>!p.fac)]){let m=-1,mv=-1e9;vaz.forEach((l,b)=>{if(!l.length)return;const v=-100*pos[b].filter(q=>rival(p,q)).length+3*pos[b].filter(q=>q.fac&&q.fac===p.fac).length+(p.cela>>3===b?2:0)+l.length*.3;if(v>mv){mv=v;m=b}});pos[m].push(p);const i=Math.max(0,vaz[m].indexOf(p.cela));p.nova=vaz[m].splice(i,1)[0]}
  let n=0;for(const p of S.presos){if(p.nova!==p.cela){n++;p.cela=p.nova;p.tun=0;if(!p.ck&&ehCela(p.lug.s)){larga(p);p.t=0;p.est='livre';rumo(p)}}delete p.nova}V.leitos();aviso('separou',{n});return true;
}
/* informante: mostra túnel, objeto escondido e líder de rebelião */
export const X9=3,informantes=()=>S.presos.filter(p=>p.x9&&!p.ck);
export function recruta(p){if(p.x9||p.ck||p.reab<70||informantes().length>=X9)return false;p.x9=1;aviso('x9',{p});return true}
export const lider=()=>R.ten<RESMUNGO?null:S.presos.filter(p=>!p.ck&&!p.x9&&!traco(p,'calmo')).sort((a,b)=>a.bem-b.bem)[0]||null;
export function revela(){if(!informantes().length)return[];const o=[],l=lider();for(const p of S.presos)if(!p.ck){if(p.tun>8)o.push({p,k:'tunel'});else if(p.it)o.push({p,k:'item'});else if(p===l&&!p.ouviu)o.push({p,k:'lider'})}return o}
export function delata(p,k){if(k==='tunel'){p.tun=0;p.it='';const v=premio(16);ganha(v);conta('tunel');aviso('apreendeu',{p,it:'chave',v});return v}if(k==='item')return confisca(p);if(k==='lider'){p.ouviu=1;R.ten=Math.max(0,R.ten-15);for(const n in p.nec)p.nec[n]=lim(p.nec[n]+25,0,100);aviso('conversa',{p})}return 0}
/* troca escondida no pátio e na visita. a guarda por perto intercepta */
function trocas(dt){
  const t=R.troca;if(t){t.t-=dt;if([t.a,t.b].some(p=>!S.presos.includes(p)||p.est!=='livre')){R.troca=null;return}if(t.pego&&t.t<1.6)intercepta(false);else if(t.t<=0){if(!t.b.it)t.b.it=t.a.it;R.ten=Math.min(100,R.ten+2);R.troca=null;aviso('trocou',t)}return}
  const fora=p=>['sol','visita'].includes(Tu.fasePreso(p).id);if(R.crise||R.rev||S.dias<2||R.ft<9||(R.trT-=dt)>0)return;R.trT=rnd(22,45);
  const l=S.presos.filter(p=>!p.ck&&p.est==='livre'&&fora(p)),a=um(l.filter(p=>p.it)),b=um(l.filter(p=>p!==a&&!p.it));if(!a||!b)return;const s=Tu.fasePreso(a).id==='sol'?'patio':'H1',x=s==='patio'?rnd(-8,-4):rnd(-14,14),z=s==='patio'?rnd(6,8.4):.9;
  [a,b].forEach((p,i)=>{vaiPara(p,{s,x:x+(i?.45:-.45),z,rot:i?-Math.PI/2:Math.PI/2,pose:'troca'},'livre');p.t=14});R.troca={a,b,s,x,z,t:12,T:12,pego:Math.random()<lim(.2+.035*S.g+.25*Math.min(1,quantos('inspetor')),0,.9)*(R.clima==='neblina'?.6:1)};aviso('troca',R.troca);
}
export function intercepta(mao=true){const t=R.troca;if(!t)return false;R.troca=null;for(const p of[t.a,t.b])if(p.est==='livre')p.t=0;confisca(t.a,mao?10:7);return true}
export function confisca(p,k=4){if(!p.it)return 0;const v=premio(k)*(quantos('inspetor')?2:1),it=p.it;p.it='';p.tun=0;ganha(v);conta('apre');aviso('apreendeu',{p,it,v});return v}
export function chegaPreso(de){
  const lu=V.vagaCela();if(!lu)return null;const c=lu.c,ch=V.sorteiaChefe(),n=new Set(S.presos.map(p=>p.nome));
  const p={id:S.prox++,nome:ch?CHEFES[ch].nome:um(NOMES.filter(x=>!n.has(x)))||'Zé',crime:ch?'Ficha com mais de cem páginas':um(CRIMES),cela:c,lei:lu.l,chf:ch,pena:3+Math.random()*5|0,reab:0,nec:{fome:rnd(50,75),hig:rnd(35,60),sono:rnd(55,80),lazer:rnd(45,70),seg:60},bem:60,ferido:0,ap:[Math.random()*6|0,Math.random()*7|0,Math.random()*6|0,Math.random()*6|0,Math.random()*5|0],nv:ch?3:sorteiaNv(),tr:ch?[]:sorteiaTr(),fac:S.dias>=2&&Math.random()<.5?um(Object.keys(FACCOES)):'',x9:0,it:'',tun:0,ck:1,dom:0,slot:-1,est:'',t:0,et:null,vi:-1,feito:false,mesa:null};
  if(ch){p.pena+=3;if(ch==='toupeira')p.it='colher'}p.pena0=p.pena;p.lug={s:'rua',x:7,z:15.2,...de,rot:Math.PI,pose:'para'};p.de=p.lug;S.presos.push(p);entra(p,'revista');aviso('chegou',{p});if(ch)aviso('perigoso',{p});return p;
}
/* com hora marcada por bloco, quem vai longe aperta o passo */
export const pressa=L=>VEL*(R.qd?1+lim((L-25)/50,0,.8):1);
const leva=(a,b)=>{const L=comprimento(a,b);return L/pressa(L)};
export const vaiPara=(p,l,est)=>{p.t=leva(p.lug,l);p.lug=l;p.est=est};
/* entra na fila já ao sair de onde está; só é atendido quando chega */
function entra(p,e){const f=R.fila[e];f.push(p);p.et=e;p.fi=f.length-1;vaiPara(p,fila(e,p.fi),'fila')}
export function larga(p){
  if(p.slot>=0){if(R.sol[p.slot]===p)R.sol[p.slot]=null;p.slot=-1}
  if(p.et&&R.fila[p.et]){const f=R.fila[p.et],i=f.indexOf(p);if(i>=0)f.splice(i,1);if(p.vi>=0&&R.vg[p.et][p.vi]===p)R.vg[p.et][p.vi]=null}
  if(p.mesa!=null){R.mesas.delete(p.mesa);p.mesa=null}p.et=null;p.vi=-1;p.tarde=false;
}
/* a oficina ainda rende a encomenda: metade do ganho a mais */
const vale=e=>valor(e)*(e==='oficina'?1.5:1);
export const ordem=f=>f.et.filter(tem).sort((a,b)=>(a==='cantina')-(b==='cantina')||vale(b)-vale(a));
/* com dois blocos comendo, cada um tem o seu refeitório, o mais perto da cela; a sobra vai para o outro */
const come=f=>f&&(f.id==='comida'||f.id==='jantar');
function ordemB(f,b,col){const o=ordem(f);if(!R.qd||!come(f)||o.length<2)return o;const l=col.map((q,i)=>[q,i]).filter(([q,i])=>S.bl[i].on&&come(q)).map(x=>x[1]);if(l.length<2)return o;const oe=l.sort((a,c)=>cela(a*8).x-cela(c*8).x)[0]===b;return oe?['oeste','comida']:['comida','oeste']}
/* no começo da fase, divide a turma entre as etapas até onde cada uma dá conta */
function reparte(){
  const col=S.bl.map((_,b)=>Tu.faseBloco(b)),usa={};
  for(const b of R.qd?Tu.blocosOn_():[-1]){
    const f=b<0?FASES[R.f]:col[b],et=b<0?ordem(f):ordemB(f,b,col),q=S.presos.filter(p=>!p.ck&&!Z.emDisc(p)&&(b<0||p.cela>>3===b)&&!(p.esc&&f.id==='trabalho'&&!(p.vez=null))).sort((a,b)=>Z.domado(b)-Z.domado(a)||a.id-b.id);
    et.forEach((e,i)=>{/* a ala oeste chama primeiro quem mora daquele lado */if(b<0&&(ETAPAS[e].sala==='oeste'||e==='academia'))q.sort((a,b)=>cela(a.cela).x-cela(b.cela).x);const k=i===et.length-1&&!['faxina','livre'].includes(f.resto)?q.length:Math.max(0,atende(e,util(f))-(usa[e]||0)),l=q.splice(0,k);usa[e]=(usa[e]||0)+l.length;for(const p of l)p.vez=e});for(const p of q)p.vez=null;
  }
}
/* próximo passo de um preso desocupado */
export function rumo(p){
  if(p.ck||Z.emDisc(p)||p.est==='crise'||p.est==='revista')return;const f=Tu.fasePreso(p);
  if(R.lock&&R.lock.b===p.cela>>3&&f.id!=='dormir'){p.et=null;vaiPara(p,naCela(p.cela,'para',p.lei),'trancado');return}
  if(p.reab>=100&&tem('condicional')&&f.id!=='dormir'){entra(p,'condicional');return}
  if(p.ferido>0&&tem('enf')&&f.id!=='dormir'){entra(p,'enf');return}
  if(f.id==='dormir'){const novo=p.lug.pose!=='dorme';if(p.feito&&!novo){p.est='dorme';p.t=9;return}p.et=null;vaiPara(p,naCela(p.cela,'dorme',p.lei),'dorme');p.dur=tempoSono(p.cela);p.t+=p.dur;if(p.it&&Math.random()<.24*niv(p.cela,'armario'))confisca(p);return}
  /* exame de rotina depois do jantar */
  if(f.id==='jantar'&&p.feito&&tem('enf')&&p.exa!==S.dias&&R.ft>8&&R.fila.enf.length<S.et.enf.v){p.exa=S.dias;entra(p,'enf');return}
  /* saiu da visita ou da leitura com tempo sobrando: passa na cantina */
  if(Es.querLanche(p,f)){entra(p,'cantina');return}
  if(Es.vaiAula(p,f))return;
  if(!p.feito&&f.et.length){
    if(p.vez&&tem(p.vez)&&f.et.includes(p.vez)){entra(p,p.vez);return}
    if(f.resto==='faxina'){vaiPara(p,{s:'H1',x:rnd(-16,16),z:rnd(-1,1),rot:rnd(-3,3),pose:'varre'},'faz');p.dur=11;p.t+=11;return}
  }
  if(f.id==='folga')p.nec.lazer=lim(p.nec.lazer+3,0,100);if(f.id==='folga'||f.id==='sol'&&!(R.qd&&R.ft<duracao(f)-util(f))){vaiPara(p,{s:'patio',x:rnd(-9,-3),z:rnd(5.4,8.8),rot:rnd(-3,3),pose:'para'},'livre');p.t+=rnd(3,7)}
  else{vaiPara(p,naCela(p.cela,'para',p.lei),'livre');p.t+=30}
}
function atendido(p,e){
  const d=ETAPAS[e];recebe(p,e,valor(e)*(e==='plantacao'?Z.PAGA_SAF[S.saf.e]*(R.dob?2:1):1));if(!CHECKIN.includes(e))conta('at');if(SUP[e]&&S.ob.doca)S.sup[e]=Math.max(0,S.sup[e]-1.5);if(e==='condicional'){liberta(p,true);return}for(const k in d.n)p.nec[k]=lim(p.nec[k]+d.n[k]*(1+.012*Math.min(50,S.et[e].n)),0,100);
  if(e==='enf'){p.ferido=0;p.nec.seg=lim(p.nec.seg+20,0,100)}else if(!CHECKIN.includes(e)){if(p.tarde)p.tarde=false;else p.feito=true}
  if((e==='patio'||e==='quadra')&&molhado()&&!S.ob.cobertura){p.nec.lazer=lim(p.nec.lazer-22,0,100);R.ten=Math.min(100,R.ten+.8)}
  if(e==='cantina')p.lan=S.dias;if(e==='biblio')p.reab+=5;if(e==='visita')p.reab+=2;if(TRAB.includes(e)){p.reab+=2.5;acha(p,'chave',p.fac==='ferro'?.08:.035)}if(e==='comida'||e==='oeste')acha(p,'colher',p.chf==='toupeira'?.5:.025);if(e==='visita')acha(p,Math.random()<.4?'dinheiro':'celular',.04);if(e==='enf')acha(p,'remedio',.05);if(e==='patio'||e==='quadra')acha(p,'espeto',.02);p.reab=Math.min(100,p.reab);
  if((e==='comida'||e==='oeste')&&tem('plantacao')&&S.cx>=1){S.cx-=.4;p.nec.fome=lim(p.nec.fome+10,0,100);p.nec.lazer=lim(p.nec.lazer+6,0,100)}
  if(e==='plantacao'){p.reab=Math.min(100,p.reab+2+.5*pg('peculio'));acha(p,'enxada',p.fac==='ferro'?.09:.03);Z.colheu(p)}if(e==='plantacao'||e==='oficina')Z.detector(p);
  if(e==='oficina'&&++S.enc>=ENC){S.enc=0;conta('enc');if(S.ob.doca){S.lote=Math.min(9,S.lote+1);aviso('lote')}else{const v=valorEnc();ganha(v,'encomenda');R.caminhao=9;aviso('encomenda',{v})}}
  larga(p);
  if(CHECKIN.includes(e)){const i=CHECKIN.indexOf(e)+1;p.ck=i+1;if(i<3)entra(p,CHECKIN[i]);else{p.ck=0;p.vez=ordem(Tu.fasePreso(p))[0]||null;p.feito=R.ft<22;vaiPara(p,naCela(p.cela,'para',p.lei),'livre');aviso('instalado',{p})}return}
  if(e==='comida'||e==='oeste'){Es.refeicao();let m=e==='oeste'?100:0;while(R.mesas.has(m))m++;p.mesa=m;R.mesas.add(m);vaiPara(p,mesa(m),'mesa');p.t+=6.5;return}
  rumo(p);
}
function etapasTick(){
  for(const e in S.et){
    const f=R.fila[e],v=R.vg[e];
    for(let i=0;i<S.et[e].v;i++)if(!v[i]){const j=f.findIndex(p=>p.t<=0);if(j<0)break;const p=f[j];if(e==='plantacao'&&p.tst!==S.dias){p.tst=S.dias;if(Z.recusou(p)){i--;continue}}f.splice(j,1);v[i]=p;p.vi=i;const l=vaga(e,i),d=leva(p.lug,l);p.lug=l;p.est='usa';p.dur=demora(e);p.at=(p.at||0)+1;p.t=d+p.dur}
    f.forEach((p,i)=>{if(p.fi!==i){p.fi=i;p.lug=fila(e,i)}});
  }
}
function presosTick(dt){
  const sg=segura(),ks=1-Math.exp(-dt/25);
  for(const p of[...S.presos]){
    if(p.t>0)p.t-=dt;const n=p.nec;
    if(!p.ck){const d=p.est==='dorme'||p.est==='solitaria',q=dt*(d?.45:1)*REGIMES[Z.regime()].des*.93;n.fome=Math.max(0,n.fome-.42*q);n.hig=Math.max(0,n.hig-.2*q*Eg.suja());n.lazer=Math.max(0,n.lazer-.17*q);if(!d)n.sono=Math.max(0,n.sono-.2*dt)}
    n.seg+=(sg*(p.ferido>0?.6:1)-n.seg)*ks;p.bem=media(p);if(p.ferido>0&&!tem('enf'))p.ferido-=dt*(S.cul==='ervas'&&tem('plantacao')?2:1)*(quantos('medico')?2:1);if(Z.emDisc(p)){Z.discPreso(p,dt);continue}
    if(p.est==='dorme'&&p.tun>=0&&(p.it==='colher'||p.it==='chave'||p.it==='enxada'))cava(p,dt);
    if(p.t>0||p.est==='crise'||p.est==='fila'||p.est==='revista'||p.est==='trancado')continue;
    if(p.est==='usa')atendido(p,p.et);
    else if(p.est==='dorme'){if(p.feito)continue;const m=S.cel[p.cela];recebe(p,'cela',valorCela(p.cela)*V.parte(p));n.sono=lim(n.sono+38+8*m[0],0,100);n.hig=lim(n.hig+(temPane('cano',p.cela>>3)?0:6*m[1]),0,100);n.lazer=lim(n.lazer+4*m[2]+6*m[3],0,100);p.feito=true}
    else if(p.est==='aula')Es.aula(p);
    else if(p.est==='faz'){recebe(p,'faxina',faxina());p.feito=true;p.reab+=1;rumo(p)}
    else{larga(p);rumo(p)}
  }
}
/* cavar leva umas duas noites. sensor, cachorro e ronda têm chance de ouvir */
function cava(p,dt){
  if(R.crise||R.cam||S.presos.length<4)return;const pi=niv(p.cela,'piso');p.tun+=dt*1.5*(p.it==='chave'||p.it==='enxada'?1.4:1)*(traco(p,'escapista')?1.6:1)*(p.fac==='sombra'?1.4:1)*(p.chf==='toupeira'?2.5:1)*(1-.16*pi)*(espec(2)?.4:1);
  if(p.tun<5)p.pf=0;if(p.tun>60&&!p.pf){p.pf=1;if(Math.random()<.35){pane('cano',p.cela>>3,p.cela);comeca('tunel',p);return}}
  let v=pi>3&&p.tun>2;if(!v&&p.tun>25&&!p.fk){p.fk=1;v=quantos('k9')>0&&Math.random()<.85}if(!v&&p.tun>50&&!p.fr){p.fr=1;v=Math.random()<.25+segura()/160}
  if(v)comeca('tunel',p);else if(p.tun>=100){aviso('tunelPronto',{p});comeca('fuga',p)}
}
/* revista geral: todo mundo para a frente da cela por 12 segundos, e a rotina espera */
export const revistaEm=()=>(300-35*tal('revista'))*(S.ob.canil?.8:1);
export function revistaGeral(){
  if(R.rev||R.revT>0||!S.presos.some(p=>!p.ck)||R.crise&&R.crise.k!=='tunel')return false;if(R.crise)acaba(true);
  R.rev={t:18};R.revT=revistaEm();conta('geral');
  for(const p of S.presos){if(p.ck||Z.emDisc(p))continue;larga(p);const q=naCela(p.cela,'para',p.lei);vaiPara(p,{s:'H0',x:q.x,z:q.z<-16?-16.65:-15.35,rot:q.z<-16?0:Math.PI,pose:'bracos'},'revista')}
  aviso('geral');return true;
}
function revistaTick(dt){
  R.revT=Math.max(0,R.revT-dt);const r=R.rev;if(!r)return;r.t-=dt;
  if(r.t<8&&!r.ok){r.ok=1;let v=0,n=0;for(const p of S.presos){p.tun=0;if(p.it){v+=confisca(p,8);n++}}aviso('geralFim',{v,n})}
  if(r.t<=0){R.rev=null;for(const p of S.presos)if(p.est==='revista'){p.est='livre';p.t=0;rumo(p)}}
}
/* a cada segundo a ronda pode achar alguma coisa */
function ronda(){const q=.0012*S.g+.02*quantos('inspetor');for(const p of S.presos)if(p.it&&!p.ck&&Math.random()<q*(p.fac==='sombra'?.5:1)*(R.clima==='neblina'?.6:1)){if(p.fac==='colar'&&!quantos('inspetor')&&Math.random()<.35)aviso('suborno',{p});else confisca(p)}for(let i=0;i<S.g;i++)guarda(i).x+=.04}
/* sirene: quem está no meio de um atendimento termina; o resto muda de lugar */
/* de cada cem presos com lugar marcado no turno, quantos foram atendidos. confusão, chegada e saída tiram gente das salas,
   e com um bloco por sala ninguém ocupa a vaga de quem faltou: a conta do rodízio e a renda do topo usam a presença medida */
function presenca(era){let a=0,b=0;for(const p of S.presos){if(p.ck||Z.emDisc(p)||!p.vez||!era[p.cela>>3].et.length)continue;b++;if(p.feito||p.est==='usa'||p.est==='mesa')a++}if(b>3)R.pre=lim(PRE(),.5,1)*.88+.12*a/b}
const PRE=()=>R.pre||.92;
function sirene(){
  const de=FASES[R.f],era=S.bl.map((_,b)=>Tu.faseBloco(b));R.perdeu={};if(de.id!=='dormir')for(const p of S.presos)if(p.est==='fila'&&!p.ck&&!FORA.includes(p.et))R.perdeu[p.et]=(R.perdeu[p.et]||0)+1;
  if(R.qd&&de.id!=='dormir')presenca(era);
  if(era.some((f,b)=>S.bl[b].on&&f.id==='plantio'))R.dob=0;let novo=false;do{R.f=(R.f+1)%FASES.length;if(!R.f)novo=Tu.acerta()}while(pula(FASES[R.f]));Tu.folgas();rodizio();R.ft+=duracao(FASES[R.f]);if(!R.f)amanhece();if(novo)aviso('quadro');reparte();
  for(const p of S.presos){p.feito=false;p.tarde=false;if(p.ck||p.est==='crise'||Z.emDisc(p)||FORA.includes(p.et))continue;if(p.est==='usa'){p.tarde=true;continue}larga(p);/* um bloco de cada vez, e dentro dele uma cela de cada vez */const e=Tu.saiEm(p);if(e>0){p.est='livre';p.t=e;continue}rumo(p)}
  aviso('sirene',{f:FASES[R.f],perdeu:R.perdeu});
}
function amanhece(){
  O.viraConta();Z.viraDia();S.dias++;S.sem++;fama(.25);if(S.dias>1&&S.presos.length>2){const v=premio(5+Math.min(10,S.sem));ganha(v);aviso('semFuga',{n:S.sem,v})}aviso('diaNovo',{limpo:R.limpo});R.limpo=true;{const r=Math.random(),c=S.dias<3?'sol':r<.2?'chuva':r<.36?'neblina':'sol';if(c!==R.clima){R.clima=c;aviso('clima',{c})}}
  for(const p of[...S.presos]){if(p.ck||p.est==='crise')continue;p.pena--;if(p.est!=='solitaria')p.reab=Math.min(100,p.reab+Math.min(36,(7+p.bem*.16)*(1+.15*pg('escola'))*(1+.12*tal('reab'))*Vo.reab()*Eg.reab()*(1+.375*niv(p.cela,'mesa'))*(niv(p.cela,'tv')>3?1.15:1)*(traco(p,'estudioso')?1.4:1)*(S.perm.estatua?1.25:1)*(Z.domado(p)?.75:1)*NIVEIS[p.nv].re*Math.min(2.5,1+.05*S.ed)*(dec('visita')?1.25:1)*(dec('toque')?.75:1)));if(p.pena<=0)liberta(p)}
}
export const REAB=60,bonusSaida=()=>Math.max(40,rendaDia()/Math.max(1,S.presos.length))*(1+.4*pg('fama'))*Vo.saida();
/* o que entra por minuto, já com os bônus de saída */
const rendaS=()=>{const P=S.presos.length,q=S.cont.reab?Math.min(P/4.5,busN()*dia()/busT()):0;return(rendaDia()+q*bonusSaida()*(tem('condicional')?1.4:1)*Es.extraSaida())/dia()};
function some(p,t,x={}){larga(p);const i=S.presos.indexOf(p);if(i>=0)S.presos.splice(i,1);R.sai.push({p,t,...x})}
function liberta(p,aud){
  const bom=p.reab>=REAB,v=bom?bonusSaida()*(aud?1.5:1)*(p.chf?8:1)*Es.saida(p):0;some(p,32,{bom});conta('solto');
  if(bom){ganha(v);const e=p.bem>=80?2:1;S.est+=e;S.estT+=e;conta('reab');Eg.saiu(p);fama(1.3);sabe(10)}else S.volta=Math.min(6,S.volta+1);aviso('saiu',{p,bom,v});
}

/* ---------- doca, avarias e tranca ---------- */
export const molhado=()=>R.storm||R.clima==='chuva';
export function constroi(k){if(!ESTR[k]||S.ob[k]||!Z.podeObra(k)||!paga(ESTR[k].c))return false;S.ob[k]=1;sabe(20);aviso('estrutura',{k});return true}
export const valorLote=()=>S.lote*valorEnc()*1.6;
function carga(dt){if(!S.ob.doca||(R.carT-=dt)>0)return;R.carT=Z.cargaEm();R.caminhao=9;for(const k in S.sup)S.sup[k]=100;const sb=Z.valorSobra(),v=valorLote()+sb,n=S.lote;if(sb)S.cx=Z.SOBRA;S.lote=0;if(v){ganha(v,'encomenda')}aviso('carga',{v,n,sb})}
export const custoCarga=()=>premio(10);
export function chama(){if(!S.ob.doca||R.carT<8||!paga(custoCarga()))return false;R.carT=0;return true}
/* cano e quadro de luz de um bloco; os técnicos consertam sozinhos */
export const temPane=(k,b)=>R.pane.some(p=>p.k===k&&p.b===b);function emPane(b){return R.pane.some(p=>p.b===b)}
export function pane(k,b,c=b*8){if(temPane(k,b))return false;R.pane.push({k,b,c,t:45});aviso('pane',{k,b});return true}
export const estragadas=()=>S.av.reduce((a,x,c)=>a+(x&&c<S.celas?1:0),0),custoReparo=()=>premio(6)*(estragadas()+2*R.pane.length);
function quebra(b){const l=celasDe(b).filter(c=>!S.av[c]);if(!l.length)return;const c=um(l);S.av[c]=1;aviso('dano',{c,b})}
export function reparaJa(){if(!estragadas()&&!R.pane.length||!paga(custoReparo()))return false;S.av.fill(0);R.pane=[];R.fix=null;aviso('reparou',{todos:1});return true}
function tecnicos(dt){
  if(R.crise&&R.crise.k==='rebeliao')return;const v=(1+.4*tal('reparo'))*(S.ob.manut?1.6:1);if(R.pane.length&&(R.pane[0].t-=dt*v)<=0){const p=R.pane.shift();aviso('reparou',{b:p.b})}
  if(!R.fix){const c=S.av.findIndex((x,i)=>x&&i<S.celas);if(c<0)return;R.fix={c,t:24}}if((R.fix.t-=dt*v)<=0){const c=R.fix.c;S.av[c]=0;R.fix=null;aviso('reparou',{c,b:c>>3})}
}
/* tranca só um bloco; o resto da prisão segue a rotina */
export function tranca(b){
  if(R.lock||R.lockT>0||R.rev||!S.bl[b]||!S.bl[b].on)return false;R.lock={b,t:30};R.lockT=Z.lockEm();if(R.crit){R.crit=0;R.ten=Math.max(0,R.ten-14)}const c=R.crise;if(c&&c.k==='rebeliao'&&c.b===b){c.tr=1;K.fere(c,c.F*.25,true)}
  for(const p of S.presos)if(!p.ck&&p.cela>>3===b&&!Z.emDisc(p)&&!['crise','dorme','usa'].includes(p.est)){larga(p);p.t=0;p.est='livre';rumo(p)}aviso('trancou',{b});if(c&&R.crise===c&&c.f<=0)acaba(true);return true;
}
function trancaTick(dt){R.lockT=Math.max(0,R.lockT-dt);if(!R.lock||(R.lock.t-=dt)>0)return;const b=R.lock.b;R.lock=null;for(const p of S.presos)if(p.est==='trancado'){p.est='livre';p.t=0;rumo(p)}aviso('abriu',{b})}
/* decretos: no máximo dois, com um minuto entre uma troca e outra */
export function decreta(k){if(!DECRETOS[k])return false;if(dec(k)){S.dec=S.dec.filter(x=>x!==k);return true}if(S.dec.length>1)return false;S.dec.push(k);aviso('decreto',{k});return true}
/* socorro do Estado: uma vez só, quando o caixa zera */
export const podeSocorro=()=>!S.soc&&!S.pr&&S.dias>=1&&S.din<30&&liquida()<=0;
export function socorro(){if(!podeSocorro())return false;S.soc=1;const v=Math.max(300,premio(240));ganha(v);aviso('missao',{v});return true}
/* em quantos segundos a compra de n níveis se paga */
export function retorno(e,n){n=cabe(e,n);if(n<1)return Infinity;const x=S.et[e],a=rendaDia();x.n+=n;const b=rendaDia();x.n-=n;return b>a?custoEtapa(e,n)/((b-a)/dia()):Infinity}
/* ---------- rede de unidades ---------- */
export const metaUn=(n=S.un)=>META_UN.t*META_UN.f**n,feitoUn=()=>S.total-S.run.t;
export const podeUn=()=>!S.pr&&feitoUn()>=metaUn();
export const estrelasUn=()=>Math.max(3,Math.floor(3*Math.sqrt(feitoUn()/metaUn())));
export function inaugura(voc=''){
  if(!podeUn()||R.crise||voc&&!Object.hasOwn(Vo.VOC,voc))return null;const o=S,n=novoJogo();for(const k of['total','melhor','est','estT','foi','dias','pg','mis','cont','gs','xp','tal','gem','kit','perm','skins','skin','dia','st','passe','ilha','frj','cq','opts','dmax','pm','mr','ens','v34'])n[k]=o[k];n.eg=o.eg;n.jn=o.jn;
  const se=Vo.ganhaSelo(o);n.selos={...o.selos};if(se)n.selos[o.voc]=(n.selos[o.voc]||0)+1;n.voc=voc;n.ed=o.ed+estrelasUn()+se;n.un=o.un+1;Vo.abre(n);n.run={t:o.total,r:o.cont.reab||0};n.rep=o.rep*.3;n.din=600*V.pagaUn(n.un);return n;
}

/* ---------- ônibus ---------- */
function onibus(dt){
  const b=R.bus;if(S.busP&&b.e==='longe')return;b.t-=dt;if(b.t>0)return;
  if(b.e==='longe'){if(S.celas>=V.tetoCelas()&&livres()<1&&Es.vagasEsp()<1){b.t=2;return}b.e='vem';b.t=4;aviso('bus')}
  else if(b.e==='vem'){b.e='para';b.desce=Math.min(busN(),livres()+Math.max(S.celas<V.tetoCelas()?2:0,Es.vagasEsp()));b.t=.6;b.esp=0;b.olhou=0}
  else if(b.e==='para'){
    if(b.desce>0){if(chegaPreso()||Es.espera()){b.desce--;b.t=.8;b.esp=0}else if(b.esp<14){if(!b.esp)aviso('cheio',{n:b.desce});b.esp+=.5;b.t=.5}else{const v=b.desce*CHECKIN.reduce((a,e)=>a+valor(e),0);conta('voltou',b.desce);fama(-.2*b.desce);aviso('voltou',{n:b.desce,v});b.desce=0;b.t=.5}}
    else{b.e='vai';b.t=5}}
  else{b.e='longe';b.t=busT()*(livres()>0?1:1.8)}
}

/* ---------- gargalo: onde a fila não vai caber no tempo ---------- */
export function gargalo(){
  const b=R.bus;if(b.e==='para'&&b.desce>0&&b.esp>0)return{e:'cela',s:'b'+Math.min(V.blocos()-1,S.celas>>3),n:b.desce,grave:true};
  let m=null;for(const e in S.et){const f=R.fila[e].length;if(!f||e==='patio')continue;const falta=f*demora(e)/S.et[e].v,T=CHECKIN.includes(e)?16:Math.max(4,R.ft),r=falta/T;if(f>=2&&r>1&&(!m||r>m.r))m={e,s:ETAPAS[e].sala,n:f,r,grave:r>1.8}}return m;
}

/* ---------- crises: uma de cada vez, sempre com prazo ---------- */
const PRAZO={briga:42,tunel:50,fuga:24,rebeliao:45,chefe:70};
const vida=k=>({briga:4+S.presos.length*1.5,tunel:5+S.presos.length*1.8,fuga:5+S.presos.length*1.3,rebeliao:12+S.presos.length*1.9,chefe:8+S.presos.length*.45}[k])*perigo();
function arma(k,g,o){const chf=CHEFES[g[0].chf],F=vida(k)*K.fibra(k,g)*(chf&&k==='chefe'?chf.f:chf?1.6:1)*(k==='rebeliao'?.6+R.ten/100:1)*(k==='briga'?1+.25*g.filter(p=>traco(p,'brigao')).length+.3*g.filter(p=>p.it==='espeto'||p.it==='enxada').length:1);R.crise={k,g,F,f:F,vid:k==='chefe'?chf.vid:1,vid0:k==='chefe'?chf.vid:1,t:PRAZO[k]*(k==='rebeliao'?1+mediaMob('porta'):1),ch:(k==='tunel'?9:4)*(1-.22*S.gr.radio)*(1-.06*mediaQ(2))*(quantos('k9')?.7:1)*(S.ob.canil?.8:1)*(Z.regime()>1?1.25:1)*(k==='rebeliao'&&S.gs.some((g,i)=>i<S.g&&g.q[2]>3)?.5:1),x:o.x,z:o.z,s:o.s,ac:{},arma:g.some(p=>p.it==='espeto'||p.it==='enxada')};K.monta(R.crise);aviso('crise',{k,c:R.crise});return true}
export function comeca(k,quem,ja){
  if(R.crise||R.cam&&!ja&&k!=='rebeliao')return false;const d=S.presos.filter(p=>!p.ck&&p.est!=='trancado'&&!Z.emDisc(p));let g=[],o,bl=0;if(R.troca)R.troca=null;
  if(ja){g=ja.g;o=ja.o}
  else if(k==='briga'){const l=d.filter(p=>!Z.domado(p)&&p.est!=='usa'&&p.est!=='dorme'&&p.est!=='revista'&&p.lug.s!=='rua'&&!(ehCela(p.lug.s)&&Math.random()<.25*niv(p.cela,'luz'))),a=um(l.some(p=>traco(p,'brigao'))&&Math.random()<.5?l.filter(p=>traco(p,'brigao')):l.some(p=>p.fac)&&Math.random()<.6?l.filter(p=>p.fac):l);if(!a)return false;const b=l.filter(p=>p!==a).sort((x,y)=>rival(a,y)-rival(a,x)||Math.hypot(x.lug.x-a.lug.x,x.lug.z-a.lug.z)-Math.hypot(y.lug.x-a.lug.x,y.lug.z-a.lug.z))[0];if(!b)return false;g=[a,b];o=K.palco(a.lug)}
  else if(k==='rebeliao'){const m=d.filter(p=>!traco(p,'calmo'));if(m.length<4)return false;const q=BLOCOS.map((_,b)=>m.filter(p=>p.cela>>3===b).reduce((a,p)=>a+110-p.bem,0));bl=q.indexOf(Math.max(...q));g=m.sort((a,b)=>(b.cela>>3===bl)-(a.cela>>3===bl)||a.bem-b.bem).slice(0,Math.max(4,Math.min(20,d.length*.6|0)));o={s:'H1',x:0,z:0}}
  else if(k==='chefe'){const a=quem&&quem.chf?quem:um(V.prontos());if(!a)return false;g=[a];if(a.chf==='chefao')g.push(...d.filter(p=>p!==a&&!p.chf&&!traco(p,'calmo')&&p.est!=='revista'&&p.lug.s!=='rua').sort((x,y)=>Math.hypot(x.lug.x-a.lug.x,x.lug.z-a.lug.z)-Math.hypot(y.lug.x-a.lug.x,y.lug.z-a.lug.z)).slice(0,4));o=K.palco(a.lug)}
  else{const lg=k==='fuga'&&Math.random()<.6?d.find(p=>p.chf==='ligeiro'):null,a=quem||lg||um(k==='tunel'?d.filter(p=>p.est==='dorme'):d);if(!a)return false;g=[a];o=k==='tunel'?naCela(a.cela):{s:'rua',x:rnd(-6,-2),z:12.4}}
  if(!ja&&Es.viu(k,g))return true;
  g.forEach((p,i)=>{larga(p);const l={s:o.s,x:o.x,z:o.z,rot:0,pose:k==='tunel'?'cava':k==='fuga'?'corre':'briga'};if(k==='briga'){l.x+=i?.42:-.42;l.rot=i?-Math.PI/2:Math.PI/2}if(k==='chefe'&&i){const w=i*1.57;l.x+=Math.cos(w)*1.5;l.z+=Math.sin(w)*.8;l.pose='protesta'}if(k==='rebeliao'){l.pose='protesta';l.x=-8.6+(i%10)*1.9;l.z=i<10?-.75:.75}vaiPara(p,l,'crise')});
  arma(k,g,o);R.crise.b=bl;return true;
}
/* cada toque ajuda; na rebelião há três pedidos, um uso cada */
export function bate(){const c=R.crise;if(!c||R.neg)return false;K.fere(c,Math.max(1,c.F*({briga:.14,tunel:.34,fuga:.2,rebeliao:.03,chefe:.05}[c.k])));aviso('bate',c);if(c.f<=0)acaba(true);return true}
export const ACOES={reforco:{nome:'Reforço',f:.22},negociar:{nome:'Negociar',f:.16},jato:{nome:"Jato d'água",f:.4}};
export function acao(k){const c=R.crise;if(!c||!['rebeliao','fuga','chefe'].includes(c.k)||c.ac[k]||k==='negociar'&&c.g[0].chf==='semmedo'||!ACOES[k]||R.neg||k==='jato'&&S.eq<5)return false;c.ac[k]=1;if(k==='negociar'&&c.k==='rebeliao'){const d=um(Object.keys(DEMANDAS));R.neg={d,t:15,v:DEMANDAS[d].m?premio(DEMANDAS[d].m)*(1-.1*Math.min(4,quantos('negociador'))):0};aviso('negocia');return true}K.fere(c,(c.k==='chefe'?1.2:1)*c.F*(k==='negociar'?.08+.2*bemGeral()/100+.1*Math.min(4,quantos('negociador')):ACOES[k].f),k==='jato');aviso('acao',{k,c});if(c.f<=0)acaba(true);return true}
/* aceitar encerra na hora e sem estrago; recusar deixa a turma mais brava e dobra o prêmio */
export function responde(sim){const n=R.neg,c=R.crise;if(!n||!c||sim&&S.din<n.v)return false;R.neg=null;if(sim){O.desconta('acordo',n.v);if(n.d==='refeicao')for(const p of S.presos)p.nec.fome=lim(p.nec.fome+35,0,100);if(n.d==='folga')R.folga=true;c.acordo=1;acaba(true)}else{c.dobro=1;K.anima(c);aviso('recusou')}return true}
function acaba(venceu){
  const c=R.crise;if(!c)return;if(venceu&&!c.acordo&&V.levanta(c))return;R.crise=null;R.neg=null;let v=0;const reb=c.k==='rebeliao';
  if(c.acordo)conta(c.k);else if(venceu){const q=c.dobro?2:1;v=premio({briga:14,tunel:14,fuga:14,rebeliao:50,chefe:110}[c.k])*q;if(c.k==='chefe')S.gem+=5;ganha(v);conta(c.k);fama(.4*q);sabe(12*q);for(let i=0;i<S.g;i++)guarda(i).x+=12*q}
  if(!venceu&&reb)for(let i=0;i<3;i++)quebra(c.b);if(!venceu&&c.k==='chefe'){quebra(c.g[0].cela>>3);quebra(c.g[0].cela>>3);fama(-3);R.ten=Math.min(100,R.ten+18)}
  let multa=0;if(!venceu&&c.k==='fuga'){multa=Math.min(S.din*.15,premio(30));O.desconta('multa',multa);S.sem=0;conta('fugiu');fama(-4)}if(!venceu&&reb)fama(-6);
  R.crT=rnd(65,120)*(.55+bemGeral()/100)*(1.25-R.ten/200)/(1-.12*pg('psico'))/(1-.08*tal('escuta'))*(1+.12*mediaMob('fone'));for(const p of c.g){p.tun=0;if(c.k!=='fuga'||venceu)p.it=''}
  if(c.k==='briga')for(const p of c.g){p.ferido=60;p.nec.seg=Math.max(0,p.nec.seg-(venceu?8:25))}
  const cap=K.prende(c,venceu),foi=p=>cap&&cap.foi.has(p);let tr=0;R.pos={c,t:1};
  aviso('fim',{k:c.k,c,venceu,v,multa,cap});
  if(c.k==='tunel'&&!venceu){comeca('fuga',c.g[0]);return}
  c.g.forEach(p=>{if(!S.presos.includes(p))return;
    if(c.k==='fuga'&&!venceu){some(p,18,{corre:true});return}if(reb&&!venceu&&!foi(p)&&tr<3){tr++;some(p,32,{trans:true});return}
    if(c.k==='fuga'){p.pena++;p.reab=Math.max(0,p.reab-15)}if(!foi(p)){p.est='livre';p.t=0;rumo(p)}});
  /* passada a rebelião, a turma desabafou */
  if(reb){R.ten=0;R.paz=600;for(const p of S.presos)for(const k in NEC)p.nec[k]=Math.max(p.nec[k],k==='seg'?40:50)}
}
export const RESMUNGO=40,LIMITE=80;
function crises(dt){
  const c=R.crise,n=S.presos.filter(p=>!p.ck).length,a=R.ten,sec=R.seca.agua||R.seca.luz,cel=S.presos.filter(p=>p.it==='celular').length,
    alvo0=n<4?0:lim((68-bemGeral())*2.6*(1-.12*tal('torre'))+(sec?25:0)+cel*1.5-2.5*mediaMob('janela')-4*Math.min(4,quantos('negociador')),0,100);let alvo=alvo0;if(dec('racao'))alvo*=.7;if(S.ob.terapia)alvo*=.75;if(n>=4)alvo=lim(alvo+Es.tensao()+(dec('extra')?10:0)+(dec('racional')?7:0)+(dec('enxada')?10:0)+REGIMES[Z.regime()].ten+(tem('plantacao')&&S.cx<1&&S.dias>4?4:0),0,100);
  if(R.neg){if((R.neg.t-=dt)<=0)responde(false);return}
  R.paz=Math.max(0,R.paz-dt);if(!c)R.ten+=(alvo-R.ten)*(1-Math.exp(-dt*(sec?3:1)/70));if(a<RESMUNGO&&R.ten>=RESMUNGO)aviso('tenso');
  if(c&&c.k==='rebeliao'){c.q=(c.q||0)+dt;if(c.q>11){c.q-=11;quebra(c.b);if(!c.qd&&Math.random()<.5){c.qd=1;pane('quadro',c.b)}}}
  if(c){c.t-=dt;V.furia(c,dt);K.luta(c,dt);const fg=forca()*K.fracao()*dt;if(c.ch>0){c.ch-=dt;if(c.k!=='tunel')K.fere(c,fg*.05*Math.min(4,quantos('atirador')))}else K.fere(c,fg*V.contra(c.k)*(c.k==='rebeliao'?.16*(c.tr?1.4:1):.24*(c.k==='fuga'&&S.ob.drone?1.4:1))*(c.k==='fuga'?(1+.4*S.gr.bota)*(quantos('k9')?1.4:1)*(1+.08*mediaQ(1))*(1+.12*tal('torre')):1+.25*(c.k==='tunel'?0:quantos('choque'))));if(c.k==='rebeliao'&&S.perm.canhao&&!c.ac.canhao&&c.ch<=0){c.ac.canhao=1;K.fere(c,c.F*.35,true);aviso('acao',{k:'jato',c})}if(c.f<=0)acaba(true);else if(c.t<=0)acaba(false);return}
  if(R.rev)return;if(R.ten>=(S.presos.some(p=>p.nv===3&&!p.ck)?65:LIMITE)&&n>=8&&!R.paz&&S.cont.solto>0){if(!R.crit){R.crit=Z.CRIT;R.critN=0;aviso('critica')}else if((R.crit-=dt)<=0){R.crit=0;comeca('rebeliao')}return}R.crit=0;
  if(n<2||S.foi<300)return;if((R.crT-=dt*(1+.8*mistura())*(dec('toque')?.6:1))<=0){const f=FASES[R.f].id,k=f==='dormir'?'':V.prontos().length&&Math.random()<.45?'chefe':n>=8&&Math.random()<(R.clima==='neblina'&&['banho','comida'].includes(f)?.36:.14)*(espec(2)?.4:1)*(S.ob.eclusa?.6:1)*(S.ob.drone?.65:1)?'fuga':'briga';if(!k||!comeca(k))R.crT=5}
}
/* cano estourado e apagão: um toque resolve, ou a manutenção depois de um tempo */
export function pifa(k){if(R.falha)return false;R.falha={k,t:(75-12*tal('reparo'))*(S.ob.manut?.7:1)};aviso('falha',{k});return true}
export function religa(v=premio(15)){const f=R.falha;if(!f)return false;R.falha=null;R.falT=rnd(240,420);if(v){ganha(v);conta('conserto')}aviso('religou',{k:f.k,v});return true}
function falhas(dt){if(R.falha){if((R.falha.t-=dt)<=0)religa(0)}else if(S.total>2500&&(R.falT-=dt)<=0)pifa(Math.random()<.5?'agua':'luz')}

export function tick(dt){
  S.foi+=dt;O.obras(dt);onibus(dt);reserva(dt);revistaTick(dt);if(!R.rev)R.ft-=dt;if(R.ft<=0)sirene();
  presosTick(dt);etapasTick();crises(dt);falhas(dt);trocas(dt);carga(dt);tecnicos(dt);trancaTick(dt);Es.tique(dt);Z.tickDisc(dt);K.descansa(dt);R.caminhao=Math.max(0,R.caminhao-dt);
  for(let i=R.sai.length;i--;)if((R.sai[i].t-=dt)<=0)R.sai.splice(i,1);
  if((R.rT-=dt)<=0){R.rT=1;ronda();contas();aviso('segundo');rodizio();R.renda=rendaS();S.melhor=Math.max(S.melhor,R.renda)}
}
/* ---------- missões, jogo fechado e save ---------- */
/* mr: missões novas que entraram antes da atual, num save antigo */
export const missao=()=>MISSOES[S.mr.length?S.mr[0]:S.mis]||null;
export const valorMissao=()=>Math.max(R.renda*(S.mis<9?25:60),15+S.mis*6);
export function pegaMissao(){const m=missao();if(!m||!m.ok(S))return false;const v=valorMissao();if(S.mr.length)S.mr=S.mr.slice(1);else S.mis++;ganha(v);aviso('missao',{v});return true}
export const horasFora=()=>8+pg('noite'),efFora=()=>.6+.08*pg('plantao');
export function fora(seg){if(seg>0)O.obras(seg);if(!(seg>60))return 0;const v=rendaDia()/dia()*Math.min(seg,horasFora()*3600)*efFora()*(1-op());ganha(v);return v}
export function codifica(){const{presos,cel,...o}=S;return JSON.stringify({...o,cel:cel.map(a=>a.join('')).join(','),res:{agua:Math.round(S.res.agua),luz:Math.round(S.res.luz)},gs:S.gs.slice(0,GUARDA.lim).map(g=>({...g,x:Math.round(g.x)})),quando:Date.now(),presos:presos.map(p=>({id:p.id,nome:p.nome,crime:p.crime,cela:p.cela,nv:p.nv,tr:p.tr,fac:p.fac,x9:p.x9,it:p.it,dom:p.dom||0,chf:p.chf||'',lei:p.lei||0,cas:p.est==='solitaria'?Math.ceil(p.t):p.est==='escolta'?60:0,tun:Math.round(p.tun),pena:p.pena,pena0:p.pena0,esc:p.esc?1:0,aul:p.aul||0,reab:+p.reab.toFixed(1),nec:Object.fromEntries(Object.entries(p.nec).map(([k,v])=>[k,Math.round(v)])),ap:p.ap}))})}
const nivel=x=>1+Math.floor(Math.sqrt(x/20));
export function decodifica(t){
  let o;try{o=JSON.parse(t)}catch(e){return null}if(!o||typeof o!=='object'||o.v!==1||!o.et||typeof o.et!=='object'||!Array.isArray(o.bl))return null;
  const b=novoJogo(),num=(v,d,a=0,z=1e300)=>typeof v==='number'&&Number.isFinite(v)?lim(v,a,z):d,int=(v,d,a,z)=>Math.floor(num(v,d,a,z)),ob=x=>x&&typeof x==='object'?x:{},txt=(x,d)=>typeof x==='string'?x.slice(0,60).replace(/[<>&"]/g,''):d;
  for(const k of['din','total','melhor','foi','quando'])b[k]=num(o[k],b[k]);for(const k of['est','estT','dias'])b[k]=int(o[k],0,0,1e9);b.pr=int(o.pr,0,0,PRISOES.length-1);b.enc=int(o.enc,0,0,ENC-1);
  for(const e in ETAPAS){const q=o.et[e];if(q&&typeof q==='object')b.et[e]={n:int(q.n,1,1,5000),v:int(q.v,ETAPAS[e].ini||1,ETAPAS[e].ini||1,ETAPAS[e].vm)}}
  BLOCOS.forEach((_,i)=>{const q=ob(o.bl[i]);b.bl[i].on=!i||(!!q.on&&b.bl[i-1].on);for(let c=i*8;c<i*8+8;c++)MOBILIA.forEach((m,j)=>{b.cel[c][j]=int(q[m.id],0,0,4)})});
  if(typeof o.cel==='string')o.cel.split(',').slice(0,CELAS).forEach((l,c)=>{for(let j=0;j<MOBILIA.length;j++)b.cel[c][j]=lim(+l[j]||0,0,4)});
  if(!b.pr)for(let i=0;i<BLOCOS.length;i++){if(b.bl[i].on&&i>3&&int(o.un,0,0,200)<i-1)b.bl[i].on=false;if((Array.isArray(o.bel)?o.bel:[])[i]===1&&b.bl[i].on&&int(o.un,0,0,200)>0)b.bel[i]=1}const on=b.bl.filter(x=>x.on).length;b.celas=int(o.celas,2,on>1?(on-1)*8+1:2,on*8);
  b.g=int(o.g,1,1,Math.min(GUARDA.lim,GUARDA.max+2*int(o.un,0,0,200)));b.tr=int(o.tr,0,0,GUARDA.tm);b.eq=int(o.eq,0,0,EQUIP.length-1);for(const k in TRILHAS)b.gr[k]=int(ob(o.gr)[k],0,0,TRILHAS[k].max);b.agua=int(o.agua,0,0,60);b.luz=int(o.luz,0,0,60);b.bus=int(o.bus,0,0,ONIBUS.max);b.mis=int(o.mis,0,0,MISSOES.length);
  for(const p of PROGRAMAS){const n=int(ob(o.pg)[p.id],0,0,p.max);if(n)b.pg[p.id]=n}for(const[k,v]of Object.entries(ob(o.cont)))if(/^[a-z]+$/.test(k)&&Number.isFinite(v))b.cont[k]=v;
  /* o que veio depois: save antigo entra com valores justos */
  for(const e in{...OBRAS,...ESTR})if(ob(o.ob)[e])b.ob[e]=1;for(let c=0;c<CELAS;c++)b.av[c]=ob(o.av)[c]===1?1:0;for(const k in SUP)b.sup[k]=num(ob(o.sup)[k],100,0,100);b.lote=int(o.lote,0,0,9);b.ed=int(o.ed,0,0,1e5);b.un=int(o.un,0,0,200);b.run={t:num(ob(o.run).t,0),r:num(ob(o.run).r,0),h:int(ob(o.run).h,0,0,999)};b.v34=o.v34?1:0;Vo.leSave(b,o,{ob,int});
  const ctr=l=>(Array.isArray(l)?l:[]).map(ob).filter(c=>CONTRATOS.some(x=>x.id===c.id)).map(c=>({id:c.id,n:int(c.n,5,1,1e4),k:int(c.k,0,0,2),b:num(c.b,0),p:int(c.p,0,0,99),bau:c.bau?1:0,m:c.m?1:0}));b.ct=ctr(o.ct).slice(0,3);b.of=ctr(o.of).slice(0,4);b.rep=num(o.rep,Math.min(70,num(ob(o.cont).reab,0)),0,100);b.xp=num(o.xp,num(ob(o.cont).reab,0)*12,0,1e7);
  for(const k of['gem','kit','sem','volta'])b[k]=int(o[k],0,0,1e6);let sp=nivel(b.xp)-1;for(const k in TETO){const n=Math.min(sp,int(ob(o.tal)[k],0,0,TETO[k]));if(n){b.tal[k]=n;sp-=n}}
  for(const k in b.res)b.res[k]=num(ob(o.res)[k],100,0,100);for(const k of['k9','canhao','estatua'])if(ob(o.perm)[k])b.perm[k]=1;if(ob(o.perm).renda)b.perm.renda=.15;const pi=num(ob(o.perm).ilha,0,0,.5);if(pi)b.perm.ilha=pi;for(const k in SKINS)if(ob(o.skins)[k])b.skins[k]=1;if(b.skins[o.skin])b.skin=o.skin;
  (Array.isArray(o.gs)?o.gs:[]).slice(0,GUARDA.lim).forEach((g,i)=>{g=ob(g);b.gs[i]={n:txt(g.n,NOMESG[i%NOMESG.length]),x:num(g.x,0,0,1e6),c:CLASSES[g.c]?g.c:'',q:[0,1,2].map(j=>int(ob(g.q)[j],0,0,4))}});
  const di=ob(o.dia),dg=ob(di.g);b.dia={d:txt(di.d,''),ordem:int(di.ordem,0,0,99),reab:int(di.reab,0,0,999),gestao:int(di.gestao,0,0,99),g:Object.fromEntries(DIARIAS.map(d=>d.id).filter(k=>dg[k]).map(k=>[k,1])),aud:num(di.aud,0,-1,1e4),at:int(di.at,0,0,1e6),apre:int(di.apre,0,0,1e4),geral:int(di.geral,0,0,1e4),tr:di.tr?1:0,l:(Array.isArray(di.l)?di.l:[]).filter((k,i,l)=>DIARIAS.some(d=>d.id===k)&&l.indexOf(k)===i).slice(0,3)};
  b.dec=(Array.isArray(o.dec)?o.dec:[]).filter((k,i,l)=>DECRETOS[k]&&l.indexOf(k)===i).slice(0,2);b.soc=o.soc?1:0;b.cap={d:int(ob(o.cap).d,-1,-1,1e9),n:int(ob(o.cap).n,0,0,99)};b.busP=o.busP?1:0;for(const c of CONQ)if(ob(o.cq)[c.id])b.cq[c.id]=int(o.cq[c.id],0,0,5);for(let s=0;s<3;s++)for(let q=1;q<5;q++){const v=int(ob(o.frj)[s+'.'+q],0,0,999);if(v)b.frj[s+'.'+q]=v}
  b.reg=int(o.reg,0,0,2);{const q=ob(o.sol);b.sol={n:int(q.n,1,1,SOLIT.length),v:int(q.v,2,2,8)}}b.hn=int(o.hn,0,0,LAVOURA.length-1);if(CULTURAS[o.cul])b.cul=o.cul;b.saf={e:int(ob(o.saf).e,0,0,2),p:num(ob(o.saf).p,0,0,100)};b.cx=num(o.cx,0,0,120);b.dc=int(o.dc,0,0,4);b.exe=int(o.exe,0,0,1e6);b.dmax=int(o.dmax,0,0,1e6);{const q=ob(o.bol);if(['A','B','C'].includes(q.n))b.bol={n:q.n,p:[0,1,2].map(i=>ob(q.p)[i]?1:0),r:num(q.r,0),c:int(q.c,0,0,999),x:int(q.x,0,0,999)}}
  Es.leEs(b,o,{ob,num,int});Eg.leSave(b,o,{ob,int,txt});Jo.leSave(b,o,{ob,num,int});O.leSave(b,o,{ob,num,int});{const n=int(o.mis,0,0,999);if(o.mv===2){b.mis=Math.min(n,MISSOES.length);b.mr=(Array.isArray(o.mr)?o.mr:[]).filter(i=>MIS_REF.includes(i)&&i<b.mis).slice(0,2)}else{b.mis=Math.min(n<MIS_REF[0]?n:n+2,MISSOES.length);b.mr=n>MIS_REF[0]&&!b.pr?[...MIS_REF]:[];if(n===MIS_REF[0])b.mis=n}}
  const st=ob(o.st);b.st={k:txt(st.k,''),t:num(st.t,0,0,1e4),f:st.f?1:0,g:st.g?1:0};const pa=ob(o.passe);b.passe={t:int(pa.t,1,1,999),p:num(pa.p,0,0,1e5),g:int(pa.g,0,0,PASSE_N),v:int(pa.v,0,0,PASSE_N),vip:pa.vip?1:0};const il=ob(o.ilha);b.ilha={k:txt(il.k,''),p:int(il.p,0,0,1e5),g:int(il.g,0,0,5)};
  const op=ob(o.opts);for(const k in b.opts)if(typeof op[k]===typeof b.opts[k])b.opts[k]=op[k];
  const usa=new Map();for(const p of Array.isArray(o.presos)?o.presos:[]){const c=int(ob(p).cela,-1,-1,99);if(c<0||c>=b.celas||(usa.get(c)||0)>=(b.bel[c>>3]?2:1))continue;const lei=usa.get(c)||0;usa.set(c,lei+1);const nec={};for(const k in NEC)nec[k]=num(ob(p.nec)[k],60,0,100);const ap=Array.isArray(p.ap)?p.ap:[];
    const q={id:b.prox++,nome:txt(p.nome,'Zé'),crime:txt(p.crime,CRIMES[0]),cela:c,pena:int(p.pena,4,1,30),pena0:int(p.pena0,5,1,30),reab:num(p.reab,0,0,100),nec,ap:[5,6,5,5,4].map((m,i)=>int(ap[i],0,0,m)),nv:int(p.nv,0,0,3),tr:(Array.isArray(p.tr)?p.tr:[]).filter(t=>TRACOS[t]).slice(0,2),chf:CHEFES[p.chf]?p.chf:'',lei,fac:FACCOES[p.fac]?p.fac:'',x9:p.x9?1:0,it:['colher','chave','espeto','celular','enxada'].includes(p.it)?p.it:'',tun:num(p.tun,0,0,99),dom:int(p.dom,0,0,1e9),cas:num(p.cas,0,0,120),aul:int(p.aul,0,0,3),esc:b.ob.escola&&p.esc&&int(p.aul,0,0,3)<3&&b.presos.filter(q=>q.esc).length<6?1:0};q.bem=media(q);b.presos.push(q)}
  return b;
}
/* três cópias, com cerca de 10 minutos, 1 hora e 1 dia; mesma regra da Mina */
const IDADE=[6e5,36e5,864e5];
export function gira(velhas,t,s){const c=[...velhas],vence=i=>!c[i]||t-c[i].t>=IDADE[i]||c[i].t>t;if(!vence(0))return velhas;if(c[0]&&vence(1)){if(c[1]&&vence(2))c[2]=c[1];c[1]=c[0]}c[0]={t,s};return c}
