/* ---------- progresso longo: pó, forja, alquimia, gemas, builds, expedições, salas e duplas ----------
   Carrega entre extras.js e regras.js. Não toca na página, então roda nos testes e no simulador. */
const freshP=()=>({gem:0,poT:0,up:{},pity:{},pedra:0,abOn:[true,true,true,true,true],petOn:true,crewOn:true,
  builds:[null,null,null],exp:[],expN:0,salas:[],salaN:0,tut:{},rank:{},wk:null,tw:-1,qx:null,skT:0,falas:true,
  /* baús: chaves, barra da garantia, abertos, dia da última chave certa, e os contadores das peças exclusivas */
  bk:{},bp:0,bn:0,bd:-1,uB:0,uT:0});
const plural=(n,a,b)=>`${fmt(n)} ${n===1?a:b}`;

/* ---------- Pó Estelar ---------- */
const dustMul=()=>(rule('gravidade')?1.4:1)*(skin('aureo')?1.25:1)*(skin('quantico')?1.5:1)*(1+affix('po'))*(active('po')?2:1);
/* na mina, todos os bônus valem; no desmonte há um teto, senão subir e desmontar criaria pó do nada */
const cutMul=()=>Math.min(1.5,dustMul());
function gainDust(v){v*=dustMul();S.po+=v;S.x.poT+=v;return v}
const DUST_CHANCE=.15,dustDrop=()=>1+.25*S.planet+.5*S.gal;

/* ---------- aprimorar: +1 a +15 em cada peça vestida e na arma ----------
   O nível fica no lugar da peça, não no item: trocar de capacete não perde nada. */
const UP_MAX=15,UP_ODDS=[1,1,1,1,1,.8,.72,.65,.57,.5,.45,.4,.35,.3,.25];
const upN=k=>S.x.up[k]||0,pityOf=k=>S.x.pity[k]||0;
const upMul=k=>{const n=upN(k);return 1+.06*n+.1*Math.floor(n/5)};
const armUp=()=>{const n=upN('arma');return 1+.025*n+.05*Math.floor(n/5)};
const upOdds=k=>{const n=upN(k);return n>=UP_MAX?0:pityOf(k)>=.999?1:Math.min(1,UP_ODDS[n]*(n>4&&skin('quantico')?1.3:1))};
const forgeCut=()=>skin('quantico')?.75:1;
const upCost=k=>{const n=upN(k);return{po:Math.ceil(2*Math.pow(1.55,n)*forgeCut()),money:value(8+4*n)*forgeCut(),frag:n<10?0:2*(n-9)}};
const upReady=k=>k==='arma'||!!gearOn(k);
function canUp(k,stone=false){
  const c=upCost(k);return upReady(k)&&upN(k)<UP_MAX&&S.po+1e-6>=c.po&&S.money>=c.money&&(!c.frag||(stone?S.x.pedra>0:S.x.frag>=c.frag));
}
/* falhar nunca quebra nem tira nível: só enche a piedade, que garante a próxima */
function doUp(k,stone=false){
  if(!canUp(k,stone))return null;
  const c=upCost(k),n=upN(k),ok=Math.random()<upOdds(k);S.money-=c.money;
  if(c.frag)stone?S.x.pedra--:S.x.frag-=c.frag;
  if(ok||!(c.frag&&stone))S.po=Math.max(0,S.po-c.po);
  if(ok){S.x.up[k]=n+1;S.x.pity[k]=0}else S.x.pity[k]=Math.min(1,pityOf(k)+(n<10?.25:.2)*(active('piedade')?2:1));
  return{ok,n:upN(k)};
}
/* aura do boneco: a peça vestida mais aprimorada */
const aura=()=>Math.max(upN('arma'),...S.gear.filter(g=>g.on).map(g=>upN(g.k)));

/* ---------- alquimia ---------- */
const RECIPES={sorte:6,furia:6,ganancia:8,forca:8,po:12,piedade:10};
const brewCost=id=>Math.ceil(RECIPES[id]*(1+.5*S.gal));
function brew(id){if(!RECIPES[id]||!pay(brewCost(id)))return false;S.pots[id]=(S.pots[id]||0)+1;return true}

/* ---------- gemas: só vêm jogando ---------- */
const gems=n=>{S.x.gem+=n;return n};
function payGem(n){if(S.x.gem<n)return false;S.x.gem-=n;return true}
const MIS_GEM=6,ACH_GEM=20,FEAT_GEM=[20,40,60,100,150],WEEK_GOAL=12,WEEK_GEM=100,TITAN_GEM=50;
const weekKey=(now=NOW())=>Math.floor((utcDay(now)+3)/7);
function week(){const w=weekKey();if(!S.x.wk||S.x.wk.w!==w)S.x.wk={w,n:0,got:false};return S.x.wk}
const canWeek=()=>{const w=week();return!w.got&&w.n>=WEEK_GOAL};
function claimWeek(){if(!canWeek())return null;week().got=true;gems(WEEK_GEM);S.x.pedra++;return`${WEEK_GEM} gemas e 1 Pedra de Proteção`}
/* o Titã do fim de semana paga gemas uma vez por semana */
function titanGems(){const w=weekKey();if(S.x.tw===w||!weekend())return 0;S.x.tw=w;return gems(TITAN_GEM)}
/* quem já jogava recebe as gemas das conquistas que já tinha */
function veteranGems(){
  let n=S.ach.length*ACH_GEM;for(const k in S.x.tier)for(let i=0;i<S.x.tier[k];i++)n+=FEAT_GEM[i];
  if(S.gal||S.planet)n+=40;return n?gems(n):0;
}

/* ---------- loja de gemas ---------- */
const SKIPS=[{h:1,cost:20},{h:4,cost:60},{h:12,cost:150}];
/* adiantar o relógio: rende a produção atual e empurra baú grátis, expedições e recargas */
const skipGain=h=>without(income)*3600*h;
function skipTime(i){
  const k=SKIPS[i];if(S.arrived||!payGem(k.cost))return 0;
  const v=skipGain(k.h),ms=k.h*HOUR;S.money+=v;S.free-=ms;S.x.exp.forEach(e=>e.t-=ms);
  S.x.cd=[0,0,0,0,0];S.x.qcd=0;S.crew.forEach(m=>m.cd=0);S.evWait=Math.max(0,S.evWait-ms/1000);return v;
}
const CALL_COST=25,canCall=()=>!calendar(NOW(),0).on&&S.x.gem>=CALL_COST;
/* chama agora o próximo evento da agenda, só para você */
function callEvent(){
  if(!canCall())return null;payGem(CALL_COST);const n=calendar(NOW(),1).next[0],i=QUICK.findIndex(q=>q.id===n.id);
  S.x.qx={i,t:NOW()+QUICK_LEN};return QUICK[i];
}
const dustChest=()=>Math.round((14+7*S.planet)*(1+.5*S.gal));
const STORE=[
  {id:'po',ico:'po',name:'Baú de Pó',cost:30,txt:()=>`${dustChest()} de Pó Estelar`,more:'Quanto mais longe você está, mais pó vem no baú.',go(){const v=dustChest();S.po+=v;S.x.poT+=v}},
  {id:'liga',ico:'barra',name:'Saco de ligas',cost:25,txt:()=>'8 barras e 200 t de dois minérios',more:'Vem minério do planeta atual e do anterior.',go(){S.x.bar+=8;S.x.ore[S.planet]+=200;S.x.ore[Math.max(0,S.planet-1)]+=200}},
  {id:'ess',ico:'pata',name:'Essência de pet',cost:25,txt:()=>'25 de essência',more:'Serve para subir o nível dos pets.',go(){S.x.ess+=25}},
  {id:'pedra',ico:'escudo',name:'Pedra de Proteção',cost:20,txt:()=>'Substitui os fragmentos do +11 ao +15',more:'Se o aprimoramento falhar com a pedra, o pó volta para você.',go(){S.x.pedra++}},
  {id:'key',ico:'chave',name:'Chave Cósmica',cost:15,txt:()=>'1 entrada no Arcade, a qualquer hora',more:'Também cai de contratos, da trilha do mês e do sétimo dia de login.',go(){S.x.key++}}];
function buyStore(i){if(!payGem(STORE[i].cost))return false;STORE[i].go();return true}

/* ---------- habilidades automáticas ----------
   Cada uma espera a hora certa em vez de disparar à toa. */
const rareNear=()=>{for(const c of span())for(let r=S.dep[c];r<S.dep[c]+3;r++)if(special(c,r)||roomAt(c,r))return true;return false};
const TRIGGER=[()=>true,()=>S.x.pile.n>=20,()=>!!S.x.cala||S.x.cal>=75,f=>f||rareNear(),()=>S.crew.length>0];
const WHEN=['Assim que recarrega','Com 20 minérios no chão','Com a instabilidade em 75%','Com bloco raro por perto ou chefe','Assim que recarrega e quando você volta ao jogo'];
const autoPick=fight=>ABIL.findIndex((_,i)=>S.x.abOn[i]&&lvAb(i)>0&&!(S.x.cd[i]>0)&&TRIGGER[i](fight));

/* ---------- duplas: dois amigos lado a lado cavam mais rápido ---------- */
const DUOS=[[0,1,'Dupla Raiz'],[2,5,'Peso Pesado'],[3,4,'Faro Fino']];
function mate(m){
  const d=DUOS.find(d=>d[0]===m.i||d[1]===m.i);if(!d||m.out>0)return null;
  const o=S.crew.find(x=>x.i===(d[0]===m.i?d[1]:d[0]));return o&&!(o.out>0)&&Math.abs(o.col-m.col)===1?o:null;
}
const duo=m=>mate(m)?1.4:1;

/* ---------- 3 builds de um toque ---------- */
const BUILDS=['Minério e pó','Chefes','Parado'];
function saveBuild(i){S.x.builds[i]={skin:S.x.skin,w:S.x.w,mode:S.mode,gear:S.gear.filter(g=>g.on).map(g=>g.id),act:[...S.x.act],abOn:[...S.x.abOn]};return S.x.builds[i]}
function useBuild(i){
  const b=S.x.builds[i];if(!b)return false;
  if(ownSkin(b.skin))wearSkin(b.skin);wield(b.w);S.x.act=b.act.filter(k=>petL(k)&&!petAway(k)).slice(0,petSlots());S.x.abOn=[...b.abOn];
  /* item que já foi fundido ou desmontado: entra o melhor do mesmo lugar */
  S.gear.forEach(g=>g.on=false);for(const k in GEAR){const o=S.gear.filter(g=>g.k===k),it=o.find(g=>b.gear.includes(g.id))||o.sort((x,y)=>y.r-x.r)[0];if(it)it.on=true}
  S.mode=b.mode;equipBest();return true;
}

/* ---------- expedições: um pet viaja no relógio de verdade, com o jogo aberto ou fechado ---------- */
const EXPS=[
  {h:.5,name:'Cratera vizinha',po:4,ess:3,geo:.4},
  {h:2,name:'Lua sem nome',po:12,ess:8,geo:1,pot:1},
  {h:8,name:'Cinturão distante',po:36,ess:20,geo:2,pot:2,pedra:1,gem:5,rel:.5}];
const expSlots=()=>1+(Object.keys(S.x.pets).length>=4?1:0)+(S.gal?1:0);
const petAway=k=>S.x.exp.some(e=>e.k===k);
const expMul=k=>1+.04*petL(k);
function sendExp(k,i){
  if(!petL(k)||petAway(k)||S.x.exp.length>=expSlots()||!EXPS[i])return false;
  S.x.act=S.x.act.filter(p=>p!==k);S.x.exp.push({k,i,t:NOW()+EXPS[i].h*HOUR});return true;
}
const expReady=e=>NOW()>=e.t;
function claimExp(j){
  const e=S.x.exp[j];if(!e||!expReady(e))return null;
  const x=EXPS[e.i],m=expMul(e.k),o=[];S.x.exp.splice(j,1);S.x.expN++;
  o.push(`${fmt(gainDust(x.po*m*(1+.5*S.gal)))} de pó`);const s=Math.round(x.ess*m);S.x.ess+=s;o.push(`${s} de essência`);
  const g=Math.floor(x.geo)+(Math.random()<x.geo%1?1:0);if(g){S.x.geo+=g;o.push(plural(g,'geodo','geodos'))}
  if(x.pot){const n=events.length;for(let n=0;n<x.pot;n++)addPot();events.length=n;o.push(plural(x.pot,'poção','poções'))}
  if(x.pedra){S.x.pedra+=x.pedra;o.push('1 Pedra de Proteção')}if(x.gem){gems(x.gem);o.push(x.gem+' gemas')}
  if(x.rel&&Math.random()<x.rel)o.push('Relíquia: '+relicUp());
  if(S.x.act.length<petSlots())S.x.act.push(e.k);return o;
}
/* sobe uma relíquia do planeta atual; se for nova, entra no museu */
function relicUp(){const i=S.planet*3+Math.floor(Math.random()*3);S.rel[i]=(S.rel[i]||0)+1;return RELICS[i]}

/* ---------- salas secretas: três portas por planeta, sempre no mesmo lugar da seed ---------- */
const ROOM_AT=[.24,.55,.86];
let roomKey='',roomList=[];
function rooms(){
  const k=[S.seed,S.gal,S.planet].join();if(k===roomKey)return roomList;roomKey=k;
  const q=S.seed%991+S.planet*17+3,L=P().len;
  roomList=ROOM_AT.map((f,i)=>{let r=Math.floor(L*(f+.08*rnd(q+i,6.1))),c=Math.floor(rnd(q+i,7.1)*COLS);while(formAt(c,r))r++;return{k:Math.floor(rnd(q+i,8.1)*3),c,r}});
  return roomList;
}
const roomAt=(c,r)=>rooms().find(q=>q.c===c&&q.r===r);
const SALAS=[
  {name:'Fonte Termal',c:'#7ff0ff',txt:'Água quente brota da parede. A equipe já tirou as botas.',o:[
    {name:'Mergulhar',txt:'Zera todas as recargas e dispara a febre',go(){S.x.cd=[0,0,0,0,0];S.x.qcd=0;S.crew.forEach(m=>{m.cd=0;m.out=0});S.fever.n=0;S.fever.t=feverLen()}},
    {name:'Encher os cantis',txt:'3 poções para a Bolsa',go(){const n=events.length;for(let i=0;i<3;i++)addPot();events.length=n}},
    {name:'Descansar',txt:'A instabilidade para por 3 minutos',go(){S.x.calm=180;S.x.cala=null}}]},
  {name:'Altar de Troca',c:'#c48cff',txt:'A pedra pede alguma coisa. Ela sempre paga, do jeito dela.',o:[
    {name:'Oferecer a calma',txt:'+50% de dano por 5 minutos, mas a instabilidade vai a 90%',go(){S.x.on.bencao=300;if(!S.x.cala)S.x.cal=90}},
    {name:'Oferecer dinheiro',txt:'Custa 25% do seu dinheiro e dá um equipamento de golem',go(){S.money*=.75;const n=events.length;rollGear('final');events.length=n}},
    {name:'Só observar',txt:'Pega o pó que caiu do altar',go(){gainDust(8+3*S.planet)}}]},
  {name:'Cemitério de Sondas',c:'#ffa53d',txt:'Dezenas de sondas antigas. Uma ainda pisca.',o:[
    {name:'Desmontar tudo',txt:'Rende Pó Estelar',go(){gainDust(12+5*S.planet)}},
    {name:'Fundir a sucata',txt:'5 barras refinadas',go(){S.x.bar+=5}},
    {name:'Seguir o sinal',txt:'Leva a uma relíquia deste planeta',go(){relicUp()}}]}];
function openRoom(j){const k=S.x.salas[0],o=k!==undefined&&SALAS[k].o[j];if(!o)return null;S.x.salas.shift();o.go();return o}

/* ---------- trajes exclusivos: o que acontece sozinho com eles ---------- */
function tickSkin(dt){
  const x=S.x;if(!skin('vazio')&&!skin('meteoros')){x.skT=0;return}
  x.skT+=dt;const every=skin('vazio')?15:30;if(x.skT<every)return;x.skT%=every;
  if(skin('vazio')){sweep(Infinity,1.15);for(let c=0;c<COLS;c++)if(!done(c))dig(c,pDmg()*1.5,1,pLoot());events.push({k:'fissura'})}
  else{const o=[...S.dep.keys()].filter(c=>!done(c)),c=o[Math.floor(Math.random()*o.length)];if(c===undefined)return;events.push({k:'boom',c,row:S.dep[c]});dig(c,pDmg()*10,2,pLoot()*2);if(Math.random()<.35)fichas(1)}
}

/* ---------- terreno: cada planeta tem uma mania própria, sempre a favor de quem cava ---------- */
const TERRENO=[
  {name:'Raízes',txt:'Cada bloco quebrado enfraquece os vizinhos em 8%'},
  {name:'Regolito solto',txt:'1 em cada 8 blocos desaba e leva o de baixo junto'},
  {name:'Bolsas de gelo',txt:'Bloco raro solta vapor: 30% mais velocidade por 6 s'},
  {name:'Rocha quente',txt:'Ficar na mesma coluna amolece a pedra: até 40% mais dano em 20 s'},
  {name:'Chuva de diamante',txt:'Seu crítico às vezes solta um diamante'},
  {name:'Poeira de anel',txt:'A cada 12 linhas, 4 são de poeira e quebram na metade dos golpes'},
  {name:'Relâmpagos',txt:'A cada 12 s um raio cai na coluna mais atrasada'}];
const land=()=>TERRENO[S.planet];
const dusty=r=>S.planet===5&&r%12<4;
let warmC=-1,warmT=0,zapT=0,falling=false;
const softRock=()=>S.planet===3?1+.4*Math.min(1,warmT/20):1;
function terrain(c,r,sp){
  if(S.planet===0)beside(c,x=>{if(!done(x))S.hp[x]*=.92});
  else if(S.planet===1&&!falling&&!done(c)&&Math.random()<.125){falling=true;events.push({k:'queda',c,row:r});breakBlock(c,pLoot());falling=false}
  else if(S.planet===2&&sp){S.x.on.vapor=6;events.push({k:'vapor',c,row:r})}
}
function terrainCrit(c,row){if(S.planet===4&&Math.random()<.04)events.push({k:'diamante',c,row,m:cash(2)})}
function tickLand(dt){
  if(S.pos===warmC)warmT+=dt;else{warmC=S.pos;warmT=0}
  if(S.planet!==6||(zapT+=dt)<12)return;zapT%=12;
  const c=S.dep.reduce((b,d,i)=>d<S.dep[b]?i:b,0);if(done(c))return;events.push({k:'raio',c,row:S.dep[c]});dig(c,pDmg()*6,2,pLoot());
}
/* o ajudante vai para a coluna escolhida, se ela ainda tiver pedra */
function post2(m,d){for(let c=m.col+d;c>=0&&c<COLS;c+=d)if(!done(c)){m.col=c;return true}return false}
