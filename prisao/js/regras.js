/* As regras: dinheiro, fila, rotina e crise. Não conhece a tela nem o 3D. */
import{PRISOES,VEL,FASES,NEC,ETAPAS,CHECKIN,MARCOS,BLOCOS,CELAS,CELA,MOBILIA,SONO,EQUIP,TRILHAS,GUARDA,FORCAS,ONIBUS,PROGRAMAS,MI,NIVEIS,TRACOS,NOMESG,TRAB,REPUT,OBRAS,MODS,CLASSES,SKINS,PASSE_N,DE_INICIO,NOMES,CRIMES,MISSOES,vaga,fila,mesa,naCela,ehCela,comprimento}from'./dados.js';
export const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0];
export const OPTS=()=>({notation:'suffix',floatingNumbers:true,batterySaver:false,quality:'auto',fpsLimit:60,masterVolume:.8,musicVolume:.4,sfxVolume:.8,vibration:true,aneis:true,uiScale:1});
const mob=on=>({on});
/* relógio de verdade: só os eventos usam. os testes desligam */
export const relogio={agora:()=>Date.now(),on:true};
const FORA=['enf','condicional'];
export const novoJogo=()=>{const et={};for(const e in ETAPAS)if(!ETAPAS[e].ala)et[e]={n:1,v:ETAPAS[e].ini||1};
  return{v:1,pr:0,din:30,total:0,melhor:0,est:0,estT:0,quando:0,foi:0,dias:0,et,celas:2,bl:BLOCOS.map((_,i)=>mob(!i)),g:1,tr:0,eq:0,gr:{colete:0,bota:0,radio:0},agua:0,luz:0,bus:0,enc:0,presos:[],prox:1,pg:{},mis:0,cont:{},cel:Array.from({length:CELAS},()=>Array(MOBILIA.length).fill(0)),ob:{},gs:[],rep:0,xp:0,tal:{},gem:0,kit:0,sem:0,volta:0,res:{agua:100,luz:100},perm:{},skins:{azul:1},skin:'azul',dia:{d:'',ordem:0,reab:0,gestao:0,g:{},aud:0},st:{k:'',t:0,f:0,g:0},passe:{t:1,p:0,g:0,v:0,vip:0},ilha:{k:'',p:0,g:0},opts:OPTS()}};
const filas=()=>Object.fromEntries(Object.keys(ETAPAS).map(e=>[e,[]]));
const novoMomento=()=>({f:0,ft:FASES[0].t,fila:filas(),vg:filas(),sai:[],bus:{e:'longe',t:3,desce:0,sobra:0},crise:null,crT:75,ten:0,paz:0,falha:null,falT:260,renda:0,rT:0,perdeu:{},mesas:new Set(),caminhao:0,seca:{agua:false,luz:false},limpo:true,rev:null,revT:0,mod:null,storm:false,sT:0});
export let S=novoJogo(),R=novoMomento();
export const ouvintes=[];export const aviso=(n,d={})=>{for(const f of ouvintes)f(n,d)};
/* quem estava na prisão ao salvar volta para a própria cela; tensão e crise não atravessam o jogo fechado */
export const poeEstado=n=>{S=n;R=novoMomento();for(const p of S.presos)Object.assign(p,{lug:naCela(p.cela),est:'livre',t:0,et:null,vi:-1,feito:true,ck:0,mesa:null,ferido:0});R.renda=rendaS()};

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
export const proxMarco=n=>MARCOS.find(m=>m>n)||Math.floor(n/100+1)*100;
export const antMarco=n=>[...MARCOS].reverse().find(m=>m<=n)||1;
export const MARCOS_ATE=n=>n<MARCOS[MARCOS.length-1];
export const tal=id=>S.tal[id]||0;
export const geral=()=>(1+.2*pg('verba'))*PRISOES[S.pr].m*(1+(S.perm.renda||0)+(S.perm.ilha||0))*(R.mod==='calor'?1.35:1);
/* celas: cada uma tem os seus dez módulos */
export const niv=(c,m)=>S.cel[c][MI[m]];
export const celasDe=b=>Array.from({length:Math.max(0,Math.min(8,S.celas-b*8))},(_,i)=>b*8+i);
export const minMob=(b,m)=>{const l=celasDe(b);return l.length?Math.min(...l.map(c=>niv(c,m))):0};
const mediaMob=m=>{let v=0;for(let c=0;c<S.celas;c++)v+=niv(c,m);return v/S.celas};
export const espec=b=>S.celas>=(b+1)*8&&MOBILIA.every(m=>minMob(b,m.id)>=2);
const extraE=e=>(CHECKIN.includes(e)?(1+S.rep*.005)*(espec(3)?1.5:1):1)*(TRAB.includes(e)?(espec(1)?1.4:1)*(1+.1*tal('curso')):1)*(e==='visita'&&R.mod==='massa'?3:1);
export const valor=(e,n=S.et[e].n)=>ETAPAS[e].v*(1+.24*(n-1))*2**marcos(n)*geral()*extraE(e);
export const tempo=(e,n=S.et[e].n)=>ETAPAS[e].t*(.25+.75*.955**(n-1))/(CHECKIN.includes(e)?(1+.05*(S.g-1))/(1-.1*tal('expresso')):1);
/* falta de água ou luz alonga o atendimento */
export const usa=k=>{let u=0;for(const e in S.et)u+=S.et[e].v*ETAPAS[e][k==='agua'?'a':'l'];
  for(let c=0;c<S.celas;c++)u+=k==='agua'?(niv(c,'vaso')>3?.35:.5):.35*(1-.12*niv(c,'janela'))+.04*(niv(c,'luz')+niv(c,'porta'));
  return Math.ceil(u*(1-.08*tal('gasto'))*(k==='agua'&&R.mod==='calor'?1.8:1))};
export const oferta=(k,n=S[k])=>Math.round((FORCAS[k].base+FORCAS[k].mais*n)*1.07**n);
export const ef=k=>R.falha&&R.falha.k===k?.35:Math.min(1,oferta(k)*(k==='luz'&&R.storm?.45+.55*Math.abs(Math.sin(S.foi/7)):1)/usa(k));
/* o reservatório enche e esvazia; abaixo de 15% tudo cai para 35% até voltar a 30% */
export const anda=k=>R.seca[k]?.35:1;
function reserva(dt){for(const k in FORCAS){const u=usa(k),f=R.falha&&R.falha.k===k,o=f?0:oferta(k)*(ef(k)<1?ef(k)*u/oferta(k):1),d=(o-u*(R.seca[k]?.35:1))/u*100/75;
  S.res[k]=lim(S.res[k]+Math.min(2.5,d)*dt,0,100);const a=R.seca[k];R.seca[k]=a?S.res[k]<30:S.res[k]<15;if(R.seca[k]&&!a)aviso('seca',{k});if(S.res[k]<85)R.limpo=false}}
const lento=e=>{const d=ETAPAS[e];return Math.min(d.a?anda('agua'):1,d.l?anda('luz'):1)};
export const demora=(e,n)=>tempo(e,n)/lento(e);
export const somaMob=c=>{let v=0;for(let i=0;i<4;i++)v+=S.cel[c][i];return v},outraMob=c=>{let v=0;for(let i=4;i<MOBILIA.length;i++)v+=S.cel[c][i];return v};
/* a diária da cela cresce com a mobília; o sono encurta */
export const valorCela=(c,x=somaMob(c),y=outraMob(c))=>SONO.v*1.62**x*1.05**y*(1+.5*(c>>3))*geral();
export const tempoSono=(c,x=somaMob(c))=>SONO.t*(.4+.6*.92**x);
export const humor=p=>.6+.8*p.bem/100;
/* quanto este preso paga a mais que o de segurança mínima */
export const traco=(p,t)=>p.tr.includes(t);
export const peso=(p,e)=>NIVEIS[p.nv].pag*(traco(p,'reincidente')?2:1)*(traco(p,'magnata')&&(e==='visita'||CHECKIN.includes(e))?2:1);
export const estresse=p=>lim(112-p.bem*1.1-5*niv(p.cela,'janela')-(traco(p,'calmo')?15:0)+(p.ferido>0?15:0),0,100);
export const chanceNv=()=>{const r=lim(S.rep+(R.mod==='transf'?20:0),0,100),w=[1,r<12?0:(r-6)/60,r<38?0:(r-32)/120,r<68?0:(r-62)/250],t=w.reduce((a,b)=>a+b);return w.map(x=>x/t)};
const pagMedio=()=>chanceNv().reduce((a,x,i)=>a+x*NIVEIS[i].pag,0);
/* guardas: cada um tem experiência, classe e equipamento raro */
export const guarda=i=>S.gs[i]||(S.gs[i]={n:NOMESG[i%NOMESG.length],x:0,c:'',q:[0,0,0]});
export const nvG=g=>Math.min(10,1+Math.floor(Math.sqrt(g.x/20)));
const turma=()=>Array.from({length:S.g},(_,i)=>guarda(i));
export const quantos=c=>turma().filter(g=>g.c===c).length;
export const forcaG=g=>(1+.06*(nvG(g)-1))*(1+[0,.05,.1,.2,.4][g.q[0]])*(g.c==='choque'?1.25:1);
const mediaG=()=>turma().reduce((a,g)=>a+forcaG(g),0)/S.g*(1+.1*tal('conten'));
const mediaQ=j=>turma().reduce((a,g)=>a+g.q[j],0)/S.g;
export const temK9=()=>!!(S.ob.canil||S.perm.k9);
export function classe(i,c){const g=guarda(i);if(i>=S.g||!CLASSES[c]||g.c===c||nvG(g)<5||c==='k9'&&!temK9())return false;g.c=c;aviso('equipou',{k:'classe'});return true}
export function kit(i){if(S.kit<1||i>=S.g||nvG(guarda(i))>=10)return false;S.kit--;guarda(i).x+=80;aviso('treino');return true}
/* direção */
export const nivelDir=()=>1+Math.floor(Math.sqrt(S.xp/20)),pontos=()=>nivelDir()-1-Object.values(S.tal).reduce((a,b)=>a+b,0);
const sabe=n=>{const a=nivelDir();S.xp+=n;if(nivelDir()>a){S.gem+=5;aviso('diretor',{n:nivelDir()})}};
export const TETO={conten:10,torre:3,revista:4,reab:10,curso:5,escuta:5,gasto:8,reparo:3,expresso:5};
export function talento(id){if(!TETO[id]||tal(id)>=TETO[id]||pontos()<1)return false;S.tal[id]=tal(id)+1;aviso('programa',{id});return true}
export const fama=v=>{S.rep=lim(S.rep+(v>0?v*(1.25-S.rep/110):v),0,100)};
export const bemGeral=()=>S.presos.length?S.presos.reduce((a,p)=>a+p.bem,0)/S.presos.length:70;
export const perigo=()=>1+.4*(Object.keys(S.et).length-6-(S.et.condicional?1:0))+.7*(S.bl.filter(b=>b.on).length-1)+.3*(S.presos.length?S.presos.reduce((a,p)=>a+p.nv+(traco(p,'reincidente')?1:0),0)/S.presos.length:0);
export const forca=(g=S.g,t=S.tr,q=S.eq,c=S.gr.colete)=>g*(1+.2*t)*EQUIP[q].f*(1+.15*c)*mediaG();
export const segura=()=>{const f=forca();return 100*f/(f+Math.max(2,S.presos.length)*.24*perigo())};
export const busT=(n=S.bus)=>ONIBUS.t0*.88**n*(R.mod==='transf'?.5:1),busN=(n=S.bus)=>ONIBUS.q0+Math.floor(n/2)+Math.floor(S.rep/34);
/* fase sem lugar pronto passa mais depressa */
export const duracao=f=>f.id==='visita'&&!f.et.some(tem)?14:f.t;
export const dia=()=>FASES.reduce((a,f)=>a+duracao(f),0);

/* ---------- renda média, usada no topo, no jogo fechado e nos prêmios ---------- */
export const atende=(e,T)=>Math.floor(S.et[e].v*Math.max(0,T-9)/(demora(e)+1));
export const faxina=()=>valor('comida')*.4;
export const ENC=12,valorEnc=()=>valor('oficina')*ENC*.5;
export function rendaDia(){
  const P=S.presos.length;if(!P)return 0;const h=S.presos.reduce((a,p)=>a+humor(p)*peso(p),0)/P;let v=0;
  for(const f of FASES){let r=P;if(f.id==='dormir'){for(const p of S.presos)v+=valorCela(p.cela);continue}
    for(const e of ordem(f)){const k=Math.min(r,atende(e,duracao(f)));v+=k*valor(e);if(e==='oficina')v+=k*valorEnc()/ENC;r-=k}if(f.resto==='faxina')v+=r*faxina()}
  const giro=Math.min(P/4.5,busN()*dia()/busT());v*=h;for(const e of CHECKIN)v+=giro*valor(e)*pagMedio();return v;
}
export const premio=s=>Math.max(R.renda*s,12);

/* ---------- compras ---------- */
const paga=c=>S.din>=c&&(S.din-=c,true);
export const custoN=(c,r,n)=>c*(r**n-1)/(r-1);
const cN=e=>ETAPAS[e].c*ETAPAS[e].r**(S.et[e].n-1);
export const custoEtapa=(e,k=1)=>custoN(cN(e),ETAPAS[e].r,k);
export const maxEtapa=e=>Math.max(0,Math.floor(Math.log(1+S.din*(ETAPAS[e].r-1)/cN(e))/Math.log(ETAPAS[e].r)+1e-9));
export const custoVaga=e=>S.et[e].v>=ETAPAS[e].vm?Infinity:ETAPAS[e].cv*ETAPAS[e].fv**(S.et[e].v-(ETAPAS[e].ini||1));
export const custoAla=e=>OBRAS[e]?OBRAS[e].c:ETAPAS[e].ala;
export const faltaRep=e=>S.pr?0:Math.max(0,(REPUT[e]||0)-S.rep);
export const custoCela=()=>CELA.c*CELA.r**(S.celas-2);
export const podeCela=()=>S.celas<CELAS&&S.bl[S.celas>>3].on;
export const podeBloco=b=>!S.bl[b].on&&S.celas>=b*8;
export const custoMob=(b,m,c=-1)=>{const n=c<0?minMob(b,m):niv(c,m),l=c<0?celasDe(b).filter(q=>niv(q,m)===n).length:1;return n>=4?Infinity:MOBILIA[MI[m]].c*[1,90,6e4,2e7][b]*7**n*l/6};
/* sobe de uma vez tudo que está mais atrasado no bloco */
const atraso=b=>{const n=Math.min(...MOBILIA.map(m=>minMob(b,m.id)));return n>=4?[]:MOBILIA.filter(m=>minMob(b,m.id)===n)};
export const custoRodada=b=>{const l=atraso(b);return l.length?l.reduce((a,m)=>a+custoMob(b,m.id),0):Infinity};
export function rodada(b){const l=atraso(b);if(!S.bl[b].on||!l.length||S.din<custoRodada(b))return false;for(const m of l)mobilia(b,m.id);return true}
export const custoG=()=>S.g>=GUARDA.max?Infinity:GUARDA.c*GUARDA.r**(S.g-1),custoTr=()=>S.tr>=GUARDA.tm?Infinity:GUARDA.tc*GUARDA.tr**S.tr,custoEq=()=>EQUIP[S.eq+1]?EQUIP[S.eq+1].c:Infinity,custoGr=k=>S.gr[k]>=TRILHAS[k].max?Infinity:TRILHAS[k].c*TRILHAS[k].r**S.gr[k];
export const custoForca=k=>FORCAS[k].c*FORCAS[k].r**S[k],custoBus=()=>S.bus>=ONIBUS.max?Infinity:ONIBUS.c*ONIBUS.r**S.bus;
export function sobe(e,k=1){if(!tem(e)||!(k>=1)||!paga(custoEtapa(e,k)))return false;const a=marcos(S.et[e].n);S.et[e].n+=k;sabe(k);aviso(marcos(S.et[e].n)>a?'marco':'subiu',{e,s:ETAPAS[e].sala});return true}
export function maisVaga(e){if(!tem(e)||!paga(custoVaga(e)))return false;S.et[e].v++;sabe(3);aviso('vaga',{e,s:ETAPAS[e].sala});return true}
export function abreAla(e){if(!(ETAPAS[e]||OBRAS[e])||temSala(e)||faltaRep(e)>0||!paga(custoAla(e)))return false;sabe(30);if(OBRAS[e]){S.ob[e]=1;aviso('ala',{e,s:e});return true}S.et[e]={n:1,v:ETAPAS[e].ini||1};aviso('ala',{e,s:e});return true}
export function abreBloco(b){if(!BLOCOS[b]||!podeBloco(b)||!paga(BLOCOS[b].c))return false;S.bl[b].on=true;S.celas++;sabe(40);aviso('bloco',{b});return true}
export function maisCela(){if(!podeCela()||!paga(custoCela()))return false;const b=S.celas>>3,l=MOBILIA.map(m=>minMob(b,m.id));S.cel[S.celas]=l;S.celas++;sabe(5);aviso('cela',{c:S.celas-1});return true}
export function mobilia(b,m,c=-1){if(!S.bl[b].on||!paga(custoMob(b,m,c)))return false;const n=minMob(b,m);for(const q of c<0?celasDe(b).filter(q=>niv(q,m)===n):[c])S.cel[q][MI[m]]++;sabe(c<0?3:1);aviso('mobilia',{b,m,c});return true}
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
  for(const e in ETAPAS)if(tem(e)){p(ETAPAS[e].sala,custoEtapa(e),()=>sobe(e));p(ETAPAS[e].sala,custoVaga(e),()=>maisVaga(e))}else p(e,custoAla(e),()=>abreAla(e),true);
  for(const e in OBRAS)if(!S.ob[e])p(e,custoAla(e),()=>abreAla(e),true);
  BLOCOS.forEach((b,i)=>{if(S.bl[i].on)for(const m of MOBILIA)p('b'+i,custoMob(i,m.id),()=>mobilia(i,m.id));else if(podeBloco(i))p('b'+i,b.c,()=>abreBloco(i),true)});
  if(podeCela())p('b'+(S.celas>>3),custoCela(),maisCela);p('guarda',custoG(),contrata);p('guarda',custoTr(),treina);p('guarda',custoEq(),equipa);for(const k in TRILHAS)p('guarda',custoGr(k),()=>trilha(k));for(const k in FORCAS)if(ef(k)<1||S[k]<30)p(k,custoForca(k),()=>maisForca(k));p('bus',custoBus(),maisBus);return o;
}
export function uparTudo(parte=.2){let n=0;while(n<200){const c=compras().filter(x=>!x.novo&&x.c<=S.din*parte).sort((a,b)=>a.c-b.c)[0];if(!c||!c.f())break;n++}return n}

/* ---------- dinheiro ---------- */
export const ganha=v=>{S.din+=v;S.total+=v};
export const conta=(k,n=1)=>{S.cont[k]=(S.cont[k]||0)+n};
function recebe(p,e,v){v*=humor(p)*peso(p,e);ganha(v);aviso('pagou',{e,v,p})}

/* ---------- presos ---------- */
export const celaLivre=()=>{const o=new Set(S.presos.map(p=>p.cela));for(let i=0;i<S.celas;i++)if(!o.has(i))return i;return-1};
export const livres=()=>S.celas-S.presos.length;
export const media=p=>Object.keys(NEC).reduce((a,k)=>a+p.nec[k],0)/5;
const sorteiaNv=()=>{let r=Math.random();const c=chanceNv();for(let i=0;i<3;i++)if((r-=c[i])<0)return i;return 3};
const sorteiaTr=()=>{const l=[];if(S.volta>0&&Math.random()<.4){S.volta--;l.push('reincidente')}const k=Object.keys(TRACOS).filter(t=>t!=='reincidente');for(const q of[.35,.12])if(l.length<2&&Math.random()<q){const t=um(k);if(!l.includes(t)&&!(t==='calmo'&&l.includes('brigao'))&&!(t==='brigao'&&l.includes('calmo')))l.push(t)}return l};
/* objeto proibido: aparece nas etapas, some na revista */
const acha=(p,it,q)=>{if(!p.it&&S.dias>1&&Math.random()<q*(R.mod==='massa'?1.5:1)*(1+.3*p.nv)/(1+.015*S.et.revista.n)){p.it=it;p.fr=p.fk=0}};
export function confisca(p,k=4){if(!p.it)return 0;const v=premio(k)*(quantos('inspetor')?2:1),it=p.it;p.it='';p.tun=0;ganha(v);conta('apre');aviso('apreendeu',{p,it,v});return v}
export function chegaPreso(){
  const c=celaLivre();if(c<0)return null;const n=new Set(S.presos.map(p=>p.nome));
  const p={id:S.prox++,nome:um(NOMES.filter(x=>!n.has(x)))||'Zé',crime:um(CRIMES),cela:c,pena:3+Math.random()*5|0,reab:0,nec:{fome:rnd(50,75),hig:rnd(35,60),sono:rnd(55,80),lazer:rnd(45,70),seg:60},bem:60,ferido:0,ap:[Math.random()*6|0,Math.random()*7|0,Math.random()*6|0,Math.random()*6|0,Math.random()*5|0],nv:sorteiaNv(),tr:sorteiaTr(),it:'',tun:0,ck:1,est:'',t:0,et:null,vi:-1,feito:false,mesa:null};
  p.pena0=p.pena;p.lug={s:'rua',x:7,z:15.2,rot:Math.PI,pose:'para'};S.presos.push(p);entra(p,'revista');aviso('chegou',{p});return p;
}
const vaiPara=(p,l,est)=>{p.t=comprimento(p.lug,l)/VEL;p.lug=l;p.est=est};
/* entra na fila já ao sair de onde está; só é atendido quando chega */
function entra(p,e){const f=R.fila[e];f.push(p);p.et=e;p.fi=f.length-1;vaiPara(p,fila(e,p.fi),'fila')}
export function larga(p){
  if(p.et&&R.fila[p.et]){const f=R.fila[p.et],i=f.indexOf(p);if(i>=0)f.splice(i,1);if(p.vi>=0&&R.vg[p.et][p.vi]===p)R.vg[p.et][p.vi]=null}
  if(p.mesa!=null){R.mesas.delete(p.mesa);p.mesa=null}p.et=null;p.vi=-1;p.tarde=false;
}
const ordem=f=>f.et.filter(tem).sort((a,b)=>valor(b)-valor(a));
/* no começo da fase, divide a turma entre as etapas até onde cada uma dá conta */
function reparte(){
  const f=FASES[R.f],et=ordem(f),q=S.presos.filter(p=>!p.ck).sort((a,b)=>a.id-b.id);
  et.forEach((e,i)=>{const k=i===et.length-1&&!['faxina','livre'].includes(f.resto)?q.length:atende(e,duracao(f));for(const p of q.splice(0,k))p.vez=e});for(const p of q)p.vez=null;
}
/* próximo passo de um preso desocupado */
function rumo(p){
  if(p.ck||p.est==='crise'||p.est==='revista')return;const f=FASES[R.f];
  if(p.reab>=100&&tem('condicional')&&f.id!=='dormir'){entra(p,'condicional');return}
  if(p.ferido>0&&tem('enf')&&f.id!=='dormir'){entra(p,'enf');return}
  if(f.id==='dormir'){const novo=p.lug.pose!=='dorme';if(p.feito&&!novo){p.est='dorme';p.t=9;return}p.et=null;vaiPara(p,naCela(p.cela,'dorme'),'dorme');p.dur=tempoSono(p.cela);p.t+=p.dur;if(p.it&&Math.random()<.24*niv(p.cela,'armario'))confisca(p);return}
  if(!p.feito&&f.et.length){
    if(p.vez&&tem(p.vez)&&f.et.includes(p.vez)){entra(p,p.vez);return}
    if(f.resto==='faxina'){vaiPara(p,{s:'H1',x:rnd(-16,16),z:rnd(-1,1),rot:rnd(-3,3),pose:'varre'},'faz');p.dur=11;p.t+=11;return}
  }
  if(f.id==='sol'){vaiPara(p,{s:'patio',x:rnd(-9,-3),z:rnd(5.4,8.8),rot:rnd(-3,3),pose:'para'},'livre');p.t+=rnd(3,7)}
  else{vaiPara(p,naCela(p.cela),'livre');p.t+=30}
}
function atendido(p,e){
  const d=ETAPAS[e];recebe(p,e,valor(e));if(e==='condicional'){liberta(p,true);return}for(const k in d.n)p.nec[k]=lim(p.nec[k]+d.n[k]*(1+.012*Math.min(50,S.et[e].n)),0,100);
  if(e==='enf'){p.ferido=0;p.nec.seg=lim(p.nec.seg+20,0,100)}else if(!CHECKIN.includes(e)){if(p.tarde)p.tarde=false;else p.feito=true}
  if(e==='biblio')p.reab+=5;if(e==='visita')p.reab+=2;if(TRAB.includes(e)){p.reab+=2.5;acha(p,'chave',.035)}if(e==='comida')acha(p,'colher',.025);if(e==='visita')acha(p,'celular',.04);if(e==='patio'||e==='quadra')acha(p,'espeto',.02);p.reab=Math.min(100,p.reab);
  if(e==='oficina'&&++S.enc>=ENC){S.enc=0;const v=valorEnc();ganha(v);R.caminhao=9;conta('enc');aviso('encomenda',{v})}
  larga(p);
  if(CHECKIN.includes(e)){const i=CHECKIN.indexOf(e)+1;p.ck=i+1;if(i<3)entra(p,CHECKIN[i]);else{p.ck=0;p.vez=ordem(FASES[R.f])[0]||null;p.feito=R.ft<22;vaiPara(p,naCela(p.cela),'livre');aviso('instalado',{p})}return}
  if(e==='comida'){let m=0;while(R.mesas.has(m))m++;p.mesa=m;R.mesas.add(m);vaiPara(p,mesa(m),'mesa');p.t+=6.5;return}
  rumo(p);
}
function etapasTick(){
  for(const e in S.et){
    const f=R.fila[e],v=R.vg[e];
    for(let i=0;i<S.et[e].v;i++)if(!v[i]){const j=f.findIndex(p=>p.t<=0);if(j<0)break;const p=f.splice(j,1)[0];v[i]=p;p.vi=i;const l=vaga(e,i),d=comprimento(p.lug,l)/VEL;p.lug=l;p.est='usa';p.dur=demora(e);p.at=(p.at||0)+1;p.t=d+p.dur}
    f.forEach((p,i)=>{if(p.fi!==i){p.fi=i;p.lug=fila(e,i)}});
  }
}
function presosTick(dt){
  const sg=segura(),ks=1-Math.exp(-dt/25);
  for(const p of[...S.presos]){
    if(p.t>0)p.t-=dt;const n=p.nec;
    if(!p.ck){const d=p.est==='dorme',q=dt*(d?.45:1);n.fome=Math.max(0,n.fome-.42*q);n.hig=Math.max(0,n.hig-.2*q);n.lazer=Math.max(0,n.lazer-.17*q);if(!d)n.sono=Math.max(0,n.sono-.2*dt)}
    n.seg+=(sg*(p.ferido>0?.6:1)-n.seg)*ks;p.bem=media(p);if(p.ferido>0&&!tem('enf'))p.ferido-=dt;
    if(p.est==='dorme'&&p.tun>=0&&(p.it==='colher'||p.it==='chave'))cava(p,dt);
    if(p.t>0||p.est==='crise'||p.est==='fila'||p.est==='revista')continue;
    if(p.est==='usa')atendido(p,p.et);
    else if(p.est==='dorme'){if(p.feito)continue;const m=S.cel[p.cela];recebe(p,'cela',valorCela(p.cela));n.sono=lim(n.sono+38+8*m[0],0,100);n.hig=lim(n.hig+6*m[1],0,100);n.lazer=lim(n.lazer+4*m[2]+6*m[3],0,100);p.feito=true}
    else if(p.est==='faz'){recebe(p,'faxina',faxina());p.feito=true;p.reab+=1;rumo(p)}
    else{larga(p);rumo(p)}
  }
}
/* cavar leva umas duas noites. sensor, cachorro e ronda têm chance de ouvir */
function cava(p,dt){
  if(R.crise||S.presos.length<4)return;const pi=niv(p.cela,'piso');p.tun+=dt*1.5*(p.it==='chave'?1.4:1)*(traco(p,'escapista')?1.6:1)*(1-.16*pi)*(espec(2)?.4:1);
  let v=pi>3&&p.tun>2;if(!v&&p.tun>25&&!p.fk){p.fk=1;v=quantos('k9')>0&&Math.random()<.85}if(!v&&p.tun>50&&!p.fr){p.fr=1;v=Math.random()<.25+segura()/160}
  if(v)comeca('tunel',p);else if(p.tun>=100){aviso('tunelPronto',{p});comeca('fuga',p)}
}
/* revista geral: todo mundo para a frente da cela por 12 segundos, e a rotina espera */
export const revistaEm=()=>180-20*tal('revista');
export function revistaGeral(){
  if(R.rev||R.revT>0||!S.presos.some(p=>!p.ck)||R.crise&&R.crise.k!=='tunel')return false;if(R.crise)acaba(true);
  R.rev={t:18};R.revT=revistaEm();conta('geral');
  for(const p of S.presos){if(p.ck)continue;larga(p);const q=naCela(p.cela);vaiPara(p,{s:'H0',x:q.x,z:q.z<-16?-17.15:-14.85,rot:q.z<-16?0:Math.PI,pose:'bracos'},'revista')}
  aviso('geral');return true;
}
function revistaTick(dt){
  R.revT=Math.max(0,R.revT-dt);const r=R.rev;if(!r)return;r.t-=dt;
  if(r.t<8&&!r.ok){r.ok=1;let v=0,n=0;for(const p of S.presos){p.tun=0;if(p.it){v+=confisca(p,8);n++}}aviso('geralFim',{v,n})}
  if(r.t<=0){R.rev=null;for(const p of S.presos)if(p.est==='revista'){p.est='livre';p.t=0;rumo(p)}}
}
/* a cada segundo a ronda pode achar alguma coisa */
function ronda(){const q=.0012*S.g+.02*quantos('inspetor');for(const p of S.presos)if(p.it&&!p.ck&&Math.random()<q)confisca(p);for(let i=0;i<S.g;i++)guarda(i).x+=.04}
/* sirene: quem está no meio de um atendimento termina; o resto muda de lugar */
function sirene(){
  const de=FASES[R.f];R.perdeu={};if(de.et.length&&de.id!=='dormir')for(const p of S.presos)if(p.est==='fila'&&!p.ck&&!FORA.includes(p.et))R.perdeu[p.et]=(R.perdeu[p.et]||0)+1;
  R.f=(R.f+1)%FASES.length;R.ft+=duracao(FASES[R.f]);if(!R.f)amanhece();reparte();
  for(const p of S.presos){p.feito=false;p.tarde=false;if(p.ck||p.est==='crise'||FORA.includes(p.et))continue;if(p.est==='usa'){p.tarde=true;continue}larga(p);rumo(p)}
  aviso('sirene',{f:FASES[R.f],perdeu:R.perdeu});
}
function amanhece(){
  S.dias++;S.sem++;fama(.25);if(S.dias>1&&S.presos.length>2){const v=premio(5+Math.min(10,S.sem));ganha(v);aviso('semFuga',{n:S.sem,v})}aviso('diaNovo',{limpo:R.limpo});R.limpo=true;
  for(const p of[...S.presos]){if(p.ck||p.est==='crise')continue;p.pena--;p.reab=Math.min(100,p.reab+Math.min(36,(7+p.bem*.16)*(1+.15*pg('escola'))*(1+.12*tal('reab'))*(1+.375*niv(p.cela,'mesa'))*(niv(p.cela,'tv')>3?1.15:1)*(traco(p,'estudioso')?1.4:1)*(S.perm.estatua?1.25:1)*NIVEIS[p.nv].re));if(p.pena<=0)liberta(p)}
}
export const REAB=60,bonusSaida=()=>Math.max(40,rendaDia()/Math.max(1,S.presos.length))*(1+.4*pg('fama'));
/* o que entra por minuto, já com os bônus de saída */
const rendaS=()=>{const P=S.presos.length,q=S.cont.reab?Math.min(P/4.5,busN()*dia()/busT()):0;return(rendaDia()+q*bonusSaida()*(tem('condicional')?1.4:1))/dia()};
function some(p,t,x={}){larga(p);const i=S.presos.indexOf(p);if(i>=0)S.presos.splice(i,1);R.sai.push({p,t,...x})}
function liberta(p,aud){
  const bom=p.reab>=REAB,v=bom?bonusSaida()*(aud?1.5:1):0;some(p,32,{bom});conta('solto');
  if(bom){ganha(v);const e=p.bem>=80?2:1;S.est+=e;S.estT+=e;conta('reab');fama(1.3);sabe(10)}else S.volta=Math.min(6,S.volta+1);aviso('saiu',{p,bom,v});
}

/* ---------- ônibus ---------- */
function onibus(dt){
  const b=R.bus;b.t-=dt;if(b.t>0)return;
  if(b.e==='longe'){if(S.celas>=CELAS&&livres()<1){b.t=2;return}b.e='vem';b.t=4;aviso('bus')}
  else if(b.e==='vem'){b.e='para';b.desce=Math.min(busN(),livres()+(S.celas<CELAS?2:0));b.t=.6;b.esp=0}
  else if(b.e==='para'){
    if(b.desce>0){if(chegaPreso()){b.desce--;b.t=.8;b.esp=0}else if(b.esp<14){if(!b.esp)aviso('cheio',{n:b.desce});b.esp+=.5;b.t=.5}else{const v=b.desce*CHECKIN.reduce((a,e)=>a+valor(e),0);conta('voltou',b.desce);fama(-.1*b.desce);aviso('voltou',{n:b.desce,v});b.desce=0;b.t=.5}}
    else{b.e='vai';b.t=5}}
  else{b.e='longe';b.t=busT()*(livres()>0?1:1.8)}
}

/* ---------- gargalo: onde a fila não vai caber no tempo ---------- */
export function gargalo(){
  const b=R.bus;if(b.e==='para'&&b.desce>0&&b.esp>0)return{e:'cela',s:'b'+Math.min(3,S.celas>>3),n:b.desce,grave:true};
  let m=null;for(const e in S.et){const f=R.fila[e].length;if(!f||e==='patio')continue;const falta=f*demora(e)/S.et[e].v,T=CHECKIN.includes(e)?16:Math.max(4,R.ft),r=falta/T;if(f>=2&&r>1&&(!m||r>m.r))m={e,s:ETAPAS[e].sala,n:f,r,grave:r>1.8}}return m;
}

/* ---------- crises: uma de cada vez, sempre com prazo ---------- */
const PRAZO={briga:42,tunel:50,fuga:24,rebeliao:45};
const vida=k=>({briga:4+S.presos.length*.45,tunel:5+S.presos.length*.4,fuga:5+S.presos.length*.5,rebeliao:14+S.presos.length*3}[k])*perigo();
function arma(k,g,o){const F=vida(k)*(k==='rebeliao'?.6+R.ten/100:1)*(k==='briga'?1+.25*g.filter(p=>traco(p,'brigao')).length+.3*g.filter(p=>p.it==='espeto').length:1);R.crise={k,g,F,f:F,t:PRAZO[k]*(k==='rebeliao'?1+mediaMob('porta'):1),ch:(k==='tunel'?9:4)*(1-.22*S.gr.radio)*(1-.06*mediaQ(2))*(quantos('k9')?.7:1)*(S.ob.canil?.8:1)*(k==='rebeliao'&&S.gs.some((g,i)=>i<S.g&&g.q[2]>3)?.5:1),x:o.x,z:o.z,s:o.s,ac:{}};aviso('crise',{k,c:R.crise});return true}
export function comeca(k,quem){
  if(R.crise)return false;const d=S.presos.filter(p=>!p.ck);let g=[],o;
  if(k==='briga'){const l=d.filter(p=>p.est!=='usa'&&p.est!=='dorme'&&p.est!=='revista'&&p.lug.s!=='rua'&&!(ehCela(p.lug.s)&&Math.random()<.25*niv(p.cela,'luz'))),a=um(l.some(p=>traco(p,'brigao'))&&Math.random()<.5?l.filter(p=>traco(p,'brigao')):l);if(!a)return false;const b=l.filter(p=>p!==a).sort((x,y)=>Math.hypot(x.lug.x-a.lug.x,x.lug.z-a.lug.z)-Math.hypot(y.lug.x-a.lug.x,y.lug.z-a.lug.z))[0];if(!b)return false;g=[a,b];o=ehCela(a.lug.s)?{s:'H0',x:lim(a.lug.x,-24,24),z:-16}:{s:a.lug.s,x:a.lug.x,z:a.lug.z}}
  else if(k==='rebeliao'){const m=d.filter(p=>!traco(p,'calmo'));if(m.length<4)return false;g=m.sort((a,b)=>a.bem-b.bem).slice(0,Math.max(4,Math.min(20,d.length*.6|0)));o={s:'H1',x:0,z:0}}
  else{const a=quem||um(k==='tunel'?d.filter(p=>p.est==='dorme'):d);if(!a)return false;g=[a];o=k==='tunel'?naCela(a.cela):{s:'rua',x:rnd(-6,-2),z:12.4}}
  g.forEach((p,i)=>{larga(p);const l={s:o.s,x:o.x,z:o.z,rot:0,pose:k==='tunel'?'cava':k==='fuga'?'corre':'briga'};if(k==='briga'){l.x+=i?.42:-.42;l.rot=i?-Math.PI/2:Math.PI/2}if(k==='rebeliao'){l.pose='protesta';l.x=-8.6+(i%10)*1.9;l.z=i<10?-.75:.75}vaiPara(p,l,'crise')});
  return arma(k,g,o);
}
/* cada toque ajuda; na rebelião há três pedidos, um uso cada */
export function bate(){const c=R.crise;if(!c)return false;c.f-=Math.max(1,c.F*({briga:.14,tunel:.34,fuga:.2,rebeliao:.03}[c.k]));aviso('bate',c);if(c.f<=0)acaba(true);return true}
export const ACOES={reforco:{nome:'Reforço',f:.22},negociar:{nome:'Negociar',f:.16},jato:{nome:"Jato d'água",f:.4}};
export function acao(k){const c=R.crise;if(!c||!['rebeliao','fuga'].includes(c.k)||c.ac[k]||!ACOES[k]||k==='jato'&&S.eq<5)return false;c.ac[k]=1;c.f-=c.F*(k==='negociar'?.08+.2*bemGeral()/100+.1*Math.min(4,quantos('negociador')):ACOES[k].f);aviso('acao',{k,c});if(c.f<=0)acaba(true);return true}
function acaba(venceu){
  const c=R.crise;if(!c)return;R.crise=null;let v=0;const reb=c.k==='rebeliao';
  if(venceu){v=premio({briga:14,tunel:22,fuga:22,rebeliao:70}[c.k]);ganha(v);conta(c.k);fama(.4);sabe(12);for(let i=0;i<S.g;i++)guarda(i).x+=12}
  let multa=0;if(!venceu&&c.k==='fuga'){multa=Math.min(S.din*.15,premio(30));S.din-=multa;S.sem=0;conta('fugiu');fama(-4)}if(!venceu&&reb)fama(-6);
  R.crT=rnd(65,120)*(.55+bemGeral()/100)*(1.25-R.ten/200)/(1-.12*pg('psico'))/(1-.08*tal('escuta'))*(1+.12*mediaMob('fone'));for(const p of c.g){p.tun=0;if(c.k!=='fuga'||venceu)p.it=''}
  aviso('fim',{k:c.k,c,venceu,v,multa});
  if(c.k==='tunel'&&!venceu){comeca('fuga',c.g[0]);return}
  c.g.forEach((p,i)=>{if(!S.presos.includes(p))return;
    if(c.k==='fuga'&&!venceu){some(p,18,{corre:true});return}if(reb&&!venceu&&i<3){some(p,32,{trans:true});return}
    p.est='livre';p.t=0;if(c.k==='briga'){p.ferido=60;p.nec.seg=Math.max(0,p.nec.seg-(venceu?8:25))}if(c.k==='fuga'){p.pena++;p.reab=Math.max(0,p.reab-15)}rumo(p)});
  /* passada a rebelião, a turma desabafou */
  if(reb){R.ten=0;R.paz=600;for(const p of S.presos)for(const k in NEC)p.nec[k]=Math.max(p.nec[k],k==='seg'?40:50)}
}
export const RESMUNGO=40,LIMITE=80;
function crises(dt){
  const c=R.crise,n=S.presos.filter(p=>!p.ck).length,a=R.ten,sec=R.seca.agua||R.seca.luz,cel=S.presos.filter(p=>p.it==='celular').length,
    alvo=n<4?0:lim((68-bemGeral())*2.6*(1-.12*tal('torre'))+(sec?25:0)+cel*1.5-2.5*mediaMob('janela')-4*Math.min(4,quantos('negociador')),0,100);
  R.paz=Math.max(0,R.paz-dt);if(!c)R.ten+=(alvo-R.ten)*(1-Math.exp(-dt*(sec?3:1)/70));if(a<RESMUNGO&&R.ten>=RESMUNGO)aviso('tenso');
  if(c){c.t-=dt;if(c.ch>0)c.ch-=dt;else c.f-=forca()*(c.k==='rebeliao'?.16:.24)*(c.k==='fuga'?(1+.4*S.gr.bota)*(quantos('k9')?1.4:1)*(1+.08*mediaQ(1))*(1+.12*tal('torre')):1+.25*(c.k==='tunel'?0:quantos('choque')))*dt;if(c.k==='rebeliao'&&S.perm.canhao&&!c.ac.canhao&&c.ch<=0){c.ac.canhao=1;c.f-=c.F*.35;aviso('acao',{k:'jato',c})}if(c.f<=0)acaba(true);else if(c.t<=0)acaba(false);return}
  if(R.rev)return;if(R.ten>=(S.presos.some(p=>p.nv===3&&!p.ck)?65:LIMITE)&&n>=8&&!R.paz&&S.cont.solto>0){comeca('rebeliao');return}
  if(n<2||S.foi<300)return;if((R.crT-=dt)<=0){const f=FASES[R.f].id,k=f==='dormir'?'':n>=8&&Math.random()<.14*(espec(2)?.4:1)?'fuga':'briga';if(!k||!comeca(k))R.crT=5}
}
/* cano estourado e apagão: um toque resolve, ou a manutenção depois de um tempo */
export function pifa(k){if(R.falha)return false;R.falha={k,t:40-11*tal('reparo')};aviso('falha',{k});return true}
export function religa(v=premio(15)){const f=R.falha;if(!f)return false;R.falha=null;R.falT=rnd(240,420);if(v){ganha(v);conta('conserto')}aviso('religou',{k:f.k,v});return true}
function falhas(dt){if(R.falha){if((R.falha.t-=dt)<=0)religa(0)}else if(S.total>2500&&(R.falT-=dt)<=0)pifa(Math.random()<.5?'agua':'luz')}

export function tick(dt){
  S.foi+=dt;onibus(dt);reserva(dt);revistaTick(dt);if(!R.rev)R.ft-=dt;if(R.ft<=0)sirene();
  presosTick(dt);etapasTick();crises(dt);falhas(dt);R.caminhao=Math.max(0,R.caminhao-dt);
  for(let i=R.sai.length;i--;)if((R.sai[i].t-=dt)<=0)R.sai.splice(i,1);
  if((R.rT-=dt)<=0){R.rT=1;ronda();aviso('segundo');R.renda=rendaS();S.melhor=Math.max(S.melhor,R.renda)}
}
/* ---------- missões, jogo fechado e save ---------- */
export const missao=()=>MISSOES[S.mis]||null;
export const valorMissao=()=>Math.max(R.renda*(S.mis<9?25:60),15+S.mis*6);
export function pegaMissao(){const m=missao();if(!m||!m.ok(S))return false;const v=valorMissao();S.mis++;ganha(v);aviso('missao',{v});return true}
export const horasFora=()=>2+pg('noite'),efFora=()=>.5+.1*pg('plantao');
export function fora(seg){if(!(seg>60))return 0;const v=rendaDia()/dia()*Math.min(seg,horasFora()*3600)*efFora();ganha(v);return v}
export function codifica(){const{presos,cel,...o}=S;return JSON.stringify({...o,cel:cel.map(a=>a.join('')).join(','),res:{agua:Math.round(S.res.agua),luz:Math.round(S.res.luz)},gs:S.gs.slice(0,S.g).map(g=>({...g,x:Math.round(g.x)})),quando:Date.now(),presos:presos.map(p=>({id:p.id,nome:p.nome,crime:p.crime,cela:p.cela,nv:p.nv,tr:p.tr,it:p.it,tun:Math.round(p.tun),pena:p.pena,pena0:p.pena0,reab:+p.reab.toFixed(1),nec:Object.fromEntries(Object.entries(p.nec).map(([k,v])=>[k,Math.round(v)])),ap:p.ap}))})}
const nivel=x=>1+Math.floor(Math.sqrt(x/20));
export function decodifica(t){
  let o;try{o=JSON.parse(t)}catch(e){return null}if(!o||typeof o!=='object'||o.v!==1||!o.et||typeof o.et!=='object'||!Array.isArray(o.bl))return null;
  const b=novoJogo(),num=(v,d,a=0,z=1e300)=>typeof v==='number'&&Number.isFinite(v)?lim(v,a,z):d,int=(v,d,a,z)=>Math.floor(num(v,d,a,z)),ob=x=>x&&typeof x==='object'?x:{},txt=(x,d)=>typeof x==='string'?x.slice(0,60).replace(/[<>&"]/g,''):d;
  for(const k of['din','total','melhor','foi','quando'])b[k]=num(o[k],b[k]);for(const k of['est','estT','dias'])b[k]=int(o[k],0,0,1e9);b.pr=int(o.pr,0,0,PRISOES.length-1);b.enc=int(o.enc,0,0,ENC-1);
  for(const e in ETAPAS){const q=o.et[e];if(q&&typeof q==='object')b.et[e]={n:int(q.n,1,1,5000),v:int(q.v,ETAPAS[e].ini||1,ETAPAS[e].ini||1,ETAPAS[e].vm)}}
  BLOCOS.forEach((_,i)=>{const q=ob(o.bl[i]);b.bl[i].on=!i||(!!q.on&&b.bl[i-1].on);for(let c=i*8;c<i*8+8;c++)MOBILIA.forEach((m,j)=>{b.cel[c][j]=int(q[m.id],0,0,4)})});
  if(typeof o.cel==='string')o.cel.split(',').slice(0,CELAS).forEach((l,c)=>{for(let j=0;j<MOBILIA.length;j++)b.cel[c][j]=lim(+l[j]||0,0,4)});
  const on=b.bl.filter(x=>x.on).length;b.celas=int(o.celas,2,on>1?(on-1)*8+1:2,on*8);
  b.g=int(o.g,1,1,GUARDA.max);b.tr=int(o.tr,0,0,GUARDA.tm);b.eq=int(o.eq,0,0,EQUIP.length-1);for(const k in TRILHAS)b.gr[k]=int(ob(o.gr)[k],0,0,TRILHAS[k].max);b.agua=int(o.agua,0,0,60);b.luz=int(o.luz,0,0,60);b.bus=int(o.bus,0,0,ONIBUS.max);b.mis=int(o.mis,0,0,MISSOES.length);
  for(const p of PROGRAMAS){const n=int(ob(o.pg)[p.id],0,0,p.max);if(n)b.pg[p.id]=n}for(const[k,v]of Object.entries(ob(o.cont)))if(/^[a-z]+$/.test(k)&&Number.isFinite(v))b.cont[k]=v;
  /* o que veio depois: save antigo entra com valores justos */
  for(const e in OBRAS)if(ob(o.ob)[e])b.ob[e]=1;b.rep=num(o.rep,Math.min(70,num(ob(o.cont).reab,0)),0,100);b.xp=num(o.xp,num(ob(o.cont).reab,0)*12,0,1e7);
  for(const k of['gem','kit','sem','volta'])b[k]=int(o[k],0,0,1e6);let sp=nivel(b.xp)-1;for(const k in TETO){const n=Math.min(sp,int(ob(o.tal)[k],0,0,TETO[k]));if(n){b.tal[k]=n;sp-=n}}
  for(const k in b.res)b.res[k]=num(ob(o.res)[k],100,0,100);for(const k of['k9','canhao','estatua'])if(ob(o.perm)[k])b.perm[k]=1;if(ob(o.perm).renda)b.perm.renda=.15;const pi=num(ob(o.perm).ilha,0,0,.5);if(pi)b.perm.ilha=pi;for(const k in SKINS)if(ob(o.skins)[k])b.skins[k]=1;if(b.skins[o.skin])b.skin=o.skin;
  (Array.isArray(o.gs)?o.gs:[]).slice(0,b.g).forEach((g,i)=>{g=ob(g);b.gs[i]={n:txt(g.n,NOMESG[i]),x:num(g.x,0,0,1e6),c:CLASSES[g.c]?g.c:'',q:[0,1,2].map(j=>int(ob(g.q)[j],0,0,4))}});
  const di=ob(o.dia),dg=ob(di.g);b.dia={d:txt(di.d,''),ordem:int(di.ordem,0,0,99),reab:int(di.reab,0,0,999),gestao:int(di.gestao,0,0,99),g:Object.fromEntries(['ordem','reab','gestao'].filter(k=>dg[k]).map(k=>[k,1])),aud:num(di.aud,0,-1,1e4)};
  const st=ob(o.st);b.st={k:txt(st.k,''),t:num(st.t,0,0,1e4),f:st.f?1:0,g:st.g?1:0};const pa=ob(o.passe);b.passe={t:int(pa.t,1,1,999),p:num(pa.p,0,0,1e5),g:int(pa.g,0,0,PASSE_N),v:int(pa.v,0,0,PASSE_N),vip:pa.vip?1:0};const il=ob(o.ilha);b.ilha={k:txt(il.k,''),p:int(il.p,0,0,1e5),g:int(il.g,0,0,5)};
  const op=ob(o.opts);for(const k in b.opts)if(typeof op[k]===typeof b.opts[k])b.opts[k]=op[k];
  const usa=new Set();for(const p of Array.isArray(o.presos)?o.presos:[]){const c=int(ob(p).cela,-1,-1,99);if(c<0||c>=b.celas||usa.has(c))continue;usa.add(c);const nec={};for(const k in NEC)nec[k]=num(ob(p.nec)[k],60,0,100);const ap=Array.isArray(p.ap)?p.ap:[];
    const q={id:b.prox++,nome:txt(p.nome,'Zé'),crime:txt(p.crime,CRIMES[0]),cela:c,pena:int(p.pena,4,1,30),pena0:int(p.pena0,5,1,30),reab:num(p.reab,0,0,100),nec,ap:[5,6,5,5,4].map((m,i)=>int(ap[i],0,0,m)),nv:int(p.nv,0,0,3),tr:(Array.isArray(p.tr)?p.tr:[]).filter(t=>TRACOS[t]).slice(0,2),it:['colher','chave','espeto','celular'].includes(p.it)?p.it:'',tun:num(p.tun,0,0,99)};q.bem=media(q);b.presos.push(q)}
  return b;
}
/* três cópias, com cerca de 10 minutos, 1 hora e 1 dia; mesma regra da Mina */
const IDADE=[6e5,36e5,864e5];
export function gira(velhas,t,s){const c=[...velhas],vence=i=>!c[i]||t-c[i].t>=IDADE[i]||c[i].t>t;if(!vence(0))return velhas;if(c[0]&&vence(1)){if(c[1]&&vence(2))c[2]=c[1];c[1]=c[0]}c[0]={t,s};return c}
