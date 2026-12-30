/* Regras do jogo, sem tela nem som: rodam também no Node para teste e simulação. */
const VERSAO=1,TMIN=.75,FILA0=3;
const novoJogo=()=>({v:VERSAO,money:0,cidTot:0,total:0,cid:0,prod:PROD.map((p,i)=>({l:i?0:1,c:0})),up:{},func:{},perk:{},est:0,
  raros:{},conq:{},franq:[],mis:[],misN:0,cup:0,carga:0,tut:0,dia:'',seq:0,quando:0,
  stat:{serv:0,perf:0,moedas:0,niveis:0,picos:0,encs:0,comboMax:0,pombos:0,fisc:0,franq:0,foi:0},
  opts:{som:.8,mus:.5,vib:true}});
/* coisas de momento: não são salvas */
const novoMomento=()=>({fila:[],est:PROD.map(()=>({t:-1,n:0,p:0,errou:false,d:1})),combo:0,comboT:0,pico:0,fama:0,ev:null,evT:75,enc:null,encT:50,moedas:[],
  chega:.5,garT:0,renda:0,balde:0,baldeT:0,autoR:0,id:1});
let S=novoJogo(),R=novoMomento();
const ouvintes=[];const aviso=(n,d={})=>{for(const f of ouvintes)f(n,d)};
const rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0],lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const nv=(o,id)=>S[o][id]||0;

/* ---------- números ---------- */
const ESC=['','mil','mi','bi','tri','qua','qui','sex','set','oct','non','dec'];
function fmt(n){
  if(n<1e3)return n<10&&n%1?n.toFixed(1).replace('.',','):String(Math.floor(n));
  const e=Math.min(ESC.length-1,Math.floor(Math.log10(n)/3+1e-9)),v=n/10**(e*3);
  if(v>=1e3)return n.toExponential(2).replace('.',',').replace('e+','e');
  const c=v<10?2:v<100?1:0,f=10**c;return(Math.floor(v*f+1e-9)/f).toFixed(c).replace('.',',')+' '+ESC[e];
}
const din=n=>'R$ '+fmt(n);

/* ---------- valores ---------- */
const cidade=()=>CID[S.cid%CID.length],regra=i=>S.cid%CID.length===i,volta=()=>Math.floor(S.cid/CID.length)+1;
const METAS=[15e6,4e8,8e9,1.2e11,1.3e12,1e13,6e13,2.5e14];
const meta=(k=S.cid)=>METAS[k]||METAS[7]*Math.pow(3,k-7);
const marcos=l=>MARCOS.filter(m=>l>=m).length+Math.max(0,Math.floor((l-500)/100));
const proxMarco=l=>MARCOS.find(m=>m>l)||Math.floor(l/100+1)*100;
const lote=i=>{const l=S.prod[i].l;return 1+(l>=25)+(l>=75)+(l>=150)+(l>=300)};
const nivRaro=id=>{const n=S.raros[id]||0;return(n>=1)+(n>=5)+(n>=15)};
const colecao=()=>RARO.reduce((a,r)=>a+nivRaro(r.id),0);
const bonusFranq=()=>S.franq.reduce((a,f)=>a+.1*(f.l-1),0);
const lucro=()=>(1+.3*nv('perk','receita'))*Math.pow(1.6,S.franq.length)*(1+bonusFranq())*(1+.05*colecao())*(1+.03*Object.keys(S.conq).length)*Math.pow(1.15,nv('up','molho'));
const valor=(i,l=S.prod[i].l)=>PROD[i].base*(l?1+.2*(l-1):0)*Math.pow(2,marcos(l))*(cidade().esp===i?2:1)*lucro();
const CN=26;
const custoNiv=(i,n=1)=>{const l=S.prod[i].l;if(!l)return PROD[i].custo;const g=1.15;return PROD[i].base*CN*Math.pow(g,l-1)*(Math.pow(g,n)-1)/(g-1)};
const maxNiv=i=>{const l=S.prod[i].l;if(!l)return S.money>=PROD[i].custo?1:0;const g=1.15;return Math.max(0,Math.floor(Math.log(S.money*(g-1)/(PROD[i].base*CN*Math.pow(g,l-1))+1)/Math.log(g)+1e-9))};
const custoCoz=i=>[250,1200,9e3,9e4,1e6,12e6,15e7,2e9][i];
const custo=(lista,o,id)=>{const d=lista.find(x=>x.id===id);return Math.ceil(d.custo*Math.pow(d.f,nv(o,id)))};
const tempo=i=>PROD[i].t/(1+.1*nv('up','chapa'))/(1+.08*nv('perk','fogo'))/(R.pico>0?2:1);
/* passou do mínimo, o que sobra de velocidade vira quantidade */
const preparo=i=>{const t=tempo(i);return t>=TMIN?{t,n:lote(i)}:{t:TMIN,n:Math.round(lote(i)*TMIN/t)}};
const cabe=()=>5+2*nv('up','bandeja');
const lugares=()=>FILA0+nv('up','balcao');
const ritmo=()=>(1+.12*nv('up','letreiro'))*(1+.08*nv('perk','fama'))*(regra(0)?1.2:1)*(R.pico>0?3:1)*(R.fama>0?2:1)*(R.ev&&R.ev.k==='jogo'?1.5:1)*(S.stat.serv<6?.7:1);
const intervalo=()=>Math.max(.28,3/ritmo());
const paciencia=()=>(S.stat.serv<8?45:24)*(1+.12*nv('up','banco'))*(regra(2)?1.4:1);
const faixa=()=>.24+.04*nv('perk','ponto');
const comboTempo=()=>6*(regra(3)?1.6:1);
const comboX=()=>1+Math.min(100,R.combo)*.02;
const garcomT=()=>{const l=nv('func','garcom');return l?2.4*Math.pow(.78,l-1):Infinity};
const picoDur=()=>15+3*nv('perk','pico');
const chanceRaro=()=>.018*(1+.2*nv('perk','ima'))*(regra(5)?2:1);
const abertos=()=>PROD.map((_,i)=>i).filter(i=>S.prod[i].l>0);
const nivelLoja=()=>{const n=abertos().length+S.cid;return n<3?0:n<5?1:n<8?2:3};
/* quanto as recompensas valem: segundos da renda atual */
const premio=s=>Math.max(R.renda*s,valor(0)*s*.4);

/* ---------- dinheiro ---------- */
function ganha(v,conta=true){S.money+=v;S.cidTot+=v;S.total+=v;if(conta)R.balde+=v;}
function paga(c){if(!(S.money>=c))return false;S.money-=c;return true}
function carrega(n){if(R.pico>0)return;const a=S.carga;S.carga=Math.min(100,S.carga+n*(regra(4)?1.6:1));if(a<100&&S.carga>=100)aviso('pronto')}
function subirCombo(){R.combo++;R.comboT=comboTempo();S.stat.comboMax=Math.max(S.stat.comboMax,R.combo);if(R.combo%10===0)aviso('combo',{n:R.combo})}

/* ---------- cozinha ---------- */
const prontos=i=>R.est[i].n+R.est[i].p;
function comeca(i){const e=R.est[i],p=preparo(i);e.t=0;e.d=p.t;e.q=p.n;e.errou=false}
function termina(i,perf){const e=R.est[i];e.t=-1;e[perf?'p':'n']+=e.q;aviso('saiu',{i,q:e.q,perf})}
/* toque na estação: começa, acerta a faixa ou se adianta */
function toca(i){
  if(!S.prod[i]||!S.prod[i].l)return'fechada';
  const e=R.est[i];
  if(e.t<0){if(prontos(i)>=cabe()){aviso('cheia',{i});return'cheia'}comeca(i);aviso('chia',{i});return'comecou'}
  const k=e.t/e.d;
  if(k>=1-faixa()&&!e.errou){termina(i,true);S.stat.perf++;carrega(2);R.comboT=Math.max(R.comboT,comboTempo()*.7);aviso('perfeito',{i});return'perfeito'}
  if(e.t<.22)return'calma';
  if(!e.errou){e.errou=true;aviso('cedo',{i})}
  return'cedo';
}

/* ---------- fila ---------- */
function pedido(raro){
  const ab=abertos(),pesos=ab.map((_,k)=>Math.pow(1.35,k)),it=[];
  const tira=()=>{let r=Math.random()*pesos.reduce((a,b)=>a+b,0);for(let k=0;k<ab.length;k++){r-=pesos[k];if(r<=0)return ab[k]}return ab[ab.length-1]};
  const tipos=S.stat.serv<3?1:Math.random()<.45&&ab.length>1?2:1;
  while(it.length<tipos){const i=tira();if(!it.some(x=>x.i===i))it.push({i,n:1,ok:0})}
  if(S.stat.serv>=3)for(const x of it){if(Math.random()<.35)x.n++;if(R.ev&&R.ev.k==='jogo')x.n++}
  if(regra(6))it[0].n++;
  if(raro)it[0].n++;
  return it;
}
function chegou(forca){
  let raro=forca||null;
  if(!raro&&S.stat.serv>12&&!R.fila.some(c=>c.raro)&&Math.random()<chanceRaro()){
    /* os que faltam têm preferência */
    const q=S.cid*2+4,pool=RARO.slice(0,Math.min(RARO.length,q)),falta=pool.filter(r=>!S.raros[r.id]);
    raro=(falta.length&&Math.random()<.6?um(falta):um(pool)).id;
  }
  const p=paciencia()*(raro?1.2:1),usados=new Set(R.fila.map(c=>c.lugar));let l=0;while(usados.has(l))l++;
  const c={id:R.id++,lugar:l,it:pedido(raro),pac:p,max:p,raro,cara:Math.random()*1e9|0,nasc:0,val:0,ouro:0,jogo:!!(R.ev&&R.ev.k==='jogo')};
  R.fila.push(c);aviso(raro?'raro':'chegou',{c});return c;
}
const falta=c=>c.it.filter(x=>x.ok<x.n);
const podeServir=c=>falta(c).some(x=>prontos(x.i)>0);
const completaria=c=>falta(c).every(x=>prontos(x.i)>=x.n-x.ok);
/* mao=true quando foi o jogador */
function serve(c,mao){
  if(!c||!R.fila.includes(c))return false;
  let deu=0;
  for(const x of falta(c)){const e=R.est[x.i];while(x.ok<x.n&&prontos(x.i)>0){const o=e.p>0;e[o?'p':'n']--;x.ok++;deu++;const v=valor(x.i)*(o?2:1);c.val+=v;if(o)c.ouro++}}
  if(!deu){if(mao)aviso('nada',{c});return false}
  if(falta(c).length){aviso('parte',{c});c.pac=Math.min(c.max,c.pac+c.max*.15);return true}
  if(mao){subirCombo();carrega(5)}else carrega(1.2);
  const k=c.pac/c.max,x=(c.raro?5:1)*(R.pico>0?2:1)*(R.fama>0?1.5:1)*(mao?comboX():1),v=c.val*x;
  ganha(v);if(!mao)R.balAuto=(R.balAuto||0)+v;
  S.stat.serv++;
  const g=v*.35*k*(1+.25*nv('up','caixinha'))*(regra(1)?1.6:1);
  if(g>0&&k>.25)moeda(g,c.lugar);
  if(c.raro){const antes=nivRaro(c.raro);S.raros[c.raro]=(S.raros[c.raro]||0)+1;aviso('colecao',{id:c.raro,novo:!antes,subiu:nivRaro(c.raro)>antes})}
  R.fila.splice(R.fila.indexOf(c),1);
  if(R.ev&&R.ev.k==='filma'&&--R.ev.n<=0){R.fama=30;R.ev=null;aviso('evfim',{k:'filma',ok:true})}
  aviso('servido',{c,v,mao});return true;
}
const melhorServir=()=>R.fila.filter(completaria).sort((a,b)=>a.pac-b.pac)[0]||null;

/* ---------- gorjeta ---------- */
function moeda(v,lugar){
  if(R.moedas.length>=14){R.moedas[0].v+=v;return}
  R.moedas.push({id:R.id++,v,x:((lugar+.5)/lugares())+rnd(-.05,.05),y:Math.random(),t:14,nasc:0});
}
function recolhe(m,mao=true){const k=R.moedas.indexOf(m);if(k<0)return;R.moedas.splice(k,1);ganha(m.v);if(mao)S.stat.moedas++;aviso('moeda',{m,mao})}

/* ---------- pico, encomenda e acontecimentos ---------- */
function pico(){if(S.carga<100||R.pico>0)return false;S.carga=0;R.pico=picoDur();S.stat.picos++;R.fila.forEach(c=>c.pac=c.max);aviso('pico');return true}
function novaEnc(){const ab=abertos(),i=ab[Math.max(0,ab.length-1-(Math.random()*3|0))],n=Math.min(40,4+2*lote(i)+(Math.random()*3|0));
  R.enc={i,n,ok:0,t:50,max:50,v:0};aviso('enc')}
function mandaEnc(){
  const c=R.enc;if(!c)return false;const e=R.est[c.i];let d=0;
  while(c.ok<c.n&&prontos(c.i)>0){const o=e.p>0;e[o?'p':'n']--;c.ok++;d++;c.v+=valor(c.i)*(o?2:1)}
  if(!d){aviso('nadaEnc',{i:c.i});return false}
  if(c.ok>=c.n){const v=c.v*3*(regra(7)?2:1);ganha(v);S.stat.encs++;carrega(15);R.enc=null;R.encT=rnd(55,85);aviso('encOk',{v})}else aviso('encMais');
  return true;
}
const EVS=['fiscal','moedas','filma','jogo','pombo'];
function comecaEv(k){
  k=k||um(EVS.filter(x=>x!==R.ultEv));R.ultEv=k;
  R.ev=k==='fiscal'?{k,t:10,s:Array.from({length:6},(_,j)=>({x:(j+rnd(.25,.75))/6,y:rnd(.12,.88),ok:false,g:Math.random()*9}))}:
    k==='moedas'?{k,t:11,c:[],p:0,n:0}:k==='filma'?{k,t:22,n:6}:k==='jogo'?{k,t:28}:{k,t:7,x:-.1,y:rnd(.2,.5),d:Math.random()<.5?1:-1};
  aviso('ev',{k});
}
function limpa(j){const e=R.ev;if(!e||e.k!=='fiscal'||!e.s[j]||e.s[j].ok)return;e.s[j].ok=true;aviso('limpou',{j});
  if(e.s.every(s=>s.ok)){const v=premio(25);ganha(v,false);S.stat.fisc++;R.ev=null;aviso('evfim',{k:'fiscal',ok:true,v})}}
function pegaChuva(c){const e=R.ev;if(!e||e.k!=='moedas'||c.pego)return;c.pego=true;e.n++;S.stat.moedas++;const v=premio(1.2);ganha(v,false);aviso('moeda',{m:null,v,c,mao:true})}
function xo(){const e=R.ev;if(!e||e.k!=='pombo')return;const v=premio(10);ganha(v,false);S.stat.pombos++;R.ev=null;aviso('evfim',{k:'pombo',ok:true,v})}
function tickEv(dt){
  const e=R.ev;if(!e){R.evT-=dt;if(R.evT<=0&&S.stat.serv>25){R.evT=rnd(60,95);comecaEv()}return}
  e.t-=dt;
  if(e.k==='moedas'){e.p-=dt;if(e.p<=0&&e.t>2){e.p=.32;e.c.push({x:rnd(.06,.94),y:-.05,v:rnd(.28,.45),g:Math.random()*6})}for(const c of e.c)c.y+=c.v*dt;e.c=e.c.filter(c=>!c.pego&&c.y<1.05)}
  if(e.k==='pombo')e.x+=dt*.17;
  if(e.t>0)return;
  R.ev=null;
  if(e.k==='fiscal'){R.combo=0;R.fila.forEach(c=>c.pac*=.5);aviso('evfim',{k:e.k,ok:false})}
  else if(e.k==='pombo'){const i=abertos().find(i=>prontos(i)>0);if(i!=null){const s=R.est[i];s.n>0?s.n--:s.p--}aviso('evfim',{k:e.k,ok:false})}
  else aviso('evfim',{k:e.k,ok:e.k!=='filma'});
}

/* ---------- compras ---------- */
function compra(i,n=1){
  if(!S.prod[i])return false;
  const novo=!S.prod[i].l;if(novo)n=1;
  if(n==='max')n=maxNiv(i);if(n==='marco')n=proxMarco(S.prod[i].l)-S.prod[i].l;
  if(!(n>=1)||!paga(custoNiv(i,n)))return false;
  const a=marcos(S.prod[i].l);S.prod[i].l+=n;S.stat.niveis+=n;
  if(novo&&i<nv('perk','fiel'))S.prod[i].c=1;
  aviso(novo?'abriu':marcos(S.prod[i].l)>a?'marco':'comprou',{i});return true;
}
function cozinheiro(i){if(!S.prod[i].l||S.prod[i].c||!paga(custoCoz(i)))return false;S.prod[i].c=1;aviso('contratou',{i});return true}
function melhora(lista,o,id){
  const d=lista.find(x=>x.id===id);if(!d||nv(o,id)>=d.max)return false;
  const c=custo(lista,o,id);
  if(o==='perk'){if(S.est<c)return false;S.est-=c}else if(!paga(c))return false;
  S[o][id]=nv(o,id)+1;aviso(o==='func'?'contratou':'comprou',{id});
  if(id==='fiel')for(let i=0;i<nv('perk','fiel');i++)if(S.prod[i].l)S.prod[i].c=1;
  return true;
}

/* ---------- franquia ---------- */
const estrelas=()=>S.cidTot<meta()?0:Math.floor((6+2*S.cid)*(1+.5*Math.log10(S.cidTot/meta())));
const capital=()=>{const n=nv('perk','capital');return n?120*Math.pow(6,n-1):0};
function franquia(){
  const e=estrelas();if(!e)return false;
  S.est+=e;S.franq.push({c:S.cid,l:1,t:0});S.stat.franq++;S.cid++;
  S.money=0;S.cidTot=0;S.up={};S.func={};S.carga=0;S.prod=PROD.map((p,i)=>({l:i?0:1,c:i<nv('perk','fiel')&&!i?1:0}));
  R=novoMomento();S.money=capital();aviso('franquia',{e});return true;
}
const ROY=480;
const custoFranq=f=>2+Math.floor(1.5*f.l*f.l);
const royalty=f=>premio(30)*(1+.25*(f.l-1));
function recolheRoy(j){const f=S.franq[j];if(!f||f.t<ROY)return 0;const v=royalty(f);f.t=0;ganha(v,false);aviso('royalty',{v});return v}
function subirFranq(j){const f=S.franq[j];if(!f||f.l>=10||S.est<custoFranq(f))return false;S.est-=custoFranq(f);f.l++;aviso('comprou',{});return true}

/* ---------- missões, cupons e conquistas ---------- */
function novaMissao(){const u=S.mis.map(m=>m.k),ops=MISS.filter(m=>!u.includes(m.k)&&(S.misN>2||['serv','perf','niveis'].includes(m.k)));const m=um(ops);S.misN++;return{k:m.k,n:m.n(Math.floor(S.misN/3)),de:S.stat[m.k]}}
const progMis=m=>Math.min(m.n,S.stat[m.k]-m.de),textoMis=m=>MISS.find(x=>x.k===m.k).txt(m.n);
function missoes(){while(S.mis.length<3)S.mis.push(novaMissao())}
function pegaMis(j){const m=S.mis[j];if(!m||progMis(m)<m.n)return false;const v=premio(20);ganha(v,false);S.cup++;S.mis.splice(j,1);S.mis.splice(j,0,novaMissao());aviso('missao',{v});return true}
const PREMIOS=[{k:'din1',p:34,nome:'1 minuto de caixa'},{k:'din2',p:20,nome:'4 minutos de caixa'},{k:'pico',p:18,nome:'Hora do Pico carregada'},{k:'raro',p:16,nome:'Freguês raro a caminho'},{k:'est',p:12,nome:'2 estrelas'}];
function raspa(){
  if(S.cup<3)return null;S.cup-=3;let r=Math.random()*100;const p=PREMIOS.find(x=>(r-=x.p)<0)||PREMIOS[0];let v=0;
  if(p.k==='din1')ganha(v=premio(60),false);if(p.k==='din2')ganha(v=premio(240),false);
  if(p.k==='pico')S.carga=100;if(p.k==='est')S.est+=2;
  if(p.k==='raro'){const f=RARO.filter(x=>!S.raros[x.id]);chegou((f.length?f[0]:um(RARO)).id)}
  return{k:p.k,nome:p.nome,v};
}
function conquistas(){for(const c of CONQ)if(!S.conq[c.id]&&S.stat[c.k]>=c.n){S.conq[c.id]=1;aviso('conquista',{c})}}
const hoje=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function presente(){const h=hoje();if(S.dia===h)return false;const o=new Date();o.setDate(o.getDate()-1);const ontem=`${o.getFullYear()}-${o.getMonth()+1}-${o.getDate()}`;
  S.seq=S.dia===ontem?S.seq+1:1;S.dia=h;const c=Math.min(6,2+S.seq);S.cup+=c;aviso('presente',{c});return c}

/* ---------- com o jogo fechado ---------- */
/* renda que a equipe faz sem ninguém tocar em nada */
function rendaAuto(){
  if(!nv('func','garcom'))return 0;
  const ab=abertos(),w=ab.map((_,k)=>Math.pow(1.35,k)),t=w.reduce((a,b)=>a+b,0);let v=0,ok=0;
  ab.forEach((i,k)=>{if(S.prod[i].c){v+=w[k]/t*valor(i)*1.9;ok+=w[k]/t}});
  const lixo=R.pico;R.pico=0;const r=Math.min(1/intervalo(),1/garcomT())*v*ok;R.pico=lixo;return r;
}
const horasFora=()=>4+2*nv('perk','noite');
function fora(seg){seg=lim(seg,0,horasFora()*3600);for(const f of S.franq)f.t=Math.min(ROY,f.t+seg);if(seg<60)return 0;const v=rendaAuto()*seg*.5;ganha(v,false);return v}

/* ---------- relógio ---------- */
function tick(dt){
  S.stat.foi+=dt;
  if(R.pico>0){R.pico-=dt;if(R.pico<=0){R.pico=0;aviso('picofim')}}
  if(R.fama>0)R.fama=Math.max(0,R.fama-dt);
  if(R.comboT>0){R.comboT-=dt;if(R.comboT<=0){if(R.combo>=10)aviso('comboFim',{n:R.combo});R.combo=0}}
  for(let i=0;i<PROD.length;i++){const p=S.prod[i],e=R.est[i];if(!p.l)continue;
    if(e.t<0&&p.c&&prontos(i)<cabe())comeca(i);
    if(e.t>=0){e.t+=dt;if(e.t>=e.d)termina(i,false)}}
  R.chega-=dt;if(R.chega<=0){if(R.fila.length<lugares()){chegou();R.chega=intervalo()*rnd(.8,1.2)}else R.chega=.15}
  for(const c of[...R.fila]){c.nasc+=dt;if(c.nasc<.5)continue;c.pac-=dt*(R.pico>0?.6:1);if(c.pac<=0){R.fila.splice(R.fila.indexOf(c),1);if(R.combo>0){R.combo=Math.floor(R.combo/2)}aviso('embora',{c})}}
  R.garT-=dt;if(R.garT<=0&&nv('func','garcom')){const c=melhorServir()||(R.fila.length>=lugares()?R.fila.find(podeServir):null);if(c&&c.nasc>.6){serve(c,false);R.garT=garcomT()/(R.pico>0?2:1)}}
  for(const m of[...R.moedas]){m.nasc+=dt;m.t-=dt;if(nv('func','caixa')&&m.nasc>1.1)recolhe(m,false);else if(m.t<=0){m.v*=.5;recolhe(m,false)}}
  if(nv('func','locutor')&&S.carga>=100)pico();
  if(R.enc){R.enc.t-=dt;if(nv('func','motoboy')&&prontos(R.enc.i)>1&&Math.random()<dt*2)mandaEnc();if(R.enc&&R.enc.t<=0){R.enc=null;R.encT=rnd(45,75);aviso('encFoi')}}
  else{R.encT-=dt;if(R.encT<=0&&S.stat.serv>18)novaEnc()}
  tickEv(dt);
  for(let j=0;j<S.franq.length;j++){const f=S.franq[j];if(f.t<ROY){f.t=Math.min(ROY,f.t+dt)}else if(nv('perk','geral'))recolheRoy(j)}
  R.baldeT+=dt;if(R.baldeT>=1){const k=R.renda?.05:.1;R.renda+=(R.balde/R.baldeT-R.renda)*k;R.balde=0;R.baldeT=0;conquistas();missoes()}
}

/* ---------- salvamento ---------- */
const codifica=()=>{S.quando=Date.now();return JSON.stringify(S)};
/* aceita só o que faz sentido; o resto volta ao padrão */
function decodifica(txt){
  let o;try{o=JSON.parse(txt)}catch(e){return null}
  if(!o||typeof o!=='object'||!Array.isArray(o.prod)||typeof o.stat!=='object')return null;
  const b=novoJogo(),num=(v,d,min=0,max=1e300)=>Number.isFinite(v)?lim(v,min,max):d;
  for(const k of['money','cidTot','total','est','misN','cup','carga','tut','seq','quando'])b[k]=num(o[k],b[k]);
  b.cid=Math.floor(num(o.cid,0,0,200));b.carga=Math.min(100,b.carga);b.dia=typeof o.dia==='string'?o.dia.slice(0,12):'';
  b.prod=PROD.map((_,i)=>{const p=o.prod[i]||{};return{l:Math.floor(num(p.l,i?0:1,i?0:1,5e3)),c:p.c?1:0}});
  for(const[k,l]of[['up',MELH],['func',FUNC],['perk',PERK]])for(const d of l){const n=Math.floor(num((o[k]||{})[d.id],0,0,d.max));if(n)b[k][d.id]=n}
  for(const r of RARO){const n=Math.floor(num((o.raros||{})[r.id],0));if(n)b.raros[r.id]=n}
  for(const c of CONQ)if((o.conq||{})[c.id])b.conq[c.id]=1;
  for(const k in b.stat)b.stat[k]=num(o.stat[k],0);
  if(Array.isArray(o.franq))b.franq=o.franq.slice(0,200).filter(f=>f&&Number.isFinite(f.c)).map(f=>({c:Math.floor(num(f.c,0,0,200)),l:Math.floor(num(f.l,1,1,10)),t:num(f.t,0,0,ROY)}));
  if(Array.isArray(o.mis))b.mis=o.mis.slice(0,3).filter(m=>m&&MISS.some(x=>x.k===m.k)&&m.n>0).map(m=>({k:m.k,n:Math.floor(num(m.n,1,1,1e4)),de:num(m.de,0)}));
  if(o.opts)b.opts={som:num(o.opts.som,.8,0,1),mus:num(o.opts.mus,.5,0,1),vib:o.opts.vib!==false};
  return b;
}
