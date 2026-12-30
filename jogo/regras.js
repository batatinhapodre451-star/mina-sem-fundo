/* ---------- regras ---------- */
const KEY='mina-sem-fundo-v3',COLS=7;
/* mult: força · auto: golpes por segundo · pierce: blocos por golpe · wide: colunas · heat: esquenta */
const TOOLS=[
  {name:'Mão',cost:0,mult:1,auto:0,pierce:1,wide:1,info:'Só cava quando você clica'},
  {name:'Picareta',cost:70,mult:3,auto:1,pierce:1,wide:1,info:'3x mais forte, já bate sozinha e libera a equipe'},
  {name:'Britadeira',cost:900,mult:3,auto:4,pierce:1,wide:1,info:'Golpes muito rápidos. Libera o motor'},
  {name:'Broca',cost:8000,mult:9,auto:3,pierce:1,wide:1,info:'Cada golpe bate 3x mais forte'},
  {name:'Broca dupla',blocks:60,planet:1,mult:11,auto:3,pierce:1,wide:2,info:'Cava 2 colunas de uma vez'},
  {name:'Broca térmica',blocks:80,planet:2,mult:22,auto:3,pierce:1,wide:1,heat:true,info:'Esquenta até 2,5x, guarda o calor entre blocos e queima as colunas vizinhas'},
  {name:'Broca a laser',blocks:100,planet:3,mult:40,auto:3,pierce:4,wide:1,info:'Atravessa até 4 blocos por golpe'},
  {name:'Tatuzão',blocks:130,planet:4,mult:55,auto:3,pierce:2,wide:3,info:'Cava 3 colunas de uma vez, niveladas'},
  {name:'Tatuzão Titã',blocks:150,planet:6,mult:75,auto:3,pierce:2,wide:5,info:'A forma final do tatuzão: cava 5 colunas de uma vez'}];
/* pow: força · loot: valor do minério · cd/act: recarga e duração da habilidade, em segundos */
const CREW=[
  {name:'Zé',planet:0,cost:300,pow:1,loot:1,color:'#4fe0c4',info:'Cava uma coluna sozinho',skill:'Turbo',txt:'cava 4x mais rápido por 12 s',cd:45,act:12},
  {name:'Bia',planet:0,cost:1800,pow:1,loot:1.5,color:'#ff8ad8',info:'O minério dela vale 50% a mais',skill:'Chuva de ouro',txt:'minério de todos vale 3x por 12 s',cd:70,act:12},
  {name:'Tonhão',blocks:50,planet:1,pow:2.5,loot:1,color:'#ff7a4f',info:'Força 2,5x',skill:'Soco',txt:'quebra 5 blocos, ou tira 8% do chefe',cd:50,act:0},
  {name:'Lurdes',blocks:70,planet:2,pow:2,loot:2,color:'#c48cff',info:'Força 2x e minério vale o dobro',skill:'Garimpo',txt:'acha 1 item para a bolsa',cd:100,act:0},
  {name:'Chico',blocks:80,planet:3,pow:4,loot:1.5,color:'#7fc8ff',info:'Força 4x e minério 50% a mais',skill:'Grito',txt:'dano de todos 2x por 10 s',cd:75,act:10},
  {name:'Rosa',blocks:90,planet:4,pow:5,loot:3,color:'#a6f06a',info:'Força 5x e minério vale o triplo',skill:'Avalanche',txt:'quebra 2 linhas, ou tira 10% do chefe',cd:90,act:0},
  {name:'Órbi',blocks:110,planet:5,pow:6,loot:3,color:'#ffe27a',drone:true,info:'Drone orbital com força 6x e minério triplo',skill:'Raio orbital',txt:'quebra 10 blocos da coluna mais atrasada, ou tira 12% do chefe',cd:80,act:0}];
/* diâmetro real em km; camadas da superfície até o centro */
const PLANETS=[
  {name:'Terra',hp:10,grow:1.108,a:.5,val:3,art:'da Terra',to:'a Terra',km:12742,len:140,col:'#3f7fd0',sky:'#2b3a63',layers:[['Solo','#7a5234','#e0b07a'],['Rocha','#62636e','#cfd2de'],['Manto','#8a3a20','#ff9a4f'],['Núcleo externo','#a8570f','#ffd23f'],['Núcleo interno','#b98a2a','#fff0a0']]},
  {name:'Lua',hp:9000000,val:1000,art:'da Lua',to:'a Lua',km:3475,len:100,col:'#b9bcc8',sky:'#10101c',layers:[['Regolito','#76767e','#d8d8e0'],['Basalto','#45454f','#9fa3b8'],['Manto lunar','#5d5466','#cfc0e0'],['Núcleo lunar','#8a6a4a','#ffd8a8']]},
  {name:'Marte',hp:87000000,val:20000,art:'de Marte',to:'Marte',km:6779,len:170,col:'#d0603a',sky:'#8a5a4a',layers:[['Poeira vermelha','#9a4a2c','#ffb08a'],['Basalto marciano','#5a3430','#d08a78'],['Manto marciano','#7a2c22','#ff8a5a'],['Núcleo de ferro','#8a5a30','#ffd090']]},
  {name:'Vênus',hp:600000000,val:400000,art:'de Vênus',to:'Vênus',km:12104,len:180,col:'#e8b060',sky:'#a87a30',layers:[['Crosta vulcânica','#6a4a24','#ffc868'],['Rio de lava','#8a2a10','#ff7a2f'],['Manto de Vênus','#7a3a18','#ffa040'],['Núcleo de Vênus','#a06018','#ffe080']]},
  {name:'Netuno',hp:2600000000,val:8000000,art:'de Netuno',to:'Netuno',km:49244,len:190,col:'#4f7ae0',sky:'#1a2a6a',layers:[['Atmosfera','#2a4a9a','#9ac0ff'],['Gelo','#4a7aa0','#e0f8ff'],['Oceano de amônia','#1f5a6a','#7ff0ff'],['Núcleo gelado','#3a4a5a','#cfe4ff']]},
  {name:'Saturno',hp:5200000000,val:150000000,art:'de Saturno',to:'Saturno',km:116460,len:200,col:'#e0c080',sky:'#4a3a5a',layers:[['Nuvens','#9a8050','#ffeab0'],['Hidrogênio líquido','#6a5a40','#e8d090'],['Hidrogênio metálico','#5a5a70','#d0d8ff'],['Núcleo de Saturno','#6a4a30','#ffc080']]},
  {name:'Júpiter',hp:23000000000,val:3000000000,art:'de Júpiter',to:'Júpiter',km:139820,len:220,col:'#d09a70',sky:'#2a1f38',layers:[['Nuvens de amônia','#8a6048','#ffd8b8'],['Hidrogênio líquido','#6a4040','#ffb0a0'],['Hidrogênio metálico','#40365a','#c48cff'],['Núcleo difuso','#5a2a50','#ff8ad8']]}];
/* cada sistema repete a jornada com outros mundos e cores */
const SYSTEMS=[
  {name:'Sistema Solar'},
  {name:'Alfa Centauri',hue:150,planets:['Próxima','Centária','Rubra','Vórtice','Glacial','Titânia','Colosso']},
  {name:'Trappist-1',hue:250,planets:['Trappist b','Trappist c','Trappist d','Trappist e','Trappist f','Trappist g','Trappist h']},
  {name:'Kepler-90',hue:70,planets:['Kepler b','Kepler c','Kepler i','Kepler d','Kepler e','Kepler f','Kepler g']}];
/* o segundo destino de cada viagem leva a outra estrela */
const STARS=['Sirius','Vega','Rigel','Antares','Altair','Capella','Deneb','Mimosa'];
const starName=g=>{const n=Math.floor((g-1)/STARS.length);return STARS[(g-1)%STARS.length]+(n?' '+(n+1):'')};
const system=(g,via=S.via)=>g&&via?{name:starName(g),hue:(g*83+40)%360,planets:PLANETS.map((_,i)=>`${starName(g)} ${'bcdefgh'[i]}`)}
  :SYSTEMS[g]||{name:'Andrômeda '+(g-3),hue:g*97%360,planets:PLANETS.map((_,i)=>`Andrômeda ${g-3}-${i+1}`)};
/* cada sistema depois do Solar tem uma regra; risk separa a rota de risco da rota de fartura */
const RULES={
  ressonancia:{name:'Ressonância',c:'#7ff0ff',risk:false,txt:'Golpe crítico acerta em cruz: os lados e o bloco de baixo. +5% de chance de crítico'},
  veios:{name:'Veios Duplos',c:'#ffd23f',risk:false,txt:'O dobro de blocos raros, mas todos os blocos são 30% mais duros'},
  eco:{name:'Eco Temporal',c:'#c48cff',risk:false,txt:'Habilidades da equipe recarregam 25% mais rápido'},
  escuridao:{name:'Escuridão',c:'#9fb4ff',risk:true,txt:'A lanterna alcança pouco, mas há 3x mais baús perdidos'},
  ninho:{name:'Ninho',c:'#ff4f7b',risk:true,txt:'O dobro de chefes, e cada golem guarda um nível de relíquia'},
  gravidade:{name:'Gravidade Extrema',c:'#ffa53d',risk:true,txt:'Poções duram 40% menos, mas reciclar rende 40% mais Pó Estelar'}};
const rule=id=>S.rule===id;
/* a oferta sai da seed: recarregar a página não sorteia de novo */
function routes(){
  return[false,true].map((risk,i)=>{const o=Object.keys(RULES).filter(k=>RULES[k].risk===risk&&k!==S.rule);return o[Math.floor(rnd(S.seed%997+i*13.7,S.gal+2.9)*o.length)]});
}
function shift(hex,deg){
  const n=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),mx=Math.max(...n),mn=Math.min(...n),d=mx-mn,l=(mx+mn)/2;
  if(!d)return hex;
  const h=(mx===n[0]?(n[1]-n[2])/d+6:mx===n[1]?(n[2]-n[0])/d+2:(n[0]-n[1])/d+4)*60+deg,q=d/(1-Math.abs(2*l-1));
  const f=k=>{const t=(k+h/30)%12;return Math.round(255*(l-q*Math.min(l,1-l)*Math.max(-1,Math.min(t-3,9-t,1)))).toString(16).padStart(2,'0')};
  return'#'+f(0)+f(8)+f(4);
}
const worlds={};
function world(i,g=S.gal,via=S.via){
  if(!g)return PLANETS[i];
  const k=g+':'+via+':'+i;if(worlds[k])return worlds[k];
  const y=system(g,via),p=PLANETS[i],n=y.planets[i];
  return worlds[k]={...p,name:n,to:n,art:'de '+n,col:shift(p.col,y.hue),sky:shift(p.sky,y.hue),layers:p.layers.map(l=>[l[0],shift(l[1],y.hue),shift(l[2],y.hue)])};
}
const SPECIALS=[null,
  {name:'Veio de ouro',x:5,w:50,c:'#ffd23f'},{name:'Esmeralda',x:10,w:27,c:'#4ff08a'},
  {name:'Diamante',x:25,w:14,c:'#bff4ff'},{name:'Baú perdido',x:60,w:10,c:'#ffb21e'},{name:'Meteorito',x:150,w:2,c:'#ff5fd2'},
  /* só existe durante a chuva de cristais */
  {name:'Cristal estelar',x:20,w:0,c:'#9fb4ff'},
  /* instáveis: explodem os vizinhos ao quebrar, e podem se encadear */
  {name:'Gás comprimido',x:3,w:14,c:'#a6f06a'},{name:'Geodo instável',x:8,w:8,c:'#ff8ad8'}];
const UPS=[
  {id:'forca',name:'Força',base:10,grow:1.3,tool:0,desc:l=>`Força ${fmt(pDmg())}. Dobra a cada 10 níveis`},
  {id:'refino',name:'Refinaria',base:40,grow:1.45,tool:0,desc:l=>`Minério vale ${fmt(100+25*l)}%`},
  {id:'sorte',name:'Faro',base:30,grow:1.35,max:30,tool:0,desc:l=>`${(8+.5*l).toFixed(1).replace('.',',')}% de blocos raros`},
  {id:'treino',name:'Treino da equipe',base:200,grow:1.5,max:40,tool:1,desc:l=>`Equipe cava com ${100+25*l}% da força base`},
  {id:'motor',name:'Motor',base:1500,grow:1.3,max:30,tool:2,desc:l=>`+${(.2*l).toFixed(1).replace('.',',')} golpe por segundo`},
  {id:'critico',name:'Golpe crítico',base:120,grow:1.45,max:30,tool:0,desc:l=>`${l}% de chance de dano ${fmt1(critX())}x`},
  {id:'dinamite',name:'Dinamite',base:500,grow:1.5,max:20,tool:1,desc:l=>`${l}% de chance de explodir as colunas vizinhas`},
  {id:'caca',name:'Caça-chefe',base:400,grow:1.5,max:30,tool:1,desc:l=>`+${15*l}% de dano em chefes`},
  {id:'alquimia',name:'Alquimia',base:300,grow:1.5,max:20,tool:1,desc:l=>`Poções duram ${potTime()} s e caem ${10*l}% mais`},
  {id:'coleta',name:'Coletores',base:150,grow:1.35,max:40,tool:1,desc:l=>`Recolhem ${fmt(without(collect))} blocos por minuto`}];
const POTS={
  furia:{name:'Poção de fúria',short:'Fúria',c:'#ff5a4f',v:2,txt:'Sua ferramenta ataca 2x mais rápido',ok:()=>S.tool>0},
  forca:{name:'Poção de força',short:'Força',c:'#ffa53d',v:2,txt:'Dano 2x para você e a equipe',ok:()=>true},
  agilidade:{name:'Poção de agilidade',short:'Agilidade',c:'#4fe0c4',v:2,txt:'Ajudantes atacam 2x mais rápido',ok:()=>S.crew.length>0},
  ganancia:{name:'Poção de ganância',short:'Ganância',c:'#ffd23f',v:2,txt:'Minério vale 2x',ok:()=>true},
  sorte:{name:'Poção da sorte',short:'Sorte',c:'#6fdc6a',v:.12,txt:'Mais blocos raros aparecem',ok:()=>true},
  auto:{name:'Auto clique',short:'Auto clique',c:'#9fb4ff',v:1,txt:'Clica sozinho 8 vezes por segundo',ok:()=>false},
  bomba:{name:'Bomba',short:'Bomba',c:'#c3c6d1',txt:'2 linhas de blocos ou 12% do chefe',ok:()=>true},
  /* só saem da alquimia */
  po:{name:'Poção de pó',short:'Pó',c:'#c084fc',v:2,txt:'Pó Estelar em dobro na mina',ok:()=>false},
  piedade:{name:'Poção de piedade',short:'Piedade',c:'#ff9ecb',v:2,txt:'Falhas na Forja enchem a piedade em dobro',ok:()=>false}};
/* sóbrio: calcula sem poções nem habilidades ligadas */
let sober=false;
const active=id=>!sober&&S.buffs[id]>0;
const buff=id=>active(id)?POTS[id].v:1;
const skillOn=i=>!sober&&S.crew.some(m=>m.i===i&&m.act>0);
const potTime=()=>(30+3*S.lv.alquimia)*(rule('gravidade')?.6:1)*(skin('cronos')?1.4:1);
/* febre: blocos e cliques enchem o anel; cheio, dá velocidade e minério em dobro */
const FEVER_TIME=10;let feverRoom=0;
const feverOn=()=>!sober&&S.fever.t>0?2:1;
function charge(v){
  const f=S.fever;if(f.t>0)return;
  f.n+=v;if(f.n>=100){f.n=0;f.t=feverLen()}
}
const feverClick=()=>charge(.25);
/* blocos carregam no máximo 1 por segundo, para máquinas largas não viverem em febre */
function feverBlock(){if(feverRoom>=1){feverRoom--;charge(1)}}
function tickFever(dt){feverRoom=Math.min(2,feverRoom+dt);S.fever.t=Math.max(0,S.fever.t-dt)}
const potChance=who=>.014*(1+.1*S.lv.alquimia)*boost(who,'fortuna')*(1+.1*T('colecionador'));
function without(fn){sober=true;const v=fn();sober=false;return v}
function addPot(c,row){
  const ids=Object.keys(POTS).filter(k=>POTS[k].ok()),id=ids[Math.floor(Math.random()*ids.length)];
  S.pots[id]=(S.pots[id]||0)+1;events.push({k:'pot',id,c,row});return id;
}
function give(id,n=1){S.pots[id]=(S.pots[id]||0)+n;events.push({k:'pot',id})}
function tickBuffs(dt){for(const k in S.buffs)if((S.buffs[k]-=dt)<=0)delete S.buffs[k]}
function lines(n){
  for(;n>0;n--){events.push({k:'line',row:toolRow()});for(let c=0;c<COLS;c++)if(!done(c))breakBlock(c,pLoot(),'me')}
}
/* o que a bomba abre não solta poção: senão uma puxa a outra e o planeta acaba sozinho */
let bombing=false;
const bomb=()=>{bombing=true;lines(2);bombing=false};
function usePot(id){
  if(!(S.pots[id]>0))return false;
  S.pots[id]--;today().pots++;S.st.pots++;
  if(id!=='bomba')S.buffs[id]=(S.buffs[id]||0)+potTime();
  return true;
}
const zero=()=>Array(COLS).fill(0);
const noUps=()=>({forca:0,refino:0,sorte:0,treino:0,motor:0,critico:0,dinamite:0,caca:0,alquimia:0,coleta:0});
const fresh=()=>({v:3,bal:12,money:0,gal:0,planet:0,dep:zero(),hp:zero(),pos:3,tool:0,crew:[],arrived:false,items:[],gear:[],nextId:1,bossN:0,queue:[],pots:{},buffs:{},
  gift:false,daily:{last:'',n:0},mis:null,free:0,ev:null,evWait:45,evId:1,oldHp:0,ph:0,pv:0,lv0:0,tm:1,pts:0,tal:{},rel:{},relNow:[],form:[],ach:[],mute:false,amb:true,fx:true,mode:'dano',tidy:false,rule:'',via:0,po:0,fever:{n:0,t:0},opts:{not:'padrao',sym:false,fps30:false,theme:'orbita',dens:'padrao',op:1,fs:1,part:1,shake:true,nums:true,side:'dir',open:true,report:true,tim:'classico',vol:{imp:1,ui:1,ev:1,amb:1}},seen:[],x:freshX(),run:{t:0,p:[],ok:true},rec:{},
  st:{blocks:0,bosses:0,rare:0,chests:0,pots:0,fuses:0,best:0},seed:Math.floor(Math.random()*1e6),lv:noUps(),t:Date.now()});
let S=fresh();

/* ---------- talentos, relíquias e bônus permanentes ---------- */
const TREE=[
  {name:'Mineração',nodes:[
    {id:'braco',name:'Braço forte',max:10,txt:l=>`+${10*l}% de dano`},
    {id:'ritmo',name:'Ritmo',max:10,txt:l=>`+${4*l}% de velocidade`},
    {id:'fatal',name:'Golpe fatal',max:5,txt:l=>`Crítico dá ${fmt1(3+.5*l)}x`},
    {id:'perfurar',name:'Perfurador',max:2,txt:l=>`Golpes atravessam +${l} ${l===1?'bloco':'blocos'}`}]},
  {name:'Fortuna',nodes:[
    {id:'comercio',name:'Comerciante',max:10,txt:l=>`+${10*l}% no minério`},
    {id:'colecionador',name:'Colecionador',max:5,txt:l=>`+${10*l}% de itens da bolsa e relíquias`},
    {id:'sortudo',name:'Sortudo',max:5,txt:l=>`+${10*l}% de chance de lendário para cima`},
    {id:'sono',name:'Renda dormindo',max:5,txt:l=>`Fora do jogo: ${25+10*l}% da renda por até ${2+l} h`}]},
  {name:'Equipe',nodes:[
    {id:'parceria',name:'Parceria',max:10,txt:l=>`+${10*l}% de dano da equipe`},
    {id:'folego',name:'Fôlego',max:5,txt:l=>`Habilidades recarregam ${6*l}% mais rápido`},
    {id:'cacador',name:'Caçadores',max:5,txt:l=>`+${10*l}% de dano em chefes`},
    {id:'heranca',name:'Herança',max:3,txt:l=>`Começa cada sistema com: ${TOOLS[l].name.toLowerCase()}`}]}];
const T=id=>S.tal[id]||0;
const canTalent=(b,i)=>{const n=TREE[b].nodes[i],p=TREE[b].nodes[i-1];return S.pts>0&&T(n.id)<n.max&&(!p||T(p.id)>=Math.min(3,p.max))};
function learn(b,i){if(!canTalent(b,i))return false;const id=TREE[b].nodes[i].id;S.pts--;S.tal[id]=T(id)+1;return true}
/* 3 relíquias por planeta; em cada sistema dá para achar todas de novo e subir o nível */
const RELICS=['Fóssil de trilobita','Moeda antiga','Raiz petrificada','Bandeira esquecida','Vidro lunar','Bota de astronauta','Roda de robô','Cristal de ferrugem','Gota de água antiga','Pérola de lava','Sino derretido','Flor de enxofre','Diamante da chuva','Concha azul','Coração de gelo','Pedaço de anel','Ampulheta de poeira','Lua em miniatura','Olho da tempestade','Trovão engarrafado','Núcleo pulsante'];
const RELIC_FOR=['dano','minério','velocidade'];
const relicBonus=k=>{let v=0;for(const i in S.rel)if(i%3===k)v+=S.rel[i];return 1+.08*v};
/* azar tem limite: com 40%, 75% e 97% do planeta, a relíquia que faltar aparece */
const RELIC_BY=[.4,.75,.97];
const relicDue=()=>{const n=S.relNow.filter(i=>Math.floor(i/3)===S.planet).length;return n<3&&S.dep.reduce((a,b)=>a+b,0)/(COLS*P().len)>=RELIC_BY[n]};
function findRelic(c,row){
  const left=[0,1,2].map(k=>S.planet*3+k).filter(i=>!S.relNow.includes(i));if(!left.length)return;
  const i=left[Math.floor(Math.random()*left.length)];
  S.relNow.push(i);S.rel[i]=(S.rel[i]||0)+1;events.push({k:'relic',i,c,row});
}
const GAL=1.5;
const permD=()=>(1+.1*T('braco'))*relicBonus(0)*Math.pow(GAL,S.gal)*xD();
const permL=()=>(1+.1*T('comercio'))*relicBonus(1)*Math.pow(GAL,S.gal)*xL();
const permS=()=>(1+.04*T('ritmo'))*relicBonus(2)*xS();

/* ---------- mina ---------- */
const P=()=>world(S.planet);
const tool=()=>TOOLS[S.tool];
const dmg=()=>(1+S.lv.forca)*Math.pow(2,Math.floor(S.lv.forca/10))*tool().mult;
const hits=()=>tool().auto?tool().auto+.2*S.lv.motor:0;
const CREWHITS=2;
const crewDmg=m=>dmg()*CREW[m.i].pow*(1+.25*S.lv.treino)*.5*(1+.1*T('parceria'));
const rnd=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
const rare=()=>(.08+.005*S.lv.sorte+(active('sorte')?POTS.sorte.v:0))*(rule('veios')?2:1)*xRare();
/* peso 36,6 triplica a fatia dos baús no total */
const weight=i=>i===4&&rule('escuridao')?36.6:SPECIALS[i].w;
const weights=()=>SPECIALS.reduce((a,x,i)=>a+(x?weight(i):0),0);
/* formações enterradas: ocupam 2 ou 3 colunas e dão prêmio quando saem inteiras */
const FORMS=['Fóssil gigante','Cápsula espacial antiga','Veio gigante'];
let formKey='',formList=[];
function forms(){
  const k=[S.seed,S.gal,S.planet].join();if(k===formKey)return formList;
  formKey=k;formList=[];const n=3+(S.planet>>1),q=S.seed%997+S.planet*31;
  for(let i=0;i<n;i++){const w=2+(rnd(q+i,1.3)>.5),h=1+(rnd(q+i,2.3)>.55);formList.push({i,w,h,k:Math.floor(rnd(q+i,3.3)*3),c:Math.floor(rnd(q+i,4.3)*(COLS-w+1)),r:3+Math.floor((P().len-8)*(i+.15+.7*rnd(q+i,5.3))/n)})}
  return formList;
}
const formAt=(c,r)=>forms().find(f=>c>=f.c&&c<f.c+f.w&&r>=f.r&&r<f.r+f.h);
function checkForm(c,r){
  const f=formAt(c,r);if(!f||S.form.includes(f.i))return;
  for(let x=f.c;x<f.c+f.w;x++)if(S.dep[x]<f.r+f.h)return;
  S.form.push(f.i);S.st.forms=(S.st.forms||0)+1;
  const money=base(r)*50*pLoot();S.money+=money;addPot();roll('bau');events.push({k:'form',f,money});
}
/* o raro é decidido pela posição, então dá para ver chegando */
function special(c,r){
  const k=S.planet*5000+r*COLS+c;
  if(r<0||r>=P().len||formAt(c,r)||roomAt(c,r))return 0;
  if(S.ev&&S.ev.type==='cristal'&&r>=S.dep[c]&&rnd(k+.7,S.seed+S.ev.id)<.07)return 6;
  if(rnd(k+.5,S.seed)>=rare())return 0;
  let n=rnd(k+.25,S.seed+7)*weights();
  for(let i=1;i<SPECIALS.length;i++){n-=weight(i);if(n<0)return i}
  return 1;
}
const maxHp=r=>(rule('veios')?1.3:1)*(dusty(r)?.5:1)*(S.planet?S.ph:P().hp*S.tm)*Math.pow(S.oldHp&&P().grow?1.0869:P().grow||1.012,r);
const base=r=>(S.planet?S.pv:P().val)*Math.pow(P().a?Math.pow(S.oldHp?1.0869:P().grow,P().a):1.012,r)*(1+.25*S.lv.refino);
const worth=(c,r)=>base(r)*(special(c,r)?SPECIALS[special(c,r)].x*(uni('grevas')?1.5:1):1);
const layerAt=r=>{const L=P().layers,n=L.length*2-1,i=Math.min(n-1,Math.max(0,Math.floor(r/P().len*n)));return L[i<L.length?i:n-1-i]};
const done=c=>S.dep[c]>=P().len;
const percent=()=>Math.floor(S.dep.reduce((a,b)=>a+b,0)/(COLS*P().len)*100);
const fem=n=>n==='Lua'||n==='Terra';
const em=n=>(fem(n)?'na ':'em ')+n;
const km=r=>Math.round(r/P().len*P().km).toLocaleString('pt-BR');
/* da Lua em diante, o planeta é medido pela sua força na chegada:
   PACE = segundos por bloco da equipe toda, FEW = blocos para pagar a próxima Força,
   SLOWEST = máximo de segundos por bloco só com a sua ferramenta */
const PACE=[0,17,44,11,24,20,24],FEW=[0,55,160,130,170,170,180],SLOWEST=[0,22,45,30,48,48,48];
/* parte do bônus permanente não entra na medida, então ele acelera de verdade */
const EDGE=.3;
/* cada sistema é um pouco mais longo que o anterior; já desconta o ganho da febre e das regras */
const longer=()=>2.65+6.4*S.gal+.4*S.gal*Math.max(0,S.gal-1);
const power=()=>Math.max(pDmg()*3,pDmg()*pHits()*tool().wide*meAvg()+S.crew.reduce((a,m)=>a+cDmg(m)*cHits(m)*avgCrit(m.i),0));
function measure(){
  const deep=Math.pow(1.012,Math.max(...S.dep)),u=UPS[0];
  S.ph=without(()=>longer()*Math.min(power()*PACE[S.planet],pDmg()*Math.max(3,pHits())*meAvg()*SLOWEST[S.planet]))/deep/Math.pow(permD()*permS(),EDGE);
  S.lv0=S.lv.refino;S.pv=u.base*Math.pow(u.grow,S.lv.forca)/FEW[S.planet]/longer()/deep/(1+.25*S.lv.refino)/without(pLoot)*Math.pow(permL(),EDGE);
}
/* preço de ferramenta ou ajudante de outro planeta: em blocos daquele planeta */
const price=n=>{
  if(!n.planet)return n.cost;
  const v=n.blocks*S.pv*(1+.25*S.lv0)*without(pLoot),e=Math.pow(10,Math.max(0,Math.floor(Math.log10(v||1))-1));
  return Math.ceil(v/e)*e;
};
const HOME=[2,4,1,5,0,6,3];
function reset(){S.dep=zero();S.hp=zero().map(()=>maxHp(0));S.pos=3;S.arrived=false;S.crew.forEach((m,i)=>m.col=HOME[i])}

/* colunas que a sua ferramenta alcança; a dupla pega a sua e a da direita */
const leftOf=()=>Math.floor((tool().wide-1)/2);
const span=()=>{const a=[];for(let i=0;i<tool().wide;i++){const c=S.pos-leftOf()+i;if(c>=0&&c<COLS)a.push(c)}return a};
const clampPos=p=>Math.max(leftOf(),Math.min(COLS-tool().wide+leftOf(),p));
/* a máquina fica na altura da coluna mais atrasada */
const toolRow=()=>{const o=span().filter(c=>!done(c));return o.length?Math.min(...o.map(c=>S.dep[c])):P().len};
function move(to){const p=clampPos(to);if(p===S.pos)return false;S.pos=p;return true}
/* colunas terminadas: vai para a mais próxima que ainda tem bloco */
function follow(){
  if(S.arrived||span().some(c=>!done(c)))return;
  let best=null;
  for(let c=0;c<COLS;c++)if(!done(c)&&(best===null||Math.abs(c-S.pos)<Math.abs(best-S.pos)))best=c;
  if(best!==null)move(best);
}
/* o ajudante sai da frente da sua máquina quando há outra coluna livre */
function assign(m){
  const mine=span(),busy=c=>S.crew.some(o=>o!==m&&o.col===c);
  if(!done(m.col)&&!mine.includes(m.col))return;
  const open=[...S.dep.keys()].filter(c=>!done(c));if(!open.length)return;
  const out=open.filter(c=>!mine.includes(c)&&!busy(c));
  if(!done(m.col)&&!out.length)return;
  const free=open.filter(c=>!busy(c));
  m.col=(out.length?out:free.length?free:open).reduce((a,b)=>S.dep[b]<S.dep[a]?b:a);
}

/* ---------- raridade, encantamentos e equipamentos ---------- */
const RAR=[{name:'Comum',c:'#c3c6d1'},{name:'Raro',c:'#63a9ff'},{name:'Épico',c:'#c48cff'},{name:'Lendário',c:'#ffa53d'},{name:'Mítico',c:'#ff4f7b'},{name:'Divino',c:'#fff0a0'},{name:'Cósmico',c:'#5ffbe0'}];
const TOP_R=RAR.length-1;
/* forma de cada raridade, para não depender só da cor */
const SYM=['●','◆','⬢','★','✦','☀','♛'],mark=r=>S.opts.sym?SYM[r]+' ':'';
const ENCH={
  forca:{name:'Afiação',v:[.2,.4,.8,1.5,3,5,9],txt:'de força'},
  ganancia:{name:'Ganância',v:[.15,.3,.6,1.2,2.5,4,7],txt:'no valor do minério'},
  pressa:{name:'Pressa',v:[.1,.2,.35,.55,.8,1.1,1.5],txt:'de velocidade'},
  precisao:{name:'Precisão',v:[.03,.06,.1,.15,.2,.27,.35],txt:'de chance de crítico'},
  matador:{name:'Matador',v:[.2,.4,.8,1.5,3,5,8],txt:'de dano em chefes'},
  eco:{name:'Eco',v:[.04,.08,.13,.2,.28,.36,.45],txt:'de chance de repetir o golpe'},
  fortuna:{name:'Fortuna',v:[.2,.4,.8,1.4,2.2,3.2,5],txt:'de chance de itens da bolsa'},
  terremoto:{name:'Terremoto',v:[.02,.04,.06,.09,.13,.18,.25],txt:'de chance de atingir as colunas vizinhas'}};
const GEAR={
  capacete:{name:'Capacete',type:'precisao',v:[.02,.04,.07,.1,.14,.19,.25]},
  armadura:{name:'Armadura',type:'matador',v:[.2,.4,.8,1.5,3,5,8]},
  luvas:{name:'Luvas',type:'forca',v:[.15,.3,.6,1.2,2.4,4,7]},
  calca:{name:'Calça',type:'ganancia',v:[.15,.3,.6,1.2,2.4,4,7]},
  botas:{name:'Botas',type:'pressa',v:[.08,.15,.25,.4,.6,.85,1.2]},
  mochila:{name:'Mochila',type:'ganancia',v:[.08,.15,.3,.6,1.2,2,3.5]},
  modulo:{name:'Módulo de núcleo',type:'eco',v:[.02,.03,.05,.07,.1,.13,.17]},
  amuleto:{name:'Amuleto',type:'fortuna',v:[.1,.2,.4,.7,1.1,1.6,2.5]}};
/* do mítico para cima: chance por bloco de quebrar a linha e a coluna */
const LINE=[.02,.03,.05],COLUMN=[.0005,.001,.002],SLOTS=3;
const SET=[0,1,1.25,1.6];
const ODDS={bau:[68,25,6,.9,.09,.01,0],boss:[30,52,15,2.6,.37,.03,0],final:[0,34,52,12,1.8,.19,.01]};
let events=[];
const pct=v=>String(+(v*100).toFixed(2)).replace('.',',')+'%';
const info=it=>it.k?GEAR[it.k]:ENCH[it.type];
const nameOf=it=>it.u?UNI[it.u].name:info(it).name;
const title=it=>`${mark(it.r)}${nameOf(it)} (${RAR[it.r].name.toLowerCase()})`;
const desc=it=>it.k?`+${pct(GEAR[it.k].v[it.r])} ${ENCH[GEAR[it.k].type].txt}${it.a&&it.a.length?', '+afixTxt(it):''}${it.u?'. '+UNI[it.u].txt:''}`:`+${pct(ENCH[it.type].v[it.r])} ${ENCH[it.type].txt}`+(it.r>3?`, ${pct(LINE[it.r-4])} de quebrar a linha, ${pct(COLUMN[it.r-4])} de quebrar a coluna`:'');
const pickOf=o=>{const k=Object.keys(o);return k[Math.floor(Math.random()*k.length)]};
function addItem(r){const it={id:S.nextId++,type:pickOf(ENCH),r,on:null};S.items.push(it);S.st.best=Math.max(S.st.best,r);events.push({k:'item',it});return it}
function addGear(r,k=pickOf(GEAR)){
  const it={id:S.nextId++,k,r,on:false};rollAfix(it);S.gear.push(it);S.st.best=Math.max(S.st.best,r);events.push({k:'item',it});
  if(!gearOn(it.k))it.on=true;
  return it;
}
const rollW=from=>{const luck=1+.1*T('sortudo')+.3*S.gal+.1*lvShop('epico');return(ODDS[from]||BAU_ODDS[from]).map((w,r)=>r>2?w*luck:w)};
function rollR(from){
  const o=rollW(from);
  let n=Math.random()*o.reduce((a,b)=>a+b,0),r=0;
  while(r<TOP_R&&(n-=o[r])>=0)r++;
  return r;
}
const roll=from=>addItem(rollR(from));
const rollGear=from=>addGear(rollR(from));
const gearOn=k=>S.gear.find(g=>g.k===k&&g.on);
function wear(id){const it=S.gear.find(g=>g.id===id);if(!it)return;const old=gearOn(it.k);if(old)old.on=false;if(old!==it)it.on=true}
const wearBest=()=>{for(const k in GEAR){const a=S.gear.filter(g=>g.k===k).sort((x,y)=>y.r+(y.u?.5:0)-x.r-(x.u?.5:0));a.forEach((g,i)=>g.on=!i)}};
const worn=who=>S.items.filter(i=>i.on===who);
/* soma de um tipo; 2 ou 3 iguais formam conjunto e rendem mais */
function bonus(who,type){
  let v=0,n=0;
  for(const i of S.items)if(i.on===who&&i.type===type){v+=ENCH[type].v[i.r];n++}
  v*=SET[Math.min(3,n)];
  if(who==='me')for(const g of S.gear)if(g.on&&GEAR[g.k].type===type)v+=GEAR[g.k].v[g.r]*gearMul()*upMul(g.k);
  return v;
}
const boost=(who,type)=>1+bonus(who,type);
function equip(id,who){
  const it=S.items.find(i=>i.id===id);if(!it)return;
  const has=worn(who);
  if(has.length>=SLOTS)has.sort((a,b)=>a.r-b.r)[0].on=null;
  it.on=who;
}
/* peso de cada tipo conforme o objetivo */
const MODES={
  dano:{name:'Dano',w:{forca:1,pressa:1.2,precisao:2,eco:1,terremoto:.8,matador:.05,ganancia:.1,fortuna:.1}},
  minerio:{name:'Minério',w:{ganancia:1.2,pressa:1,forca:.6,precisao:1,eco:.8,fortuna:.4,terremoto:.5,matador:.02}},
  chefe:{name:'Chefe',w:{matador:1.3,forca:1,pressa:1.2,precisao:2,eco:1,terremoto:.02,ganancia:.02,fortuna:.02}}};
/* reparte os melhores entre quem cava: você primeiro */
function equipBest(mode=S.mode){
  const w=MODES[mode].w,val=i=>ENCH[i.type].v[i.r]*w[i.type]+(i.r>3&&mode!=='chefe'?.5:0);
  const who=['me',...S.crew.map(m=>m.i)],left=[...S.items].sort((a,b)=>val(b)-val(a));
  S.items.forEach(i=>i.on=null);
  for(let slot=0;slot<SLOTS;slot++)for(const x of who){if(!left.length)return;left.shift().on=x}
}
/* funde o que sobra e equipa de novo */
function tidy(){equipBest();fuseAll(false);fuseAll(true);equipBest();wearBest()}
function fuse(r,gear=false){
  const key=gear?'gear':'items',spare=S[key].filter(i=>i.r===r&&(gear?!i.on&&!i.u:i.on===null)).slice(0,3);
  if(r>=TOP_R||spare.length<3)return null;
  S[key]=S[key].filter(i=>!spare.includes(i));S.st.fuses++;
  return gear?addGear(r+1):addItem(r+1);
}
function fuseAll(gear){let n=0,top=0;for(let r=0;r<TOP_R;r++)for(let it;it=fuse(r,gear);n++)top=Math.max(top,it.r);return n?{n,top}:null}

/* ---------- forja ---------- */
/* reciclar vale o mesmo que fundir (3 viram 1); escolher o resultado custa mais caro */
const dustOf=it=>Math.pow(3,it.r)*cutMul();
const raiseCost=it=>4*Math.pow(3,it.r),rerollCost=it=>2*Math.pow(3,it.r)*(it.lk?2:1)*forgeCut();
const loose=it=>it.k?!it.on&&!it.u:it.on===null;
const findItem=id=>S.items.find(i=>i.id===id)||S.gear.find(i=>i.id===id);
/* só recicla o que ninguém está usando */
function recycle(ids){
  const go=ids.map(findItem).filter(i=>i&&loose(i));let v=0;
  for(const it of go)v+=dustOf(it)*(skin('quantico')&&Math.random()<.25?2:1);
  S.items=S.items.filter(i=>!go.includes(i));S.gear=S.gear.filter(i=>!go.includes(i));
  S.po+=v;S.x.poT+=v;return v;
}
function pay(cost){if(S.po+1e-6<cost)return false;S.po=Math.max(0,S.po-cost);return true}
function raise(id){
  const it=findItem(id);if(!it||it.r>=TOP_R||!pay(raiseCost(it)))return false;
  it.r++;if(it.k)rollAfix(it);S.st.best=Math.max(S.st.best,it.r);return true;
}
function reroll(id){
  const it=findItem(id);if(!it||it.k&&!it.r||!pay(rerollCost(it)))return false;
  if(it.k){rollAfix(it);return true}
  const o=Object.keys(ENCH).filter(k=>k!==it.type);it.type=o[Math.floor(Math.random()*o.length)];return true;
}

/* ---------- golpes ---------- */
const shout=()=>skillOn(4)?2:1,rain=()=>skillOn(1)?3:1;
const pDmg=()=>dmg()*boost('me','forca')*buff('forca')*permD()*shout()*armD();
const pHits=()=>hits()*boost('me','pressa')*buff('furia')*permS()*feverOn()*armH();
const pLoot=()=>boost('me','ganancia')*buff('ganancia')*permL()*rain()*feverOn()*xTemp();
const cDmg=m=>crewDmg(m)*boost(m.i,'forca')*buff('forca')*permD()*shout()*(1+affix('heranca'));
const cHits=m=>CREWHITS*boost(m.i,'pressa')*buff('agilidade')*permS()*(m.i===0&&skillOn(0)?4:1)*feverOn();
/* a Dobra Temporal acelera a equipe só no laço do jogo, para não inflar as medidas */
const cLoot=m=>CREW[m.i].loot*boost(m.i,'ganancia')*buff('ganancia')*permL()*rain()*feverOn()*xTemp();
const critX=()=>(3+.5*T('fatal'))*xCritX();
const critP=(who='me')=>Math.min(.9,.01*S.lv.critico+bonus(who,'precisao')+(rule('ressonancia')?.05:0)+(S.x.w==='sismica'?.05:0)+.01*lvPas('janela')+(who==='me'?affix('critico'):0));
const avgCrit=(who='me')=>(1+critP(who)*(critX()-1))*(1+bonus(who,'eco'));
const meAvg=()=>avgCrit()*(tool().heat?2:1);
/* decompõe o dano por segundo: multiplicar as linhas de me dá mine */
function dpsParts(){
  const auto=hits()>0,me=[
    ['Força',(1+S.lv.forca)*Math.pow(2,Math.floor(S.lv.forca/10))],
    [tool().name,tool().mult],
    [ARMS[S.x.w].name,armD()],
    ['Itens de força',boost('me','forca')],
    ['Talentos, relíquias e sistema',permD()],
    ['Poções e grito',buff('forca')*shout()]];
  if(auto)me.push(['Golpes por segundo',hits()],['Bônus de velocidade',boost('me','pressa')*permS()],['Fúria, febre e arma',buff('furia')*feverOn()*armH()],['Colunas',tool().wide]);
  me.push(['Crítico e eco, em média',avgCrit()]);if(tool().heat)me.push(['Calor, em média',2]);
  const mine=me.reduce((a,x)=>a*x[1],1),crew=S.crew.map(m=>[CREW[m.i].name,cDmg(m)*cHits(m)*avgCrit(m.i)]);
  return{auto,me,mine,crew,total:mine+crew.reduce((a,x)=>a+x[1],0)};
}
const strike=(d,who='me')=>{const cr=Math.random()<critP(who);return{d:cr?d*critX():d,cr}};
/* broca térmica: cada golpe seguido no mesmo alvo bate mais forte */
let heat={k:'',n:0};
function heatMul(k){if(!tool().heat)return 1;heat={k,n:Math.min(15,heat.k===k?heat.n+1:Math.floor(heat.n*.7))};return 1+Math.min(1.5,heat.n*.1)}
/* reação em cadeia: cada explosão quebra os blocos próximos, que podem explodir também */
let blastQ=[],blasting=false;
function blasts(loot,who){
  if(blasting)return;blasting=true;
  for(let n=0;blastQ.length&&n<40;n++){
    const[c,r]=blastQ.shift();events.push({k:'boom',c,row:r});
    for(const x of[c-1,c,c+1])if(x>=0&&x<COLS&&!done(x)&&Math.abs(S.dep[x]-r)<=2)breakBlock(x,loot,who);
  }
  blastQ=[];blasting=false;
}
function breakBlock(c,loot,who='me'){
  const r=S.dep[c],money=worth(c,r)*loot,sp=special(c,r);
  haul(money);countBlock(sp);feverBlock();S.st.blocks++;if(sp)S.st.rare++;
  S.dep[c]++;S.hp[c]=done(c)?0:maxHp(S.dep[c])*(S.x.acid>0?.7:1);
  onBlock(c,r,sp,who);
  if(sp===4){S.st.chests++;roll('bau');if(Math.random()<.5)rollGear('bau');addPot(c,r);if(Math.random()<.35)give('auto')}
  else if(!bombing&&Math.random()<potChance(who))addPot(c,r);
  if(relicDue()||Math.random()<.004*(1+.1*T('colecionador'))*xRelic())findRelic(c,r);
  checkForm(c,r);
  if(sp>5){blastQ.push([c,r]);blasts(loot,who)}
  if(S.dep.every((_,i)=>done(i)))S.arrived=true;
  return{money,sp,row:r};
}
/* um golpe numa coluna; pode atravessar mais de um bloco */
function dig(c,amount,pierce=1,loot=1,who='me'){
  let got=null;
  while(pierce-->0&&!done(c)){
    const used=Math.min(amount,S.hp[c]);S.hp[c]-=used;amount-=used;
    if(S.hp[c]>1e-9*maxHp(S.dep[c]))break;
    const b=breakBlock(c,loot,who);
    got={c,row:b.row,n:(got?got.n:0)+1,money:(got?got.money:0)+b.money,sp:Math.max(b.sp,got?got.sp:0),finished:done(c)};
  }
  return got;
}
const beside=(c,fn)=>{for(const x of[c-1,c+1])if(x>=0&&x<COLS)fn(x)};
/* efeitos por bloco quebrado: dinamite, linha e coluna */
function proc(who,got,loot,d){
  if(!got)return got;
  for(let k=0;k<got.n;k++)if(Math.random()<.01*S.lv.dinamite+(who==='me'?.01*lvPas('cadeia'):0)){
    events.push({k:'boom',c:got.c,row:got.row});beside(got.c,c=>dig(c,d*4,1,loot,who));
  }
  let line=0,col=0;
  for(const i of S.items)if(i.on===who&&i.r>3){line+=LINE[i.r-4];col+=COLUMN[i.r-4]}
  line=Math.min(.09,line);col=Math.min(.003,col);
  for(let k=0;k<got.n&&line;k++){
    if(Math.random()<col&&!done(got.c)){
      events.push({k:'col',c:got.c,row:S.dep[got.c]});
      while(!done(got.c))breakBlock(got.c,loot,who);
    }
    if(Math.random()<line){
      events.push({k:'line',row:S.dep[got.c]});
      for(let c=0;c<COLS;c++)if(!done(c))breakBlock(c,loot,who);
    }
  }
  return got;
}
/* ressonância: o crítico passa para o bloco de baixo e para os lados */
const cross=w=>w.cr&&rule('ressonancia');
function quake(who,c,row,d,loot,w){
  if(cross(w))beside(c,x=>dig(x,d*.5,1,loot,who));
  if(Math.random()>=bonus(who,'terremoto'))return;
  events.push({k:'boom',c,row});beside(c,x=>dig(x,d*.5,1,loot,who));
}
/* ferramenta larga: junta a força toda nas colunas atrasadas até nivelar */
function swingOnce(mul=1){
  const cols=span().filter(c=>!done(c));if(!cols.length)return[];
  const row=toolRow(),low=cols.filter(c=>S.dep[c]===row),ahead=cols.filter(c=>S.dep[c]>row).map(c=>S.dep[c]-row);
  shakeUp();const w=strike(pDmg()*mul*heatMul(S.pos+':'+row)*(tool().wide/low.length));
  const deep=Math.min(tool().pierce+T('perfurar')+armPierce()+(cross(w)?1:0),...ahead);
  return low.map(c=>{
    events.push({k:'dmg',who:'me',c,row,...w});
    const g=proc('me',dig(c,w.d,deep,pLoot()),pLoot(),w.d);quake('me',c,row,w.d,pLoot(),w);
    if(tool().heat)beside(c,x=>dig(x,w.d*.3,1,pLoot()));
    armStrike(c,row,w);if(w.cr){terrainCrit(c,row);if(Math.random()<affix('cristal'))S.x.frag++}
    return g;
  });
}
function playerHit(mul=1){const g=swingOnce(mul);if(Math.random()<bonus('me','eco'))g.push(...swingOnce(mul));return g}
function crewOnce(m){
  if(m.out>0)return null;assign(m);if(done(m.col))return null;
  const w=strike(cDmg(m),m.i),c=m.col,row=S.dep[c];
  events.push({k:'dmg',who:m.i,c,row,...w});
  const g=proc(m.i,dig(c,w.d,cross(w)?2:1,cLoot(m),m.i),cLoot(m),w.d);quake(m.i,c,row,w.d,cLoot(m),w);return g;
}
function crewHit(m){const g=crewOnce(m);return Math.random()<bonus(m.i,'eco')?crewOnce(m)||g:g}

/* ---------- habilidades dos ajudantes ---------- */
function tickSkills(dt){for(const m of S.crew){m.cd=Math.max(0,(m.cd||0)-dt);m.act=Math.max(0,(m.act||0)-dt)}}
/* devolve a fração de vida que o golpe tira do chefe */
function useSkill(m,fight){
  const k=CREW[m.i];if(m.cd>0||S.arrived&&!fight)return null;
  m.cd=k.cd*(1-.06*T('folego'))*(rule('eco')?.75:1);m.act=k.act;
  if(m.i===2&&!fight){assign(m);events.push({k:'boom',c:m.col,row:S.dep[m.col]});for(let n=0;n<5&&!done(m.col);n++)breakBlock(m.col,cLoot(m),m.i)}
  if(m.i===3)addPot(m.col,S.dep[m.col]);
  if(m.i===5&&!fight)lines(2);
  if(m.i===6&&!fight){
    const c=S.dep.reduce((b,d,i)=>d<S.dep[b]?i:b,0);events.push({k:'col',c,row:S.dep[c]});for(let n=0;n<10&&!done(c);n++)breakBlock(c,cLoot(m),m.i);
  }
  return fight?(m.i===2?.08:m.i===5?.1:m.i===6?.12:0):0;
}

/* ---------- chefes ---------- */
const BOSS_AT=[.08,.3,.55,.8],BOSS_TIME=30;
/* no ninho, cada chefe vem duas vezes */
const bossPlan=()=>rule('ninho')?[.08,.19,.3,.42,.55,.67,.8,.9].map((at,i)=>({at,k:i>>1})):BOSS_AT.map((at,k)=>({at,k}));
/* dano por segundo da equipe num alvo só */
const teamDps=()=>pDmg()*pHits()*meAvg()+S.crew.reduce((a,m)=>a+cDmg(m)*cHits(m)*avgCrit(m.i),0);
const hunter=who=>(1+.15*S.lv.caca)*boost(who,'matador')*(1+.1*T('cacador'))*(1+.08*lvLiga(5))*(1+affix('chefe'));
/* a vida é medida quando o chefe aparece: melhorar depois deixa mais fácil */
function spawnBosses(){
  let n=false;
  const f=S.dep.reduce((a,b)=>a+b,0)/(COLS*P().len);
  const plan=bossPlan();
  while(S.bossN<plan.length&&f>=plan[S.bossN].at){
    const k=plan[S.bossN].k;
    S.queue.push({k,hp:bossHp(k)});S.bossN++;n=true;
  }
  return n;
}
function bossReward(){
  const b=S.queue.shift();if(!b)return null;
  const r=Math.min(P().len-1,Math.floor(BOSS_AT[b.k]*P().len)),money=base(r)*(60+20*b.k)*permL(),from=b.k===3?'final':'boss';
  S.money+=money;S.pts++;S.st.bosses++;
  addPot();addPot();today().bosses++;
  const pet=onBoss(b.k);let relic;
  if(b.k===3&&rule('ninho')){relic=S.planet*3+Math.floor(Math.random()*3);S.rel[relic]=(S.rel[relic]||0)+1}
  return{money,relic,pet,item:roll(from),gear:b.k===3||Math.random()<.6?rollGear(from):null};
}

/* ---------- eventos ---------- */
const dayKey=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
const coins=blocks=>{const m=base(Math.min(P().len-1,Math.max(...S.dep)))*blocks;S.money+=m;return m};
/* ciclo de 7 dias; faltar um dia não zera */
const DAILY=[
  {txt:'2 poções',go(){addPot();addPot()}},
  {txt:'Dinheiro de 60 blocos',go(){coins(60)}},
  {txt:'2 auto cliques',go(){give('auto',2)}},
  {txt:'Encantamento raro',go(){addItem(1)}},
  {txt:'3 bombas',go(){give('bomba',3)}},
  {txt:'4 auto cliques',go(){give('auto',4)}},
  {txt:'Encantamento lendário, 40 gemas, baú de pó e 1 Chave Cósmica',go(){addItem(3);gems(40);S.x.key++;const v=dustChest();S.po+=v;S.x.poT+=v}}];
const canDaily=()=>dayKey()>S.daily.last;
function claimDaily(){
  if(!canDaily())return null;
  const d=DAILY[S.daily.n%7];S.daily={last:dayKey(),n:S.daily.n+1};d.go();return d.txt;
}
function today(){const d=dayKey();if(!S.mis||S.mis.day!==d)S.mis={day:d,blocks:0,bosses:0,pots:0,got:[]};return S.mis}
const MISSIONS=[
  {key:'blocks',goal:300,txt:'Quebrar 300 blocos',prize:'2 auto cliques',go(){give('auto',2)}},
  {key:'bosses',goal:2,txt:'Derrotar 2 chefes',prize:'Encantamento raro',go(){addItem(1)}},
  {key:'pots',goal:5,txt:'Usar 5 itens da bolsa',prize:'2 bombas',go(){give('bomba',2)}}];
const canMission=i=>today()[MISSIONS[i].key]>=MISSIONS[i].goal&&!today().got.includes(i);
function claimMission(i){if(!canMission(i))return null;today().got.push(i);MISSIONS[i].go();gems(MIS_GEM);week().n++;return`${MISSIONS[i].prize} e ${MIS_GEM} gemas`}
const FREE_EVERY=30*60e3;
const freeLeft=()=>Math.min(FREE_EVERY,Math.max(0,S.free+FREE_EVERY-Date.now()))/1000;
function openFree(){
  if(freeLeft()>0)return null;
  S.free=Date.now();addPot();if(Math.random()<.35)give('auto');return title(Math.random()<.4?rollGear('bau'):roll('bau'));
}
/* evento temporário: conta só o tempo de jogo */
const EV_TIME=480,EV_REST=600;
const EVENTS={
  bloco:{name:'Corrida da escavação',txt:'Quebre o máximo de blocos',min:[12,30,50],rate:()=>1},
  raro:{name:'Caça ao tesouro',txt:'Quebre blocos raros',min:[2,4,7],rate:()=>rare()},
  cristal:{name:'Chuva de cristais',txt:'Cristais estelares surgiram na mina. Quebre eles',min:[2,4,7],rate:()=>.07}};
const EV_PRIZES=['2 poções','Encantamento de chefe','Encantamento e equipamento raros ou melhores, e 3 auto cliques'];
/* blocos por segundo que você e a equipe quebram agora */
function pace(){
  const one=(c,d,h)=>done(c)||!d?0:1/Math.max(maxHp(S.dep[c])/d,1/h);
  const h=Math.max(2,pHits());let v=0;
  for(const c of span())v+=one(c,pDmg()*h*meAvg(),h);
  for(const m of S.crew)v+=one(m.col,cDmg(m)*cHits(m)*avgCrit(m.i),cHits(m));
  return v;
}
function startEvent(){
  const type=['cristal','bloco','raro'][(S.evId-1)%3],e=EVENTS[type],left=COLS*P().len-S.dep.reduce((a,b)=>a+b,0),n=(S.planet||S.gal?Math.min(without(pace)*EV_TIME*.8,1500):Math.min(without(pace)*EV_TIME,left*.5))*e.rate();
  S.ev={id:S.evId++,type,left:EV_TIME,n:0,tier:0,goals:[.25,.55,.9].map((f,i)=>Math.max(e.min[i],Math.round(n*f)))};
  events.push({k:'say',t:`Evento: ${e.name}!`});
}
function tickEvent(dt){
  if(!S.ev){if((S.evWait-=dt)<=0)startEvent();return}
  if((S.ev.left-=dt)<=0){events.push({k:'say',t:`Evento encerrado: ${S.ev.tier} de 3 prêmios`});S.ev=null;S.evWait=EV_REST}
}
function countBlock(sp){
  today().blocks++;
  const e=S.ev;if(!e||e.tier>2)return;
  if(e.type==='bloco'||(e.type==='raro'&&sp)||(e.type==='cristal'&&sp===6))e.n++;
  while(e.tier<3&&e.n>=e.goals[e.tier]){
    const t=e.tier++;
    if(t===0){addPot();addPot()}else if(t===1)roll('boss');else{roll('final');rollGear('final');give('auto',3)}
    events.push({k:'say',t:`Prêmio do evento: ${EV_PRIZES[t]}`});
  }
}
const claimable=()=>(canDaily()?1:0)+(freeLeft()>0?0:1)+MISSIONS.filter((_,i)=>canMission(i)).length+(canWeek()?1:0);

/* ---------- conquistas ---------- */
const relicCount=()=>Object.keys(S.rel).length;
const ACHS=[
  ['Primeiras pedras','Quebrar 500 blocos',500,()=>S.st.blocks],['Pedreiro','Quebrar 3.000 blocos',3000,()=>S.st.blocks],['Comedor de planetas','Quebrar 15.000 blocos',15000,()=>S.st.blocks],
  ['Olho bom','Quebrar 50 blocos raros',50,()=>S.st.rare],['Garimpeiro','Quebrar 500 blocos raros',500,()=>S.st.rare],
  ['Caçador de baús','Abrir 10 baús perdidos',10,()=>S.st.chests],['Dono do tesouro','Abrir 60 baús perdidos',60,()=>S.st.chests],
  ['Matador de monstros','Derrotar 4 chefes',4,()=>S.st.bosses],['Terror do subsolo','Derrotar 28 chefes',28,()=>S.st.bosses],
  ['Alquimista','Usar 30 itens da bolsa',30,()=>S.st.pots],['Ferreiro','Fazer 15 fusões',15,()=>S.st.fuses],
  ['Sorte grande','Conseguir um item mítico',4,()=>S.st.best],['Além das estrelas','Conseguir um item cósmico',6,()=>S.st.best],
  ['Equipe completa','Contratar os 7 ajudantes',7,()=>S.crew.length],['Máquina total','Comprar o tatuzão',7,()=>S.tool],
  ['Arqueólogo','Achar 7 relíquias diferentes',7,relicCount],['Museu completo','Achar as 21 relíquias',21,relicCount],
  ['Viajante','Terminar um sistema',1,()=>S.gal],['Senhor da galáxia','Terminar 3 sistemas',3,()=>S.gal]];
const canAch=i=>!S.ach.includes(i)&&ACHS[i][3]()>=ACHS[i][2];
function claimAch(i){if(!canAch(i))return null;S.ach.push(i);S.pts++;give('auto');gems(ACH_GEM);return`1 ponto de talento, 1 auto clique e ${ACH_GEM} gemas`}

/* ---------- skins ---------- */
const TIERS=[0,8,18,30,50,75];
const SKINS=[
  ['Mão nua','Luva de couro','Luva de ferro','Manopla de ouro','Manopla de cristal','Punho de magma'],
  ['Picareta de madeira','Picareta de ferro','Picareta de ouro','Picareta de diamante','Picareta de obsidiana','Picareta estelar'],
  ['Britadeira velha','Britadeira de aço','Britadeira de ouro','Britadeira de diamante','Britadeira de plasma','Britadeira cósmica'],
  ['Broca enferrujada','Broca de aço','Broca de ouro','Broca de diamante','Broca de plasma','Broca cósmica'],
  ['Dupla enferrujada','Dupla de aço','Dupla de ouro','Dupla de diamante','Dupla de plasma','Dupla cósmica'],
  ['Térmica de ferro','Térmica de aço','Térmica de ouro','Térmica de diamante','Térmica de plasma','Térmica solar'],
  ['Laser de sucata','Laser de aço','Laser de ouro','Laser de diamante','Laser de plasma','Laser estelar'],
  ['Tatuzão de obra','Tatuzão blindado','Tatuzão dourado','Tatuzão de diamante','Tatuzão de plasma','Tatuzão cósmico'],
  ['Titã de obra','Titã blindado','Titã dourado','Titã de diamante','Titã de plasma','Titã cósmico']];
const SKINCOL=['#b0784a','#b9c6dc','#ffd23f','#6ff0ff','#c48cff','#ff6a3d'];
const tier=()=>TIERS.filter(t=>S.lv.forca>=t).length-1;

function income(){
  if(S.arrived)return 0;
  const luck=1+rare()*14;
  const rate=(c,dps,cap)=>done(c)||!dps?0:base(S.dep[c])*luck/Math.max(maxHp(S.dep[c])/dps,1/cap);
  let v=0;
  if(hits())for(const c of span())v+=rate(c,pDmg()*pHits()*meAvg(),pHits()*(tool().pierce+T('perfurar')))*pLoot();
  for(const m of S.crew)v+=rate(m.col,cDmg(m)*cHits(m)*avgCrit(m.i),cHits(m))*cLoot(m);
  return v;
}
/* recorde: tempo de jogo em que cada 5% do planeta foi escavado */
function tickRun(dt){
  if(S.arrived)return;
  S.run.t+=dt;const p=Math.floor(S.dep.reduce((a,b)=>a+b,0)/(COLS*P().len)*20);
  while(S.run.p.length<p)S.run.p.push(Math.round(S.run.t));
}
function closeRun(){
  const old=S.rec[S.planet],t=Math.round(S.run.t),ok=S.run.ok;
  if(ok&&(!old||t<old.t))S.rec[S.planet]={t,p:[...S.run.p,t].slice(0,20)};
  S.run={t:0,p:[],ok:true};return{t,ok,old:old?old.t:0,best:ok&&(!old||t<old.t)};
}
/* fração escavada pelo seu melhor tempo neste mesmo instante */
function ghost(){
  const r=S.rec[S.planet];if(!r||!S.run.ok)return null;
  const n=r.p.filter(x=>x<=S.run.t).length,a=n?r.p[n-1]:0,b=r.p[n]??r.t;
  return Math.min(1,(n+(b>a?(S.run.t-a)/(b-a):0))/20);
}
let refined=null;
function travel(){
  if(!S.arrived||S.planet>=PLANETS.length-1)return false;
  refined=onLeave();
  S.planet++;S.oldHp=0;S.dep=zero();measure();S.form=[];reset();S.bossN=0;S.queue=[];S.x.cala=null;S.x.pile={n:0,v:0};openArms();return true;
}
/* sistema terminado: zera dinheiro, ferramentas, melhorias e equipe; guarda itens, talentos e relíquias */
function ascend(i=0){
  if(!S.arrived||S.planet<PLANETS.length-1)return false;
  refined=onLeave();S.x.frag+=fragGain();S.x.selo+=3;
  S.rule=routes()[i];S.via=i;S.gal++;S.pts+=5;S.relNow=[];restart();return true;
}
/* volta à Terra: viagem de sistema e prestígio usam o mesmo recomeço */
function restart(){
  S.arrived=false;S.planet=0;S.money=0;S.tool=0;S.crew=[];S.lv=noUps();S.buffs={};S.oldHp=0;S.bossN=0;S.queue=[];S.form=[];S.ev=null;S.evWait=60;S.run={t:0,p:[],ok:true};onRestart();
  S.seed=Math.floor(Math.random()*1e6);S.items.forEach(i=>{if(i.on!=='me')i.on=null});
  /* a Terra acompanha o que você leva */
  S.tm=(1+9*S.gal)*Math.max(1,without(()=>pDmg()*Math.sqrt(boost('me','pressa')*permS())*avgCrit())/Math.pow(permD()*permS(),EDGE));
  S.tool=Math.max(T('heranca'),lvShop('arranque'));reset();openArms();
}
function evolve(){
  const n=TOOLS[S.tool+1];
  if(!n||S.planet<(n.planet||0)||S.money<price(n))return false;
  S.money-=price(n);S.tool++;S.pos=clampPos(S.pos);return true;
}
function hire(){
  const i=S.crew.length,n=CREW[i];
  if(!n||!S.tool||S.planet<n.planet||S.money<price(n))return false;
  S.money-=price(n);S.crew.push({i,col:HOME[i]});assign(S.crew[i]);return true;
}
const fmt1=v=>String(+v.toFixed(1)).replace('.',',');
function quote(u,q){
  const l=S.lv[u.id],room=(u.max??Infinity)-l;
  if(room<=0)return{n:0,cost:0};
  const price=i=>u.base*Math.pow(u.grow,l+i);
  if(q==='max'){
    let n=0,c=0;
    while(n<room&&c+price(n)<=S.money){c+=price(n);n++}
    return n?{n,cost:c}:{n:1,cost:price(0)};
  }
  /* prox: até o próximo múltiplo de 10, onde a Força dobra */
  const n=Math.min(q==='prox'?10-l%10:q,room);let c=0;for(let i=0;i<n;i++)c+=price(i);
  return{n,cost:c};
}
function buy(u,q){
  const {n,cost}=quote(u,q);
  if(!n||cost>S.money)return false;
  S.money-=cost;S.lv[u.id]+=n;return true;
}
/* cópias automáticas com cerca de 10 min, 1 h e 1 dia; a mais nova empurra as outras quando elas vencem */
const COPY_AGE=[10*60e3,3600e3,86400e3];
function rotate(old,t,s){
  const c=[...old],due=i=>!c[i]||t-c[i].t>=COPY_AGE[i]||c[i].t>t;
  if(!due(0))return old;
  if(c[0]&&due(1)){if(c[1]&&due(2))c[2]=c[1];c[1]=c[0]}
  c[0]={t,s};return c;
}
const NOTS={padrao:'Padrão',cientifica:'Científica',engenharia:'Engenharia',letras:'Letras',completo:'Completo'};
/* K, M, B, T e depois aa, ab, ac... */
const letters=e=>e<5?['','K','M','B','T'][e]:String.fromCharCode(97+Math.floor((e-5)/26),97+(e-5)%26);
const SUF=['',' mil',' mi',' bi',' tri',' qua',' qui',' sex',' sep',' oct',' non',' dec'];
function fmt(v){
  if(v<1000)return String(Math.floor(v));
  const e=Math.floor(Math.log10(v)/3);
  const not=S.opts.not;
  if(not==='completo'&&v<1e21)return Math.floor(v).toLocaleString('pt-BR');
  if(not==='engenharia')return(v/Math.pow(1000,e)).toFixed(2).replace('.',',')+'E'+e*3;
  if(not==='cientifica'||e>=(not==='letras'?681:SUF.length))return v.toExponential(2).replace('.',',').replace('+','');
  const x=v/Math.pow(1000,e);
  return (Math.floor(x*10**(x<10?2:1))/10**(x<10?2:1)).toLocaleString('pt-BR')+(not==='letras'?(e?' ':'')+letters(e):SUF[e]);
}
