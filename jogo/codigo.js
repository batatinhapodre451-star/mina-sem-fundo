/* ---------- código do save ----------
   MINA3 é curto: o texto passa por um compressor de contexto que já conhece o formato do save.
   Só usa números inteiros, então o resultado é igual em qualquer navegador.
   COLA e as contas abaixo não podem mudar nunca: os códigos MINA3 já copiados dependem delas. Para mudar, crie MINA4. */
const COLA='{"v":3,"bal":12,"money":0,"gal":0,"planet":1,"dep":[0,0,0,0,0,0,0],"hp":[10,10,10,10,10,10,10],"pos":3,"tool":4,"crew":[{"i":0,"col":2,"cd":12.345,"act":0,"acc":0.0512,"stun":0,"out":0},{"i":1,"col":4,"cd":12.345,"act":0,"acc":0.0512,"stun":0,"out":0},{"i":2,"col":1,"cd":12.345,"act":0,"acc":0.0512,"stun":0,"out":0}],"arrived":false,"items":[{"id":1,"type":"forca","r":1,"on":"me"},{"id":2,"type":"ganancia","r":1,"on":0},{"id":3,"type":"pressa","r":1,"on":null},{"id":4,"type":"precisao","r":1,"on":null},{"id":5,"type":"matador","r":1,"on":null},{"id":6,"type":"eco","r":1,"on":null},{"id":7,"type":"fortuna","r":1,"on":null},{"id":8,"type":"terremoto","r":1,"on":null}],"gear":[{"id":9,"k":"capacete","r":2,"on":true,"a":["coleta","clique"]},{"id":10,"k":"armadura","r":2,"on":true,"a":["heranca","geodo"]},{"id":11,"k":"luvas","r":2,"on":true,"a":["recarga","reliquia"]},{"id":12,"k":"calca","r":2,"on":true,"a":["calamidade"]},{"id":13,"k":"botas","r":2,"on":false,"a":["coleta","clique"]},{"id":14,"k":"mochila","r":2,"on":true,"a":["coleta","clique"]},{"id":15,"k":"modulo","r":2,"on":true,"a":["coleta","clique"]},{"id":16,"k":"amuleto","r":2,"on":true,"a":["coleta","clique"]}],"nextId":17,"bossN":0,"queue":[],"pots":{"bomba":3,"forca":3,"auto":3,"sorte":3,"ganancia":3,"agilidade":3,"furia":3},"buffs":{},"gift":false,"daily":{"last":"2026-12-29","n":1},"mis":{"day":"2026-12-29","blocks":120,"bosses":1,"pots":4,"got":[0,1]},"free":1798500000000,"ev":null,"evWait":45,"evId":1,"oldHp":0,"ph":0,"pv":0,"lv0":0,"tm":1,"pts":0,"tal":{"braco":3,"ritmo":1},"rel":{"0":1,"1":1},"relNow":[1,0,2],"form":[],"ach":[3,0,5],"mute":false,"amb":true,"fx":true,"mode":"dano","tidy":false,"rule":"","via":0,"po":0,"fever":{"n":0,"t":0},"opts":{"not":"padrao","sym":false,"fps30":false,"theme":"orbita","dens":"padrao","op":1,"fs":1,"part":1,"shake":true,"nums":true,"side":"dir","open":true,"report":true,"tim":"classico","vol":{"imp":1,"ui":1,"ev":1,"amb":1}},"seen":["up:forca","up:refino","up:sorte","up:treino","up:motor","up:critico","up:dinamite","up:caca","up:alquimia","up:coleta"],"x":{"flow":0,"pile":{"n":0,"v":0},"lost":0,"cal":0,"cala":null,"calm":0,"calN":0,"calRun":0,"calRuns":0,"ore":[0,0,0,0,0,0,0],"tot":[0,0,0,0,0,0,0],"bar":0,"ref":{},"liga":{},"geo":0,"tax":0,"lote":0,"dive":null,"diveN":0,"w":"sismica","xp":{"sismica":120,"martelo":30,"serra":10,"plasma":10,"sonda":10,"lamina":10},"wOpen":["sismica","martelo","serra","plasma"],"blow":0,"combo":0,"crack":null,"sp":1,"ab":{"0":1,"1":1},"cd":[0,0,0,0,0],"on":{},"pas":{},"pets":{"toupeira":3,"sonda":1},"act":["sonda","toupeira"],"ess":0,"qcd":0,"acid":0,"petT":0,"frag":0,"selo":0,"prest":0,"shop":{},"sel":{},"af":0,"runT":0,"core":0,"fast":0,"doneP":[0,0,0,0,0,0,0],"tier":{"corredor":1},"auto":{"buy":true,"geo":true,"skill":true},"autoT":0,"ficha":0,"key":1,"qe":{"s":249800,"n":10,"got":true,"k":341},"ct":{"d":20817,"n":[10,5,1],"got":false},"tr":{"m":"2026-12","p":10,"got":1},"align":false,"skin":"operario","skins":["operario","cobre","astronauta"],"tnt":0,"mythic":false,"throwN":0,"fossil":0,"title":"","fx":{"arma":"padrao","imp":"faiscas","pet":"nada"},"arc":{"titan":{"d":20816,"n":1}},"turbo":0,"gem":0,"poT":0,"up":{"arma":1,"luvas":1,"calca":1,"mochila":1,"amuleto":1},"pity":{"arma":0.25,"luvas":0},"pedra":0,"abOn":[true,true,true,true,true],"petOn":true,"crewOn":true,"builds":[null,null,null],"exp":[],"expN":0,"salas":[],"salaN":0,"tut":{"pedra":1,"faixa":1},"rank":{"A":1,"C":1},"wk":{"w":2974,"n":1,"got":false},"tw":-1,"qx":null,"skT":0,"falas":true,"bk":{},"bp":0,"bn":0,"bd":-1,"uB":0,"uT":0},"run":{"t":0,"p":[],"ok":true},"rec":{"0":{"t":790,"p":[163,201,223,241]}},"st":{"blocks":0,"bosses":0,"rare":0,"chests":0,"pots":0,"fuses":0,"best":0,"forms":1,"fevers":1},"seed":48213,"lv":{"forca":0,"refino":0,"sorte":0,"treino":0,"motor":0,"critico":0,"dinamite":0,"caca":0,"alquimia":0,"coleta":0},"t":1798500000000}';
/* soma de verificação: acusa código cortado ou alterado por engano */
function checksum(t){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)}
const RATE=[2,3,4,5,6,7,8,10,12,14,16];
/* chance de 12 bits a partir de um número de -2047 a 2047, e o caminho de volta */
const SQT=[1,2,3,6,10,16,27,45,73,120,194,310,488,747,1101,1546,2047,2549,2994,3348,3607,3785,3901,3975,4024,4050,4068,4079,4085,4089,4092,4093,4094];
const squash=d=>{if(d>2047)return 4095;if(d<-2047)return 0;const w=d&127,i=(d>>7)+16;return(SQT[i]*(128-w)+SQT[i+1]*w+64)>>7};
let STR=null;const stretch=p=>{if(!STR){STR=new Int16Array(4096);let pi=0;for(let x=-2047;x<=2047;x++){const v=squash(x);for(let i=pi;i<=v;i++)STR[i]=x;pi=v+1}for(let i=pi;i<4096;i++)STR[i]=2047}return STR[p]};
/* prevê o próximo bit misturando os últimos 1 a 6 caracteres, a palavra atual e o trecho repetido mais longo */
function modelo(){
  const N=8,B=18,T=Array.from({length:N},()=>new Uint16Array(1<<B).fill(32768)),C=Array.from({length:N},()=>new Uint8Array(1<<B)),W=new Int32Array(256*(N+1)).fill(14e3);
  const h=new Int32Array(N),ix=new Int32Array(N),st=new Int32Array(N+1),buf=[],last=new Map();let c0=1,word=0,mp=-1,ml=0,pr=2048;
  const mix=()=>{let dot=0;for(let i=0;i<N;i++){ix[i]=(Math.imul(h[i]+Math.imul(c0,0x9E3779B1),0x2545F491)>>>(32-B));st[i]=stretch(T[i][ix[i]]>>>4)}
    st[N]=0;if(mp>=0){const e=buf[mp]|256;let n=0;for(let c=c0;c>1;c>>=1)n++;if((e>>(8-n))===c0)st[N]=((e>>(7-n))&1?1:-1)*Math.min(1900,ml*90+200);else mp=-1}
    for(let i=0;i<=N;i++)dot+=Math.round(st[i]*W[c0*(N+1)+i]/65536);pr=Math.max(1,Math.min(4094,squash(Math.max(-2047,Math.min(2047,dot)))))};
  const ctx=()=>{const n=buf.length;let x=0;h[0]=0;for(let i=1;i<=6;i++){x=Math.imul(x+(buf[n-i]||0)+1,0x2F0B4C47)+i|0;h[i]=x}h[7]=Math.imul(word+7,0x3D4D51CB);
    if(mp>=0){mp++;ml=Math.min(ml+1,40)}if(n>=5){const k=h[5];if(mp<0){mp=last.has(k)?last.get(k):-1;ml=0;if(mp>=0)while(ml<40&&buf[mp-1-ml]===buf[n-1-ml]&&mp-1-ml>=0)ml++}last.set(k,n)}};
  ctx();mix();
  return{p:()=>pr,up(y){
    const err=((y<<12)-pr)*16;for(let i=0;i<=N;i++){const k=c0*(N+1)+i;W[k]+=(st[i]*err+0x2000)>>14}
    for(let i=0;i<N;i++){const j=ix[i],r=RATE[C[i][j]];if(C[i][j]<RATE.length-1)C[i][j]++;T[i][j]+=((y?65535:0)-T[i][j])/r|0}
    c0=c0<<1|y;if(c0>255){const b=c0&255;buf.push(b);word=(b>=97&&b<=122)?Math.imul(word+b,0x2F0B4C47)|0:b===34||b===58?word:0;c0=1;ctx()}mix()}};
}
/* o modelo começa já treinado com a COLA */
function treinado(){const m=modelo();for(const b of new TextEncoder().encode(COLA))for(let i=7;i>=0;i--)m.up(b>>i&1);return m}
const corte=(a,b,p)=>a+Math.floor((b-a)/4096)*p;
function aperta(t){
  const d=new TextEncoder().encode(t),m=treinado(),o=[d.length>>16&255,d.length>>8&255,d.length&255];let a=0,b=0xffffffff;
  for(const c of d)for(let i=7;i>=0;i--){const y=c>>i&1,x=corte(a,b,m.p());if(y)b=x;else a=x+1;m.up(y);while(((a^b)>>>24)===0){o.push(b>>>24);a=(a<<8)>>>0;b=((b<<8)|255)>>>0}}
  o.push(a>>>24,a>>>16&255,a>>>8&255,a&255);return o;
}
function solta(o){
  const n=o[0]<<16|o[1]<<8|o[2],d=new Uint8Array(n),m=treinado();let q=3,a=0,b=0xffffffff,v=0;const le=()=>{v=((v<<8)|(o[q++]||0))>>>0};for(let i=0;i<4;i++)le();
  for(let k=0;k<n;k++){let c=0;for(let i=0;i<8;i++){const x=corte(a,b,m.p()),y=v<=x?1:0;if(y)b=x;else a=x+1;m.up(y);c=c<<1|y;while(((a^b)>>>24)===0){a=(a<<8)>>>0;b=((b<<8)|255)>>>0;le()}}d[k]=c}
  return new TextDecoder().decode(d);
}

/* ---------- montar e ler ---------- */
const MAX_SAVE=2e5;
/* números quebrados ficam com 6 algarismos: ninguém vê a diferença e o código encolhe */
const enxuto=d=>JSON.stringify(d,(k,v)=>typeof v==='number'&&!Number.isSafeInteger(v)?+v.toPrecision(6):v);
/* o x no fim marca onde o código acaba: sem ele, um aplicativo de mensagens cortaria um traço ou ponto do fim do link */
function packSave(){
  const t=enxuto(S),o=aperta(t);
  /* confere antes de entregar; se algo falhar, usa o código longo */
  if(solta(o)!==t){const b=btoa(unescape(encodeURIComponent(JSON.stringify(S))));return'MINA2:'+checksum(b)+':'+b}
  const b=btoa(String.fromCharCode(...o)).replace(/\+/g,'-').replace(/\//g,'.').replace(/=/g,'')+'x';return'MINA3-'+checksum(b)+'-'+b;
}
/* acha o código no meio de qualquer texto: com aviso do aplicativo na frente, dentro de um link ou quebrado em linhas */
function findCode(v){
  let cut=false;
  for(const t of[v,v.replace(/\s+/g,'')]){
    let m=t.match(/MINA3-([0-9a-z]+)-([A-Za-z0-9.-]+x)/);
    if(m){if(checksum(m[2])===m[1]){const b=atob(m[2].slice(0,-1).replace(/-/g,'+').replace(/\./g,'/')),o=Array.from(b,c=>c.charCodeAt(0));return(o[0]<<16|o[1]<<8|o[2])>MAX_SAVE?null:solta(o)}cut=true}
    m=t.match(/MINA2:([0-9a-z]+):([A-Za-z0-9+/]+={0,2})/);
    if(m){if(checksum(m[2])===m[1])return decodeURIComponent(escape(atob(m[2])));cut=true}
    m=t.match(/MINA1:([A-Za-z0-9+/]+={0,2})/);
    if(m)try{const j=decodeURIComponent(escape(atob(m[1])));JSON.parse(j);return j}catch(e){cut=true}
  }
  return cut?false:'';
}
function readSave(v){
  try{
    const j=findCode(String(v));
    if(j==='')return'Não achei um código aí. Ele começa com MINA';
    if(j===false)return'O código veio incompleto. Copie de novo, inteiro';
    const d=JSON.parse(j);
    if((d.bal||0)>12)return'Este código é de uma versão mais nova do jogo';
    if(d.v!==3||!d.lv||!Array.isArray(d.dep)||d.dep.length!==COLS||!(d.money>=0)||!PLANETS[d.planet]||!TOOLS[d.tool])return'O código está danificado';
    if((d.items||[]).some(i=>!ENCH[i.type]||!RAR[i.r])||(d.gear||[]).some(g=>!GEAR[g.k]||!RAR[g.r])||(d.crew||[]).some(m=>!CREW[m.i]))return'O código está danificado';
    return d;
  }catch(e){return'O código está danificado'}
}
