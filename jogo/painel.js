/* ---------- menu, abas e painéis ---------- */
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
/* cada grupo do menu abre suas abas; id da aba = id do painel, menos nos três com nome antigo */
const PANEL={shop:'list',ev:'evs'},pid=t=>PANEL[t]||t;
const GROUPS=[
  {name:'Arsenal',icon:'<path d="M4 20 14 10M9 5c5-3 10 0 11 1-1 1-1 6-1 9-2-4-6-8-10-10z"/>',tabs:{shop:'Melhorias',arm:'Armas',hab:'Habilidades',bag:'Encantos',hero:'Equipamentos',tal:'Talentos'}},
  {name:'Equipe',icon:'<path d="M5 13a7 7 0 0 1 14 0M3 13h18M12 6V4M8 13v2a4 4 0 0 0 8 0v-2"/>',tabs:{team:'Ajudantes',pet:'Pets'}},
  {name:'Meta',icon:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 14v4M8 20h8"/>',tabs:{pre:'Prestígio',loj:'Loja',ref:'Refinaria',ach:'Conquistas',col:'Museu'}},
  {name:'Eventos',icon:'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 14l2 2 4-4"/>',tabs:{ev:'Hoje',cal:'Agenda',arc:'Arcade'}},
  {name:'Oficina',icon:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',tabs:{ski:'Trajes',cfg:'Tela e som',sav:'Save'}}];
const DRAW={arm:()=>drawArms(),hab:()=>drawAbils(),pet:()=>drawPets(),pre:()=>drawPrestige(),loj:()=>drawShop(),ref:()=>drawRefinery(),cal:()=>drawCalendar(),arc:()=>drawArcade(),ski:()=>drawSkins(),bag:()=>drawBag(),ev:()=>drawEvents(),hero:()=>drawHero(),tal:()=>drawTalents(),col:()=>drawCollection(),ach:()=>drawAchs(),cfg:()=>drawConfig(),sav:()=>drawSave()};
/* quantas coisas prontas há em cada aba: só salto de verdade, não qualquer compra barata */
const BADGE={
  shop:()=>{const n=TOOLS[S.tool+1];return n&&S.planet>=(n.planet||0)&&S.money>=price(n)?1:0},
  tal:()=>TREE.some((b,bi)=>b.nodes.some((_,i)=>canTalent(bi,i)))?S.pts:0,
  team:()=>{const w=CREW[S.crew.length];return w&&S.tool&&S.planet>=w.planet&&S.money>=price(w)?1:0},
  ach:()=>ACHS.filter((_,i)=>canAch(i)).length+Object.keys(FEATS).filter(canFeat).length,
  hab:()=>S.x.sp,pet:()=>S.x.act.length<Math.min(petSlots(),Object.keys(S.x.pets).length)?1:0,ref:()=>LIGAS.filter((_,i)=>canLiga(i)).length,cal:()=>(canContract()?1:0)+(canTrail()?1:0),
  ev:()=>claimable()};
const badge=t=>BADGE[t]?BADGE[t]():0;
let grp=0;const lastTab=[];
/* cria os painéis que ainda não existem no HTML */
function buildMenu(){
  for(const g of GROUPS)for(const t in g.tabs)if(!$(pid(t))){const d=el('div','list');d.id=pid(t);d.hidden=true;$('shop').append(d)}
  $('dock').replaceChildren(...GROUPS.map((g,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=svg(g.icon)+`<span>${g.name}</span><b></b>`;b.addEventListener('click',()=>openGroup(i));return b}));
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
  GROUPS.forEach((g,i)=>{const b=$('dock').children[i];b.setAttribute('aria-pressed',String(S.opts.open&&i===grp));set(b.lastChild,String(Object.keys(g.tabs).reduce((a,t)=>a+badge(t),0)||''))});
}
function setTab(t){
  grp=GROUPS.findIndex(g=>t in g.tabs);lastTab[grp]=tab=t;picked=null;
  for(const g of GROUPS)for(const k in g.tabs)$(pid(k)).hidden=k!==t;
  document.querySelector('.qty').hidden=t!=='shop';
  bagSig=evSig='';if(!S.opts.open){S.opts.open=true;applyOpts()}
  ui();
  const b=[...$('tabs').children].find(x=>x.dataset.t===t);if(b&&b.scrollIntoView)b.scrollIntoView({inline:'nearest',block:'nearest'});
}
$('close').addEventListener('click',()=>panelOpen(false));
function panels(){
  drawTabs();if(S.opts.open&&DRAW[tab])DRAW[tab]();
  topUi();
}
/* o que já foi aberto ou comprado deixa de piscar como novidade */
function seen(id){if(!S.seen.includes(id))S.seen.push(id)}

/* ---------- barra de cima ---------- */
/* blocos por minuto, medidos nos últimos 20 s */
let rateLog=[];
function perMinute(){
  const now=performance.now(),n=S.st.blocks;if(rateLog.length&&n<rateLog[0][1])rateLog=[];
  if(!rateLog.length||now-rateLog[rateLog.length-1][0]>900)rateLog.push([now,n]);
  while(rateLog.length>2&&now-rateLog[0][0]>20e3)rateLog.shift();
  const[t,a]=rateLog[0];return now-t<1500?0:(n-a)/(now-t)*60e3;
}
function topUi(){
  set($('opm'),`${fmt(perMinute())} blocos/min`);
  const e=S.ev,q=calendar(NOW(),0).on;$('live').classList.toggle('on',!!e||!!q);liveTab=q?'cal':'ev';
  $('coins2').hidden=!S.x.frag&&!S.x.selo;set($('coins2'),`${fmt(S.x.frag)} frag. · ${S.x.selo} ${S.x.selo===1?'selo':'selos'}`);$('opm').classList.toggle('warn',saturated());
  set($('live'),q?`${q.name} · ${span2(q.left)}`:e?`${EVENTS[e.type].name} · ${clock(e.left)}`:`Evento em ${clock(Math.max(0,S.evWait))}`);
}
let liveTab='ev';
$('live').addEventListener('click',()=>setTab(liveTab));
$('mute').addEventListener('click',()=>{S.mute=!S.mute;muteIcon();ambient();if(!S.mute)sfx('buy');save()});
$('zen').addEventListener('click',()=>zen(true));$('unzen').addEventListener('click',()=>zen(false));
$('theme').addEventListener('click',()=>{const k=themes(),i=k.indexOf(S.opts.theme);S.opts.theme=k[(i+1)%k.length];applyOpts();toast('Tema: '+THEMES[S.opts.theme],1500);save()});
function zen(on){$('game').classList.toggle('zen',on);$('unzen').hidden=!on;if(on)$('unzen').focus()}
const muteIcon=()=>{$('mute').innerHTML=svg('<path d="M4 9h4l5-4v14l-5-4H4z"/>'+(S.mute?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M16 9q2 3 0 6m3-9q4 6 0 12"/>'));$('mute').setAttribute('aria-pressed',String(!!S.mute))};

/* ---------- loja ---------- */
/* o que a compra muda: compara antes e depois */
function preview(u,n){
  const l=S.lv[u.id],a=dpsParts().total,m=pLoot()*(1+.25*S.lv.refino),h=hunter('me');
  S.lv[u.id]=l+n;const b=dpsParts().total,m2=pLoot()*(1+.25*S.lv.refino),h2=hunter('me');S.lv[u.id]=l;
  const up=(x,y)=>{const v=(y/x-1)*100;return v>=1000?`${fmt(y/x)}x`:`+${fmt1(v)}%`},o=[];
  if(b>a*1.0001)o.push(up(a,b)+' de dano');if(m2>m*1.0001)o.push(up(m,m2)+' de minério');if(h2>h*1.0001)o.push(up(h,h2)+' em chefes');
  if(u.id==='coleta')o.push(`+${fmt(20*n)} blocos por minuto, antes dos bônus`);
  if(u.id==='forca'){const left=10-l%10;o.push(n>=left?'passa pela dobra':`dobra em ${left} ${left===1?'nível':'níveis'}`)}
  return o.length?'→ '+o.join(', '):'';
}
function shopUi(){
  if(!S.opts.open||tab!=='shop')return;
  for(const x of btns){
    x.b.hidden=S.tool<x.u.tool;if(x.b.hidden)continue;
    const l=S.lv[x.u.id],q=quote(x.u,qty),max=!q.n,can=!max&&q.cost<=S.money;
    set(x.name,`${x.u.name} · nv ${l}`);set(x.desc,x.u.desc(l));
    set(x.price,max?'No máximo':`$ ${fmt(q.cost)}${q.n>1?` (+${q.n})`:''}`);
    set(x.fx,max?'':preview(x.u,q.n));
    x.bar.style.width=max||can?'0':Math.min(100,S.money/q.cost*100)+'%';
    x.b.classList.toggle('can',can);x.b.classList.toggle('max',max);x.b.classList.toggle('new',!l&&!S.seen.includes('up:'+x.u.id));x.b.setAttribute('aria-disabled',String(!can));
  }
}

/* ---------- segurar para confirmar ---------- */
function hold(b,fn){
  b.classList.add('hold');const f=document.createElement('i');b.append(f);let t=0;
  const stop=()=>{clearTimeout(t);t=0;b.classList.remove('arm')};
  const go=()=>{if(t||b.disabled)return;b.classList.add('arm');t=setTimeout(()=>{stop();fn()},800)};
  b.addEventListener('pointerdown',e=>{if(e.button)return;go()});
  for(const k of['pointerup','pointerleave','pointercancel','blur'])b.addEventListener(k,()=>{if(t&&k!=='blur')toast('Segure o botão até encher',1500);stop()});
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  b.addEventListener('keyup',stop);b.addEventListener('contextmenu',e=>e.preventDefault());
  return b;
}
function holdBtn(cls,text,fn){const b=el('button',cls,text);b.type='button';b.title='Segure para confirmar';return hold(b,()=>{fn();bagSig=evSig='';ui();save()})}

/* ---------- janela ---------- */
let onClose=null;
function modal(name,...nodes){
  const h=el('h2',null,name);h.id='mtitle';$('mcard').replaceChildren(h,...nodes);$('modal').hidden=false;
  const b=$('mcard').querySelector('button');if(b)b.focus({preventScroll:true});
}
function closeModal(){$('modal').hidden=true;$('mcard').replaceChildren();const f=onClose;onClose=null;if(f)f();ui()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!G){if(!$('modal').hidden&&!$('mcard').dataset.lock)closeModal();else if(!$('unzen').hidden)zen(false)}});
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
const toggle=(name,txt,on,fn)=>{const b=el('button','node'+(on?' can':''),null,fn);b.setAttribute('aria-pressed',String(on));b.append(el('b',null,name),el('span',null,on?'Ligado':'Desligado'),el('small',null,txt));return b};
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
  panel('cfg',[S.mute,S.amb,S.fx,LOOK.filter(k=>!['op','fs','part'].includes(k)).map(k=>o[k]),o.fps30,o.report,themes().length],()=>{
    const live=()=>{const r=document.documentElement.style;r.setProperty('--op',o.op);r.setProperty('--fs',o.fs)};
    const code=document.createElement('textarea');code.setAttribute('aria-label','Código do visual');code.placeholder='Cole aqui um código de visual';
    return[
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
        toggle('Relatório ao voltar','Mostra o que a mina rendeu enquanto você esteve fora',o.report,()=>{o.report=!o.report})),
      card('Som',toggle('Sons do jogo','Liga ou desliga tudo',!S.mute,()=>{S.mute=!S.mute;muteIcon();ambient()}),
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
    const ta=document.createElement('textarea'),two=el('div','two');ta.id='savecode';ta.setAttribute('aria-label','Código do save');ta.placeholder='Cole aqui um código para carregar';
    two.append(btn('big','Copiar meu save',()=>copyText(ta,packSave(),'Código copiado. Cole no jogo do outro aparelho')),
      holdBtn('big off','Carregar código',()=>{const d=readSave(ta.value.replace(/\s+/g,''));if(typeof d==='string'){toast(d,4000);return}keepPrevious();swapSave(d)}));
    const out=[card('Levar para outro aparelho',el('p','note','Copie o código aqui e cole no outro aparelho. Segure o botão de carregar para confirmar.'),ta,two)];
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
function wipeAll(){
  keepPrevious();const opts=S.opts;S=fresh();S.opts=opts;gold=null;reset();cam=0;F=null;lastTier=null;redraw();save();setTab('shop');
  toast('Progresso apagado. Dá para desfazer na Oficina, aba Save',5000);
}
buildMenu();
