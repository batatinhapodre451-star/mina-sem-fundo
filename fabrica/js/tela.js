/* Painéis, balões e janelas por cima da cena. */
import{LINHAS,ANDARES,ETAPAS,CADEIA,SALAS,RECEITAS,RARO,HAB,GERENTES,COPIAS,BAUS,PESQ,ARV,PREST,CIDADES,REFORCOS,PULOS,COLECAO,CONQ,CONQ_GEMA,EV_METAS,XF,ALT}from'./dados.js';
import*as Q from'./regras.js';import{S,R,din,fmt}from'./regras.js';
import{G}from'./gente.js';import*as Mu from'./mundo.js';import{volumes,clique}from'./som.js';import{ico,bauSvg}from'./icones.js';import{empacota,desempacota}from'./codigo.js';
export const $=s=>document.querySelector(s);
const folha=$('#folha'),corpo=$('#corpo'),jogo=$('#jogo');
let lugar=null,qtd=1,ult='',aper=null,sub={fabrica:'aqui',loja:'baus',metas:'dia',ajustes:'som'},escolhe=null;
const poe=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const pct=v=>Math.round(v*100)+'%',plural=(n,a,b)=>`${fmt(n)} ${n===1?a:b}`;
export const tempo=s=>s<60?Math.ceil(s)+'s':s<3600?Math.floor(s/60)+'min'+(s<600&&s%60>=1?' '+Math.floor(s%60)+'s':''):s<172800?Math.floor(s/3600)+'h'+(s%3600>=60?' '+Math.floor(s%3600/60)+'min':''):Math.floor(s/86400)+' dias';
/* verde: dá para comprar. dourado: a compra chega num marco. cinza: falta dinheiro, com o tempo que falta */
const bt=(a,t,ok,c='')=>`<button type="button" class="preco ${c}" data-a="${a}" ${ok?'':'disabled'}>${t}</button>`;
const compra=(a,c,sub='',marco)=>{const ok=S.din>=c,f=(c-S.din)/R.renda;return bt(a,din(c)+(ok?sub?`<small>${sub}</small>`:'':`<small>${R.renda>0&&f<360000?'~'+tempo(f):sub||'Falta dinheiro'}</small>`),ok,marco&&ok?'marco':'')};
const gem=(a,c,ok=true)=>bt(a,`${ico('gema')}${c}`,ok&&S.gem>=c,'gm');
const barra=k=>`<div class="barra"><u style="width:${(Q.lim(k,0,1)*100).toFixed(0)}%"></u></div>`;
const lin=(t,s,b='',ex='',i='')=>`<div class="it ${i?'ci':''}">${i}<div><b>${t}</b><small>${s}</small>${ex}</div>${b}</div>`;
const ic=(k,c)=>`<span class="ic" style="--c:${c||'#2f8fe0'}">${ico(k)}</span>`;
const nv=t=>`<span class="nv">${t}</span>`,ok=t=>`<span class="ok">${t}</span>`;
const abas=(pag,o)=>`<div class="abas" role="group">${o.map(([k,t,n])=>`<button type="button" data-a="sub:${pag}.${k}" aria-pressed="${sub[pag]===k}">${t}${n?'<i class="pt"></i>':''}</button>`).join('')}</div>`;
const seletor=()=>`<div class="qtd" role="group" aria-label="Quantidade">${[[1,'x1'],[10,'x10'],[100,'x100'],['max','Máx'],['marco','Marco']].map(([v,t])=>`<button type="button" data-a="q:${v}" aria-pressed="${qtd===v}">${t}</button>`).join('')}</div>`;
const nQ=(l,max)=>qtd==='max'?Math.max(1,max):qtd==='marco'?Q.proxMarco(l)-l:qtd;
/* linha de compra por nível, igual para máquina, transporte e expedição */
function nivel(a,nome,l,max,custo,txt){
  const n=nQ(l,max),m=Q.proxMarco(l),x=Q.valeMarco(m),de=Q.antMarco(l),chega=l+n>=m&&x>1;
  return lin(`${nome} ${nv('nível '+l)}`,`${txt}${x>1?`. No nível ${m}, x${x}`:''}`,compra(a,custo(n),`+${n} ${n>1?'níveis':'nível'}`,chega),barra((l-de)/(m-de)));
}

/* ---------- gerentes ---------- */
const nomeSetor=s=>s==='T'||s==='E'?CADEIA[s].nome:LINHAS[+s[1]].nome;
const rosto=id=>{const g=Q.gInfo(id),n=GERENTES.indexOf(g)+1,pele=['#ffd9b8','#e0a878','#b87447','#7c4a2c'][n%4],cab=['#2a1a12','#6d3c1c','#d9a441','#9a9592','#b3342b'][n%5];return`<svg class="rosto" style="--c:${g.r<0?'#9aa6b8':RARO[g.r].c}" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="var(--c)" stroke="none"/><path d="M8 48c0-14 32-14 32 0z" fill="#1b2a4a" stroke="none"/><rect x="14" y="12" width="20" height="21" rx="8" fill="${pele}" stroke="none"/><path d="${n%2?'M12 19c-1-14 25-14 24 0-5-6-19-6-24 0z':'M12 28V16c2-10 22-10 24 0v12l-4-9H16z'}" fill="${cab}" stroke="none"/><circle cx="20.500" cy="23" r="1.700" fill="#1b2a4a" stroke="none"/><circle cx="27.500" cy="23" r="1.700" fill="#1b2a4a" stroke="none"/><path d="M21 28c2 1.500 4 1.500 6 0" fill="none" stroke="#1b2a4a" stroke-width="1.500"/></svg>`.replace(/(\.\d)00/g,'$1')};
const estr=n=>n?` <span class="es">${'★'.repeat(n)}</span>`:'';
function botaoHab(s){const h=S.hab[s],g=Q.gInfo(S.posto[s]);return h&&h.t>0?bt('h:'+s,`${HAB[g.h].nome}<small>${tempo(h.t)}</small>`,false,'on'):h&&h.cd>0?bt('h:'+s,`${HAB[g.h].nome}<small>${tempo(h.cd)}</small>`,false):bt('h:'+s,`${HAB[g.h].nome}<small>Usar</small>`,true,'az')}
function gerenteDe(s){
  const id=S.posto[s];if(!id)return lin('Contratar gerente','Sem gerente o setor anda na metade da velocidade',compra('g:'+s,Q.custoGer(s)))+lin('Operar com a mão',R.ajuda[s]>0?`Acelerado por mais ${Math.ceil(R.ajuda[s])}s`:'Dobra a velocidade por alguns segundos. Dá para segurar',bt('op:'+s,'Operar',true,'az'));
  const g=Q.gInfo(id),troca=Object.keys(S.ger).some(k=>k!==id&&Q.serve(Q.gInfo(k),s));
  return lin(`${g.nome}${estr(Q.estrelas(id))}`,`${g.r<0?'Mantém o setor na velocidade normal':`Setor ${fmt(Q.gBonus(id))}x mais rápido`}. ${HAB[g.h].nome}: ${HAB[g.h].txt(fmt(Q.gForca(id))).replace(/^./,c=>c.toLowerCase())}`,botaoHab(s),troca?`<button type="button" class="lk" data-a="tg:${s}">Trocar gerente</button>`:'',rosto(id));
}
function telaGerentes(){
  if(escolhe){const s=escolhe,o=Object.keys(S.ger).filter(k=>Q.serve(Q.gInfo(k),s)).sort((a,b)=>Q.gBonus(b)-Q.gBonus(a));return`<button type="button" class="lk" data-a="tg:">Voltar</button><p class="sub">Quem cuida de <b>${nomeSetor(s)}</b>? Quem já está em outro lugar vem para cá.</p>`+o.map(id=>{const g=Q.gInfo(id),on=Object.keys(S.posto).find(k=>S.posto[k]===id);return lin(g.nome+estr(Q.estrelas(id)),`${RARO[g.r].nome}. ${fmt(Q.gBonus(id))}x, ${HAB[g.h].nome.toLowerCase()}${on?'. Está em '+nomeSetor(on):''}`,on===s?ok('Aqui'):bt(`es:${s}.${id}`,'Escalar',true),'',rosto(id))}).join('')}
  const pr=Q.habProntas();
  let h=`<div class="dois">${bt('ht','Usar todas<small>'+plural(pr.length,'pronta','prontas')+'</small>',pr.length>0,'az')}${bt('ir:loja','Abrir baús<small>'+fmt(S.gem)+' gemas</small>',true)}</div><h3>No trabalho</h3>`+Q.setores().map(s=>`<div class="tt" style="--c:${s.length>1?LINHAS[+s[1]].cor:CADEIA[s].cor}">${nomeSetor(s)}</div>${S.posto[s]?gerenteDe(s):lin('Sem gerente','Anda na metade da velocidade',compra('g:'+s,Q.custoGer(s)))}`).join('');
  return h+`<h3>Coleção de gerentes, ${Object.keys(S.ger).length} de ${GERENTES.length}</h3><div class="grade">${GERENTES.map(g=>{const q=S.ger[g.id];return`<div class="fig ${q?'':'nao'}" style="--c:${RARO[g.r].c}">${q?rosto(g.id):`<span class="qm">?</span>`}<b>${q?g.nome:RARO[g.r].nome}</b>${q?(estr(q.e)||'')+`<small>${q.e>=COPIAS.length?'Completo':`${q.n} de ${COPIAS[q.e]} para subir`}</small>`:''}</div>`}).join('')}</div>`;
}

/* ---------- máquinas, cadeia, salas ---------- */
function telaMaq(i,k){
  const L=LINHAS[i],l=S.lin[i],e=l.e[k];
  let h=`<div class="abas" role="group" aria-label="Máquinas da linha">${ETAPAS.map((x,j)=>`<button type="button" data-a="ir:${i}.${j}" aria-pressed="${j===k}">${x.nome}<small>${l.e[j].l?'Nv. '+l.e[j].l:'Fechada'}</small></button>`).join('')}</div>`;
  h+=`<p class="sub"><b>${fmt(Q.produz(i)*60)}</b> por minuto, a <b>${din(Q.preco(i))}</b> cada.${l.b>Q.pilhaMax(i)*.8?' <em>A pilha de saída encheu: melhore o transporte.</em>':''}</p>`;
  if(!e.l)return h+lin('Instalar '+ETAPAS[k].nome.toLowerCase(),ETAPAS[k].txt,compra(`e:${i}.${k}`,Q.custoEtapa(i,k)));
  h+=seletor()+nivel(`e:${i}.${k}`,ETAPAS[k].nome,e.l,Q.maxNivel(i,k),n=>Q.custoNivel(i,k,n),ETAPAS[k].txt);
  h+=lin(`Operadores ${nv(e.o+' de 3')}`,`Mais um vale +35% na etapa. No posto agora: ${Math.round(R.pres[i][k]*e.o)}`,e.o>=3?ok('Completo'):compra(`o:${i}.${k}`,Q.custoOper(i,k)));
  h+=lin(`Velocidade da linha ${nv('nível '+l.v)}`,'8% mais rápida. Gasta mais matéria',l.v>=Q.VELMAX?ok('Máximo'):compra('v:'+i,Q.custoVel(i)));
  return h+'<h3>Gerente da linha</h3>'+gerenteDe('L'+i);
}
function telaCad(k){
  const c=CADEIA[k],cap=Q.capac(k),on=S.lin.map((l,i)=>i).filter(i=>S.lin[i].on),pil=k==='T'?on.reduce((a,i)=>a+S.lin[i].b,0)/on.reduce((a,i)=>a+Q.pilhaMax(i),0):on.reduce((a,i)=>a+S.lin[i].d,0)/(on.length*Q.docaMax()),g=Q.gargalo();
  let h=`<p class="sub">${c.txt}</p><div class="med ${g.k===k?'falta':''}"><b>${k==='T'?'Pilhas de saída':'Doca'}</b><span>${pct(pil)} cheia</span>${barra(pil)}<small>${g.k===k?`Elo fraco: ${pct(g.f)} do dinheiro fica parado aqui`:'Dando conta do recado'}</small></div>`;
  h+=seletor()+nivel('c:'+k,c.nome,S[k],Q.maxCad(k),n=>Q.custoCad(k,n),`${fmt(cap*60)} por minuto em cada linha`);
  h+=`<div class="med"><b>Quanto cada linha manda</b><span></span>${on.map(i=>{const p=Q.produz(i);return`<small class="lr"><i style="background:${LINHAS[i].cor}"></i>${LINHAS[i].item}<em class="${p>cap*1.06?'mal':''}">${fmt(p*60)}/min</em></small>`}).join('')}</div>`;
  return h+'<h3>Gerente</h3>'+gerenteDe(k);
}
const medidor=(t,a,b,un='')=>`<div class="med ${a<b?'falta':''}"><b>${t}</b><span>usa ${fmt(b)} de ${fmt(a)}${un}</span>${barra(b/a)}${a<b?`<small>Está faltando: tudo anda a ${pct(a/b)}</small>`:''}</div>`;
function telaSala(s){
  const d=SALAS[s];if(!S.sala[s])return`<p class="sub">${d.txt}</p>${d.a>=S.and?`<p class="sub">Fica no ${ANDARES[d.a].nome}.</p>`:lin('Construir',d.itens.map(x=>x.nome).join(', '),compra('s:'+s,d.custo))}`;
  let h=`<p class="sub">${d.txt}</p>`;
  if(s==='energia')h+=medidor('Energia',Q.energiaTem(),Q.energiaUsa(),' W');if(s==='almox')h+=medidor('Matéria',Q.materiaTem(),Q.materiaUsa());if(s==='refeit'||s==='descanso')h+=`<div class="med"><b>Ânimo da equipe</b><span>${Math.round(R.animo)} de 100</span>${barra(R.animo/100)}</div>`;
  if(s==='escrit')h+=`<p class="sub">Com o jogo fechado, a fábrica rende ${pct(Q.efFora())} por até ${Q.horasFora()} horas.</p>`;
  if(s==='lab')h+=desvio()+bt('ir:pesquisa','Ver pesquisas',true,'az lg');
  for(const x of d.itens){const n=Q.it(x.id);h+=lin(`${x.nome} ${nv(n+' de '+x.max)}`,x.txt,n>=x.max?ok('Máximo'):compra('i:'+x.id,Q.custoItem(x.id)))}
  if(s==='forja'){const n=Q.receitasN();h+='<h3>Receitas</h3>'+RECEITAS.map((r,j)=>{const no=x=>typeof x==='number'?LINHAS[x].item:RECEITAS.find(q=>q.id===x).nome,de=`${r.q[0]} ${no(r.de[0])} + ${r.q[1]} ${no(r.de[1])}`;if(j>=n)return lin(r.nome,'Libere na pesquisa Receitas novas','<span class="ok cz">Fechada</span>');const q=R.rec[r.id]||{q:0,v:0},on=S.rec[r.id]!==0;return lin(r.nome,`${de}. ${q.q>0?`${fmt(q.q*60)} por minuto, a ${din(q.v)}`:on?'Falta alguma das partes':'Desligada'}`,bt('rc:'+r.id,on?'Ligada':'Ligar',true,on?'':'cz2'),'',`<span class="ic" style="--c:${r.cor}">${ico('forja')}</span>`)}).join('')}
  return h;
}

/* ---------- lista de compras ---------- */
export function custoMin(id){
  if(id==='A')return ANDARES[S.and]?ANDARES[S.and].custo:Infinity;if(id==='T'||id==='E')return S.posto[id]?Q.custoCad(id):Math.min(Q.custoCad(id),Q.custoGer(id));
  if(id[0]==='L'){const i=+id[1];return Q.podeLinha(i)?LINHAS[i].custo:Infinity}
  if(/^\d/.test(id)){const[i,k]=id.split('.').map(Number),e=S.lin[i].e[k];if(!S.lin[i].on)return Infinity;return e.l?Math.min(Q.custoNivel(i,k),e.o<3?Q.custoOper(i,k):Infinity):Q.custoEtapa(i,k)}
  if(SALAS[id].a>=S.and)return Infinity;if(!S.sala[id])return SALAS[id].custo;return Math.min(...SALAS[id].itens.map(x=>Q.it(x.id)<x.max?Q.custoItem(x.id):Infinity));
}
const andarDe=id=>id==='A'||id==='T'||id==='E'?null:id[0]==='L'?LINHAS[+id[1]].a:/^\d/.test(id)?LINHAS[+id[0]].a:SALAS[id].a;
const nomeDe=id=>id==='A'?ANDARES[S.and]?ANDARES[S.and].nome:'Elevador':id==='T'||id==='E'?CADEIA[id].nome:id[0]==='L'?LINHAS[+id[1]].nome:/^\d/.test(id)?`${ETAPAS[+id[2]].nome} do ${LINHAS[+id[0]].item}`.replace(/do (Boneca|Nave)/,'da $1'):SALAS[id].nome;
const TODOS=a=>['T','E','A',...LINHAS.flatMap((l,i)=>l.a!==a&&a!=null?[]:S.lin[i].on?ETAPAS.map((_,k)=>i+'.'+k):['L'+i]),...Object.keys(SALAS).filter(s=>a==null||SALAS[s].a===a)];
const novoLugar=id=>id==='A'||id[0]==='L'||SALAS[id]&&!S.sala[id]||/^\d/.test(id)&&!S.lin[+id[0]].e[+id[2]].l;
function telaFabrica(){
  const a=sub.fabrica==='aqui'?R.ver:null,g=Q.gargalo();
  let h=abas('fabrica',[['aqui',ANDARES[R.ver].nome],['tudo','Tudo']]);
  h+=`<div class="tres"><div class="${g.k?'':'bom'}"><b>Produção</b><small>${g.k?'Sobrando':'Define o ritmo'}</small></div>${['T','E'].map(k=>`<button type="button" data-a="ir:${k}" class="${g.k===k?g.cor:'bom'}"><b>${CADEIA[k].nome}</b><small>${g.k===k?'Elo fraco':'Nível '+S[k]}</small></button>`).join('')}</div>`;
  if(Q.pes('upar'))h+=`<div class="dois">${bt('ut','Upar tudo<small>Compra os baratos</small>',true)}${Q.pes('auto')?bt('au',`Automático<small>${S.autoOn?'Ligado':'Desligado'}</small>`,true,S.autoOn?'on':'cz2'):''}</div>`;
  return h+TODOS(a).map(id=>[id,custoMin(id)]).filter(x=>x[1]<Infinity).sort((a,b)=>a[1]-b[1]).map(([id,c])=>lin(nomeDe(id),novoLugar(id)?'Construir':'Melhorar',bt((id==='A'?'an':'ir:'+id),`${din(c)}<small>${id==='A'?S.din>=c?'Construir':'Falta dinheiro':'Ver'}</small>`,id!=='A'||S.din>=c,S.din>=c?'':'cz2'))).join('');
}
const desvio=()=>`<div class="med"><b>Quanto da renda vira pesquisa</b><span>+${fmt(Q.pontosSeg()*60)}/min</span><div class="qtd">${[0,.1,.25,.5].map(v=>`<button type="button" data-a="dv:${v}" aria-pressed="${S.desv===v}">${v?pct(v):'Nada'}</button>`).join('')}</div></div>`;
const telaPesq=()=>!S.sala.lab&&!S.prest&&!Object.keys(S.pes).length?`<p class="sub">O Laboratório fica no 1º andar. Ele troca parte da renda por pontos de pesquisa, que valem em todas as cidades.</p>${S.and>1?bt('ir:lab','Ver o Laboratório',true,'lg'):lin('1º andar','Abre três linhas e o Laboratório',compra('an',ANDARES[1].custo))}`:
  `<div class="saldo">${ico('frasco')}<b>${fmt(S.pq)}</b> pontos</div>${S.sala.lab?desvio():'<p class="sub">Construa o Laboratório nesta cidade para ganhar mais pontos.</p>'}`+PESQ.map(p=>{const l=Q.pes(p.id),c=Q.custoPes(p.id),f=(c-S.pq)/Q.pontosSeg();return lin(`${p.nome} ${p.max>1?nv(l+' de '+p.max):''}`,p.txt(Math.min(p.max,l+1)),l>=p.max?ok(p.max>1?'Máximo':'Feita'):bt('pq:'+p.id,`${fmt(c)}<small>${S.pq>=c?'Pesquisar':f<36e4?'~'+tempo(f):'Faltam pontos'}</small>`,S.pq>=c),'',ic(p.ic,'#2bb8c4'))}).join('');
function telaPrest(){
  const n=Q.tokens(),pode=Q.podeMudar();
  return`<div class="saldo">${ico('mala')}<b>${fmt(S.tok)}</b> selos para gastar</div><p class="sub">Mudar de cidade recomeça dinheiro, máquinas e salas. Ficam os gerentes, as gemas, a pesquisa e a coleção. Cada selo ganho vale <b>+${pct(PREST.b)}</b> de renda para sempre: hoje, <b>+${fmt(S.tokT*PREST.b*100)}%</b>.</p>
<div class="med"><b>Mudando agora</b><span>+${plural(n,'selo','selos')}</span>${barra(pode?Q.progTok():Math.sqrt(S.run/PREST.d)*PREST.k/Q.PMIN)}<small>${pode?'O próximo selo está a caminho':`Libera com ${Q.PMIN} selos`}</small></div><h3>Para onde ir</h3>`+
  CIDADES.map((c,i)=>{const ab=Q.cidadeAberta(i);return lin(c.nome+(S.cid===i?' '+nv('você está aqui'):''),`${ab?c.txt+'. ':''}Renda x${String(c.m).replace('.',',')}${ab?'':`. Abre na ${c.p}ª mudança`}`,ab?bt('mu:'+i,`Mudar<small>+${fmt(n)}</small>`,pode,'az'):'<span class="ok cz">Fechada</span>')}).join('')+'<h3>Vantagens permanentes</h3>'+
  ARV.map(p=>{const l=Q.arv(p.id),c=Q.custoArv(p.id);return lin(`${p.nome} ${p.max>1?nv(l+' de '+p.max):''}`,p.txt(Math.min(p.max,l+1)),l>=p.max?ok(p.max>1?'Máximo':'Ativa'):bt('ar:'+p.id,`${fmt(c)}<small>${c===1?'selo':'selos'}</small>`,S.tok>=c),'',ic(p.ic,'#8a5be0'))}).join('');
}
function telaLoja(){
  const a=sub.loja;let h=`<div class="saldo gm">${ico('gema')}<b>${fmt(S.gem)}</b> gemas</div>`+abas('loja',[['baus','Baús',Object.values(S.chaves).some(n=>n>0)],['ref','Reforços'],['tempo','Tempo']]);
  if(a==='baus')h+=`<div class="baus">${Object.entries(BAUS).map(([k,b])=>{const n=S.chaves[k]||0;return`<div class="bau" style="--c:${b.c}">${bauSvg(k)}<b>${b.nome}</b><small>${b.n} prêmios</small>${n?bt('ba:'+k,`${ico('chave')}Usar chave<small>${plural(n,'chave','chaves')}</small>`,true):gem('ba:'+k,b.custo)}</div>`}).join('')}</div><div class="med"><b>Lendário garantido</b><span>${S.pie>=100?'No próximo baú':Math.floor(S.pie)+'%'}</span>${barra(S.pie/100)}</div><h3>Chances de cada gerente</h3><table><tr><th></th>${Object.values(BAUS).map(b=>`<th>${b.nome.split(' ').pop()}</th>`).join('')}</tr>${RARO.map((r,i)=>`<tr><th style="color:${r.c}">${r.nome}</th>${Object.values(BAUS).map(b=>`<td>${String(b.odds[i]).replace('.',',')}%</td>`).join('')}</tr>`).join('')}</table><p class="sub">Todo baú traz pelo menos um gerente. O resto é gerente, dinheiro, reforço ou pontos de pesquisa. Repetidos sobem estrela. Gemas e chaves vêm jogando; nada é vendido por dinheiro de verdade.</p>`;
  if(a==='ref')h+=`<p class="sub">Os reforços se multiplicam: x2 com x4 dá x8. Agora: <b>x${fmt(Q.multBoost())}</b>.</p>`+REFORCOS.map(r=>{const b=S.boosts.find(x=>x.id===r.id);return lin(r.nome,`${tempo(r.t)}${b?`. Ativo por ${tempo(b.t)}`:''}`,gem('rf:'+r.id,r.custo),'',ic('fogo','#e8425a'))}).join('');
  if(a==='tempo')h+='<p class="sub">Recebe na hora o que a fábrica renderia.</p>'+PULOS.map((p,i)=>lin(`Avançar ${p.h} ${p.h>1?'horas':'hora'}`,'+'+din(Q.valorPulo(p.h)),gem('pu:'+i,p.custo),'',ic('avanco','#f0a000'))).join('');
  return h;
}
function telaMetas(){
  const a=sub.metas,w=Q.semana();let h=abas('metas',[['dia','Missões',Q.diarias().some(m=>!m.ok&&m.n>=m.m)||!w.ok&&w.n>=Q.SEM_META],['conq','Conquistas',CONQ.some(Q.conqPronta)],['col','Coleção']]);
  if(Q.premiosProntos())h+=bt('tudo','Coletar tudo',true,'lg');
  if(a==='dia'){const q=Q.missao();if(q){const k=q.ok(S);h+='<h3>Próximo passo</h3>'+lin(q.t,`${din(Q.valorMissao())} e gemas`,k?bt('mi','Pegar',true,'marco'):bt('ir:'+q.a,'Ir',true,'az'),'',ic('alvo','#e8425a'))}
    h+='<h3>Hoje</h3>'+Q.diarias().map(m=>lin(m.t,m.k==='vende'?`${Math.floor(m.n/60)} de 15 minutos`:`${m.n} de ${m.m}`,m.ok?ok('Feita'):bt('di:'+m.i,`${ico('gema')}10`,m.n>=m.m,'gm'),barra(m.n/m.m))).join('')+'<p class="sub">As três do dia dão também uma chave de Ferro.</p><h3>Semana</h3>'+lin('Meta da semana',`${Math.min(w.n,Q.SEM_META)} de ${Q.SEM_META} missões do dia`,w.ok?ok('Feita'):bt('se',`${ico('gema')}40<small>e chave de Ouro</small>`,w.n>=Q.SEM_META,'gm'),barra(w.n/Q.SEM_META))}
  if(a==='conq')h+=CONQ.map(c=>{const n=S.conq[c.id]||0,m=c.g[n],v=c.v(S);return lin(`${c.nome} ${nv(n+' de '+c.g.length)}`,m==null?'Completa':`${c.din?din(v):fmt(v)} de ${c.din?din(m):fmt(m)} ${c.un}`,m==null?ok('Completa'):bt('cq:'+c.id,`${ico('gema')}${CONQ_GEMA[n]}`,v>=m,'gm'),m==null?'':barra(v/m),ic('trofeu','#f0a000'))}).join('');
  if(a==='col')h+=`<p class="sub">Às vezes passa um brinquedo dourado na esteira. Toque nele para guardar: cada um vale +6% em tudo. Você tem ${Object.keys(S.col).length} de 12.</p><div class="grade">${COLECAO.map(([n,c],k)=>`<div class="fig ${S.col[k]?'':'nao'}" style="--c:#ffc61a"><svg viewBox="0 0 48 48" aria-hidden="true">${FIG[k].replace(/COR/g,S.col[k]?c:'#b9c0cc')}</svg><b>${S.col[k]?n:'???'}</b></div>`).join('')}</div>`;
  return h;
}
function telaEvento(){
  const e=Q.eventoInfo(),t=e.tema;if(!e.on)return`<p class="sub"><b>${t.nome}</b> abre em <b>${tempo(e.falta)}</b> e fica no ar de quinta a domingo.</p><p class="sub">É uma fábrica à parte, com moeda própria. Ela some no fim, mas gemas e chaves ganhas ficam com você.</p>`;
  const s=Q.evento(),m=EV_METAS[s.ok];
  return`<div class="saldo" style="background:${t.c}"><b>${fmt(s.m)}</b> ${t.moeda}<small>+${fmt(Q.evRenda(s))}/s. Acaba em ${tempo(e.falta)}</small></div>`+(m?lin(`Meta ${s.ok+1} de ${EV_METAS.length}`,`${fmt(s.tot)} de ${fmt(m[0])} ${t.moeda}. Prêmio: ${m[1]}`,bt('em','Pegar',s.tot>=m[0],'marco'),barra(s.tot/m[0])):lin('Todas as metas cumpridas','Os prêmios já são seus',ok('Feito')))+
  t.g.map((n,k)=>k&&!s.g[k-1]?'':lin(`${n} ${nv('x'+s.g[k])}`,`${fmt(Q.evProd(s,k)||Math.pow(9,k))} por segundo${s.g[k]<100?`. Marco no ${s.g[k]<25?25:s.g[k]<50?50:100}`:''}`,bt('ec:'+k,`${fmt(Q.evCusto(s,k))}`,s.m>=Q.evCusto(s,k)))).join('');
}

/* ---------- ajustes em quatro blocos ---------- */
const cx=(k,t,s='')=>`<label class="cxl"><span>${t}${s?`<small>${s}</small>`:''}</span><input type="checkbox" data-o="${k}" ${S.opts[k]?'checked':''}></label>`,fx=(k,t,a=0,b=1,p=.05)=>`<label>${t}<input type="range" data-o="${k}" min="${a}" max="${b}" step="${p}" value="${S.opts[k]}"></label>`,op=(k,t,o)=>`<div class="opc"><span>${t}</span><div class="qtd">${o.map(([v,n])=>`<button type="button" data-a="op2:${k}.${v}" aria-pressed="${String(S.opts[k])===String(v)}">${n}</button>`).join('')}</div></div>`;
let copias=()=>[];export const poeCopias=f=>{copias=f};
function telaAjustes(){
  const a=sub.ajustes;let h=abas('ajustes',[['som','Som'],['vis','Visual'],['int','Interface'],['save','Save']]);
  if(a==='som')h+=fx('masterVolume','Geral')+fx('musicVolume','Música')+fx('sfxVolume','Efeitos')+cx('vibration','Vibração');
  if(a==='vis')h+=op('quality','Qualidade',[['auto','Auto'],['low','Baixa'],['medium','Média'],['high','Alta']])+op('fpsLimit','Quadros por segundo',[[30,'30'],[60,'60']])+cx('floatingNumbers','Números flutuantes')+cx('reducedConveyorItems','Menos itens na esteira','O dinheiro continua igual')+cx('batterySaver','Economia de bateria','Qualidade baixa e 30 quadros');
  if(a==='int')h+=op('notation','Números grandes',[['suffix','1,2 mi'],['letters','1,2M'],['scientific','1,2e6']])+fx('uiScale','Tamanho',.8,1.3,.05)+cx('confirmGemSpend','Confirmar ao gastar gemas')+cx('confirmReset','Confirmar ao mudar de cidade')+`<h3>Teclado</h3><p class="sub">Setas andam, + e - aproximam, 1 a 5 abrem as abas, PageUp e PageDown trocam de andar, H hora extra, U upar tudo, G habilidades, C coleta tudo, Esc fecha.</p>`;
  if(a==='save'){const c=copias();h+=`<div class="dois">${bt('sv','Salvar agora',true)}${bt('copia','Copiar código',true,'az')}</div><div class="dois">${LINK?bt('link','Copiar link',true,'az')+bt('arq','Salvar arquivo',true,'az'):''}${bt('abrir','Abrir arquivo',true,'cz2')}</div><textarea id="cod" aria-label="Código do progresso" placeholder="Cole aqui um código de save"></textarea>${bt('carrega','Carregar o código',true,'cz2 lg')}<p id="rec" class="sub" role="status"></p>
<h3>Cópias automáticas</h3>${c.length?c.map((q,i)=>lin('Há '+tempo((Date.now()-q.t)/1000),i===0?'A mais recente':'Guardada pelo jogo',bt('cp:'+i,'Abrir',true,'cz2'))).join(''):'<p class="sub">A primeira aparece depois de alguns minutos.</p>'}
<h3>Código promocional</h3><div class="promo"><input type="text" id="promo" maxlength="24" autocapitalize="characters" autocomplete="off" aria-label="Código promocional">${bt('promo','Usar',true)}</div>
<h3>Estatísticas</h3>${[['Tempo jogado',tempo(S.foi)],['Dinheiro da vida toda',din(S.total)],['Nesta cidade',din(S.run)],['Maior renda',din(S.melhor)+'/s'],['Mudanças de cidade',fmt(S.prest)],['Brinquedos vendidos',fmt(S.caixas)]].map(([a,b])=>`<div class="est"><span>${a}</span><b>${b}</b></div>`).join('')}${bt('zera','Apagar tudo',true,'vm lg')}`}
  return h;
}
const LINK=/github\.io$|^localhost$/.test(location.hostname);
const FIG=['<path d="M8 30c0-9 9-8 12-10-3-9 13-13 15-3l6 3-6 3c4 12-4 17-13 17S8 38 8 30z" fill="COR"/><circle cx="30" cy="16" r="2" fill="#1b2a4a"/>','<path d="M24 4v8M8 18h32c0 10-8 14-14 24h-4C16 32 8 28 8 18z" fill="COR" stroke="#1b2a4a" stroke-width="2"/><path d="M12 24h24" stroke="#fff" stroke-width="3"/>','<circle cx="24" cy="28" r="15" fill="COR"/><circle cx="24" cy="28" r="6" fill="#fff"/><path d="M24 28C40 20 34 8 24 3" fill="none" stroke="#1b2a4a" stroke-width="2"/>','<circle cx="24" cy="14" r="9" fill="#f0bd93"/><path d="M13 14c0-15 22-15 22 0-6-6-16-6-22 0zM24 22l14 22H10z" fill="COR"/>','<path d="M6 20h20v16H6zM26 26h14v10H26zM30 14h6v12h-6z" fill="COR"/><circle cx="13" cy="38" r="5" fill="#1b2a4a"/><circle cx="25" cy="38" r="5" fill="#1b2a4a"/><circle cx="36" cy="38" r="5" fill="#1b2a4a"/>','<circle cx="24" cy="14" r="10" fill="COR"/><path d="M21 28h6l3 17H18z" fill="COR"/><path d="M24 24v5" stroke="#1b2a4a" stroke-width="2"/>','<path d="M6 38c4-18 14-18 18-24 2-8 18-8 18 0 0 6-8 5-10 8-2 8 0 18 0 20h-6l-2-8-4 8h-6l1-7c-4 0-6 3-9 3z" fill="COR"/><circle cx="35" cy="13" r="2" fill="#1b2a4a"/>','<path d="M24 3c10 9 10 22 7 32H17C14 25 14 12 24 3z" fill="COR"/><circle cx="24" cy="18" r="4" fill="#3aa7e8"/><path d="M15 27l-7 11 9-3M33 27l7 11-9-3" fill="#e8425a"/><path d="M20 37h8l-4 9z" fill="#ffc61a"/>','<circle cx="14" cy="12" r="6" fill="COR"/><circle cx="34" cy="12" r="6" fill="COR"/><circle cx="24" cy="18" r="12" fill="COR"/><ellipse cx="24" cy="36" rx="12" ry="10" fill="COR"/><circle cx="20" cy="16" r="2" fill="#1b2a4a"/><circle cx="28" cy="16" r="2" fill="#1b2a4a"/><path d="M21 35l3 2 3-2" fill="none" stroke="#fff" stroke-width="2"/>','<path d="M24 5l17 9v20l-17 9-17-9V14z" fill="COR"/><path d="M7 14l17 9 17-9M24 23v20" fill="none" stroke="#fff" stroke-width="2"/>','<path d="M24 3l14 16-14 17-14-17z" fill="COR"/><path d="M24 3v33M10 19h28M24 36c-6 4 6 6 0 10" fill="none" stroke="#1b2a4a" stroke-width="2"/>','<path d="M12 12h24v16H12zM16 31h16v12H16z" fill="COR"/><circle cx="19" cy="20" r="3" fill="#fff"/><circle cx="29" cy="20" r="3" fill="#fff"/><path d="M24 12V5" stroke="COR" stroke-width="3"/><circle cx="24" cy="5" r="3" fill="#e8425a"/>'];

const PAG={fabrica:telaFabrica,pesquisa:telaPesq,gerentes:telaGerentes,prestigio:telaPrest,loja:telaLoja,metas:telaMetas,evento:telaEvento,ajustes:telaAjustes};
const TIT={fabrica:'Fábrica',pesquisa:'Pesquisa',gerentes:'Gerentes',prestigio:'Mudar de cidade',loja:'Loja',metas:'Metas',evento:'Evento',ajustes:'Ajustes'};
export function abre(id,foco=true){
  if(id==='A1'||id==='A2')id='A';if(/^L\d/.test(id)&&S.lin[+id[1]].on)id=id[1]+'.0';
  const a=PAG[id]?null:andarDe(id);if(a!=null&&a<S.and)Mu.verAndar(a);
  if(id!=='gerentes')escolhe=null;lugar=id;ult='';folha.hidden=false;jogo.classList.add('aberto');zerou=0;
  poe($('#tit'),id==='evento'?Q.eventoInfo().tema.nome:PAG[id]?TIT[id]:id==='A'?'Elevador':nomeDe(id));pinta(true);corpo.scrollTop=0;if(!PAG[id])clique();
  document.querySelectorAll('nav [data-pag]').forEach(b=>b.setAttribute('aria-current',b.dataset.pag===id));
  if(foco&&!PAG[id]){const[x,z]=centro(id),p=innerWidth<820;Mu.foca(x+(p?1.6:0),z+(p?2.6:0),/^\d/.test(id)?27:32)}
}
export function fecha(){lugar=null;escolhe=null;folha.hidden=true;jogo.classList.remove('aberto');document.querySelectorAll('nav [aria-current=true]').forEach(b=>b.setAttribute('aria-current',false))}
export const aberto=()=>lugar;
const centro=id=>id==='A'?[8,-11]:id==='T'?[-16,0]:id==='E'?[-17,15]:id[0]==='L'?[-5,LINHAS[+id[1]].z]:/^\d/.test(id)?[ETAPAS[+id[2]].x,LINHAS[+id[0]].z]:[(SALAS[id].x0+SALAS[id].x1)/2,(SALAS[id].z0+SALAS[id].z1)/2];
const telaAndar=()=>ANDARES[S.and]?`<p class="sub">${S.and===1?'Três linhas novas, Laboratório e Forja.':'Três linhas novas e a Sala de troféus.'}</p>`+lin('Construir o '+ANDARES[S.and].nome,'A equipe sobe de elevador',compra('an',ANDARES[S.and].custo)):'<p class="sub">Todos os andares estão prontos.</p>';
export function pinta(ja){
  if(!lugar||aper&&!ja||lugar==='ajustes'&&!ja)return;
  const L=/^L\d/.test(lugar)?+lugar[1]:-1,h=PAG[lugar]?PAG[lugar]():lugar==='A'?telaAndar():lugar==='T'||lugar==='E'?telaCad(lugar):L>=0?`<p class="sub">Uma esteira nova, com prensa e embalagem já funcionando. Fabrica ${LINHAS[L].item.toLowerCase()}.</p>${Q.podeLinha(L)?lin('Montar a linha','Chegam 2 operadores',compra('l:'+L,LINHAS[L].custo)):'<p class="sub">Abra primeiro a linha anterior.</p>'}`:/^\d/.test(lugar)?telaMaq(+lugar[0],+lugar[2]):telaSala(lugar);
  if(h===ult)return;const f=document.activeElement,k=f&&corpo.contains(f)&&f.dataset.a;corpo.innerHTML=h;ult=h;if(k){const b=corpo.querySelector(`[data-a="${k}"]`);b&&b.focus({preventScroll:true})}
}
let zerou=0;
const rec=t=>{const e=$('#rec');e?poe(e,t):avisa(t)};
/* gasto de gemas pede confirmação, a menos que você desligue nos ajustes */
const comGema=(c,t,f)=>S.opts.confirmGemSpend?confirma('Gastar '+c+' gemas?',t,'Gastar',f):f();
async function copia(t,oque){const x=$('#cod');if(x)x.value=t;try{await navigator.clipboard.writeText(t);rec(oque+' copiado')}catch(e){if(x)x.select();rec('Copie o texto do campo acima')}}
/* mostra o que tem no save antes de trocar */
export async function oferece(t){
  const r=await desempacota(t),n=r.json&&Q.decodifica(r.json);if(!n)return rec(r.erro||'Esse código não é deste jogo');
  confirma('Abrir este save?',`${CIDADES[n.cid].nome}, ${din(n.din)}, ${fmt(n.gem)} gemas e ${tempo(n.foi)} de jogo. O jogo atual fica nas cópias automáticas.`,'Abrir',()=>troca(n));
}
function abreBauTela(k){
  const p=Q.abreBau(k);if(!p)return;const m=$('#modal'),j=$('#jan'),raro=p.some(x=>x.t==='ger'&&Q.gInfo(x.id).r>=2);
  j.innerHTML=`<h2>${BAUS[k].nome}</h2><div class="baupic treme" style="--c:${BAUS[k].c}">${bauSvg(k)}</div><div class="pzs"></div><button type="button" class="preco lg cz2">Pular</button>`;m.hidden=false;const b=j.querySelector('button'),pic=j.querySelector('.baupic');b.focus();
  const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;let t,ab=false;
  const mostra=()=>{if(ab)return;ab=true;clearTimeout(t);pic.className='baupic aberto';Q.aviso('premio',{t:'',raro});
    j.querySelector('.pzs').innerHTML=p.map((x,i)=>{const g=x.t==='ger'&&Q.gInfo(x.id),d=`style="--c:${g?RARO[g.r].c:'#5a6780'};animation-delay:${calma?0:i*.12}s"`;return g?`<div class="pz" ${d}>${rosto(x.id)}<div><b>${g.nome}</b><small>${RARO[g.r].nome}${x.novo?', novo!':x.sobe?', subiu de estrela!':', cópia'}</small></div></div>`:`<div class="pz" ${d}>${ic(x.t==='din'?'moeda':x.t==='pq'?'frasco':'fogo','#5a6780')}<div><b>${x.t==='din'?din(x.v):x.t==='pq'?fmt(x.v)+' pontos':REFORCOS.find(r=>r.id===x.id).nome}</b><small>${x.t==='din'?'Dinheiro':x.t==='pq'?'Pesquisa':'Reforço ligado'}</small></div></div>`}).join('');b.className='preco lg';b.textContent='Beleza'};
  t=setTimeout(mostra,calma?0:raro?1500:950);pic.onclick=mostra;b.onclick=()=>{if(!ab)mostra();else{m.hidden=true;pinta(true)}};
}
function faz(a){
  const c=a.split(':')[0],v=a.slice(c.length+1),[i,k]=v.split('.').map(Number);
  if(c==='q'){qtd=isNaN(v)?v:+v;return true}if(c==='ir'){abre(v);return true}if(c==='sub'){const[p,s]=v.split('.');sub[p]=s;corpo.scrollTop=0;return true}
  if(c==='e')return Q.sobeEtapa(i,k,S.lin[i].e[k].l?nQ(S.lin[i].e[k].l,Q.maxNivel(i,k)):1);if(c==='c')return Q.sobeCad(v,nQ(S[v],Q.maxCad(v)));
  if(c==='o')return Q.contrata(i,k);if(c==='v')return Q.sobeVel(+v);if(c==='s')return Q.abreSala(v);if(c==='i')return Q.sobeItem(v);if(c==='an'){if(Q.abreAndar()){fecha();return true}}
  if(c==='l'){if(Q.abreLinha(+v)){fecha();return true}}if(c==='g')return Q.contrataGer(v);if(c==='op'){Q.opera(v);return true}if(c==='h')return Q.habilita(v);if(c==='ht')return Q.habProntas().map(Q.habilita).length;
  if(c==='tg'){escolhe=null;if(v){abre('gerentes');escolhe=v;corpo.scrollTop=0}return true}if(c==='es'){const[s,id]=v.split('.');Q.escala(s,id);escolhe=null;return true}
  if(c==='ut'){const n=Q.uparTudo();avisa(n?`${n} melhorias compradas`:'Nada barato agora');return true}if(c==='au'){S.autoOn=!S.autoOn;return true}
  if(c==='dv'){S.desv=+v;return true}if(c==='pq')return Q.pesquisa(v);if(c==='ar')return Q.compraArv(v);if(c==='rc'){S.rec[v]=S.rec[v]===0?1:0;return true}
  if(c==='mu'){const vai=()=>{const n=Q.muda(+v);if(n){troca(S,true);janela('Cidade nova!',`${CIDADES[+v].nome}: ${CIDADES[+v].txt.toLowerCase()}.`,`+${plural(n,'selo','selos')}`,'Começar')}};S.opts.confirmReset?confirma('Mudar para '+CIDADES[+v].nome+'?',`Dinheiro, máquinas, salas e andares recomeçam. Você ganha ${plural(Q.tokens(),'selo','selos')}.`,'Mudar',vai):vai();return}
  if(c==='ba'){if(Q.comoAbre(v)==='chave')abreBauTela(v);else comGema(BAUS[v].custo,BAUS[v].nome,()=>abreBauTela(v));return}
  if(c==='rf'){const r=REFORCOS.find(r=>r.id===v);comGema(r.custo,`${r.nome} por ${tempo(r.t)}`,()=>{Q.compraReforco(v);pinta(true)});return}if(c==='pu'){const p=PULOS[+v];comGema(p.custo,`Receber ${din(Q.valorPulo(p.h))}`,()=>{Q.pula(+v);pinta(true)});return}
  if(c==='mi')return Q.pegaMissao();if(c==='di')return Q.pegaDiaria(+v);if(c==='se')return Q.pegaSemana();if(c==='cq')return Q.pegaConq(v);if(c==='tudo')return Q.pegaTudo();if(c==='ec')return Q.evCompra(+v);if(c==='em')return Q.evMeta();
  if(c==='op2'){const[o,...r]=v.split('.'),x=r.join('.');S.opts[o]=o==='fpsLimit'?+x:x;aplica();return true}
  if(c==='sv'){salva();rec('Salvo')}if(c==='copia')empacota(Q.codifica()).then(t=>copia(t,'Código'));if(c==='link')empacota(Q.codifica()).then(t=>copia(location.origin+location.pathname+'#save='+t,'Link'));
  if(c==='arq')empacota(Q.codifica()).then(t=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download='brinquedopolis-save.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)});
  if(c==='abrir'){const i=document.createElement('input');i.type='file';i.onchange=async()=>{const f=i.files[0];if(f&&f.size<1e6)oferece(await f.text())};i.click()}
  if(c==='carrega')oferece($('#cod').value);if(c==='cp'){const q=copias()[+v];q&&oferece(q.s)}if(c==='promo'){const r=Q.codigo($('#promo').value);pinta(true);rec(r);avisa(r)}
  if(c==='zera')confirma('Apagar tudo?','Todo o progresso some, inclusive gemas e gerentes.','Continuar',()=>confirma('Tem certeza mesmo?','Não dá para desfazer por aqui. As cópias automáticas continuam em Save.','Apagar tudo',()=>{const o=S.opts,n=Q.novoJogo();n.opts=o;troca(n)}));
}
let troca=()=>{},salva=()=>{};export const aoTrocar=(f,g)=>{troca=(n,mesmo)=>{fecha();f(n,mesmo)};salva=g};
export function aplica(){Mu.qualidade();volumes();jogo.style.setProperty('--ui',S.opts.uiScale)}
/* segurar o botão continua comprando, cada vez mais rápido */
let seg=0,rep=false;
corpo.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=aper=b.dataset.a;rep=false;clearTimeout(seg);let passo=200;if(/^(e|i|v|c|ec|op):/.test(a)){const vai=()=>{if(aper!==a)return;rep=true;if(faz(a)){pinta(true);passo=Math.max(45,passo*.87);seg=setTimeout(vai,passo)}};seg=setTimeout(vai,400)}});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{clearTimeout(seg);setTimeout(()=>{aper=null},0)});
corpo.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(rep){rep=false;return}const a=b.dataset.a;faz(a);if(!/^(copia|carrega|link|arq|abrir|sv|zera|promo|ba|rf|pu|mu|cp)/.test(a))pinta(true)});
corpo.addEventListener('input',e=>{const t=e.target,o=t.dataset.o;if(!o)return;S.opts[o]=t.type==='checkbox'?t.checked:+t.value;if(o==='uiScale'&&e.type==='input')clearTimeout(faz.t),faz.t=setTimeout(aplica,250);else aplica()});
$('#fecha').addEventListener('click',fecha);
document.querySelectorAll('[data-pag]').forEach(b=>b.addEventListener('click',()=>{clique();lugar===b.dataset.pag?fecha():abre(b.dataset.pag)}));

/* ---------- topo, laterais e aviso ---------- */
let cor='';
export function topo(){
  poe($('#din'),din(S.din));const g=Q.gargalo(),fE=Q.efEnergia(),r=$('#renda'),c=fE<1&&fE<.6||g.cor==='vermelho'||R.apagao>0?'vm':fE<1||Q.efMateria()<1||g.k?'am':'vd';poe(r,din(R.renda)+'/s');if(c!==cor)r.className=cor=c;
  poe($('#gem'),fmt(S.gem));const pt=Q.podeMudar();$('#pre').style.setProperty('--p',(pt?Q.progTok():Q.lim(Math.sqrt(S.run/PREST.d)*PREST.k/Q.PMIN,0,1)));poe($('#pre b'),pt?'+'+fmt(Q.tokens()):Math.floor(Math.sqrt(S.run/PREST.d)*PREST.k/Q.PMIN*100)+'%');
  const m=(id,t,ruim)=>{const e=$(id);poe(e.lastElementChild,t);e.classList.toggle('ruim',ruim)};
  m('#cLuz',`${fmt(Q.energiaUsa())}/${fmt(Q.energiaTem())} W`,fE<1||R.apagao>0);m('#cMat',`${Q.materiaUsa()}/${Q.materiaTem()}`,Q.efMateria()<1);m('#cAni',Math.round(R.animo)+'',R.animo<40);m('#cGen',S.gente+'',false);
  const q=Q.missao(),b=$('#missao');b.hidden=!q;if(q){const k=q.ok(S);b.classList.toggle('pronta',k);poe($('#mT'),k?'Missão cumprida!':q.t);poe($('#mP'),k?`Pegar ${din(Q.valorMissao())}`:`${din(Q.valorMissao())} e 10 gemas`)}
  $('[data-pag=metas]').classList.toggle('tem',Q.premiosProntos()>0);$('[data-pag=loja]').classList.toggle('tem',Object.values(S.chaves).some(n=>n>0));$('[data-pag=prestigio]').classList.toggle('tem',pt&&Q.tokens()>=Math.max(10,S.tokT));
  const ev=Q.eventoInfo(),s=ev.on&&Q.evento();$('[data-pag=evento]').classList.toggle('tem',!!(s&&EV_METAS[s.ok]&&s.tot>=EV_METAS[s.ok][0]));$('[data-pag=evento]').hidden=!ev.on;
  const t=$('#turbo');t.disabled=R.turboT>0&&R.turbo<=0;t.classList.toggle('vai',R.turbo>0);poe($('#tT'),R.turbo>0?Math.ceil(R.turbo)+'s':R.turboT>0?`${Math.floor(R.turboT/60)}:${String(Math.ceil(R.turboT%60)%60).padStart(2,'0')}`:'Extra');
  $('#upar').hidden=!Q.pes('upar');const an=$('#andares');if(an.dataset.n!==S.and+'.'+R.ver){an.dataset.n=S.and+'.'+R.ver;an.hidden=S.and<2;an.innerHTML=Array.from({length:S.and},(_,a)=>`<button type="button" data-andar="${a}" aria-pressed="${a===R.ver}" aria-label="${ANDARES[a].nome}">${a?a+'º':'T'}</button>`).reverse().join('')}
  const bf=S.boosts.map(b=>`<span>x${b.m}<small>${tempo(b.t)}</small></span>`).join('')+(R.desc>0?`<span>-50%<small>${tempo(R.desc)}</small></span>`:'')+(R.visita>0?`<span>x1,5<small>${tempo(R.visita)}</small></span>`:''),bu=$('#buffs');if(bu.innerHTML!==bf)bu.innerHTML=bf;
  const e=$('#ev'),x=R.quebra?`${nomeDe(R.quebra.l+'.'+R.quebra.k)} quebrou! Toque nela ${Math.ceil(R.quebra.f)}x`:R.apagao>0?'Apagão! Toque na casa de força':R.drone?'Drone de presente! Toque nele':R.visita>0?'Visita da escola: tudo vale 50% a mais':R.ideia&&R.ideia.id!=null?'Alguém teve uma ideia! Toque em quem está com o anel':'';e.hidden=!x;poe(e,x);e.classList.toggle('mau',!!R.quebra||R.apagao>0);
  const mm=$('#mini');if(mm.offsetParent)Mu.miniMapa(mm);
}
$('#andares').addEventListener('click',e=>{const b=e.target.closest('[data-andar]');if(b){clique();fecha();Mu.verAndar(+b.dataset.andar)}});
$('#missao').addEventListener('click',()=>{const m=Q.missao();if(!m)return;if(m.ok(S))Q.pegaMissao();else{if(m.a==='metas')sub.metas='col';abre(m.a)}});
$('#turbo').addEventListener('click',()=>Q.turbo());export const uparT=()=>{if(Q.pes('upar'))faz('ut')};$('#upar').addEventListener('click',uparT);
/* leva a câmera até o acontecimento, deixando-o abaixo da faixa; se já está lá, resolve */
$('#ev').addEventListener('click',()=>{
  const leva=(a,x,z,f)=>{const ja=R.ver===a;Mu.verAndar(a);const p=Q.lim(x-3.4,-19,19),q=Q.lim(z-4,-16,16);if(ja&&f&&Math.hypot(Mu.vista.x-p,Mu.vista.z-q)<3&&Mu.vista.d<48)f();else Mu.foca(p,q,32)};
  if(R.quebra)leva(LINHAS[R.quebra.l].a,ETAPAS[R.quebra.k].x,LINHAS[R.quebra.l].z,()=>Q.bateQuebra());else if(R.apagao>0)leva(0,-13,9,()=>Q.religa());else if(R.drone)Q.pegaDrone();
  else if(R.visita>0){const p=G.find(p=>p.papel==='guia');p&&leva(0,p.x,p.z)}else if(R.ideia){const p=G.find(p=>p.id===R.ideia.id);p&&leva(p.a,p.x,p.z,()=>Q.pegaIdeia())}
});

/* ---------- balões sobre os lugares ---------- */
const bal=$('#baloes'),B={};let opBal=null;addEventListener('pointerup',()=>{opBal=null});addEventListener('pointercancel',()=>{opBal=null});export const operando=()=>opBal;
const alt=id=>id==='A'?[8,4.3,-13]:id==='T'?[XF,2.1,1]:id==='E'?[XF+.6,3.7-R.ver*ALT,17]:id[0]==='L'?[-5,1.8,LINHAS[+id[1]].z]:/^\d/.test(id)?[ETAPAS[+id[2]].x,S.lin[+id[0]].e[+id[2]].l?6.1:2,LINHAS[+id[0]].z]:(c=>[c[0],S.sala[id]?2.2:2,c[1]])(centro(id));
function balao(k,tipo,txt,pos,id=k){
  let b=B[k];if(!b){b=B[k]=document.createElement('button');b.type='button';b.addEventListener('pointerdown',()=>{if(b.dataset.t.startsWith('opera'))opBal=b._id});b.addEventListener('click',()=>{const t=b.dataset.t;if(t==='quebra')Q.bateQuebra();else if(t==='luz')Q.religa();else if(t==='grana')Q.pegaCaixinha();else if(t==='drone')Q.pegaDrone();else if(t.startsWith('opera'))Q.opera(b._id);else abre(b._id)});bal.append(b)}
  b._id=id;if(b.dataset.t!==tipo){b.dataset.t=tipo;b.className='bal '+tipo}if(b._x!==txt){b._x=txt;b.innerHTML=txt;b.setAttribute('aria-label',(/^(quebra|luz|grana|drone|opera)/.test(tipo)?'':nomeDe(id)+' ')+txt.replace(/<[^>]*>/g,' '))}
  const[x,y,ok]=Mu.projeta(...pos);b.style.display=ok?'':'none';if(ok)b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;b._v=1;
}
const SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V6M5 12l7-7 7 7"/></svg>';
export function baloes(){
  for(const k in B)B[k]._v=0;const longe=Mu.vista.d>(innerWidth<innerHeight?88:66),g=Q.gargalo();
  for(const id of TODOS(R.ver)){
    const maq=/^\d/.test(id),q=R.quebra,cad=id==='T'||id==='E';
    if(maq&&q&&id===q.l+'.'+q.k){balao(id,'quebra','Consertar',alt(id));continue}
    if(id==='energia'&&R.apagao>0){balao(id,'luz','Religar',alt(id));continue}
    const c=custoMin(id);
    if(cad){const s=!S.posto[id];if(g.k===id)balao(id,'gar '+g.cor,`${CADEIA[id].nome}<b>${g.cor==='vermelho'?'Travando!':'Elo fraco'}</b>`,alt(id));else if(!longe&&S.din>=c*1.5&&id!==lugar)balao(id,'sobe',SETA,alt(id));
      if(s)balao('o'+id,'opera'+(R.ajuda[id]>0?' vai':''),ico('mao')+'Operar',id==='T'?[XF,1.2,6]:[XF+4,2.4-R.ver*ALT,17.5],id);continue}
    if(novoLugar(id)){if(c<Math.max(S.total*4,400)&&c<Infinity)balao(id,S.din>=c?'novo pode':'novo',`${id==='A'?ANDARES[S.and].nome:id[0]==='L'?LINHAS[+id[1]].nome:maq?ETAPAS[+id[2]].nome:SALAS[id].nome}<b>${din(c)}</b>`,alt(id))}
    else if(!longe&&id!==lugar&&S.din>=c*(maq?1.5:1)&&(!maq||S.total<1e4||S.din>=Q.custoNivel(+id[0],+id[2],Q.proxMarco(S.lin[+id[0]].e[+id[2]].l)-S.lin[+id[0]].e[+id[2]].l)))balao(id,'sobe'+(maq&&S.total>=1e4?' ouro':''),SETA,alt(id));
  }
  for(let i=R.ver*3;i<R.ver*3+3;i++)if(S.lin[i].on&&!S.posto['L'+i])balao('oL'+i,'opera'+(R.ajuda['L'+i]>0?' vai':''),ico('mao')+'Operar',[3.4,2.2,LINHAS[i].z+1.6],'L'+i);
  if(R.caixinha>0)balao('grana','grana',`Caixinha<b>${din(R.caixinha)}</b>`,[-14.6,1.8-R.ver*ALT,14.9]);
  for(const k in B)if(!B[k]._v&&B[k].style.display!=='none')B[k].style.display='none';
}
/* dinheiro subindo do caminhão, somado para não virar chuva de número */
let desde=0;
export function voa(txt,x,y,z,cl=''){if(!S.opts.floatingNumbers)return;const[a,b,ok]=Mu.projeta(x,y,z);if(!ok)return;const d=document.createElement('div');d.className='voa '+cl;d.textContent=txt;d.style.left=a+'px';d.style.top=b+'px';$('#voos').append(d);setTimeout(()=>d.remove(),1300)}
export function vendas(){const t=performance.now();if(t-desde<1500||!(R.renda>0))return;voa('+'+din(R.renda*Math.min(3,(t-desde)/1e3)),XF+Math.random()*2-1,2.6-R.ver*ALT,15.4);desde=t}
export function avisa(t){if(!t)return;const c=$('#avisos');if([...c.children].some(x=>x.textContent===t))return;const d=document.createElement('div');d.textContent=t;c.append(d);while(c.children.length>2)c.firstChild.remove();setTimeout(()=>d.remove(),3800)}
const vib=n=>{if(S.opts.vibration&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
Q.ouvintes.push((n,d)=>{
  const y=-R.ver*ALT;
  if(n==='caixinha')voa('+'+din(d.v),-14.6,2+y,14.9,'g');if(n==='raro'){vib([20,30,40]);avisa(d.k>=0?`${COLECAO[d.k][0]} entrou na coleção! +6% em tudo`:`Brinquedo dourado! +${din(d.v)} e 3 gemas`)}
  if(n==='ideia'){avisa(`Boa ideia! Economizou ${din(d.v)}`);vib(20)}if(n==='missao'){avisa(`Missão cumprida: +${din(d.v)} e ${d.g} gemas`);vib(30)}if(n==='bate')vib(15);if(n==='premio')avisa(d.t);
  if(n==='drone'){vib([20,30]);avisa('Presente do drone: '+({din:()=>din(d.v),gema:()=>d.v+' gemas',boost:()=>'renda em dobro por 2 minutos',chave:()=>'1 chave de Ferro'})[d.t]())}
  if(n==='premiada')voa(`Venda premiada x${d.m}! +${din(d.v)}`,XF+2,4+y,15,'g');if(n==='pulo')avisa(`+${din(d.v)} de ${d.h} h de produção`);
  if(n==='consertou'&&d.v&&LINHAS[d.l].a===R.ver)voa('+'+din(d.v),ETAPAS[d.k].x,4,LINHAS[d.l].z,'g');if(n==='luz'&&d.v)avisa(`Luz de volta! +${din(d.v)}`);
  if(n==='semlugar')avisa(d.s==='refeit'?'Refeitório cheio: faltam mesas':'Sala de descanso cheia: faltam sofás');
  if(n==='marco'){vib(20);avisa(d.cad?`${CADEIA[d.cad].nome}: marco ${Q.antMarco(S[d.cad])} alcançado!`:`${nomeDe(d.i+'.'+d.k)}: marco ${Q.antMarco(S.lin[d.i].e[d.k].l)} alcançado!`)}
  if(n==='sala')avisa(/^(Forja|Oficina|Sala|Casa)/.test(SALAS[d.s].nome)?SALAS[d.s].nome+' pronta':SALAS[d.s].nome+' pronto');if(n==='andar')avisa(ANDARES[d.a].nome+' pronto! Troque de andar ao lado');if(n==='contratou')avisa('Contratado! Já está chegando pela portaria');
  if(n==='habil')avisa(`${Q.gInfo(S.posto[d.s]).nome}: ${HAB[Q.gInfo(S.posto[d.s]).h].nome}!`);if(n==='gerente'&&S.posto[d.s]==='nov')avisa(`${nomeSetor(d.s)} agora anda sozinho`);
});
let volta=null;
function mostra(html){const m=$('#modal');if(m.hidden)volta=document.activeElement;$('#jan').innerHTML=html;m.hidden=false;$('#jan button').focus()}
export const fechaJan=()=>{$('#modal').hidden=true;volta&&volta.isConnected&&volta.focus({preventScroll:true})};
export function janela(t,p,g,b='Recolher'){mostra(`<h2>${t}</h2><p>${p}</p>${g?`<div class="grande">${g}</div>`:''}<button type="button" class="preco lg">${b}</button>`);$('#jan button').onclick=fechaJan}
export function confirma(t,p,b,f){mostra(`<h2>${t}</h2><p>${p}</p><div class="dois"><button type="button" class="preco cz2">Agora não</button><button type="button" class="preco">${b}</button></div>`);const[n,s]=$('#jan').querySelectorAll('button');n.onclick=fechaJan;s.onclick=()=>{fechaJan();f()}}
$('#modal').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const b=[...$('#jan').querySelectorAll('button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()});
