/* ---------- Arcade Planetário: seis minijogos isolados ----------
   Um modo só guarda estado em G e desenha no próprio canvas. O gerenciador liga, desliga, cobra a entrada e entrega o prêmio. */
let G=null;
const nFich=v=>{const n=fichas(v);return`${n} ${n===1?'ficha':'fichas'}`},lives=n=>n>0?'♥'.repeat(n):'Sem vidas';
const PCOL=['#8fbf5a','#cfd2de','#e0683a','#ffb04a','#5aa0ff','#e0c080','#d08060'],CI=['T','L','M','V','N','S','J'];
const rand=(a,b)=>a+Math.random()*(b-a),txt=(g,t,x,y,s=15,c='#eef2ff',al='center')=>{g.font=`700 ${s}px Inter,Arial Narrow,sans-serif`;g.textAlign=al;g.fillStyle=c;g.fillText(t,x,y)};
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill()};
const boomFx=(x,y,c,n=10)=>{if(calm)n=3;for(let i=0;i<n*S.opts.part&&G.fx.length<120;i++)G.fx.push({x,y,vx:rand(-160,160),vy:rand(-180,80),t:.6,c})};

const GAMES={
  /* campo minado: 12 cargas, 10 bolsas de gás, veios e um baú no meio */
  radar:{help:'Você tem cargas para abrir blocos. O número verde conta veios vizinhos e o vermelho conta bolsas de gás. Gás gasta 2 cargas e um quarto do que você juntou. Encerre quando quiser.',pads:[['fim','Encerrar e levar']],
    init(){
      G.n=12+(skin('tnt')?2:0);G.loot=0;G.v=0;G.chest=false;G.c=Array.from({length:64},(_,i)=>({i,k:'',open:false}));const mid=[27,28,35,36][Math.floor(Math.random()*4)];G.c[mid].k='bau';
      const free=[...Array(64).keys()].filter(i=>i!==mid).sort(()=>Math.random()-.5);free.slice(0,10).forEach(i=>G.c[i].k='gas');free.slice(10,24).forEach(i=>G.c[i].k='veio');
      for(const a of G.c){a.g=a.o=0;const x=a.i%8,y=a.i>>3;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const b=G.c[(y+j)*8+x+i];if((i||j)&&x+i>=0&&x+i<8&&y+j>=0&&y+j<8){if(b.k==='gas')a.g++;else if(b.k)a.o++}}}
    },
    box(){const s=Math.floor(Math.min(G.w-16,G.h-16)/8);return[s,(G.w-s*8)/2,(G.h-s*8)/2]},
    tap(x,y){
      const[s,a,b]=this.box(),i=Math.floor((x-a)/s),j=Math.floor((y-b)/s),c=i>=0&&j>=0&&i<8&&j<8&&G.c[j*8+i];if(!c||c.open||G.n<1)return;
      c.open=true;G.n--;const X=a+(i+.5)*s,Y=b+(j+.5)*s;
      if(c.k==='gas'){G.n=Math.max(0,G.n-1);G.loot=Math.floor(G.loot*.75);sfx('boom');boomFx(X,Y,'#fb7185',18)}
      else if(c.k==='bau'){G.chest=true;G.loot+=15;sfx('win');boomFx(X,Y,'#f5c242',24)}
      else if(c.k){G.v++;G.loot+=5;sfx('crystal');boomFx(X,Y,'#34d399')}else{sfx('rock');G.loot++}
      if(G.n<1)finish();
    },
    key(k,on){if(k==='fim'&&on)finish()},hud:()=>`${G.n} cargas · ${G.loot} pontos`,
    draw(g){
      const[s,a,b]=this.box();for(const c of G.c){const x=a+(c.i%8)*s,y=b+(c.i>>3)*s;g.fillStyle=c.open?'#101828':'#33415f';g.fillRect(x+2,y+2,s-4,s-4);
        if(!c.open){g.fillStyle='#ffffff14';g.fillRect(x+2,y+2,s-4,5);continue}
        if(c.k==='gas'){disc(g,x+s/2,y+s/2,s*.28,'#fb7185');txt(g,'gás',x+s/2,y+s/2+4,12,'#2a0510')}
        else if(c.k==='bau'){g.fillStyle='#f5c242';g.fillRect(x+s*.2,y+s*.3,s*.6,s*.45);g.fillStyle='#6a4210';g.fillRect(x+s*.2,y+s*.48,s*.6,s*.06)}
        else if(c.k){g.fillStyle='#34d399';g.beginPath();g.moveTo(x+s/2,y+s*.16);g.lineTo(x+s*.78,y+s*.5);g.lineTo(x+s/2,y+s*.84);g.lineTo(x+s*.22,y+s*.5);g.fill()}
        else{txt(g,String(c.o),x+s*.32,y+s*.62,Math.min(20,s*.42),'#34d399');txt(g,String(c.g),x+s*.7,y+s*.62,Math.min(20,s*.42),'#fb7185')}}
    },
    prize(m){const o=[],n=Math.ceil(G.v/2*m);if(n){S.x.geo+=n;o.push(`${n} ${n===1?'geodo':'geodos'}`)}if(G.chest&&m===1){const i=S.planet*3+Math.floor(Math.random()*3);S.rel[i]=(S.rel[i]||0)+1;o.push('Relíquia: '+RELICS[i])}o.push(nFich(Math.max(1,G.loot/4*m)));rollTnt(100);return o}},

  /* carrinho em três trilhos */
  expresso:{help:'Troque de trilho para desviar das vigas e pule os buracos. Vagões dourados valem pontos e o nitro protege por 3 segundos. Três batidas encerram.',pads:[['left','◀'],['up','Pular'],['right','▶']],
    init(){G.lane=1;G.x=1;G.y=0;G.vy=0;G.hp=3;G.d=0;G.gold=0;G.o=[];G.next=1;G.safe=0;G.nitro=0;G.beat=0},
    key(k,on){if(!on)return;if(k==='left')G.lane=Math.max(0,G.lane-1);if(k==='right')G.lane=Math.min(2,G.lane+1);if(k==='up'&&!G.y){G.vy=3.1;sfx('buy')}},
    tap(x,y){this.key(y<G.h*.45?'up':x<G.w/2?'left':'right',true)},
    tick(dt){
      const v=(.55+G.t*.006)*(G.nitro>0?1.6:1);G.d+=v*dt*60;G.nitro=Math.max(0,G.nitro-dt);G.safe=Math.max(0,G.safe-dt);G.x+=(G.lane-G.x)*Math.min(1,dt*14);
      if(G.vy||G.y){G.y+=G.vy*dt;G.vy-=8*dt;if(G.y<=0)G.y=G.vy=0}
      if((G.beat-=dt*v)<0){G.beat=.32;tone(G.bn=G.bn===110?147:110,.08,'triangle',.03)}
      if((G.next-=dt*v)<0){G.next=rand(.42,.62);const l=Math.floor(Math.random()*3),r=Math.random();
        if(r<.4){G.o.push({l,z:1,k:'viga'});if(G.t>20&&Math.random()<.5)G.o.push({l:(l+1)%3,z:1,k:'viga'})}else if(r<.62)for(let i=0;i<3;i++)G.o.push({l:i,z:1,k:'buraco'});else if(r<.95)for(let i=0;i<3;i++)G.o.push({l,z:1+i*.09,k:'ouro'});else G.o.push({l,z:1,k:'nitro'})}
      let cut=false;
      for(const o of G.o){o.z-=v*dt;if(o.z<.08&&o.z>-.02&&!o.hit&&o.l===G.lane){
        if(o.k==='ouro'){o.hit=true;G.gold++;sfx('metal');boomFx(G.px,G.py-20,'#f5c242',6)}else if(o.k==='nitro'){o.hit=true;G.nitro=3;sfx('skill')}
        else if(!(o.k==='buraco'&&G.y>.06)&&G.safe<=0&&G.nitro<=0){o.hit=true;G.safe=1.3;G.hp--;G.shake=10;sfx('boom');cut=G.hp<1}}}
      G.o=G.o.filter(o=>o.z>-.1&&!(o.hit&&o.k!=='viga'&&o.k!=='buraco'));if(cut||G.t>=120)finish();
    },
    hud:()=>`${lives(G.hp)} · ${Math.floor(G.d)} m · ${G.gold} vagões`,
    draw(g){
      const w=G.w,h=G.h,hz=h*.26,P=(l,z)=>{const k=1/(1+z*5);return[w/2+(l-1)*Math.min(w*.3,190)*k,hz+(h*.84-hz)*k,k]},lay=PLANETS[S.planet].layers;
      g.fillStyle=lay[2][1];g.fillRect(0,0,w,h);for(let i=0;i<9;i++){const z=((i/9-G.d*.012)%1+1)%1,k=1/(1+z*5),r=w*.95*k;g.strokeStyle=lay[1][2]+'66';g.lineWidth=14*k;g.beginPath();g.arc(w/2,hz+h*.1*k,r,Math.PI,0);g.stroke()}
      for(let l=0;l<3;l++)for(const s of[-.22,.22]){g.strokeStyle='#8a93a8';g.lineWidth=3;g.beginPath();const a=P(l+s,0),b=P(l+s,1.3);g.moveTo(a[0],a[1]+30);g.lineTo(b[0],b[1]);g.stroke()}
      for(const o of[...G.o].sort((a,b)=>b.z-a.z)){if(o.z>1.2)continue;const[x,y,k]=P(o.l,Math.max(-.02,o.z)),s=Math.min(w*.2,120)*k;
        if(o.k==='viga'){g.fillStyle='#8a5a2c';g.fillRect(x-s*.6,y-s*1.1,s*1.2,s*.35);g.fillRect(x-s*.55,y-s*1.1,s*.2,s*1.1);g.fillRect(x+s*.35,y-s*1.1,s*.2,s*1.1)}
        else if(o.k==='buraco'){g.fillStyle='#05070c';g.beginPath();g.ellipse(x,y,s*.75,s*.2,0,0,7);g.fill()}
        else{g.fillStyle=o.k==='ouro'?'#f5c242':'#38bdf8';g.fillRect(x-s*.3,y-s*.5,s*.6,s*.4)}}
      const[x,y]=P(G.x,0),u=Math.min(8,w*.017),Y=y-G.y*h*.34;G.px=x;G.py=y;if(G.safe>0&&Math.floor(G.t*12)%2)g.globalAlpha=.4;
      if(G.nitro>0)disc(g,x,Y-u*4,u*8,'#38bdf844');person(g,x,Y-u*1.5,u,.3);g.fillStyle='#5a6478';g.fillRect(x-u*4,Y-u*4,u*8,u*3.4);g.fillStyle='#f5c242';g.fillRect(x-u*4,Y-u*4,u*8,u*.7);disc(g,x-u*2.4,Y,u*1.1,'#1a2030');disc(g,x+u*2.4,Y,u*1.1,'#1a2030');g.globalAlpha=1;
    },
    prize(m){const v=cash((G.d/40+G.gold)*m);rollTnt(50);const o=['$ '+fmt(v),nFich(Math.max(1,(G.d/120+G.gold/6)*m))];S.x.ore[S.planet]+=G.gold*4*m;if(G.gold)o.push(Math.round(G.gold*4*m)+' t de minério');return o}},

  /* 90 s separando minério nos três fornos */
  esteira:{help:'Mande cada minério para o forno com a mesma letra e cor, antes de ele cair. Acertos seguidos multiplicam os pontos até 8x. Errar zera o multiplicador.',pads:[['a','A'],['s','S'],['d','D']],
    init(){G.q=[];G.next=0;G.run=0;G.best=0;G.pts=0;G.fly=[];G.bin=[[0,1],[2,3],[4,5,6]]},
    mul:()=>G.run>=30?8:G.run>=15?4:G.run>=6?2:1,
    key(k,on){const b='asd'.indexOf(k);if(on&&b>=0&&k.length===1)this.send(b)},tap(x,y){if(y>G.h*.5)this.send(Math.min(2,Math.floor(x/G.w*3)))},
    send(b){const o=G.q.shift();if(!o)return;G.fly.push({...o,b,f:0});if(G.bin[b].includes(o.p)){G.run++;G.best=Math.max(G.best,G.run);G.pts+=this.mul();sfx(G.run%15?'metal':'win')}else this.miss()},
    miss(){G.run=0;G.shake=6;sfx('lose')},
    tick(dt){const v=.26+G.t*.0045;if((G.next-=dt)<0){G.next=Math.max(.42,1.15-G.t*.009);G.q.push({p:Math.floor(Math.random()*7),y:0})}for(const o of G.q)o.y+=v*dt;if(G.q[0]&&G.q[0].y>=1){G.q.shift();this.miss()}for(const f of G.fly)f.f+=dt*5;G.fly=G.fly.filter(f=>f.f<1);if(G.t>=90)finish()},
    hud(){return`${Math.ceil(90-G.t)} s · ${G.pts} pontos · ${this.mul()}x`},
    draw(g){
      const w=G.w,h=G.h,B=h*.8;g.fillStyle='#1a2233';g.fillRect(w/2-34,0,68,h*.66);g.fillStyle='#ffffff12';for(let i=0;i<9;i++)g.fillRect(w/2-34,((i/9+G.t*.25)%1)*h*.66,68,4);
      const ore=(p,x,y,r)=>{disc(g,x,y,r,PCOL[p]);txt(g,CI[p],x,y+r*.36,r*1.1,'#10151f')};
      G.bin.forEach((b,i)=>{const x=w*(i+.5)/3;g.fillStyle='#2c3852';g.beginPath();g.roundRect(x-w*.15,B-34,w*.3,92,10);g.fill();txt(g,'ASD'[i],x,B-14,17,'#f5c242');b.forEach((p,j)=>{ore(p,x+(j-(b.length-1)/2)*Math.min(36,w*.09),B+10,Math.min(15,w*.04));});if(w>480)txt(g,b.map(p=>PLANETS[p].name).join(', '),x,B+46,Math.min(13,w*.03),'#9fb0cf')});
      G.q.forEach((o,i)=>{ore(o.p,w/2,o.y*h*.66,i?18:23);if(!i){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(w/2,o.y*h*.66,27,0,7);g.stroke()}});
      for(const f of G.fly)ore(f.p,w/2+(w*(f.b+.5)/3-w/2)*f.f,f.y*h*.66+(B-f.y*h*.66)*f.f,18);
      if(G.run>=30)txt(g,'Forno Turbo!',w/2,h*.72,20,'#ff9a3d');
    },
    prize(m){const n=Math.ceil(G.pts/18*m),o=[];if(n){S.x.bar+=n;o.push(`${n} ${n===1?'barra':'barras'}`)}if(G.best>=20&&m===1){const i=Math.floor(Math.random()*Math.min(6,Math.max(1,S.gal?6:S.planet)));if(lvLiga(i)<LIGA_MAX){S.x.liga[i]=lvLiga(i)+1;o.push(`+1 nível: ${LIGAS[i].name}`)}S.x.turbo=NOW()+30*60e3;o.push('Refinador em dobro por 30 min')}o.push(nFich(Math.max(1,G.pts/14*m)));rollTnt(50);return o}},

  /* 3 minutos defendendo o núcleo, com seus pets de torre */
  defesa:{help:'Seus pets defendem o núcleo por 3 minutos. Toque nos inimigos para atirar. Toque em dois pets para trocar os lugares: o Polvo deixa lento, o Escorpião dá crítico e o Golem explode em área.',pads:[],
    init(){G.hp=20;G.e=[];G.next=1;G.kill=0;G.cd=0;G.sel=-1;G.sh=[];const own=Object.keys(S.x.pets).sort((a,b)=>petL(b)-petL(a)).slice(0,6);G.tw=Array.from({length:6},(_,i)=>({k:own[i]||null,cd:0}))},
    at(i){const a=i/6*Math.PI*2-Math.PI/2,r=Math.min(G.w,G.h)*.21;return[G.w/2+Math.cos(a)*r,G.h/2+Math.sin(a)*r]},
    hit(e,d){e.hp-=d;e.f=.08;if(e.hp<=0&&!e.dead){e.dead=true;G.kill++;boomFx(e.x,e.y,e.c,8);sfx('rock')}},
    tap(x,y){
      const i=G.tw.findIndex((_,i)=>near(x,y,...this.at(i),26));if(i>=0){if(G.sel<0)G.sel=i;else{[G.tw[i],G.tw[G.sel]]=[G.tw[G.sel],G.tw[i]];G.sel=-1;sfx('buy')}return}
      if(G.cd>0)return;G.cd=.16;const R=skin('tnt')?80:44;G.sh.push({x,y,r:R,t:.2,c:armColor()});sfx('w_'+S.x.w);for(const e of G.e)if(near(x,y,e.x,e.y,R+e.r))this.hit(e,2.5+.03*wlNow());
    },
    tick(dt){
      G.cd-=dt;const L=1+G.t/28,cx0=G.w/2,cy0=G.h/2,R=Math.min(G.w,G.h);
      if((G.next-=dt)<0){G.next=Math.max(.28,1.5-G.t*.0075);const a=rand(0,6.28),big=G.t>40&&Math.random()<.12,fast=Math.random()<.3;G.e.push({x:cx0+Math.cos(a)*G.w*.56,y:cy0+Math.sin(a)*G.h*.56,hp:(big?14:fast?2:4)*Math.pow(1.24,L-1),r:big?20:fast?9:13,v:R*(big?.05:fast?.15:.085),c:big?'#fb7185':fast?'#f5c242':'#8fa3c8',f:0,slow:0})}
      for(const e of G.e){const a=Math.atan2(cy0-e.y,cx0-e.x),v=e.v*(e.slow>0?.45:1);e.slow-=dt;e.f-=dt;e.x+=Math.cos(a)*v*dt;e.y+=Math.sin(a)*v*dt;if(near(e.x,e.y,cx0,cy0,26)&&!e.dead){e.dead=true;G.hp-=e.r>15?4:1;G.shake=8;sfx('boom')}}
      G.tw.forEach((t,i)=>{t.cd-=dt;if(t.cd>0)return;const[x,y]=this.at(i),far=R*.36;let b=null;for(const e of G.e)if(!e.dead&&near(x,y,e.x,e.y,far)&&(!b||Math.hypot(e.x-cx0,e.y-cy0)<Math.hypot(b.x-cx0,b.y-cy0)))b=e;if(!b)return;
        const l=t.k?petL(t.k):0,st=t.k?petStage(t.k):1;let d=(t.k?1.6:.8)*(1+.05*l)*(.8+.2*st);t.cd=t.k==='sonda'?.35:.7;G.sh.push({x,y,x2:b.x,y2:b.y,t:.1,c:t.k?PETS[t.k].c:'#9fb0cf'});
        if(t.k==='escorpiao'&&Math.random()<.35)d*=3;if(t.k==='polvo')b.slow=2;if(t.k==='magma'||t.k==='baleia'){for(const e of G.e)if(near(b.x,b.y,e.x,e.y,46))this.hit(e,d*.8);G.sh.push({x:b.x,y:b.y,r:46,t:.15,c:PETS[t.k].c})}else this.hit(b,d)});
      G.e=G.e.filter(e=>!e.dead);for(const s of G.sh)s.t-=dt;G.sh=G.sh.filter(s=>s.t>0);if(G.hp<1||G.t>=180)finish();
    },
    hud:()=>`Núcleo ${Math.max(0,G.hp)} · ${mmss(Math.max(0,180-G.t))} · ${G.kill} abatidos`,
    draw(g){
      const x=G.w/2,y=G.h/2;g.strokeStyle='#ffffff10';for(let i=1;i<5;i++){g.beginPath();g.arc(x,y,i*Math.min(G.w,G.h)*.13,0,7);g.stroke()}
      disc(g,x,y,26+Math.sin(G.t*4)*2,'#c084fc55');disc(g,x,y,18,'#c084fc');
      G.tw.forEach((t,i)=>{const[a,b]=this.at(i);disc(g,a,b,23,G.sel===i?'#38bdf866':'#1c2740');if(t.k)petArt(g,t.k,a,b+12,5);else{g.fillStyle='#9fb0cf';g.fillRect(a-6,b-8,12,14);g.fillRect(a-2,b-16,4,10)}});
      for(const e of G.e){disc(g,e.x,e.y,e.r,e.f>0?'#fff':e.c);disc(g,e.x-e.r*.3,e.y-e.r*.2,e.r*.2,'#10151f');disc(g,e.x+e.r*.3,e.y-e.r*.2,e.r*.2,'#10151f');if(e.slow>0){g.strokeStyle='#7fd8ff';g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,e.r+3,0,7);g.stroke()}}
      for(const s of G.sh){g.globalAlpha=Math.min(1,s.t*6);if(s.r){g.strokeStyle=s.c;g.lineWidth=4;g.beginPath();g.arc(s.x,s.y,s.r*(1-s.t),0,7);g.stroke()}else{g.strokeStyle=s.c;g.lineWidth=3;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x2,s.y2);g.stroke()}g.globalAlpha=1}
    },
    prize(m){const e=Math.max(1,Math.round((G.t/9+G.kill/12)*m)),o=[e+' de essência de pet'];S.x.ess+=e;if(G.hp>0&&m===1){S.x.selo++;o.push('1 Selo Cósmico')}o.push(nFich(Math.max(1,G.t/12*m)));rollTnt(50);return o}},

  /* arena livre contra o chefe colossal */
  /* quatro titãs em rodízio, cada um com o seu golpe. A cada quatro golpes ele cansa e leva o dobro */
  titan:{help:'Mova com WASD ou arrastando o dedo. O tiro é automático. Saia do vermelho antes que exploda. Depois de alguns golpes o titã cansa: é a hora de bater, com dano em dobro. Quanto mais titãs você vencer, melhor a chave de baú. Suas habilidades de 1 a 5 e a do pet valem aqui, uma vez a cada 15 s.',
    pads:[['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['q','Q']],who:['Titã Devorador','Titã Blindado','Titã Alado','Titã de Pedra'],
    init(){Object.assign(G,{x:G.w/2,y:G.h*.8,hp:4,lv:0,b:[],z:[],e:[],cd:0,safe:0,dmg:0,atk:1.6,k:{},ab:{},rap:0,ice:0,slow:0,f:0,tired:0,n:0,dash:null});this.boss()},
    boss(){G.kind=(S.planet+G.lv)%4;G.name=this.who[G.kind];G.max=G.bh=120*Math.pow(1.7,G.lv);G.bx=G.w/2;G.by=G.h*.26;G.tx=G.bx;G.n=0;G.tired=0;G.dash=null;G.born=G.t;G.atk=1.6},
    key(k,on){
      const d={a:'l',arrowleft:'l',left:'l',d:'r',arrowright:'r',right:'r',w:'u',arrowup:'u',up:'u',s:'d',arrowdown:'d',down:'d'}[k];if(d){G.k[d]=on;return}
      if(!on||G.ab[k]>0)return;const i=+k-1;if(k==='q'?!S.x.act.length:!(i>=0&&i<5&&lvAb(i)))return;G.ab[k]=15;sfx('skill');
      if(i===0)G.rap=5;if(i===1){G.z=[];G.e=[]}if(i===2)G.ice=4;if(i===3){this.hurt(G.max*.06+14);boomFx(G.bx,G.by,'#7ff0ff',24)}if(i===4)G.slow=4;if(k==='q'){this.hurt(10*petStage(S.x.act[0])+petL(S.x.act[0]));boomFx(G.bx,G.by,PETS[S.x.act[0]].c,20)}
    },
    tap(x,y){G.j={x,y,dx:0,dy:0}},move(x,y){if(G.j){G.j.dx=x-G.j.x;G.j.dy=y-G.j.y}},up(){G.j=null},
    hurt(d){G.bh-=d;G.dmg+=d;G.f=.05;if(G.bh<=0){G.lv++;sfx('win');G.shake=16;boomFx(G.bx,G.by,'#f5c242',46);G.z=[];G.e=[];this.boss()}},
    ouch(){if(G.safe>0)return;G.hp--;G.safe=1.8;G.shake=14;sfx('stun')},
    hit(){
      const M=Math.min(G.w,G.h),r=()=>rand(.09,.13)*M+12,q=G.kind,more=Math.min(3,G.lv);sfx('roar');
      if(q===0)for(let i=0;i<2+more;i++)G.z.push({k:'v',x:i?rand(20,G.w-20):G.x,r:M*.075,t:1.1,T:1.1});
      else if(q===1){G.dash={t:.85,x:Math.max(M*.17,Math.min(G.w-M*.17,G.x)),y:Math.min(G.h*.86,G.y)};G.z.push({k:'l',x0:G.bx,y0:G.by,x:G.dash.x,y:G.dash.y,r:M*.13,t:.85,T:.85})}
      else if(q===2){const n=9+more*2,a0=Math.random()*6.28;for(let i=0;i<n;i++){const a=a0+i/n*6.283;G.e.push({x:G.bx,y:G.by,vx:Math.cos(a)*M*.36,vy:Math.sin(a)*M*.36})}}
      else for(let i=0;i<3+more;i++)G.z.push({k:'c',x:i?rand(20,G.w-20):G.x,y:i?rand(G.h*.42,G.h-10):G.y,r:r(),t:1.15,T:1.15});
      if(q&&G.lv>1)G.z.push({k:'c',x:G.x,y:G.y,r:r(),t:1.3,T:1.3});
      if(++G.n>=4){G.n=0;G.nap=true}
    },
    tick(dt){
      const M=Math.min(G.w,G.h),R=M*.15,T=G.slow>0?.45:1;for(const k in G.ab)G.ab[k]-=dt;for(const k of['rap','ice','slow','safe','f','tired'])G[k]-=dt;
      let dx=(G.k.r?1:0)-(G.k.l?1:0),dy=(G.k.d?1:0)-(G.k.u?1:0);if(G.j&&Math.hypot(G.j.dx,G.j.dy)>8){dx=G.j.dx;dy=G.j.dy}const n=Math.hypot(dx,dy);if(n){const v=M*.62*dt;G.x+=dx/n*v;G.y+=dy/n*v}G.x=Math.max(14,Math.min(G.w-14,G.x));G.y=Math.max(30,Math.min(G.h-10,G.y));
      if((G.cd-=dt)<0){G.cd=skin('tnt')?.4:G.rap>0?.07:.17;const a=Math.atan2(G.by-G.y,G.bx-G.x);G.b.push({x:G.x,y:G.y-16,vx:Math.cos(a)*620,vy:Math.sin(a)*620});sfx('w_'+S.x.w)}
      for(const b of G.b){b.x+=b.vx*dt;b.y+=b.vy*dt;if(near(b.x,b.y,G.bx,G.by,R)){b.dead=true;this.hurt((1+.012*wlNow())*(skin('tnt')?3.5:1)*(G.tired>0?2:1))}}G.b=G.b.filter(b=>!b.dead&&b.x>-20&&b.x<G.w+20&&b.y>-20&&b.y<G.h+20);
      /* anda de lado; na investida corre até onde você estava e depois volta */
      if(G.dash){if((G.dash.t-=dt*T)<0){const v=M*2.6*dt,d=Math.hypot(G.dash.x-G.bx,G.dash.y-G.by);if(d<v||G.dash.t<-1.2){G.dash=null;G.shake=10;sfx('boom')}else{G.bx+=(G.dash.x-G.bx)/d*v;G.by+=(G.dash.y-G.by)/d*v}}}
      else if(G.tired<=0){if(Math.abs(G.tx-G.bx)<6)G.tx=rand(R,G.w-R);G.bx+=Math.sign(G.tx-G.bx)*G.w*.12*dt*T;G.by+=(G.h*.26-G.by)*Math.min(1,dt*2.2)}
      if(G.safe<=0&&near(G.x,G.y,G.bx,G.by,R*.8))this.ouch();
      if(G.nap&&!G.z.length&&!G.dash){G.nap=false;G.tired=2.6;G.atk=.5;sfx('metal')}
      if(G.ice<=0&&G.tired<=0&&!G.nap&&!G.dash&&(G.atk-=dt*T)<0){G.atk=Math.max(.8,2-G.lv*.22-G.t*.003);this.hit()}
      for(const z of G.z){if(G.ice<=0)z.t-=dt*T;if(z.t>0||z.dead)continue;z.dead=true;G.shake=6;sfx('boom');
        let on;if(z.k==='v'){on=Math.abs(G.x-z.x)<z.r;for(let i=0;i<4;i++)boomFx(z.x,G.h*(.45+i*.16),'#ff8a3d',4)}
        else if(z.k==='l'){const ax=z.x-z.x0,ay=z.y-z.y0,u=Math.max(0,Math.min(1,((G.x-z.x0)*ax+(G.y-z.y0)*ay)/(ax*ax+ay*ay||1)));on=near(G.x,G.y,z.x0+ax*u,z.y0+ay*u,z.r)}
        else{on=near(G.x,G.y,z.x,z.y,z.r);boomFx(z.x,z.y,'#fb7185',8)}
        if(on)this.ouch()}
      G.z=G.z.filter(z=>!z.dead);
      for(const e of G.e){if(G.ice<=0){e.x+=e.vx*dt*T;e.y+=e.vy*dt*T}if(near(e.x,e.y,G.x,G.y,15)){e.dead=true;this.ouch()}}G.e=G.e.filter(e=>!e.dead&&e.x>-20&&e.x<G.w+20&&e.y>-20&&e.y<G.h+20);
      if(G.hp<1||G.t>=120)finish();
    },
    hud:()=>`${lives(G.hp)} · ${Math.ceil(120-G.t)} s · ${G.lv} vencidos`,
    /* arena desenhada uma vez por tamanho e planeta */
    floor(){
      const k=[G.w,G.h,S.planet].join();if(this.fk===k)return this.fc;this.fk=k;const c=this.fc=this.fc||document.createElement('canvas');c.width=G.w;c.height=G.h;const g=c.getContext('2d'),L=P().layers,a=hex6(L[2][1]),b=hex6(L[1][2]),hot=hex6(L[L.length-1][2]);
      const q=g.createRadialGradient(G.w/2,G.h*.45,10,G.w/2,G.h*.45,Math.max(G.w,G.h)*.7);q.addColorStop(0,mix(b,'#120c18',.45));q.addColorStop(.6,mix(a,'#0b0811',.62));q.addColorStop(1,'#07050b');g.fillStyle=q;g.fillRect(0,0,G.w,G.h);
      g.strokeStyle=mix(b,'#ffffff',.25)+'26';g.lineWidth=2;for(let i=1;i<5;i++){g.beginPath();g.ellipse(G.w/2,G.h*.52,G.w*.14*i,G.h*.115*i,0,0,7);g.stroke()}for(let i=0;i<12;i++){const t=i/12*6.283;g.beginPath();g.moveTo(G.w/2+Math.cos(t)*G.w*.14,G.h*.52+Math.sin(t)*G.h*.115);g.lineTo(G.w/2+Math.cos(t)*G.w,G.h*.52+Math.sin(t)*G.h*.82);g.stroke()}
      for(let i=0;i<46;i++){g.fillStyle=mix(b,'#000000',.3+.5*rnd(i,2))+'99';g.beginPath();g.ellipse(rnd(i,1)*G.w,rnd(i,3)*G.h,3+8*rnd(i,4),2+4*rnd(i,5),rnd(i,6)*3,0,7);g.fill()}
      for(let i=0;i<14;i++){const e=i%2?G.w-6-rnd(i,7)*G.w*.07:6+rnd(i,7)*G.w*.07,y=G.h*(i+.5)/14,m=8+12*rnd(i,8),r=g.createRadialGradient(e,y,0,e,y,m*3);r.addColorStop(0,hot+'66');r.addColorStop(1,hot+'00');g.fillStyle=r;g.fillRect(e-m*3,y-m*3,m*6,m*6);poly(g,mix(hot,'#ffffff',.35),e-m*.35,y+m*.5,e,y-m,e+m*.35,y+m*.5)}
      return c;
    },
    draw(g){
      const M=Math.min(G.w,G.h),R=M*.15;g.drawImage(this.floor(),0,0,G.w,G.h);
      for(const z of G.z){const k=1-Math.max(0,z.t)/z.T,edge='#ff5470',fill='#ff547038';g.lineWidth=2.5;g.strokeStyle=edge;
        if(z.k==='v'){g.fillStyle=fill;g.fillRect(z.x-z.r,0,z.r*2,G.h);g.fillStyle='#ff547070';g.fillRect(z.x-z.r*k,0,z.r*2*k,G.h);g.strokeRect(z.x-z.r,-4,z.r*2,G.h+8)}
        else if(z.k==='l'){g.lineCap='round';g.strokeStyle=fill;g.lineWidth=z.r*2;g.beginPath();g.moveTo(z.x0,z.y0);g.lineTo(z.x,z.y);g.stroke();g.strokeStyle='#ff547070';g.lineWidth=z.r*2*k;g.stroke();g.lineCap='butt'}
        else{disc(g,z.x,z.y,z.r,fill);g.beginPath();g.arc(z.x,z.y,z.r,0,7);g.stroke();disc(g,z.x,z.y,z.r*k,'#ff547066')}}
      g.fillStyle='#0008';g.beginPath();g.ellipse(G.bx,G.by+R*1.15,R*1.05,R*.26,0,0,7);g.fill();
      if(G.tired>0){const q=g.createRadialGradient(G.bx,G.by,R*.3,G.bx,G.by,R*2);q.addColorStop(0,'#ffd23f66');q.addColorStop(1,'#ffd23f00');g.fillStyle=q;g.fillRect(G.bx-R*2,G.by-R*2,R*4,R*4)}
      const born=Math.min(1,(G.t-G.born)*2.2+.15),bob=calm?0:Math.sin(G.t*(G.tired>0?1.5:3))*R*.06,Z=R*3.7*born,look=Math.max(-1,Math.min(1,(G.x-G.bx)/(G.w*.4))),im=bossFrame(G.kind,R,{open:G.tired>0?.15:G.z.length||G.dash?1:.3,stage:Math.min(2,G.lv>2?2:G.bh<G.max*.5?1+(G.lv>0):G.lv>0?1:0),look,shut:G.tired>0?.7:0,tint:G.f>0?'rgba(255,255,255,.5)':G.ice>0?'rgba(140,225,255,.45)':G.tired>0?'rgba(255,210,63,.16)':''});
      g.drawImage(im,G.bx-Z/2,G.by-Z/2+bob,Z,Z);
      if(G.tired>0&&!calm)for(let i=0;i<3;i++){const a=G.t*3+i*2.09;disc(g,G.bx+Math.cos(a)*R*.8,G.by-R*1.3+Math.sin(a)*R*.2,4,'#ffe08a')}
      for(const e of G.e){disc(g,e.x,e.y,13,'#ff547044');disc(g,e.x,e.y,8,'#ff5470');disc(g,e.x-2,e.y-2,3,'#ffd0d8')}
      const c=armColor();for(const b of G.b){disc(g,b.x,b.y,skin('tnt')?11:7,c+'44');disc(g,b.x,b.y,skin('tnt')?7:3.6,c)}
      g.fillStyle='#0007';g.beginPath();g.ellipse(G.x,G.y+2,13,4,0,0,7);g.fill();if(!(G.safe>0&&Math.floor(G.t*12)%2))person(g,G.x,G.y,3.9,Math.sin(G.t*12)*.6);
      /* barra do titã e o que a próxima vitória melhora */
      const bw=Math.min(G.w*.8,520),x0=(G.w-bw)/2;g.fillStyle='#000a';g.beginPath();g.roundRect(x0,10,bw,14,7);g.fill();const f=Math.max(0,G.bh/G.max);if(f>.02){g.fillStyle=G.tired>0?'#ffd23f':'#ff5470';g.beginPath();g.roundRect(x0+2,12,(bw-4)*f,10,5);g.fill()}
      txt(g,G.name,G.w/2,43,16);if(runsToday('titan')<=FULL_RUNS)txt(g,G.lv?G.lv<4?'Mais um titã: chave melhor':'Melhor chave garantida no sorteio':keyFirst()?'Vença 1 para ganhar a chave de baú':'Vença 1 para tentar a chave de baú',G.w/2,62,12.5,'#ffe08a');
      if(G.tired>0)txt(g,'Cansou! Dano em dobro',G.w/2,G.h*.5,Math.min(24,G.w*.06),'#ffd23f');
      if(G.j){g.strokeStyle='#ffffff55';g.lineWidth=2;g.beginPath();g.arc(G.j.x,G.j.y,40,0,7);g.stroke();const n=Math.max(1,Math.hypot(G.j.dx,G.j.dy)/40);disc(g,G.j.x+G.j.dx/n,G.j.y+G.j.dy/n,16,'#ffffff44')}
    },
    prize(m){const o=[];if(m===1)G.bk=titanKey(G.lv);if(m===1&&G.lv){const e0=events.length,it=addGear(Math.min(4,1+G.lv));events.length=e0;o.push(title(it));S.x.selo++;o.push('1 Selo Cósmico')}if(G.lv){gainSkin('guardiao');const g=titanGems();if(g)o.push(g+' gemas')}S.x.best=Math.max(S.x.best||0,Math.round(G.dmg));o.push(nFich(Math.max(1,(4+G.lv*8)*m)));const n=Math.round(50+G.dmg);rollTnt(n);o.push(n+' tentativas do Boneco TNT');return o}},

  /* escavação vertical com oxigênio */
  mergulho:{help:'Cave em qualquer direção e volte à superfície para guardar o que achou. Lá em cima, a recarga de ar custa 10 pontos. Se o oxigênio acabar no fundo, metade do que está na mochila se perde.',
    pads:[['left','◀'],['down','▼'],['up','▲'],['right','▶'],['fim','Encerrar']],
    init(){G.W=11;G.D=70;G.seed=Math.floor(Math.random()*1e6);G.m={};G.px=5;G.py=-1;G.fx0=5;G.fy0=-1;G.o2=G.o2m=60;G.bag=0;G.load=0;G.bank=0;G.art=0;G.cd=0;G.k={};G.cam=0;G.fall=0},
    cell(x,y){if(y<0)return 0;if(x<0||x>=G.W||y>=G.D)return 9;const k=x+','+y;if(k in G.m)return G.m[k];const v=rnd(x+G.seed*.013,y+G.seed*.007),r=y/G.D;return G.m[k]=v<.05?0:v>1-.012-.03*r?4:v>.92-.1*r?3:v>.8-.1*r?2:v<.12+.12*r?8:1},
    key(k,on){if(k==='fim'){if(on)finish();return}const d={a:'left',arrowleft:'left',d:'right',arrowright:'right',w:'up',arrowup:'up',s:'down',arrowdown:'down'}[k]||k;G.k[d]=on},
    tap(x,y){const dx=x-G.sx,dy=y-G.sy;G.touch=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down'},move(x,y){if(G.touch)this.tap(x,y)},up(){G.touch=null},
    tick(dt){
      const at=(x,y)=>this.cell(x,y);G.cd-=dt;if(G.py>=0)G.o2-=dt*(1+G.py/90);else{if(G.bag){G.bank+=G.bag;G.bag=0;G.load=0;sfx('chest')}if(G.o2<G.o2m-.5&&G.bank>=10){G.bank-=10;G.o2=G.o2m;sfx('buy')}}
      const d=G.touch||['up','down','left','right'].find(k=>G.k[k]);
      if(d&&G.cd<=0){const x=G.px+(d==='left'?-1:d==='right'?1:0),y=G.py+(d==='up'?-1:d==='down'?1:0),v=y<-1?9:x<0||x>=G.W?9:at(x,y);
        if(v===9)G.cd=.1;else{if(v&&d==='up'){G.cd=.1}else{G.cd=v===8?.62:v?.24+G.py*.0015:.11;if(v){G.m[x+','+y]=0;sfx(v>1&&v<8?'crystal':'rock');const w=[0,0,2,5,0][v]||0;if(w&&G.load<12){G.bag+=w;G.load++}if(v===4){G.art++;G.bag+=12;sfx('win')}boomFx(G.sx,G.sy,v===3?'#7ff0ff':v===2?'#f5c242':v===4?'#c084fc':'#8a7a6a',6)}G.px=x;G.py=y}}}
      else if(!d&&(G.fall+=dt)>.16/Math.sqrt(GRAV[S.planet])){G.fall=0;if(G.py>=0&&at(G.px,G.py+1)===0)G.py++}
      const e=Math.min(1,dt*16);G.fx0+=(G.px-G.fx0)*e;G.fy0+=(G.py-G.fy0)*e;G.cam+=(G.fy0-G.cam)*Math.min(1,dt*8);if(G.o2<=0){G.bag=Math.floor(G.bag/2);G.lost=true;finish()}
    },
    hud:()=>`Ar ${Math.max(0,Math.ceil(G.o2))} · mochila ${G.load}/12 (${G.bag}) · guardado ${G.bank}`,
    draw(g){
      const s=Math.min(56,G.w/11),ox=(G.w-s*11)/2,Y=y=>G.h*.45+(y-G.cam)*s,lay=PLANETS[S.planet].layers;G.sx=ox+(G.fx0+.5)*s;G.sy=Y(G.fy0)+s/2;
      g.fillStyle='#0c1424';g.fillRect(0,0,G.w,G.h);const a=Math.floor(G.cam-G.h*.45/s)-1;
      for(let y=Math.max(0,a);y<a+G.h/s+3&&y<G.D;y++)for(let x=0;x<G.W;x++){const v=this.cell(x,y),X=ox+x*s,l=lay[Math.min(4,Math.floor(y/G.D*5))];if(!v){g.fillStyle='#05080f';g.fillRect(X,Y(y),s+1,s+1);continue}g.fillStyle=v===8?'#4a5262':l[1];g.fillRect(X,Y(y),s+1,s+1);g.fillStyle='#0003';g.fillRect(X+2,Y(y)+2,s-4,s-4);if(v===2)disc(g,X+s/2,Y(y)+s/2,s*.22,'#f5c242');if(v===3)disc(g,X+s/2,Y(y)+s/2,s*.24,'#7ff0ff');if(v===4){g.fillStyle='#c084fc';g.fillRect(X+s*.3,Y(y)+s*.2,s*.4,s*.6)}}
      g.fillStyle='#4c8a43';g.fillRect(0,Y(0)-5,G.w,5);txt(g,'Superfície',G.w/2,Y(-1)+s*.2,13,'#9fb0cf');person(g,G.sx,G.sy+s*.45,s*.095,Math.sin(G.t*10)*.4);
      const k=Math.max(0,G.o2/G.o2m);g.fillStyle='#000a';g.fillRect(12,10,G.w-24,10);g.fillStyle=k<.3?'#fb7185':'#38bdf8';g.fillRect(12,10,(G.w-24)*k,10);
    },
    prize(m){const v=G.bank+G.bag,o=[],n=Math.floor(v/18*m),e=Math.round(v/8*m);if(n){S.x.geo+=n;o.push(`${n} ${n===1?'geodo':'geodos'}`)}if(e){S.x.ess+=e;o.push(e+' de essência')}if(G.art&&m===1){S.x.frag+=G.art*2;o.push(`${G.art*2} Fragmentos de Núcleo`)}o.push(nFich(Math.max(1,v/6*m)));rollTnt(50);return o}}};

/* ---------- gerenciador ---------- */
const FULL_RUNS=3;
const runsToday=k=>{const r=S.x.arc[k+'N'];return r&&r.d===utcDay(NOW())?r.n:0};
const canPlay=k=>arcOpen(k)?'livre':S.x.key>0?'chave':null;
function openArcade(k){
  if(G||F||trip||!canPlay(k))return false;
  if(canPlay(k)==='chave')S.x.key--;else if(ARCADE[k].daily)S.x.arc[k+'D']=utcDay(NOW());
  S.x.arc[k+'N']={d:utcDay(NOW()),n:runsToday(k)+1};closeModal();held=null;
  $('arcade').hidden=false;$('arcade').dataset.g=k;G={mode:k,t:0,fx:[],shake:0,wait:true,down:null};fitArcade();GAMES[k].init();
  $('apads').replaceChildren(...GAMES[k].pads.map(([key,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.k=key;if(k==='titan')b.disabled=key==='q'?!S.x.act.length:!lvAb(key-1);
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(G&&!G.wait&&!G.over)GAMES[G.mode].key(key,true)});for(const n of['pointerup','pointerleave','pointercancel'])b.addEventListener(n,()=>{if(G&&!G.over)GAMES[G.mode].key(key,false)});
    b.addEventListener('keydown',e=>{if(e.key==='Enter'&&G&&!G.wait&&!G.over){GAMES[G.mode].key(key,true);GAMES[G.mode].key(key,false)}});return b}));
  set($('aname'),ARCADE[k].name);acard(ARCADE[k].name,[el('p','note',GAMES[k].help)],[btn('big','Começar',()=>{G.wait=false;$('acard').hidden=true;$('acanvas').focus()}),btn('big off','Sair',closeArcade)]);save();return true;
}
function acard(name,nodes,btns){const c=el('div','card');c.append(el('h2',null,name),...nodes,...btns);$('acard').replaceChildren(c);$('acard').hidden=false;btns[0].focus()}
function fitArcade(){const c=$('acanvas'),r=c.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2);c.width=r.width*k;c.height=r.height*k;G.w=Math.max(1,r.width);G.h=Math.max(1,r.height);G.k2=k}
/* fecha a partida e soma o prêmio uma única vez */
function finish(){
  if(!G||G.over)return;G.over=true;const k=G.mode,m=runsToday(k)<=FULL_RUNS?1:.3,won=GAMES[k].prize(m),hud=GAMES[k].hud();events=events.filter(e=>e.k!=='item');
  if(m===1&&k!=='titan'&&G.t>20&&Math.random()<KEY_ARC)G.bk=gainBauKey('ferro');
  const bk=G.bk;sfx(bk?'win':'chest');save();
  const can=canPlay(k),b=[btn('big','Voltar à mina',closeArcade)];if(can)b.unshift(btn('big',can==='livre'?'Jogar de novo':`Jogar de novo: 1 Chave Cósmica (${S.x.key})`,()=>{closeArcade();openArcade(k)}));
  let drop=null;if(bk){drop=el('div','caiu');const t=el('div');t.append(el('b',null,`Chave de ${BAUS[bk].name}!`),el('small',null,'Abre agora ou quando quiser, na Loja'));drop.append(bauPic(bk),t);b.unshift(btn('big ouro',`Abrir o ${BAUS[bk].name}`,()=>{closeArcade();openBauUi(bk)}))}
  acard('Fim de jogo',[el('p','note',hud),...(drop?[drop]:[]),el('p',null,'Você ganhou: '+won.join(', ')+'.'),...(m<1?[el('p','note',`Depois de ${FULL_RUNS} partidas no dia, o prêmio cai para 30%.`)]:[])],b);
}
function closeArcade(){G=null;$('arcade').hidden=true;$('apads').replaceChildren();$('acard').replaceChildren();resize();ui()}
function arcadeFrame(dt){
  const M=GAMES[G.mode],g=$('acanvas').getContext('2d');if(!G.wait&&!G.over){G.t+=dt;if(M.tick)M.tick(dt)}
  if(!G)return;g.setTransform(G.k2,0,0,G.k2,0,0);g.fillStyle='#0b0f17';g.fillRect(0,0,G.w,G.h);G.shake*=Math.pow(.002,dt);if(S.opts.shake&&!calm)g.translate(rand(-.5,.5)*G.shake,rand(-.5,.5)*G.shake);
  g.save();M.draw(g);g.restore();for(const f of G.fx){f.t-=dt;f.vy+=500*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;g.fillStyle=f.c;g.globalAlpha=Math.max(0,Math.min(1,f.t*2.5));g.fillRect(f.x-3,f.y-3,6,6)}g.globalAlpha=1;G.fx=G.fx.filter(f=>f.t>0);
  set($('ahud'),M.hud());if(G.ab)for(const b of $('apads').children)if(!b.disabled)b.classList.toggle('wait',G.ab[b.dataset.k]>0);
}
{const c=$('acanvas'),on=(n,fn)=>c.addEventListener(n,e=>{if(!G||G.wait||G.over)return;const r=c.getBoundingClientRect();e.preventDefault();fn(GAMES[G.mode],e.clientX-r.left,e.clientY-r.top,e)});
  on('pointerdown',(M,x,y,e)=>{try{c.setPointerCapture(e.pointerId)}catch(_){}if(M.tap)M.tap(x,y)});on('pointermove',(M,x,y,e)=>{if(M.move&&e.buttons)M.move(x,y)});on('pointerup',M=>{if(M.up)M.up()});on('pointercancel',M=>{if(M.up)M.up()});
  new ResizeObserver(()=>{if(G)fitArcade()}).observe(c);
  const key=(e,d)=>{if(!G||G.wait||G.over||e.ctrlKey||e.metaKey)return;const k=e.key===' '?'up':e.key.toLowerCase();if(k==='escape'){if(d)finish();return}if(k.startsWith('arrow')||k==='up')e.preventDefault();if(d&&e.repeat)return;
    GAMES[G.mode].key&&GAMES[G.mode].key(({arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down'})[k]||(G.mode==='expresso'&&{a:'left',d:'right',w:'up'}[k])||k,d)};
  addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));addEventListener('blur',()=>{if(G){G.j=G.touch=null;if(G.k)G.k={}}});
  $('aquit').addEventListener('click',()=>{if(!G)return;if(G.wait)closeArcade();else if(!G.over)finish()});}
function drawArcade(){
  const st=[...Object.keys(ARCADE).map(k=>[canPlay(k),arcOpen(k),runsToday(k)]),keyFirst()];
  panel('arc',[S.x.key,st,S.x.best],()=>{const top=card('Arcade Planetário');top.querySelector('h2').append(el('span',null,`${S.x.key} ${S.x.key===1?'chave':'chaves'}`));
    top.append(el('p','note',`Cada minijogo abre de graça no horário dele. Fora do horário, uma Chave Cósmica serve de entrada. As ${FULL_RUNS} primeiras partidas do dia em cada um pagam o prêmio inteiro. A mina continua trabalhando enquanto você joga.`));
    return[top,...Object.entries(ARCADE).map(([k,a])=>{const p=canPlay(k),c=card(a.name);c.classList.toggle('hot',arcOpen(k));c.querySelector('h2').append(el('span',null,arcOpen(k)?'Aberto':''));const b=btn('big'+(p==='chave'?' is-prestige':''),p==='livre'?'Jogar':'Entrar com 1 chave',()=>{if(!openArcade(k))toast(F?'Termine a luta primeiro':'Agora não dá',2000)});b.disabled=!p;
      c.append(el('p','note',`${a.when}. Prêmio: ${WINS[k]}.`));if(k==='titan')c.append(el('p',null,keyFirst()?'Chave de baú garantida na primeira vitória de hoje':'A chave de hoje já saiu. As próximas vitórias dão chave em 3 de cada 10'));if(k==='titan'&&S.x.best)c.append(el('p',null,`Seu recorde: ${fmt(S.x.best)} de dano`));c.append(b);return c})]});
}
const WINS={radar:'geodos, relíquia e fichas',esteira:'barras, ligas e refinador em dobro',expresso:'dinheiro, minério e fichas',defesa:'essência de pet e Selo Cósmico',titan:'chave de baú, equipamento, Selo Cósmico, traje e tentativas do Boneco TNT',mergulho:'geodos, essência e fragmentos'};
