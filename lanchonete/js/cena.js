/* A cena: fila, balcão, cozinha, partículas e toques. */
const $=s=>document.querySelector(s);
const tela=$('#tela'),cg=tela.getContext('2d');
const POUCO=matchMedia('(prefers-reduced-motion:reduce)');
let W=0,H=0,L={},fundo=null,fundoK='',T=0,treme=0;
const part=[],textos=[],saindo=[],pulo=PROD.map(()=>0),nega={};
const LOJA=[{t:'madeira',a:'#d62718',b:'#fff'},{t:'azulejo',a:'#1f7a8c',b:'#fff'},{t:'aco',a:'#d62718',b:'#ffc61a'},{t:'marmore',a:'#5a1f6e',b:'#ffc61a'}];

function medir(){
  const b=tela.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;H=b.height;DPR=Math.min(2.5,devicePixelRatio||1);tela.width=Math.round(W*DPR);tela.height=Math.round(H*DPR);
  const toldo=lim(H*.1,46,74),faixa=62,coz=lim(H*.42,190,430),cols=W/coz>3.6?8:4,lin=8/cols;
  const bal=H-coz-faixa-16;
  L={toldo,bal,faixa,fy:bal+16,coz:H-coz,ch:coz,cols,lin,cw:(W-12)/cols,cl:(coz-10)/lin};
  $('#faixa').style.top=L.fy+'px';$('#faixa').style.height=faixa+'px';fundoK='';$('#recados').style.bottom=(H-bal+8)+'px';
}
new ResizeObserver(medir).observe(tela);
const celula=i=>({x:6+(i%L.cols)*L.cw,y:L.coz+4+(i/L.cols|0)*L.cl,w:L.cw,h:L.cl});
const lugarX=l=>(l+.5)*W/lugares();
const escala=()=>Math.min((L.bal-L.toldo)/178,W/lugares()/62,2.1);
const estacaoMeio=i=>{const c=celula(i);return[c.x+c.w/2,c.y+c.h*.42]};

/* o que não muda a cada quadro fica pronto numa folha só */
function montaFundo(){
  const n=nivelLoja(),k=[W,H,DPR,S.cid%8,n].join();if(k===fundoK)return;fundoK=k;
  const est=LOJA[n];fundo=folha(W*DPR,H*DPR);const g=fundo.getContext('2d');
  g.drawImage(cenario(S.cid%8,W,L.bal+4),0,0);g.scale(DPR,DPR);
  /* postes da barraca */
  for(const x of[5,W-13]){g.fillStyle=grad(g,0,L.bal,'#e8e2d8','#8d867c');g.fillRect(x,L.toldo-6,8,L.bal-L.toldo+6)}
  /* tampo e frente do balcão */
  g.fillStyle='#0005';g.fillRect(0,L.bal-7,W,9);forra(g,n===0?'madeira':n===1?'madeira':n===2?'aco':'marmore',0,L.bal,W,16,.5);
  g.fillStyle='#fff5';g.fillRect(0,L.bal,W,2);g.fillStyle='#0004';g.fillRect(0,L.bal+13,W,4);
  forra(g,est.t,0,L.fy,W,L.faixa,.5);g.fillStyle=grad(g,L.fy,L.fy+L.faixa,'#0005','#0000','#0004');g.fillRect(0,L.fy,W,L.faixa);
  /* cozinha */
  forra(g,n<2?'tijolo':'azulejo',0,L.coz-4,W,L.ch+4,.4);g.fillStyle='#1a0c0699';g.fillRect(0,L.coz-4,W,L.ch+4);
  for(let i=0;i<8;i++){const c=celula(i);g.save();cx(g,c.x+3,c.y+3,c.w-6,c.h-6,12);g.shadowColor='#0009';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle='#777';g.fill();g.shadowColor='transparent';g.clip();forra(g,'aco',c.x+3,c.y+3,c.w-6,c.h-6,.6);g.fillStyle=grad(g,c.y,c.y+c.h,'#ffffff40','#0000','#0000','#0005');g.fillRect(c.x,c.y,c.w,c.h);g.restore();cx(g,c.x+3.8,c.y+3.8,c.w-7.6,c.h-7.6,11.5);g.strokeStyle='#ffffff55';g.lineWidth=1.2;g.stroke();
    /* o aparelho */
    const[a,b]=estacaoMeio(i),q=Math.min(c.w*.42,c.h*.36),tp=PROD[i].tipo;
    if(tp==='copo'){g.fillStyle=grad(g,b-q,b+q,'#f7fbfa','#b8c8c8');cx(g,a-q,b-q,q*2,q*2,10);g.fill();g.fillStyle='#1f7a8c';cx(g,a-q,b-q,q*2,q*.34,[10,10,0,0]);g.fill();g.fillStyle='#0002';bola(g,a,b+q*.82,q*.7,q*.13);g.fill()}
    else{g.save();cx(g,a-q-3,b-q-3,q*2+6,q*2+6,12);g.fillStyle='#3b3f44';g.fill();cx(g,a-q,b-q,q*2,q*2,9);g.clip();if(tp==='chapa')forra(g,'chapa',a-q,b-q,q*2,q*2,.5);else{g.fillStyle=grad(g,b-q,b+q,'#8a5208','#d8941c','#b87410');g.fillRect(a-q,b-q,q*2,q*2)}g.fillStyle=grad(g,b-q,b,'#000a','#0000');g.fillRect(a-q,b-q,q*2,q);g.restore()}
  }
  /* toldo */
  const m=Math.max(8,Math.round(W/56)),lw=W/m,hh=L.toldo;g.save();g.shadowColor='#0007';g.shadowBlur=10;g.shadowOffsetY=4;for(let i=0;i<m;i++){g.fillStyle=i%2?est.b:est.a;g.beginPath();g.moveTo(i*lw,0);g.lineTo((i+1)*lw+.5,0);g.lineTo((i+1)*lw+.5,hh-12);g.arc((i+.5)*lw,hh-12,lw/2,0,Math.PI);g.closePath();g.fill()}g.restore();
  g.globalAlpha=.35;g.globalCompositeOperation='multiply';forra(g,'pano',0,0,W,hh-10,.5);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=grad(g,0,hh,'#0000','#0003');g.fillRect(0,0,W,hh-12);
}

/* ---------- partículas e letras ---------- */
function solta(n,x,y,f){if(part.length>260||(POUCO.matches&&n>3))return;for(let i=0;i<n;i++)part.push({x,y,v:0,...f(i)})}
const confete=(x,y,n=30)=>solta(n,x,y,()=>({vx:rnd(-210,210),vy:rnd(-340,-90),g:560,t:1.5,m:1.5,c:um(['#ffc61a','#d62718','#1f9a5a','#2f8fd0','#fff']),q:rnd(4,8),k:'papel',a:rnd(0,6)}));
const vapor=(x,y)=>solta(1,x+rnd(-12,12),y,()=>({vx:rnd(-6,6),vy:rnd(-38,-20),g:0,t:1,m:1,c:'#ffffff',q:rnd(5,10),k:'fumo'}));
const faisca=(x,y,c='#ffd92e',n=12)=>solta(n,x,y,i=>({vx:Math.cos(i*TAU/n)*rnd(70,150),vy:Math.sin(i*TAU/n)*rnd(70,150),g:120,t:.55,m:.55,c,q:rnd(2,4.4),k:'ponto'}));
const diz=(x,y,txt,c='#fff',q=17)=>{if(textos.length>24)textos.shift();textos.push({x:lim(x,42,W-42),y,txt,c,q,t:0})};
const vibra=n=>{if(S.opts.vib&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
const moedaXY=m=>[m.x*W,L.bal+3+m.y*8];
ouvintes.push((n,d)=>{
  if(!W)return;
  const e=d.i!=null&&n!=='enc'?estacaoMeio(d.i):null,cxy=d.c&&d.c.lugar!=null?[lugarX(d.c.lugar),L.bal-escala()*60]:null;
  if(n==='perfeito'){faisca(...e);diz(e[0],e[1]-26,'NO PONTO!','#ffe04a',18);pulo[d.i]=1;vibra(12)}
  if(n==='saiu'&&!d.perf)pulo[d.i]=.6;
  if(n==='cedo'){diz(e[0],e[1]-22,'Cedo demais','#ffd0c4',14);vibra(25)}
  if(n==='cheia')diz(e[0],e[1]-22,'Estufa cheia','#fff',14);
  if(n==='nada'){nega[d.c.id]=.4;for(const x of falta(d.c))pulo[x.i]=1;vibra(20)}
  if(n==='servido'){saindo.push({c:d.c,x:cxy[0],t:0,ok:true});diz(cxy[0],cxy[1]-20,'+'+din(d.v),d.mao?'#ffe04a':'#fff',d.mao?20:15);if(d.mao)solta(6,cxy[0],cxy[1],()=>({vx:rnd(-90,90),vy:rnd(-200,-80),g:480,t:.8,m:.8,c:'#ffc61a',q:5,k:'moeda'}))}
  if(n==='embora'){saindo.push({c:d.c,x:cxy[0],t:0,ok:false});diz(cxy[0],cxy[1]-30,'Fui!','#ff9b85',18)}
  if(n==='moeda'){const[x,y]=d.m?moedaXY(d.m):[d.c.x*W,d.c.y*L.coz];diz(x,y-16,'+'+din(d.m?d.m.v:d.v),'#ffe04a',14);faisca(x,y,'#ffd92e',6)}
  if(n==='raro'){diz(cxy[0],L.toldo+30,'Freguês raro!','#ffe04a',18)}
  if(n==='marco'||n==='abriu'){confete(e[0],e[1],24);diz(e[0],e[1]-30,n==='abriu'?'Novo lanche!':'Valor dobrado!','#ffe04a',18)}
  if(n==='pico'){treme=.5;confete(W*.2,L.bal,26);confete(W*.8,L.bal,26);vibra([40,40,40])}
  if(n==='combo')diz(W/2,L.toldo+46,`Combo ${d.n}!`,'#ffe04a',26);
  if(n==='encOk'){confete(W*.8,L.fy,24);diz(W*.75,L.fy-12,'+'+din(d.v),'#ffe04a',20)}
  if(n==='evfim'&&d.v)diz(W/2,L.bal*.6,'+'+din(d.v),'#ffe04a',24);
  if(n==='limpou'){const s=R.ev&&R.ev.s?R.ev.s[d.j]:null;if(s)faisca(...sujeira(s),'#bff4ff',10)}
  if(n==='franquia'||n==='conquista')confete(W/2,L.bal*.6,60);
  if(n==='franquia'){part.length>200&&part.splice(0,80);saindo.length=0}
});
const sujeira=s=>[20+s.x*(W-40),L.coz+16+s.y*(L.ch-32)];

/* ---------- desenho ---------- */
function letra(g,txt,x,y,q,c,b=TRACO,l=4,f="'Lilita One',sans-serif",al='center'){g.font=`${q}px ${f}`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(l){g.strokeStyle=b;g.lineWidth=l;g.strokeText(txt,x,y)}g.fillStyle=c;g.fillText(txt,x,y)}
function desenhaMoeda(g,x,y,q){bola(g,x,y,q,q);pinta(g,grad(g,y-q,y+q,'#ffe681','#eda714'),'#8a5a08',Math.max(1,q*.16));g.font=`900 ${q*1.15}px Nunito,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#8a5a08';g.fillText('$',x,y+q*.06)}
function balao(g,c,x,topo,s){
  const it=c.it,q=lim(30*s,22,38),lw=Math.min(W/lugares()-4,it.length*(q+8)+10),cab=it.length*(q+8)+10>lw,cw=cab?q+20:lw,ch=(cab?it.length:1)*(q+6)+15,X=lim(x-cw/2,3,W-cw-3),Y=topo;
  const ok=completaria(c),pode=podeServir(c);
  g.save();g.shadowColor='#0006';g.shadowBlur=6;g.shadowOffsetY=2;cx(g,X,Y,cw,ch,10);g.fillStyle=ok?'#fff3b0':'#fff';g.fill();g.beginPath();g.moveTo(x-7,Y+ch-1);g.lineTo(x+7,Y+ch-1);g.lineTo(x,Y+ch+8);g.fill();g.restore();
  if(ok||c.raro){cx(g,X,Y,cw,ch,10);g.strokeStyle=ok?`rgba(31,154,60,${.65+.35*Math.sin(T*8)})`:'#e8a50e';g.lineWidth=3;g.stroke()}
  it.forEach((p,j)=>{const px=cab?X+q/2+4:X+9+q/2+j*(q+8),py=Y+5+q/2+(cab?j*(q+6):0),f=p.n-p.ok;g.globalAlpha=f?1:.35;lanche(g,PROD[p.i].id,px,py,q);g.globalAlpha=1;
    if(!f){g.strokeStyle='#1f9a3c';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(px-7,py);g.lineTo(px-1,py+6);g.lineTo(px+9,py-7);g.stroke()}else if(f>1)letra(g,'×'+f,px+q*.42,py+q*.34,14,'#fff',TRACO,3.5)});
  const k=c.pac/c.max;cx(g,X+6,Y+ch-8,cw-12,4.5,2);g.fillStyle='#0002';g.fill();cx(g,X+6,Y+ch-8,Math.max(3,(cw-12)*k),4.5,2);g.fillStyle=k>.5?'#2fa84a':k>.25?'#f0a51e':'#d62718';g.fill();
  c._b=[X,Y,cw,ch];return pode;
}
function fregues(g,c,s){
  const ent=Math.min(1,c.nasc/.5),e=1-Math.pow(1-ent,3),x0=lugarX(c.lugar),x=x0+(1-e)*(c.lugar<lugares()/2?-W*.4:W*.4),h=c.pac/c.max,anda=ent<1?Math.abs(Math.sin(c.nasc*18))*5:0,n=nega[c.id]>0?Math.sin(T*50)*5:0,resp=Math.sin(T*2.4+c.id)*.012;
  if(c.raro){const q=g.createRadialGradient(x,L.bal-60*s,0,x,L.bal-60*s,80*s);q.addColorStop(0,'#ffe04abb');q.addColorStop(1,'#ffe04a00');g.fillStyle=q;g.fillRect(x-90*s,L.bal-150*s,180*s,150*s)}
  g.save();g.translate(x+n+(h<.25?Math.sin(T*30)*1.2:0),L.bal+2-anda);g.scale(s,s*(1+resp));desenhaGente(g,c,h,T);g.restore();
  if(ent>=.8)balao(g,c,x0,Math.max(L.toldo+5,L.bal-s*(c.raro?118:106)-Math.max(50,30*s+24)-(c.it.length>1&&W/lugares()<92?32*s:0)),s);
}
function estacao(g,i,quer){
  const c=celula(i),p=S.prod[i],e=R.est[i],[a,b0]=estacaoMeio(i),q=Math.min(c.w*.42,c.h*.36),id=PROD[i].id,b=b0;
  if(!p.l){
    cx(g,c.x+3,c.y+3,c.w-6,c.h-6,12);g.fillStyle='#1a0c06b8';g.fill();const prox=i===0||S.prod[i-1].l>0;
    g.globalAlpha=prox?.8:.28;lanche(g,id,a,b-2,q*1.6);g.globalAlpha=1;
    if(prox){const pode=S.money>=PROD[i].custo,w=Math.min(c.w-14,104),y=c.y+c.h-31;g.save();g.translate(a,y+12);if(pode)g.scale(1+Math.sin(T*6)*.04,1+Math.sin(T*6)*.04);g.rotate(-.03);cx(g,-w/2,-12,w,25,4);g.fillStyle=pode?'#ffd21f':'#cbbd96';g.fill();letra(g,din(PROD[i].custo),0,1,lim(w/6,12,16),pode?'#b3150a':'#5a4a34',null,0);g.restore()}
    return;
  }
  const coz=e.t>=0,k=coz?lim(e.t/e.d,0,1):0,z=faixa(),our=coz&&k>=1-z&&!e.errou,tp=PROD[i].tipo;
  if(coz&&tp==='chapa'){const l=g.createRadialGradient(a,b+q*.7,2,a,b+q*.7,q*1.1);l.addColorStop(0,`rgba(255,130,30,${.55+.2*Math.sin(T*23+i)})`);l.addColorStop(1,'rgba(255,90,0,0)');g.fillStyle=l;g.fillRect(a-q,b-q,q*2,q*2);for(let f=0;f<5;f++){const fx=a-q*.7+f*q*.35,fh=q*(.22+.14*Math.sin(T*17+f*2));g.beginPath();g.moveTo(fx-q*.12,b+q*.97);g.quadraticCurveTo(fx,b+q-fh*2.4,fx+q*.12,b+q*.97);g.fillStyle=f%2?'#ffc02a':'#ff7a1a';g.fill()}}
  if(tp==='oleo'){const nb=coz?11:3;for(let f=0;f<nb;f++){const u=(T*(coz?1.5:.4)+f*.37)%1;bola(g,a+Math.sin(f*7.3)*q*.8,b+Math.cos(f*4.1)*q*.75,(1-u)*(coz?5:2.4)+1);g.strokeStyle=`rgba(255,235,150,${u})`;g.lineWidth=1.4;g.stroke()}}
  if(coz){
    const bal=POUCO.matches?0:Math.sin(T*20+i)*1.2;
    if(tp==='copo'){g.save();g.globalAlpha=.25;lanche(g,id,a,b+2,q*1.5);g.globalAlpha=1;g.beginPath();g.rect(a-q,b+2+q*.75-q*1.5*k,q*2,q*1.5*k+1);g.clip();lanche(g,id,a+bal,b+2,q*1.5);g.restore()}
    else{g.globalAlpha=.5+.5*k;lanche(g,id,a+bal,b,q*(1.25+.25*k));g.globalAlpha=1}
    /* anel do preparo com a faixa dourada no fim */
    const r=q*1.02,A=-Math.PI/2;g.lineCap='butt';g.lineWidth=7;g.strokeStyle='#1a0c06cc';g.beginPath();g.arc(a,b,r,0,TAU);g.stroke();
    if(!e.errou){g.lineWidth=7;g.strokeStyle=our?'#fff27a':'#ffc61a';g.beginPath();g.arc(a,b,r,A+TAU*(1-z),A+TAU);g.stroke()}
    g.lineWidth=4;g.strokeStyle=e.errou?'#b9a99a':our?'#fff':'#4fd06b';g.beginPath();g.arc(a,b,r,A,A+TAU*k);g.stroke();
    if(our&&e.d>1)letra(g,'AGORA!',a,b,lim(q*.5,15,24)*(1+Math.sin(T*22)*.06),'#fff27a',TRACO,5);
    if(Math.random()<.05)vapor(a,b-q*.4);
  }else if(!prontos(i)){g.globalAlpha=.42;lanche(g,id,a,b,q*1.35);g.globalAlpha=1;if(quer)letra(g,'Toque',a,b,15,'#fff',TRACO,4)}
  const n=prontos(i);
  if(n&&!coz){pulo[i]=Math.max(0,pulo[i]);const s=1+pulo[i]*.22;for(let j=Math.min(n,3)-1;j>=0;j--)lanche(g,id,a+j*7-(Math.min(n,3)-1)*3.5,b-j*4,q*1.42*s)}
  /* etiqueta: quantos prontos e quantos pedem */
  const y=c.y+c.h-17,sel=(x,t,f,cor)=>{g.font="15px 'Lilita One',sans-serif";const w=Math.max(26,g.measureText(t).width+13);cx(g,x-w/2,y-11,w,22,11);g.fillStyle=f;g.fill();letra(g,t,x,y+1,15,cor,null,0)};
  sel(a-(quer?c.w*.2:0),n+(e.p?' ★':''),n?(e.p?'#ffc61a':'#fff'):'#1a0c0699',n?TRACO:'#fff9');
  if(quer)sel(a+c.w*.2,'pede '+quer,n>=quer?'#2fa84a':'#d62718','#fff');
  if(quer>n&&!coz){cx(g,c.x+3.5,c.y+3.5,c.w-7,c.h-7,12);g.strokeStyle=`rgba(255,198,26,${.55+.45*Math.sin(T*7)})`;g.lineWidth=3;g.stroke()}
  if(p.c){g.save();g.translate(c.x+20,c.y+22);bola(g,0,0,11.5);pinta(g,'#1f7a8c','#fff',1.6);g.fillStyle='#fff';for(const[u,v,w]of[[-4,-2,3.6],[0,-4,4],[4,-2,3.6]]){bola(g,u,v,w);g.fill()}g.fillRect(-4.6,0,9.2,5.4);g.restore()}
  if(lote(i)>1)letra(g,'×'+lote(i),c.x+c.w-19,c.y+20,14,'#fff',TRACO,3.5);
}
/* dica com seta para quem está começando */
function guia(){
  if(S.stat.serv>3||S.cid)return null;
  const c=R.fila[0],e=R.est[0];
  if(c&&completaria(c)&&c.nasc>.6)return{x:lugarX(c.lugar),y:L.bal-escala()*55,txt:'Pronto! Toque no freguês para entregar'};
  if(e.t>=0)return{x:estacaoMeio(0)[0],y:estacaoMeio(0)[1]-10,txt:'Toque de novo no dourado: vale o dobro'};
  if(c)return{x:estacaoMeio(0)[0],y:estacaoMeio(0)[1]-10,txt:'Toque na chapa para preparar'};
  return null;
}
function desenha(dt){
  if(!W)return;T+=dt;montaFundo();const g=cg;g.setTransform(DPR,0,0,DPR,0,0);
  treme=Math.max(0,treme-dt);if(treme&&!POUCO.matches)g.translate(rnd(-4,4)*treme,rnd(-4,4)*treme);
  g.drawImage(fundo,0,0,W,H);
  /* anoitece devagar */
  const noite=lim(Math.sin(S.stat.foi/150-1.2)*1.5-.35,0,1);
  if(noite>0){g.fillStyle=`rgba(16,14,58,${noite*.52})`;g.fillRect(0,L.toldo-12,W,L.bal-L.toldo+12)}
  if(noite>.05||nivelLoja()>0){const n=Math.ceil(W/46);g.strokeStyle='#2a1a10';g.lineWidth=1.4;g.beginPath();for(let i=0;i<=n;i++)g.lineTo(i*W/n,L.toldo+4+(i%2?9:0));g.stroke();for(let i=0;i<=n;i++){const x=i*W/n,y=L.toldo+7+(i%2?9:0),c=R.pico>0?['#ff5a3a','#ffe04a','#5ad07a'][(i+(T*6|0))%3]:'#ffe9a0';if(noite>.05||R.pico>0){const l=g.createRadialGradient(x,y,0,x,y,26);l.addColorStop(0,c);l.addColorStop(1,'#ffe9a000');g.globalAlpha=R.pico>0?.7:noite*.7;g.fillStyle=l;g.fillRect(x-26,y-26,52,52);g.globalAlpha=1}bola(g,x,y,3.6,4.4);g.fillStyle=c;g.fill()}}
  const s=escala();
  for(const q of saindo){q.t+=dt;const d=q.x<W/2?-1:1;g.save();g.globalAlpha=Math.max(0,1-q.t*1.1);g.translate(q.x+d*q.t*q.t*W*.6,L.bal+2-Math.abs(Math.sin(q.t*13))*7);g.scale(s*.96,s*.96);desenhaGente(g,q.c,q.ok?1:.1,T);g.restore()}
  for(let i=saindo.length;i--;)if(saindo[i].t>.9)saindo.splice(i,1);
  for(const k in nega){nega[k]-=dt;if(nega[k]<=0)delete nega[k]}
  for(const c of R.fila)fregues(g,c,s);
  /* o balcão cobre os pés */
  g.drawImage(fundo,0,L.bal*DPR,W*DPR,(H-L.bal)*DPR,0,L.bal,W,H-L.bal);
  for(const m of R.moedas){const[x,y]=moedaXY(m),p=Math.abs(Math.sin(Math.min(1,m.nasc*2.4)*Math.PI))*24;if(m.t>3||Math.sin(T*14)>-.3)desenhaMoeda(g,x,y-p,11)}
  const quer=PROD.map(()=>0);for(const c of R.fila)for(const x of c.it)quer[x.i]+=x.n-x.ok;
  for(let i=0;i<8;i++){pulo[i]=Math.max(0,pulo[i]-dt*3);estacao(g,i,quer[i])}
  acontece(g);
  for(let i=part.length;i--;){const p=part[i];p.t-=dt;if(p.t<=0){part.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=p.t/p.m;g.globalAlpha=p.k==='fumo'?k*.32:Math.min(1,k*2);
    if(p.k==='moeda')desenhaMoeda(g,p.x,p.y,p.q);else if(p.k==='papel'){g.save();g.translate(p.x,p.y);g.rotate(p.a+p.t*7);g.fillStyle=p.c;g.fillRect(-p.q/2,-p.q/3,p.q,p.q*.66);g.restore()}else{bola(g,p.x,p.y,p.k==='fumo'?p.q*(1.8-k):p.q*k);g.fillStyle=p.c;g.fill()}}
  g.globalAlpha=1;
  letreiro(g);
  for(let i=textos.length;i--;){const t=textos[i];t.t+=dt;if(t.t>1.15){textos.splice(i,1);continue}g.globalAlpha=Math.min(1,(1.15-t.t)*3);const e=Math.min(1,t.t*7);letra(g,t.txt,t.x,t.y-t.t*34,t.q*(.6+.4*e),t.c,TRACO,5)}
  g.globalAlpha=1;
  const d=guia();if(d){const y=d.y+Math.sin(T*6)*6;g.save();g.translate(d.x,y-22);g.beginPath();g.moveTo(0,22);g.lineTo(-17,0);g.lineTo(-7,0);g.lineTo(-7,-20);g.lineTo(7,-20);g.lineTo(7,0);g.lineTo(17,0);g.closePath();pinta(g,'#ffd21f',TRACO,3);g.restore();g.font="17px 'Lilita One',sans-serif";const w=Math.min(W-12,g.measureText(d.txt).width+26),X=lim(d.x-w/2,6,W-w-6),Y=d.y>L.coz?L.bal-42:Math.max(L.toldo+4,d.y-86);cx(g,X,Y,w,34,8);pinta(g,'#ffd21f',TRACO,2.5);g.fillStyle='#7a1008';g.textAlign='center';g.textBaseline='middle';g.fillText(d.txt,X+w/2,Y+18,w-14)}
}
/* placa no toldo: nome da cidade ou o combo */
function letreiro(g){
  const cb=R.combo>=3,txt=cb?`Combo ${R.combo}  ×${comboX().toFixed(2).replace('.',',')}`:cidade().nome+(volta()>1?` ${volta()}`:''),q=lim(L.toldo*.4,19,28);
  g.font=`${q}px 'Lilita One',sans-serif`;const w=g.measureText(txt).width+34,h=q+14,x=W/2-w/2,y=5+(cb?Math.sin(T*9)*1.2:0);
  g.save();g.shadowColor='#0008';g.shadowBlur=6;g.shadowOffsetY=2;cx(g,x,y,w,h,7);g.fillStyle=cb?'#d62718':'#ffd21f';g.fill();g.restore();cx(g,x,y,w,h,7);g.strokeStyle=cb?'#ffd21f':'#7a1008';g.lineWidth=3;g.stroke();
  letra(g,txt,W/2,y+h/2+1,q,cb?'#fff':'#a3130a',null,0);if(cb){g.fillStyle='#ffd21f';g.fillRect(x+6,y+h-6,(w-12)*lim(R.comboT/comboTempo(),0,1),3)}
}
function acontece(g){
  const e=R.ev;if(!e)return;
  if(e.k==='fiscal')for(const s of e.s)if(!s.ok){const[x,y]=sujeira(s),q=17+Math.sin(T*8+s.g)*1.6;g.save();g.translate(x,y);g.beginPath();for(let i=0;i<14;i++){const a=i*TAU/14,r=q*(i%2?.78:1.12+.12*Math.sin(s.g+i));g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();pinta(g,'#7a8a2a','#38420c',2.5);for(const[a,b,r]of[[-5,-4,3.6],[6,2,2.8],[-1,7,2.3]]){bola(g,a,b,r);g.fillStyle='#b9c95a';g.fill()}g.restore()}
  if(e.k==='moedas')for(const c of e.c)desenhaMoeda(g,c.x*W,c.y*L.coz,17+Math.sin(T*5+c.g)*2);
  if(e.k==='pombo'){const d=e.d,x=(d>0?e.x:1-e.x)*W,y=L.toldo+e.y*(L.bal-L.toldo)+Math.sin(T*5)*9;e._p=[x,y];g.save();g.translate(x,y);g.scale(d*1.5,1.5);const a=Math.sin(T*24)*12;g.beginPath();g.moveTo(-20,2);g.lineTo(-33,-3);g.lineTo(-31,8);g.closePath();pinta(g,'#6a7484',TRACO,1.6);bola(g,0,0,20,11);pinta(g,'#8f9aac',TRACO,1.8);bola(g,17,-9,7.6);pinta(g,'#5f8a7c',TRACO,1.8);g.fillStyle='#ff9a2a';g.beginPath();g.moveTo(24,-10);g.lineTo(31,-7);g.lineTo(23,-5);g.fill();g.fillStyle='#fff';bola(g,19,-11,2.3);g.fill();g.fillStyle='#000';bola(g,19.6,-11,1.1);g.fill();g.beginPath();g.moveTo(-9,-4);g.quadraticCurveTo(-4,-20-a,-15,-24-a);g.quadraticCurveTo(14,-20-a,9,-3);g.closePath();pinta(g,'#b4bdca',TRACO,1.8);g.restore()}
}

/* ---------- toques ---------- */
function tocou(x,y,arrasta){
  const e=R.ev;
  if(e){
    if(e.k==='pombo'&&e._p&&Math.hypot(x-e._p[0],y-e._p[1])<58)return xo(),true;
    if(e.k==='moedas')for(const c of e.c)if(Math.hypot(x-c.x*W,y-c.y*L.coz)<34){pegaChuva(c);return true}
    if(e.k==='fiscal'){const j=e.s.findIndex(s=>{if(s.ok)return false;const[a,b]=sujeira(s);return Math.hypot(x-a,y-b)<30});if(j>=0){limpa(j);return true}}
  }
  let pegou=false;for(const m of[...R.moedas]){const[a,b]=moedaXY(m);if(Math.hypot(x-a,y-b)<(arrasta?26:22)){recolhe(m);pegou=true}}
  if(pegou||arrasta)return pegou;
  if(y<L.bal+8){const c=R.fila.filter(c=>c.nasc>.4).map(c=>({c,d:Math.abs(lugarX(c.lugar)-x)})).sort((a,b)=>a.d-b.d)[0];if(c&&c.d<Math.max(34,W/lugares()/2)){serve(c.c,true);return true}return false}
  if(y>=L.coz)for(let i=0;i<8;i++){const c=celula(i);if(x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h){usa(i);return true}}
  return false;
}
function usa(i){if(S.prod[i].l)toca(i);else if((i===0||S.prod[i-1].l)&&!compra(i)){const[a,b]=estacaoMeio(i);diz(a,b,'Falta '+din(PROD[i].custo-S.money),'#ffd0c4',14)}}
const ponto=e=>{const b=tela.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
tela.addEventListener('pointerdown',e=>{e.preventDefault();tela.focus({preventScroll:true});tocou(...ponto(e),false)});
tela.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')tocou(...ponto(e),true)});
tela.addEventListener('contextmenu',e=>e.preventDefault());
