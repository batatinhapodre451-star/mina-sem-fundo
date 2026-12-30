/* Painel escondido: F3, ou 5 toques na versão em Ajustes. */
import{info}from'./mundo.js';
export const VERSAO='3.0.0';
const erros=[];const nota=t=>{erros.push(new Date().toLocaleTimeString('pt-BR')+' '+String(t).slice(0,180));if(erros.length>10)erros.shift()};
addEventListener('error',e=>nota(e.message));addEventListener('unhandledrejection',e=>nota(e.reason&&e.reason.message||e.reason));
let cx=null,n=0,t0=0,fps=0,to=0,ut=0;
const texto=()=>{const i=info();return`Xilindró ${VERSAO}\nQuadros por segundo: ${fps}\n${Object.entries(i).map(([k,v])=>`${k}: ${typeof v==='object'?JSON.stringify(v):v}`).join('\n')}\nTela: ${innerWidth}x${innerHeight} @${devicePixelRatio}\nErros: ${erros.length?'\n'+erros.join('\n'):'nenhum'}`};
export function alterna(){if(cx){cx.remove();cx=null;return}cx=document.createElement('div');cx.id='diag';cx.innerHTML='<pre></pre><button type="button">Copiar diagnóstico</button><button type="button">Fechar</button>';document.querySelector('#jogo').append(cx);const[a,b]=cx.querySelectorAll('button');a.onclick=()=>navigator.clipboard.writeText(texto()).then(()=>{a.textContent='Copiado'}).catch(()=>{a.textContent='Selecione o texto acima'});b.onclick=alterna}
export function toque(){const t=performance.now();to=t-ut<600?to+1:1;ut=t;if(to>=5){to=0;alterna()}}
export function conta(t){n++;if(t-t0<1000)return;fps=Math.round(n*1000/(t-t0));n=0;t0=t;if(cx)cx.firstChild.textContent=texto()}
addEventListener('keydown',e=>{if(e.key==='F3'){e.preventDefault();alterna()}});
