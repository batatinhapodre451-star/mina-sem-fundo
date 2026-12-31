// Vida nova (lojas dos ex-presos) e Diário. Uso: node prisao/ferramentas/testar-mercado.mjs
import*as Q from'../js/regras.js';import*as Eg from'../js/egressos.js';import*as Jo from'../js/jornal.js';import{ETAPAS,NOMES}from'../js/dados.js';
Q.relogio.on=false;let c=0,x=0;const ok=(n,v,d='')=>{v?c++:x++;console.log(v?'ok  ':'ERRO',n,d)},S=()=>Q.S,volta=()=>Q.decodifica(Q.codifica());
let sem=7;Math.random=()=>{sem=(sem+0x6D2B79F5)|0;let t=Math.imul(sem^sem>>>15,1|sem);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const H={lin:(...a)=>a.join('|'),bt:(a,t,o)=>`[${a} ${o?'':'disabled'}]`,ic:()=>'',barra:()=>'',ok:t=>t,rosto:()=>''},novo=(reab,mais={})=>{const n=Q.novoJogo();n.cont.reab=reab;Object.assign(n,mais);Q.poeEstado(n)};
/* save da 3.3.0: sem as chaves novas */
const velho=reab=>{novo(reab);const o=JSON.parse(Q.codifica());delete o.eg;delete o.jn;Q.poeEstado(Q.decodifica(JSON.stringify(o)))};

/* ---------- quando aparece ---------- */
velho(0);ok('0 reabilitados: não aparece nada',!Eg.pedido()&&!Eg.mostra()&&Eg.linha(H)==='');
velho(12);ok('12 reabilitados: uma proposta, de graça',!!Eg.pedido()&&Eg.custo()===0&&S().eg.p.o.length===2);
{const p=JSON.stringify(S().eg.p);Q.poeEstado(volta());ok('a proposta espera igual depois de salvar e abrir',JSON.stringify(Eg.pedido())===p&&Eg.custo()===0)}
{const k=S().eg.p.o[0];ok('abre sem gastar estrela',Eg.abre(k)&&S().est===0&&S().eg.l[k].n===1&&!Eg.pedido());ok('a segunda já custa 4 estrelas',Eg.custo()===4)}
novo(5);ok('jogo novo com 5: a primeira custa 4 estrelas',!!Eg.pedido()&&Eg.custo()===4);
velho(300);S().est=20;{let n=0;const nomes=new Set();while(Eg.pedido()&&n<9){const p=Eg.pedido();nomes.add(p.d);if(!Eg.abre(p.o[p.o.length-1]))break;n++}ok('300 reabilitados: abre as seis em sequência',n===6&&Eg.quantas()===6&&S().est===0&&nomes.size===6,`${n} lojas, 1 grátis e 5 de 4 estrelas`)}

/* ---------- preço, saldo e toque duplo ---------- */
S().gem=1000;for(const k in Eg.LOJAS){Eg.sobe(k,2);Eg.sobe(k,2)}ok('toque duplo no nível 2 cobra uma vez só',S().gem===1000-6*60&&Object.values(S().eg.l).every(q=>q.n===2),`${S().gem} gemas`);
S().gem=149;ok('149 gemas não pagam o nível 3',!Eg.sobe('padaria',3)&&S().gem===149&&/rua:padaria\.3 disabled/.test(Eg.telaRua(H)));
S().gem=1000;for(const k in Eg.LOJAS)Eg.sobe(k,3);ok('as seis no nível 3',S().gem===100&&!Eg.sobe('padaria',4)&&S().gem===100);
{const J=()=>JSON.stringify(Object.keys(Eg.LOJAS).map(k=>S().eg.l[k])),a=J();Q.poeEstado(volta());ok('lojas iguais depois de salvar e abrir',J()===a);S().total=1e30;const n=Q.inaugura(S().un>0?'colonia':'');if(n){Q.poeEstado(n);Q.poeEstado(volta())}ok('lojas vão para o próximo presídio',!!n&&J()===a)}
velho(300);{const g=S().presos;S().presos=NOMES.map(nome=>({nome}));const d=new Set();S().est=99;for(let i=0;i<6;i++){const p=Eg.pedido();d.add(p.d);Eg.abre(p.o[0])}ok('prisão cheia: as seis lojas têm seis donos diferentes',d.size===6,[...d].join());S().presos=g}
novo(5,{est:3});{const p=Eg.pedido();ok('sem 4 estrelas não abre nem cobra',!Eg.abre(p.o[0])&&S().est===3&&/disabled/.test(Eg.proposta(H)));S().est=8;Eg.abre(p.o[0]);Eg.abre(p.o[0]);Eg.abre(p.o[1]);ok('toque duplo na proposta cobra uma vez só',S().est===4&&Eg.quantas()===1)}

/* ---------- efeitos ---------- */
{novo(300);const s=S();for(const e of['oeste','oficina','plantacao','cozinha'])s.et[e]={n:5,v:2};const a={},ve=()=>Object.fromEntries(Object.keys(s.et).map(e=>[e,Q.valor(e)])),b0=Q.busT(),antes=ve(),e0=Q.valorEnc();for(const k in Eg.LOJAS)s.eg.l[k]={n:3,d:'Zé'};const d=ve();for(const e in d)a[e]=+(d[e]/antes[e]-1).toFixed(4);
ok('cada loja muda só a sua sala',Math.abs(a.comida-.06)<1e-6&&Math.abs(a.oeste-.06)<1e-6&&Math.abs(a.oficina-.1)<1e-6&&Math.abs(a.plantacao-.1)<1e-6&&a.cozinha===0&&a.banho===0&&a.revista===0,JSON.stringify(a));
ok('encomenda, ônibus, higiene e reabilitação',Math.abs(Q.valorEnc()/e0-1.1)<1e-9&&Math.abs(Q.busT()/b0-.9)<1e-9&&Eg.suja()===.85&&Eg.reab()===1.06);s.bus=14;const m=Q.busT();delete s.eg.l.transporte;ok('ônibus no máximo ainda volta antes',m<Q.busT());
s.pr=1;ok('na Ilha de Ferro não há rua',Eg.sala('comida')===1&&!Eg.mostra()&&!Eg.pedido());s.pr=0}

/* ---------- save adulterado ---------- */
{novo(300);const o=JSON.parse(Q.codifica());o.eg={l:{padaria:{n:99,d:'<img src=x onerror=1>'},banco:{n:3,d:'x'},feira:'oi',livraria:{n:-4,d:7},__proto__:{n:1}},p:{d:'<b>Zé</b>',a:'x',o:['padaria','constructor','feira','feira',3]},u:5,g:'sim'};o.jn={e:{d:'x',m:'<script>1</script>',en:null,s:'constructor',i:1e9},u:['a',-1,1e9,2,3.5]};
const n=Q.decodifica(JSON.stringify(o));Q.poeEstado(n);const j=JSON.stringify([n.eg,n.jn]);ok('save adulterado vira valor válido',!/[<>]/.test(j)&&n.eg.l.padaria.n===3&&n.eg.l.livraria.n===1&&!n.eg.l.feira&&!n.eg.l.banco&&JSON.stringify(n.eg.p.o)==='["feira"]'&&n.jn.u.length===1,j.slice(0,160));Eg.telaRua(H);Jo.telaJornal();for(const v of[null,5,'x',[],{l:null,p:[]},{e:[]}]){o.eg=v;o.jn=v;Q.poeEstado(Q.decodifica(JSON.stringify(o)));Eg.telaRua(H);Eg.linha(H);Jo.telaJornal();Jo.linha(H);for(let i=0;i<30;i++)Q.tick(.1)}ok('formatos estranhos não quebram',true)}

/* ---------- diário: a conta fecha e a manchete é verdadeira ---------- */
Jo.ligar();novo(0,{din:3e5,rep:60});for(const e of['cozinha','visita','plantacao','oficina'])Q.abreAla(e);{const s=S();s.g=3;s.reg=2;s.agua=s.luz=9;while(s.celas<8&&Q.maisCela());}
let gasto=0,contas=0,din0=S().din,tot0=S().total,erro=0,errC=0,dias=0,rep=0,falso=0,multas=0,dividas=0,maior=0;const ult=[],hist=[];let ev={};
/* anotação à parte: o gasto é somado aqui, em cada compra, sem usar o Diário */
const compra=()=>{const l=Q.compras().filter(q=>q.c<=S().din*.6&&!q.ref);if(!l.length)return;const q=l[Math.random()*l.length|0],a=S().din;q.f();gasto+=a-S().din};
const LIGA={fuga:e=>e.fuga0,captura:e=>e.fuga1,chefe:e=>e.chefe1,chefeP:e=>e.chefe0,reb:e=>e.rebeliao1,rebP:e=>e.rebeliao0,briga:e=>e.briga1,tunel:e=>e.tunel1,solto:e=>e.solto,apre:e=>e.apreendeu,reforma:e=>e.reforma,obra:e=>e.ala||e.bloco||e.estrutura,greve:e=>e.greve,formou:e=>e.formou,luz:e=>e.luz,agua:e=>e.agua,loja:e=>e.loja,calmo:e=>!e.crise&&!e.recusa&&!e.greve,dia:()=>true};
Q.ouvintes.push((n,d)=>{if(n==='caixa'){contas+=d.v;if(d.k==='multa'||d.k==='meta')multas++;if(d.k==='divida')dividas++}if(n==='fim')ev[d.k+(d.venceu?1:0)]=1;else if(n==='falha')ev[d.k]=1;else if(n==='saiu'){if(d.bom)ev.solto=1}else ev[n]=1;
  if(n!=='diaNovo')return;const e=S().jn.e;dias++;const tam=JSON.stringify(S().jn).length;maior=Math.max(maior,tam);
  const base=Math.max(1,Math.abs(e.en));erro=Math.max(erro,Math.abs(e.en-e.iv-e.ct-(S().din-din0))/base);errC=Math.max(errC,Math.abs(e.iv-gasto)/base,Math.abs(e.ct-contas)/base,Math.abs(e.en-(S().total-tot0))/base);
  const t=Jo.MAN.filter(m=>m.i<=e.i).pop().t;hist.push(t);if(!LIGA[t](ev))falso++;if(ult.includes(e.i))rep++;ult.push(e.i);if(ult.length>8)ult.shift();if(process.env.V)console.log(dias,e.en|0,S().total-tot0|0,'inv',e.iv|0,gasto|0,'ct',e.ct|0,contas|0);gasto=contas=0;din0=S().din;tot0=S().total;ev={}});
/* o marcador do Diário abre no primeiro passo: a conta à parte abre junto */
Q.poeEstado(volta());Q.tick(.1);din0=S().din;tot0=S().total;gasto=contas=0;
let t=0;while(dias<60){Q.tick(.1);if(++t%90===0)compra();if(t%37===0&&Q.R.crise&&dias%3)Q.bate();
  /* de dez em dez dias, a guarda fica fraca e alguém tenta fugir */if(dias%10===9&&!Q.R.crise&&t%50===0){const q=S().presos.find(p=>p.est==='livre'&&!p.ck);if(q){S().g=1;S().tr=S().eq=0;Q.comeca('fuga',q)}}if(dias===6&&!S().cta.x){S().cta.x=1;S().cta.ds+=Q.R.renda*200}}
ok('Entrou - Investiu - Contas = variação do caixa, em 60 dias',erro<.01,`pior erro ${(erro*100).toFixed(4)}%`);
ok('os três valores batem com a conta feita à parte',errC<.01,`pior erro ${(errC*100).toFixed(4)}%, ${multas} multas, ${dividas} pagamentos de dívida`);ok('houve multa e dívida no teste',multas>0&&dividas>0);
ok('nenhuma manchete repete em 8 edições',rep===0,`${new Set(hist).size} tipos em ${dias} dias`);ok('nenhuma manchete cita o que não houve',falso===0,falso?`${falso} falsas`:'');ok('pelo menos 40 manchetes',Jo.TOTAL>=40,Jo.TOTAL+'');ok('Diário cabe em 1,5 KB no save',maior<1536,maior+' bytes');
{const J=()=>JSON.stringify([Object.entries(S().jn.e).sort((a,b)=>a[0]<b[0]?-1:1),S().jn.u]),a=J();Q.poeEstado(volta());ok('edição igual depois de salvar e abrir',J()===a)}
{const e={en:100,iv:300,ct:10,dd:-210,r0:10,r1:12};ok('explica por que o caixa baixou',/investiu mais do que entrou. A renda subiu 20%/.test(Jo.porque(e))&&/por causa das contas/.test(Jo.porque({...e,iv:0,ct:120,dd:-20}))&&/cresceu/.test(Jo.porque({...e,dd:5})))}
ok('próximo passo sempre diz algo',Jo.passo().length>10,Jo.passo());
console.log(`\n${c} certos, ${x} erros`);process.exit(x?1:0);
