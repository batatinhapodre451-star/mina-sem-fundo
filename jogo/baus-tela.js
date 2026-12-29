/* ---------- baús da loja: a aba, o desenho e a abertura ---------- */
/* baú desenhado por código. A tampa (.tampa) e a luz (.luz) são animadas no estilo */
const BAUART={
  ferro:['#8ea3bd','#5d6f88','#3b485b','#d5e0ee'],ouro:['#f3bd3c','#b87a17','#6e430c','#fff0b4'],
  estelar:['#4a8fe0','#2a5aa8','#173463','#bfe6ff'],cosmico:['#9a5ae6','#5d2fa6','#2e1560','#f1d4ff']};
const EMBLEMA={
  ferro:'<circle cx="60" cy="58" r="4" fill="#1c2430"/><path d="M58.4 58h3.2l1 10h-5.2z" fill="#1c2430"/>',
  ouro:'<path d="m60 50 9 9-9 11-9-11z" fill="#ff5f7a" stroke="#ffd0d8" stroke-width="1.5"/>',
  estelar:'<path d="m60 48 3.2 8 8 3.2-8 3.2-3.2 8-3.2-8-8-3.2 8-3.2z" fill="#fff"/>',
  cosmico:'<circle cx="60" cy="59" r="7" fill="#ffcf4a"/><ellipse cx="60" cy="59" rx="13" ry="4" fill="none" stroke="#fff" stroke-width="2" transform="rotate(-18 60 59)"/>'};
function bauSvg(k){
  const[a,b,d,l]=BAUART[k],rich=k!=='ferro',stars=k==='cosmico'||k==='estelar'?'<g fill="#fff" opacity=".8"><circle cx="30" cy="68" r="1.3"/><circle cx="91" cy="76" r="1.5"/><circle cx="38" cy="80" r="1"/><circle cx="84" cy="62" r="1"/></g>':'';
  return`<svg viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="60" cy="93" rx="46" ry="5" fill="#0006"/>
<path d="M18 50h84v8H18z" fill="${d}"/><g class="luz"><path d="M20 50h80L118 0H2z" fill="${l}" opacity=".55"/><path d="M32 50h56L98 4H22z" fill="#fff" opacity=".5"/></g>
<path d="M16 50h88v36a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5z" fill="${b}"/><path d="M16 50h88v8H16z" fill="${a}"/><path d="M16 82h88v4a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5z" fill="${d}"/>
<path d="M26 50h9v41h-9zM85 50h9v41h-9z" fill="${rich?l:a}" opacity="${rich?.75:.8}"/>${stars}
<g class="tampa"><path d="M14 50V38c0-15 12-24 27-24h38c15 0 27 9 27 24v12z" fill="${b}"/><path d="M14 40c0-17 12-26 27-26h38c15 0 27 9 27 26-4-10-14-16-27-16H41c-13 0-23 6-27 16z" fill="${a}"/><path d="M14 44h92v6H14z" fill="${d}"/><path d="M26 18q4-3 9-4v36h-9zM85 14q5 1 9 4v32h-9z" fill="${rich?l:a}" opacity="${rich?.75:.8}"/></g>
<g class="fecho"><rect x="46" y="44" width="28" height="30" rx="6" fill="${d}" stroke="${l}" stroke-width="2"/>${EMBLEMA[k]}</g></svg>`;
}
const bauPic=(k,cls='')=>{const d=el('div','baupic '+cls);d.innerHTML=bauSvg(k);return d};

/* o que cada prêmio mostra na tela */
const PZ={
  po:v=>['po','#c48cff',`${fmt(v)} de pó`,'Forja e alquimia'],ess:v=>['pata','#7fd8ff',`${v} de essência`,'Sobe o nível dos pets'],bar:v=>['barra','#ffa53d',plural(v,'barra','barras'),'Ligas da Refinaria'],
  geo:v=>['geodo','#c084fc',plural(v,'geodo','geodos'),'Abra na Bolsa'],frag:v=>['nucleo','#38bdf8',plural(v,'fragmento','fragmentos'),'Prestígio e do +11 em diante'],pedra:v=>['escudo','#a5b4fc',plural(v,'Pedra de Proteção','Pedras de Proteção'),'Do +11 ao +15']};
function prizeTile(p){
  const d=el('div','pz'+(p.exc?' exc':'')),put=(ic,c,name,sub,tag)=>{d.style.setProperty('--rc',c);const i=el('div','ric');if(typeof ic==='string')i.innerHTML=ico(ic);else i.append(ic);const t=el('div');if(tag)t.append(el('span','tag',tag));t.append(el('b',null,name),el('small',null,sub));d.append(i,t)};
  if(p.t==='uni'){const u=UNI[p.u];put(GEARICO[u.k],u.c,u.name,p.up?`Repetida: a sua subiu para ${RAR[p.it.r].name.toLowerCase()}`:u.txt,'Exclusivo');if(!p.up)d.lastChild.append(el('small','fala',u.lore))}
  else if(p.t==='skin'){const s=SKIN[p.id];put(skinCanvas(p.id),'#ffcf4a',s.name,s.txt,'Traje exclusivo')}
  else if(p.t==='gear')put(GEARICO[p.it.k],RAR[p.it.r].c,GEAR[p.it.k].name,`+${pct(GEAR[p.it.k].v[p.it.r])} ${SHORT[GEAR[p.it.k].type]}`,tagR(p.it.r));
  else if(p.t==='item')put(ENCHICO[p.it.type],RAR[p.it.r].c,ENCH[p.it.type].name,`+${pct(ENCH[p.it.type].v[p.it.r])} ${SHORT[p.it.type]}`,tagR(p.it.r));
  else if(p.t==='pot')put(p.id==='bomba'?'bomba':'pocao',POTS[p.id].c,`${p.v}x ${POTS[p.id].name}`,POTS[p.id].txt);
  else put(...PZ[p.t](p.v),p.exc?'Todas as exclusivas no máximo':'');
  return d;
}
/* o prêmio já é seu antes da animação: fechar no meio não perde nada */
let bauT=[];
function openBauUi(k){
  const got=openBau(k);if(!got)return;save();bauT.forEach(clearTimeout);bauT=[];
  const exc=got.some(p=>p.exc),best=got.reduce((m,p)=>p.it?Math.max(m,p.it.r):m,0),pic=bauPic(k,'grande'),list=el('div','pzs'),foot=el('div','two');let shown=false;
  pic.style.setProperty('--rc',exc?'#ffcf4a':best>1?RAR[best].c:BAUS[k].c);pic.classList.add('treme');if(exc)pic.classList.add('raro');
  const again=()=>{const how=canBau(k),b=btn('big',how==='chave'?`Abrir outro com chave (${bauKeys(k)})`:`Abrir outro: ${BAUS[k].cost} gemas`,()=>openBauUi(k));b.disabled=!how;return b};
  const reveal=()=>{
    if(shown)return;shown=true;bauT.forEach(clearTimeout);bauT=[];pic.classList.remove('treme');pic.classList.add('aberto');sfx(exc?'win':'chest');
    got.forEach((p,i)=>{const t=prizeTile(p);t.style.animationDelay=calm?'0s':i*.13+'s';list.append(t);if(p.exc&&!calm)bauT.push(setTimeout(()=>sfx('fever'),i*130+80))});
    foot.replaceChildren(btn('big','Pegar tudo',closeModal),again());foot.firstChild.focus({preventScroll:true});
  };
  modal(BAUS[k].name,pic,list,foot);$('mcard').classList.add('abre');foot.append(btn('big off','Pular',reveal));foot.classList.add('um');pic.addEventListener('click',reveal);
  onClose=()=>{bauT.forEach(clearTimeout);bauT=[];$('mcard').classList.remove('abre')};
  if(calm)reveal();else{sfx('metal');bauT.push(setTimeout(()=>sfx('rock'),380),setTimeout(()=>sfx('rock'),720),setTimeout(reveal,exc?1500:950))}
}

/* todas as chances, à vista */
function oddsCard(){
  const t=el('table','chances'),row=(a,f,c)=>{const r=el('tr');r.append(el('th',null,a));if(c)r.firstChild.style.color=c;for(const k in BAUS)r.append(el('td',null,f(k)));t.append(r)},p1=v=>v?(v<.0005?'<0,1%':pct(+v.toFixed(3))):'0';
  const h=el('tr');h.append(el('th'));for(const k in BAUS){const x=el('th',null,BAUS[k].name.split(' ').pop());x.style.color=BAUS[k].c;h.append(x)}t.append(h);
  row('Itens',k=>BAUS[k].n);row('Exclusivo',k=>pct(BAUS[k].exc),'#ffcf4a');row('Sendo traje',k=>pct(BAUS[k].skin));
  RAR.forEach((r,i)=>row(r.name,k=>{const w=rollW(k);return p1(w[i]/w.reduce((a,b)=>a+b,0))},r.c));
  const box=el('div','chbox');box.append(t);
  modal('Chances dos baús',box,el('p','note','As linhas de raridade valem para cada encantamento ou equipamento do baú, que traz pelo menos um. A sorte que você já tem entra na conta. O resto são poções, pó, essência, barras, geodos e fragmentos.'),btn('big','Fechar',closeModal));
}

function bauCard(k){
  const b=BAUS[k],n=bauKeys(k),how=canBau(k),d=el('div','bau'+(n?' tem':''));d.style.setProperty('--rc',b.c);
  if(n)d.append(el('i','sel',plural(n,'chave','chaves')));
  const go=btn('rb',n?'Usar chave':`${b.cost} gemas`,()=>openBauUi(k));go.disabled=!how;go.setAttribute('aria-label',`Abrir ${b.name}: ${n?'usar chave':b.cost+' gemas'}`);
  const ch=el('p','excl');ch.append(el('b',null,bauFull()?'100%':pct(b.exc)),' de exclusivo');
  d.append(bauPic(k),el('b','nm',b.name),el('small',null,`${b.n} itens`),ch,go);return d;
}
function drawBaus(){
  const own=Object.keys(UNI).filter(uniOwn);
  panel('bau',[S.x.gem,S.x.bk,S.x.bp,S.x.skins.length,S.gear.filter(g=>g.u),keyFirst()],()=>{
    const grid=el('div','baus');for(const k in BAUS)grid.append(bauCard(k));
    const bar=el('div','evc'),h=el('h2',null,'Exclusivo garantido');h.append(el('span',null,bauFull()?'No próximo baú':S.x.bp+'%'));bar.classList.toggle('hot',bauFull());
    bar.append(h,pc(S.x.bp/100,'#ffcf4a'),el('p','note','Baú sem exclusivo enche a barra, e os mais caros enchem mais. Cheia, o próximo traz um com certeza.'));
    const out=[gemHead(),grid,bar,
      row3({id:'bauk',name:'Chaves de baú',tag:keyFirst()?'Hoje tem':'',ico:'chave',c:'#ffe08a',txt:'Caem do Titã, no Arcade',btn:'Ver',fn:()=>setTab('arc'),more:['A primeira vitória do dia contra o Titã sempre dá uma chave. Depois, 3 em cada 10 dão.','Quanto mais titãs você vencer na mesma partida, melhor a chave. Os outros minijogos às vezes dão uma de Ferro.']}),
      btn('big off','Ver todas as chances',oddsCard),h3('Peças exclusivas',`${own.length} de 8`)];
    for(const u in UNI){
      const q=UNI[u],it=S.gear.find(g=>g.u===u),r=row3({id:'un'+u,name:q.name,tag:it?tagR(it.r):GEAR[q.k].name,ico:GEARICO[q.k],c:it?q.c:'var(--text-muted)',txt:q.txt,...(it?{btn:it.on?'Vestida':'Vestir',off:it.on,state:it.on?'max':'can',fn:()=>{wear(it.id);held=null;sfx('buy')}}:{state:'lock'}),more:[q.txt+'.',el('p','fala',q.lore),...(it?[desc(it)+'.']:['Só sai de baú da Loja.'])]});out.push(r);
    }
    out.push(el('p','note',`Conjunto, em dano e minério: 3 peças vestidas dão +10%, 5 dão +25% e as 8 dão +60%. Você veste ${uniN()}. Elas chegam lendárias, sobem com pó na Forja e nunca são fundidas. Os trajes exclusivos também saem dos baús de Ouro para cima.`));
    return out;
  });
}
