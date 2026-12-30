/* ---------- menu, abas, topo e linhas de compra ---------- */
/* id da aba = id do painel, menos nas duas com nome antigo. Os cinco primeiros grupos ficam na barra */
const PANEL={shop:'list',ev:'evs'},pid=t=>PANEL[t]||t;
const GROUPS=[
  {name:'Mina',icon:'picareta',tabs:{shop:'Melhorias',team:'Equipe',arm:'Armas',hab:'Habilidades',tal:'Talentos',pre:'Prestígio'}},
  {name:'Forja',icon:'forja',tabs:{hero:'Aprimorar',bag:'Encantos',ref:'Refinaria'}},
  {name:'Pets',icon:'pata',tabs:{pet:'Pets',exp:'Expedições',ski:'Trajes',bui:'Builds'}},
  {name:'Bolsa',icon:'mochila',tabs:{pot:'Poções',cod:'Códice',col:'Museu',ach:'Conquistas'}},
  {name:'Loja',icon:'loja',tabs:{bau:'Baús',tem:'Tempo',rec:'Recursos',exc:'Exclusivos',gem_:'Gemas'}},
  {name:'Eventos',tabs:{ev:'Hoje',cal:'Agenda',arc:'Arcade'}},
  {name:'Ajustes',tabs:{cfg:'Tela e som',sav:'Save'}}];
const DOCK=5,BOLSA=3;
const DRAW={shop:()=>shopUi(),team:()=>drawTeam(),arm:()=>drawArms(),hab:()=>drawAbils(),tal:()=>drawTalents(),pre:()=>drawPrestige(),
  hero:()=>drawForge(),bag:()=>drawBag(),ref:()=>drawRefinery(),pet:()=>drawPets(),exp:()=>drawExp(),ski:()=>drawSkins(),bui:()=>drawBuilds(),
  pot:()=>drawPots(),cod:()=>drawCodex(),col:()=>drawCollection(),ach:()=>drawAchs(),bau:()=>drawBaus(),tem:()=>drawTime(),rec:()=>drawStore(),exc:()=>drawExclusives(),gem_:()=>drawGems(),
  ev:()=>drawEvents(),cal:()=>drawCalendar(),arc:()=>drawArcade(),cfg:()=>drawConfig(),sav:()=>drawSave()};
/* quantas coisas prontas há em cada aba: só salto de verdade, não qualquer compra barata */
const BADGE={
  shop:()=>{const n=TOOLS[S.tool+1];return n&&S.planet>=(n.planet||0)&&S.money>=price(n)?1:0},
  tal:()=>TREE.some((b,bi)=>b.nodes.some((_,i)=>canTalent(bi,i)))?S.pts:0,
  team:()=>{const w=CREW[S.crew.length];return w&&S.tool&&S.planet>=w.planet&&S.money>=price(w)?1:0},
  hero:()=>['arma',...Object.keys(GEAR)].filter(k=>canUp(k)&&upOdds(k)>=1).length?1:0,
  ach:()=>ACHS.filter((_,i)=>canAch(i)).length+Object.keys(FEATS).filter(canFeat).length,
  hab:()=>S.x.sp,pet:()=>S.x.act.length<Math.min(petSlots(),Object.keys(S.x.pets).filter(k=>!petAway(k)).length)?1:0,exp:()=>S.x.exp.filter(expReady).length,
  bau:()=>Object.values(S.x.bk).reduce((a,b)=>a+b,0),ref:()=>LIGAS.filter((_,i)=>canLiga(i)).length,cal:()=>(canContract()?1:0)+(canTrail()?1:0),ev:()=>claimable()};
const badge=t=>BADGE[t]?BADGE[t]():0,groupBadge=g=>Object.keys(g.tabs).reduce((a,t)=>a+badge(t),0);
let grp=0;const lastTab=[];
const narrow=()=>matchMedia('(orientation:portrait) and (max-width:900px)').matches;
/* cria os painéis que ainda não existem no HTML */
function buildMenu(){
  for(const g of GROUPS)for(const t in g.tabs)if(!$(pid(t))){const d=el('div','list');d.id=pid(t);d.hidden=true;$('shop').append(d)}
  $('dock').replaceChildren(...GROUPS.slice(0,DOCK).map((g,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=ico(g.icon)+`<span>${g.name}</span><b></b><i></i>`;b.addEventListener('click',()=>openGroup(i));return b}));
  $('gear').innerHTML=ico('engrenagem');$('gear').addEventListener('click',()=>openGroup(6));
  for(const[id,k]of[['cMoney','minerio'],['cPo','po'],['cGem','gema']]){$(id).firstChild.innerHTML=ico(k);$(id).addEventListener('click',()=>pop(k))}
  $('dpsb').innerHTML=ico('motor')+'<span></span>';$('live').innerHTML=ico('agenda')+'<span></span><b></b>';
  drawTabs();
}
function openGroup(i){
  if(S.opts.open&&grp===i){panelOpen(false);return}
  setTab(lastTab[i]||Object.keys(GROUPS[i].tabs)[0]);
}
function panelOpen(on){S.opts.open=on;applyOpts();ui();save()}
let tabsOf=-1;
function drawTabs(){
  if(tabsOf!==grp){
    tabsOf=grp;$('tabs').replaceChildren(...Object.entries(GROUPS[grp].tabs).map(([t,n])=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.t=t;b.append(n,document.createElement('b'));b.addEventListener('click',()=>setTab(t));return b}));
  }
  for(const b of $('tabs').children){const on=b.dataset.t===tab;b.setAttribute('aria-selected',String(on));set(b.lastChild,String(badge(b.dataset.t)||''))}
  GROUPS.slice(0,DOCK).forEach((g,i)=>{const b=$('dock').children[i];b.setAttribute('aria-pressed',String(S.opts.open&&i===grp));set(b.children[2],String(groupBadge(g)||''));if(i===BOLSA)b.classList.toggle('lume',Object.keys(S.buffs).length>0)});
  $('gear').setAttribute('aria-pressed',String(S.opts.open&&grp===6));
}
function setTab(t){
  grp=GROUPS.findIndex(g=>t in g.tabs);lastTab[grp]=tab=t;picked=null;
  for(const g of GROUPS)for(const k in g.tabs)$(pid(k)).hidden=k!==t;
  document.querySelector('.qty').hidden=t!=='shop';
  closePop();if(!S.opts.open){S.opts.open=true;applyOpts()}
  ui();
  const b=[...$('tabs').children].find(x=>x.dataset.t===t);if(b&&b.scrollIntoView)b.scrollIntoView({inline:'nearest',block:'nearest'});
}
$('close').addEventListener('click',()=>panelOpen(false));
/* arrastar o painel para o lado troca de aba; puxar o cabeçalho para baixo fecha */
{
  let a=null;const s=$('shop');
  s.addEventListener('touchstart',e=>{const t=e.touches[0];a=e.touches.length===1&&!e.target.closest('input,textarea,.hold,.scroll')?{x:t.clientX,y:t.clientY,top:!!e.target.closest('.shophead'),t:performance.now()}:null},{passive:true});
  s.addEventListener('touchend',e=>{
    if(!a)return;const t=e.changedTouches[0],dx=t.clientX-a.x,dy=t.clientY-a.y,q=a;a=null;if(performance.now()-q.t>600)return;
    if(q.top&&dy>40&&Math.abs(dx)<40&&narrow()){panelOpen(false);return}
    if(q.top||Math.abs(dx)<70||Math.abs(dy)>40)return;
    const k=Object.keys(GROUPS[grp].tabs),n=k[k.indexOf(tab)+(dx<0?1:-1)];if(n)setTab(n);
  },{passive:true});
}
/* enquanto o dedo está no botão o painel não se redesenha, senão o toque se perde */
let pressing=false;
$('shop').addEventListener('pointerdown',()=>pressing=true,true);
for(const k of['pointerup','pointercancel','blur'])addEventListener(k,()=>pressing=false,true);
function panels(){
  drawTabs();if(S.opts.open&&DRAW[tab])DRAW[tab]();
  topUi();
}
/* o que já foi aberto ou comprado deixa de piscar como novidade */
function seen(id){if(!S.seen.includes(id))S.seen.push(id)}
function popDock(i){const b=$('dock').children[i];if(!b||calm)return;b.classList.remove('salto');void b.offsetWidth;b.classList.add('salto')}

/* ---------- linha padrão: ícone, texto curto e botão ----------
   Tocar no ícone ou no texto abre os detalhes; o que está aberto continua aberto quando o painel se redesenha. */
const openRow=new Set();
function row3(o){
  const r=el('div','r3'),info=el('button','ri'),pic=el('span','ric'),tx=el('span','rtx'),n=el('b',null,o.name),d=el('small',null,o.txt||'');
  info.type='button';r.style.setProperty('--rc',o.c||'var(--accent-tech)');
  if(o.art)pic.append(o.art);else pic.innerHTML=ico(o.ico);
  if(o.tag){const t=el('i','tag',o.tag);n.append(' ',t)}
  tx.append(n,d);info.append(pic,tx);r.append(info);
  let b=null;
  if(o.btn!==undefined){
    b=o.hold?holdBtn('rb',o.btn,o.fn):el('button','rb',o.btn,o.fn);b.type='button';b.disabled=!!o.off;
    if(o.sub)b.append(el('small',null,o.sub));
    r.append(b);
    if(o.k!==undefined&&o.k<1){const f=el('i','falta');f.style.width=Math.max(0,Math.min(1,o.k))*100+'%';r.append(f)}
  }else r.classList.add('solo');
  if(o.state)r.classList.add(o.state);if(o.novo)r.classList.add('new');if(o.cls)r.classList.add(...o.cls.split(' '));
  const more=el('div','rm');more.append(...[].concat(o.more||[]).filter(Boolean).map(x=>typeof x==='string'?el('p',null,x):x));r.append(more);
  const id=o.id||o.name,on=v=>{r.classList.toggle('aberta',v);info.setAttribute('aria-expanded',String(v))};on(openRow.has(id));
  info.addEventListener('click',()=>{const v=!openRow.has(id);v?openRow.add(id):openRow.delete(id);on(v);if(o.seen)seen(o.seen)});
  return Object.assign(r,{info,name:n,desc:d,b,more});
}
/* ---------- barra de cima e janelinhas ---------- */
/* blocos por minuto, medidos nos últimos 20 s */
let rateLog=[];
function perMinute(){
  const now=performance.now(),n=S.st.blocks;if(rateLog.length&&n<rateLog[0][1])rateLog=[];
  if(!rateLog.length||now-rateLog[rateLog.length-1][0]>900)rateLog.push([now,n]);
  while(rateLog.length>2&&now-rateLog[0][0]>20e3)rateLog.shift();
  const[t,a]=rateLog[0];return now-t<1500?0:(n-a)/(now-t)*60e3;
}
const dustHour=()=>perMinute()*60*Math.min(1,rare())*DUST_CHANCE*dustDrop()*dustMul();
let liveTab='ev',shownPo=null;
function topUi(){
  const inc=S.arrived||F?0:income();perMinute();
  set($('money'),fmt(S.money));set($('rate'),inc?`+${fmt(inc)}/s`:'');set($('po'),fmt(S.po+1e-6));set($('gem'),fmt(S.x.gem));
  if(shownPo!==null&&S.po>shownPo+.5&&!calm){$('cPo').classList.remove('salto');void $('cPo').offsetWidth;$('cPo').classList.add('salto')}shownPo=S.po;
  set($('dpsb').children[1],hits()||S.crew.length?`${fmt(dpsParts().total)}/s`:`${fmt(pDmg())} por golpe`);$('dpsb').classList.toggle('warn',saturated());$('dpsb').title='Seu dano e a coleta';
  const e=S.ev,q=calendar(NOW(),0).on,n=groupBadge(GROUPS[5]);liveTab=q?'cal':'ev';$('live').classList.toggle('on',!!e||!!q);
  set($('live').children[1],q?`${q.name} ${span2(q.left)}`:e?`${EVENTS[e.type].name} ${clock(e.left)}`:clock(Math.max(0,S.evWait)));set($('live').children[2],n?String(n):'');$('live').title=q||e?'Evento acontecendo agora':'Próximo evento';
  if($('pop').hidden)return;drawPop();
}
$('live').addEventListener('click',()=>setTab(liveTab));
$('dpsb').addEventListener('click',()=>pop('dps'));
$('unzen').addEventListener('click',()=>zen(false));
let popKind='';
const popRow=(out,a,b,cls)=>out.push(el('span',cls,a),el('b',cls,b));
const popList=(out,h,list)=>{out.push(el('h2',null,h));for(const t of list)out.push(el('p',null,t))};
const POPS={
  minerio(out){
    out.push(el('h2',null,'Minério'));popRow(out,'Você tem','$ '+fmt(S.money));popRow(out,'Renda da mina',`$ ${fmt(S.arrived?0:income())}/s`);if(museum())popRow(out,'Renda do museu',`$ ${fmt(museumRate())}/s`);
    popRow(out,'Fora do jogo',`${pct(.25+.1*T('sono'))} por até ${2+T('sono')} h`);
    popList(out,'Como ganhar mais',['Cave mais fundo: cada bloco vale mais que o de cima.','Refinaria e Coletores ficam em Mina, Melhorias.']);return['Ver melhorias','shop']},
  po(out){
    out.push(el('h2',null,'Pó Estelar'));popRow(out,'Você tem',(Math.floor(S.po*10+1e-6)/10).toLocaleString('pt-BR'));popRow(out,'Produção estimada',`${fmt1(dustHour())} por hora`);popRow(out,'Ganho até hoje',fmt(S.x.poT));
    popList(out,'De onde vem',['Blocos raros e geodos','Desmontar equipamentos e encantos','Expedições, eventos e chefes com nota A ou S']);
    popList(out,'Para que serve',['Aprimorar de +1 a +15','Trocar atributos e subir raridade','Fabricar poções']);return['Abrir a Forja','hero']},
  gema(out){
    out.push(el('h2',null,'Gemas'));popRow(out,'Você tem',fmt(S.x.gem));const w=week();popRow(out,'Meta da semana',w.got?'Recebida':`${w.n} de ${WEEK_GOAL}`);
    popList(out,'De onde vêm',[`Missões do dia: ${MIS_GEM} em cada uma`,`Meta da semana: ${WEEK_GEM}`,`Conquistas: ${ACH_GEM} ou mais`,`Titã do fim de semana: ${TITAN_GEM}`,'Nota S em um duelo: 1']);return['Abrir a Loja','tem']},
  dps(out){
    const d=dpsParts(),pm=perMinute();out.push(el('h2',null,'Seu dano'));
    d.me.forEach(([n,v],i)=>{if(!i)popRow(out,n,fmt(v));else if(Math.abs(v-1)>1e-9)popRow(out,n,times(v))});
    popRow(out,d.auto?'Seu dano por segundo':'Seu dano por clique',fmt(d.mine),'sum');
    if(d.crew.length){out.push(el('h2',null,'Equipe'));d.crew.forEach(([n,v])=>popRow(out,n,fmt(v)));if(d.auto)popRow(out,'Total por segundo',fmt(d.total),'sum')}
    out.push(el('h2',null,'Coleta'));popRow(out,'Blocos quebrados',`${fmt(pm)}/min`);popRow(out,'A equipe recolhe',`${fmt(collect())}/min`);popRow(out,'No chão agora',`${Math.floor(S.x.pile.n)} de ${PILE_MAX}`);
    const p=el('p',null,saturated()?'O chão está cheio: metade do valor novo se perde. Suba Coletores ou toque no monte.':pm>collect()?'Você quebra mais do que a equipe recolhe. Suba Coletores.':'A coleta dá conta. O próximo ganho vem do dano.');out.push(p);return['Ver melhorias','shop']}};
function pop(k){if(popKind===k&&!$('pop').hidden){closePop();return}popKind=k;$('pop').hidden=false;$('pop').scrollTop=0;$('dpsb').setAttribute('aria-expanded',String(k==='dps'));drawPop()}
function closePop(){$('pop').hidden=true;popKind='';$('dpsb').setAttribute('aria-expanded','false')}
function drawPop(){
  const out=[],go=POPS[popKind](out),b=$('pop').lastElementChild;
  /* os botões continuam os mesmos entre atualizações para o toque não se perder */
  let two=b&&b.className==='two'&&b.dataset.k===popKind?b:null;
  if(!two){two=el('div','two');two.dataset.k=popKind;const k=go[1];two.append(btn('big',go[0],()=>{closePop();setTab(k)}),btn('big off','Fechar',closePop))}
  $('pop').replaceChildren(...out,two);
}
function zen(on){closePop();$('game').classList.toggle('zen',on);$('unzen').hidden=!on;if(on)$('unzen').focus()}
const muteIcon=()=>{};

/* ---------- melhorias ---------- */
/* o que a compra muda: compara antes e depois */
function preview(u,n){
  const l=S.lv[u.id],a=dpsParts().total,m=pLoot()*(1+.25*S.lv.refino),h=hunter('me');
  S.lv[u.id]=l+n;const b=dpsParts().total,m2=pLoot()*(1+.25*S.lv.refino),h2=hunter('me');S.lv[u.id]=l;
  const up=(x,y)=>{const v=(y/x-1)*100;return v>=1000?`${fmt(y/x)}x`:`+${v>=100?fmt(v):fmt1(v)}%`};
  if(u.id==='caca')return up(h,h2)+' em chefes';if(u.id==='coleta')return`+${fmt(20*n)} blocos/min`;
  if(b>a*1.0001)return up(a,b)+' dano';if(m2>m*1.0001)return up(m,m2)+' minério';
  return{sorte:`+${fmt1(.5*n)}% de raros`,treino:`+${25*n}% da equipe`,dinamite:`+${n}% de explosão`,alquimia:`+${3*n} s nas poções`,critico:`+${n}% de crítico`,motor:`+${fmt1(.2*n)} golpe/s`}[u.id]||'';
}
/* linhas fixas: mudam de texto sem serem recriadas */
btns=UPS.map(u=>{
  const r=row3({id:'up:'+u.id,name:u.name,ico:UPICO[u.id],btn:'',seen:'up:'+u.id,more:[' ']});
  const f=el('i','falta'),price=el('span'),n=el('small');r.append(f);r.b.replaceChildren(price,n);
  /* Shift compra 10 e Ctrl compra o máximo, sem trocar o seletor */
  r.b.addEventListener('click',e=>{if(buy(u,e.ctrlKey||e.metaKey?'max':e.shiftKey?10:qty)){sfx('buy');seen('up:'+u.id);ui();save()}});
  return{u,r,b:r.b,price,n,bar:f};
});
let toolRowEl=null,toolSig='';
/* a próxima ferramenta fica no alto: é o maior salto */
function toolCard(){
  const n=TOOLS[S.tool+1],here=n&&S.planet>=(n.planet||0),cost=here?price(n):0,can=here&&S.money>=cost;
  const sig=[S.tool,here,can,cost,tier()].join();
  if(sig!==toolSig||!toolRowEl){
    toolSig=sig;const c=SKINCOL[tier()];
    const next=row3({id:'tool',cls:'hot',name:n?n.name:SKINS[S.tool][tier()],tag:n?'Próxima':'Final',ico:'picareta',c,txt:n?n.info:'Você já tem a melhor ferramenta',btn:!n?'Completa':here?'$ '+fmt(cost):world(n.planet).name,off:!can,state:!n?'max':can?'can':here?'poor':'lock',k:here&&n?S.money/cost:undefined,
      fn:()=>{if(evolve()){sfx('win');toast('Ferramenta nova: '+tool().name,3000)}},more:[`Em uso: ${SKINS[S.tool][tier()]}. ${tool().info}.`,here||!n?'':`Fica à venda quando você chegar ${em(world(n.planet).name)}.`]});
    if(toolRowEl)toolRowEl.replaceWith(next);else $('list').prepend(next);toolRowEl=next;
  }
  const f=toolRowEl.querySelector('.falta');if(f&&here)f.style.width=Math.min(100,S.money/cost*100)+'%';
}
function shopUi(){
  if(!S.opts.open||tab!=='shop')return;
  if(!pressing)toolCard();
  for(const x of btns){
    const r=x.r,off=S.tool<x.u.tool;r.hidden=off;if(off)continue;
    const l=S.lv[x.u.id],q=quote(x.u,qty),max=!q.n,can=!max&&q.cost<=S.money;
    set(r.desc,max?`No máximo • Nv. ${l}`:`${preview(x.u,q.n)} • Nv. ${l}`);
    const left=10-l%10;set(r.more.firstChild,x.u.desc(l)+'.'+(x.u.id==='forca'?q.n>=left?' Esta compra passa pela próxima dobra.':` Faltam ${left} ${left===1?'nível':'níveis'} para dobrar.`:''));
    set(x.price,max?'MÁX':`$ ${fmt(q.cost)}`);set(x.n,!max&&q.n>1?`+${q.n} níveis`:'');
    x.bar.style.width=max||can?'0':Math.min(100,S.money/q.cost*100)+'%';
    r.classList.toggle('can',can);r.classList.toggle('poor',!can&&!max);r.classList.toggle('max',max);r.classList.toggle('new',!l&&!S.seen.includes('up:'+x.u.id));x.b.setAttribute('aria-disabled',String(!can));
  }
}
$('list').append(...btns.map(x=>x.r),el('p','note','Toque no nome de qualquer item para ver os detalhes. No computador, Shift compra 10 e Ctrl compra o máximo.'));

/* ---------- segurar para confirmar ---------- */
function hold(b,fn){
  b.classList.add('hold');const f=document.createElement('i');b.append(f);let t=0;
  const stop=()=>{clearTimeout(t);t=0;b.classList.remove('arm')};
  const go=()=>{if(t||b.disabled)return;b.classList.add('arm');t=setTimeout(()=>{stop();fn()},800)};
  b.addEventListener('pointerdown',e=>{if(e.button)return;go()});
  for(const k of['pointerup','pointerleave','pointercancel','blur'])b.addEventListener(k,()=>{if(t&&k==='pointerup')toast('Segure o botão até encher',1500);stop()});
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  b.addEventListener('keyup',stop);b.addEventListener('contextmenu',e=>e.preventDefault());
  return b;
}
function holdBtn(cls,text,fn){const b=el('button',cls,text);b.type='button';b.title='Segure para confirmar';return hold(b,()=>{fn();ui();save()})}

/* ---------- janela ---------- */
let onClose=null;
function modal(name,...nodes){
  const h=el('h2',null,name);h.id='mtitle';$('mcard').replaceChildren(h,...nodes);$('modal').hidden=false;
  const b=$('mcard').querySelector('button');if(b)b.focus({preventScroll:true});
}
function closeModal(){$('modal').hidden=true;$('mcard').replaceChildren();const f=onClose;onClose=null;if(f)f();ui()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!G){if(!$('modal').hidden&&!$('mcard').dataset.lock)closeModal();else if(!$('unzen').hidden)zen(false);else if(!$('pop').hidden)closePop()}});
const btn=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
function awayCard(){
  const a=away0;away0=null;const g=el('div','stats');g.style.textAlign='left';
  const row=(x,y)=>g.append(el('span','note',x),el('b',null,y));
  row('Tempo fora',mmss(a.gone));if(a.gone>a.secs+1)row('Tempo que conta',mmss(a.secs));
  row('Renda da mina','$ '+fmt(a.rate)+'/s');row('Rende fora do jogo',pct(a.k));row('Você ganhou','$ '+fmt(a.gain));
  modal('A mina continuou',g,btn('big','Continuar cavando',closeModal));
}

/* ---------- ajustes ---------- */
const THEMES={orbita:'Órbita',industrial:'Subsolo Industrial',netuno:'Cristal de Netuno',solar:'Núcleo Solar',neon:'Neon Cyber-Mina',zen:'Minimalista Zen',alinhamento:'Alinhamento Orbital'};
const themes=()=>Object.keys(THEMES).filter(k=>k!=='alinhamento'||S.x&&S.x.align);
function applyOpts(){
  const o=S.opts,r=document.documentElement,g=$('game').classList;
  if(!themes().includes(o.theme))o.theme='orbita';
  r.dataset.theme=o.theme;r.dataset.dens=o.dens;r.style.setProperty('--op',o.op);r.style.setProperty('--fs',o.fs);
  g.toggle('fechado',!o.open);g.toggle('lado',o.side==='esq');redraw();
}
const LOOK=['theme','dens','op','fs','part','shake','nums','side','not','sym','tim'];
const LOOK_TAG='VISUAL1:';
const packLook=()=>LOOK_TAG+btoa(JSON.stringify(Object.fromEntries(LOOK.map(k=>[k,S.opts[k]]))));
/* só aceita valores que o jogo conhece */
function readLook(v){
  try{
    if(!v.startsWith(LOOK_TAG))return false;
    const d=JSON.parse(atob(v.slice(LOOK_TAG.length))),n=(k,a,b)=>{if(typeof d[k]==='number'&&d[k]>=a&&d[k]<=b)S.opts[k]=d[k]};
    if(themes().includes(d.theme))S.opts.theme=d.theme;if(['compacta','padrao','ampla'].includes(d.dens))S.opts.dens=d.dens;
    if(['dir','esq'].includes(d.side))S.opts.side=d.side;if(NOTS[d.not])S.opts.not=d.not;if(TIMBRES[d.tim])S.opts.tim=d.tim;
    n('op',.4,1);n('fs',.9,1.2);n('part',0,1);for(const k of['shake','nums','sym'])if(typeof d[k]==='boolean')S.opts[k]=d[k];
    return true;
  }catch(e){return false}
}
const choices=(obj,now,fn,cls='three')=>{const d=el('div',cls);for(const k in obj){const b=el('button','pickm',obj[k],()=>{fn(k);applyOpts()});b.setAttribute('aria-pressed',String(now===k));d.append(b)}return d};
const toggle=(name,txt,on,fn)=>{const b=el('button','sw',null,fn);b.setAttribute('role','switch');b.setAttribute('aria-checked',String(!!on));b.append(el('b',null,name),el('small',null,txt),el('i'));return b};
/* o controle fica na tela enquanto você arrasta: muda sem redesenhar o painel */
function slider(name,obj,key,min,max,then){
  const l=el('label','slide',name),v=el('span','note',Math.round(obj[key]*100)+'%'),i=document.createElement('input');
  Object.assign(i,{type:'range',min:min*100,max:max*100,step:5,value:obj[key]*100});
  i.addEventListener('input',()=>{obj[key]=i.value/100;v.textContent=i.value+'%';if(then)then()});i.addEventListener('change',()=>save());
  l.append(v,i);return l;
}
const card=(name,...n)=>{const c=el('div','evc');c.append(el('h2',null,name),...n);return c};
function drawConfig(){
  const o=S.opts;
  panel('cfg',[!!install,S.x.falas,S.mute,S.amb,S.fx,LOOK.filter(k=>!['op','fs','part'].includes(k)).map(k=>o[k]),o.fps30,o.report,themes().length],()=>{
    const live=()=>{const r=document.documentElement.style;r.setProperty('--op',o.op);r.setProperty('--fs',o.fs)};
    const code=document.createElement('textarea');code.setAttribute('aria-label','Código do visual');code.placeholder='Cole aqui um código de visual';
    return[
      card('Modo Zen',el('p','note','Esconde todos os botões e deixa só a mina na tela.'),btn('big off','Entrar no modo Zen',()=>zen(true)),
        ...(install?[btn('big','Instalar como aplicativo',()=>{install.prompt();install=null;delete sigs.cfg})]:[]),el('p','note','Para jogar sem internet: no celular, abra o menu do navegador e escolha Adicionar à tela inicial.')),
      card('Tema',choices(Object.fromEntries(themes().map(k=>[k,THEMES[k]])),o.theme,k=>o.theme=k,'two')),
      card('Painel',el('b',null,'Espaçamento'),choices({compacta:'Compacto',padrao:'Padrão',ampla:'Amplo'},o.dens,k=>o.dens=k),
        el('b',null,'Lado do painel, no computador'),choices({esq:'Esquerda',dir:'Direita'},o.side,k=>o.side=k,'two'),
        slider('Opacidade dos painéis',o,'op',.4,1,live),slider('Tamanho da letra',o,'fs',.9,1.2,live)),
      card('Números',choices(Object.fromEntries(Object.keys(NOTS).map(k=>[k,NOTS[k]])),o.not,k=>o.not=k),
        toggle('Símbolos de raridade','Uma forma para cada raridade, além da cor: '+SYM.join(' '),o.sym,()=>{o.sym=!o.sym;redraw()}),
        toggle('Números flutuantes','Dano e dinheiro que sobem da mina',o.nums,()=>{o.nums=!o.nums})),
      card('Efeitos',slider('Partículas',o,'part',0,1),
        toggle('Tremor da tela','Nos golpes críticos e explosões',o.shake,()=>{o.shake=!o.shake}),
        toggle('Luz e efeitos visuais','Desligue se o jogo ficar lento no aparelho',S.fx,()=>{S.fx=!S.fx}),
        toggle('Economizar bateria','Limita o desenho a 30 quadros por segundo, sem mudar o ritmo do jogo',o.fps30,()=>{o.fps30=!o.fps30}),
        toggle('Conversa da equipe','Os ajudantes falam de vez em quando',S.x.falas,()=>{S.x.falas=!S.x.falas}),
        toggle('Relatório ao voltar','Mostra o que a mina rendeu enquanto você esteve fora',o.report,()=>{o.report=!o.report})),
      card('Som',toggle('Sons do jogo','Liga ou desliga tudo',!S.mute,()=>{S.mute=!S.mute;ambient();if(!S.mute)sfx('buy')}),
        toggle('Som ambiente','Vento na superfície e zumbido perto do núcleo',S.amb,()=>{S.amb=!S.amb;ambient()}),
        el('b',null,'Timbre'),choices(Object.fromEntries(Object.keys(TIMBRES).map(k=>[k,TIMBRES[k].name])),o.tim,k=>{o.tim=k;setTimeout(()=>sfx('chest'),50)},'two'),
        slider('Golpes',o.vol,'imp',0,1),slider('Botões',o.vol,'ui',0,1),slider('Eventos e prêmios',o.vol,'ev',0,1),slider('Ambiente',o.vol,'amb',0,1,ambient)),
      card('Compartilhar o visual',el('p','note','Um código curto só com tema, painel e efeitos. Não mexe no progresso.'),code,(()=>{const d=el('div','two');d.append(
        btn('big','Copiar visual',()=>copyText(code,packLook(),'Código do visual copiado')),
        btn('big off','Usar código',()=>{const ok=readLook(code.value.trim());applyOpts();ui();save();toast(ok?'Visual aplicado':'Isso não é um código de visual')}));return d})())];
  });
}
function copyText(box,text,done){
  box.value=text;box.select();const ok=()=>toast(done,4000),no=()=>toast('Selecione e copie o código da caixa',4000);
  try{navigator.clipboard.writeText(text).then(ok,no)}catch(e){no()}
}
function drawSave(){
  panel('sav',[!!backup(),copies.map(c=>[c.t,ago(c.t)])],()=>{
    const ta=document.createElement('textarea'),two=el('div','two'),two2=el('div','two');ta.id='savecode';ta.setAttribute('aria-label','Código ou link do save');ta.placeholder='Cole aqui o link ou o código';
    two.append(btn('big',site()?'Copiar link':'Copiar código',()=>copyText(ta,saveLink(),site()?'Link copiado. Abra no outro aparelho':'Código copiado. Cole no jogo do outro aparelho')),btn('big off','Salvar arquivo',saveFile));
    two2.append(btn('big','Carregar',()=>offerSave(ta.value)),btn('big off','Abrir arquivo',openFile));
    const out=[card('Levar meu save',el('p','note',site()?'O link abre o jogo já com o seu progresso. No jogo instalado, cole o link na caixa abaixo.':'Copie o código e cole no jogo do outro aparelho.'),two),
      card('Trazer um save',ta,two2)];
    if(copies.length){
      const c=card('Cópias automáticas',el('p','note','O jogo guarda sozinho até três momentos. Segure um deles para voltar. Também dá para desfazer.'));
      copies.forEach(x=>{let d;try{d=JSON.parse(x.s)}catch(e){return}
        c.append(holdBtn('it',`${ago(x.t)}: ${world(d.planet,d.gal,d.via||0).name}, $ ${fmt(d.money)}`,()=>{keepPrevious();swapSave(d)}))});
      out.push(c);
    }
    if(backup())out.push(card('Desfazer',el('p','note','Volta ao jogo que estava aqui antes de carregar um código, voltar a uma cópia ou apagar o progresso.'),btn('big','Voltar ao jogo anterior',()=>{const d=backup();try{localStorage.removeItem(KEY+'-antes')}catch(e){}if(d)swapSave(d)})));
    out.push(card('Recomeçar',el('p','note','Apaga tudo e começa um jogo novo. Dá para desfazer.'),holdBtn('big danger','Segure para apagar o progresso',wipeAll)));
    return out;
  });
}
/* ---------- link, arquivo e confirmação do save ---------- */
const site=()=>/^https?:$/.test(location.protocol);
const saveLink=()=>(site()?location.origin+location.pathname+'#save=':'')+packSave();
function saveFile(){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([packSave()],{type:'text/plain'}));a.download='mina-sem-fundo-save.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function openFile(){
  const i=document.createElement('input');i.type='file';i.addEventListener('change',async()=>{const f=i.files[0];if(!f)return;if(f.size>1e6){toast('Esse arquivo não é um save do jogo',4000);return}offerSave(await f.text())});i.click();
}
/* mostra o que tem no save antes de trocar; o jogo atual fica guardado */
function offerSave(text){
  const d=readSave(text);if(typeof d==='string'){toast(d,4000);return false}
  const g=el('div','stats'),row=(x,y)=>g.append(el('span','note',x),el('b',null,y));g.style.textAlign='left';
  row('Planeta',world(d.planet,d.gal||0,d.via||0).name);row('Dinheiro','$ '+fmt(d.money));row('Gemas',fmt(d.x&&d.x.gem||0));row('Salvo',ago(d.t));
  const two=el('div','two');two.append(btn('big','Abrir este save',()=>{keepPrevious();closeModal();swapSave(d)}),btn('big off','Agora não',closeModal));
  modal('Abrir este save?',g,el('p','note','O jogo atual fica guardado. Para voltar, use Voltar ao jogo anterior, na aba Save.'),two);return true;
}
function fromLink(){
  if(!location.hash.startsWith('#save='))return;
  const c=decodeURIComponent(location.hash.slice(6));history.replaceState(null,'',location.pathname+location.search);offerSave(c);
}
addEventListener('hashchange',fromLink);addEventListener('load',fromLink);
/* o navegador avisa quando dá para instalar */
let install=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
function wipeAll(){
  keepPrevious();const opts=S.opts;S=fresh();S.opts=opts;gold=null;reset();cam=0;F=null;$('fim').hidden=true;lastTier=null;redraw();save();setTab('shop');
  toast('Progresso apagado. Dá para desfazer em Ajustes, aba Save',5000);
}
buildMenu();
/* instalar no celular e abrir sem internet: só no site, nunca no arquivo aberto direto */
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
