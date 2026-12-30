// Joga sozinho e mostra quanto dura cada planeta e a maior espera entre compras.
// Uso: node ferramentas/simular.js 2          (2 = número de sistemas)
//      node ferramentas/simular.js 2 ninho 42 (força uma regra; 42 = sorteio)
const fs=require('fs'),ler=f=>fs.readFileSync(require('path').join(__dirname,'..','jogo',f),'utf8');
let src=ler('extras.js')+ler('sistemas.js')+ler('baus.js')+ler('regras.js')+ler('duelo.js');
const [,,systems='1',regra='',seeds='42,977,31337',patch='']=process.argv;
for(const p of patch.split(';;').filter(Boolean)){const [a,b]=p.split('=>');if(!src.includes(a))throw a;src=src.replace(a,b)}
const bot=`
let seed=SD;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;S.seed=123;reset();
let t=0,t0=0,acc=0,c=0,fund=0,prev=0,last=0,gap=0,hot=0,out=[],tools=[];const dt=.25;
const maxT=SYS*7200*4;let act=0,opm=[];NOW=()=>Date.UTC(2026,0,13)+t*1000;
/* jogador comum: a cada 5 s olha a tela e usa o que estiver pronto */
function look(){
 if(S.x.cala)answer(2);else if(S.x.cal>85&&Math.random()<.1)vent();
 sweep(20,1.1);while(S.x.geo>0)openGeode();
 for(let i;(i=autoPick(false))>=0;)useAb(i,false);usePet();
 for(const k of[...Object.keys(GEAR),'arma'])if(upN(k)<15&&upCost(k).money<S.money*.15)doUp(k);
 while(S.x.salas.length)openRoom(Math.floor(Math.random()*3));
 for(let j=S.x.exp.length-1;j>=0;j--)claimExp(j);for(const k in S.x.pets)if(!S.x.act.includes(k))sendExp(k,0);
 while(S.x.sp>0){let k=0;for(let i=0;i<5&&!k;i++)if(lvAb(i)<2)k=learnAb(i);for(const b of PASS)for(const p in b.n)if(!k)k=learnPas(p);if(!k)break}
 for(const k in S.x.pets)growPet(k);for(let p=0;p<7;p++)if(S.x.ore[p]>800)smelt(p);
 for(let i=0;i<6;i++)forgeLiga(i);for(const k in REFS)buyRef(k);for(const k in FEATS)claimFeat(k);
 for(const b of SHOP)for(const k in b.n)buyShop(k);
 if(canDive()&&S.x.lote>=value(60)){dive();for(let i=0;i<2;i++)descend();cashOut()}
}
while(t<maxT){t+=dt;
 if(hits()){acc+=dt;while(acc>=1/pHits()){acc-=1/pHits();playerHit();follow()}}
 for(const m of S.crew){m.acc=(m.acc||0)+dt*duo(m);while(m.acc>=1/cHits(m)){m.acc-=1/cHits(m);crewHit(m);follow()}if(!(m.cd>0))useSkill(m,false)}
 c+=(S.tool===0?4:S.tool<3?2:.5)*dt;while(c>=1){c--;feverClick();playerHit();follow()}
 tickBuffs(dt);tickSkills(dt);tickFever(dt);tickX(dt,false);act+=dt;if(act>=5){act=0;look()}if(S.fever.t>0)hot+=dt;
 if(!S.arrived){spawnBosses();while(S.queue.length)bossReward()}
 for(const id in S.pots)while(usePot(id))if(id==='bomba'&&!S.arrived)bomb();
 if(events.some(e=>e.k==='item')){fuseAll();fuseAll(true);equipBest();wearBest()}events=[];
 while(S.pts>0){let ok=false;for(let i=0;i<4&&!ok;i++)for(let b=0;b<3&&!ok;b++)ok=learn(b,i);if(!ok)break}
 const n=TOOLS[S.tool+1],w=CREW[S.crew.length],ok=n&&S.planet>=(n.planet||0);
 fund=ok?Math.min(price(n),fund+.35*Math.max(0,S.money-prev)):0;
 if(ok&&fund>=price(n)&&evolve()){fund=0;tools.push(tool().name+' '+(t/60).toFixed(0))}
 const wo=w&&S.tool&&S.planet>=w.planet;if(wo&&S.money-fund>=price(w))hire();
 for(let k=0;k<2;k++){let best=null;for(const u of UPS){if(S.tool<u.tool)continue;const q=quote(u,1);if(!q.n)continue;const wt=q.cost*(u.id==='forca'?.5:u.id==='sorte'?2:u.id==='caca'?6:1);if(!best||wt<best.w)best={u,w:wt,c:q.cost}}
  const hold=wo&&price(w)<S.money*2?price(w)*.6:0;
  if(best&&best.c<=S.money-fund-hold){buy(best.u,1);gap=Math.max(gap,t-last);last=t}else break}
 prev=S.money;
 if(S.arrived){gap=Math.max(gap,t-last);out.push(P().name+' '+((t-t0)/60).toFixed(0)+'m/'+Math.round(gap)+'s');t0=t;gap=0;last=t;
  if(!travel()){out.push('['+(t/60).toFixed(0)+'min melhor:'+S.items.concat(S.gear).filter(i=>i.on!==null&&i.on).map(i=>i.r).sort().reverse().slice(0,8).join('')+' reliq:'+relicCount()+' forja:'+[...Object.keys(GEAR),'arma'].map(upN).join('')+' pó:'+fmt(S.po)+'/'+fmt(S.x.poT)+' gemas:'+S.x.gem+' febre:'+Math.round(hot/t*100)+'%'+' '+tools.join(',')+']\\n   ');tools=[];if(S.gal+1>=SYS)break;ascend();if(REGRA){S.rule=REGRA;reset()}out.push(RULES[S.rule].name+':')}prev=S.money}
}
if(!S.arrived)out.push('PAROU '+P().name+' '+percent()+'% em '+(t/60).toFixed(0));
return out.join(' ');`;
for(const sd of seeds.split(',').map(Number))console.log(new Function('SD','SYS','REGRA',src+bot)(sd,+systems,regra));
