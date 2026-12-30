/* ---------- mundo vivo: calendário, calamidade, coleta, ligas, armas, pets, prestígio e trajes ----------
   Carrega antes de regras.js e só usa o que está lá dentro de funções. */
const freshX=()=>({
  flow:0,pile:{n:0,v:0},lost:0,
  cal:0,cala:null,calm:0,calN:0,calRun:0,calRuns:0,
  ore:zero(),tot:zero(),bar:0,ref:{},liga:{},geo:0,tax:0,lote:0,dive:null,diveN:0,
  w:'sismica',xp:{},wOpen:['sismica'],blow:0,combo:0,crack:null,
  sp:1,ab:{},cd:[0,0,0,0,0],on:{},pas:{},
  pets:{},act:[],ess:0,qcd:0,acid:0,petT:0,
  frag:0,selo:0,prest:0,shop:{},sel:{},af:0,runT:0,core:0,fast:0,doneP:zero(),tier:{},auto:{buy:true,geo:true,skill:true},autoT:0,
  ficha:0,key:1,qe:null,ct:null,tr:null,align:false,
  skin:'operario',skins:['operario'],tnt:0,mythic:false,throwN:0,fossil:0,title:'',
  fx:{arma:'padrao',imp:'faiscas',pet:'nada'},arc:{},turbo:0,...freshP()});
let NOW=()=>Date.now();
/* quem já jogava recebe o que teria ganho: pontos, pets, fragmentos e selos do caminho feito */
function veteran(){
  const x=S.x,n=S.gal*7+S.planet;if(!S.st.blocks)return;
  x.sp=1+n;x.frag=S.gal*20;x.selo=S.gal*3;x.doneP=x.doneP.map((_,i)=>S.gal+(i<S.planet?1:0));
  if(S.st.bosses)x.pets.toupeira=1;
  for(const k in PETS){const p=PETS[k].planet;if(p>=0&&(p<S.planet||S.gal))x.pets[k]=1}
  x.act=Object.keys(x.pets).slice(0,2);for(const k in ARMS)if(!x.wOpen.includes(k)&&(S.gal||S.planet>=ARMS[k].planet))x.wOpen.push(k);
}
const cap01=v=>Math.max(0,Math.min(1,v));
/* dinheiro equivalente a tantos blocos daqui, já com o seu bônus permanente de minério */
const value=blocks=>base(Math.min(P().len-1,Math.max(...S.dep)))*blocks*without(pLoot);
const cash=blocks=>{const m=value(blocks);S.money+=m;return m};
const say=t=>events.push({k:'say',t});

/* ---------- calendário: tudo sai do relógio UTC, sem servidor ---------- */
const HOUR=3600e3,DAY=24*HOUR,QUICK_CYCLE=2*HOUR,QUICK_LEN=25*60e3;
const QUICK=[
  {id:'meteoros',name:'Chuva de Meteoros',c:'#38bdf8',txt:'Meteoros cruzam a mina. Toque neles para ganhar essência de pet e fichas'},
  {id:'veio',name:'Veio Dourado',c:'#f5c242',txt:'Minério vale 150% a mais e geodos aparecem em dobro'},
  {id:'mare',name:'Maré Gravitacional',c:'#c084fc',txt:'Gravidade pela metade: a coleta fica 2x mais rápida'}];
function calendar(now=NOW(),ahead=6){
  const i=Math.floor(now/QUICK_CYCLE),t0=i*QUICK_CYCLE,on=now<t0+QUICK_LEN,next=[],q=S.x.qx;
  for(let k=1;k<=ahead;k++)next.push({...QUICK[(i+k)%3],at:(i+k)*QUICK_CYCLE,wait:(i+k)*QUICK_CYCLE-now});
  /* sem evento na agenda, vale o que você chamou com gemas */
  if(!on&&q&&now<q.t&&now>=q.t-QUICK_LEN)return{slot:'g'+q.t,on:{...QUICK[q.i],left:q.t-now},next};
  return{slot:i,on:on?{...QUICK[i%3],left:t0+QUICK_LEN-now}:null,next};
}
const quick=id=>{const c=calendar(NOW(),0).on;return!sober&&!!c&&c.id===id};
const utcDay=(now=NOW())=>Math.floor(now/DAY);
const dayPlanet=(d=utcDay())=>d%7;
const weekend=(now=NOW())=>{const w=new Date(now).getUTCDay();return w===0||w===6};
const monthKey=(now=NOW())=>new Date(now).toISOString().slice(0,7);
/* alinhamento: os 7 primeiros dias de cada mês, entre dois planetas */
const aligned=(now=NOW())=>new Date(now).getUTCDate()<=7;
const alignPair=(now=NOW())=>{const m=new Date(now).getUTCMonth();return[m%7,(m+3)%7]};
const alignHere=()=>!sober&&aligned()&&alignPair().includes(S.planet);
/* minijogos com janela no calendário; fora dela, uma chave abre */
const ARCADE={
  radar:{name:'Escavação por Radar',when:'A cada 3 h, por 15 min',open:n=>n%(3*HOUR)<15*60e3},
  esteira:{name:'Esteira do Caos',when:'Uma vez por dia',daily:true,open:()=>true},
  expresso:{name:'Expresso do Abismo',when:'Fins de semana alternados',open:n=>weekend(n)&&Math.floor((utcDay(n)+3)/7)%2===0},
  defesa:{name:'Defesa do Núcleo',when:'Toda quarta-feira',open:n=>new Date(n).getUTCDay()===3},
  titan:{name:'Fissura do Titã',when:'Todo fim de semana',open:n=>weekend(n)},
  mergulho:{name:'Mergulho de Oxigênio',when:'Durante o Alinhamento Orbital',open:n=>aligned(n)}};
const arcOpen=(k,now=NOW())=>ARCADE[k].open(now)&&!(ARCADE[k].daily&&S.x.arc[k+'D']===utcDay(now));
function fichas(n){
  const x=S.x,m=monthKey();n=Math.round(n*(aligned()?2:1)*(skin('meteoros')?1.35:1)*(Math.random()<.1*lvShop('agenda')?2:1));x.ficha+=n;
  if(!x.tr||x.tr.m!==m)x.tr={m,p:0,got:0};x.tr.p+=n;return n;
}
/* trilha do mês: 20 marcos, um a cada 15 fichas ganhas */
const TRAIL_STEP=15,TRAIL=[['1 geodo',()=>S.x.geo++],['8 de essência',()=>S.x.ess+=8],['2 fragmentos',()=>S.x.frag+=2],['1 Chave Cósmica',()=>S.x.key++]];
const trailPrize=i=>i===19?'Pet Cometa e tema Alinhamento':TRAIL[i%4][0];
const canTrail=()=>{const t=S.x.tr;return!!t&&t.m===monthKey()&&t.got<20&&t.p>=(t.got+1)*TRAIL_STEP};
function claimTrail(){
  if(!canTrail())return null;const i=S.x.tr.got++;
  if(i===19){S.x.align=true;addPet('cometa')}else TRAIL[i%4][1]();return trailPrize(i);
}
const CONTRACT=[['Quebrar 250 blocos',250],['Quebrar 25 blocos raros',25],['Derrotar 2 chefes',2]];
function contract(){const d=utcDay();if(!S.x.ct||S.x.ct.d!==d)S.x.ct={d,n:[0,0,0],got:false};return S.x.ct}
/* no planeta do dia, cada passo do contrato vale 2 */
const contractStep=i=>{const c=contract();c.n[i]+=S.planet===dayPlanet()?2:1};
const canContract=()=>{const c=contract();return!c.got&&CONTRACT.every((g,i)=>c.n[i]>=g[1])};
function claimContract(){if(!canContract())return null;contract().got=true;S.x.key++;fichas(20);const it=addGear(Math.max(1,rollR('boss')));return`${title(it)}, 1 Chave Cósmica e 20 fichas`}
const QGOAL=30;
function quickGoal(){const c=calendar(NOW(),0);if(!c.on)return null;if(!S.x.qe||S.x.qe.s!==c.slot)S.x.qe={s:c.slot,n:0,got:false};return S.x.qe}
function quickPrize(){S.x.qe.got=true;addItem(2);fichas(15);const p=gainDust(10*(1+.5*S.gal));say(`Meta do evento: encantamento épico, 15 fichas e ${fmt(p)} de pó`)}
const FAIR=[
  {name:'1 geodo',cost:15,go(){S.x.geo++}},{name:'10 de essência de pet',cost:20,go(){S.x.ess+=10}},{name:'100 tentativas do Boneco TNT',cost:20,go(){rollTnt(100)}},
  {name:'3 Fragmentos de Núcleo',cost:30,go(){S.x.frag+=3}},{name:'1 Chave Cósmica',cost:35,go(){S.x.key++}},{name:'Encantamento épico',cost:45,go(){addItem(2)}}];
function buyFair(i){const f=FAIR[i];if(S.x.ficha<f.cost)return false;S.x.ficha-=f.cost;f.go();return true}

/* ---------- coleta: a equipe recolhe tantos blocos por minuto; o resto fica no chão ---------- */
const PILE_MAX=40;
const collect=()=>(120+25*S.crew.length+20*(S.lv.coleta||0))*(1+.1*lvPas('coleta'))*(1+affix('coleta'))*(1+.08*lvLiga(2))*petCol('sonda',.05)*
  (S.x.w==='sonda'?wl()>=10?1.75:1.5:1)*(skin('operario')?1.02:1)*(skin('astronauta')?1.08:1)*(skin('aureo')?1.4:1)*(quick('mare')?2:1)*(S.x.cala&&S.x.cala.k>3?.5:1);
function haul(m){
  const x=S.x;x.lote=Math.min(value(80),x.lote+m*.04);
  if(x.flow>=1&&!x.pile.n){x.flow--;S.money+=m;return}
  /* chão cheio: metade do valor do bloco se perde */
  if(x.pile.n>=PILE_MAX){x.pile.v+=m*.5;x.lost++}else{x.pile.n++;x.pile.v+=m}
}
/* recolhe n blocos do chão; mul é o bônus de quem recolheu */
function sweep(n=Infinity,mul=1){
  const p=S.x.pile;if(p.n<=0)return 0;
  const k=Math.min(1,n/p.n),v=p.v*k*mul;S.money+=v;p.v*=1-k;p.n=Math.max(0,p.n-n);if(p.n<.01)p.n=p.v=0;return v;
}
const saturated=()=>S.x.pile.n>=PILE_MAX*.8;

/* ---------- calamidade: cavar deixa o planeta instável ---------- */
const CALA=[
  {name:'Tremor',txt:'Pedras racham e atordoam a equipe',act:'Escorar'},
  {name:'Micrometeoros',txt:'A poeira atordoa a equipe. Toque nela para acordar',act:'Proteger'},
  {name:'Tempestade de areia',txt:'Pouca visão, mas o dobro de raros',act:'Vedar'},
  {name:'Onda de calor',txt:'Sua ferramenta bate pela metade até resfriar',act:'Resfriar'},
  {name:'Pico de pressão',txt:'O minério no chão é esmagado. Recolha rápido',act:'Recolher'},
  {name:'Pulso dos anéis',txt:'O minério no chão é esmagado. Recolha rápido',act:'Recolher'},
  {name:'Esmagamento',txt:'O minério no chão é esmagado. Recolha rápido',act:'Recolher'}];
const CAL_TIME=25,CAL_NEED=4;let calRoom=0;
function shakeUp(v=.1){
  const x=S.x;if(x.cala||x.calm>0||calRoom<=0)return;calRoom-=v;
  x.cal+=v*(x.w==='plasma'?1.4:1)*(skin('tnt')?1.4:1)*(skin('termico')?.75:1)*(skin('guardiao')?.7:1)*(1-Math.min(.6,affix('calamidade')))*(x.on.sobrecarga>0?2:1);
  if(x.cal>=100)startCalamity();
}
function startCalamity(){
  const k=S.planet;S.x.cal=0;S.x.cala={k,t:CAL_TIME,got:0};
  if(k<2){[...S.crew].sort(()=>Math.random()-.5).slice(0,k?3:2).forEach(m=>m.out=CAL_TIME)}
  if(!k)S.hp=S.hp.map(h=>h*.7);
  events.push({k:'cala',i:k});
}
/* cada resposta conta; com quatro, o planeta acalma e o prêmio sai */
function answer(n=1){
  const c=S.x.cala;if(!c)return false;c.got+=n;if(c.k>3)sweep(PILE_MAX/2,1);
  if(c.got>=CAL_NEED)endCalamity(true);return true;
}
function endCalamity(ok){
  const x=S.x,k=x.cala.k;x.cala=null;S.crew.forEach(m=>m.out=0);
  if(!ok){if(k>3){x.pile.n*=.3;x.pile.v*=.3}events.push({k:'calend',ok});return}
  x.calN++;x.calRun++;if(x.calRun===3)x.calRuns++;
  const money=cash(25*(1+.15*lvPas('caos'))*(1+.12*tierOf('caos')));x.geo++;fichas(2);events.push({k:'calend',ok,money});
}
/* aliviar antes de encher: seguro, mas rende menos */
const canVent=()=>!S.x.cala&&S.x.cal>=40;
function vent(){if(!canVent())return 0;const v=cash(S.x.cal*.2);S.x.cal=0;return v}
function wake(m){if(!(m.out>0))return false;m.out=0;answer(1);return true}

/* ---------- elevador de risco ---------- */
const LIFT=[1,1.4,1.9,2.6,3.5,4.8,6.5,9];
const canDive=()=>!S.x.dive&&S.x.lote>=value(15);
function dive(){if(!canDive())return false;S.x.dive={n:0,shield:100+(S.x.sel.escudo?25:0),v:S.x.lote,hit:0};S.x.lote=0;return true}
/* cada andar gasta de 12 a 34 de escudo, e mais quanto mais fundo */
function descend(){
  const d=S.x.dive;if(!d||d.n>=LIFT.length-1)return null;
  d.hit=Math.round(12+22*Math.random()+d.n*2);d.shield-=d.hit;
  if(d.shield<=0){const v=d.v*.4;S.money+=v;S.x.dive=null;return{lost:true,v,n:d.n}}
  d.n++;S.x.diveN=Math.max(S.x.diveN,d.n);return{lost:false,n:d.n};
}
function cashOut(){const d=S.x.dive;if(!d)return 0;const v=d.v*LIFT[d.n];S.money+=v;S.x.dive=null;return v}

/* ---------- refinador: bolas de minério caem pelos pinos com a gravidade do planeta ---------- */
const GRAV=[.98,.16,.37,.89,1.1,1.05,2.5],SLOTS_X=[5,2,1,.5,1,2,5];
const REFS={
  bolas:{name:'Mais carga',max:10,base:4,txt:l=>`${8+2*l} bolas por planeta`},
  pinos:{name:'Pinos multiplicadores',max:10,base:5,txt:l=>l?`${l} ${l===1?'pino dourado que vale':'pinos dourados que valem'} 2x, e a cada 5 um vale 5x`:'Nenhum pino dourado'},
  dup:{name:'Duplicador',max:10,base:7,txt:l=>`${4*l}% de chance de um pino duplicar a bola`},
  buraco:{name:'Buraco negro',max:10,base:9,txt:l=>`A faixa do meio vale ${fmt1(.5+l)}x`}};
const lvRef=k=>S.x.ref[k]||0,refCost=k=>Math.ceil(REFS[k].base*Math.pow(1.5,lvRef(k)));
function buyRef(k){if(lvRef(k)>=REFS[k].max||S.x.bar<refCost(k))return false;S.x.bar-=refCost(k);S.x.ref[k]=lvRef(k)+1;return true}
const PINS=[];for(let r=0;r<9;r++)for(let c=0;c<8+(r%2);c++)PINS.push([(c+(r%2?.5:1))/9,.13+r*.085]);
const goldPins=()=>{const o={};for(let i=0;i<lvRef('pinos');i++)o[(i*17+11)%PINS.length]=i%5===4?5:2;return o};
function plinko(planet){
  const balls=[],gold=goldPins(),mid=.5+lvRef('buraco'),g=GRAV[planet]*1.1;
  const drop=(x,y,m,wait)=>balls.push({x,y,vx:(Math.random()-.5)*.1,vy:0,m,wait,path:[],hit:-1});
  for(let i=0;i<8+2*lvRef('bolas');i++)drop(.5+(Math.random()-.5)*.5,.02,1,i*9);
  for(let i=0;i<balls.length;i++){
    const b=balls[i];
    for(let n=0;n<2400&&b.y<.94;n++){
      b.vy+=g/60;b.x+=b.vx/60;b.y+=b.vy/60;
      if(b.x<.02||b.x>.98){b.x=Math.max(.02,Math.min(.98,b.x));b.vx*=-.6}
      for(let k=0;k<PINS.length;k++){
        const dx=b.x-PINS[k][0],dy=b.y-PINS[k][1],d=Math.hypot(dx,dy);if(d>=.03||!d)continue;
        const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;b.x=PINS[k][0]+nx*.03;b.y=PINS[k][1]+ny*.03;
        if(v<0){b.vx-=1.55*v*nx;b.vy-=1.55*v*ny}b.vx+=(Math.random()-.5)*.12*Math.sqrt(g);
        if(k!==b.hit){b.hit=k;if(gold[k])b.m*=gold[k];if(balls.length<60&&Math.random()<.04*lvRef('dup'))drop(b.x,b.y,b.m,b.wait+b.path.length)}
      }
      b.path.push([b.x,b.y]);
    }
    b.slot=Math.min(6,Math.floor(b.x*7));b.win=b.m*(b.slot===3?mid:SLOTS_X[b.slot]);
  }
  return balls;
}
/* prêmio: barras refinadas, e um pouco de fragmento */
function refine(planet){
  const balls=plinko(planet),sum=balls.reduce((a,b)=>a+b.win,0)*(1+affix('refino'))*(skin('mergulhador')?1.1:1)*(S.x.turbo>NOW()?2:1);
  const bars=Math.max(1,Math.round(sum/4));S.x.bar+=bars;return{balls,sum,bars};
}

/* ---------- ligas: juntam minério de dois planetas vizinhos ---------- */
const LIGAS=[
  {name:'Liga Orbital',txt:'minério',v:6},{name:'Liga Ferrugem-Lunar',txt:'dano',v:6},{name:'Liga Escarlate',txt:'coleta',v:8},
  {name:'Liga Abissal',txt:'fragmentos',v:8},{name:'Liga Anelar',txt:'chance de relíquia',v:8},{name:'Liga Colossal',txt:'dano em chefes',v:8}];
const LIGA_OF=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],LIGA_MAX=30;
const lvLiga=i=>S.x.liga[i]||0,ligaOre=i=>Math.round(150*Math.pow(1.3,lvLiga(i))/petCol('magma',.06)),ligaBar=i=>1+lvLiga(i);
const canLiga=i=>lvLiga(i)<LIGA_MAX&&S.x.bar>=ligaBar(i)&&LIGA_OF[i].every(p=>S.x.ore[p]>=ligaOre(i));
function forgeLiga(i){if(!canLiga(i))return false;const o=ligaOre(i);S.x.bar-=ligaBar(i);LIGA_OF[i].forEach(p=>S.x.ore[p]-=o);S.x.liga[i]=lvLiga(i)+1;return true}
const BAR_ORE=80;
function smelt(p){const n=Math.floor(S.x.ore[p]/BAR_ORE);if(!n)return 0;S.x.ore[p]-=n*BAR_ORE;S.x.bar+=n;return n}
/* minério de um planeta ajuda a achar relíquia nos outros: 1% a cada 500 t */
const crossed=()=>Math.min(.5,S.x.tot.reduce((a,v,i)=>a+(i===S.planet?0:Math.floor(v/500)*.01),0)*(1+.1*tierOf('mestre')));
/* museu: relíquias rendem dinheiro e minério o tempo todo */
const museum=()=>Object.values(S.rel).reduce((a,b)=>a+b,0);
const museumRate=()=>value(.006*museum());

/* ---------- geodos ---------- */
const geoChance=()=>.004*(1+.15*lvPas('geodo'))*petCol('toupeira',.04)*(1+affix('geodo'))*(quick('veio')?2:1)*(skin('geologo')?1.18:1);
const GEO=[
  {w:30,name:'Veio de moedas',go:()=>'$ '+fmt(cash(30))},{w:18,name:'Minério puro',go(){S.x.ore[S.planet]+=60;return'60 t de minério'}},
  {w:14,name:'Essência viva',go(){S.x.ess+=6;return'6 de essência de pet'}},{w:12,name:'Equipamento',go:()=>title(rollGear('boss'))},
  {w:8,name:'Fragmentos',go(){S.x.frag+=2;return'2 Fragmentos de Núcleo'}},{w:14,name:'Pó antigo',go:()=>`${fmt(gainDust(6+3*S.planet+4*S.gal))} de Pó Estelar`},{w:6,name:'JACKPOT',big:true,go:()=>'$ '+fmt(cash(200))},
  {w:12,name:'Imposto de gravidade',bad:true,go(){S.x.tax=15;return'Minério vale metade por 15 s'}}];
function openGeode(){
  if(S.x.geo<1)return null;S.x.geo--;rollTnt(10);
  let n=Math.random()*GEO.reduce((a,g)=>a+g.w,0),i=0;while(i<GEO.length-1&&(n-=GEO[i].w)>=0)i++;
  const g=GEO[i];return{name:g.name,txt:g.go(),big:!!g.big,bad:!!g.bad};
}

/* ---------- seis classes de arma: mudam como a sua ferramenta bate ---------- */
const WMARK=[10,25,50,100];
const ARMS={
  sismica:{name:'Picareta Sísmica',planet:0,c:'#b9c6dc',txt:'Cliques no ritmo, um a cada meio segundo, somam até 50% de dano',m:['Onda lateral a cada 5 golpes','Crítico solta estilhaço em outra coluna','Eco repete 30% do golpe','A onda atinge todas as colunas']},
  martelo:{name:'Martelo de Impacto',planet:1,c:'#ffb21e',txt:'Segure para carregar um golpe de até 7x que atinge os lados',m:['Raio do impacto 40% maior','Abre fenda: dano por 3 s','Golpe cheio reduz a instabilidade','Golpe cheio quebra a linha inteira']},
  serra:{name:'Serra de Fissão',planet:2,c:'#ff8a5a',txt:'Segure e arraste para cortar sem parar. Esquenta',m:['Esquenta mais devagar','Duas lâminas cortam as colunas do lado','Blocos raros levam 2x de dano','Nunca para por calor']},
  plasma:{name:'Canhão de Plasma',planet:3,c:'#c084fc',txt:'25% mais golpes, mas instabilidade 40% maior',m:['Raio salta para a coluna do lado','Crítico acelera 30% por 3 s','Prisma divide o raio em 3','O prisma mantém 60% da força']},
  sonda:{name:'Sonda Gravitacional',planet:4,c:'#7ff0ff',txt:'Coleta 50% mais rápida',m:['Coleta 75% mais rápida','Mais dano com minério no chão, até 40%','Dobro de chance de relíquia','Implosão a cada 20 golpes']},
  antimateria:{name:'Lâmina de Antimatéria',planet:6,c:'#ff4fd8',txt:'Atravessa 1 bloco a mais e dá 25% a mais em Netuno, Saturno e Júpiter',m:['Atravessa mais 1 bloco','A cada 10 golpes, segura a calamidade','10% de chance de cortar a linha do lado','O corte da linha dobra de chance']}};
const wxp=l=>15+6*l;
/* nível sai da experiência total */
function wl(id=S.x.w){let n=S.x.xp[id]||0,l=0;while(l<100&&n>=wxp(l)){n-=wxp(l);l++}return l}
function wProgress(id){let n=S.x.xp[id]||0,l=0;while(l<100&&n>=wxp(l)){n-=wxp(l);l++}return{l,k:l>=100?1:n/wxp(l),left:Math.ceil(wxp(l)-n)}}
let wcache={k:'',v:0};
const wlNow=()=>{const n=S.x.xp[S.x.w]||0,k=S.x.w+Math.floor(n);if(wcache.k!==k)wcache={k,v:wl()};return wcache.v};
function openArms(){for(const k in ARMS)if(!S.x.wOpen.includes(k)&&(S.gal||S.planet>=ARMS[k].planet)){S.x.wOpen.push(k);if(k!=='sismica')say(`Arma nova no Arsenal: ${ARMS[k].name}`)}}
function wield(id){if(!S.x.wOpen.includes(id))return false;S.x.w=id;S.x.combo=0;return true}
function gainXp(n){const a=wlNow();S.x.xp[S.x.w]=(S.x.xp[S.x.w]||0)+n;const b=wlNow();if(b>a){const i=WMARK.indexOf(b);if(i>=0)say(`${ARMS[S.x.w].name} nível ${b}: ${ARMS[S.x.w].m[i]}`)}}
const has=(id,l)=>S.x.w===id&&wlNow()>=l&&!skin('tnt');
/* cliques entre 0,3 e 0,7 s mantêm o ritmo */
let beatT=0;
function rhythm(now){const d=now-beatT;beatT=now;if(S.x.w!=='sismica')return;S.x.combo=d>300&&d<700?Math.min(10,S.x.combo+1):d<=300?S.x.combo:0}
/* parte passageira do dano; sóbrio não conta */
const armD=()=>sober?1:(S.x.on.bencao>0?1.5:1)*softRock()*(skin('tnt')?1:(S.x.w==='antimateria'&&S.planet>3?1.25:1)*(has('sonda',25)?1+.4*cap01(S.x.pile.n/PILE_MAX):1));
const armH=()=>(S.x.w==='plasma'&&!skin('tnt')?1.25:1)*(!sober&&S.x.on.surto>0?1.3:1)*(!sober&&S.x.on.vapor>0?1.3:1)*(!sober&&S.x.on.sobrecarga>0?2.5:1)*(!sober&&S.x.cala&&S.x.cala.k===3?.5:1);
const clickMul=()=>1+(S.x.w==='sismica'?.05*S.x.combo:0)+.1*lvPas('combo')+affix('clique');
/* efeitos depois de cada golpe seu numa coluna */
let armBusy=false;
function armStrike(c,row,w){
  if(armBusy||skin('tnt'))return;armBusy=true;
  const x=S.x,n=++x.blow,l=pLoot(),side=d=>beside(c,k=>dig(k,d,1,l)),any=()=>{const o=[...S.dep.keys()].filter(k=>k!==c&&!done(k));return o[Math.floor(Math.random()*o.length)]};
  if(has('sismica',10)&&n%5===0){events.push({k:'wave',c,row});if(has('sismica',100))for(let k=0;k<COLS;k++)dig(k,w.d*.5,1,l);else side(w.d*.5)}
  if(has('sismica',25)&&w.cr){const k=any();if(k!==undefined)dig(k,w.d*.6,1,l)}
  if(has('sismica',50))dig(c,w.d*.3,1,l);
  if(has('serra',25))side(w.d*.15);
  if(has('serra',50)&&special(c,S.dep[c]))dig(c,w.d,1,l);
  if(has('plasma',50))side(w.d*(has('plasma',100)?.6:.3));else if(has('plasma',10)){const k=c+(Math.random()<.5?1:-1);if(k>=0&&k<COLS)dig(k,w.d*.4,1,l)}
  if(has('plasma',25)&&w.cr)x.on.surto=3;
  if(has('sonda',100)&&n%20===0){events.push({k:'boom',c,row});side(w.d*3);dig(c,w.d*3,1,l)}
  if(has('antimateria',25)&&n%10===0)x.calm=Math.max(x.calm,2);
  if(has('antimateria',50)&&Math.random()<(has('antimateria',100)?.2:.1))side(w.d);
  armBusy=false;
}
const armPierce=()=>S.x.w==='antimateria'&&!skin('tnt')?wlNow()>=10?2:1:0;
/* martelo: k de 0 a 1 é quanto você segurou */
function hammer(k){
  const d=pDmg()*clickMul()*(1+6*k),l=pLoot(),c0=S.pos,row=S.dep[c0],out=[],reach=has('martelo',10)?2:1;
  if(k>=1&&has('martelo',100)){lines(1);return out}
  for(let c=c0-reach;c<=c0+reach;c++)if(c>=0&&c<COLS&&!done(c)&&(k>.4||c===c0)){const g=dig(c,c===c0?d:d*.5/Math.abs(c-c0),1,l);if(g)out.push(g)}
  events.push({k:'dmg',who:'me',c:c0,row,d,cr:k>=1});if(k>.4)events.push({k:'boom',c:c0,row});
  if(k>.4&&has('martelo',25))S.x.crack={c:c0,d:d*.3,t:3};
  if(k>=1&&has('martelo',50))S.x.cal=Math.max(0,S.x.cal-8);
  shakeUp(.3);return out;
}
/* serra: calor de 0 a 1; no limite, para até esfriar */
let sawHeat=0,sawHot=false;
function saw(c,dt){
  if(sawHot||done(c))return null;
  if(!has('serra',100)){sawHeat+=dt/(has('serra',10)?6:4)*(skin('termico')?.75:1);if(sawHeat>=1)sawHot=true}
  return dig(c,pDmg()*clickMul()*5*dt*(has('serra',50)&&special(c,S.dep[c])?2:1),1,pLoot());
}

/* ---------- habilidades 1 a 5 e três trilhas de passivas ---------- */
const ABIL=[
  {id:'sobrecarga',name:'Sobrecarga de Núcleo',cd:60,act:6,txt:'Velocidade 2,5x por 6 s, com o dobro de instabilidade'},
  {id:'magneto',name:'Ressonância Magnética',cd:45,act:0,txt:'Recolhe todo o minério do chão valendo 1,3x, e mais 6 blocos'},
  {id:'crio',name:'Pulso Criogênico',cd:70,act:12,txt:'Encerra a calamidade e segura a instabilidade por 12 s'},
  {id:'chuva',name:'Chuva de Perfuração',cd:80,act:8,txt:'Seis brocas orbitais furam em volta da sua coluna por 8 s'},
  {id:'dobra',name:'Dobra Temporal',cd:150,act:2,txt:'A equipe faz 30 s de trabalho em 2 s'}];
const PASS=[
  {name:'Clique',n:{combo:['Combo',l=>`+${10*l}% de dano no clique`],janela:['Janela de crítico',l=>`+${l}% de chance de crítico`],cadeia:['Explosão em cadeia',l=>`+${l}% de chance de explodir os vizinhos`]}},
  {name:'Equipe',n:{offline:['Turno da noite',l=>`+${5*l}% de renda fora do jogo`],coleta:['Coletores rápidos',l=>`+${10*l}% de coleta`],acordar:['Despertador',l=>l?`Equipe acorda sozinha em ${17-3*l} s`:'Equipe acorda sozinha mais cedo']}},
  {name:'Risco',n:{geodo:['Faro para geodos',l=>`+${15*l}% de geodos`],reliquia:['Arqueologia',l=>`+${10*l}% de relíquias`],caos:['Amigo do caos',l=>`+${15*l}% de prêmio ao vencer calamidades`]}}];
const PASS_MAX=5,lvPas=k=>S.x.pas[k]||0,lvAb=i=>S.x.ab[i]||0;
function learnAb(i){if(S.x.sp<1||lvAb(i)>=5)return false;S.x.sp--;S.x.ab[i]=lvAb(i)+1;return true}
function learnPas(k){if(S.x.sp<1||lvPas(k)>=PASS_MAX)return false;S.x.sp--;S.x.pas[k]=lvPas(k)+1;return true}
const cdMul=()=>(1-.04*lvShop('recarga'))*(skin('vazio')?.8:1)*(skin('ciborgue')?.9:1)*(uni('nebulosa')?.8:1)*(1-Math.min(.3,affix('recarga')));
/* cada nível além do primeiro recarrega 8% mais rápido */
function useAb(i,fight){
  const a=ABIL[i];if(!lvAb(i)||S.x.cd[i]>0||S.arrived&&!fight)return false;
  S.x.cd[i]=a.cd*cdMul()*(1-.08*(lvAb(i)-1))*(lvShop('autoskill')&&Math.random()<.2?.25:1);if(a.act)S.x.on[a.id]=a.act;
  if(i===1){sweep(Infinity,1.3);cash(6)}
  if(i===2){S.x.calm=12;if(S.x.cala)answer(CAL_NEED)}
  if(i===3)S.x.on.chuvaC=S.pos;
  return true;
}
/* uma broca por vez, 6 por segundo ao todo em 3 colunas */
function rainHit(){const c=Math.max(0,Math.min(COLS-1,S.x.on.chuvaC+Math.floor(Math.random()*3)-1));events.push({k:'drill',c,row:S.dep[c]});return dig(c,pDmg()*1.2,1,pLoot())}
const crewRush=fight=>!sober&&S.x.on.dobra>0?fight?4:15:1;

/* ---------- pets ---------- */
const PETS={
  toupeira:{name:'Toupeira de Silício',planet:0,c:'#b98a6a',q:'Túnel Dourado',qt:'quebra 3 blocos que valem 10x',col:l=>`+${pct(.04*l)} de geodos`},
  sonda:{name:'Sonda Lunática',planet:1,c:'#dfe8ff',q:'Ímã Orbital',qt:'recolhe o chão valendo 1,5x e mais 10 blocos',col:l=>`+${pct(.05*l)} de coleta`},
  escorpiao:{name:'Escorpião de Ferrugem',planet:2,c:'#e0683a',q:'Veneno Ácido',qt:'blocos com 30% menos vida por 8 s',col:l=>`+${pct(.04*l)} de dano crítico`},
  magma:{name:'Golem de Magma',planet:3,c:'#ff7a2f',q:'Erupção',qt:'troca a instabilidade por dinheiro',col:l=>`Ligas gastam ${pct(1-1/(1+.06*l))} menos minério`},
  polvo:{name:'Polvo Criogênico',planet:4,c:'#7fd8ff',q:'Vórtice Gelado',qt:'congela a instabilidade por 15 s',col:l=>`+${pct(.03*l)} de relíquias`},
  baleia:{name:'Baleia Estelar',planet:6,c:'#8a9aff',q:'Onda de Pressão',qt:'acerta todas as colunas com 6x de dano',col:l=>`+${pct(.05*l)} de dano em Netuno, Saturno e Júpiter`},
  cometa:{name:'Cometa',planet:-1,c:'#ffe08a',q:'Cauda Brilhante',qt:'enche metade do anel de febre',col:l=>`+${pct(.04*l)} de minério`}};
const petL=k=>S.x.pets[k]||0,petStage=k=>petL(k)>=25?3:petL(k)>=10?2:1,STAGE=['','Filhote','Veterano','Ascendido'];
/* bônus de coleção vale guardado ou não, e cresce com o estágio */
const petCol=(k,v)=>petL(k)?1+v*petStage(k)*(skin('monarca')?1.15:1):1;
const petSlots=()=>2+(lvShop('pet')?1:0)+(tierOf('domador')>=3?1:0);
const petCost=k=>Math.ceil(4*Math.pow(1.13,petL(k)-1));
function addPet(k){
  if(petL(k)){const n=Math.round(12*(1+.2*lvShop('essencia')));S.x.ess+=n;return{k,dup:n}}
  S.x.pets[k]=1;if(S.x.act.length<petSlots())S.x.act.push(k);events.push({k:'pet',id:k});return{k,dup:0};
}
function growPet(k){if(!petL(k)||petL(k)>=50||S.x.ess<petCost(k))return false;S.x.ess-=petCost(k);S.x.pets[k]++;return true}
function togglePet(k){if(petAway(k))return;const a=S.x.act,i=a.indexOf(k);if(i>=0)a.splice(i,1);else if(petL(k)){if(a.length>=petSlots())a.pop();a.push(k)}}
/* o primeiro da lista é o principal: é dele a habilidade Q */
function leadPet(k){if(petAway(k))return;const a=S.x.act.filter(p=>p!==k);S.x.act=[k,...a].slice(0,petSlots())}
const petDmg=k=>pDmg()*(.2+.02*petL(k))*petStage(k)*(skin('vazio')?1.25:1);
function usePet(){
  const k=S.x.act[0];if(!k||S.x.qcd>0||S.arrived)return null;
  S.x.qcd=90*cdMul()*(S.x.sel.gemeos?.5:1);
  if(k==='toupeira'){const c=S.dep.reduce((b,d,i)=>d<S.dep[b]?i:b,0);for(let n=0;n<3&&!done(c);n++){events.push({k:'boom',c,row:S.dep[c]});breakBlock(c,pLoot()*10)}}
  if(k==='sonda'){sweep(Infinity,1.5);cash(10)}
  if(k==='escorpiao'){S.x.acid=8;S.hp=S.hp.map(h=>h*.7)}
  if(k==='magma'){cash(10+S.x.cal*.3);S.x.cal=0}
  if(k==='baleia')for(let c=0;c<COLS;c++)dig(c,pDmg()*6,2,pLoot());
  if(k==='polvo')S.x.calm=15;
  if(k==='cometa')charge(50);
  return PETS[k];
}

/* ---------- equipamentos: afixos ---------- */
const AFIX={
  clique:{v:.12,txt:'de dano no clique'},geodo:{v:.12,txt:'de geodos'},reliquia:{v:.12,txt:'de relíquias'},calamidade:{v:.05,txt:'menos instabilidade'},
  gravidade:{v:.1,txt:'de dano em Netuno, Saturno e Júpiter'},coleta:{v:.12,txt:'de coleta'},refino:{v:.12,txt:'no refinador'},recarga:{v:.03,txt:'de recarga das habilidades'},
  cristal:{v:.0004,txt:'de chance de fragmento por crítico'},heranca:{v:.08,txt:'de dano da equipe'},sinergia:{v:.03,txt:'de minério por pet na coleção'},
  po:{v:.08,txt:'de Pó Estelar'},critico:{v:.012,txt:'de chance de crítico'},chefe:{v:.12,txt:'de dano em chefes'}};
const AFIX_OF={capacete:['geodo','reliquia','clique','critico'],armadura:['calamidade','gravidade','recarga','chefe'],luvas:['clique','heranca','critico','chefe'],calca:['coleta','sinergia','po','geodo'],botas:['recarga','coleta','calamidade','clique'],
  mochila:['coleta','refino','po','sinergia'],modulo:['cristal','heranca','recarga','critico'],amuleto:['sinergia','reliquia','gravidade','po']};
/* comum não tem; raro e épico têm 1; lendário e mítico 2; divino e cósmico 3. O trancado (lk) fica */
const afixN=r=>r<1?0:r<3?1:r<5?2:3;
const rollAfix=it=>{const keep=it.lk&&it.a&&it.a.includes(it.lk)?[it.lk]:[],o=AFIX_OF[it.k].filter(t=>!keep.includes(t)).sort(()=>Math.random()-.5);it.a=[...keep,...o].slice(0,afixN(it.r))};
const afixV=(t,r)=>AFIX[t].v*(1+.6*r);
const afixTxt=it=>(it.a||[]).map(t=>`+${pct(afixV(t,it.r))} ${AFIX[t].txt}`).join(', ');
const gearMul=()=>(1+.01*lvShop('engaste'))*(skin('monarca')?1.25:1);
function affix(t){let v=0;for(const g of S.gear)if(g.on&&g.a&&g.a.includes(t))v+=afixV(t,g.r)*upMul(g.k);return v*gearMul()}

/* ---------- prestígio ---------- */
const SHOP=[
  {name:'Força e ritmo',n:{
    dano:{name:'Dano permanente',max:50,base:3,grow:1.22,txt:l=>`+${5*l}% de dano`},
    recarga:{name:'Recarga',max:5,base:6,grow:1.8,txt:l=>`Habilidades recarregam ${4*l}% mais rápido`},
    arranque:{name:'Arranque',max:2,base:10,grow:3,txt:l=>l?`Começa com: ${TOOLS[l].name.toLowerCase()}`:'Começa com a mão'}}},
  {name:'Automação',n:{
    autobuy:{name:'Compra automática',max:1,base:12,grow:1,txt:()=>'Compra sozinha as melhorias baratas'},
    autogeo:{name:'Geodos automáticos',max:1,base:8,grow:1,txt:()=>'Abre os geodos sozinho'},
    autoskill:{name:'Gatilho duplo',max:1,base:18,grow:1,txt:()=>'20% de chance de a habilidade gastar só um quarto da recarga'},
    pet:{name:'Coleira extra',max:1,base:25,grow:1,txt:()=>'+1 pet ativo'}}},
  {name:'Fortuna',n:{
    epico:{name:'Dedo de ouro',max:5,base:5,grow:1.7,txt:l=>`+${10*l}% de chance de lendário para cima`},
    essencia:{name:'Criador de pets',max:5,base:4,grow:1.6,txt:l=>`+${20*l}% de essência`},
    agenda:{name:'Agenda dobrada',max:5,base:5,grow:1.7,txt:l=>`${10*l}% de chance de dobrar as fichas`}}},
  {name:'Sem limite',n:{
    ressonancia:{name:'Ressonância Estelar',max:Infinity,base:10,grow:1.18,txt:l=>`${fmt1(Math.pow(1.04,l))}x de dano e minério`},
    afinidade:{name:'Afinidade Planetária',max:Infinity,base:8,grow:1.16,txt:l=>`+${6*l}% de minério ${em(PLANETS[S.x.af].name)}`},
    engaste:{name:'Engaste de Núcleo',max:Infinity,base:8,grow:1.15,txt:l=>`+${l}% no poder dos equipamentos`}}}];
const SHOP_ALL=Object.assign({},...SHOP.map(b=>b.n));
const lvShop=k=>S.x.shop[k]||0,shopCost=k=>Math.ceil(SHOP_ALL[k].base*Math.pow(SHOP_ALL[k].grow,lvShop(k)));
const canShop=k=>lvShop(k)<SHOP_ALL[k].max&&S.x.frag>=shopCost(k);
function buyShop(k){if(!canShop(k))return false;S.x.frag-=shopCost(k);S.x.shop[k]=lvShop(k)+1;return true}
/* Selos Cósmicos mudam regras, uma vez cada */
const SEALS={
  febre:{name:'Febre longa',cost:4,txt:'A febre dura 14 s em vez de 10 s'},escudo:{name:'Elevador reforçado',cost:5,txt:'O escudo do elevador começa em 125'},
  gemeos:{name:'Laço animal',cost:8,txt:'A habilidade do pet recarrega em metade do tempo'},polvora:{name:'Rastro de pólvora',cost:10,txt:'Cada bloco vale 2 tentativas do Boneco TNT'}};
function buySeal(k){if(S.x.sel[k]||S.x.selo<SEALS[k].cost)return false;S.x.selo-=SEALS[k].cost;S.x.sel[k]=true;return true}
const feverLen=()=>FEVER_TIME+(S.x.sel.febre?4:0)+(uni('passos')?5:0);
/* 4 pelo primeiro planeta terminado, e 3 a mais por planeta seguinte */
function fragGain(){
  let n=0;for(let i=0;i<=S.planet;i++)n+=(4+3*i)*(i<S.planet?1:S.dep.reduce((a,b)=>a+b,0)/(COLS*P().len));
  return Math.floor(n*(1+.3*S.gal)*(1+.1*tierOf('veterano'))*(1+.08*lvLiga(3))*(skin('espectro')?1.12:1)*(skin('cronos')?1.2:1));
}
const canPrestige=()=>S.planet>0&&!S.arrived;
function prestige(){
  if(!canPrestige())return 0;const n=fragGain();S.x.frag+=n;S.x.prest++;S.x.sp++;S.x.doneP[S.planet-1]++;
  restart();return n;
}
const TIER=['Bronze','Prata','Ouro','Diamante','Cósmico'];
const FEATS={
  veterano:{name:'Veterano do Abismo',txt:'Fazer prestígios',g:[1,5,15,50,150],v:()=>S.x.prest,b:'+10% de fragmentos por nível'},
  corredor:{name:'Corredor da Crosta',txt:'Chegar ao centro da Terra, em minutos',low:true,g:[15,8,4,1.5],v:()=>S.x.fast?S.x.fast/60:Infinity,b:'+5% de velocidade por nível'},
  mestre:{name:'Mestre de Planetas',txt:'Terminar cada um dos 7 planetas',g:[1,3,10,25],v:()=>Math.min(...S.x.doneP),b:'+10% de sinergia entre planetas por nível'},
  colecionador:{name:'Colecionador de Ferro',txt:'Armas no nível 25',g:[2,4,6],v:()=>Object.keys(ARMS).filter(k=>wl(k)>=25).length,b:'+15% de dano crítico por nível'},
  domador:{name:'Domador Espacial',txt:'Pets ascendidos',g:[1,3,6],v:()=>Object.keys(S.x.pets).filter(k=>petStage(k)>2).length,b:'O último nível dá +1 pet ativo'},
  caos:{name:'Sobrevivente do Caos',txt:'Vencer 3 calamidades numa mesma viagem',g:[1,10,50],v:()=>S.x.calRuns,b:'+12% de prêmio nas calamidades por nível'}};
const tierOf=k=>S.x.tier[k]||0;
const canFeat=k=>{const f=FEATS[k],t=tierOf(k);return t<f.g.length&&(f.low?f.v()<=f.g[t]:f.v()>=f.g[t])};
const featName=(k,t)=>FEATS[k].g.length-1===t?t>3?TIER[4]:k==='corredor'||k==='mestre'?TIER[3]:TIER[4]:TIER[t];
function claimFeat(k){if(!canFeat(k))return null;const t=tierOf(k);S.x.tier[k]=t+1;S.x.selo+=1+(t>2?1:0);gems(FEAT_GEM[t]);checkSkins();return`${featName(k,t)}, ${1+(t>2?1:0)} ${t>2?'Selos Cósmicos':'Selo Cósmico'} e ${FEAT_GEM[t]} gemas`}

/* ---------- trajes ---------- */
const TNT_CHANCE=.00000001;
const SKIN={
  operario:{name:'Operário Padrão',r:0,how:'Já é seu',txt:'+2% de coleta',c:['#ffb21e','#c9473a','#3a4a6a']},
  cobre:{name:'Escavador de Cobre',r:0,blocks:60,planet:0,txt:'+12% de minério',c:['#d08a4a','#b06a34','#6a4228']},
  astronauta:{name:'Astronauta da Poeira',r:0,blocks:120,planet:1,txt:'+8% de coleta',c:['#f3f6ff','#e4e8f4','#aab2c8']},
  geologo:{name:'Geólogo Sísmico',r:1,blocks:180,planet:2,txt:'+18% de geodos e 10% mais blocos raros',c:['#a8482c','#8a3a24','#4a2a22']},
  termico:{name:'Engenheiro Térmico',r:1,blocks:220,planet:3,txt:'25% menos calor e instabilidade',c:['#ffc04a','#c98a20','#5a4020']},
  mergulhador:{name:'Mergulhador de Pressão',r:2,blocks:300,planet:4,txt:'+30% de dano em Netuno, Saturno e Júpiter, +10% no refinador',c:['#4fb8d0','#3a7a92','#2a4a5a']},
  ciborgue:{name:'Ciborgue do Núcleo',r:2,feat:['veterano',3],txt:'+20% de velocidade e recarga 10% menor',c:['#4a5262','#343b48','#22262e']},
  espectro:{name:'Espectro Orbital',r:3,feat:['corredor',4],txt:'+35% de dano crítico e +12% de fragmentos',c:['#b08aff','#8a5ae0','#5a3aa8']},
  monarca:{name:'Monarca do Abismo',r:3,feat:['colecionador',3],txt:'+25% no poder dos equipamentos e +15% de bônus dos pets',c:['#ffd23f','#2a2036','#4a3a10']},
  guardiao:{name:'Guardião Criogênico',r:3,how:'Vença o Titã no Arcade',txt:'+20% de relíquias e 30% menos instabilidade',c:['#d8f8ff','#9ae0f4','#5aa8c8']},
  tnt:{name:'Boneco TNT',r:6,how:'0,000001% de chance a cada bloco quebrado',txt:'Troca a arma por dinamites que explodem em área',c:['#e0402a','#d8341e','#a8240e']},
  /* exclusivos da loja de gemas: 3% de bônus de coleção em vez de 1% */
  aureo:{name:'Titã de Ouro Estelar',r:5,gem:500,txt:'+60% de minério, +40% de coleta e +25% de pó',c:['#ffe27a','#d8a020','#7a5410']},
  quantico:{name:'Alquimista Quântico',r:5,gem:600,txt:'+50% de pó, aprimorar e reforjar 25% mais baratos, chance 1,3x acima do +5, e 1 em 4 desmontes rende o dobro',c:['#9affd8','#2fae8a','#124a44']},
  vazio:{name:'Arquiteto do Vazio',r:5,gem:750,txt:'+55% de dano crítico, +25% de dano dos pets, recarga 20% menor, e uma fissura recolhe tudo a cada 15 s',c:['#c9a0ff','#3a1a6a','#160a30']},
  meteoros:{name:'Senhor dos Meteoros',r:5,gem:850,txt:'+45% de dano, +35% de fichas, e um meteoro cai a cada 30 s',c:['#ff9a5a','#8a2f1a','#3a1410']},
  cronos:{name:'Rei Cronomante',r:5,gem:1000,txt:'+40% de velocidade, 1,3x de renda fora do jogo, +20% de fragmentos e poções 40% mais longas',c:['#fff0a0','#3a5ab0','#1a2a5a']}};
const exclusives=()=>S.x.skins.filter(k=>SKIN[k].gem).length;
const wardrobe=()=>1+.01*(S.x.skins.length-1-exclusives())+.03*exclusives();
/* a arma guardada volta sozinha: o traje só deixa de usar */
const skin=k=>S.x.skin===k,ownSkin=k=>S.x.skins.includes(k);
const skinPrice=k=>SKIN[k].blocks?value(SKIN[k].blocks):0;
function gainSkin(k){if(ownSkin(k))return false;S.x.skins.push(k);events.push({k:'skin',id:k});return true}
function buySkin(k){const s=SKIN[k];if(s.gem)return!ownSkin(k)&&payGem(s.gem)&&gainSkin(k);if(ownSkin(k)||!s.blocks||S.planet<s.planet&&!S.gal||S.money<skinPrice(k))return false;S.money-=skinPrice(k);return gainSkin(k)}
function checkSkins(){for(const k in SKIN){const f=SKIN[k].feat;if(f&&tierOf(f[0])>=f[1])gainSkin(k)}}
function wearSkin(k){if(!ownSkin(k))return false;S.x.skin=k;return true}
/* n tentativas de uma vez: mesma chance de sortear uma por uma */
function rollTnt(n=1){
  S.x.tnt+=n;if(ownSkin('tnt'))return false;
  if(Math.random()<(n===1?TNT_CHANCE:-Math.expm1(n*Math.log1p(-TNT_CHANCE)))){gainSkin('tnt');S.x.title='Mito Vivo da Pólvora';return true}
  return false;
}
/* a dinamite cai uma vez por segundo com o dano por segundo da sua ferramenta */
const tntPower=()=>pDmg()*Math.max(1,pHits())*meAvg();
function tntBlast(c,k=1){
  const d=tntPower()*k,l=pLoot(),row=S.dep[c],big=++S.x.throwN%5===0;
  events.push({k:'boom',c,row},{k:'dmg',who:'me',c,row,d:d*3.5,cr:big});
  if(big){lines(1);shakeUp(.5);return null}
  const g=dig(c,d*3.5,2,l);beside(c,x=>dig(x,d*1.8,1,l));shakeUp(.5);return g;
}

/* ---------- ganchos chamados pelas regras do jogo ---------- */
const heavy=()=>S.planet>3;
const xD=()=>(1+.05*lvShop('dano'))*Math.pow(1.04,lvShop('ressonancia'))*(1+.01*wlNow())*armUp()*(1+.06*lvLiga(1))*wardrobe()*uniSet()*(skin('meteoros')?1.45:1)*
  (heavy()?petCol('baleia',.05)*(1+affix('gravidade'))*(skin('mergulhador')?1.3:1):1);
const xL=()=>Math.pow(1.04,lvShop('ressonancia'))*(1+.06*lvLiga(0))*wardrobe()*uniSet()*(skin('aureo')?1.6:1)*(1+affix('sinergia')*Object.keys(S.x.pets).length)*
  petCol('cometa',.04)*(skin('cobre')?1.12:1)*(S.x.af===S.planet?1+.06*lvShop('afinidade'):1);
const xS=()=>(1+.05*tierOf('corredor'))*(skin('ciborgue')?1.2:1)*(skin('cronos')?1.4:1);
/* só enquanto dura: evento, calamidade e imposto */
const xTemp=()=>sober?1:(quick('veio')?2.5:1)*(S.x.cala?1.5:1)*(S.x.tax>0?.5:1)*(S.x.on.tesouro>0?2:1)*(alignHere()?1.3:1);
const xCritX=()=>petCol('escorpiao',.04)*(1+.15*tierOf('colecionador'))*(skin('espectro')?1.35:1)*(skin('vazio')?1.55:1)*(uni('coroa')?1.5:1);
const xRare=()=>(!sober&&S.x.cala&&S.x.cala.k===2?2:1)*(skin('geologo')?1.1:1)*(uni('olho')?1.25:1);
const xRelic=()=>(1+crossed())*(1+.1*lvPas('reliquia'))*(1+.08*lvLiga(4))*(1+affix('reliquia'))*petCol('polvo',.03)*(has('sonda',50)?2:1)*(skin('guardiao')?1.2:1);
function onBlock(c,r,sp,who){
  const x=S.x,t=sp?3:1;x.ore[S.planet]+=t;x.tot[S.planet]+=t;
  if(who==='me')gainXp(sp?3:1);
  if(sp&&Math.random()<DUST_CHANCE)events.push({k:'po',c,row:r,v:gainDust(dustDrop())});
  const q0=roomAt(c,r);if(q0&&x.salas.length<4){x.salas.push(q0.k);x.salaN++;events.push({k:'sala',c,row:r,i:q0.k})}
  if(Math.random()<geoChance()){x.geo++;events.push({k:'geo',c,row:r})}
  rollTnt(x.sel.polvora?2:1);contractStep(0);if(sp)contractStep(1);
  const q=quickGoal();if(q){q.k=(q.k||0)+1;if(q.k%25===0)fichas(1);if(sp&&++q.n>=QGOAL&&!q.got)quickPrize()}
  if(!S.planet&&!x.core&&r>=P().len/2){x.core=1;if(!x.fast||x.runT<x.fast)x.fast=x.runT}
  terrain(c,r,sp);if(who==='me')uniBlock();
}
function onBoss(k){
  S.x.ess+=Math.round(2*(1+.2*lvShop('essencia')));contractStep(2);rollTnt(25);
  const id=Object.keys(PETS).find(p=>PETS[p].planet===S.planet);
  if(k===3&&id||!Object.keys(S.x.pets).length)return addPet(k===3&&id?id:'toupeira');
  return null;
}
/* chamado quando um planeta termina e você parte */
function onLeave(){const x=S.x;x.doneP[S.planet]++;x.sp++;x.calRun=0;return refine(S.planet)}
function onRestart(){const x=S.x;x.pile={n:0,v:0};x.cal=0;x.cala=null;x.lote=0;x.dive=null;x.runT=0;x.core=0;x.calRun=0;x.crack=null}
let rainT=0;
function tickX(dt,fight){
  const x=S.x,per=collect()/60;x.runT+=dt;calRoom=Math.min(.6,calRoom+dt*.6);
  for(const k in x.on)if(k!=='chuvaC'&&(x.on[k]-=dt)<=0)delete x.on[k];
  for(let i=0;i<5;i++)x.cd[i]=Math.max(0,x.cd[i]-dt);
  x.qcd=Math.max(0,x.qcd-dt);x.calm=Math.max(0,x.calm-dt);x.tax=Math.max(0,x.tax-dt);x.acid=Math.max(0,x.acid-dt);
  sawHeat=Math.max(0,sawHeat-dt*.25);if(sawHot&&sawHeat<.3)sawHot=false;
  x.flow=Math.min(20,x.flow+per*dt);if(x.pile.n&&x.flow>0){const n=Math.min(x.pile.n,x.flow);sweep(n);x.flow-=n}
  if(fight||S.arrived)return;
  S.money+=museumRate()*dt;for(const i in S.rel)x.ore[Math.floor(i/3)]+=S.rel[i]*dt/120;
  if(x.cala){x.cala.t-=dt;if(x.cala.k>3&&x.pile.n){const f=Math.pow(.93,dt);x.pile.v*=f}if(x.cala.t<=0)endCalamity(false)}
  const soon=lvPas('acordar')*3+3;for(const m of S.crew)if(m.out>0&&((m.out-=dt)<=0||lvPas('acordar')&&m.out<CAL_TIME-(20-soon)))wake(m);
  tickSkin(dt);tickUni(dt);tickLand(dt);
  if(x.crack){x.crack.t-=dt;if(!done(x.crack.c))dig(x.crack.c,x.crack.d*dt,1,pLoot());if(x.crack.t<=0)x.crack=null}
  if(x.on.chuva>0){rainT+=dt;while(rainT>=1/6){rainT-=1/6;rainHit()}}
  if((x.petT+=dt)>=1){x.petT%=1;x.act.forEach((k,i)=>{const c=Math.max(0,Math.min(COLS-1,S.pos+(i%2?1:-1)*(1+(i>>1))));if(!done(c))dig(c,petDmg(k),1,pLoot())})}
  if((x.autoT+=dt)>=1){x.autoT%=1;automate()}
}
const autoOn=(shop,k)=>lvShop(shop)&&S.x.auto[k];
function automate(){
  if(autoOn('autobuy','buy'))for(let n=0;n<3;n++){const o=UPS.filter(u=>S.tool>=u.tool&&S.lv[u.id]<(u.max??Infinity)).map(u=>[u,quote(u,1).cost]).sort((a,b)=>a[1]-b[1])[0];if(o&&o[1]<=S.money*.25)buy(o[0],1);else break}
  if(autoOn('autogeo','geo')&&S.x.geo>0){const g=openGeode();say(`Geodo: ${g.txt}`)}
}
