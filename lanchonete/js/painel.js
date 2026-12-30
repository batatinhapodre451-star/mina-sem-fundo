/* Loja, mapa, prêmios e janelas. */
const corpo=$('#corpo'),nav=$('#nav'),jogoEl=$('#jogo');
const ABAS=[['cardapio','Cardápio','<path d="M4 10c0-8 16-8 16 0zM3 14h18M5 18h14"/>'],['equipe','Equipe','<circle cx="9" cy="8" r="3.500"/><path d="M2 20c0-8 14-8 14 0M16 5a3.500 3.500 0 010 6M18.500 14c2.500 1 3.500 3 3.500 6"/>'],['melhorias','Melhorias','<path d="M12 20V5M5 12l7-7 7 7"/>'],['rede','Rede','<path d="M12 21s7-6.500 7-12A7 7 0 005 9c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>'],['premios','Prêmios','<path d="M4 9h16v4H4zM6 13v8h12v-8M12 9v12M12 9C8 9 7 4 9.500 4S12 9 12 9s0-5 2.500-5S16 9 12 9"/>']];
const largo=matchMedia('(min-width:820px)');
let aba='cardapio',qtd=1,ultHtml='',apertado=null;
const img=(id,r)=>`<img src="${icone(id,r)}" alt="">`;
const bt=(a,txt,ok,cl='')=>`<button type="button" class="preco ${cl}" data-a="${a}" ${ok?'':'disabled'}>${txt}</button>`;
const STAR='★';
const nLote=i=>{if(!S.prod[i].l)return 1;const f=proxMarco(S.prod[i].l)-S.prod[i].l;return qtd==='max'?Math.max(1,maxNiv(i)):qtd==='marco'?f:qtd};

const TELA={
  cardapio(){
    const qs=[[1,'×1'],[10,'×10'],['marco','Marco'],['max','Máx']];
    let h=`<div class="topo"><h2>Cardápio</h2><div class="qtd" role="group" aria-label="Quantidade por compra">${qs.map(([q,t])=>`<button type="button" data-a="q:${q}" aria-pressed="${qtd===q}">${t}</button>`).join('')}</div></div>`;
    PROD.forEach((p,i)=>{const l=S.prod[i].l;
      if(!l){if(i&&!S.prod[i-1].l)return;h+=`<div class="it">${img(p.id)}<div><b>${p.nome}</b><small>Lanche novo: ${din(valor(i,1))} cada</small></div>${bt('p:'+i,`${din(p.custo)}<small>Abrir</small>`,S.money>=p.custo)}</div>`;return}
      const n=nLote(i),c=custoNiv(i,n),m=proxMarco(l),a=[...MARCOS].reverse().find(x=>x<=l)||0;
      h+=`<div class="it">${img(p.id)}<div><b>${p.nome}</b><small><span class="nv">Nível ${l}</span> · ${din(valor(i))} cada${cidade().esp===i?' · especial daqui':''}</small><div class="barra" title="Próximo marco"><u style="width:${((l-a)/(m-a)*100).toFixed(0)}%"></u></div><small>Nível ${m}: valor em dobro${[25,75,150,300].includes(m)?' e mais um por vez':''}</small></div>${bt('p:'+i,`${din(c)}<small>+${n} ${n>1?'níveis':'nível'}</small>`,S.money>=c)}</div>`});
    return h;
  },
  equipe(){
    let h='<h2>Equipe</h2><p class="sub">Cada contratado tira um trabalho da sua mão. O dourado e o combo continuam só seus.</p>';
    for(const i of abertos()){const p=PROD[i];h+=`<div class="it">${img(p.id)}<div><b>Cozinheiro de ${p.nome.toLowerCase()}</b><small>Prepara sem parar até encher a estufa</small></div>${S.prod[i].c?'<span class="feito">Na chapa</span>':bt('c:'+i,din(custoCoz(i)),S.money>=custoCoz(i))}</div>`}
    return h+'<h2>Salão</h2>'+lista(FUNC,'func');
  },
  melhorias:()=>'<h2>Melhorias da loja</h2><p class="sub">Valem nesta cidade. Ao abrir franquia, recomeçam.</p>'+lista(MELH,'up'),
  rede(){
    const e=estrelas(),c=cidade(),px=CID[(S.cid+1)%8];
    let h=`<h2>Rede pelo Brasil</h2>${mapa()}<div class="cartao"><h3>${c.nome}</h3><p>${c.regra}.<br>Especial da cidade: ${PROD[c.esp].nome.toLowerCase()} em dobro.</p>${e?`<p>Você bateu a meta! Abrir em ${px.nome} rende <b>${e} estrelas</b> e multiplica o lucro por 1,6. Seguir vendendo aqui aumenta as estrelas aos poucos.</p>${bt('franquia','Abrir franquia em '+px.nome,true,'vm lg')}`:`<p>Venda ${din(meta())} nesta cidade para abrir franquia em ${px.nome}. Você já vendeu ${din(S.cidTot)}.</p><div class="barra"><u style="width:${(S.cidTot/meta()*100).toFixed(1)}%"></u></div>`}</div>`;
    if(S.franq.length){h+='<h2>Suas franquias</h2><p class="sub">Cada uma junta royalties em 8 minutos. Recolha quando encher.</p>';S.franq.forEach((f,j)=>{const ok=f.t>=ROY,cf=custoFranq(f);h+=`<div class="it sem"><div><b>${CID[f.c%8].nome}${f.c>7?' '+(Math.floor(f.c/8)+1):''} <span class="nv">Nível ${f.l}</span></b><div class="barra"><u style="width:${(f.t/ROY*100).toFixed(0)}%"></u></div><small>${f.l<10?`Subir de nível: +10% de lucro geral`:'No nível máximo'}</small></div><div class="dois" style="margin:0">${bt('roy:'+j,ok?`${din(royalty(f))}<small>Recolher</small>`:`${Math.ceil((ROY-f.t)/60)} min`,ok,'vd')}${f.l<10?bt('sf:'+j,`${cf} ${STAR}<small>Subir</small>`,S.est>=cf):''}</div></div>`})}
    return h+`<h2>Escritório</h2><p class="sub">Permanente. Paga com estrelas: você tem ${fmt(S.est)} ${STAR}</p>`+lista(PERK,'perk');
  },
  premios(){
    let h=`<h2>Missões</h2>`;S.mis.forEach((m,j)=>{const k=progMis(m);h+=`<div class="it sem"><div><b>${textoMis(m)}</b><div class="barra"><u style="width:${(k/m.n*100).toFixed(0)}%"></u></div><small>${fmt(k)} de ${m.n}. Vale dinheiro e 1 cupom</small></div>${bt('m:'+j,'Pegar',k>=m.n,'vd')}</div>`});
    h+=`<div class="cartao"><h3>Raspadinha da casa</h3><p>Três cupons valem uma. Você tem ${S.cup}. Cupom só se ganha jogando.</p>${bt('raspa','Raspar',S.cup>=3,'vm lg')}<p style="margin:10px 0 0"><small>Chances: ${PREMIOS.map(p=>`${p.nome.toLowerCase()} ${p.p}%`).join(', ')}.</small></p></div>`;
    h+=`<h2>Fregueses raros</h2><p class="sub">${Object.keys(S.raros).length} de ${RARO.length}. Cada selo dá +5% de lucro: na 1ª, na 5ª e na 15ª visita.</p><div class="grade">${RARO.map(r=>{const n=S.raros[r.id]||0;return`<div class="fig ${n?'':'nao'}" title="${n?r.txt:''}">${img(r.id,1)}${n?r.nome:'???'}<small>${n?'★'.repeat(nivRaro(r.id))+` ${n} ${n>1?'visitas':'visita'}`:'Ainda não veio'}</small></div>`}).join('')}</div>`;
    return h+`<h2>Conquistas</h2><p class="sub">Cada uma dá +3% de lucro.</p><div class="sel">${CONQ.map(c=>`<span class="${S.conq[c.id]?'ok':''}"><b>${c.nome}</b>${c.txt}</span>`).join('')}</div>`;
  }};
function lista(l,o){return l.map(d=>{const n=nv(o,d.id),c=custo(l,o,d.id),st=o==='perk',ok=st?S.est>=c:S.money>=c;return`<div class="it sem"><div><b>${d.nome}${n&&d.max>1?` <span class="nv">${n} de ${d.max}</span>`:''}</b><small>${d.txt}</small></div>${n>=d.max?'<span class="feito">'+(d.max>1?'Máximo':'Pronto')+'</span>':bt(`${o}:${d.id}`,st?`${c} ${STAR}`:din(c),ok)}</div>`}).join('')}
const BR=[-51.5,4.4,-50,1.8,-48.5,-.5,-44.3,-2.5,-41.5,-2.9,-38.5,-3.7,-35.3,-5.2,-34.8,-7.5,-35.1,-9,-37,-11,-38.5,-13,-39,-16,-39.7,-19.5,-41,-22,-43,-23,-45,-23.5,-48,-25.5,-48.6,-28,-50,-30,-52,-32.5,-53.4,-33.7,-53.5,-32,-57.6,-30.2,-55.5,-28,-53.7,-27,-54.6,-25.5,-54.2,-24,-55.8,-22.3,-58,-22,-57.8,-18,-60,-16.2,-60.3,-13.8,-65,-12,-65.3,-9.8,-70.5,-11,-73.8,-7.3,-70,-4.2,-69.5,-1,-69.8,1.7,-67,1.2,-64,2,-64.5,4.2,-60.7,5.2,-59.8,2,-56,2,-54.5,2.3];
function mapa(){
  const X=l=>((l+75)*8.2).toFixed(1),Y=l=>((6.5-l)*8.2).toFixed(1);let p='';for(let i=0;i<BR.length;i+=2)p+=`${X(BR[i])},${Y(BR[i+1])} `;
  const LADO={'Rio de Janeiro':[8,10],'São Paulo':[-8,5,'end'],Curitiba:[-9,5,'end'],'Belo Horizonte':[-9,0,'end'],'Brasília':[-9,4,'end'],Salvador:[-9,4,'end'],Recife:[-9,4,'end'],'Belém':[-10,8,'end']};
  return`<svg class="mapa" viewBox="0 0 372 338" role="img" aria-label="Mapa com as cidades da rede"><polygon points="${p}" fill="#7cc36a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>${S.franq.length?`<polyline points="${[...S.franq.slice(-7).map(f=>f.c),S.cid].map(c=>X(CID[c%8].lon)+','+Y(CID[c%8].lat)).join(' ')}" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="5 5"/>`:''}${CID.map((c,i)=>{const a=S.cid%8===i,t=S.franq.some(f=>f.c%8===i),l=LADO[c.nome];return`<circle cx="${X(c.lon)}" cy="${Y(c.lat)}" r="${a?8:5.5}" fill="${a?'#d62718':t?'#ffd21f':'#fff'}" stroke="#34170b" stroke-width="2"/><text x="${+X(c.lon)+l[0]}" y="${+Y(c.lat)+l[1]}" text-anchor="${l[2]||'start'}" font-size="13" font-weight="900" fill="#34170b" stroke="#ffffffcc" stroke-width="3" paint-order="stroke">${c.nome}</text>`}).join('')}</svg>`;
}
/* só troca o conteúdo quando mudou e ninguém está com o dedo num botão */
function pintaPainel(forca){
  if(!largo.matches&&!jogoEl.classList.contains('aberto'))return;if(apertado&&!forca)return;
  const h=TELA[aba]();if(h===ultHtml)return;const f=document.activeElement,k=f&&corpo.contains(f)?f.dataset.a:null;corpo.innerHTML=h;ultHtml=h;if(k){const b=corpo.querySelector(`[data-a="${k}"]`);if(b)b.focus({preventScroll:true})}
}
function contagem(){
  return{cardapio:PROD.filter((p,i)=>!S.prod[i].l&&(i===0||S.prod[i-1].l)&&S.money>=p.custo).length,
    equipe:abertos().filter(i=>!S.prod[i].c&&S.money>=custoCoz(i)).length+FUNC.filter(f=>nv('func',f.id)<f.max&&S.money>=custo(FUNC,'func',f.id)).length,
    melhorias:MELH.filter(f=>nv('up',f.id)<f.max&&S.money>=custo(MELH,'up',f.id)).length,
    rede:(estrelas()?1:0)+S.franq.filter(f=>f.t>=ROY).length+PERK.filter(f=>nv('perk',f.id)<f.max&&S.est>=custo(PERK,'perk',f.id)).length,
    premios:S.mis.filter(m=>progMis(m)>=m.n).length+(S.cup>=3?1:0)};
}
function pintaNav(){const n=contagem(),ab=largo.matches||jogoEl.classList.contains('aberto');
  if(!nav.children.length)nav.innerHTML=ABAS.map(([k,t,d])=>`<button type="button" data-aba="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${t}<b hidden></b></button>`).join('');
  [...nav.children].forEach(b=>{const k=b.dataset.aba,q=n[k],s=b.querySelector('b');b.setAttribute('aria-pressed',ab&&aba===k);s.hidden=!q;if(s.textContent!==String(q))s.textContent=q})}
function abre(k,alterna){
  if(alterna&&aba===k&&jogoEl.classList.contains('aberto')&&!largo.matches)jogoEl.classList.remove('aberto');
  else{jogoEl.classList.add('aberto');aba=k;ultHtml='';pintaPainel(true);corpo.scrollTop=0}
  pintaNav();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-aba]');if(b)abre(b.dataset.aba,nav.contains(b))});

function faz(a){
  const[k,v]=a.split(':');
  if(k==='q'){qtd=isNaN(v)?v:+v;ultHtml='';return true}
  if(k==='p')return compra(+v,nLote(+v));if(k==='c')return cozinheiro(+v);
  if(k==='up')return melhora(MELH,'up',v);if(k==='func')return melhora(FUNC,'func',v);if(k==='perk')return melhora(PERK,'perk',v);
  if(k==='roy')return recolheRoy(+v);if(k==='sf')return subirFranq(+v);if(k==='m')return pegaMis(+v);
  if(k==='raspa')return janRaspa();if(k==='franquia')return janFranquia();
}
/* segurar o botão continua comprando */
let segura=0,repetiu=false;
corpo.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;apertado=b.dataset.a;repetiu=false;clearTimeout(segura);
  if(/^(p|up):/.test(apertado)){const a=apertado,vai=()=>{if(apertado!==a)return;repetiu=true;if(faz(a)){pintaPainel(true);segura=setTimeout(vai,110)}};segura=setTimeout(vai,450)}});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{clearTimeout(segura);setTimeout(()=>{apertado=null},0)});
corpo.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(repetiu){repetiu=false;return}faz(b.dataset.a);pintaPainel(true);pintaNav()});

/* ---------- cabeçalho, faixa e avisos ---------- */
const poe=(el,t)=>{if(el.textContent!==t)el.textContent=t};
const EVT={fiscal:e=>`Fiscal na porta! Limpe as ${e.s.filter(s=>!s.ok).length} manchas: ${Math.ceil(e.t)}s`,moedas:()=>'Chuva de moeda! Pegue todas',filma:e=>`Estão filmando! Entregue mais ${e.n} pedidos: ${Math.ceil(e.t)}s`,jogo:e=>`Dia de jogo! Torcida com fome: ${Math.ceil(e.t)}s`,pombo:()=>'Pombo ladrão! Toque nele'};
function pintaTopo(){
  poe($('#din'),din(S.money));poe($('#renda'),din(R.renda)+'/s');poe($('#estN'),fmt(S.est));
  const m=meta(),k=Math.min(1,S.cidTot/m);poe($('#metaT'),k>=1?'Meta batida! Abra a franquia':`Meta: ${fmt(S.cidTot)} de ${fmt(m)}`);$('#metaB').style.transform=`scaleX(${k})`;$('#meta').classList.toggle('ok',k>=1);
  const p=$('#pico'),v=R.pico>0;p.classList.toggle('cheio',S.carga>=100&&!v);p.classList.toggle('vai',v);p.style.setProperty('--k',v?R.pico/picoDur():S.carga/100);
  poe(p.lastElementChild,v?`HORA DO PICO! ${Math.ceil(R.pico)}s`:S.carga>=100?'HORA DO PICO!':R.fama>0?`Viralizou! ${Math.ceil(R.fama)}s`:`Pico ${Math.floor(S.carga)}%`);
  const b=$('#enc'),e=R.enc;b.hidden=!e;if(e){const id=PROD[e.i].id;if(b.dataset.i!==id){b.dataset.i=id;b.innerHTML=`${img(id)}<span>Encomenda<b></b></span><em></em>`}poe(b.querySelector('b'),`${e.ok} de ${e.n}`);poe(b.querySelector('em'),Math.ceil(e.t)+'s');b.style.setProperty('--k',e.ok/e.n*100+'%');b.classList.toggle('tem',prontos(e.i)>0);b.setAttribute('aria-label',`Encomenda de ${PROD[e.i].nome}: ${e.ok} de ${e.n}. Toque para mandar os prontos`)}
  const x=$('#ev');x.hidden=!R.ev;if(R.ev)poe(x,EVT[R.ev.k](R.ev));
}
$('#pico').addEventListener('click',()=>{if(!pico()&&!R.pico)avisa('Atenda na mão e acerte o dourado para carregar o pico')});
$('#enc').addEventListener('click',()=>mandaEnc());
function avisa(t){const c=$('#avisos'),d=document.createElement('div');d.textContent=t;c.append(d);while(c.children.length>2)c.firstChild.remove();setTimeout(()=>d.remove(),3500)}
ouvintes.push((n,d)=>{
  if(n==='colecao'){const r=RARO.find(x=>x.id===d.id);if(d.novo)avisa(`${r.nome} entrou na coleção! ${r.txt}`);else if(d.subiu)avisa(`${r.nome} ganhou mais um selo: +5% de lucro`)}
  if(n==='conquista')avisa(`Conquista: ${d.c.nome}. +3% de lucro`);
  if(n==='evfim'){const t={fiscal:['Nota 10 na vigilância!','Reprovado! Perdeu o combo'],filma:['Viralizou! O dobro de fregueses por 30 segundos','O vídeo saiu tremido. Fica para a próxima'],pombo:['Xô, pombo!','O pombo levou um lanche'],moedas:['Acabou a chuva'],jogo:['Fim de jogo']}[d.k];avisa(t[d.ok?0:1]||t[0])}
  if(n==='encOk')avisa('Encomenda entregue! Pagou o triplo');if(n==='encFoi')avisa('A encomenda foi cancelada');
  if(n==='missao')avisa('Missão cumprida: +1 cupom');
  if(n==='nadaEnc')avisa(`Prepare ${PROD[d.i].nome.toLowerCase()} para a encomenda`);
});

/* ---------- janelas ---------- */
const modal=$('#modal'),folhaEl=$('#folha');let fila=[],aberta=false,fecharSo=null;
function janela(html,liga){fila.push([html,liga]);if(!aberta)proxima()}
function proxima(){const j=fila.shift();if(!j){modal.hidden=true;aberta=false;tela.focus({preventScroll:true});return}aberta=true;modal.hidden=false;folhaEl.innerHTML=j[0];folhaEl.scrollTop=0;if(j[1])j[1](folhaEl);folhaEl.focus()}
folhaEl.addEventListener('click',e=>{if(e.target.closest('[data-fecha]'))proxima()});
modal.addEventListener('click',e=>{if(e.target===modal)proxima()});
folhaEl.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...folhaEl.querySelectorAll('button:not(:disabled),input,textarea')];if(!f.length)return;const a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===folhaEl)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}});
const FECHA=t=>`<button type="button" class="preco lg" data-fecha>${t}</button>`;
function janFranquia(){const e=estrelas(),p=CID[(S.cid+1)%8];if(!e)return;
  janela(`<h2>Abrir em ${p.nome}?</h2><p>Você ganha <b>${e} estrelas</b> e lucro 1,6 vez maior para sempre.</p><p>Dinheiro, níveis, equipe e melhorias da loja recomeçam. Estrelas, escritório, coleção e conquistas ficam.</p><p><b>${p.regra}.</b></p><button type="button" class="preco vm lg" id="sim">Abrir franquia</button>${FECHA('Ainda não')}`,f=>f.querySelector('#sim').onclick=()=>{franquia();guarda();aba='rede';ultHtml='';pintaPainel(true);proxima();avisa(`Bem-vindo a ${cidade().nome}! Gaste as estrelas no Escritório`)})}
function janRaspa(){
  const r=raspa();if(!r)return;guarda();
  janela(`<h2>Raspadinha da casa</h2><div class="raspa"><div>${r.nome}</div>${r.v?`<div>+${din(r.v)}</div>`:''}<canvas aria-label="Raspe com o dedo"></canvas></div><button type="button" class="preco vm lg" id="tudo">Raspar tudo</button>`,f=>{
    const c=f.querySelector('canvas'),b=c.getBoundingClientRect(),g=c.getContext('2d');c.width=b.width;c.height=b.height;let fim=false,ant=null;
    g.fillStyle=g.createPattern(textura('aco'),'repeat');g.fillRect(0,0,c.width,c.height);g.font="24px 'Lilita One'";g.textAlign='center';g.fillStyle='#34170b';g.fillText('Raspe aqui',c.width/2,c.height/2+8);g.globalCompositeOperation='destination-out';g.lineWidth=44;g.lineCap='round';
    const revela=()=>{if(fim)return;fim=true;c.remove();SONS.missao();const t=f.querySelector('#tudo');t.textContent='Beleza!';t.className='preco lg';t.dataset.fecha='1'};
    const risca=e=>{const q=c.getBoundingClientRect(),p=[e.clientX-q.left,e.clientY-q.top];g.beginPath();g.moveTo(...(ant||p));g.lineTo(p[0]+.1,p[1]);g.stroke();ant=p;if(calmo('raspa',60))chiado(.07,{f:4200,v:.1})};
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);ant=null;risca(e)};c.onpointermove=e=>{if(e.buttons)risca(e)};
    c.onpointerup=()=>{const d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=64)n+=d[i]<40;if(n>d.length/64*.45)revela()};
    f.querySelector('#tudo').onclick=e=>{if(!fim){e.stopPropagation();revela()}};
  });return true;
}
function janAjustes(){
  janela(`<h2>Ajustes</h2><label>Sons<input type="range" id="oS" min="0" max="1" step=".05" value="${S.opts.som}"></label><label>Música<input type="range" id="oM" min="0" max="1" step=".05" value="${S.opts.mus}"></label><label>Vibração<input type="checkbox" id="oV" ${S.opts.vib?'checked':''}></label>
  <p style="text-align:left;margin-top:12px"><b>Teclado:</b> 1 a 8 preparam, espaço entrega, R chama o pico, E manda a encomenda, G recolhe gorjetas.</p>
  <p style="text-align:left;margin:0"><b>Levar o progresso para outro aparelho</b></p><textarea id="cod" aria-label="Código do progresso" placeholder="Cole aqui um código para carregar"></textarea><div class="dois"><button type="button" class="preco" id="cop">Copiar o meu</button><button type="button" class="preco" id="car">Carregar</button></div><p id="rec" role="status"></p>
  ${FECHA('Voltar ao jogo')}<button type="button" class="preco vm lg" id="zera">Apagar tudo</button>`,f=>{
    const q=s=>f.querySelector(s),r=t=>q('#rec').textContent=t;q('#oS').oninput=e=>{S.opts.som=+e.target.value;volumes()};q('#oM').oninput=e=>{S.opts.mus=+e.target.value;volumes()};q('#oV').onchange=e=>S.opts.vib=e.target.checked;
    q('#cop').onclick=async()=>{const t=btoa(codifica());q('#cod').value=t;q('#cod').select();try{await navigator.clipboard.writeText(t);r('Código copiado')}catch(e){r('Copie o código do campo acima')}};
    q('#car').onclick=()=>{let n=null;try{n=decodifica(atob(q('#cod').value.trim()))}catch(e){}if(!n)return r('Esse código não é deste jogo');S=n;R=novoMomento();guarda();ultHtml='';volumes();pintaPainel(true);proxima();avisa('Progresso carregado')};
    let c=0;q('#zera').onclick=e=>{if(!c++){e.target.textContent='Toque de novo para apagar tudo';return}S=novoJogo();R=novoMomento();guarda();ultHtml='';volumes();pintaPainel(true);proxima()};
  });
}
$('#eng').addEventListener('click',janAjustes);
