/* Painéis, balões e janelas por cima da cena. */
import{SALAS,ETAPAS,FASES,NEC,CHECKIN,BLOCOS,MOBILIA,EQUIP,TRILHAS,GUARDA,FORCAS,PROGRAMAS,CELAS,etapasDa,cela}from'./dados.js';
import*as Q from'./regras.js';import{S,R,din,fmt}from'./regras.js';
import{vis}from'./gente.js';import*as Mu from'./mundo.js';import{volumes,clique}from'./som.js';import{ico}from'./icones.js';import{empacota,desempacota}from'./codigo.js';
export const $=s=>document.querySelector(s);
const folha=$('#folha'),corpo=$('#corpo'),jogo=$('#jogo');
let lugar=null,qtd=1,ult='',aper=null,sub='som';
const poe=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const pct=v=>Math.round(v*100)+'%',plural=(n,a,b)=>`${fmt(n)} ${n===1?a:b}`,seg=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:v<100?1:0})+'s';
export const tempo=s=>s<60?Math.ceil(s)+'s':s<3600?Math.floor(s/60)+'min'+(s<600&&s%60>=1?' '+Math.floor(s%60)+'s':''):s<172800?Math.floor(s/3600)+'h'+(s%3600>=60?' '+Math.floor(s%3600/60)+'min':''):Math.floor(s/86400)+' dias';
/* verde: dá para comprar. dourado: a compra chega num marco. cinza: falta dinheiro, com o tempo que falta */
const bt=(a,t,ok,c='')=>`<button type="button" class="preco ${c}" data-a="${a}" ${ok?'':'disabled'}>${t}</button>`;
const compra=(a,c,sub='',marco)=>{const ok=S.din>=c,f=(c-S.din)/R.renda;return bt(a,din(c)+(ok?sub?`<small>${sub}</small>`:'':`<small>${R.renda>0&&f<360000?'~'+tempo(f):'Falta dinheiro'}</small>`),ok,marco&&ok?'marco':'')};
const barra=(k,c='')=>`<div class="barra ${c}"><u style="width:${(Q.lim(k,0,1)*100).toFixed(0)}%"></u></div>`;
const lin=(t,s,b='',ex='',i='')=>`<div class="it ${i?'ci':''}">${i}<div><b>${t}</b>${s?`<small>${s}</small>`:''}${ex}</div>${b}</div>`;
const ic=(k,c='#2f8fe0')=>`<span class="ic" style="--c:${c}">${ico(k)}</span>`;
const nv=t=>`<span class="nv">${t}</span>`,ok=t=>`<span class="ok">${t}</span>`;
/* antes e depois, lado a lado: é a conta que a pessoa faz para decidir */
const muda=(a,b)=>`<em>${a}</em>${b!=null&&b!==a?`<i>${ico('seta')}</i><strong>${b}</strong>`:''}`;
const efeito=o=>`<div class="ef">${o.map(([t,a,b])=>`<span>${t}<br>${muda(a,b)}</span>`).join('')}</div>`;
const seletor=()=>`<div class="qtd" role="group" aria-label="Quantidade">${[[1,'x1'],[10,'x10'],['marco','Marco'],['max','Máx']].map(([v,t])=>`<button type="button" data-a="q:${v}" aria-pressed="${qtd===v}">${t}</button>`).join('')}</div>`;
const nQ=e=>{const n=S.et[e].n;return qtd==='max'?Math.max(1,Q.maxEtapa(e)):qtd==='marco'?Q.proxMarco(n)-n:qtd};

/* ---------- lugares ---------- */
function etapa(e){
  const d=ETAPAS[e],x=S.et[e],n=nQ(e),m=Q.proxMarco(x.n),de=Q.antMarco(x.n),marca=Q.MARCOS_ATE(x.n),cv=Q.custoVaga(e),f=R.fila[e].length;
  return`<div class="tt">${d.nome} ${nv('nível '+x.n)}${f>1?`<span class="fl">${f} na fila</span>`:''}</div>`+
  lin(`<span class="sr">${d.nome}</span>`,'',compra('n:'+e,Q.custoEtapa(e,n),`+${n} ${n>1?'níveis':'nível'}`,marca&&x.n+n>=m),efeito([['Ganho por preso',din(Q.valor(e)),din(Q.valor(e,x.n+n))],['Espera',seg(Q.demora(e)),seg(Q.demora(e,x.n+n))]])+barra((x.n-de)/(m-de))+(marca?`<small>No nível ${m}, o ganho dobra</small>`:''))+
  lin(d.vaga,`Atende ${plural(x.v,'preso','presos')} por vez${x.v<d.vm?`, passa a ${x.v+1}`:''}`,cv===Infinity?ok('Completo'):compra('v:'+e,cv));
}
const medida=k=>{const u=Q.usa(k),o=Q.oferta(k),f=FORCAS[k];return`<div class="med ${o<u?'falta':''}"><b>${k==='agua'?'Água':'Energia'}</b><span>usa ${fmt(u)} de ${fmt(o)} ${f.un}</span>${barra(u/o)}${o<u?`<small>Está faltando: as etapas andam a ${pct(Q.anda(k))} da velocidade</small>`:''}</div>`};
function telaSala(s){
  const d=SALAS[s];let h=`<p class="sub">${d.txt}</p>`;
  if(s==='guarda')return h+telaGuarda();if(FORCAS[s])return h+medida(s)+lin(`${FORCAS[s].nome} ${nv('nível '+S[s])}`,'',compra('f:'+s,Q.custoForca(s)),efeito([['Capacidade',fmt(Q.oferta(s))+' '+FORCAS[s].un,fmt(Q.oferta(s,S[s]+1))+' '+FORCAS[s].un]]));
  if(!Q.temSala(s)){const e=ETAPAS[s];return h+lin('Construir',`Paga ${din(e.v*Q.geral())} por preso atendido`,compra('a:'+s,Q.custoAla(s)),e.n&&e.n.lazer>20?'<small>Também melhora o lazer da turma</small>':'')}
  h+=seletor()+etapasDa(s).map(etapa).join('');
  if(s==='oficina')h+=`<div class="med"><b>Encomenda</b><span>${S.enc} de ${Q.ENC} banquinhos</span>${barra(S.enc/Q.ENC)}<small>O caminhão paga ${din(Q.valorEnc())} quando completar</small></div>`;
  if(s==='recep')h+=`<p class="sub">Cada guarda a mais deixa o check-in 5% mais rápido.</p>`;return h;
}
function telaBloco(b){
  const d=BLOCOS[b],q=S.bl[b];if(!q.on)return Q.podeBloco(b)?`<p class="sub">Mais 8 celas, com diária maior. A primeira já vem pronta.</p>`+lin('Abrir '+d.nome,'',compra('b:'+b,d.c)):`<p class="sub">Complete as 8 celas do ${BLOCOS[b-1].nome} para abrir este.</p>`;
  const tem=Math.min(8,S.celas-b*8),ocup=S.presos.filter(p=>p.cela>>3===b).length,x=Q.somaMob(b);let h=`<p class="sub"><b>${ocup}</b> de <b>${tem}</b> ${tem===1?'cela ocupada':'celas ocupadas'}.</p>`;
  h+=lin('Mais uma cela',tem<8?`${tem} de 8 prontas`:'',tem<8?compra('c:',Q.custoCela()):ok('Completo'),'',ic('cela',d.cor));
  h+=`<h3>Mobília das celas</h3>`;const falta=MOBILIA.some(m=>q[m.id]<m.nv.length-1);
  if(falta)h+=efeito([['Diária por preso',din(Q.valorCela(b)),din(Q.valorCela(b,x+1))],['Tempo de sono',seg(Q.tempoSono(b)),seg(Q.tempoSono(b,x+1))]]);else h+=efeito([['Diária por preso',din(Q.valorCela(b))],['Tempo de sono',seg(Q.tempoSono(b))]]);
  return h+MOBILIA.map(m=>{const n=q[m.id],p=m.nv[n+1];return lin(m.nome,p?`${m.nv[n]}. Próximo: <b>${p.toLowerCase().replace('tv','TV')}</b>`:m.nv[n],p?compra(`m:${b}.${m.id}`,Q.custoMob(b,m.id)):ok('Completo'),'',ic(m.id,d.cor))}).join('');
}
const NIVEL=f=>f>=75?'Sob controle':f>=50?'Dando conta':'Pouca guarda';
function telaGuarda(){
  const f=Q.segura(),e=EQUIP[S.eq],p=EQUIP[S.eq+1],F=o=>fmt(Q.forca(...o)*10);
  let h=`<div class="med ${f<40?'falta':''}"><b>${NIVEL(f)}</b><span>força ${F([])}</span>${barra(f/100)}<small>A força resolve briga, túnel, fuga e rebelião mais rápido</small></div>`;
  h+=lin(`Contratar guarda ${nv(S.g+' de '+GUARDA.max)}`,'',Q.custoG()===Infinity?ok('Completo'):compra('gc:',Q.custoG()),S.g<GUARDA.max?efeito([['Força',F([]),F([S.g+1])]]):'',ic('equipe','#33529c'));
  h+=lin(`Treino ${nv(S.tr+' de '+GUARDA.tm)}`,'',Q.custoTr()===Infinity?ok('Completo'):compra('gt:',Q.custoTr()),S.tr<GUARDA.tm?efeito([['Força',F([]),F([S.g,S.tr+1])]]):'',ic('alvo','#e8425a'));
  h+='<h3>Equipamento</h3>'+lin(p?p.nome:e.nome,p?`${p.txt}. Hoje: ${e.nome.toLowerCase()}`:'O melhor que existe',p?compra('ge:',p.c):ok('Completo'),p?efeito([['Força',F([]),F([S.g,S.tr,S.eq+1])]]):'',ic('escudo','#c9973a'));
  for(const k in TRILHAS){const t=TRILHAS[k],n=S.gr[k];if(S.eq<1)break;h+=lin(`${t.nome} ${nv(n+' de '+t.max)}`,t.txt(Math.min(t.max,n+1)),n>=t.max?ok('Completo'):compra('gr:'+k,Q.custoGr(k)),'',ic(k==='radio'?'radar':k,'#5b6472'))}
  if(R.ten>=1||S.cont.solto){const t=R.ten;h+=`<div class="med ${t>=Q.RESMUNGO?'falta':''} mt"><b>Tensão</b><span>${Math.round(t)} de 100</span>${barra(t/100)}<small>${t>=Q.RESMUNGO?'A turma está resmungando. Melhore as necessidades mais baixas em Presos.':'Só há rebelião se passar de '+Q.LIMITE}</small></div>`}return h;
}
function telaBus(){const b=R.bus;return`<p class="sub">${b.e==='longe'?`Chega em <b>${tempo(b.t)}</b>.`:'Está na porta agora.'} ${Q.livres()>0?`Você tem <b>${plural(Q.livres(),'cela livre','celas livres')}</b>.`:S.celas>=CELAS?'A prisão está lotada. Ele volta quando alguém sair.':'<b class="mal">Sem cela livre</b>: quem chegar vai voltar.'}</p>`+lin(`Ônibus ${nv('nível '+S.bus)}`,'',Q.custoBus()===Infinity?ok('Completo'):compra('o:',Q.custoBus()),efeito([['Traz até',Q.busN()+'',Q.custoBus()===Infinity?null:Q.busN(S.bus+1)+''],['A cada',seg(Q.busT()),Q.custoBus()===Infinity?null:seg(Q.busT(S.bus+1))]]),ic('onibus','#e07a3a'))+(Q.livres()<1&&Q.podeCela()?lin('Mais uma cela','Para receber mais gente',compra('c:',Q.custoCela()),'',ic('cela')):'')}

/* ---------- presos ---------- */
const CORN=v=>v<30?'baixo':v<55?'medio':'bom';
const mediaNec=k=>S.presos.length?S.presos.reduce((a,p)=>a+p.nec[k],0)/S.presos.length:0;
const COMO={fome:'comida',hig:'banho',sono:'b0',lazer:'patio',seg:'guarda'};
function rosto(p){const pele=['#ffd9b8','#f0bd93','#d99a6a','#b87447','#8d5430','#633a20'][p.ap[0]],cab=['#1d1310','#3a2214','#6d3c1c','#a8692c','#d9a441','#9a9592','#b3342b'][p.ap[1]];return`<svg class="rosto" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="#cfd9e8" stroke="none"/><path d="M8 48c0-14 32-14 32 0z" fill="${p.ck?'#4a86c8':'#ff8a2b'}" stroke="none"/><rect x="14" y="12" width="20" height="21" rx="8" fill="${pele}" stroke="none"/><path d="${p.ap[2]===1?'M12 28V16c2-10 22-10 24 0v12l-4-9H16z':'M12 19c-1-14 25-14 24 0-5-6-19-6-24 0z'}" fill="${cab}" stroke="none"/><circle cx="20.5" cy="24" r="1.7" fill="#1b2a4a" stroke="none"/><circle cx="27.5" cy="24" r="1.7" fill="#1b2a4a" stroke="none"/><path d="M21 ${p.bem<45?'30c2-1.5 4-1.5 6 0':'28c2 1.5 4 1.5 6 0'}" fill="none" stroke="#1b2a4a" stroke-width="1.5"/></svg>`}
function telaPresos(){
  if(!S.presos.length)return'<p class="sub">Ninguém por aqui ainda. O ônibus já vem.</p>';
  let h=`<p class="sub">Preso bem cuidado paga mais, briga menos e sai reabilitado.</p>`+Object.keys(NEC).map(k=>{const v=mediaNec(k);return`<button type="button" class="nec" data-a="ir:${k==='lazer'&&Q.tem('quadra')?'quadra':COMO[k]}"><b>${NEC[k]}</b>${barra(v/100,CORN(v))}<span>${v<55?'Melhorar':Math.round(v)}</span></button>`}).join('');
  return h+`<h3>${plural(S.presos.length,'preso','presos')}</h3>`+[...S.presos].sort((a,b)=>a.pena-b.pena).map(p=>lin(p.nome,p.ck?'Fazendo o check-in':`Sai em ${plural(p.pena,'dia','dias')}. Reabilitação ${Math.floor(p.reab)}%`,bt('p:'+p.id,'Ver',true,'cz2'),'',rosto(p))).join('');
}
function telaPreso(id){const p=S.presos.find(p=>p.id===id);if(!p)return'<p class="sub">Já foi embora.</p>';
  return`<div class="ficha">${rosto(p)}<div><small>Motivo</small><b>${p.crime}</b></div></div>`+(p.ck?'<p class="sub">Ainda está no check-in.</p>':`<div class="med"><b>Reabilitação</b><span>${Math.floor(p.reab)}%</span>${barra(p.reab/100,'bom')}<small>Sai em ${plural(p.pena,'dia','dias')}. Com ${Q.REAB}% ou mais, rende ${din(Q.bonusSaida())} e estrela</small></div>`)+Object.keys(NEC).map(k=>`<div class="nec"><b>${NEC[k]}</b>${barra(p.nec[k]/100,CORN(p.nec[k]))}<span>${Math.round(p.nec[k])}</span></div>`).join('')}
const telaProg=()=>`<div class="saldo">${ico('estrela')}<b>${fmt(S.est)}</b> estrelas</div><p class="sub">Cada preso reabilitado deixa uma estrela. Muito bem cuidado, deixa duas.</p>`+PROGRAMAS.map(p=>{const n=Q.pg(p.id),c=Q.custoPg(p.id);return lin(`${p.nome} ${p.max>1?nv(n+' de '+p.max):''}`,p.txt(Math.min(p.max,n+1)),n>=p.max?ok(p.max>1?'Completo':'Feito'):bt('pg:'+p.id,`${ico('estrela')}${c}<small>${S.est>=c?'Comprar':'Faltam '+(c-S.est)}</small>`,S.est>=c,'es'),'',ic(p.ic,'#7d55c8'))}).join('');

/* ---------- lista ---------- */
const nomeDe=id=>id==='bus'?'Ônibus':/^b\d$/.test(id)?BLOCOS[+id[1]].nome:SALAS[id]?SALAS[id].nome:'';
/* a ala só aparece quando está perto de caber no bolso: menos coisa na tela no começo */
export const perto=c=>S.din>=c||c<Math.max(S.total*3,300);
function telaLista(){
  const m={};for(const c of Q.compras()){if(c.novo&&!perto(c.c))continue;const a=m[c.id];if(!a||c.c<a.c)m[c.id]=c}
  let h='<p class="sub">Do mais barato para o mais caro. Também dá para tocar direto no lugar.</p>';if(Q.pg('upar'))h+=bt('ut','Comprar tudo que está barato',true,'lg');
  return h+Object.values(m).sort((a,b)=>a.c-b.c).map(c=>lin(nomeDe(c.id),c.novo?'Construir':'Melhorar',bt('ir:'+c.id,`${din(c.c)}<small>Ver</small>`,true,S.din>=c.c?'':'cz2'))).join('')+`<div class="est"><span>Dias de prisão</span><b>${fmt(S.dias)}</b></div><div class="est"><span>Reabilitados</span><b>${fmt(S.cont.reab||0)}</b></div>`;
}
/* ---------- ajustes ---------- */
let copias=()=>[];export const poeCopias=f=>{copias=f};
const faixa=(o,t)=>`<label>${t}<input type="range" min="0" max="1" step=".05" value="${S.opts[o]}" data-o="${o}"></label>`,chk=(o,t)=>`<label class="cxl">${t}<input type="checkbox" data-o="${o}" ${S.opts[o]?'checked':''}></label>`;
const opc=(o,t,l)=>`<div class="opc"><span>${t}</span><div class="qtd">${l.map(([v,n])=>`<button type="button" data-a="op:${o}.${v}" aria-pressed="${String(S.opts[o])===String(v)}">${n}</button>`).join('')}</div></div>`;
function telaAjustes(){
  let h=`<div class="abas" role="group">${[['som','Som'],['ver','Visual'],['save','Save']].map(([k,t])=>`<button type="button" data-a="su:${k}" aria-pressed="${sub===k}">${t}</button>`).join('')}</div>`;
  if(sub==='som')return h+faixa('masterVolume','Geral')+faixa('musicVolume','Música')+faixa('sfxVolume','Efeitos')+chk('vibration','Vibrar');
  if(sub==='ver')return h+opc('quality','Qualidade',[['auto','Auto'],['low','Baixa'],['medium','Média'],['high','Alta']])+opc('fpsLimit','Quadros por segundo',[[30,'30'],[60,'60']])+opc('notation','Números',[['suffix','1,5 mi'],['letters','1,5M'],['scientific','1,50e6']])+chk('floatingNumbers','Dinheiro subindo na tela')+chk('batterySaver','Economizar bateria')+`<label>Tamanho<input type="range" min=".85" max="1.2" step=".05" value="${S.opts.uiScale}" data-o="uiScale"></label>`;
  const c=copias();return h+`<p class="sub">O jogo salva sozinho neste aparelho. Para levar para outro, copie o código.</p><div class="dois">${bt('copia','Copiar código',true,'az')}${bt('link','Copiar link',true,'az')}</div><textarea id="cod" aria-label="Código do save" placeholder="Cole um código aqui" spellcheck="false"></textarea>${bt('carrega','Carregar o código',true,'lg cz2')}`+(c.length?'<h3>Cópias automáticas</h3>'+c.map((q,i)=>lin('Há '+tempo((Date.now()-q.t)/1000),'',bt('cp:'+i,'Voltar',true,'cz2'))).join(''):'')+`<h3>Recomeçar</h3>${bt('zera','Apagar tudo',true,'vm lg')}`;
}

/* ---------- abrir, pintar, comprar ---------- */
const TIT={lista:'Melhorias',presos:'Presos',programas:'Programas',ajustes:'Ajustes',bus:'Ônibus'};
const conteudo=()=>typeof lugar==='number'?telaPreso(lugar):lugar==='lista'?telaLista():lugar==='presos'?telaPresos():lugar==='programas'?telaProg():lugar==='ajustes'?telaAjustes():lugar==='bus'?telaBus():/^b\d$/.test(lugar)?telaBloco(+lugar[1]):telaSala(lugar);
export const aberto=()=>lugar;
export function abre(id,vai=true){
  lugar=id;ult='';folha.hidden=false;jogo.classList.add('aberto');const pr=typeof id==='number'&&S.presos.find(p=>p.id===id);
  poe($('#tit'),pr?pr.nome:TIT[id]||nomeDe(id));corpo.scrollTop=0;pinta(true);
  document.querySelectorAll('nav [data-pag]').forEach(b=>b.setAttribute('aria-current',b.dataset.pag===id));
  const l=id==='bus'||SALAS[id]||/^b\d$/.test(id);Mu.escolhido(l&&id!=='bus'?id:null);if(l&&vai)Mu.foca(...Mu.centro(id),37,true);if(pr&&vai){const v=vis(pr);v&&Mu.foca(v.x,v.z,24,true)}
}
export function fecha(){if(!lugar)return;lugar=null;folha.hidden=true;jogo.classList.remove('aberto');Mu.escolhido(null);document.querySelectorAll('nav [data-pag]').forEach(b=>b.setAttribute('aria-current',false))}
export function pinta(ja){if(!lugar||(!ja&&(aper||lugar==='ajustes'&&corpo.contains(document.activeElement))))return;const h=conteudo();if(h===ult)return;ult=h;const f=corpo.contains(document.activeElement)&&document.activeElement.dataset.a,y=corpo.scrollTop;corpo.innerHTML=h;corpo.scrollTop=y;if(f){const e=corpo.querySelector(`[data-a="${CSS.escape(f)}"]`);e&&e.focus({preventScroll:true})}}
const copia=async(t,q)=>{try{await navigator.clipboard.writeText(t);avisa(q+' copiado')}catch(e){const c=$('#cod');if(c){c.value=t;c.focus();c.select()}avisa('Copie o texto que apareceu na caixa')}};
export async function oferece(t){const j=await desempacota(t||''),n=j.json&&Q.decodifica(j.json);if(!n){avisa(j.erro||'Esse código não é deste jogo');return}confirma('Carregar este jogo?',`Tem ${din(n.din)}, ${n.celas} celas e ${plural(n.dias,'dia','dias')} de prisão. O jogo de agora fica guardado nas cópias automáticas.`,'Carregar',()=>troca(n))}
function faz(a){
  const i=a.indexOf(':'),c=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1);
  if(c==='q'){qtd=/^\d+$/.test(v)?+v:v;return true}if(c==='n')return Q.sobe(v,nQ(v));if(c==='v')return Q.maisVaga(v);if(c==='a')return Q.abreAla(v);if(c==='b')return Q.abreBloco(+v);if(c==='c')return Q.maisCela();if(c==='m'){const[b,m]=v.split('.');return Q.mobilia(+b,m)}
  if(c==='gc')return Q.contrata();if(c==='gt')return Q.treina();if(c==='ge')return Q.equipa();if(c==='gr')return Q.trilha(v);if(c==='f')return Q.maisForca(v);if(c==='o')return Q.maisBus();if(c==='pg')return Q.programa(v);
  if(c==='ir'){abre(v);return true}if(c==='p'){abre(+v);return true}if(c==='ut'){upar();return true}if(c==='su'){sub=v;corpo.scrollTop=0;return true}
  if(c==='op'){const[o,...r]=v.split('.'),x=r.join('.');S.opts[o]=o==='fpsLimit'?+x:x;aplica();return true}
  if(c==='copia')empacota(Q.codifica()).then(t=>copia(t,'Código'));if(c==='link')empacota(Q.codifica()).then(t=>copia(location.origin+location.pathname+'#save='+t,'Link'));
  if(c==='carrega')oferece($('#cod').value);if(c==='cp'){const q=copias()[+v];q&&oferece(q.s)}
  if(c==='zera')confirma('Apagar tudo?','A prisão volta para o primeiro dia. O jogo de agora fica guardado em Cópias automáticas.','Apagar tudo',()=>{const o=S.opts,n=Q.novoJogo();n.opts=o;troca(n)});
}
let troca=()=>{};export const aoTrocar=f=>{troca=n=>{fecha();f(n)}};
export function aplica(){Mu.qualidade();volumes();jogo.style.setProperty('--ui',S.opts.uiScale)}
export const upar=()=>{if(!Q.pg('upar'))return;const n=Q.uparTudo();avisa(n?plural(n,'melhoria comprada','melhorias compradas'):'Nada barato agora')};
/* segurar o botão continua comprando, cada vez mais rápido */
let sg=0,rep=false;
corpo.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=aper=b.dataset.a;rep=false;clearTimeout(sg);let p=200;if(/^(n|v|c|gc|gt|f|o):/.test(a)){const vai=()=>{if(aper!==a)return;rep=true;if(faz(a)){pinta(true);p=Math.max(45,p*.87);sg=setTimeout(vai,p)}};sg=setTimeout(vai,400)}});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{clearTimeout(sg);setTimeout(()=>{aper=null},0)});
corpo.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(rep){rep=false;return}const a=b.dataset.a;clique();faz(a);if(!/^(copia|link|carrega|zera|cp)/.test(a))pinta(true)});
corpo.addEventListener('input',e=>{const t=e.target,o=t.dataset.o;if(!o)return;S.opts[o]=t.type==='checkbox'?t.checked:+t.value;clearTimeout(faz.t);faz.t=setTimeout(aplica,o==='uiScale'?250:30)});
$('#fecha').addEventListener('click',fecha);
document.querySelectorAll('[data-pag]').forEach(b=>b.addEventListener('click',()=>{clique();lugar===b.dataset.pag?fecha():abre(b.dataset.pag)}));

/* ---------- topo e laterais ---------- */
const FI={acordar:'sino',banho:'gota',comida:'comida',trabalho:'chave',sol:'sol',visita:'equipe',dormir:'lua'};let fAnt='';
export function topo(){
  poe($('#din'),din(S.din));poe($('#renda'),R.renda>0?`${din(R.renda*60)} por minuto`:'Esperando o ônibus');
  const f=FASES[R.f];if(fAnt!==f.id){fAnt=f.id;$('#cFase').innerHTML=`${ico(FI[f.id])}<b>${f.nome}</b><i></i>`}$('#cFase i').style.width=(100*Q.lim(R.ft/Q.duracao(f),0,1)).toFixed(1)+'%';
  const m=(id,t,ruim,some)=>{const e=$(id);e.hidden=!!some;poe(e.lastElementChild,t);e.classList.toggle('ruim',!!ruim)};
  const l=Q.livres();m('#cPre',`${S.presos.length}/${S.celas}`,l<1&&S.celas<CELAS);const b=R.bus;m('#cBus',b.e==='longe'?tempo(b.t):'aqui',false,l<1&&S.celas>=CELAS);
  m('#cAgua',pct(Q.anda('agua')),true,Q.ef('agua')>=1);m('#cLuz',pct(Q.anda('luz')),true,Q.ef('luz')>=1);m('#cTen',Math.round(R.ten)+'',R.ten>=Q.RESMUNGO,R.ten<Q.RESMUNGO);
  $('#bEst').hidden=!S.estT;poe($('#bEst b'),fmt(S.est));$('nav [data-pag=programas]').hidden=!S.estT;$('nav [data-pag=programas]').classList.toggle('tem',PROGRAMAS.some(p=>Q.pg(p.id)<p.max&&S.est>=Q.custoPg(p.id)));
  $('nav [data-pag=presos]').classList.toggle('tem',S.presos.length>1&&Object.keys(NEC).some(k=>mediaNec(k)<30));
  const q=Q.missao(),x=$('#missao');x.hidden=!q;if(q){const k=q.ok(S);x.classList.toggle('pronta',!!k);poe($('#mT'),k?'Missão cumprida!':q.t);poe($('#mP'),k?`Pegar ${din(Q.valorMissao())}`:din(Q.valorMissao()))}
  $('#upar').hidden=!Q.pg('upar');
  const e=$('#ev'),c=R.crise;let t='',mau=true;if(c)t={briga:'Briga! Toque na poeira para separar',tunel:'Túnel! Toque para tapar o buraco',fuga:'Fuga! Toque no fujão',rebeliao:'Rebelião! Toque na turma e use a guarda'}[c.k]+` ${Math.ceil(c.t)}s`;else if(R.falha)t=R.falha.k==='agua'?'Cano estourado! Toque na caixa d\'água':'Apagão! Toque no gerador';else if(b.e==='para'&&b.esp>0){t='Sem cela livre! Construa uma antes que voltem';}
  e.hidden=!t;poe(e,t);const ac=$('#acoes');ac.hidden=!(c&&c.k==='rebeliao');if(!ac.hidden)for(const k of ac.children){k.disabled=!!c.ac[k.dataset.ac]||k.dataset.ac==='jato'&&S.eq<5;if(k.dataset.ac==='jato')k.hidden=S.eq<5}
}
$('#acoes').addEventListener('click',e=>{const b=e.target.closest('[data-ac]');b&&Q.acao(b.dataset.ac)});
$('#missao').addEventListener('click',()=>{const m=Q.missao();if(!m)return;clique();if(m.ok(S))Q.pegaMissao();else abre(m.a)});$('#upar').addEventListener('click',upar);
/* leva a câmera até o acontecimento; se já está lá, resolve */
export function ajuda(){
  const c=R.crise,ir=(x,z,f)=>{if(Math.hypot(Mu.vista.x-x,Mu.vista.z-z)<4&&Mu.vista.d<60)f();else{fecha();Mu.foca(x,z,34)}};
  if(c)ir(c.vx!=null?c.vx:c.x,c.z,()=>Q.bate());else if(R.falha)ir(...Mu.centro(R.falha.k),()=>Q.religa());else abre('b'+Math.min(3,S.celas>>3));
}
$('#ev').addEventListener('click',ajuda);

/* ---------- balões sobre os lugares ---------- */
const bal=$('#baloes'),B={};
const alt=id=>{if(id==='bus')return[9,3.4,16.6];const[x,z]=Mu.centro(id);return[x,id==='agua'?4.4:id==='luz'?2.6:/^b\d$/.test(id)?1.7:1.9,z]};
function balao(k,tipo,txt,pos,acao,rot){
  let b=B[k];if(!b){b=B[k]=document.createElement('button');b.type='button';b.addEventListener('click',()=>{clique();b._f()});bal.append(b)}
  b._f=acao;if(b._t!==tipo){b._t=tipo;b.className='bal '+tipo}if(b._x!==txt){b._x=txt;b.innerHTML=txt}if(b._r!==rot){b._r=rot;b.setAttribute('aria-label',rot)}
  const[x,y,ok]=Mu.projeta(...pos);b.style.display=ok?'':'none';if(ok)b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;b._v=1;
}
const SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V6M5 12l7-7 7 7"/></svg>';let mapa={},mt=0,garg=null,pior=[];
const ICN={fome:'comida',hig:'gota',sono:'lua',lazer:'sol',seg:'escudo'};
function calcula(){
  mapa={};for(const c of Q.compras()){const a=mapa[c.id];if(!a||c.c<a.c)mapa[c.id]=c}garg=Q.gargalo();
  /* um balão de necessidade por lugar, só do preso em pior estado */
  const v=new Map();for(const p of S.presos){if(p.ck||p.est==='crise'||p.est==='dorme')continue;let k=null;for(const n in p.nec)if(n!=='seg'&&p.nec[n]<20&&(!k||p.nec[n]<p.nec[k]))k=n;if(!k)continue;const s=p.lug.s,o=v.get(s);if(!o||p.nec[k]<o[2])v.set(s,[p,k,p.nec[k]])}pior=[...v.values()].slice(0,4);
}
export function baloes(){
  if((mt=(mt+1)%12)===1)calcula();for(const k in B)B[k]._v=0;const longe=Mu.longe(),c=R.crise;
  if(c){const x=c.vx!=null?c.vx:c.x,f=()=>Q.bate();balao('crise','crise',`${ico({briga:'bracos',tunel:'alerta',fuga:'fuga',rebeliao:'alerta'}[c.k])}<b>${{briga:'Separar',tunel:'Tapar',fuga:'Pegar',rebeliao:'Conter'}[c.k]}</b><u><i style="width:${(100*Q.lim(c.f/c.F,0,1)).toFixed(0)}%"></i></u>`,[x,2.5,c.z],f,'Ajudar a guarda')}
  if(R.falha)balao('falha','crise',`${ico(R.falha.k==='agua'?'gota':'motor')}<b>${R.falha.k==='agua'?'Consertar':'Religar'}</b>`,alt(R.falha.k),()=>Q.religa(),'Resolver');
  for(const id in mapa){
    const q=mapa[id];if(id===lugar||R.falha&&id===R.falha.k)continue;
    if(garg&&garg.s===id&&garg.e!=='cela'){balao(id,'gar'+(garg.grave?' vermelho':''),`${ETAPAS[garg.e].nome}<b>${garg.n} na fila</b>`,alt(id),()=>abre(id),'Fila em '+nomeDe(id));continue}
    if(q.novo){if(perto(q.c))balao(id,S.din>=q.c?'novo pode':'novo',`${nomeDe(id)}<b>${din(q.c)}</b>`,alt(id),()=>abre(id),`${nomeDe(id)}, ${din(q.c)}`);continue}
    if(!longe&&S.din>=q.c*1.2)balao(id,'sobe',SETA,alt(id),()=>abre(id),'Melhorar '+nomeDe(id));
  }
  if(!longe&&!c)for(const[p,k]of pior){const v=vis(p);if(v&&S.presos.includes(p)&&!p.ck)balao('n'+p.lug.s,'pede',ico(ICN[k]),[v.x,2.5,v.z],()=>abre(p.id),`${p.nome}: ${NEC[k]} baixa`)}
  for(const k in B)if(!B[k]._v&&B[k].style.display!=='none')B[k].style.display='none';
}
/* dinheiro subindo onde foi pago, somado por lugar para não virar chuva de número */
const soma={};
export function voa(txt,x,y,z,cl=''){if(!S.opts.floatingNumbers)return;const[a,b,ok]=Mu.projeta(x,y,z);if(!ok)return;const d=document.createElement('div');d.className='voa '+cl;d.textContent=txt;d.style.left=a+'px';d.style.top=b+'px';$('#voos').append(d);setTimeout(()=>d.remove(),1300)}
let vt=0;export function vendas(dt){if((vt+=dt)<.7)return;vt=0;if(Mu.longe()){for(const k in soma)delete soma[k];return}for(const k in soma){const o=soma[k];voa('+'+din(o.v),o.x,2.1,o.z);delete soma[k]}}
export function avisa(t){if(!t)return;const c=$('#avisos');if([...c.children].some(x=>x.textContent===t))return;const d=document.createElement('div');d.textContent=t;c.append(d);while(c.children.length>2)c.firstChild.remove();setTimeout(()=>d.remove(),3800)}
const vib=n=>{if(S.opts.vibration&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};let uv=0;
const CR={briga:['Briga separada','A briga acabou sozinha. A turma ficou com medo'],tunel:['Túnel tapado','O túnel ficou pronto!'],fuga:['Pegaram o fujão! Um dia a mais de pena','Um preso escapou e a cela vagou'],rebeliao:['A rebelião acabou! Hora de cuidar da turma','A rebelião cansou. Alguns presos foram transferidos']};
Q.ouvintes.push((n,d)=>{
  if(n==='pagou'){const l=d.p.lug,k=l.s+d.e,o=soma[k]||(soma[k]={v:0});o.v+=d.v;o.x=l.x;o.z=l.z}
  if(n==='missao'){avisa('Missão cumprida: +'+din(d.v));vib(30)}if(n==='bate')vib(15);if(n==='crise')vib(d.k==='rebeliao'?[60,60,60]:[25,30]);
  if(n==='fim')avisa(d.venceu?`${CR[d.k][0]}: +${din(d.v)}`:CR[d.k][1]);if(n==='religou')avisa((d.k==='agua'?'Água de volta!':'Luz de volta!')+(d.v?` +${din(d.v)}`:''));
  if(n==='voltou'&&performance.now()-uv>9e4){uv=performance.now();avisa(`Sem cela livre: ${plural(d.n,'preso voltou','presos voltaram')}. Você perdeu ${din(d.v)}`)}
  if(n==='saiu')avisa(d.bom?`${d.p.nome} saiu reabilitado! +${din(d.v)} e estrela`:`${d.p.nome} cumpriu a pena, mas saiu sem se reabilitar`);if(n==='encomenda')avisa(`O caminhão levou os banquinhos: +${din(d.v)}`);
  if(n==='tenso')avisa('A turma está resmungando. Veja o que falta em Presos');if(n==='marco'){vib(20);avisa(`${ETAPAS[d.e].nome} chegou ao nível ${Q.antMarco(S.et[d.e].n)}: ganho dobrado!`)}
  if(n==='ala')avisa(SALAS[d.s].nome+': obra concluída!');if(n==='bloco')avisa(BLOCOS[d.b].nome+' aberto!');if(n==='equipou')avisa('A guarda já está usando');
});
let volta=null;
function mostra(html){const m=$('#modal');if(m.hidden)volta=document.activeElement;$('#jan').innerHTML=html;m.hidden=false;$('#jan button').focus()}
export const fechaJan=()=>{$('#modal').hidden=true;volta&&volta.isConnected&&volta.focus({preventScroll:true})};
export function janela(t,p,g,b='Recolher'){mostra(`<h2>${t}</h2><p>${p}</p>${g?`<div class="grande">${g}</div>`:''}<button type="button" class="preco lg">${b}</button>`);$('#jan button').onclick=fechaJan}
export function confirma(t,p,b,f){mostra(`<h2>${t}</h2><p>${p}</p><div class="dois"><button type="button" class="preco cz2">Agora não</button><button type="button" class="preco">${b}</button></div>`);const[n,s]=$('#jan').querySelectorAll('button');n.onclick=fechaJan;s.onclick=()=>{fechaJan();f()}}
$('#modal').addEventListener('keydown',e=>{if(e.key==='Escape')fechaJan();if(e.key!=='Tab')return;const b=[...$('#jan').querySelectorAll('button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()});
