/* Vida nova: quem saiu reabilitado abre um negócio na rua. Regras, save e as telas. O 3D fica em rua.js. */
import{S,R,busT,din,fmt,um,livres}from'./regras.js';import{NOMES}from'./dados.js';import{ico}from'./icones.js';
const p100=v=>Math.round(v*100)+'%';
/* ef: nos níveis 1, 2 e 3. sala: o que a loja aumenta; txt: a frase do efeito */
export const LOJAS={
  padaria:{nome:'Padaria',ic:'pao',cor:'#c2611a',ef:[.02,.04,.06],salas:['comida','oeste'],txt:v=>`Refeitórios pagam ${p100(v)} a mais`},
  marcenaria:{nome:'Marcenaria',ic:'serrote',cor:'#8a5a34',ef:[.03,.06,.1],salas:['oficina'],se:'oficina',txt:v=>`Oficina e encomendas pagam ${p100(v)} a mais`},
  feira:{nome:'Feira',ic:'maca',cor:'#1f8a50',ef:[.03,.06,.1],salas:['plantacao'],se:'plantacao',txt:v=>`Plantação paga ${p100(v)} a mais`},
  barbearia:{nome:'Barbearia',ic:'tesoura',cor:'#1f74b8',ef:[.05,.1,.15],txt:v=>`A higiene dos presos cai ${p100(v)} mais devagar`},
  livraria:{nome:'Livraria',ic:'livro',cor:'#6a48c4',ef:[.02,.04,.06],txt:v=>`Reabilitação ${p100(v)} mais rápida`},
  transporte:{nome:'Transporte',ic:'onibus',cor:'#b57800',ef:[.03,.06,.1],txt:v=>`O ônibus volta ${p100(v)} antes`}};
/* reabilitados que cada nova loja pede; preço em estrelas para abrir e em gemas para subir */
export const LIM=[5,20,45,80,120,170],ABRIR=4,SUBIR=[60,150];
export const novoEg=()=>({l:{},p:null,u:null,g:0});
export const loja=k=>S.eg.l[k]||null,quantas=()=>Object.keys(S.eg.l).length,abertas=()=>S.pr?[]:Object.keys(LOJAS).filter(loja);
/* os multiplicadores que as regras usam */
export const fx=k=>{const q=S.pr?null:S.eg.l[k];return q?LOJAS[k].ef[q.n-1]:0};
export const sala=e=>1+(e==='comida'||e==='oeste'?fx('padaria'):e==='oficina'?fx('marcenaria'):e==='plantacao'?fx('feira'):0);
export const suja=()=>1-fx('barbearia'),reab=()=>1+fx('livraria'),volta=()=>1-fx('transporte');
/* quem acabou de sair é o próximo a pedir ajuda */
export const saiu=p=>{S.eg.u={d:p.nome,a:[...p.ap]}};
/* a proposta nasce quando chega a vez e espera para sempre */
export function pedido(){
  const e=S.eg,n=quantas();if(S.pr||n>=LIM.length||(S.cont.reab||0)<LIM[n])return null;if(e.p)return e.p;
  const usados=new Set(Object.values(e.l).map(x=>x.d)),q=e.u&&!usados.has(e.u.d)?e.u:{d:um(NOMES.filter(x=>!usados.has(x)&&!S.presos.some(p=>p.nome===x)))||um(NOMES.filter(x=>!usados.has(x)))/* prisão cheia usa todos os nomes */,a:[6,7,1,1,1].map(m=>Math.random()*m|0)};
  /* primeiro as lojas que ajudam no que já existe na prisão */
  const l=Object.keys(LOJAS).filter(k=>!e.l[k]).map(k=>[k,(LOJAS[k].se&&!S.et[LOJAS[k].se]?1:0)+Math.random()*.9]).sort((a,b)=>a[1]-b[1]).slice(0,2).map(x=>x[0]);
  return e.p={d:q.d,a:q.a,o:l};
}
export const custo=()=>S.eg.g&&!quantas()?0:ABRIR,podeAbrir=()=>!!pedido()&&S.est>=custo();
export function abre(k,avisa){const p=pedido();if(!p||!p.o.includes(k)||S.eg.l[k]||S.est<custo())return false;S.est-=custo();S.eg.l[k]={n:1,d:p.d};S.eg.p=null;S.eg.g=0;avisa&&avisa('loja',{k,n:1,d:p.d});return true}
/* alvo: o nível que o botão mostrou. toque duplo não compra o seguinte */
export const custoSobe=k=>{const q=loja(k);return q&&q.n<3?SUBIR[q.n-1]:Infinity};
export function sobe(k,alvo,avisa){const q=loja(k);if(S.pr||!q||q.n+1!==alvo||!(S.gem>=custoSobe(k)))return false;S.gem-=custoSobe(k);q.n++;avisa&&avisa('loja',{k,n:q.n,d:q.d});return true}

/* ---------- save ---------- */
export function leSave(b,o,{ob,int,txt}){
  const e=ob(o.eg),rosto=a=>[5,6,5,5,4].map((m,i)=>int((Array.isArray(a)?a:[])[i],0,0,m)),gente=q=>{q=ob(q);const d=txt(q.d,'').trim();return d?{d,a:rosto(q.a)}:null};b.eg=novoEg();if(b.pr)return;
  for(const k in LOJAS){const q=ob(e.l)[k];if(q&&typeof q==='object')b.eg.l[k]={n:int(q.n,1,1,3),d:txt(q.d,'').trim()||'Zé'}}
  b.eg.u=gente(e.u);const p=gente(e.p);if(p){p.o=(Array.isArray(e.p.o)?e.p.o:[]).filter((k,i,l)=>Object.hasOwn(LOJAS,k)&&!b.eg.l[k]&&l.indexOf(k)===i).slice(0,2);if(p.o.length)b.eg.p=p}
  /* save de antes das lojas, com 10 ou mais reabilitados: a primeira é presente */
  b.eg.g=!Object.keys(b.eg.l).length&&(o.eg?e.g===1:(b.cont.reab||0)>=10)?1:0;
}

/* ---------- telas ---------- */
/* a rua só aparece para quem já tem o primeiro pedido */
export const mostra=()=>!S.pr&&(quantas()>0||(S.cont.reab||0)>=LIM[0]);
const est=n=>`${fmt(n)} ${n===1?'estrela':'estrelas'}`,cara=p=>({ap:p.a,nv:0,bem:80});
export const linha=H=>mostra()?H.lin('Nossa rua',pedido()?`<b>${S.eg.p.d}</b> quer abrir um negócio`:`${quantas()} de 6 negócios de ex-presos`,H.bt('ir:rua','Ver a rua',true,'az'),'',H.ic('loja','#1f8a50')):'';
/* janela da proposta: devolve o conteúdo; quem abre liga os botões */
export function proposta(H){
  const p=pedido();if(!p)return'';const c=custo(),ok=S.est>=c;
  return`<h2>${p.d} voltou</h2><div class="ficha">${H.rosto(cara(p))}<div>Cumpri minha pena e quero trabalhar. Me ajuda a abrir um negócio?</div></div>`+
  p.o.map(k=>{const L=LOJAS[k];return`<button type="button" class="preco lg negocio" data-loja="${k}" ${ok?'':'disabled'}>${ico(L.ic)}<span>${L.nome}<small>${L.txt(L.ef[0])}${L.se&&!S.et[L.se]?'. Vale quando a ala existir':''}</small></span></button>`}).join('')+
  `<p class="sub">${c?`Abrir custa <b>${est(c)}</b>. Você tem ${fmt(S.est)}.${ok?'':' Cada preso reabilitado traz uma.'}`:'<b>A primeira é presente</b>, pelos presos que você já recuperou.'}</p><button type="button" class="preco lg cz2" data-loja="">Agora não</button>`;
}
export function telaRua(H){
  if(S.pr)return'';const p=pedido(),n=quantas(),r=S.cont.reab||0;let h=`<div class="saldo">${ico('gema')}<b>${fmt(S.gem)}</b> gemas<small>${est(S.est)}</small></div>`;
  h+=p?`<div class="ficha">${H.rosto(cara(p))}<div><b>${p.d}</b> quer abrir um negócio e está esperando na calçada.</div></div>${H.bt('rua:','Ouvir a proposta',true,'lg')}`:n<LIM.length?`<div class="med"><b>Próximo pedido</b><span>${fmt(Math.min(r,LIM[n]))} de ${LIM[n]}</span>${H.barra(r/LIM[n],'bom')}<small>Presos reabilitados até agora</small></div>`:'<p class="sub">A rua está completa. Todo mundo aqui recomeçou.</p>';
  return h+Object.entries(LOJAS).map(([k,L])=>{const q=loja(k);if(!q)return H.lin(L.nome,`Ainda fechada. ${L.txt(L.ef[0])}`,'<span class="ok cz">Fechada</span>','',H.ic(L.ic,'#8a94a6'));const c=custoSobe(k),v=L.ef[q.n-1];
    return H.lin(`${L.nome} <span class="nv">nível ${q.n}</span>`,`De ${q.d}. ${L.txt(v)}${q.n<3?`. <b>No nível ${q.n+1}: ${p100(L.ef[q.n])}</b>`:''}${L.se&&!S.et[L.se]?'. Vale quando a ala existir':''}`,q.n<3?H.bt(`rua:${k}.${q.n+1}`,`${ico('gema')}${c}`,S.gem>=c,'gm'):H.ok('Completa'),'',H.ic(L.ic,L.cor))}).join('')+'<p class="sub">As lojas vão com você para o próximo presídio.</p>';
}
