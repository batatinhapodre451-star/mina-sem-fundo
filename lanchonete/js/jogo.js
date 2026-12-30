/* Liga tudo: salvamento, relógio e teclado. */
const CHAVE='podrao-1';
function guarda(){try{localStorage.setItem(CHAVE,codifica())}catch(e){}}
function carregaSalvo(){try{const t=localStorage.getItem(CHAVE),n=t&&decodifica(t);if(n){S=n;return true}if(t)localStorage.setItem(CHAVE+'-ruim',t)}catch(e){}return false}
function voltou(){
  if(!S.quando)return;const s=(Date.now()-S.quando)/1000;S.quando=Date.now();if(s<60)return;
  const v=fora(s);if(v>0)janela(`<h2>A equipe segurou as pontas</h2><p>Enquanto você estava fora, a loja vendeu:</p><div class="grande">${din(v)}</div>${FECHA('Recolher')}`);
}
function diario(){const c=presente();if(c)janela(`<h2>Presente do dia</h2><p>${S.seq>1?`${S.seq} dias seguidos na chapa!`:'Que bom te ver na chapa!'} Volte amanhã para ganhar mais.</p><div class="grande">${c} cupons</div>${FECHA('Pegar')}`)}
const tinha=carregaSalvo();missoes();R.evT=80;
if(tinha){voltou();diario()}else presente(),S.cup=0;
let ant=performance.now(),dv=0,ds=0;
/* a música tem relógio próprio para não falhar quando a tela engasga */
setInterval(musica,40);
function quadro(t){
  const dt=Math.min(.25,(t-ant)/1000);ant=t;
  if(!aberta)for(let r=dt;r>0;r-=.05)tick(Math.min(.05,r));
  desenha(dt);
  if((dv+=dt)>.2){dv=0;pintaTopo();pintaPainel();pintaNav()}
  if((ds+=dt)>5){ds=0;guarda()}
  requestAnimationFrame(quadro);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)guarda();else{voltou();ant=performance.now()}});
addEventListener('pagehide',guarda);
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(aberta)proxima();else jogoEl.classList.remove('aberto');return}
  if(aberta||e.ctrlKey||e.metaKey||e.altKey)return;const f=document.activeElement;
  if(e.key>='1'&&e.key<='8'){const i=+e.key-1;if(S.prod[i].l||i===0||S.prod[i-1].l)usa(i);return}
  const k=e.key.toLowerCase();
  if(k===' '){if(f&&f.tagName==='BUTTON')return;e.preventDefault();if(R.ev&&R.ev.k==='pombo')return xo();if(R.ev&&R.ev.k==='fiscal')return limpa(R.ev.s.findIndex(s=>!s.ok));serve(melhorServir()||R.fila.find(podeServir)||R.fila[0],true)}
  if(k==='r')pico();if(k==='e'&&R.enc)mandaEnc();if(k==='g')[...R.moedas].forEach(m=>recolhe(m));
});
largo.addEventListener('change',()=>{ultHtml='';pintaPainel(true)});
document.fonts&&document.fonts.ready.then(()=>{fundoK=''});
/* publicar versão nova recarrega a página em alguns lugares: guarda antes */
if(window.claude&&claude.hot&&claude.hot.snapshot)claude.hot.snapshot(()=>{guarda();return{}});
medir();pintaTopo();pintaPainel(true);pintaNav();requestAnimationFrame(quadro);
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
