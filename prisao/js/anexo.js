/* Arte das estruturas novas: uma malha por sala, para pesar uma chamada só cada. */
import*as T from'../lib/three.min.js';
import{N,mat,fixo}from'./arte.js';
import{SALAS}from'./dados.js';
import{S}from'./regras.js';
import{padraoS}from'./obras.js';
import{BANCOS}from'./estruturas.js';
const W='#f4ead6',ESC='#2c3444',ACO='#dfe6ee',MAD='#b98350';
/* piso em placas, paredes baixas atrás e dos lados; a frente fica aberta para o corredor */
function sala(m,d,a,b,parede=W){
  const x=(d.x0+d.x1)/2,z=(d.z0+d.z1)/2,w=d.x1-d.x0,l=d.z1-d.z0;m.cx(w,.03,l,a,x,.012,z,0);
  const nx=Math.round(w/1.5),nz=Math.round(l/1.5);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if((i+j)%2)m.cx(w/nx,.03,l/nz,b,d.x0+(i+.5)*w/nx,.018,d.z0+(j+.5)*l/nz,0);
  for(const[X,Z,L,h]of[[x,d.z0,w,1],[d.x0,z,l,0],[d.x1,z,l,0]])m.cx(h?L:.2,1.05,h?.2:L,parede,X,.525,Z,0).cx(h?L+.08:.28,.12,h?.28:L+.08,d.cor,X,1.09,Z,0);
  m.cx(w,.04,.16,d.cor,x,.025,d.z1,0);
}
const planta=(m,x,z,s=1)=>m.cl(.26*s,.2*s,.45*s,'#e07a4a',x,.23*s,z,10).es(.38*s,'#3f9a4a',x,.8*s,z,1,1.2,1);
const pronto=(m,x={})=>{const g=new T.Group();g.add(m.malha(mat));Object.assign(g.userData,x);return g};
/* placa em pé na parede do fundo, com um desenho simples por cima */
const letreiro=(m,x,z,w,c,b=1)=>m.cx(w,.75,.12,'#1b2a4a',x,1.95,z,.05).cx(w-.2,.55,.14,[c,b],x,1.95,z,.03).cx(.1,.9,.1,ESC,x-w*.4,1.4,z,0).cx(.1,.9,.1,ESC,x+w*.4,1.4,z,0);

const ARTE={
  cantina(){
    const d=SALAS.cantina,m=N(),p=padraoS('cantina'),tr=['#e9a23b','#8fa3bd','#2fc0a0','#d9a441'][p],n=S.et.cantina?S.et.cantina.v:2;sala(m,d,['#f7f3ea','#eef1f4','#e3e9ee','#e2c79a'][p],['#f0b48a','#c9d6e6','#b9d8d0','#cda873'][p]);
    for(let i=0;i<4;i++){const x=4+i*2,on=i<n;if(!on){m.cx(1.5,.5,.6,'#d9a566',x,.25,-31.45,.03).cx(1.52,.08,.1,W,x,.3,-31.14,0);continue}
      m.cx(1.9,.95,.65,p>2?MAD:W,x,.47,-31.45,.04).cx(2,.09,.8,tr,x,.98,-31.45,.03).cx(.5,.36,.4,ESC,x-.6,1.2,-31.5,.04).cx(.4,.2,.02,['#7df0c0',.8],x-.6,1.24,-31.28,0);
      if(p>0)m.cx(.95,.42,.45,'#bfeaff',x+.35,1.24,-31.45,.04);for(let k=0;k<3;k++)m.cl(.09,.07,.24,['#e8425a','#ffc61a','#35b56a'][k],x+.1+k*.27,p?1.52:1.14,-31.45,8)}
    /* prateleira de doces no fundo, com um vão para quem vende */
    for(let k=0;k<4;k++){const x=4+k*2;m.cx(1.7,1.5,.35,MAD,x,.75,-33.15,.02);for(let y=0;y<2;y++)for(let i=0;i<5;i++)m.cx(.22,.3,.1,['#e8425a','#ffc61a','#3aa7e8','#35b56a','#8a5be0'][(i+y*2+k)%5],x-.62+i*.31,.62+y*.6,-32.95,0)}
    letreiro(m,7,-33.3,3.4,['#e8425a','#3aa7e8','#2fe0b0','#ffc61a'][p],p?1.3:.7);for(let i=0;i<5;i++)m.es(.13,['#ffffff',1.2],5.9+i*.55,1.95,-33.18);
    /* mesinhas altas, fora do caminho da fila */
    for(const[x,z]of[[10.3,-27],[8.3,-26.7]]){m.cl(.5,.5,.07,'#ffffff',x,1,z,14).cl(.06,.06,1,ESC,x,.5,z,8).cl(.3,.34,.05,ESC,x,.05,z,12).cl(.08,.06,.2,'#e8425a',x+.15,1.13,z,8)}
    if(p===2)for(const x of[10.7])for(const z of[-29.6,-28.4])m.cx(.8,1.9,1,'#3a4456',x,.95,z,.05).cx(.04,1.2,.8,['#7df0ff',1.1],x-.4,1.15,z,0);
    if(p>2){for(let i=0;i<6;i++)m.cx(.36,.06,1.3,i%2?'#ffffff':'#e8425a',9.6+i*.36,2.35,-29.4,0,0,.25);for(const x of[9.6,11.3])m.cl(.04,.04,2.3,ACO,x,1.15,-28.8,6);m.cx(1.1,.9,.7,'#e8425a',10.5,.75,-29.3,.05).cx(.9,.6,.55,'#fff2c0',10.5,1.5,-29.3,.04);for(const x of[10.1,10.9])m.cl(.24,.24,.08,'#ffc61a',x,.26,-28.92,12,Math.PI/2)}
    planta(m,3,-26.2);return pronto(m)},
  recicla(){
    const d=SALAS.recicla,m=N(),V='#35b56a';sala(m,d,'#c3c9c4','#b4bdb6');
    /* esteira: o lixo entra pela esquerda, passa pela prensa e vira energia na direita */
    m.cx(6.2,.14,.95,ESC,-16.2,.82,-31.2,.03);for(let i=0;i<9;i++)m.cl(.1,.1,.98,'#7f8b9c',-19+i*.7,.74,-31.2,8,Math.PI/2);for(const x of[-19,-16.9,-13.6])for(const k of[-1,1])m.cx(.12,.75,.12,'#ffc61a',x,.37,-31.2+k*.4,0);
    m.cx(1.8,2.1,1.7,V,-15.6,1.35,-31.2,.1).cx(1.9,.25,1.8,ESC,-15.6,2.45,-31.2,.04).cx(1.84,.3,.05,'#ffd52e',-15.6,1.9,-30.33,0).cx(.5,.4,.05,'#16202f',-15.2,1.35,-30.33,0).es(.1,['#4fe08a',1.2],-16.1,1.4,-30.32);for(let i=0;i<4;i++)m.cx(.2,.3,.06,ESC,-16.2+i*.42,1.9,-30.31,0,0,0,.5);
    m.cl(.22,.26,1.5,ACO,-16.1,3.2,-31.6,10).cl(.3,.3,.14,'#ffd52e',-16.1,3.9,-31.6,10);
    /* baterias que mostram a energia guardada */
    for(let i=0;i<3;i++){const x=-12.7+i*.55;m.cx(.48,1.7,.8,'#eef3f8',x,.85,-32.4,.05).cx(.3,1.2,.04,'#16202f',x,.95,-31.98,0);for(let k=0;k<4;k++)m.cx(.22,.2,.03,['#4fe08a',1.1],x,.5+k*.29,-31.95,0)}
    m.cx(.08,.08,2,'#ffd52e',-13.1,.12,-31.6,0);
    /* fardos prensados e lixeiras coloridas */
    for(let i=0;i<5;i++)m.cx(.75,.55,.7,['#7fc48f','#8fb8e0','#e0b27f'][i%3],-19.2+(i%3)*.85,.3+(i/3|0)*.56,-32.7,.03).cx(.78,.05,.72,ESC,-19.2+(i%3)*.85,.3+(i/3|0)*.56,-32.7,0);
    ['#35b56a','#ffc61a','#e8425a','#2f8fe0'].forEach((c,i)=>m.cx(.75,.95,.75,c,-19.2+i*1,.48,-27,.06).cx(.82,.14,.82,ESC,-19.2+i*1,1,-27,.03).cx(.3,.22,.03,'#ffffff',-19.2+i*1,.55,-26.61,0));
    letreiro(m,-13.6,-33.3,2.2,V,1);for(const a of[0,2.09,4.19])m.cx(.34,.12,.05,'#ffffff',-13.6+Math.sin(a)*.17,1.95+Math.cos(a)*.17,-33.2,0,0,0,-a);
    return pronto(m,{fumo:[-16.1,4.1,-31.6]})},
  cameras(){
    const d=SALAS.cameras,m=N();sala(m,d,'#4a5670','#434e66','#cfd8e8');
    /* paredão de telas */
    m.cx(5.4,2.3,.25,'#16202f',-6.7,1.45,-33.1,.05);for(let y=0;y<2;y++)for(let i=0;i<4;i++){const c=['#7df0ff','#8fd8ff','#7df0c0','#a8c8ff'][(i+y)%4];m.cx(1.14,.92,.05,[c,.75],-8.66+i*1.3,.95+y*1.02,-32.95,0).cx(.5,.05,.03,'#1b2a4a',-8.8+i*1.3,.8+y*1.02,-32.91,0).cx(.12,.34,.03,'#1b2a4a',-8.4+i*1.3,.9+y*1.02,-32.91,0).es(.05,['#ff4a5a',1.4],-9.1+i*1.3,1.28+y*1.02,-32.91)}
    /* mesa em curva e cadeira */
    m.cx(3.6,.1,.9,'#eef3f8',-6.7,.82,-31.2,.04).cx(3.4,.75,.12,ESC,-6.7,.4,-31.5,0);for(const k of[-1,1])m.cx(1.1,.1,.8,'#eef3f8',-6.7+k*2.1,.82,-30.85,.04,-k*.5);for(let i=0;i<3;i++)m.cx(.75,.05,.3,ESC,-7.7+i,.9,-31.05,.01).cx(.6,.03,.2,['#7df0c0',.6],-7.7+i,.93,-31.05,0);
    m.cx(.7,.1,.65,'#e8425a',-6.7,.42,-29.95,.04).cx(.7,.75,.1,'#e8425a',-6.7,.85,-29.6,.04).cl(.05,.2,.4,ESC,-6.7,.2,-29.95,8);
    /* servidores e antena */
    for(let i=0;i<2;i++){const z=-32+i*1.3;m.cx(.8,1.9,1.1,ESC,-9.75,.95,z,.04);for(let k=0;k<5;k++)m.cx(.03,.08,.7,[k%2?'#4fe08a':'#7df0ff',1.1],-9.33,.5+k*.3,z,0)}
    m.cl(.07,.1,3.4,ACO,-3.6,1.7,-33,8).cl(.7,.15,.35,'#ffffff',-3.6,3.3,-32.8,14,.9).es(.1,['#ff4a5a',1.4],-3.6,3.6,-32.5);planta(m,-3.6,-27);
    /* o bloco vigiado acende no mapa da mesa */
    const c=S.es.cam;m.cx(2.6,.06,1.2,'#1b2a4a',-8,.72,-27.6,.03).cl(.06,.06,.7,ESC,-8.9,.35,-27.6,6).cl(.06,.06,.7,ESC,-7.1,.35,-27.6,6);for(let b=0;b<6;b++){const cx=[1,0,1,0,-1,-1][b],cz=b<2||b===4?-1:1;m.cx(.7,.05,.4,b===c?['#ffd52e',1.4]:'#5b7196',-8+cx*.8,.78,-27.6+cz*.27,0)}
    return pronto(m)},
  escola(){
    const d=SALAS.escola,m=N();sala(m,d,'#d9b98c','#cfac7c');
    m.cx(4.4,1.5,.12,'#8a5f38',15.7,1.5,-33.3,.03).cx(4.1,1.25,.14,'#2f6a4a',15.7,1.5,-33.28,0);for(let i=0;i<4;i++)m.cx(.9-i*.12,.06,.03,'#f4fff4',14.3+(i%2)*.3,1.9-i*.24,-33.19,0);m.an(.3,.04,'#ffe07a',16.2,1.55,-33.18).cx(.7,.05,.03,'#ffe07a',17.1,1.4,-33.19,0,0,0,.6).cx(.7,.05,.03,'#ffe07a',17.1,1.4,-33.19,0,0,0,-.6);
    m.cx(1.6,.09,.7,MAD,17.6,.8,-32.2,.03).cx(1.4,.75,.1,'#8a5f38',17.6,.4,-32.4,0).es(.2,'#e8425a',17.9,1,-32.2);
    /* seis carteiras */
    for(let i=0;i<6;i++){const x=14.2+(i%3)*2.1,z=(i<3?-29.9:-27.7);m.cx(1.15,.08,.55,'#ffffff',x,.78,z-.72,.03).cx(1.05,.05,.5,'#c2611a',x,.72,z-.72,0);for(const k of[-1,1])m.cx(.06,.72,.4,'#5b6472',x+k*.48,.36,z-.72,0);m.cx(.4,.04,.28,['#3aa7e8','#e8425a','#35b56a'][i%3],x-.2,.84,z-.72,0).cx(.5,.08,.45,'#e9a23b',x,.42,z,.03).cl(.05,.1,.4,'#5b6472',x,.2,z,8)}
    /* bancada de prática com furadeira e engrenagem */
    m.cx(.8,.9,3,MAD,19.4,.45,-29.6,.04).cx(.86,.08,3.1,ACO,19.4,.93,-29.6,.02).cx(.35,1.1,.35,'#2f8fe0',19.45,1.5,-30.5,.05).cl(.05,.03,.35,ACO,19.2,1.2,-30.5,8).an(.3,.09,'#ffc61a',19.4,1.28,-29.2,0,Math.PI/2).cx(.5,.3,.7,'#e8425a',19.4,1.12,-28.5,.04);
    m.cx(1.1,1.7,.35,'#8a5f38',12.95,.85,-33.1,.02);for(let y=0;y<2;y++)for(let i=0;i<5;i++)m.cx(.14,.42,.1,['#e8425a','#2f8fe0','#ffc61a','#35b56a','#8a5be0'][(i+y)%5],12.6+i*.18,.62+y*.62,-32.9,0);
    m.cl(.05,.05,2.6,ACO,19.5,1.3,-26,8).cx(.9,.55,.05,'#c2611a',19,2.3,-26,0).cx(.4,.12,.06,'#ffffff',19,2.3,-26,0);return pronto(m)},
  espera(){
    const d=SALAS.espera,m=N(),x=(d.x0+d.x1)/2;m.cx(6.6,.04,2.4,'#d8ccb7',x,.012,12.75,0).cx(6.6,.045,.14,d.cor,x,.014,13.95,0);
    /* encosto de vidro e telhado só no fundo, para ver quem está sentado */
    for(const k of[29.3,31.4,33.3,35.3])m.cx(.1,2.3,.1,'#1b2a4a',k,1.15,11.75,0);m.cx(6.2,1,.05,'#a8def8',x,1.3,11.75,0).cx(6.6,.12,.85,d.cor,x,2.36,11.85,.04).cx(6.6,.05,.1,'#ffffff',x,2.44,12.2,0);
    for(let i=0;i<BANCOS;i++){const q=30.4+i*1.35;m.cx(1.05,.1,.55,'#ffffff',q,.44,12.45,.03).cx(1.05,.5,.08,d.cor,q,.78,12.15,.03).cl(.04,.04,.42,ESC,q-.4,.21,12.45,6).cl(.04,.04,.42,ESC,q+.4,.21,12.45,6)}
    m.cl(.05,.05,2.5,'#5b6472',29.25,1.25,13.5,8).cx(.95,.6,.07,'#1b2a4a',29.25,2.5,13.5,.05).cx(.7,.36,.09,['#ffd52e',1],29.25,2.5,13.5,.03);planta(m,35.2,13.4,.8);const g=new T.Group();g.add(m.malha(fixo));return g}
};
export const temArte=s=>!!ARTE[s];
export const arteDe=s=>ARTE[s]();
/* chão, corredor e muro novo do anexo, desenhados dentro da malha da base */
export function chao(m,b){
  m.cx(41.4,.02,12.6,'#cfae7c',0,-.004,-27.9,0);for(let i=0;i<20;i++)m.cx(2,.02,3.3,i%2?'#d9d2c2':'#cfc7b4',-19+i*2,.002,-23.8,0);m.cx(3.6,.02,1.6,'#d9d2c2',0,.003,-21.9,0);
  const c='#c9744f',C2='#d98a64';m.cx(41.9,2.4,.5,c,0,1.2,-34.1,0).cx(42.2,.22,.78,W,0,2.5,-34.1,.04);for(const k of[-20.9,20.9])m.cx(.5,2.4,12.4,c,k,1.2,-27.9,0).cx(.78,.22,12.6,W,k,2.5,-27.9,.04);for(let i=0;i<20;i++)m.cx(1,.24,.04,C2,-19.6+i*2.05,.5+(i%3)*.6,-33.83,0);
  for(const k of[-1,1])m.cx(19,1.05,.4,c,k*11.4,.52,-21.75,0).cx(19.1,.14,.6,W,k*11.4,1.1,-21.75,.03);
  /* portão entre a prisão e o anexo */
  for(const x of[-1.95,1.95])m.cx(.45,2.3,.5,'#5b6472',x,1.15,-21.75,.05);m.cx(4.4,.45,.34,'#1b2a4a',0,2.4,-21.75,.06).cx(3.4,.22,.38,'#ffc61a',0,2.4,-21.75,0);
  for(let i=0;i<46;i++)b.an(.26,.022,'#ffffff',-20.6+i*.9,2.82,-34.1,0,1.2);
  /* lotes marcados no chão enquanto a obra não chega */
  planta(m,-1.2,-26.4,1.3);planta(m,.9,-26.2,1.1);m.cx(3,.4,.5,MAD,-.2,.25,-32.8,.04);
}
