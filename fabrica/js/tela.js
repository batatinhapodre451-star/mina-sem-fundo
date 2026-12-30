/* Painéis, balões e janelas por cima da cena. */
import{LINHAS,ETAPAS,SALAS,COLECAO,MISSOES,XF}from'./dados.js';
import*as Q from'./regras.js';import{S,R,din,fmt}from'./regras.js';
import{G}from'./gente.js';import*as Mu from'./mundo.js';import{volumes,clique}from'./som.js';
export const $=s=>document.querySelector(s);
const folha=$('#folha'),corpo=$('#corpo'),jogo=$('#jogo');
let lugar=null,qtd=1,ult='',aper=null;
const poe=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const I={vel:'<path d="M4 16a8 8 0 1116 0M12 16l4-5"/>',luz:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',cx:'<path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/>',anim:'<circle cx="12" cy="12" r="9"/><path d="M8 14c2 3 6 3 8 0M9 9v.5M15 9v.5"/>',gente:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-8 14-8 14 0M16 5a3.5 3.5 0 010 6M18.5 14c2.5 1 3.5 3 3.5 6"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const bt=(a,t,ok,c='')=>`<button type="button" class="preco ${c}" data-a="${a}" ${ok?'':'disabled'}>${t}</button>`;
const barra=k=>`<div class="barra"><u style="width:${(Math.min(1,k)*100).toFixed(0)}%"></u></div>`;
const lin=(t,s,b,ex='')=>`<div class="it"><div><b>${t}</b><small>${s}</small>${ex}</div>${b}</div>`;
const nQ=(i,k)=>{const l=S.lin[i].e[k].l;return!l?1:qtd==='max'?Math.max(1,Q.maxNivel(i,k)):qtd==='marco'?Q.proxMarco(l)-l:qtd};
const pct=v=>Math.round(v*100)+'%';

function telaMaq(i,k){
  const L=LINHAS[i],l=S.lin[i],e=l.e[k];
  let h=`<div class="abas" role="group" aria-label="Máquinas da linha">${ETAPAS.map((x,j)=>`<button type="button" data-a="ir:${i}.${j}" aria-pressed="${j===k}">${x.nome}<small>${l.e[j].l?'Nível '+l.e[j].l:'Fechada'}</small></button>`).join('')}</div>`;
  h+=`<p class="sub">${L.item} pronto vale <b>${din(Q.preco(i))}</b>. Saem <b>${(Q.ritmo(i)*60).toFixed(0)}</b> por minuto.</p>`;
  if(!e.l)return h+lin('Instalar '+ETAPAS[k].nome.toLowerCase(),ETAPAS[k].txt,bt(`e:${i}.${k}`,din(Q.custoEtapa(i,k)),S.din>=Q.custoEtapa(i,k)));
  const n=nQ(i,k),c=Q.custoNivel(i,k,n),m=Q.proxMarco(e.l),a=Q.antMarco(e.l);
  h+=`<div class="qtd" role="group" aria-label="Quantidade">${[[1,'×1'],[10,'×10'],['marco','Marco'],['max','Máx']].map(([v,t])=>`<button type="button" data-a="q:${v}" aria-pressed="${qtd===v}">${t}</button>`).join('')}</div>`;
  h+=lin(`${ETAPAS[k].nome} <span class="nv">nível ${e.l}</span>`,`No nível ${m} o valor da etapa quase dobra${[10,25,50,100].includes(m)?' e a máquina muda de cara':''}`,bt(`e:${i}.${k}`,`${din(c)}<small>+${n} ${n>1?'níveis':'nível'}</small>`,S.din>=c),barra((e.l-a)/(m-a)));
  h+=lin(`Operadores <span class="nv">${e.o} de 3</span>`,`Mais um vale +45% na etapa. No posto agora: ${Math.round(R.pres[i][k]*e.o)}`,e.o>=3?'<span class="ok">Completo</span>':bt(`o:${i}.${k}`,din(Q.custoOper(i,k)),S.din>=Q.custoOper(i,k)));
  h+=lin(`Esteira da linha <span class="nv">nível ${l.v}</span>`,'11% mais rápida. Gasta mais matéria',l.v>=Q.VELMAX?'<span class="ok">Máximo</span>':bt('v:'+i,din(Q.custoVel(i)),S.din>=Q.custoVel(i)));
  return h;
}
function telaSala(s){
  const d=SALAS[s];if(!S.sala[s])return`<p class="sub">${d.txt}</p>${lin('Construir',d.itens.map(x=>x.nome).join(', '),bt('s:'+s,din(d.custo),S.din>=d.custo))}`;
  let h=`<p class="sub">${d.txt}</p>`;
  if(s==='energia')h+=medidor('Energia',Q.energiaTem(),Q.energiaUsa());if(s==='almox')h+=medidor('Matéria',Q.materiaTem(),Q.materiaUsa());if(s==='refeit'||s==='descanso')h+=`<div class="med"><b>Ânimo da equipe</b><span>${Math.round(R.animo)} de 100</span>${barra(R.animo/100)}</div>`;
  if(s==='escrit')h+=`<p class="sub">Com o jogo fechado, a fábrica rende metade por até ${Q.horasFora()} horas.</p>`;
  for(const x of d.itens){const n=Q.it(x.id);h+=lin(`${x.nome} <span class="nv">${n} de ${x.max}</span>`,x.txt,n>=x.max?'<span class="ok">Máximo</span>':bt('i:'+x.id,din(Q.custoItem(x.id)),S.din>=Q.custoItem(x.id)))}
  return h;
}
const medidor=(t,a,b)=>`<div class="med ${a<b?'falta':''}"><b>${t}</b><span>usa ${b} de ${a}</span>${barra(b/a)}${a<b?'<small>Está faltando: a fábrica inteira desacelera</small>':''}</div>`;
/* o mais barato que dá para fazer em cada lugar */
export function custoMin(id){
  if(id[0]==='L'){const i=+id[1];return S.lin[i].on||i&&!S.lin[i-1].on?Infinity:LINHAS[i].custo}
  if(/^\d/.test(id)){const[i,k]=id.split('.').map(Number),e=S.lin[i].e[k];if(!S.lin[i].on)return Infinity;return e.l?Math.min(Q.custoNivel(i,k),e.o<3?Q.custoOper(i,k):Infinity):Q.custoEtapa(i,k)}
  if(!S.sala[id])return SALAS[id].custo;return Math.min(...SALAS[id].itens.map(x=>Q.it(x.id)<x.max?Q.custoItem(x.id):Infinity));
}
const nomeDe=id=>id[0]==='L'?LINHAS[+id[1]].nome:/^\d/.test(id)?`${ETAPAS[+id[2]].nome} do ${LINHAS[+id[0]].item.toLowerCase()}`:SALAS[id].nome;
const TODOS=()=>[...LINHAS.flatMap((l,i)=>S.lin[i].on?ETAPAS.map((_,k)=>i+'.'+k):i&&!S.lin[i-1].on?[]:['L'+i]),...Object.keys(SALAS)];
const PAG={
  fabrica:()=>`<p class="sub">Tudo que dá para construir e melhorar, do mais barato ao mais caro.</p>`+TODOS().map(id=>[id,custoMin(id)]).filter(x=>x[1]<Infinity).sort((a,b)=>a[1]-b[1]).map(([id,c])=>{const novo=id[0]==='L'||SALAS[id]&&!S.sala[id]||/^\d/.test(id)&&!S.lin[+id[0]].e[+id[2]].l;return lin(nomeDe(id),novo?'Construir':'Melhorar',bt('ir:'+id,`${din(c)}<small>Ver</small>`,true,S.din>=c?'':'fraco'))}).join(''),
  colecao:()=>`<p class="sub">Às vezes passa um brinquedo dourado na esteira. Toque nele para guardar aqui: cada um vale +6% em tudo. Você tem ${Object.keys(S.col).length} de 12.</p><div class="grade">${COLECAO.map(([n,c],k)=>`<div class="fig ${S.col[k]?'':'nao'}"><svg viewBox="0 0 48 48" aria-hidden="true">${FIG[k].replace(/COR/g,S.col[k]?c:'#b9c0cc')}</svg>${S.col[k]?n:'???'}</div>`).join('')}</div>`,
  ajustes:()=>`<label>Sons<input type="range" id="oS" min="0" max="1" step=".05" value="${S.opts.som}"></label><label>Música<input type="range" id="oM" min="0" max="1" step=".05" value="${S.opts.mus}"></label><label>Vibração<input type="checkbox" id="oV" ${S.opts.vib?'checked':''}></label><p class="sub"><b>No computador:</b> arraste para andar, roda do mouse aproxima, setas movem, H liga a hora extra.</p><p class="sub"><b>Levar para outro aparelho</b></p><textarea id="cod" aria-label="Código do progresso" placeholder="Cole aqui um código para carregar"></textarea><div class="dois">${bt('copia','Copiar o meu',true)}${bt('carrega','Carregar',true)}</div><p id="rec" class="sub" role="status"></p>${bt('zera','Apagar tudo',true,'vm lg')}`};
const FIG=['<path d="M8 30c0-9 9-8 12-10-3-9 13-13 15-3l6 3-6 3c4 12-4 17-13 17S8 38 8 30z" fill="COR"/><circle cx="30" cy="16" r="2" fill="#1b2a4a"/>','<path d="M24 4v8M8 18h32c0 10-8 14-14 24h-4C16 32 8 28 8 18z" fill="COR" stroke="#1b2a4a" stroke-width="2.5"/><path d="M12 24h24" stroke="#fff" stroke-width="3"/>','<circle cx="24" cy="28" r="15" fill="COR"/><circle cx="24" cy="28" r="6" fill="#fff"/><path d="M24 28C40 20 34 8 24 3" fill="none" stroke="#1b2a4a" stroke-width="2.5"/>','<circle cx="24" cy="14" r="9" fill="#f0bd93"/><path d="M13 14c0-15 22-15 22 0-6-6-16-6-22 0zM24 22l14 22H10z" fill="COR"/>','<path d="M6 20h20v16H6zM26 26h14v10H26zM30 14h6v12h-6z" fill="COR"/><circle cx="13" cy="38" r="5" fill="#1b2a4a"/><circle cx="25" cy="38" r="5" fill="#1b2a4a"/><circle cx="36" cy="38" r="5" fill="#1b2a4a"/>','<circle cx="24" cy="14" r="10" fill="COR"/><path d="M21 28h6l3 17H18z" fill="COR"/><path d="M24 24v5" stroke="#1b2a4a" stroke-width="2"/>','<path d="M6 38c4-18 14-18 18-24 2-8 18-8 18 0 0 6-8 5-10 8-2 8 0 18 0 20h-6l-2-8-4 8h-6l1-7c-4 0-6 3-9 3z" fill="COR"/><circle cx="35" cy="13" r="2" fill="#1b2a4a"/>','<path d="M24 3c10 9 10 22 7 32H17C14 25 14 12 24 3z" fill="COR"/><circle cx="24" cy="18" r="4.5" fill="#3aa7e8"/><path d="M15 27l-7 11 9-3M33 27l7 11-9-3" fill="#e8425a"/><path d="M20 37h8l-4 9z" fill="#ffc61a"/>','<circle cx="14" cy="12" r="6" fill="COR"/><circle cx="34" cy="12" r="6" fill="COR"/><circle cx="24" cy="18" r="12" fill="COR"/><ellipse cx="24" cy="36" rx="12" ry="10" fill="COR"/><circle cx="20" cy="16" r="1.800" fill="#1b2a4a"/><circle cx="28" cy="16" r="1.800" fill="#1b2a4a"/><path d="M24 34l5 3-5 3" fill="none" stroke="#fff" stroke-width="2"/>','<path d="M24 5l17 9v20l-17 9-17-9V14z" fill="COR"/><path d="M7 14l17 9 17-9M24 23v20" fill="none" stroke="#fff" stroke-width="2.5"/>','<path d="M24 3l14 16-14 17-14-17z" fill="COR"/><path d="M24 3v33M10 19h28M24 36c-6 4 6 6 0 10" fill="none" stroke="#1b2a4a" stroke-width="2"/>','<path d="M12 12h24v16H12zM16 31h16v12H16z" fill="COR"/><circle cx="19" cy="20" r="3" fill="#fff"/><circle cx="29" cy="20" r="3" fill="#fff"/><path d="M24 12V5" stroke="COR" stroke-width="3"/><circle cx="24" cy="5" r="3" fill="#e8425a"/>'].map(s=>s.replace(/\.(\d)00"/g,'.$1"'));
const TIT={fabrica:'Fábrica',colecao:'Coleção dourada',ajustes:'Ajustes'};
export function abre(id,foco=true){
  if(id==='L0'||/^L\d/.test(id)&&S.lin[+id[1]].on)id=id[1]+'.0';
  lugar=id;ult='';folha.hidden=false;jogo.classList.add('aberto');
  poe($('#tit'),PAG[id]?TIT[id]:nomeDe(id));pinta(true);corpo.scrollTop=0;if(!PAG[id])clique();
  if(foco&&!PAG[id]){const[x,z]=centro(id),p=innerWidth<820;Mu.foca(x+(p?1.6:0),z+(p?2.6:0),/^\d/.test(id)?27:32)}
}
export function fecha(){lugar=null;folha.hidden=true;jogo.classList.remove('aberto')}
export const aberto=()=>lugar;
const centro=id=>id[0]==='L'?[-5,LINHAS[+id[1]].z]:/^\d/.test(id)?[ETAPAS[+id[2]].x,LINHAS[+id[0]].z]:[(SALAS[id].x0+SALAS[id].x1)/2,(SALAS[id].z0+SALAS[id].z1)/2];
export function pinta(ja){
  if(!lugar||aper&&!ja||lugar==='ajustes'&&!ja)return;
  const h=PAG[lugar]?PAG[lugar]():lugar[0]==='L'?`<p class="sub">Uma esteira nova, com prensa e embalagem já funcionando. Fabrica ${LINHAS[+lugar[1]].item.toLowerCase()}.</p>${lin('Montar a linha','Chegam 2 operadores',bt('l:'+lugar[1],din(LINHAS[+lugar[1]].custo),S.din>=LINHAS[+lugar[1]].custo))}`:/^\d/.test(lugar)?telaMaq(+lugar[0],+lugar[2]):telaSala(lugar);
  if(h===ult)return;const f=document.activeElement,k=f&&corpo.contains(f)&&f.dataset.a;corpo.innerHTML=h;ult=h;if(k){const b=corpo.querySelector(`[data-a="${k}"]`);b&&b.focus({preventScroll:true})}
}
let zerou=0;
function faz(a){
  const[c,v='']=a.split(':'),[i,k]=v.split('.').map(Number);
  if(c==='q'){qtd=isNaN(v)?v:+v;return true}if(c==='ir'){abre(v);return true}
  if(c==='e')return Q.sobeEtapa(i,k,nQ(i,k));if(c==='o')return Q.contrata(i,k);if(c==='v')return Q.sobeVel(+v);if(c==='s')return Q.abreSala(v);if(c==='i')return Q.sobeItem(v);
  if(c==='l'){if(Q.abreLinha(+v)){fecha();return true}}
  const rec=t=>poe($('#rec'),t);
  if(c==='copia'){const t=btoa(Q.codifica()),x=$('#cod');x.value=t;x.select();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>rec('Código copiado'),()=>rec('Copie o código do campo acima'))}
  if(c==='carrega'){let n=null;try{n=Q.decodifica(atob($('#cod').value.trim()))}catch(e){}if(n)troca(n);else rec('Esse código não é deste jogo')}
  if(c==='zera'){if(!zerou++){corpo.querySelector('[data-a=zera]').textContent='Toque de novo para apagar tudo';return}zerou=0;troca(Q.novoJogo())}
}
let troca=()=>{};export const aoTrocar=f=>{troca=n=>{fecha();f(n)}};
/* segurar o botão continua comprando */
let seg=0,rep=false;
corpo.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=aper=b.dataset.a;rep=false;clearTimeout(seg);if(/^[eiv]:/.test(a)){const vai=()=>{if(aper!==a)return;rep=true;if(faz(a)){pinta(true);seg=setTimeout(vai,120)}};seg=setTimeout(vai,450)}});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{clearTimeout(seg);setTimeout(()=>{aper=null},0)});
corpo.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(rep){rep=false;return}const a=b.dataset.a;faz(a);if(!/^(copia|carrega|zera)/.test(a))pinta(true)});
corpo.addEventListener('input',e=>{const t=e.target;if(t.id==='oS')S.opts.som=+t.value;if(t.id==='oM')S.opts.mus=+t.value;if(t.id==='oV')S.opts.vib=t.checked;volumes()});
$('#fecha').addEventListener('click',fecha);
document.querySelectorAll('[data-pag]').forEach(b=>b.addEventListener('click',()=>{zerou=0;clique();lugar===b.dataset.pag?fecha():abre(b.dataset.pag)}));

/* ---------- topo, missão e hora extra ---------- */
export function topo(){
  poe($('#din'),din(S.din));poe($('#renda'),din(R.renda)+'/s');
  const m=(id,t,ruim)=>{const e=$(id);poe(e.lastElementChild,t);e.classList.toggle('ruim',ruim)};
  m('#cLuz',`${Q.energiaUsa()}/${Q.energiaTem()}`,Q.energiaTem()<Q.energiaUsa()||R.apagao>0);m('#cMat',`${Q.materiaUsa()}/${Q.materiaTem()}`,Q.materiaTem()<Q.materiaUsa());m('#cAni',Math.round(R.animo)+'',R.animo<40);poe($('#cGen').lastElementChild,S.gente+'');
  const q=Q.missao(),b=$('#missao');b.hidden=!q;if(q){const ok=q.ok(S);b.classList.toggle('pronta',ok);poe($('#mT'),ok?'Missão cumprida!':q.t);poe($('#mP'),ok?'Pegar '+din(Q.valorMissao()):'Vale '+din(Q.valorMissao()))}
  const t=$('#turbo');t.disabled=R.turboT>0&&R.turbo<=0;t.classList.toggle('vai',R.turbo>0);poe($('#tT'),R.turbo>0?`Em dobro ${Math.ceil(R.turbo)}s`:R.turboT>0?`Volta em ${Math.floor(R.turboT/60)}:${String(Math.ceil(R.turboT%60)%60).padStart(2,'0')}`:'Hora extra');
  const e=$('#ev'),x=R.quebra?`${nomeDe(R.quebra.l+'.'+R.quebra.k)} quebrou! Toque nela ${Math.ceil(R.quebra.f)}×`:R.apagao>0?'Apagão! Toque na casa de força':R.visita>0?`Visita da escola: tudo vale 50% a mais (${Math.ceil(R.visita)}s)`:R.ideia&&R.ideia.id!=null?'Alguém teve uma ideia! Toque em quem está com o anel':'';e.hidden=!x;poe(e,x);e.classList.toggle('mau',!!R.quebra||R.apagao>0);
}
$('#missao').addEventListener('click',()=>{const m=Q.missao();if(!m)return;if(m.ok(S))Q.pegaMissao();else if(m.a)abre(m.a);else abre('colecao')});
$('#turbo').addEventListener('click',()=>Q.turbo());
/* leva a câmera até o acontecimento, deixando-o abaixo da faixa; se já está lá, resolve */
$('#ev').addEventListener('click',()=>{
  const leva=(x,z,f)=>{const a=x-3.4,b=z-4,perto=Math.hypot(Mu.vista.x-Math.max(-19,a),Mu.vista.z-Math.max(-16,b))<3&&Mu.vista.d<48;if(perto&&f)f();else Mu.foca(a,b,32)};
  if(R.quebra)leva(ETAPAS[R.quebra.k].x,LINHAS[R.quebra.l].z,()=>Q.bateQuebra());else if(R.apagao>0)leva(-13,9,()=>Q.religa());
  else if(R.visita>0){const p=G.find(p=>p.papel==='guia');p&&leva(p.x,p.z)}else if(R.ideia){const p=G.find(p=>p.id===R.ideia.id);p&&leva(p.x,p.z,()=>Q.pegaIdeia())}
});

/* ---------- balões sobre os lugares ---------- */
const bal=$('#baloes'),B={};
const alt=id=>id[0]==='L'?[-5,1.8,LINHAS[+id[1]].z]:/^\d/.test(id)?[ETAPAS[+id[2]].x,S.lin[+id[0]].e[+id[2]].l?6.1:2,LINHAS[+id[0]].z]:[...(c=>[c[0],S.sala[id]?2.2:2,c[1]])(centro(id))];
function balao(id,tipo,txt,pos){
  let b=B[id];if(!b){b=B[id]=document.createElement('button');b.type='button';b.addEventListener('click',()=>{const t=b.dataset.t;if(t==='quebra')Q.bateQuebra();else if(t==='luz')Q.religa();else if(t==='grana')Q.pegaCaixinha();else abre(id)});bal.append(b)}
  if(b.dataset.t!==tipo){b.dataset.t=tipo;b.className='bal '+tipo}if(b._x!==txt){b._x=txt;b.innerHTML=txt;b.setAttribute('aria-label',(SALAS[id]||/^[L\d]/.test(id)?nomeDe(id)+' ':'')+txt.replace(/<[^>]*>/g,''))}
  const[x,y,ok]=Mu.projeta(...pos);b.style.display=ok?'':'none';if(ok)b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;b._v=1;
}
const SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V6M5 12l7-7 7 7"/></svg>';
export function baloes(){
  for(const k in B)B[k]._v=0;const longe=Mu.vista.d>(innerWidth<innerHeight?88:66);
  for(const id of TODOS()){
    const maq=/^\d/.test(id),q=R.quebra;
    if(maq&&q&&id===q.l+'.'+q.k){balao(id,'quebra','Consertar',alt(id));continue}
    if(id==='energia'&&R.apagao>0){balao(id,'luz','Religar',alt(id));continue}
    const c=custoMin(id),novo=id[0]==='L'||!maq&&!S.sala[id]||maq&&!S.lin[+id[0]].e[+id[2]].l;
    if(novo){if(c<Math.max(S.total*4,400))balao(id,S.din>=c?'novo pode':'novo',`${id[0]==='L'?LINHAS[+id[1]].nome:maq?ETAPAS[+id[2]].nome:SALAS[id].nome}<b>${din(c)}</b>`,alt(id))}
    else if(!longe&&id!==lugar&&S.din>=c*(maq?1.5:1))balao(id,'sobe',SETA,alt(id));
  }
  if(R.caixinha>0)balao('grana','grana',`Caixinha<b>${din(R.caixinha)}</b>`,[-14.6,1.8,14.9]);
  for(const k in B)if(!B[k]._v&&B[k].style.display!=='none')B[k].style.display='none';
}
/* dinheiro subindo do caminhão, somado para não virar chuva de número */
let soma=0,desde=0;
export function voa(txt,x,y,z,cl=''){const[a,b,ok]=Mu.projeta(x,y,z);if(!ok)return;const d=document.createElement('div');d.className='voa '+cl;d.textContent=txt;d.style.left=a+'px';d.style.top=b+'px';$('#voos').append(d);setTimeout(()=>d.remove(),1300)}
export function avisa(t){const c=$('#avisos'),d=document.createElement('div');d.textContent=t;c.append(d);while(c.children.length>2)c.firstChild.remove();setTimeout(()=>d.remove(),3800)}
const vib=n=>{if(S.opts.vib&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
Q.ouvintes.push((n,d)=>{
  if(n==='vendeu'){soma+=d.v;const t=performance.now();if(t-desde>900){desde=t;voa('+'+din(soma),XF+rnd3(),2.6,15.4);soma=0}}
  if(n==='caixinha')voa('+'+din(d.v),-14.6,2,14.9,'g');if(n==='raro'){vib([20,30,40]);avisa(d.k>=0?`${COLECAO[d.k][0]} entrou na coleção! +6% em tudo`:`Brinquedo dourado! +${din(d.v)}`)}
  if(n==='ideia'){avisa(`Boa ideia! Economizou ${din(d.v)}`);vib(20)}if(n==='missao'){avisa(`Missão cumprida: +${din(d.v)}`);vib(30)}if(n==='bate')vib(15);
  if(n==='consertou'&&d.v)voa('+'+din(d.v),ETAPAS[d.k].x,4,LINHAS[d.l].z,'g');if(n==='luz'&&d.v)avisa(`Luz de volta! +${din(d.v)}`);
  if(n==='semlugar')avisa(d.s==='refeit'?'Refeitório cheio: faltam mesas':'Sala de descanso cheia: faltam sofás');
  if(n==='marco'){vib(20);avisa(`${nomeDe(d.i+'.'+d.k)}: marco ${Q.antMarco(S.lin[d.i].e[d.k].l)} alcançado!`)}
  if(n==='sala')avisa(`${SALAS[d.s].nome} pronto para usar`.replace(/^(Oficina|Sala|Casa)(.*) pronto/,'$1$2 pronta'));if(n==='contratou')avisa('Contratado! Já está chegando pela portaria');
});
const rnd3=()=>Math.random()*2-1;
export function janela(t,p,g,b='Recolher'){const m=$('#modal');$('#jan').innerHTML=`<h2>${t}</h2><p>${p}</p>${g?`<div class="grande">${g}</div>`:''}<button type="button" class="preco lg">${b}</button>`;m.hidden=false;const x=$('#jan button');x.focus();x.onclick=()=>{m.hidden=true}}
export{MISSOES};
