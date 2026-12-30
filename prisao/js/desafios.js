/* Três desafios de 8 segundos, sempre opcionais: malas, disjuntores e contenção. */
import{S,R,aviso,ganha,premio,religa,conta,din}from'./regras.js';import{ico}from'./icones.js';import{fere}from'./combate.js';
const m=document.querySelector('#desafio'),T=8;let j=null;
export const aberto=()=>!!j;
const fim=(txt)=>{j=null;m.hidden=true;return txt};let avisa=()=>{};export const aoFim=f=>{avisa=f};
const abre=(nome,ajuda,html,f)=>{j={t:T,...f};m.innerHTML=`<div><b>${nome}</b><small>${ajuda}</small><div class="barra"><u></u></div>${html}<button type="button" class="preco cz2 lg" data-p="1">Pular</button></div>`;m.hidden=false;m.querySelector('[data-k]')?.focus({preventScroll:true})};
/* malas: três das seis escondem alguma coisa */
export function malas(){if(j||R.bus.e!=='para'||R.bus.olhou)return;R.bus.olhou=1;const o=[0,1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,3);let c=0,e=0;
  abre('Raio-X das malas','Toque nas 3 malas suspeitas: chave, fogo ou aparelho','<div class="malas">'+[0,1,2,3,4,5].map(i=>`<button type="button" data-k="${i}" aria-label="Mala ${i+1}${o.includes(i)?', com objeto':''}">${ico('mala')}<i>${ico(o.includes(i)?['chave','fogo','radar'][o.indexOf(i)]:['bota','livro','bola'][i%3])}</i></button>`).join('')+'</div>',{toca(b){if(b.disabled)return;b.disabled=true;const i=+b.dataset.k;if(o.includes(i)){c++;b.className='certo'}else{e++;b.className='erro'}if(c===3||e===2)this.fim()},fim(){fim();const v=premio(8)*c;if(c){ganha(v);conta('apre',c);avisa(`${c} de 3 malas certas: +${din(v)}`)}else avisa('Nada encontrado nas malas')},pula(){fim()}})}
/* disjuntores: ligar os cinco. pular também religa, com o prêmio normal */
export function disjuntores(){if(j||!R.falha)return;const on=[0,1,2,3,4,5].map(()=>Math.random()<.35);on[Math.random()*6|0]=false;
  abre('Disjuntores','Ligue todas as chaves','<div class="disj">'+on.map((v,i)=>`<button type="button" data-k="${i}" class="${v?'on':''}" aria-pressed="${v}" aria-label="Chave ${i+1}"></button>`).join('')+'</div>',{toca(b){const i=+b.dataset.k;on[i]=!on[i];b.className=on[i]?'on':'';b.setAttribute('aria-pressed',on[i]);if(on.every(Boolean)){fim();religa(premio(30))}},fim(){fim();religa()},pula(){fim();religa()}})}
/* contenção: parar o ponteiro na faixa verde, três vezes */
export function contencao(){const c=R.crise;if(j||!c||c.k!=='rebeliao'||c.toque)return;c.toque=1;let n=0,k=0;
  abre('Contenção','Toque quando o ponteiro passar no verde. São 3 chances','<div class="mira"><u></u><i></i></div><button type="button" class="preco lg" data-k="0">Agora!</button>',{anda(){const x=(1+Math.sin((T-this.t)*3.4))/2;this.x=x;m.querySelector('.mira i').style.left=x*100+'%'},toca(){n++;if(Math.abs(this.x-.5)<.13){k++;if(R.crise===c){fere(c,c.F*.1);aviso('bate',{c})}}if(n>=3||R.crise!==c)this.fim()},fim(){fim();avisa(k?`${k} de 3 acertos: a turma recuou`:'Nenhum acerto desta vez')},pula(){fim()}})}
export function tique(dt){if(!j)return;j.t-=dt;m.querySelector('.barra u').style.width=Math.max(0,j.t/T*100)+'%';j.anda&&j.anda();if(j.t<=0)j.fim()}
m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!j)return;if(b.dataset.p)j.pula();else j.toca(b)});
