/* Desenhos e texturas: tudo gerado aqui, sem imagem de fora. */
const TAU=Math.PI*2;
const folha=(w,h=w)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
/* sorteio que sempre dá o mesmo resultado para a mesma semente */
const sorte=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tom=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(lim(k<0?v*(1+k):v+(255-v)*k,0,255));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};

/* ---------- texturas ---------- */
const _tex={};
function textura(nome){
  if(_tex[nome])return _tex[nome];
  const n=256,c=folha(n),g=c.getContext('2d'),r=sorte(nome.length*77+nome.charCodeAt(0));
  const grao=(f,cor='0,0,0')=>{const d=g.getImageData(0,0,n,n),p=d.data;for(let i=0;i<p.length;i+=4){const v=(r()-.5)*f;p[i]+=v;p[i+1]+=v;p[i+2]+=v}g.putImageData(d,0,0)};
  if(nome==='madeira'){
    for(let k=0;k<4;k++){const y=k*64;g.fillStyle=['#a8682f','#9c5d28','#b0713a','#a06330'][k];g.fillRect(0,y,n,64);
      for(let i=0;i<26;i++){const a=y+r()*64,am=1+r()*3;g.strokeStyle=`rgba(${r()<.6?'70,34,10':'225,165,100'},${.08+r()*.2})`;g.lineWidth=.6+r()*1.8;g.beginPath();for(let x=0;x<=n;x+=16)g.lineTo(x,a+Math.sin(x/n*TAU*(1+(i%2)))*am);g.stroke()}
      const kx=30+r()*190,ky=y+20+r()*24;for(let i=5;i>0;i--){g.strokeStyle=`rgba(70,32,8,${.5-i*.07})`;g.lineWidth=1.4;g.beginPath();g.ellipse(kx,ky,i*4,i*1.9,0,0,TAU);g.stroke()}
      g.fillStyle='#4a240c';g.fillRect(0,y,n,2.5);g.fillStyle='rgba(255,220,170,.22)';g.fillRect(0,y+2.5,n,1.5)}
    grao(16);
  }else if(nome==='aco'){
    g.fillStyle='#8f9aa3';g.fillRect(0,0,n,n);for(let i=0;i<900;i++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'30,40,50'},${r()*.09})`;g.fillRect(0,r()*n,n,.5+r())}
    for(let i=0;i<14;i++){g.strokeStyle=`rgba(255,255,255,${.05+r()*.12})`;g.lineWidth=.7;const x=r()*n,y=r()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+20+r()*40,y+r()*14-7);g.stroke()}grao(9);
  }else if(nome==='azulejo'){
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*64,Y=y*64,k=r();g.fillStyle=k<.12?'#d8e9ea':k<.3?'#eef5f3':'#f7faf7';g.fillRect(X,Y,64,64);
      const b=g.createLinearGradient(X,Y,X+64,Y+64);b.addColorStop(0,'rgba(255,255,255,.9)');b.addColorStop(.3,'rgba(255,255,255,0)');b.addColorStop(1,'rgba(90,120,130,.22)');g.fillStyle=b;g.fillRect(X+3,Y+3,58,58);
      if((x+y)%2===0){g.fillStyle='#1f7a8c';g.save();g.translate(X+32,Y+32);for(let q=0;q<4;q++){g.rotate(Math.PI/2);g.beginPath();g.ellipse(0,-13,5,11,0,0,TAU);g.fill()}g.fillStyle='#ffc61a';g.beginPath();g.arc(0,0,5,0,TAU);g.fill();g.restore()}
      g.strokeStyle='#b9c4c2';g.lineWidth=3;g.strokeRect(X,Y,64,64)}grao(8);
  }else if(nome==='marmore'){
    g.fillStyle='#efe9e4';g.fillRect(0,0,n,n);for(let i=0;i<16;i++){g.strokeStyle=`rgba(${r()<.7?'120,105,105':'200,140,90'},${.08+r()*.22})`;g.lineWidth=.6+r()*3;let x=r()*n,y=-10;g.beginPath();g.moveTo(x,y);while(y<n+10){x+=(r()-.45)*34;y+=10+r()*18;g.lineTo(x,y)}g.stroke()}grao(8);
  }else if(nome==='tijolo'){
    g.fillStyle='#c9b8a2';g.fillRect(0,0,n,n);for(let y=0;y<8;y++)for(let x=-1;x<5;x++){const X=x*64+(y%2)*32+2,Y=y*32+2;g.fillStyle=['#a5482f','#b45436','#96402a','#ad4d38'][(((x+4)%4)+y*3)%4];g.fillRect(X,Y,60,28);g.fillStyle='rgba(255,220,190,.16)';g.fillRect(X,Y,60,3);g.fillStyle='rgba(40,8,0,.25)';g.fillRect(X,Y+25,60,3)}grao(30);
  }else if(nome==='chapa'){
    g.fillStyle='#33302f';g.fillRect(0,0,n,n);for(let i=0;i<240;i++){g.fillStyle=`rgba(${r()<.5?'95,60,35':'10,8,8'},${r()*.24})`;g.beginPath();g.ellipse(r()*n,r()*n,2+r()*16,1+r()*7,r()*3,0,TAU);g.fill()}grao(20);
  }else if(nome==='pano'){
    g.fillStyle='#fff';g.fillRect(0,0,n,n);for(let i=0;i<n;i+=3){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(i,0,1,n);g.fillRect(0,i,n,1)}grao(10);
  }else{ /* piso */
    g.fillStyle='#8d8a86';g.fillRect(0,0,n,n);for(let i=0;i<500;i++){g.fillStyle=`rgba(${r()<.5?'255,250,240':'20,20,25'},${r()*.16})`;g.beginPath();g.arc(r()*n,r()*n,r()*2.6,0,TAU);g.fill()}g.strokeStyle='rgba(30,30,30,.4)';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);g.strokeRect(128,0,128,128);grao(16);
  }
  return _tex[nome]=c;
}
function forra(g,nome,x,y,w,h,esc=1){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(esc,esc);g.fillStyle=g.createPattern(textura(nome),'repeat');g.fillRect(0,0,w/esc,h/esc);g.restore()}

/* ---------- ajudantes ---------- */
const cx=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const bola=(g,x,y,rx,ry=rx,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU)};
const grad=(g,y0,y1,...c)=>{const l=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>l.addColorStop(i/(c.length-1),k));return l};
const pinta=(g,f,s,w=3)=>{g.fillStyle=f;g.fill();if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
const TRACO='#3a1a0c';

/* ---------- lanches: caixa de 100 por 100 ---------- */
const LANCHE={
  dog(g){
    g.save();g.translate(50,52);g.rotate(-.22);
    cx(g,-44,-4,88,31,16);pinta(g,grad(g,-4,27,'#f0b060','#c77a2c'),TRACO);
    cx(g,-48,-17,96,25,13);pinta(g,grad(g,-17,8,'#e2603c','#a32c17'),TRACO);
    g.fillStyle='#ffffff55';cx(g,-38,-14,62,5,3);g.fill();
    g.lineJoin='round';g.lineCap='round';g.beginPath();for(let x=-40;x<=40;x+=8)g.lineTo(x,(x/8&1?-11:0));g.strokeStyle='#8a5a00';g.lineWidth=8;g.stroke();g.strokeStyle='#ffd02a';g.lineWidth=5;g.stroke();
    cx(g,-44,4,88,24,[5,5,14,14]);pinta(g,grad(g,4,28,'#f7c47c','#d08a3a'),TRACO);
    const r=sorte(4);g.strokeStyle='#ffe58a';g.lineWidth=2.4;for(let i=0;i<20;i++){const x=-38+r()*76,y=-1+r()*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*10-5,y+r()*7-3);g.stroke()}
    g.fillStyle='#4f9d2f';for(let i=0;i<9;i++){bola(g,-36+r()*72,r()*6,1.8);g.fill()}g.restore();
  },
  caldo(g){
    g.strokeStyle='#d62718';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(56,34);g.lineTo(66,6);g.lineTo(76,3);g.stroke();
    g.beginPath();g.moveTo(24,22);g.lineTo(76,22);g.lineTo(69,92);g.quadraticCurveTo(50,97,31,92);g.closePath();pinta(g,'#eafbe5cc',TRACO);
    g.beginPath();g.moveTo(27,35);g.lineTo(73,35);g.lineTo(68,89);g.quadraticCurveTo(50,94,32,89);g.closePath();pinta(g,grad(g,35,92,'#d9e86a','#8fae22'));
    bola(g,50,35,23,5);pinta(g,'#f5f9c9');g.fillStyle='#fff9';for(const[x,y]of[[40,52],[55,60],[45,72]]){g.save();g.translate(x,y);g.rotate(x);cx(g,-6,-6,12,12,3);g.fill();g.restore()}
    g.fillStyle='#ffffff99';cx(g,31,42,5,38,3);g.fill();
    g.save();g.translate(76,26);bola(g,0,0,13);pinta(g,'#58a83a',TRACO);bola(g,0,0,9.5);pinta(g,'#dff29a');g.strokeStyle='#8cc152';g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(i*TAU/6)*9,Math.sin(i*TAU/6)*9);g.stroke()}g.restore();
  },
  pastel(g){
    g.save();g.translate(50,52);g.rotate(-.12);cx(g,-43,-27,86,54,6);pinta(g,grad(g,-27,27,'#ffd57e','#e39a34'),TRACO);
    g.strokeStyle='#b06a18';g.lineWidth=2.5;for(let x=-38;x<=38;x+=6.3){g.beginPath();g.moveTo(x,-26);g.lineTo(x,-20);g.moveTo(x,20);g.lineTo(x,26);g.stroke()}for(let y=-17;y<=17;y+=6){g.beginPath();g.moveTo(-42,y);g.lineTo(-36,y);g.moveTo(36,y);g.lineTo(42,y);g.stroke()}
    const r=sorte(8);for(let i=0;i<13;i++){bola(g,-28+r()*56,-14+r()*28,2+r()*5,1.6+r()*3.6,r());pinta(g,'#f9e0a0','#c98228',1.3)}
    g.fillStyle='#fff6';cx(g,-32,-17,34,4,2);g.fill();g.restore();
  },
  coxinha(g){
    g.beginPath();g.moveTo(50,7);g.bezierCurveTo(56,28,86,46,86,69);g.bezierCurveTo(86,88,69,95,50,95);g.bezierCurveTo(31,95,14,88,14,69);g.bezierCurveTo(14,46,44,28,50,7);pinta(g,grad(g,8,95,'#f2b04c','#d9832a','#a8551a'),TRACO);
    const r=sorte(3);for(let i=0;i<120;i++){const y=30+r()*60,w=(y-14)*.52;if(w>34&&y>86)continue;g.fillStyle=r()<.5?'#ffd98a99':'#8a430f66';g.fillRect(50+(r()-.5)*Math.min(64,w*1.7),y,2.4,2.4)}
    g.fillStyle='#fff5';bola(g,34,58,5,14,.4);g.fill();
  },
  espeto(g){
    g.save();g.translate(50,50);g.rotate(-.75);g.strokeStyle=TRACO;g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(-54,0);g.lineTo(50,0);g.stroke();g.strokeStyle='#e8c48a';g.lineWidth=3.6;g.stroke();
    [[-28,'#8c3b1c'],[-10,'#3f9a3a'],[5,'#a34722'],[23,'#d9392a'],[36,'#7d3216']].forEach(([x,c],i)=>{const w=i%2?11:18,h=i%2?27:30;cx(g,x-w/2,-h/2,w,h,6);pinta(g,grad(g,-15,15,tom(c,.25),tom(c,-.25)),TRACO);if(!(i%2)){g.strokeStyle='#2a0d05aa';g.lineWidth=2.6;for(const k of[-6,2,10]){g.beginPath();g.moveTo(x-w/2+2,k);g.lineTo(x+w/2-2,k-4);g.stroke()}}});g.restore();
  },
  acaraje(g){
    bola(g,50,58,40,33);pinta(g,grad(g,25,91,'#c9682a','#8a3a12'),TRACO);const r=sorte(12);for(let i=0;i<60;i++){const a=r()*TAU,k=Math.sqrt(r());g.fillStyle=r()<.5?'#f0a45a88':'#5a200a77';bola(g,50+Math.cos(a)*k*35,60+Math.sin(a)*k*27,1.6);g.fill()}
    g.beginPath();g.moveTo(14,50);g.quadraticCurveTo(50,72,86,50);g.quadraticCurveTo(80,24,50,26);g.quadraticCurveTo(20,24,14,50);pinta(g,'#ffcf5a',TRACO);
    g.fillStyle='#f39a22';for(let i=0;i<9;i++){bola(g,22+r()*56,38+r()*14,5,3.4,r()*3);g.fill()}
    for(const[x,y]of[[30,36],[50,32],[69,38]]){g.beginPath();g.arc(x,y,8,.4,4.6);g.strokeStyle='#8a2f16';g.lineWidth=8;g.stroke();g.strokeStyle='#ff9270';g.lineWidth=5;g.stroke()}
    g.fillStyle='#4f9d2f';for(let i=0;i<8;i++){g.fillRect(24+r()*52,34+r()*18,4,3)}g.fillStyle='#d62718';for(let i=0;i<7;i++){g.fillRect(24+r()*52,34+r()*18,4,4)}
  },
  acai(g){
    g.beginPath();g.moveTo(10,44);g.quadraticCurveTo(14,92,50,93);g.quadraticCurveTo(86,92,90,44);g.closePath();pinta(g,grad(g,44,93,'#8a4a22','#5a2a10'),TRACO);g.strokeStyle='#ffc61a';g.lineWidth=4;g.beginPath();g.moveTo(16,62);g.quadraticCurveTo(50,76,84,62);g.stroke();
    bola(g,50,44,40,17);pinta(g,'#2c0f38',TRACO);g.beginPath();g.moveTo(14,44);g.bezierCurveTo(18,14,38,26,48,12);g.bezierCurveTo(60,24,84,16,86,44);g.quadraticCurveTo(50,62,14,44);pinta(g,grad(g,12,54,'#6a2a84','#3c1450'));
    for(const[x,y]of[[27,38],[40,45],[33,28]]){bola(g,x,y,8.5,6.5,-.2);pinta(g,'#ffe9a0','#b98a2a',1.8);g.fillStyle='#8a6a2a';for(let i=0;i<3;i++){bola(g,x+Math.cos(i*2.1)*2.4,y+Math.sin(i*2.1)*2,.9);g.fill()}}
    g.beginPath();g.moveTo(66,20);g.bezierCurveTo(82,20,80,38,68,44);g.bezierCurveTo(54,38,52,22,66,20);pinta(g,'#e5312b','#7a100c',2);g.fillStyle='#ffe08a';for(const[x,y]of[[62,28],[70,28],[66,35]])g.fillRect(x,y,2,2.6);g.fillStyle='#4f9d2f';bola(g,67,20,8,3);g.fill();
    const r=sorte(5);g.fillStyle='#d79b4e';for(let i=0;i<14;i++)g.fillRect(44+r()*34,40+r()*11,3.4,2.6);
  },
  xtudo(g){
    cx(g,12,78,76,16,[4,4,10,10]);pinta(g,grad(g,78,94,'#efb25e','#b9752a'),TRACO);
    const cam=(y,h,c,w=78)=>{cx(g,50-w/2,y,w,h,h/2);pinta(g,c,TRACO,2.4)};
    cam(69,11,grad(g,69,80,'#7a3a1a','#4a1e0a'));
    g.beginPath();g.moveTo(10,64);g.lineTo(90,64);g.lineTo(80,72);g.lineTo(70,65);g.lineTo(52,75);g.lineTo(38,66);g.lineTo(22,73);g.closePath();pinta(g,'#ffc72a',TRACO,2);
    cam(57,8,'#e5533a',74);cam(50,9,'#fff',80);bola(g,60,53,8,4);pinta(g,'#ffb31a');
    g.beginPath();g.moveTo(8,48);for(let i=0;i<=12;i++)g.lineTo(8+i*7,48+(i%2?7:-1));g.lineTo(90,42);g.lineTo(10,42);g.closePath();pinta(g,'#6cbf3a',TRACO,2);
    g.beginPath();g.moveTo(10,44);g.bezierCurveTo(8,6,92,6,90,44);g.quadraticCurveTo(50,50,10,44);pinta(g,grad(g,12,46,'#ffc97a','#cf8430'),TRACO);
    g.fillStyle='#fff2cc';for(const[x,y,a]of[[30,27,.4],[44,20,-.3],[58,19,.5],[70,27,-.4],[52,31,.2],[38,35,-.2],[64,36,.3]]){bola(g,x,y,3.4,2,a);g.fill()}
    g.fillStyle='#fff6';bola(g,30,21,9,3,-.5);g.fill();g.strokeStyle='#c89a5a';g.lineWidth=2.4;g.beginPath();g.moveTo(50,16);g.lineTo(50,1);g.stroke();g.beginPath();g.moveTo(50,0);g.lineTo(66,4);g.lineTo(50,9);pinta(g,'#d62718');
  }};
const _spr={};
/* desenha uma vez no tamanho pedido e reaproveita */
function lanche(g,id,x,y,t){
  const px=Math.ceil(t*DPR/8)*8,k=id+px;let c=_spr[k];
  if(!c){c=_spr[k]=folha(px);const q=c.getContext('2d');q.scale(px/108,px/108);q.translate(4,4);LANCHE[id](q)}
  g.drawImage(c,x-t/2,y-t/2,t,t);
}
let DPR=1;

/* ---------- gente ---------- */
const PELE=['#ffd9b8','#f0bd93','#d99a6a','#b87447','#8d5430','#633a20'],CAB=['#1d1310','#3a2214','#6d3c1c','#a8692c','#d9a441','#8f8a88','#b3342b'],ROUPA=['#d62718','#1f7a8c','#f28c1b','#3f8f3a','#7a4bb0','#e0578f','#2f5fc4','#f2c12e','#444a55','#ececec'];
/* corpo da cintura para cima; origem no centro da base, 100 de altura. h: humor de 0 a 1 */
function rosto(g,h,t,o={}){
  const pisca=(t*.9+(o.f||0))%3.4<.12;
  g.fillStyle=o.olho||'#241208';for(const s of[-1,1]){if(pisca&&!o.fixo)g.fillRect(s*8-4,-66,8,2);else{bola(g,s*8,-65,3.1,3.9);g.fill();g.fillStyle='#fff';bola(g,s*8+1,-66.5,1.1);g.fill();g.fillStyle=o.olho||'#241208'}}
  g.strokeStyle=o.sob||'#241208';g.lineWidth=2.4;g.lineCap='round';for(const s of[-1,1]){g.beginPath();if(h<.35){g.moveTo(s*4.5,-69.5);g.lineTo(s*12,-74.5)}else{g.moveTo(s*4.5,-73.5);g.quadraticCurveTo(s*9,-76,s*12.5,-72.5)}g.stroke()}
  g.beginPath();if(h>.6){g.arc(0,-57,6,.15,Math.PI-.15);g.fillStyle='#7a1f16';g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-4,-56,8,2.2)}else if(h>.3){g.moveTo(-5,-53);g.lineTo(5,-53);g.stroke()}else{g.arc(0,-49,5.5,Math.PI+.3,-.3);g.stroke()}
  if(h>.6){g.fillStyle='#ff6b5a55';for(const s of[-1,1]){bola(g,s*14,-58,3.6,2.5);g.fill()}}
  if(h<.3){g.fillStyle='#69c3f0';g.beginPath();g.moveTo(19,-80);g.quadraticCurveTo(24,-71,19,-70);g.quadraticCurveTo(14,-71,19,-80);g.fill()}
}
function tronco(g,cor,pele,o={}){
  g.beginPath();g.moveTo(-28,2);g.quadraticCurveTo(-30,-32,-15,-36);g.lineTo(15,-36);g.quadraticCurveTo(30,-32,28,2);g.closePath();pinta(g,grad(g,-36,2,tom(cor,.12),tom(cor,-.22)),TRACO,2.4);
  if(o.lista){g.save();g.clip();g.fillStyle='#ffffff66';for(let y=-28;y<0;y+=11)g.fillRect(-32,y,64,4.5);g.restore()}
  if(pele){cx(g,-6.5,-44,13,12,5);pinta(g,tom(pele,-.14))}
}
function pessoa(g,cara,h,t,jogo){
  const r=sorte(cara),pele=PELE[r()*6|0],cab=CAB[r()*7|0],roupa=jogo?'#ffd21f':ROUPA[r()*10|0],est=r()*7|0,acc=r(),barba=r()<.22&&est<3;
  const o={f:r()*3};
  if(est===3){cx(g,-24,-86,48,56,20);pinta(g,cab,TRACO,2)} /* cabelo comprido atrás */
  if(est===4){bola(g,0,-76,30,27);pinta(g,cab,TRACO,2)} /* black */
  tronco(g,roupa,pele,{lista:!jogo&&r()<.3});
  if(jogo){g.fillStyle='#1f8a3a';g.fillRect(-13,-36,26,3.5);g.font='900 15px Nunito,sans-serif';g.textAlign='center';g.fillText('10',0,-12)}
  for(const s of[-1,1]){bola(g,s*20,-65,4.2,5.4);pinta(g,pele,TRACO,1.8)}
  cx(g,-20,-88,40,44,19);pinta(g,grad(g,-88,-44,tom(pele,.12),pele),TRACO,2.4);
  if(barba){g.beginPath();g.moveTo(-19.5,-64);g.quadraticCurveTo(-18,-43,0,-43);g.quadraticCurveTo(18,-43,19.5,-64);g.quadraticCurveTo(12,-60,0,-60.5);g.quadraticCurveTo(-12,-60,-19.5,-64);g.fillStyle=cab;g.fill()}
  g.fillStyle=cab;g.strokeStyle=TRACO;g.lineWidth=2;g.beginPath();
  if(est===0||est===3){g.moveTo(-21,-68);g.bezierCurveTo(-26,-100,26,-100,21,-68);g.quadraticCurveTo(14,-82,0,-80);g.quadraticCurveTo(-14,-80,-21,-68)}
  else if(est===1){g.moveTo(-21,-70);g.lineTo(-22,-86);g.lineTo(-14,-94);g.lineTo(-6,-91);g.lineTo(3,-99);g.lineTo(9,-92);g.lineTo(20,-92);g.lineTo(21,-70);g.lineTo(13,-81);g.lineTo(-10,-82)}
  else if(est===2){g.moveTo(-21,-72);g.bezierCurveTo(-20,-96,20,-96,21,-72);g.bezierCurveTo(8,-84,-8,-84,-21,-72)}
  else if(est===4){g.moveTo(-20,-73);g.bezierCurveTo(-18,-92,18,-92,20,-73);g.quadraticCurveTo(0,-84,-20,-73)}
  else if(est===5){g.moveTo(-21,-70);g.bezierCurveTo(-24,-97,24,-97,21,-70);g.quadraticCurveTo(4,-86,-21,-70)}
  if(est<6){g.closePath();g.fill();g.stroke()}
  if(est===5){bola(g,0,-98,10,9);g.fillStyle=cab;g.fill();g.stroke()}
  rosto(g,h,t,o);
  if(acc<.16){g.strokeStyle='#2a2a2a';g.lineWidth=2.2;for(const s of[-1,1]){bola(g,s*8,-65,6.4);g.stroke()}g.beginPath();g.moveTo(-1.6,-65);g.lineTo(1.6,-65);g.stroke()}
  else if(acc<.36&&est!==4&&est!==5){const c=ROUPA[r()*8|0];g.beginPath();g.moveTo(-22,-79);g.bezierCurveTo(-21,-104,21,-104,22,-79);g.closePath();pinta(g,c,TRACO,2.2);cx(g,-6,-83,34,6,3);pinta(g,tom(c,-.25),TRACO,2)}
}
/* ---------- fregueses raros ---------- */
const orelhas=(g,c,d,y=-88)=>{for(const s of[-1,1]){g.save();g.scale(s,1);g.beginPath();g.moveTo(5,y+2);g.lineTo(18,y-15);g.lineTo(21,y+14);g.closePath();pinta(g,c,TRACO,2.2);g.beginPath();g.moveTo(11,y+2);g.lineTo(17,y-8);g.lineTo(18,y+8);g.fillStyle=d;g.fill();g.restore()}};
const cabeca=(g,c,rx=21,ry=23,y=-66)=>{bola(g,0,y,rx,ry);pinta(g,grad(g,y-ry,y+ry,tom(c,.16),c),TRACO,2.4)};
const chapeu=(g,c,f,al=20,ab=31)=>{bola(g,0,-83,ab,6.5);pinta(g,c,TRACO,2.4);g.beginPath();g.moveTo(-17,-84);g.quadraticCurveTo(-16,-84-al,0,-81-al);g.quadraticCurveTo(16,-84-al,17,-84);g.closePath();pinta(g,c,TRACO,2.4);g.fillStyle=f;g.fillRect(-16.5,-90,33,5)};
const RAROS={
  caramelo(g,h,t){tronco(g,'#c98a45');for(const s of[-1,1]){g.beginPath();g.ellipse(s*21,-69+Math.sin(t*4)*1,7,16,s*-.35,0,TAU);pinta(g,'#9c6128',TRACO,2.2)}cabeca(g,'#d79a52');rosto(g,1,t);bola(g,0,-54,11,8);pinta(g,'#f3d3a2',TRACO,1.8);bola(g,0,-58,4.4,3.2);g.fillStyle='#241208';g.fill();cx(g,-4,-50,8,11+Math.sin(t*9)*1.6,4);pinta(g,'#ff7d8a',TRACO,1.6);cx(g,-17,-40,34,6,3);pinta(g,'#d62718',TRACO,1.8);bola(g,0,-33,4);pinta(g,'#ffc61a',TRACO,1.6)},
  vovo(g,h,t){tronco(g,'#b26bb5','#f0bd93');g.fillStyle='#fff8';for(let i=0;i<8;i++){bola(g,-20+i*6,-10-(i%3)*8,2.4);g.fill()}bola(g,0,-94,12,10);pinta(g,'#e9e6e4',TRACO,2.2);cabeca(g,'#f0c39d');g.beginPath();g.moveTo(-22,-66);g.bezierCurveTo(-27,-98,27,-98,22,-66);g.quadraticCurveTo(10,-82,0,-82);g.quadraticCurveTo(-10,-82,-22,-66);pinta(g,'#f1eeec',TRACO,2.2);rosto(g,h,t);g.strokeStyle='#7a4a12';g.lineWidth=2.2;for(const s of[-1,1]){bola(g,s*8,-65,7);g.stroke()}g.fillStyle='#fff';for(let i=-3;i<4;i++){bola(g,i*4.6,-38+Math.abs(i)*-1,2.6);g.fill()}},
  motoca(g,h,t){tronco(g,'#23262c');g.fillStyle='#ffc61a';g.fillRect(-26,-20,52,5);cx(g,-25,-94,50,52,24);pinta(g,grad(g,-94,-42,'#ff5a3a','#b01a10'),TRACO,2.6);cx(g,-19,-76,38,19,8);pinta(g,grad(g,-76,-57,'#1c2a3a','#4a7da0'),TRACO,2.4);g.fillStyle='#fff9';g.beginPath();g.moveTo(-12,-73);g.lineTo(-3,-73);g.lineTo(-10,-60);g.lineTo(-16,-60);g.fill();g.fillStyle='#fff';g.fillRect(-3,-94,6,17)},
  capivara(g,h,t){tronco(g,'#8a5a34');for(const s of[-1,1]){bola(g,s*16,-88,5.5);pinta(g,'#6d4424',TRACO,2)}cx(g,-23,-90,46,50,20);pinta(g,grad(g,-90,-40,'#a87346','#7d4f2c'),TRACO,2.4);g.fillStyle='#241208';for(const s of[-1,1])g.fillRect(s*12-4,-72,8,2.6);cx(g,-15,-64,30,24,11);pinta(g,'#6a4124',TRACO,2);g.fillStyle='#241208';for(const s of[-1,1]){bola(g,s*5,-58,2.4,1.7);g.fill()}g.strokeStyle='#241208';g.lineWidth=2;g.beginPath();g.moveTo(-6,-48);g.quadraticCurveTo(0,-45,6,-48);g.stroke();bola(g,0,-95+Math.sin(t*2),8,7.5);pinta(g,'#f28c1b',TRACO,2);g.fillStyle='#4f9d2f';bola(g,4,-103+Math.sin(t*2),5,2.4,-.4);g.fill()},
  palhaco(g,h,t){tronco(g,'#3fa7d6');g.fillStyle='#ffc61a';for(const y of[-24,-10]){bola(g,0,y,3.6);g.fill()}for(const s of[-1,1])for(const[x,y]of[[21,-78],[26,-67],[22,-56]]){bola(g,s*x,y,9);pinta(g,'#f04a2a',TRACO,2)}cabeca(g,'#fff3ea');g.fillStyle='#3fa7d6';for(const s of[-1,1]){bola(g,s*8,-67,5.4,8);g.fill()}rosto(g,Math.max(.7,h),t);bola(g,0,-60,5.6);pinta(g,'#e0241b',TRACO,1.8);g.beginPath();g.moveTo(-11,-85);g.lineTo(2,-112);g.lineTo(12,-84);g.closePath();pinta(g,'#ffc61a',TRACO,2.2);bola(g,2,-112,4.4);pinta(g,'#d62718',TRACO,1.8);for(let i=-3;i<=3;i++){bola(g,i*7,-39,5.4);pinta(g,i%2?'#fff':'#d62718',TRACO,1.6)}},
  saci(g,h,t){tronco(g,'#6b3b22');cabeca(g,'#5a3019');rosto(g,1,t,{olho:'#fff6e0',sob:'#1a0c05'});g.beginPath();g.moveTo(-22,-74);g.bezierCurveTo(-24,-100,2,-110,26,-104);g.quadraticCurveTo(16,-94,22,-74);g.quadraticCurveTo(0,-84,-22,-74);pinta(g,grad(g,-108,-74,'#ff4a34','#b81a10'),TRACO,2.4);g.save();g.translate(8,-51);g.rotate(.25);g.fillStyle='#7a4a20';g.fillRect(0,-1.5,17,3.4);cx(g,14,-10,9,12,3);pinta(g,'#8a5626',TRACO,1.8);g.restore();g.fillStyle='#ffffff55';for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;bola(g,27+Math.sin(k*6)*4,-64-k*30,3+k*5);g.globalAlpha=1-k;g.fill()}g.globalAlpha=1},
  et(g,h,t){tronco(g,'#5a7a4a');g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(-14,-46,-32,-72,-22,-90);g.bezierCurveTo(-12,-104,12,-104,22,-90);g.bezierCurveTo(32,-72,14,-46,0,-40);pinta(g,grad(g,-102,-40,'#b7e07a','#6fa345'),TRACO,2.4);for(const s of[-1,1]){bola(g,s*10,-70,6.4,10,s*-.45);g.fillStyle='#160b1c';g.fill();g.fillStyle='#fff';bola(g,s*10+2,-74,2);g.fill()}g.strokeStyle='#2f4a1c';g.lineWidth=2;g.beginPath();g.arc(0,-53,4,.2,Math.PI-.2);g.stroke();for(const s of[-1,0,1]){bola(g,s*9,-99+Math.abs(s)*2,3.4,5);pinta(g,'#8fbf55',TRACO,1.6)}},
  cangaceiro(g,h,t){tronco(g,'#a9793f','#c98a5c');g.strokeStyle='#5a3416';g.lineWidth=5;for(const s of[-1,1]){g.beginPath();g.moveTo(s*20,-34);g.lineTo(s*-16,0);g.stroke()}g.fillStyle='#ffc61a';for(let i=0;i<4;i++){bola(g,-15+i*9,-30+i*8,1.9);g.fill()}cabeca(g,'#c98a5c');rosto(g,h,t);g.fillStyle='#241208';g.beginPath();g.moveTo(-10,-55);g.quadraticCurveTo(0,-63,10,-55);g.quadraticCurveTo(0,-58,-10,-55);g.fill();g.beginPath();g.moveTo(-32,-76);g.quadraticCurveTo(-26,-114,0,-112);g.quadraticCurveTo(26,-114,32,-76);g.quadraticCurveTo(0,-90,-32,-76);pinta(g,grad(g,-112,-76,'#b98247','#7d4f22'),TRACO,2.4);g.fillStyle='#ffc61a';for(const[x,y]of[[-16,-93],[0,-99],[16,-93]]){g.save();g.translate(x,y);g.beginPath();for(let i=0;i<10;i++){const q=i%2?2.4:5.6,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill();g.restore()}},
  boto(g,h,t){tronco(g,'#f6f3ee');g.beginPath();g.moveTo(-6,-35);g.lineTo(6,-35);g.lineTo(0,-20);pinta(g,'#d62718',TRACO,1.8);cabeca(g,'#f39bb0');rosto(g,1,t);cx(g,-7,-61,26,9,4.5);pinta(g,'#ffc0cd',TRACO,2);chapeu(g,'#fbf7ee','#1f2a44');g.fillStyle='#8fd3f5';const k=(t*.8)%1;bola(g,-24,-70+k*30,2.4,3.6);g.globalAlpha=1-k;g.fill();g.globalAlpha=1},
  lobis(g,h,t){tronco(g,'#4a5468');g.fillStyle='#c6452f';g.fillRect(-26,-22,52,4);g.fillRect(-26,-10,52,4);orelhas(g,'#5d5148','#c98a8a');g.beginPath();for(let i=0;i<22;i++){const a=i*TAU/22,q=i%2?21:27;g.lineTo(Math.cos(a)*q,-66+Math.sin(a)*q)}g.closePath();pinta(g,'#6d6056',TRACO,2.2);rosto(g,h,t,{olho:'#ffce1f',sob:'#241208'});bola(g,0,-55,12,9);pinta(g,'#93857a',TRACO,2);bola(g,0,-60,4.6,3.2);g.fillStyle='#1a0d08';g.fill();g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.moveTo(s*6-2.4,-51);g.lineTo(s*6+2.4,-51);g.lineTo(s*6,-44);g.fill()}},
  robo(g,h,t){cx(g,-26,-36,52,40,7);pinta(g,grad(g,-36,2,'#c3ced6','#7f8d98'),TRACO,2.4);cx(g,-14,-26,28,16,3);pinta(g,'#12343b',TRACO,2);g.strokeStyle='#5af0b0';g.lineWidth=2;g.beginPath();for(let x=-12;x<=12;x+=3)g.lineTo(x,-18+Math.sin(x+t*8)*4);g.stroke();g.fillStyle='#5b6872';g.fillRect(-5,-44,10,9);cx(g,-23,-88,46,46,10);pinta(g,grad(g,-88,-42,'#dbe4ea','#93a2ad'),TRACO,2.4);cx(g,-17,-76,34,16,7);pinta(g,'#1a2026');g.fillStyle='#ff4a34';bola(g,Math.sin(t*2.2)*10,-68,4.6);g.fill();g.fillStyle='#3a444c';for(let i=0;i<5;i++)g.fillRect(-11+i*5,-54,3,7);g.fillStyle='#5b6872';g.fillRect(-1.5,-100,3,12);bola(g,0,-102,4.4);pinta(g,Math.sin(t*6)>0?'#ffc61a':'#8a6a10',TRACO,1.8)},
  rei(g,h,t){g.beginPath();g.moveTo(-36,4);g.lineTo(-22,-38);g.lineTo(22,-38);g.lineTo(36,4);pinta(g,'#b01a10',TRACO,2.4);tronco(g,'#f7f1e4','#d99a6a');for(let i=-3;i<=3;i++){bola(g,i*7.4,-36,5.6);pinta(g,'#fff',TRACO,1.4)}cabeca(g,'#e0a574');rosto(g,1,t);g.beginPath();g.moveTo(-19,-62);g.quadraticCurveTo(-18,-36,0,-34);g.quadraticCurveTo(18,-36,19,-62);g.quadraticCurveTo(9,-56,0,-58);g.quadraticCurveTo(-9,-56,-19,-62);pinta(g,'#7a3f1a',TRACO,2);g.beginPath();g.moveTo(-21,-82);g.lineTo(-25,-108);g.lineTo(-11,-95);g.lineTo(0,-113);g.lineTo(11,-95);g.lineTo(25,-108);g.lineTo(21,-82);g.closePath();pinta(g,grad(g,-112,-82,'#ffe473','#e8a50e'),TRACO,2.4);for(const[x,c]of[[-12,'#1f7a8c'],[0,'#d62718'],[12,'#3f8f3a']]){bola(g,x,-88,3.2);pinta(g,c,TRACO,1.4)}}};
const desenhaGente=(g,c,h,t)=>c.raro?RAROS[c.raro](g,h,t):pessoa(g,c.cara,h,t,c.jogo);

/* ---------- cenários das cidades ---------- */
function cenario(k,w,h){
  const c=folha(w*DPR,h*DPR),g=c.getContext('2d');g.scale(DPR,DPR);const r=sorte(k*31+7),L=h*.78;
  const ceu=[['#7fb7d6','#f3cfa0'],['#2f9fe0','#bdeaf5'],['#5aa6de','#f6e3b8'],['#2a9be6','#c9efff'],['#38a3dc','#ffe2b0'],['#4b9fbf','#d8ecc0'],['#8fa9bd','#dfe4e4'],['#2f8fe0','#ffdca8']][k];
  g.fillStyle=grad(g,0,L,...ceu);g.fillRect(0,0,w,h);
  const nuvem=(x,y,s,a=.85)=>{g.fillStyle=`rgba(255,255,255,${a})`;for(const[dx,dy,q]of[[0,0,20],[20,-9,24],[44,-2,20],[62,5,13],[-16,6,13]]){bola(g,x+dx*s,y+dy*s,q*s,q*s*.72);g.fill()}};
  const sol=(x,y,q)=>{const l=g.createRadialGradient(x,y,0,x,y,q*3);l.addColorStop(0,'#fffbe0ee');l.addColorStop(.34,'#fff0b0aa');l.addColorStop(1,'#fff0b000');g.fillStyle=l;g.fillRect(0,0,w,h)};
  sol(w*.78,h*.2,h*.09);for(let i=0;i<(k===6?9:4);i++)nuvem(r()*w,h*(.12+r()*.24),.5+r()*.7,k===6?.65:.8);
  const predios=(cor,alt,lar,jan,base=L)=>{let x=-10;while(x<w){const a=lar*(.7+r()*.7),b=alt*(.45+r()*.55);g.fillStyle=grad(g,base-b,base,cor,tom(cor.length===7?cor:'#888888',-.18));g.fillRect(x,base-b,a,b);if(jan){for(let y=base-b+7;y<base-6;y+=9)for(let q=x+4;q<x+a-6;q+=8){g.fillStyle=r()<.3?'#ffe9a088':'#22334433';g.fillRect(q,y,4.4,5)}}x+=a+r()*3}};
  const morro=(pts,cor)=>{g.beginPath();g.moveTo(-5,L);for(let i=0;i<pts.length;i++){const[x,y]=pts[i],p=pts[i-1]||[0,0];g.quadraticCurveTo(p[0]*w+(x-p[0])*w*.35,L-y*h,x*w,L-y*h)}g.lineTo(w+5,L);g.closePath();g.fillStyle=cor;g.fill()};
  const arvore=(x,y,s,cor)=>{g.fillStyle='#6a4424';g.fillRect(x-2*s,y-18*s,4*s,18*s);for(const[a,b,q]of[[0,-27,13],[-10,-20,9],[10,-20,9]]){bola(g,x+a*s,y+b*s,q*s);g.fillStyle=cor;g.fill();bola(g,x+(a-3)*s,y+(b-4)*s,q*.5*s);g.fillStyle='#ffffff22';g.fill()}};
  const palmeira=(x,y,s)=>{g.strokeStyle='#8a6034';g.lineWidth=5*s;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8*s,y-34*s,x+3*s,y-66*s);g.stroke();for(let i=0;i<7;i++){const a=-Math.PI*(.02+i*.16);g.strokeStyle=i%2?'#2f8f45':'#247a3a';g.lineWidth=6*s;g.beginPath();g.moveTo(x+3*s,y-66*s);g.quadraticCurveTo(x+Math.cos(a)*22*s,y-66*s+Math.sin(a)*24*s,x+Math.cos(a)*36*s,y-56*s+Math.sin(a)*12*s);g.stroke()}};
  const casas=(cores,alt)=>{let x=-4,i=0;while(x<w){const a=Math.max(46,w/9)*(.8+r()*.4),b=alt*(.8+r()*.35),cor=cores[i++%cores.length];g.fillStyle=grad(g,L-b,L,tom(cor,.1),tom(cor,-.08));g.fillRect(x,L-b,a,b);g.fillStyle='#fff';g.fillRect(x,L-b,a,5);g.fillStyle='#a5482f';g.beginPath();g.moveTo(x-2,L-b);g.lineTo(x+5,L-b-11);g.lineTo(x+a-5,L-b-11);g.lineTo(x+a+2,L-b);g.fill();
      for(const y of[L-b+16,L-b*.46]){for(const q of[.25,.7]){const X=x+a*q-6;g.fillStyle='#fff';cx(g,X-2.5,y-2.5,17,25,[8,8,0,0]);g.fill();g.fillStyle='#2b5a68';cx(g,X,y,12,20,[6,6,0,0]);g.fill();g.fillStyle='#fff';g.fillRect(X+5.3,y,1.5,20)}}x+=a}};
  if(k===0){predios('#a9b4bd',h*.56,w/13,false);predios('#7f8c97',h*.44,w/10,true);const X=w*.3;g.fillStyle='#5d6a75';g.fillRect(X,L-h*.6,w*.05,h*.6);g.strokeStyle='#d62718';g.lineWidth=2;g.beginPath();g.moveTo(X+w*.025,L-h*.6);g.lineTo(X+w*.025,L-h*.7);g.stroke();predios('#626f7b',h*.27,w/8,true)}
  if(k===1){morro([[0,.16],[.12,.2],[.2,.42],[.24,.42],[.33,.18],[.5,.13],[.7,.3],[.86,.36],[1.02,.26]],'#5f9a86');g.fillStyle='#fff';const X=w*.86,Y=L-h*.36;g.fillRect(X-1.6,Y-17,3.2,18);g.fillRect(X-9,Y-12,18,2.6);bola(g,X,Y-19,2.2);g.fill();
    morro([[0,.1],[.3,.05],[.62,.1],[1.02,.13]],'#3f7f68');g.fillStyle=grad(g,L-h*.11,L,'#1aa0c4','#5fd4dc');g.fillRect(0,L-h*.1,w,h*.1);g.fillStyle='#fff9';for(let i=0;i<22;i++)g.fillRect(r()*w,L-h*.1+r()*h*.08,14+r()*26,1.6);palmeira(w*.07,L+4,1.3);palmeira(w*.95,L+4,1.1);palmeira(w*.58,L+2,.9)}
  if(k===2){morro([[0,.36],[.2,.46],[.42,.3],[.65,.44],[.85,.33],[1.02,.42]],'#7ea37e');morro([[0,.24],[.25,.18],[.5,.29],[.8,.2],[1.02,.27]],'#5b8a55');casas(['#f7efe0','#fff6d8','#f3e2cf'],h*.17);const X=w*.62,b=L-h*.17;g.fillStyle='#fffaf0';g.fillRect(X,b-30,50,h*.17+30);for(const s of[0,38]){g.fillRect(X+s-3,b-56,18,60);g.fillStyle='#2f5fa0';g.beginPath();g.moveTo(X+s-5,b-56);g.lineTo(X+s+6,b-76);g.lineTo(X+s+17,b-56);g.fill();g.fillStyle='#fffaf0'}g.fillStyle='#2f5fa0';cx(g,X+16,L-34,18,34,[9,9,0,0]);g.fill()}
  if(k===3){casas(['#f28c1b','#2f9fd0','#f2c12e','#e0578f','#5fb760','#8a5fc0','#e8583a'],h*.36);g.lineWidth=1.4;for(let q=0;q<2;q++){const Y=h*(.33+q*.08);g.strokeStyle='#fff';g.beginPath();g.moveTo(0,Y);g.quadraticCurveTo(w/2,Y+26,w,Y);g.stroke();for(let i=0;i<w/16;i++){const u=i*16/w,y=Y+4*26*u*(1-u)*.5;g.fillStyle=ROUPA[i%8];g.beginPath();g.moveTo(u*w,y);g.lineTo(u*w+10,y);g.lineTo(u*w+5,y+12);g.fill()}}}
  if(k===4){predios('#a9c4cf',h*.4,w/12,true,L-h*.1);casas(['#ffd36a','#ef7a5a','#7fc4b5','#f6f0e0'],h*.22);g.fillStyle=grad(g,L-h*.09,L,'#2b8aa0','#66bfc4');g.fillRect(0,L-h*.09,w,h*.1);g.strokeStyle='#e8dcc6';g.lineWidth=7;g.beginPath();g.moveTo(0,L-h*.1);g.lineTo(w,L-h*.1);g.stroke();g.lineWidth=4;for(let x=0;x<w;x+=70){g.beginPath();g.arc(x+35,L-h*.02,31,Math.PI,0);g.stroke()}
    [[.14,.2,1],[.46,.13,.8],[.86,.24,1.1]].forEach(([x,y,s])=>{g.save();g.translate(x*w,y*h+h*.12);g.scale(s,s);g.rotate(.2);for(let i=0;i<8;i++){g.fillStyle=['#d62718','#ffc61a','#1f7ac8','#3f9a3a'][i%4];g.beginPath();g.moveTo(0,0);g.arc(0,0,24,Math.PI+i*Math.PI/8,Math.PI+(i+1)*Math.PI/8);g.fill()}g.strokeStyle='#4a3020';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,22);g.stroke();g.restore()})}
  if(k===5){morro([[0,.3],[.2,.36],[.45,.3],[.7,.38],[1.02,.31]],'#4f8f63');for(let i=0;i<w/16;i++)arvore(i*17,L-h*.1+r()*8,1.1+r()*.9,['#2f7a45','#3b8a4a','#256a3c'][i%3]);g.fillStyle=grad(g,L-h*.11,L,'#8a7a4a','#b9a56a');g.fillRect(0,L-h*.1,w,h*.12);for(const x of[.2,.7]){g.save();g.translate(x*w,L-h*.04);g.beginPath();g.moveTo(-30,0);g.lineTo(34,0);g.lineTo(24,11);g.lineTo(-22,11);pinta(g,'#d62718',TRACO,1.6);g.fillStyle='#fff';g.fillRect(-14,-14,28,14);g.fillStyle='#1f7a8c';g.fillRect(-18,-18,36,5);g.restore()}palmeira(w*.44,L+5,1.4);palmeira(w*.97,L+4,1.2)}
  if(k===6){predios('#a3adb3',h*.42,w/11,true);for(let i=0;i<8;i++){const x=(i+.5)*w/8+r()*20-10,s=.9+r()*.7;g.fillStyle='#5a4030';g.fillRect(x-2.4*s,L-84*s,4.8*s,84*s);g.fillStyle=i%2?'#2f5f45':'#3a6d4d';for(let q=0;q<3;q++){g.beginPath();g.moveTo(x-(34-q*5)*s,L-(96+q*7)*s);g.quadraticCurveTo(x,L-(70+q*7)*s,x+(34-q*5)*s,L-(96+q*7)*s);g.quadraticCurveTo(x,L-(84+q*7)*s,x-(34-q*5)*s,L-(96+q*7)*s);g.fill()}}
    g.fillStyle='#dfeaf0aa';g.beginPath();g.arc(w*.5,L,h*.2,Math.PI,0);g.fill();g.strokeStyle='#fff';g.lineWidth=2.4;for(let i=0;i<=6;i++){g.beginPath();g.ellipse(w*.5,L,h*.2*Math.abs(1-i/3),h*.2,0,Math.PI,TAU);g.stroke()}g.beginPath();g.moveTo(w*.5-h*.17,L-h*.1);g.lineTo(w*.5+h*.17,L-h*.1);g.stroke()}
  if(k===7){morro([[0,.12],[.5,.08],[1.02,.13]],'#8fae6a');const X=w*.5,q=h*.36;g.fillStyle='#f3f5f4';g.fillRect(X-15,L-q,12,q);g.fillRect(X+3,L-q,12,q);g.fillRect(X-4,L-q*.55,8,8);g.fillRect(X-h*.36,L-h*.07,h*.72,h*.07);g.beginPath();g.arc(X-h*.22,L-h*.07,h*.09,Math.PI,0);g.fill();g.beginPath();g.arc(X+h*.22,L-h*.17,h*.1,0,Math.PI);g.fill();g.fillStyle='#2b4a5a55';for(let y=L-q+5;y<L-6;y+=7){g.fillRect(X-13,y,8,3);g.fillRect(X+5,y,8,3)}for(let i=0;i<9;i++)arvore(r()*w,L+2,.7+r()*.5,'#5f9a45')}
  forra(g,'piso',0,L,w,h-L,.6);g.fillStyle=grad(g,L,h,'#0000','#0007');g.fillRect(0,L,w,h-L);g.fillStyle='#d8d2c6';g.fillRect(0,L-3,w,5);
  return c;
}
/* ícone para os painéis */
const _ico={};
function icone(id,raro){const k=(raro?'r':'')+id;if(_ico[k])return _ico[k];const c=folha(144),g=c.getContext('2d');if(raro){g.translate(72,138);g.scale(1.14,1.14);RAROS[id](g,1,.5)}else{g.scale(1.33,1.33);g.translate(4,4);LANCHE[id](g)}return _ico[k]=c.toDataURL()}
