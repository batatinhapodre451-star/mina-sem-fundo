/* ---------- baús da loja: só as regras, sem desenho ----------
   Quatro baús por gemas ou por chave. Quanto mais caro, maior a chance de item exclusivo.
   As chances ficam à vista na Loja, e a barra garante um exclusivo para quem não tem sorte. */
const BAUS={
  ferro:{name:'Baú de Ferro',cost:30,n:2,exc:.03,fill:4,skin:0,q:.5,c:'#9db4d0'},
  ouro:{name:'Baú de Ouro',cost:80,n:3,exc:.1,fill:12,skin:.1,q:.8,c:'#ffcf4a'},
  estelar:{name:'Baú Estelar',cost:200,n:4,exc:.28,fill:34,skin:.2,q:1.4,c:'#6cc6ff'},
  cosmico:{name:'Baú Cósmico',cost:500,n:5,exc:.75,fill:80,skin:.3,q:2.6,c:'#d08bff'}};
/* peso de cada raridade nos itens comuns do baú, de comum a cósmico */
const BAU_ODDS={ferro:[40,42,15,2.6,.37,.03,0],ouro:[0,45,40,13,1.8,.2,0],estelar:[0,0,55,36,8,.9,.1],cosmico:[0,0,0,68,26,5,1]};

/* peças exclusivas: uma para cada lugar do corpo. Só saem de baú, nunca fundem nem desmontam */
const UNI={
  coroa:{k:'capacete',name:'Coroa do Titã',c:'#ffcf4a',txt:'Seus críticos batem 50% mais forte',lore:'Pequena demais para ele. Perfeita para você.'},
  casaca:{k:'armadura',name:'Casaca de Magma',c:'#ff7a3a',txt:'Um coração a mais nos duelos',lore:'Ainda quente. Nunca esfriou.'},
  punhos:{k:'luvas',name:'Punhos de Meteoro',c:'#ff5f7a',txt:'A cada 25 blocos, um meteoro cai na coluna mais atrasada',lore:'Quem apertou a mão do dono não aperta mais.'},
  grevas:{k:'calca',name:'Grevas do Magnata',c:'#5fe08a',txt:'Blocos raros valem 50% a mais',lore:'Os bolsos vão até o joelho.'},
  passos:{k:'botas',name:'Passos de Relâmpago',c:'#7fe8ff',txt:'A febre dura 5 segundos a mais',lore:'Chegam antes do dono.'},
  bornal:{k:'mochila',name:'Bornal sem Fundo',c:'#c99a6a',txt:'Aparece uma poção nela a cada 3 minutos',lore:'Ninguém sabe quem coloca as poções lá.'},
  nebulosa:{k:'modulo',name:'Coração de Nebulosa',c:'#d08bff',txt:'Habilidades recarregam 20% mais rápido',lore:'Bate uma vez a cada mil anos. Hoje já bateu duas.'},
  olho:{k:'amuleto',name:'Olho do Abismo',c:'#9affd8',txt:'25% mais blocos raros',lore:'Não pisca. Já tentaram esperar.'}};
const UNI_R=3,uniOwn=u=>S.gear.some(g=>g.u===u),uni=u=>S.gear.some(g=>g.u===u&&g.on);
const uniN=()=>S.gear.reduce((n,g)=>n+(g.u&&g.on?1:0),0);
/* conjunto: vale dano e minério */
const UNI_SET=[[3,1.1],[5,1.25],[8,1.6]],uniSet=()=>{const n=uniN();return UNI_SET.reduce((m,[k,v])=>n>=k?v:m,1)};
function addUni(u){
  const it=addGear(UNI_R,UNI[u].k);it.u=u;const old=gearOn(it.k);
  if(old!==it&&old.r<=it.r)wear(it.id);return it;
}
const skinLeft=()=>Object.keys(SKIN).filter(k=>SKIN[k].gem&&!ownSkin(k));
/* primeiro vêm as que faltam. Com as oito, a repetida sobe a mais fraca; no topo, vira pó */
function exclusive(k){
  const sk=skinLeft(),miss=Object.keys(UNI).filter(u=>!uniOwn(u)),one=a=>a[Math.floor(Math.random()*a.length)];
  if(sk.length&&Math.random()<BAUS[k].skin){const id=one(sk);gainSkin(id);return{t:'skin',id,exc:true}}
  if(miss.length){const u=one(miss);return{t:'uni',u,it:addUni(u),exc:true}}
  const low=S.gear.filter(g=>g.u).sort((a,b)=>a.r-b.r)[0];
  if(low.r<TOP_R){low.r++;rollAfix(low);S.st.best=Math.max(S.st.best,low.r);return{t:'uni',u:low.u,it:low,up:true,exc:true}}
  const v=dustChest()*4;S.po+=v;S.x.poT+=v;return{t:'po',v,exc:true};
}
const BAU_POTS=['sorte','furia','ganancia','forca','po','piedade','bomba','auto'];
function common(k,first){
  const q=BAUS[k].q,big=k==='estelar'||k==='cosmico',n=v=>Math.max(1,Math.round(v*q));
  if(first||Math.random()<.4){const it=Math.random()<.5?addGear(rollR(k)):addItem(rollR(k));return{t:it.k?'gear':'item',it}}
  const o=['po','ess','bar','pot','geo','frag',...(big?['pedra']:[])],t=o[Math.floor(Math.random()*o.length)];
  if(t==='po'){const v=Math.max(1,Math.round(dustChest()*q));S.po+=v;S.x.poT+=v;return{t,v}}
  if(t==='pot'){const id=BAU_POTS[Math.floor(Math.random()*BAU_POTS.length)],v=n(2);give(id,v);return{t,id,v}}
  const v=n({ess:18,bar:6,geo:2,frag:3,pedra:.8}[t]);S.x[t]+=v;return{t,v};
}
const bauKeys=k=>S.x.bk[k]||0,bauFull=()=>S.x.bp>=100;
const canBau=k=>bauKeys(k)>0?'chave':S.x.gem>=BAUS[k].cost?'gemas':null;
/* a chave é gasta antes das gemas */
function openBau(k){
  const b=BAUS[k],how=b&&canBau(k);if(!how)return null;
  if(how==='chave')S.x.bk[k]--;else payGem(b.cost);
  const e0=events.length,o=[],hit=bauFull()||Math.random()<b.exc;
  for(let i=hit?1:0;i<b.n;i++)o.push(common(k,!o.length));
  if(hit){S.x.bp=0;o.push(exclusive(k))}else S.x.bp=Math.min(100,S.x.bp+b.fill);
  events.length=e0;S.x.bn++;return o;
}

/* ---------- chaves de baú: caem dos chefes de evento, os que abrem por horário ou Chave Cósmica ----------
   A primeira vitória do dia sempre dá uma. Depois, 30%. Quanto mais chefes na mesma partida, melhor a chave. */
const KEY_LV=[{ferro:100},{ferro:60,ouro:38,estelar:2},{ferro:25,ouro:60,estelar:14,cosmico:1},{ouro:60,estelar:35,cosmico:5}],KEY_MORE=.3,KEY_ARC=.2;
const keyFirst=()=>S.x.bd!==utcDay(NOW());
function gainBauKey(k){S.x.bk[k]=bauKeys(k)+1;return k}
function titanKey(lv){
  if(lv<1||!keyFirst()&&Math.random()>=KEY_MORE)return null;S.x.bd=utcDay(NOW());
  const w=KEY_LV[Math.min(lv,KEY_LV.length)-1];let n=Math.random()*100;
  for(const k in w)if((n-=w[k])<0)return gainBauKey(k);
  return gainBauKey(Object.keys(w)[0]);
}

/* ---------- o que as peças exclusivas fazem sozinhas ---------- */
function uniBlock(){
  if(!uni('punhos')||++S.x.uB<25)return;S.x.uB=0;
  const c=S.dep.reduce((b,d,i)=>d<S.dep[b]?i:b,0);if(done(c))return;
  events.push({k:'boom',c,row:S.dep[c]});dig(c,pDmg()*10,2,pLoot()*2);
}
function tickUni(dt){if(!uni('bornal')){S.x.uT=0;return}if((S.x.uT+=dt)>=180){S.x.uT=0;addPot()}}
