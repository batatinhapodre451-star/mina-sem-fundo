/* ---------- equipe, forja, bolsa, loja de gemas, builds e expedições ---------- */
const tagR=r=>mark(r)+RAR[r].name;
const SHORT={precisao:'crítico',matador:'em chefes',forca:'dano',ganancia:'minério',pressa:'velocidade',eco:'eco',fortuna:'itens',terremoto:'tremor'};
const chip=(text,fn,o={})=>{const b=el('button','chip'+(o.off?' off':''),text,fn);b.disabled=!!o.no;if(o.on!==undefined)b.setAttribute('aria-pressed',String(o.on));return b};
const chipsOf=(...a)=>{const d=el('div','chips');d.append(...a.filter(Boolean));return d};
const h3=(t,n)=>{const h=el('h3',null,t);if(n!==undefined)h.append(el('span',null,n));return h};

/* ---------- equipe ---------- */
let teamRows=[];
function drawTeam(){
  const n=CREW[S.crew.length],here=n&&S.tool&&S.planet>=n.planet,cost=here?price(n):0,can=here&&S.money>=cost;
  panel('team',[S.crew.map(m=>[m.i,m.col,!!mate(m),m.out>0]),here,can,cost,S.x.crewOn,S.x.falas],()=>{
    teamRows=[];const out=[toggle('Habilidades automáticas','Cada um usa a dele assim que recarrega',S.x.crewOn,()=>{S.x.crewOn=!S.x.crewOn})];
    if(n)out.push(row3({id:'hire',cls:'hot',name:n.name,tag:S.tool?'Contratar':'',ico:'equipe',c:n.color,txt:n.info,btn:!S.tool?'Picareta':here?'$ '+fmt(cost):world(n.planet).name,off:!can,state:can?'can':here?'poor':'lock',k:here?S.money/cost:undefined,
      fn:()=>{if(hire()){sfx('win');toast(`${n.name} entrou na equipe`,3000)}},more:[`${n.skill}: ${n.txt}.`,!S.tool?'A equipe só vem depois que você comprar a Picareta.':here?'':`Aparece quando você chegar ${em(world(n.planet).name)}.`]}));
    S.crew.forEach(m=>{
      const k=CREW[m.i],d=DUOS.find(d=>d.includes(m.i)),amigo=d&&CREW[d[0]===m.i?d[1]:d[0]].name;
      const r=row3({id:'crew'+m.i,name:k.name,ico:k.drone?'nucleo':'equipe',c:k.color,txt:' ',btn:k.skill,sub:' ',fn:()=>cast(m),
        more:[k.info+'.',`${k.skill}: ${k.txt}.`,d?`${d[2]}: ao lado de ${amigo}, os dois cavam 40% mais rápido.${mate(m)?' Está valendo agora.':''}`:'',
          chipsOf(chip('◀',()=>post2(m,-1),{off:1}),el('span','note',`Coluna ${m.col+1}`),chip('▶',()=>post2(m,1),{off:1}))]});
      r.m=m;teamRows.push(r);out.push(r);
    });
    out.push(el('p','note','Toque no nome de um ajudante para ver os detalhes e escolher a coluna dele.'));return out;
  });
  for(const r of teamRows){const m=r.m,ready=!(m.cd>0);set(r.desc,m.out>0?'Atordoado: toque nele na mina':`${fmt(cDmg(m)*cHits(m)*avgCrit(m.i))}/s${mate(m)?' • em dupla':''}`);set(r.b.lastChild,m.act>0?`ativa ${Math.ceil(m.act)} s`:ready?'pronta':`${Math.ceil(m.cd)} s`);r.classList.toggle('can',ready);r.classList.toggle('poor',!ready)}
}
function drawTalents(){
  panel('tal',[S.pts,S.tal],()=>{
    const out=[h3(`${S.pts} ${S.pts===1?'ponto':'pontos'} para gastar`)];
    const IC={braco:'punho',ritmo:'motor',fatal:'alvo',perfurar:'descer',comercio:'moeda',colecionador:'mochila',sortudo:'trevo',sono:'relogio',parceria:'equipe',folego:'onda',cacador:'caveira',heranca:'picareta'};
    TREE.forEach((b,bi)=>{
      out.push(h3(b.name));
      b.nodes.forEach((n,i)=>{
        const l=T(n.id),p=b.nodes[i-1],need=p&&T(p.id)<Math.min(3,p.max),can=canTalent(bi,i),top=l>=n.max;
        out.push(row3({id:'tal:'+n.id,name:n.name,ico:need?'cadeado':IC[n.id],txt:need?`Precisa de ${p.name} ${Math.min(3,p.max)}`:`${n.txt(top?l:l+1)} • ${l}/${n.max}`,btn:top?'MÁX':'1 ponto',off:!can,state:can?'can':top?'max':need?'lock':'poor',fn:()=>{if(learn(bi,i))sfx('buy')},more:[l?`Agora: ${n.txt(l)}.`:'',top?'':`Próximo nível: ${n.txt(l+1)}.`]}));
      });
    });
    out.push(el('p','note','Cada chefe dá 1 ponto, e cada sistema terminado dá 5. Talentos nunca zeram.'));return out;
  });
}

/* ---------- forja ---------- */
let lastUp=null,stoneOn=false;
/* desmontar o que sobra, por raridade */
function breakCard(list,what){
  const c=el('div','evc'),h=el('h2',null,'Desmontar em lote');h.append(el('span',null,`${fmt(S.po+1e-6)} de pó`));const row=el('div','three');
  [['Comuns',0],['Até raros',1],['Até épicos',2]].forEach(([t,r])=>{
    const low=list.filter(i=>loose(i)&&i.r<=r),v=low.reduce((a,i)=>a+dustOf(i),0),ids=low.map(i=>i.id);
    const b=holdBtn('pickm',t,()=>{const g=recycle(ids);picked=null;sfx('metal');toast(`+${fmt1(g)} de Pó Estelar`,3000)});b.append(el('small',null,low.length?`${low.length} por +${fmt1(v)} de pó`:'nenhum'));b.disabled=!low.length;row.append(b)});
  c.append(h,row,el('p','note',`Segure para desmontar ${what} que ninguém usa.`));return c;
}
function gearMore(it,wearText){
  const paid=(t,cost,fn)=>chip(`${t}: ${fmt(cost)} pó`,()=>{if(fn()){sfx('chest');toast(title(it)+': '+desc(it),4000)}},{no:S.po+1e-6<cost});
  const o=[el('p',null,desc(it)+'.')];
  if(it.k&&it.a&&it.a.length)o.push(el('p','note','Travar um atributo guarda ele na reforja, que passa a custar o dobro.'),chipsOf(...it.a.map(t=>{const b=chip(`+${pct(afixV(t,it.r))} ${AFIX[t].txt}`,()=>{it.lk=it.lk===t?null:t},{off:it.lk!==t,on:it.lk===t});if(it.lk===t){const i=el('span','mini');i.innerHTML=ico('cadeado');b.prepend(i)}return b})));
  o.push(chipsOf(chip(wearText,()=>{it.k?wear(it.id):it.on=null;picked=null}),!it.k||it.r?paid(it.k?'Reforjar':'Trocar tipo',rerollCost(it),()=>reroll(it.id)):null,it.r<TOP_R?paid(`Subir para ${RAR[it.r+1].name.toLowerCase()}`,raiseCost(it),()=>raise(it.id)):null,
    loose(it)?holdBtn('chip off',`Desmontar: +${fmt1(dustOf(it))} pó`,()=>{recycle([it.id]);picked=null;sfx('metal')}):null));
  return o;
}
function upRow(k){
  const g=k==='arma'?null:gearOn(k),arm=k==='arma';
  if(!arm&&!g)return row3({id:'up:'+k,name:GEAR[k].name,tag:'Vazio',ico:GEARICO[k],c:'var(--text-muted)',txt:`Dá ${ENCH[GEAR[k].type].txt.replace(/^d[eo] |^no /,'')}`,state:'lock',more:['Cai de chefes, baús e geodos.']});
  const n=upN(k),c=upCost(k),odds=upOdds(k),max=n>=UP_MAX,st=!!c.frag&&stoneOn&&S.x.pedra>0,can=canUp(k,st),sure=odds>=1;
  const val=u=>{if(arm){const v=1+.025*u+.05*Math.floor(u/5);return pct(+(v-1).toFixed(3))}return pct(+(GEAR[k].v[g.r]*gearMul()*(1+.06*u+.1*Math.floor(u/5))).toFixed(3))};
  const what=arm?'dano':SHORT[GEAR[k].type],lack=[S.po+1e-6<c.po&&'pó',S.money<c.money&&'dinheiro',c.frag&&!st&&S.x.frag<c.frag&&'fragmentos'].filter(Boolean);
  const r=row3({id:'up:'+k,name:`${arm?ARMS[S.x.w].name:nameOf(g)}${n?' +'+n:''}`,tag:arm?'Arma':tagR(g.r),ico:arm?ARMICO[S.x.w]:GEARICO[k],c:arm?ARMS[S.x.w].c:g.u?UNI[g.u].c:RAR[g.r].c,
    txt:max?`+${val(n)} ${what}`:`+${val(n)} → +${val(n+1)} ${what}`,btn:max?'+15':`${fmt(c.po)} pó`,sub:max?'no máximo':sure?`vira +${n+1}`:`${Math.round(odds*100)}% de +${n+1}`,off:!can,state:max?'max':can?'can':'poor',k:max?undefined:Math.min(1,S.po/c.po),
    fn:()=>{const o=doUp(k,st);if(!o)return;lastUp={k,ok:o.ok,t:performance.now()};sfx(o.ok?'win':'stun');toast(o.ok?`Deu certo: +${o.n}${[5,10,15].includes(o.n)?'! Sua aura mudou':''}`:'Falhou, mas nada se perde: a piedade subiu',2500)},
    more:[max?'Chegou ao limite. Trocar a peça não perde o nível.':`Custa ${fmt(c.po)} de pó e $ ${fmt(c.money)}${c.frag?` e ${c.frag} fragmentos`:''}.${lack.length?` Falta ${lack.join(' e ')}.`:''}`,
      ...(n>4&&!max?[el('p','note',`Piedade: ${Math.round(pityOf(k)*100)}%. Cada falha enche a barra. Cheia, a próxima é garantida.`),pc(pityOf(k),'var(--accent-prestige)')]:[]),
      ...(c.frag?[chipsOf(chip(`Usar Pedra de Proteção (${S.x.pedra})`,()=>{stoneOn=!stoneOn},{off:!st,on:st,no:!S.x.pedra})),el('p','note','A pedra substitui os fragmentos e devolve o pó se falhar.')]:[]),
      ...(g?gearMore(g,'Tirar'):[el('p',null,'O nível vale para qualquer arma que você usar.')])]});
  if(lastUp&&lastUp.k===k&&performance.now()-lastUp.t<700)r.classList.add(lastUp.ok?'deu':'falhou');
  return r;
}
function drawForge(){
  const st=[['Dano',fmt(pDmg())],['Golpes/s',fmt1(pHits())],['Crítico',pct(+critP().toFixed(3))],['Minério',pct(+pLoot().toFixed(2))],['Em chefes',pct(+hunter('me').toFixed(2))]];
  const keys=['arma',...Object.keys(GEAR)];
  panel('hero',[S.gear,Math.floor(S.po*2),S.x.up,S.x.pity,S.x.w,S.x.pedra,stoneOn,S.x.skin,keys.map(k=>canUp(k)),keys.map(k=>canUp(k)?0:Math.round(S.money/upCost(k).money*20))],()=>{
    const out=[],top=el('div','hero'),c=document.createElement('canvas');c.width=224;c.height=250;const g=c.getContext('2d');auraAt(g,112,150,96);person(g,112,232,25);
    const box=el('div','stats');box.id='herost';for(const[a,b]of st)box.append(el('span','note',a),el('b',null,b));
    const bag=S.gear.filter(i=>!i.on),n=fusable(bag.filter(i=>!i.u)),two=el('div','two'),fb=el('button','big off','Fundir tudo',()=>{fuseUi(true);wearBest()});fb.disabled=!n;
    two.append(el('button','big','Vestir melhores',wearBest),fb);const side=el('div','heroside');side.append(box,two);top.append(c,side);out.push(top);
    for(const k of keys)out.push(upRow(k));
    out.push(breakCard(S.gear,'equipamentos'),h3('Guardados',bag.length));
    bag.sort((a,b)=>b.r-a.r).slice(0,40).forEach(it=>out.push(row3({id:'g'+it.id,name:nameOf(it),tag:it.u?'Exclusivo':tagR(it.r),ico:GEARICO[it.k],c:it.u?UNI[it.u].c:RAR[it.r].c,txt:`+${pct(GEAR[it.k].v[it.r])} ${SHORT[GEAR[it.k].type]}${it.a&&it.a.length?` • ${it.a.length} ${it.a.length===1?'extra':'extras'}`:''}`,btn:'Vestir',fn:()=>wear(it.id),more:gearMore(it,'Vestir')})));
    out.push(el('p','note','O nível fica no lugar da peça, então trocar de capacete não perde o +10. Três peças da mesma raridade viram uma da próxima ao fundir.'));return out;
  });
  /* os números mudam a cada golpe: troca só o texto, sem recriar os botões */
  const q=$('herost');if(q)st.forEach(([,b],i)=>set(q.children[i*2+1],b));
}
function drawBag(){
  const who=['me',...S.crew.map(m=>m.i)],spare=S.items.filter(i=>i.on===null).sort((a,b)=>b.r-a.r||a.type.localeCompare(b.type));
  panel('bag',[S.items,who,picked,S.mode,S.tidy,S.po],()=>{
    if(!S.items.length)return[el('p','note','Nenhum encantamento ainda. Quebre baús perdidos ou derrote chefes para conseguir.')];
    const out=[],n=fusable(spare),two=el('div','two'),fb=el('button','big off','Fundir tudo',()=>fuseUi(false));fb.disabled=!n;
    two.append(el('button','big','Equipar melhores',()=>equipBest()),fb);
    out.push(h3('Equipar pensando em'),choices(Object.fromEntries(Object.keys(MODES).map(k=>[k,MODES[k].name])),S.mode,k=>{S.mode=k;equipBest()}),two,
      toggle('Organização automática','Funde e equipa sozinha a cada item novo',S.tidy,()=>{S.tidy=!S.tidy;if(S.tidy){tidy();events=events.filter(e=>e.k!=='item')}}));
    for(const w of who){
      const c=el('div','who'),slots=el('div','slots'),has=worn(w);c.append(el('h3',null,whoName(w)),slots);
      for(let i=0;i<SLOTS;i++){
        const it=has[i];if(!it){slots.append(el('div','it vazio','Vazio'));continue}
        const b=el('button','it',null,()=>{picked=picked===it.id?null:it.id});b.style.setProperty('--rc',RAR[it.r].c);b.innerHTML=ico(ENCHICO[it.type]);b.append(el('b',null,ENCH[it.type].name),el('small',null,`+${pct(ENCH[it.type].v[it.r])}`));b.setAttribute('aria-pressed',String(picked===it.id));b.setAttribute('aria-label',title(it));if(it.r===TOP_R)b.classList.add('cosmic');slots.append(b);
        if(picked===it.id){const d=el('div','rm vis');d.append(...gearMore(it,'Tirar'));c.append(d)}
      }
      out.push(c);
    }
    out.push(breakCard(S.items,'encantos'),h3('Guardados',spare.length));
    const same=new Map();for(const it of spare){const k=it.type+it.r;same.has(k)?same.get(k).push(it):same.set(k,[it])}
    for(const g of same.values()){
      const it=g[0],m=gearMore(it,'x');m[m.length-1].firstChild.remove();
      out.push(row3({id:'i'+it.type+it.r,name:ENCH[it.type].name,tag:tagR(it.r)+(g.length>1?` ×${g.length}`:''),ico:ENCHICO[it.type],c:RAR[it.r].c,txt:`+${pct(ENCH[it.type].v[it.r])} ${SHORT[it.type]}`,btn:'Usar',fn:()=>equip(it.id,'me'),more:[...m,el('p','note','Ou entregar para:'),chipsOf(...who.slice(1).map(w=>chip(whoName(w),()=>equip(it.id,w),{off:1})))]}));
    }
    out.push(el('p','note','Dois iguais na mesma pessoa rendem 25% a mais, e três rendem 60%. Do mítico para cima, quebram linha e coluna.'));return out;
  });
}

/* ---------- bolsa ---------- */
let potRows=[];
function drawPots(){
  const x=S.x,have=Object.keys(POTS).filter(k=>S.pots[k]>0||S.buffs[k]>0);
  panel('pot',[S.pots,Object.keys(S.buffs),Math.floor(S.po),S.gal,x.geo,x.key,x.pedra,x.ess,x.bar,x.frag,x.selo,x.ficha],()=>{
    potRows=[];const st=el('div','stock');
    for(const[i,n,v,t]of[['geodo','Geodos',x.geo,()=>geodeCard()],['chave','Chaves',x.key,()=>setTab('arc')],['escudo','Pedras',x.pedra,()=>setTab('hero')],['pata','Essência',x.ess,()=>setTab('pet')],['barra','Barras',x.bar,()=>setTab('ref')],['nucleo','Fragmentos',x.frag,()=>setTab('pre')],['selo','Selos',x.selo,()=>setTab('pre')],['ficha','Fichas',x.ficha,()=>setTab('cal')]]){const b=btn('',null,t);b.innerHTML=ico(i);b.append(el('b',null,fmt(v)),el('small',null,n));st.append(b)}
    const out=[st,h3('Poções')];
    if(!have.length)out.push(el('p','note','Nenhuma poção agora. Elas caem de blocos, baús e chefes, e dá para fabricar aqui embaixo.'));
    for(const k of have){const n=S.pots[k]||0,r=row3({id:'pot'+k,name:POTS[k].short,tag:`×${n}`,ico:k==='bomba'?'bomba':'pocao',c:POTS[k].c,txt:POTS[k].txt,btn:'Usar',off:!n,state:n?'can':'poor',fn:()=>drink(k),more:[k==='bomba'?'Vale na mina e no duelo.':`Dura ${Math.round(potTime())} s. Usar outra soma o tempo.`]});r.k=k;potRows.push(r);out.push(r)}
    out.push(h3('Alquimia',`${fmt(S.po+1e-6)} de pó`));
    for(const k in RECIPES){const c=brewCost(k);out.push(row3({id:'brew'+k,name:POTS[k].name,ico:'pocao',c:POTS[k].c,txt:POTS[k].txt,btn:`${c} pó`,off:S.po+1e-6<c,state:S.po+1e-6<c?'poor':'can',k:S.po/c,fn:()=>{if(brew(k)){sfx('chest');toast(POTS[k].name+' pronta',2000)}},more:[`Dura ${Math.round(potTime())} s.`]}))}
    return out;
  });
  for(const r of potRows){const t=S.buffs[r.k]||0;set(r.desc,t>0?`Ativa por mais ${Math.ceil(t)} s`:POTS[r.k].txt);r.classList.toggle('ativa',t>0)}
}
/* tudo o que existe, onde cai e com que chance */
function drawCodex(){
  const r=rare(),W_=weights(),x=S.x;
  const L=[
    ['po','Pó Estelar',fmt(x.poT),`Bloco raro: ${pct(DUST_CHANCE)} de chance`,'Também vem de geodos, desmonte, eventos, expedições e duelos com nota A ou S.','#c084fc'],
    ['geodo','Geodo',fmt(x.geo),`${pct(+geoChance().toFixed(4))} por bloco`,'Raspe para abrir. Vencer calamidades dá um garantido.','#b98aff'],
    ['pocao','Poção',fmt(S.st.pots),`${pct(+potChance('me').toFixed(4))} por bloco`,'Baús e chefes sempre dão. A Alquimia fabrica com pó.','#ff5a4f'],
    ['lamina','Encantamento',fmt(S.items.length),'Baús, chefes e fusão','Lendário para cima é raro em baú e comum em golem.','#ffa53d'],
    ['capacete','Equipamento',fmt(S.gear.length),'Metade dos baús e 60% dos chefes','O golem no fim de cada planeta sempre dá um.','#63a9ff'],
    ['coluna','Relíquia',`${relicCount()}/21`,`${pct(+(.004*(1+.1*T('colecionador'))*xRelic()).toFixed(4))} por bloco`,'São 3 em cada planeta. Se você der azar, elas aparecem até o fim dele.','#ffd98a'],
    ['pata','Pet',`${Object.keys(x.pets).length}/7`,'O golem de cada planeta','O Cometa é o prêmio final da trilha do mês.','#7fd8ff'],
    ['nucleo','Fragmento de Núcleo',fmt(x.frag),'Prestígio','Quanto mais longe você for antes de voltar, mais fragmentos.','#38bdf8'],
    ['selo','Selo Cósmico',fmt(x.selo),'Terminar um sistema dá 3','Conquistas por nível também dão.','#ff9ee0'],
    ['gema','Gema',fmt(x.gem),`Missões, semana e conquistas`,`Missão ${MIS_GEM}, meta da semana ${WEEK_GEM}, conquista ${ACH_GEM}, duelo com nota S 1.`,'#5aa9ff'],
    ['escudo','Pedra de Proteção',fmt(x.pedra),'Meta da semana e expedição longa','Também fica à venda na Loja por gemas.','#a5b4fc'],
    ['chave','Chave Cósmica',fmt(x.key),'Contrato do dia e sétimo login','Abre um minijogo do Arcade fora do horário.','#ffe08a'],
    ['chave','Chave de baú',fmt(Object.values(x.bk).reduce((a,b)=>a+b,0)),'Titã, no Arcade','A primeira vitória do dia sempre dá uma. Abra o baú na Loja.','#ffcf4a'],
    ['capacete','Peça exclusiva',`${Object.keys(UNI).filter(uniOwn).length}/8`,'3% no Baú de Ferro, 75% no Cósmico','Uma para cada lugar do corpo, com um poder próprio.','#ffcf4a'],
    ['ficha','Ficha',fmt(x.ficha),'Eventos, meteoros e Arcade','Troque na loja de fichas, em Eventos, Agenda.','#34d399'],
    ['porta','Sala secreta',fmt(x.salaN),'3 portas em cada planeta','Quebre o bloco com a porta piscando. O sonar mostra onde ela está.','#7ff0ff'],
    ['bomba','Boneco TNT',ownSkin('tnt')?'Achado':'Oculto','0,000001% por bloco',`Você já tentou ${x.tnt.toLocaleString('pt-BR')} vezes.`,'#fb7185']];
  panel('cod',[L.map(l=>l[2]+l[3]),S.planet,S.gal,x.rank,x.poT>0],()=>[
    h3('Recursos'),...L.map(([i,n,h,rate,more,c])=>{const q=row3({id:'cod'+n,name:n,tag:h,ico:i,c,txt:rate,more:[rate+'.',more]});return q}),
    h3('Blocos raros',pct(+r.toFixed(3))+' dos blocos'),...SPECIALS.map((s,i)=>s&&weight(i)&&i!==6?row3({id:'esp'+i,name:s.name,ico:i===4?'mochila':'gema',c:s.c,txt:`Vale ${s.x}x • ${pct(+(r*weight(i)/W_).toFixed(4))} dos blocos`,more:[i>6?'Explode os blocos em volta ao quebrar.':i===4?'Solta encantamento, poção e às vezes equipamento.':'']}):null).filter(Boolean),
    h3('Terreno de cada planeta'),...PLANETS.map((p,i)=>row3({id:'ter'+i,name:`${p.name}: ${TERRENO[i].name}`,tag:i===S.planet?'Aqui':'',ico:'mapa',c:p.col,txt:TERRENO[i].txt,more:[]})),
    h3('Chefes'),...LAIR.map((b,i)=>row3({id:'che'+i,name:b.name,ico:'caveira',c:BOSSCOL[i],txt:b.line,more:[b.tip]})),
    el('p','note',`Suas notas: ${['S','A','B','C'].map(k=>`${k} ${x.rank[k]||0}`).join(' · ')}`)]);
}

/* ---------- expedições ---------- */
let expPet=null;
function drawExp(){
  const x=S.x,free=Object.keys(x.pets).filter(k=>!petAway(k));if(!free.includes(expPet))expPet=free.find(k=>!x.act.includes(k))||free[0]||null;
  panel('exp',[x.exp.map(e=>[e.k,e.i,expReady(e)]),free,expPet,expSlots(),x.pets],()=>{
    const out=[h3('Viajando agora',`${x.exp.length} de ${expSlots()}`)];
    x.exp.forEach((e,j)=>{const p=PETS[e.k],X=EXPS[e.i],ok=expReady(e),r=row3({id:'ex'+e.k,name:p.name,art:petPic(e.k),c:p.c,txt:X.name,btn:ok?'Receber':'…',off:!ok,state:ok?'can':'poor',k:ok?undefined:0,fn:()=>{const g=claimExp(j);if(g){sfx('win');reportCard(p.name,X.name,g)}},more:['A viagem conta no relógio de verdade, mesmo com o jogo fechado.']});r.e=e;out.push(r)});
    if(!x.exp.length)out.push(el('p','note','Ninguém viajando. Mande um pet buscar pó, essência e geodos.'));
    if(!free.length){out.push(el('p','note',Object.keys(x.pets).length?'Todos os pets estão fora.':'Você ainda não tem pets. O primeiro chefe já dá um.'));return out}
    const pick=el('div','petpick');for(const k of free){const b=btn('pickm','',()=>{expPet=k;delete sigs.exp;drawExp()});b.append(petPic(k),el('small',null,`Nv. ${petL(k)}`));b.setAttribute('aria-pressed',String(expPet===k));b.setAttribute('aria-label',PETS[k].name);pick.append(b)}
    out.push(h3('Quem vai'),pick,h3('Para onde'));const full=x.exp.length>=expSlots(),m=expMul(expPet);
    EXPS.forEach((X,i)=>out.push(row3({id:'exp'+i,name:X.name,tag:X.h<1?'30 min':`${X.h} h`,ico:'mapa',txt:`${fmt1(X.po*m)} pó, ${Math.round(X.ess*m)} essência`,btn:full?'Cheio':'Enviar',off:full,state:full?'poor':'can',fn:()=>{if(sendExp(expPet,i)){sfx('fly');toast(`${PETS[expPet].name} partiu`,2500)}},more:[`Traz ${fmt1(X.po*m*(1+.5*S.gal))} de pó, ${Math.round(X.ess*m)} de essência${X.geo>=1?`, ${plural(X.geo,'geodo','geodos')}`:', às vezes um geodo'}${X.pot?`, ${plural(X.pot,'poção','poções')}`:''}${X.pedra?', 1 Pedra de Proteção':''}${X.gem?`, ${X.gem} gemas e talvez uma relíquia`:''}.`]})));
    out.push(el('p','note',`O pet sai da mina enquanto viaja. Cada nível dele traz 4% a mais.${expSlots()<3?' Mais vagas: 4 pets na coleção e o segundo sistema.':''}`));return out;
  });
  for(const r of $('exp').children)if(r.e&&!expReady(r.e)){const X=EXPS[r.e.i].h*HOUR,l=r.e.t-NOW();set(r.b,span2(l));const f=r.querySelector('.falta');if(f)f.style.width=(1-l/X)*100+'%'}
}
const petPic=k=>{const c=document.createElement('canvas');c.width=c.height=84;petArt(c.getContext('2d'),k,44,68,8);return c};
function reportCard(who,where,list){const u=el('ul','loot');list.forEach(t=>u.append(el('li',null,t)));modal('De volta!',el('p',null,`${who} voltou de ${where} e trouxe:`),u,btn('big','Guardar tudo',closeModal))}

/* ---------- builds ---------- */
function drawBuilds(){
  panel('bui',[S.x.builds,S.x.skin,S.x.w,S.mode,S.x.act],()=>{
    const out=[el('p','note','Guarde traje, arma, equipamentos, pets e habilidades automáticas, e troque tudo com um toque.')];
    const IC=['minerio','caveira','relogio'],D=['Para juntar minério e pó','Para lutar melhor','Para deixar o jogo sozinho'];
    BUILDS.forEach((n,i)=>{const b=S.x.builds[i],save_=()=>{saveBuild(i);sfx('buy');toast(`Build ${n} guardada`,2000)};
      out.push(row3({id:'bui'+i,name:n,ico:IC[i],txt:b?`${SKIN[b.skin].name} • ${ARMS[b.w].name}`:D[i],btn:b?'Usar':'Guardar',state:'can',fn:b?()=>{useBuild(i);held=null;sfx('w_onda');toast(`Build ${n} em uso`,2000)}:save_,
        more:[b?`Traje ${SKIN[b.skin].name}, arma ${ARMS[b.w].name}, ${plural(b.gear.length,'equipamento','equipamentos')}, foco em ${MODES[b.mode].name.toLowerCase()}${b.act.length?`, com ${b.act.map(k=>PETS[k].name).join(' e ')}`:''}.`:'Monte do seu jeito e toque em Guardar.',b?holdBtn('chip off','Guardar por cima',save_):'']}))});
    return out;
  });
}

/* ---------- loja ---------- */
const gemBtn=(cost,ok=true)=>({btn:`${cost} gemas`,off:!ok||S.x.gem<cost,state:!ok?'lock':S.x.gem<cost?'poor':'can',k:ok?S.x.gem/cost:undefined});
const gemHead=()=>h3('Suas gemas',fmt(S.x.gem));
function drawTime(){
  const free=freeLeft()<=0,ev=calendar(NOW(),1),nx=ev.next[0];
  panel('tem',[S.x.gem,free,SKIPS.map(k=>fmt(skipGain(k.h))),S.arrived,!!ev.on,nx.id],()=>[gemHead(),
    row3({id:'livre',cls:'hot',name:'Baú grátis',tag:'Grátis',ico:'mochila',c:'#34d399',txt:'Encantamento, poção e mais',btn:free?'Abrir':'…',off:!free,state:free?'can':'poor',fn:()=>{const g=openFree();if(g){events=events.filter(e=>e.k!=='item'&&e.k!=='pot');sfx('chest');toast('Você ganhou: '+g,4000)}},more:['Um novo a cada 30 minutos.']}),
    h3('Pular o tempo'),...SKIPS.map((k,i)=>row3({id:'skip'+k.h,name:`Avanço de ${k.h} h`,ico:'avanco',c:'#ffd23f',txt:`+$ ${fmt(skipGain(k.h))}`,...gemBtn(k.cost,!S.arrived),fn:()=>{const v=skipTime(i);if(v){sfx('win');toast(`${k.h} h adiante: +$ ${fmt(v)}`,4000)}},more:['Rende a sua produção de agora por esse tempo. Também adianta expedições, baú grátis, evento e recargas.']})),
    row3({id:'chama',name:'Chamar evento',ico:'agenda',c:'#38bdf8',txt:ev.on?'Já há um evento agora':`${QUICK.find(q=>q.id===nx.id).name}, só para você`,...gemBtn(CALL_COST,!ev.on),fn:()=>{const e=callEvent();if(e){sfx('fever');toast(`${e.name} começou`,3000)}},more:['Começa na hora o próximo evento da agenda, por 25 minutos.']})]);
  const r=$('tem').querySelector('.hot');if(r&&!free)set(r.b,clock(freeLeft()));
}
function drawStore(){
  const have={po:fmt(S.po+1e-6),liga:S.x.bar,ess:S.x.ess,pedra:S.x.pedra,key:S.x.key};
  panel('rec',[S.x.gem,have,S.planet,S.gal],()=>[gemHead(),...STORE.map((s,i)=>row3({id:'loj'+s.id,name:s.name,tag:`Tem ${have[s.id]}`,ico:s.ico,c:'#c084fc',txt:s.txt(),...gemBtn(s.cost),fn:()=>{if(buyStore(i)){sfx('chest');toast(`${s.name}: ${s.txt()}`,2500)}},more:[s.more]}))]);
}
function drawExclusives(){
  panel('exc',[S.x.gem,S.x.skins,S.x.skin],()=>{
    const g=el('div','skins');for(const k in SKIN)if(SKIN[k].gem)g.append(skinCard(k));
    return[gemHead(),el('p','note','Cada um dá 3% de dano e minério para sempre, mesmo guardado, além do bônus de quando está vestido.'),g];
  });
}
function drawGems(){
  const w=week(),m=today();
  panel('gem_',[S.x.gem,w,m.got,S.ach.length,S.x.rank.S||0],()=>{
    const way=(i,n,t,k,go)=>row3({id:'gw'+n,name:n,ico:i,c:'#5aa9ff',txt:t,k,btn:'Ver',state:k===undefined||k>=1?'can':'poor',fn:()=>setTab(go),more:[]});
    const out=[gemHead(),h3('De graça, jogando'),way('lista','Missões do dia',`${m.got.length} de 3 feitas • ${MIS_GEM} em cada`,m.got.length/3,'ev'),way('agenda','Meta da semana',w.got?'Recebida':`${Math.min(w.n,WEEK_GOAL)} de ${WEEK_GOAL} missões • ${WEEK_GEM}`,w.n/WEEK_GOAL,'ev'),way('trofeu','Conquistas',`${ACH_GEM} ou mais em cada`,undefined,'ach'),way('caveira','Fissura do Titã',`${TITAN_GEM} no fim de semana`,undefined,'arc')];
    out.push(h3('Pacotes','Em breve'));const p=el('div','packs');for(const k of pagamento.pacotes){const b=btn('pack','',async()=>{const r=await pagamento.comprar(k.id);if(!r.ok)toast(r.motivo,2500)});b.innerHTML=ico('gema');b.append(el('b',null,fmt(k.gemas).replace(' mil','')==='1'?'1.000':k.gemas.toLocaleString('pt-BR')),el('small',null,'Em breve'),el('i','sel','1ª compra 2x'));p.append(b)}
    out.push(p,el('p','note','Nada é cobrado neste jogo hoje. Tudo da loja dá para conseguir jogando.'));return out;
  });
}

/* ---------- sala secreta ---------- */
function roomCard(){
  const k=S.x.salas[0];if(k===undefined)return;const r=SALAS[k],l=el('div','routes');
  r.o.forEach((o,j)=>{const b=btn('','',()=>{const g=openRoom(j);closeModal();if(g){sfx('win');toast(`${r.name}: ${g.txt}`,3500);save()}});b.style.borderColor=r.c;b.append(el('b',null,o.name),el('small',null,o.txt));l.append(b)});
  modal(r.name,el('p',null,r.txt),l,btn('big off','Voltar depois',closeModal));$('mtitle').style.color=r.c;
}

/* ---------- cartão para compartilhar ---------- */
function shareCard(){
  const c=document.createElement('canvas'),w=1080,h=1350;c.width=w;c.height=h;c.className='cartao';const g=c.getContext('2d'),p=P(),L=p.layers;
  let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,p.sky);q.addColorStop(.32,mix(hex6(L[0][1]),'#000000',.35));q.addColorStop(1,'#07060c');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){g.fillStyle='#ffffff'+(i%3?'44':'99');g.fillRect(rnd(i,1)*w,rnd(i,2)*h*.3,4,4)}
  /* o planeta cortado, com o seu túnel */
  const X=w/2,Y=560,R=300;L.forEach((l,i)=>{g.fillStyle=l[1];g.beginPath();g.arc(X,Y,R*(1-i/L.length),0,7);g.fill()});g.save();g.beginPath();g.arc(X,Y,R,0,7);g.clip();g.fillStyle='#0a0810';for(let i=0;i<COLS;i++)g.fillRect(X-R*.42+i*R*.12,Y-R,R*.115,2*R*Math.min(1,S.dep[i]/p.len));g.restore();g.strokeStyle=p.col;g.lineWidth=14;g.beginPath();g.arc(X,Y,R+8,0,7);g.stroke();
  auraAt(g,X,Y+190,210);person(g,X,Y+330,34);
  g.textAlign='center';g.fillStyle='#f5c242';g.font='700 92px Chakra Petch,sans-serif';g.fillText('MINA SEM FUNDO',X,130);g.fillStyle='#fff';g.font='600 38px Inter,sans-serif';g.fillText(`${system(S.gal).name} · ${p.name}`,X,188);
  const tot=S.st.blocks,rows=[['Blocos quebrados',tot.toLocaleString('pt-BR')],['Chefes vencidos',fmt(S.st.bosses)],['Relíquias',`${relicCount()} de 21`],['Aprimoramento','+'+aura()],['Sistemas terminados',fmt(S.gal)],['Notas S',fmt(S.x.rank.S||0)]];
  rows.forEach(([a,b],i)=>{const x=60+(i%2)*490,y=960+(i>>1)*116;g.fillStyle='#ffffff14';g.beginPath();g.roundRect(x,y,470,100,22);g.fill();g.textAlign='left';g.fillStyle='#b9c4dc';g.font='500 27px Inter,sans-serif';g.fillText(a,x+24,y+40);g.fillStyle='#fff';g.font='700 40px Chakra Petch,sans-serif';g.fillText(b,x+24,y+84)});
  g.textAlign='center';g.fillStyle='#f5c242';g.font='600 30px Inter,sans-serif';g.fillText(S.x.title||SKIN[S.x.skin].name,X,1328);
  const file=()=>new Promise(ok=>c.toBlob(b=>ok(new File([b],'mina-sem-fundo.png',{type:'image/png'})),'image/png'));
  const down=btn('big','Baixar imagem',async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(await file());a.download='mina-sem-fundo.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});
  const row=el('div','two');row.append(down,navigator.share?btn('big off','Compartilhar',async()=>{try{await navigator.share({files:[await file()],title:'Mina sem fundo'})}catch(e){}}):btn('big off','Fechar',closeModal));
  modal('Cartão de expedição',c,row,...(navigator.share?[btn('big off','Fechar',closeModal)]:[]));
}

/* ---------- eventos de hoje ---------- */
const prize=t=>{if(!t)return;events=events.filter(x=>x.k!=='item'&&x.k!=='pot');sfx('chest');toast('Você ganhou: '+t,5000)};
function drawEvents(){
  const m=today(),e=S.ev,free=freeLeft()<=0,w=week(),nd=canDaily();
  panel('evs',[S.daily,nd,m,e&&[e.id,e.n,e.tier],free,w,canWeek()],()=>{
    const ev=card(e?EVENTS[e.type].name:'Próximo evento');ev.id='evbox';ev.classList.toggle('hot',!!e);ev.querySelector('h2').append(el('span'));
    if(e)ev.append(el('p','note',EVENTS[e.type].txt+'.'),pc(e.n/e.goals[2]),...goalList(e.goals.map((g,i)=>[EV_PRIZES[i],e.tier>i?'Recebido':`${e.n} / ${g}`]),i=>e.tier>i));
    else ev.append(el('p','note','Eventos duram 8 minutos e dão itens valiosos por quebrar blocos.'));
    const day=card('Login de 7 dias'),grid=el('div','days'),at=S.daily.n%7,passed=!nd&&at===0?7:at;day.classList.toggle('hot',nd);
    DAILY.forEach((d,i)=>{const x=el('div',i<passed?'got':i===at&&nd?'now':'');x.append(el('b',null,'Dia '+(i+1)),d.txt);grid.append(x)});
    const db=el('button','big',nd?'Receber prêmio de hoje':'Volte amanhã',()=>prize(claimDaily()));db.disabled=!nd;day.append(grid,db);
    const out=[ev,day,row3({id:'free2',name:'Baú grátis',ico:'mochila',c:'#34d399',txt:'Encantamento, poção e mais',btn:free?'Abrir':'…',off:!free,state:free?'can':'poor',fn:()=>prize(openFree()),more:['Um novo a cada 30 minutos.']}),h3('Missões de hoje',`${m.got.length} de ${MISSIONS.length}`)];
    MISSIONS.forEach((q,i)=>{const got=m.got.includes(i),can=canMission(i);out.push(row3({id:'mis'+i,name:q.txt,ico:'lista',c:'#f5c242',txt:got?'Feita':`${Math.min(q.goal,m[q.key])} de ${q.goal} • ${q.prize}`,btn:got?'Feita':can?'Receber':`+${MIS_GEM} gemas`,off:!can,state:got?'max':can?'can':'poor',k:got?undefined:m[q.key]/q.goal,fn:()=>prize(claimMission(i)),more:[`Prêmio: ${q.prize}.`]}))});
    out.push(row3({id:'week',cls:'hot',name:'Meta da semana',ico:'gema',c:'#6db8ff',txt:w.got?'Recebida. Volta na segunda':`${Math.min(w.n,WEEK_GOAL)} de ${WEEK_GOAL} missões`,btn:w.got?'Feita':canWeek()?'Receber':`${WEEK_GEM} gemas`,off:!canWeek(),state:w.got?'max':canWeek()?'can':'poor',k:w.got?undefined:w.n/WEEK_GOAL,fn:()=>prize(claimWeek()),more:[`Faça ${WEEK_GOAL} missões do dia na mesma semana e ganhe ${WEEK_GEM} gemas e 1 Pedra de Proteção.`]}));
    return out;
  });
  const t=$('evbox');if(t)set(t.querySelector('h2 span'),clock(e?e.left:Math.max(0,S.evWait)));
  if(!free)for(const r of $('evs').children)if(r.name&&r.name.firstChild.textContent==='Baú grátis')set(r.b,clock(freeLeft()));
}
