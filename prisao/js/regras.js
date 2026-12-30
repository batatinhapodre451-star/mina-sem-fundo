/* As regras: dinheiro, fila, rotina e crise. Não conhece a tela nem o 3D. */
import{PRISOES,VEL,FASES,NEC,ETAPAS,CHECKIN,MARCOS,BLOCOS,CELAS,CELA,MOBILIA,SONO,EQUIP,TRILHAS,GUARDA,FORCAS,ONIBUS,PROGRAMAS,DE_INICIO,NOMES,CRIMES,MISSOES,vaga,fila,mesa,naCela,ehCela,comprimento}from'./dados.js';
export const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0];
export const OPTS=()=>({notation:'suffix',floatingNumbers:true,batterySaver:false,quality:'auto',fpsLimit:60,masterVolume:.8,musicVolume:.4,sfxVolume:.8,vibration:true,uiScale:1});
const mob=on=>({on,cama:0,vaso:0,janela:0,tv:0});
export const novoJogo=()=>{const et={};for(const e in ETAPAS)if(!ETAPAS[e].ala)et[e]={n:1,v:ETAPAS[e].ini||1};
  return{v:1,pr:0,din:30,total:0,melhor:0,est:0,estT:0,quando:0,foi:0,dias:0,et,celas:2,bl:BLOCOS.map((_,i)=>mob(!i)),g:1,tr:0,eq:0,gr:{colete:0,bota:0,radio:0},agua:0,luz:0,bus:0,enc:0,presos:[],prox:1,pg:{},mis:0,cont:{},opts:OPTS()}};
const filas=()=>Object.fromEntries(Object.keys(ETAPAS).map(e=>[e,[]]));
const novoMomento=()=>({f:0,ft:FASES[0].t,fila:filas(),vg:filas(),sai:[],bus:{e:'longe',t:3,desce:0,sobra:0},crise:null,crT:75,ten:0,paz:0,falha:null,falT:260,renda:0,rT:0,perdeu:{},mesas:new Set(),caminhao:0});
export let S=novoJogo(),R=novoMomento();
export const ouvintes=[];export const aviso=(n,d={})=>{for(const f of ouvintes)f(n,d)};
/* quem estava na prisão ao salvar volta para a própria cela; tensão e crise não atravessam o jogo fechado */
export const poeEstado=n=>{S=n;R=novoMomento();for(const p of S.presos)Object.assign(p,{lug:naCela(p.cela),est:'livre',t:0,et:null,vi:-1,feito:true,ck:0,mesa:null,ferido:0});R.renda=rendaDia()/dia()};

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
export const temSala=s=>DE_INICIO.includes(s)||tem(s);

/* ---------- quanto paga e quanto demora ---------- */
export const marcos=n=>MARCOS.filter(m=>n>=m).length;
export const proxMarco=n=>MARCOS.find(m=>m>n)||Math.floor(n/100+1)*100;
export const antMarco=n=>[...MARCOS].reverse().find(m=>m<=n)||1;
export const MARCOS_ATE=n=>n<MARCOS[MARCOS.length-1];
export const geral=()=>(1+.2*pg('verba'))*PRISOES[S.pr].m;
export const valor=(e,n=S.et[e].n)=>ETAPAS[e].v*(1+.24*(n-1))*2**marcos(n)*geral();
export const tempo=(e,n=S.et[e].n)=>ETAPAS[e].t*(.25+.75*.955**(n-1))/(CHECKIN.includes(e)?1+.05*(S.g-1):1);
/* falta de água ou luz alonga o atendimento */
export const usa=k=>{let u=0;for(const e in S.et)u+=S.et[e].v*ETAPAS[e][k==='agua'?'a':'l'];return Math.ceil(u+S.celas*(k==='agua'?.5:.35))};
export const oferta=(k,n=S[k])=>Math.round((FORCAS[k].base+FORCAS[k].mais*n)*1.07**n);
export const ef=k=>R.falha&&R.falha.k===k?Math.min(.35,oferta(k)/usa(k)):Math.min(1,oferta(k)/usa(k));
export const anda=k=>Math.max(.3,ef(k));
const lento=e=>{const d=ETAPAS[e];return Math.min(d.a?anda('agua'):1,d.l?anda('luz'):1)};
export const demora=(e,n)=>tempo(e,n)/lento(e);
export const somaMob=b=>MOBILIA.reduce((a,m)=>a+S.bl[b][m.id],0);
/* a diária da cela cresce com a mobília; o sono encurta */
export const valorCela=(b,x=somaMob(b))=>SONO.v*1.62**x*(1+.5*b)*geral();
export const tempoSono=(b,x=somaMob(b))=>SONO.t*(.4+.6*.92**x);
export const humor=p=>.6+.8*p.bem/100;
export const bemGeral=()=>S.presos.length?S.presos.reduce((a,p)=>a+p.bem,0)/S.presos.length:70;
export const perigo=()=>1+.4*(Object.keys(S.et).length-6)+.7*(S.bl.filter(b=>b.on).length-1);
export const forca=(g=S.g,t=S.tr,q=S.eq,c=S.gr.colete)=>g*(1+.2*t)*EQUIP[q].f*(1+.15*c);
export const segura=()=>{const f=forca();return 100*f/(f+Math.max(2,S.presos.length)*.24*perigo())};
export const busT=(n=S.bus)=>ONIBUS.t0*.88**n,busN=(n=S.bus)=>ONIBUS.q0+Math.floor(n/2);
/* fase sem lugar pronto passa mais depressa */
export const duracao=f=>f.id==='visita'&&!f.et.some(tem)?14:f.t;
export const dia=()=>FASES.reduce((a,f)=>a+duracao(f),0);

/* ---------- renda média, usada no topo, no jogo fechado e nos prêmios ---------- */
export const atende=(e,T)=>Math.floor(S.et[e].v*Math.max(0,T-9)/(demora(e)+1));
export const faxina=()=>valor('comida')*.4;
export const ENC=12,valorEnc=()=>valor('oficina')*ENC*.5;
export function rendaDia(){
  const P=S.presos.length;if(!P)return 0;const h=S.presos.reduce((a,p)=>a+humor(p),0)/P;let v=0;
  for(const f of FASES){let r=P;if(f.id==='dormir'){for(const p of S.presos)v+=valorCela(p.cela>>3);continue}
    for(const e of ordem(f)){const k=Math.min(r,atende(e,duracao(f)));v+=k*valor(e);if(e==='oficina')v+=k*valorEnc()/ENC;r-=k}if(f.resto==='faxina')v+=r*faxina()}
  const giro=Math.min(P/5.5,busN()*dia()/busT());for(const e of CHECKIN)v+=giro*valor(e);return v*h;
}
export const premio=s=>Math.max(R.renda*s,12);

/* ---------- compras ---------- */
const paga=c=>S.din>=c&&(S.din-=c,true);
export const custoN=(c,r,n)=>c*(r**n-1)/(r-1);
const cN=e=>ETAPAS[e].c*ETAPAS[e].r**(S.et[e].n-1);
export const custoEtapa=(e,k=1)=>custoN(cN(e),ETAPAS[e].r,k);
export const maxEtapa=e=>Math.max(0,Math.floor(Math.log(1+S.din*(ETAPAS[e].r-1)/cN(e))/Math.log(ETAPAS[e].r)+1e-9));
export const custoVaga=e=>S.et[e].v>=ETAPAS[e].vm?Infinity:ETAPAS[e].cv*ETAPAS[e].fv**(S.et[e].v-(ETAPAS[e].ini||1));
export const custoAla=e=>ETAPAS[e].ala;
export const custoCela=()=>CELA.c*CELA.r**(S.celas-2);
export const podeCela=()=>S.celas<CELAS&&S.bl[S.celas>>3].on;
export const podeBloco=b=>!S.bl[b].on&&S.celas>=b*8;
export const custoMob=(b,m)=>{const d=MOBILIA.find(x=>x.id===m),n=S.bl[b][m];return n>=d.nv.length-1?Infinity:d.c*[1,60,9e3,6e5][b]*7**n};
export const custoG=()=>S.g>=GUARDA.max?Infinity:GUARDA.c*GUARDA.r**(S.g-1),custoTr=()=>S.tr>=GUARDA.tm?Infinity:GUARDA.tc*GUARDA.tr**S.tr,custoEq=()=>EQUIP[S.eq+1]?EQUIP[S.eq+1].c:Infinity,custoGr=k=>S.gr[k]>=TRILHAS[k].max?Infinity:TRILHAS[k].c*TRILHAS[k].r**S.gr[k];
export const custoForca=k=>FORCAS[k].c*FORCAS[k].r**S[k],custoBus=()=>S.bus>=ONIBUS.max?Infinity:ONIBUS.c*ONIBUS.r**S.bus;
export function sobe(e,k=1){if(!tem(e)||!(k>=1)||!paga(custoEtapa(e,k)))return false;const a=marcos(S.et[e].n);S.et[e].n+=k;aviso(marcos(S.et[e].n)>a?'marco':'subiu',{e,s:ETAPAS[e].sala});return true}
export function maisVaga(e){if(!tem(e)||!paga(custoVaga(e)))return false;S.et[e].v++;aviso('vaga',{e,s:ETAPAS[e].sala});return true}
export function abreAla(e){if(!ETAPAS[e]||tem(e)||!paga(custoAla(e)))return false;S.et[e]={n:1,v:ETAPAS[e].ini||1};aviso('ala',{e,s:e});return true}
export function abreBloco(b){if(!BLOCOS[b]||!podeBloco(b)||!paga(BLOCOS[b].c))return false;S.bl[b].on=true;S.celas++;aviso('bloco',{b});return true}
export function maisCela(){if(!podeCela()||!paga(custoCela()))return false;S.celas++;aviso('cela',{c:S.celas-1});return true}
export function mobilia(b,m){if(!S.bl[b].on||!paga(custoMob(b,m)))return false;S.bl[b][m]++;aviso('mobilia',{b,m});return true}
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
  BLOCOS.forEach((b,i)=>{if(S.bl[i].on)for(const m of MOBILIA)p('b'+i,custoMob(i,m.id),()=>mobilia(i,m.id));else if(podeBloco(i))p('b'+i,b.c,()=>abreBloco(i),true)});
  if(podeCela())p('b'+(S.celas>>3),custoCela(),maisCela);p('guarda',custoG(),contrata);p('guarda',custoTr(),treina);p('guarda',custoEq(),equipa);for(const k in TRILHAS)p('guarda',custoGr(k),()=>trilha(k));for(const k in FORCAS)if(ef(k)<1||S[k]<30)p(k,custoForca(k),()=>maisForca(k));p('bus',custoBus(),maisBus);return o;
}
export function uparTudo(parte=.2){let n=0;while(n<200){const c=compras().filter(x=>!x.novo&&x.c<=S.din*parte).sort((a,b)=>a.c-b.c)[0];if(!c||!c.f())break;n++}return n}

/* ---------- dinheiro ---------- */
export const ganha=v=>{S.din+=v;S.total+=v};
const conta=(k,n=1)=>{S.cont[k]=(S.cont[k]||0)+n};
function recebe(p,e,v){v*=humor(p);ganha(v);aviso('pagou',{e,v,p})}

/* ---------- presos ---------- */
export const celaLivre=()=>{const o=new Set(S.presos.map(p=>p.cela));for(let i=0;i<S.celas;i++)if(!o.has(i))return i;return-1};
export const livres=()=>S.celas-S.presos.length;
export const media=p=>Object.keys(NEC).reduce((a,k)=>a+p.nec[k],0)/5;
export function chegaPreso(){
  const c=celaLivre();if(c<0)return null;const n=new Set(S.presos.map(p=>p.nome));
  const p={id:S.prox++,nome:um(NOMES.filter(x=>!n.has(x)))||'Zé',crime:um(CRIMES),cela:c,pena:3+Math.random()*5|0,reab:0,nec:{fome:rnd(50,75),hig:rnd(35,60),sono:rnd(55,80),lazer:rnd(45,70),seg:60},bem:60,ferido:0,ap:[Math.random()*6|0,Math.random()*7|0,Math.random()*3|0,Math.random()*6|0],ck:1,est:'',t:0,et:null,vi:-1,feito:false,mesa:null};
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
  if(p.ck||p.est==='crise')return;const f=FASES[R.f];
  if(p.ferido>0&&tem('enf')&&f.id!=='dormir'){entra(p,'enf');return}
  if(f.id==='dormir'){const novo=p.lug.pose!=='dorme';if(p.feito&&!novo){p.est='dorme';p.t=9;return}p.et=null;vaiPara(p,naCela(p.cela,'dorme'),'dorme');p.t+=tempoSono(p.cela>>3);return}
  if(!p.feito&&f.et.length){
    if(p.vez&&tem(p.vez)&&f.et.includes(p.vez)){entra(p,p.vez);return}
    if(f.resto==='faxina'){vaiPara(p,{s:'H1',x:rnd(-16,16),z:rnd(-1,1),rot:rnd(-3,3),pose:'varre'},'faz');p.t+=11;return}
  }
  if(f.id==='sol'){vaiPara(p,{s:'patio',x:rnd(-9,-3),z:rnd(5.4,8.8),rot:rnd(-3,3),pose:'para'},'livre');p.t+=rnd(3,7)}
  else{vaiPara(p,naCela(p.cela),'livre');p.t+=30}
}
function atendido(p,e){
  const d=ETAPAS[e];recebe(p,e,valor(e));for(const k in d.n)p.nec[k]=lim(p.nec[k]+d.n[k]*(1+.012*Math.min(50,S.et[e].n)),0,100);
  if(e==='enf'){p.ferido=0;p.nec.seg=lim(p.nec.seg+20,0,100)}else if(!CHECKIN.includes(e)){if(p.tarde)p.tarde=false;else p.feito=true}
  if(e==='biblio')p.reab+=5;if(e==='visita')p.reab+=2;if(FASES[3].et.includes(e))p.reab+=2.5;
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
    if(!p.ck){const d=p.est==='dorme',q=dt*(d?.45:1);n.fome=Math.max(0,n.fome-.23*q);n.hig=Math.max(0,n.hig-.2*q);n.lazer=Math.max(0,n.lazer-.17*q);if(!d)n.sono=Math.max(0,n.sono-.2*dt)}
    n.seg+=(sg*(p.ferido>0?.6:1)-n.seg)*ks;p.bem=media(p);if(p.ferido>0&&!tem('enf'))p.ferido-=dt;
    if(p.t>0||p.est==='crise'||p.est==='fila')continue;
    if(p.est==='usa')atendido(p,p.et);
    else if(p.est==='dorme'){if(p.feito)continue;const b=p.cela>>3,m=S.bl[b];recebe(p,'cela',valorCela(b));n.sono=lim(n.sono+38+8*m.cama,0,100);n.hig=lim(n.hig+7*m.vaso,0,100);n.lazer=lim(n.lazer+5*m.janela+7*m.tv,0,100);p.feito=true}
    else if(p.est==='faz'){recebe(p,'faxina',faxina());p.feito=true;p.reab+=1;rumo(p)}
    else{larga(p);rumo(p)}
  }
}
/* sirene: quem está no meio de um atendimento termina; o resto muda de lugar */
function sirene(){
  const de=FASES[R.f];R.perdeu={};if(de.et.length&&de.id!=='dormir')for(const p of S.presos)if(p.est==='fila'&&!p.ck&&p.et!=='enf')R.perdeu[p.et]=(R.perdeu[p.et]||0)+1;
  R.f=(R.f+1)%FASES.length;R.ft+=duracao(FASES[R.f]);if(!R.f)amanhece();reparte();
  for(const p of S.presos){p.feito=false;p.tarde=false;if(p.ck||p.est==='crise'||p.et==='enf')continue;if(p.est==='usa'){p.tarde=true;continue}larga(p);rumo(p)}
  aviso('sirene',{f:FASES[R.f],perdeu:R.perdeu});
}
function amanhece(){
  S.dias++;
  for(const p of[...S.presos]){if(p.ck||p.est==='crise')continue;p.pena--;p.reab=Math.min(100,p.reab+(7+p.bem*.16)*(1+.15*pg('escola')));if(p.pena<=0)liberta(p)}
}
export const REAB=60,bonusSaida=()=>Math.max(40,rendaDia()/Math.max(1,S.presos.length)*1.2)*(1+.4*pg('fama'));
function some(p,t,x={}){larga(p);const i=S.presos.indexOf(p);if(i>=0)S.presos.splice(i,1);R.sai.push({p,t,...x})}
function liberta(p){
  const bom=p.reab>=REAB,v=bom?bonusSaida():0;some(p,32,{bom});conta('solto');
  if(bom){ganha(v);const e=p.bem>=80?2:1;S.est+=e;S.estT+=e;conta('reab')}aviso('saiu',{p,bom,v});
}

/* ---------- ônibus ---------- */
function onibus(dt){
  const b=R.bus;b.t-=dt;if(b.t>0)return;
  if(b.e==='longe'){if(S.celas>=CELAS&&livres()<1){b.t=2;return}b.e='vem';b.t=4;aviso('bus')}
  else if(b.e==='vem'){b.e='para';b.desce=Math.min(busN(),livres()+(S.celas<CELAS?2:0));b.t=.6;b.esp=0}
  else if(b.e==='para'){
    if(b.desce>0){if(chegaPreso()){b.desce--;b.t=.8;b.esp=0}else if(b.esp<14){if(!b.esp)aviso('cheio',{n:b.desce});b.esp+=.5;b.t=.5}else{const v=b.desce*CHECKIN.reduce((a,e)=>a+valor(e),0);conta('voltou',b.desce);aviso('voltou',{n:b.desce,v});b.desce=0;b.t=.5}}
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
function arma(k,g,o){const F=vida(k)*(k==='rebeliao'?.6+R.ten/100:1);R.crise={k,g,F,f:F,t:PRAZO[k],ch:(k==='tunel'?9:4)*(1-.22*S.gr.radio),x:o.x,z:o.z,s:o.s,ac:{}};aviso('crise',{k,c:R.crise});return true}
export function comeca(k,quem){
  if(R.crise)return false;const d=S.presos.filter(p=>!p.ck);let g=[],o;
  if(k==='briga'){const l=d.filter(p=>p.est!=='usa'&&p.est!=='dorme'&&p.lug.s!=='rua'),a=um(l);if(!a)return false;const b=l.filter(p=>p!==a).sort((x,y)=>Math.hypot(x.lug.x-a.lug.x,x.lug.z-a.lug.z)-Math.hypot(y.lug.x-a.lug.x,y.lug.z-a.lug.z))[0];if(!b)return false;g=[a,b];o=ehCela(a.lug.s)?{s:'H0',x:lim(a.lug.x,-24,24),z:-16}:{s:a.lug.s,x:a.lug.x,z:a.lug.z}}
  else if(k==='rebeliao'){if(d.length<4)return false;g=[...d].sort((a,b)=>a.bem-b.bem).slice(0,Math.max(4,Math.min(20,d.length*.6|0)));o={s:'H1',x:0,z:0}}
  else{const a=quem||um(k==='tunel'?d.filter(p=>p.est==='dorme'):d);if(!a)return false;g=[a];o=k==='tunel'?naCela(a.cela):{s:'rua',x:rnd(-6,-2),z:12.4}}
  g.forEach((p,i)=>{larga(p);const l={s:o.s,x:o.x,z:o.z,rot:0,pose:k==='tunel'?'cava':k==='fuga'?'corre':'briga'};if(k==='briga'){l.x+=i?.42:-.42;l.rot=i?-Math.PI/2:Math.PI/2}if(k==='rebeliao'){l.pose='protesta';l.x=-8.6+(i%10)*1.9;l.z=i<10?-.75:.75}vaiPara(p,l,'crise')});
  return arma(k,g,o);
}
/* cada toque ajuda; na rebelião há três pedidos, um uso cada */
export function bate(){const c=R.crise;if(!c)return false;c.f-=Math.max(1,c.F*({briga:.14,tunel:.34,fuga:.2,rebeliao:.03}[c.k]));aviso('bate',c);if(c.f<=0)acaba(true);return true}
export const ACOES={reforco:{nome:'Reforço',f:.22},negociar:{nome:'Negociar',f:.16},jato:{nome:"Jato d'água",f:.4}};
export function acao(k){const c=R.crise;if(!c||c.k!=='rebeliao'||c.ac[k]||!ACOES[k]||k==='jato'&&S.eq<5)return false;c.ac[k]=1;c.f-=c.F*(k==='negociar'?.08+.2*bemGeral()/100:ACOES[k].f);aviso('acao',{k,c});if(c.f<=0)acaba(true);return true}
function acaba(venceu){
  const c=R.crise;if(!c)return;R.crise=null;let v=0;const reb=c.k==='rebeliao';
  if(venceu){v=premio({briga:14,tunel:22,fuga:22,rebeliao:70}[c.k]);ganha(v);conta(c.k)}
  R.crT=rnd(65,120)*(.55+bemGeral()/100)*(1.25-R.ten/200)/(1-.12*pg('psico'));
  aviso('fim',{k:c.k,c,venceu,v});
  if(c.k==='tunel'&&!venceu){comeca('fuga',c.g[0]);return}
  c.g.forEach((p,i)=>{if(!S.presos.includes(p))return;
    if(c.k==='fuga'&&!venceu){some(p,18,{corre:true});return}if(reb&&!venceu&&i<3){some(p,32,{trans:true});return}
    p.est='livre';p.t=0;if(c.k==='briga'){p.ferido=60;p.nec.seg=Math.max(0,p.nec.seg-(venceu?8:25))}if(c.k==='fuga'){p.pena++;p.reab=Math.max(0,p.reab-15)}rumo(p)});
  /* passada a rebelião, a turma desabafou */
  if(reb){R.ten=0;R.paz=600;for(const p of S.presos)for(const k in NEC)p.nec[k]=Math.max(p.nec[k],k==='seg'?40:50)}
}
export const RESMUNGO=40,LIMITE=80;
function crises(dt){
  const c=R.crise,n=S.presos.filter(p=>!p.ck).length,a=R.ten,alvo=n<4?0:lim((68-bemGeral())*2.6,0,100);
  R.paz=Math.max(0,R.paz-dt);if(!c)R.ten+=(alvo-R.ten)*(1-Math.exp(-dt/70));if(a<RESMUNGO&&R.ten>=RESMUNGO)aviso('tenso');
  if(c){c.t-=dt;if(c.ch>0)c.ch-=dt;else c.f-=forca()*(c.k==='rebeliao'?.12:.24)*(c.k==='fuga'?1+.4*S.gr.bota:1)*dt;if(c.f<=0)acaba(true);else if(c.t<=0)acaba(false);return}
  if(R.ten>=LIMITE&&n>=8&&!R.paz&&S.cont.solto>0){comeca('rebeliao');return}
  if(n<2||S.foi<300)return;if((R.crT-=dt)<=0){const f=FASES[R.f].id,k=f==='dormir'?n>=5&&Math.random()<.6?'tunel':'':n>=8&&Math.random()<.16?'fuga':'briga';if(!k||!comeca(k))R.crT=5}
}
/* cano estourado e apagão: um toque resolve, ou a manutenção depois de um tempo */
export function pifa(k){if(R.falha)return false;R.falha={k,t:40};aviso('falha',{k});return true}
export function religa(v=premio(15)){const f=R.falha;if(!f)return false;R.falha=null;R.falT=rnd(240,420);if(v){ganha(v);conta('conserto')}aviso('religou',{k:f.k,v});return true}
function falhas(dt){if(R.falha){if((R.falha.t-=dt)<=0)religa(0)}else if(S.total>2500&&(R.falT-=dt)<=0)pifa(Math.random()<.5?'agua':'luz')}

export function tick(dt){
  S.foi+=dt;onibus(dt);R.ft-=dt;if(R.ft<=0)sirene();
  presosTick(dt);etapasTick();crises(dt);falhas(dt);R.caminhao=Math.max(0,R.caminhao-dt);
  for(let i=R.sai.length;i--;)if((R.sai[i].t-=dt)<=0)R.sai.splice(i,1);
  if((R.rT-=dt)<=0){R.rT=1;R.renda=rendaDia()/dia();S.melhor=Math.max(S.melhor,R.renda)}
}
/* ---------- missões, jogo fechado e save ---------- */
export const missao=()=>MISSOES[S.mis]||null;
export const valorMissao=()=>Math.max(R.renda*(S.mis<9?25:60),15+S.mis*6);
export function pegaMissao(){const m=missao();if(!m||!m.ok(S))return false;const v=valorMissao();S.mis++;ganha(v);aviso('missao',{v});return true}
export const horasFora=()=>2+pg('noite'),efFora=()=>.5+.1*pg('plantao');
export function fora(seg){if(!(seg>60))return 0;const v=rendaDia()/dia()*Math.min(seg,horasFora()*3600)*efFora();ganha(v);return v}
export function codifica(){const{presos,...o}=S;return JSON.stringify({...o,quando:Date.now(),presos:presos.map(p=>({id:p.id,nome:p.nome,crime:p.crime,cela:p.cela,pena:p.pena,pena0:p.pena0,reab:+p.reab.toFixed(1),nec:Object.fromEntries(Object.entries(p.nec).map(([k,v])=>[k,Math.round(v)])),ap:p.ap}))})}
export function decodifica(t){
  let o;try{o=JSON.parse(t)}catch(e){return null}if(!o||typeof o!=='object'||o.v!==1||!o.et||typeof o.et!=='object'||!Array.isArray(o.bl))return null;
  const b=novoJogo(),num=(v,d,a=0,z=1e300)=>typeof v==='number'&&Number.isFinite(v)?lim(v,a,z):d,int=(v,d,a,z)=>Math.floor(num(v,d,a,z)),ob=x=>x&&typeof x==='object'?x:{},txt=(x,d)=>typeof x==='string'?x.slice(0,60).replace(/[<>&"]/g,''):d;
  for(const k of['din','total','melhor','foi','quando'])b[k]=num(o[k],b[k]);for(const k of['est','estT','dias'])b[k]=int(o[k],0,0,1e9);b.pr=int(o.pr,0,0,PRISOES.length-1);b.enc=int(o.enc,0,0,ENC-1);
  for(const e in ETAPAS){const q=o.et[e];if(q&&typeof q==='object')b.et[e]={n:int(q.n,1,1,5000),v:int(q.v,ETAPAS[e].ini||1,ETAPAS[e].ini||1,ETAPAS[e].vm)}}
  BLOCOS.forEach((_,i)=>{const q=ob(o.bl[i]);b.bl[i].on=!i||(!!q.on&&b.bl[i-1].on);for(const m of MOBILIA)b.bl[i][m.id]=int(q[m.id],0,0,m.nv.length-1)});
  const on=b.bl.filter(x=>x.on).length;b.celas=int(o.celas,2,on>1?(on-1)*8+1:2,on*8);
  b.g=int(o.g,1,1,GUARDA.max);b.tr=int(o.tr,0,0,GUARDA.tm);b.eq=int(o.eq,0,0,EQUIP.length-1);for(const k in TRILHAS)b.gr[k]=int(ob(o.gr)[k],0,0,TRILHAS[k].max);b.agua=int(o.agua,0,0,60);b.luz=int(o.luz,0,0,60);b.bus=int(o.bus,0,0,ONIBUS.max);b.mis=int(o.mis,0,0,MISSOES.length);
  for(const p of PROGRAMAS){const n=int(ob(o.pg)[p.id],0,0,p.max);if(n)b.pg[p.id]=n}for(const[k,v]of Object.entries(ob(o.cont)))if(/^[a-z]+$/.test(k)&&Number.isFinite(v))b.cont[k]=v;
  const op=ob(o.opts);for(const k in b.opts)if(typeof op[k]===typeof b.opts[k])b.opts[k]=op[k];
  const usa=new Set();for(const p of Array.isArray(o.presos)?o.presos:[]){const c=int(ob(p).cela,-1,-1,99);if(c<0||c>=b.celas||usa.has(c))continue;usa.add(c);const nec={};for(const k in NEC)nec[k]=num(ob(p.nec)[k],60,0,100);const ap=Array.isArray(p.ap)?p.ap:[];
    const q={id:b.prox++,nome:txt(p.nome,'Zé'),crime:txt(p.crime,CRIMES[0]),cela:c,pena:int(p.pena,4,1,30),pena0:int(p.pena0,5,1,30),reab:num(p.reab,0,0,100),nec,ap:[5,6,2,5].map((m,i)=>int(ap[i],0,0,m))};q.bem=media(q);b.presos.push(q)}
  return b;
}
/* três cópias, com cerca de 10 minutos, 1 hora e 1 dia; mesma regra da Mina */
const IDADE=[6e5,36e5,864e5];
export function gira(velhas,t,s){const c=[...velhas],vence=i=>!c[i]||t-c[i].t>=IDADE[i]||c[i].t>t;if(!vence(0))return velhas;if(c[0]&&vence(1)){if(c[1]&&vence(2))c[2]=c[1];c[1]=c[0]}c[0]={t,s};return c}
