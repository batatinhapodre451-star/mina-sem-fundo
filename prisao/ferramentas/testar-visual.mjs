// Confere os quatro padrões de cela e de sala: nomes, medidas, geometria, vãos livres e peso. Uso: node prisao/ferramentas/testar-visual.mjs
/* tela falsa: o suficiente para as texturas nascerem sem navegador */
const nada=()=>{},ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:10}):k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):/Gradient/.test(String(k))?()=>({addColorStop:nada}):nada,set:(o,k,v)=>(o[k]=v,true)});
globalThis.document??={createElement:()=>({width:1,height:1,style:{},getContext:()=>ctx}),createElementNS:()=>({style:{}})};
const Q=await import('../js/regras.js'),D=await import('../js/dados.js'),V=await import('../js/prestigio.js'),P=await import('../js/padroes.js'),O=await import('../js/obras.js'),A=await import('../js/arte.js'),C=await import('../js/canteiro.js'),X=await import('../js/anexo.js');
Q.relogio.on=false;let bons=0,ruins=0;const ok=(n,v,x='')=>{v?bons++:ruins++;console.log((v?'ok   ':'ERRO ')+n+(x===''?'':' ['+x+']'))};const S=()=>Q.S;
/* nomes */
{const l=[];let falta=0;for(let p=1;p<4;p++)for(const m of D.MOBILIA){const n=P.nomesItem(p,m.id);if(!n||n.length!==5)falta++;else l.push(...n)}
ok('150 nomes de item, 5 por item em cada padrão',l.length===150&&!falta,l.length);ok('nenhum nome repetido',new Set(l).size===l.length,l.length-new Set(l).size);
ok('nomes sem travessão, sem sobra de espaço e até 40 letras',l.every(n=>!/[—–]|^\s|\s$|\s\s/.test(n)&&n.length<41&&n.length>2),l.filter(n=>n.length>40).join('|'));
ok('o padrão 0 segue com os nomes antigos',D.MOBILIA.every(m=>P.nomesItem(0,m.id)===m.nv));
const s=Object.keys(D.SALAS).filter(O.temPadrao),t=s.flatMap(k=>[1,2,3].map(p=>P.destaque(k,p)));ok('toda sala que reforma tem três peças de destaque próprias',t.every(Boolean)&&new Set(t).size===t.length,s.length+' salas');ok('destaques sem travessão',!t.some(n=>/[—–]/.test(n)))}
/* prisão com tudo */
Q.poeEstado(Object.assign(Q.novoJogo(),{din:1e40,rep:100,un:4}));for(const e of Object.keys({...D.ETAPAS,...D.OBRAS}))try{Q.abreAla(e)}catch(e){}for(let b=0;b<6;b++){while(Q.maisCela());V.beliche(b);Q.abreBloco(b+1)}while(Q.maisCela());for(let b=0;b<6;b++)V.beliche(b);
for(const e in S().et)S().et[e].v=D.ETAPAS[e].vm;ok('seis blocos com 8 celas para o teste',S().celas===48&&S().bl.every(b=>b.on),S().celas);
const it=n=>S().cel.forEach(c=>c.fill(n));
/* medida da cela */
{let v=true,cor=9;for(let b=0;b<6;b++){P.avanca(b,0);const a=P.fundo(b*8),z=D.cela(b*8).z;P.avanca(b,1);if(Math.abs(a-3.7)>1e-9||Math.abs(P.fundo(b*8)-4.15)>1e-9||D.cela(b*8).z!==z)v=false}ok('cela reformada passa de 3,70 m para 4,15 m sem mexer no centro',v);
cor=D.cela(16).z0-D.cela(0).z1;ok('corredor das celas com 2,50 m quando os dois lados avançam',Math.abs(cor-2.5)<1e-9,cor.toFixed(2));
/* revista geral: a fila de cada lado fica entre as duas frentes, com folga de corpo */
const src=(await import('node:fs')).readFileSync(new URL('../js/regras.js',import.meta.url),'utf8');ok('a fila da revista geral fica fora das grades',src.includes('-16.65')&&src.includes('-15.35')&&-16.65-D.cela(0).z1>=.35&&D.cela(16).z0- -15.35>=.35)}
/* geometria */
const mede=g=>{let t=0,ruim=0,min=[9e9,9e9,9e9],max=[-9e9,-9e9,-9e9];const tri=[];g.updateMatrixWorld(true);g.traverse(o=>{if(!o.geometry)return;const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count,e=o.matrixWorld.elements,v=i=>{const x=p.getX(i),y=p.getY(i),z=p.getZ(i);return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]};t+=n/3;
  for(let i=0;i<n;i+=3){const q=[0,1,2].map(j=>v(ix?ix.getX(i+j):i+j));if(q.flat().some(x=>!Number.isFinite(x))){ruim++;continue}const a=[0,1,2].map(k=>Math.min(q[0][k],q[1][k],q[2][k])),b=[0,1,2].map(k=>Math.max(q[0][k],q[1][k],q[2][k]));for(let k=0;k<3;k++){min[k]=Math.min(min[k],a[k]);max[k]=Math.max(max[k],b[k])}tri.push([a,b])}});return{t,ruim,min,max,tri}};
const bate=(m,x0,x1,y0,y1,z0,z1)=>m.tri.filter(([a,b])=>a[0]<x1&&b[0]>x0&&a[1]<y1&&b[1]>y0&&a[2]<z1&&b[2]>z0).length;
{const erro=[],fora=[],porta=[],pes=[],iguais=[];let maior=[0,''],soma=0;const h=[];
for(let p=0;p<4;p++){S().pb=S().pb.map(()=>p);for(let b=0;b<6;b++)P.avanca(b,p);for(const n of[0,4]){it(n);for(const b of[0,1,2,3,4,5]){let m;try{m=mede(A.bloco(b))}catch(e){erro.push(`b${b}p${p}:${e.message}`);continue}if(m.ruim)erro.push(`b${b}p${p} sem número`);const c=D.cela(b*8),d=D.cela(b*8+7);if(p&&(m.min[0]<Math.min(c.x,d.x)-2.1||m.max[0]>Math.max(c.x,d.x)+2.1||m.min[2]<c.z0-.75||m.max[2]>c.z1+.75||m.min[1]<-.2))fora.push(`b${b}p${p}n${n}`);
  if(p)for(let i=0;i<8;i++){const o=D.cela(b*8+i),f=o.cima?o.z1:o.z0;if(bate(m,o.x+.3,o.x+.8,.25,1.3,f-.12,f+.12))porta.push(`c${b*8+i}p${p}n${n}`)}
  if(p&&n===4)pes.push([m.t,`b${b}p${p}`]);if(n===4&&b===0)h.push(m.t+'|'+m.max.map(x=>x.toFixed(2)))}}}
ok('blocos dos 4 padrões, vazios e cheios, saem sem erro',!erro.length,erro.slice(0,3).join(' '));ok('bloco reformado não passa do próprio terreno',!fora.length,fora.join(' '));ok('vão da porta livre em toda cela reformada',!porta.length,porta.length+' '+porta.slice(0,6).join(' '));maior=pes.sort((a,b)=>b[0]-a[0])[0];ok('bloco reformado, cheio e com beliche pesa até 30 mil triângulos',maior[0]<=30000,maior.join(' '));ok('cada padrão tem forma própria na cela',new Set(h).size===4)}
{const erro=[],porta=[],pe=[],pes=[],ig=[];for(const s of Object.keys(D.SALAS).filter(O.temPadrao)){const d=D.SALAS[s],f=new Set();for(let p=0;p<4;p++){S().ps[s]=p;let m;try{m=mede(X.temArte(s)&&!(s==='cantina'&&p)?X.arteDe(s):A.sala(s))}catch(e){erro.push(s+p+':'+e.message);continue}if(m.ruim)erro.push(s+p+' sem número');f.add(m.t+'|'+m.max.map(x=>x.toFixed(2)));
  const z=d.cima||d.H<-20?d.z1:d.z0;if(p&&(s==='plantacao'?bate(m,d.x0-.4,d.x0+.4,.15,1.8,-1.1,1.1):bate(m,d.porta-.6,d.porta+.6,.15,1.8,z-.5,z+.5)))porta.push(s+p);if(p&&s!=='plantacao')pes.push([m.t,s+p]);
  if(p)for(const e of D.etapasDa(s))for(let i=0;i<D.ETAPAS[e].vm;i++){const v=D.vaga(e,i);if(['para','bracos','pega','trab','banho','joga','le','senta'].includes(v.pose)&&v.pose!=='senta'&&bate(m,v.x-.14,v.x+.14,.5,1.4,v.z-.14,v.z+.14))pe.push(s+p+'v'+i)}}
  if(f.size<4)ig.push(s)}
ok('salas dos 4 padrões saem sem erro',!erro.length,erro.slice(0,3).join(' '));ok('porta livre em toda sala reformada',!porta.length,porta.join(' '));ok('nenhum móvel atravessa quem está na vaga',!pe.length,pe.slice(0,12).join(' '));ok('nenhum padrão repete a forma do anterior',!ig.length,ig.join(' '));pes.sort((a,b)=>b[0]-a[0]);ok('sala reformada pesa até 7 mil triângulos',pes[0][0]<=7000,pes[0].join(' '))}
/* obra */
{const l=[...Object.keys(D.SALAS).filter(O.temPadrao),...D.BLOCOS.map((_,b)=>'b'+b)],r=[];let mx=0;for(const id of l){const a=C.area(id),t=C.tapumes(id),f=a.frente>0?a.z1:a.z0;mx=Math.max(mx,t.length);if(!t.length||t.some(q=>q.some(n=>!Number.isFinite(n))))r.push(id);if(a.oeste.length&&t.some(([x,z,,w])=>Math.abs(x-a.x0)<.5&&Math.abs(z)<1+w/2))r.push(id+' portão');if(!a.oeste.length)for(const v of a.vaos)if(t.some(([x,z,,w])=>Math.abs(z-f)<.5&&x-w/2<v+.5&&x+w/2>v-.5&&Math.abs(x-a.x0)>.3&&Math.abs(x-a.x1)>.3))r.push(id+' porta')}
ok('tapume em volta de toda obra, sem fechar porta nenhuma',!r.length,r.join(' '));ok('duas obras cabem no lote de tapumes',mx*2<=230,mx)}
console.log(`\n${bons} certos, ${ruins} com erro`);process.exit(ruins?1:0);
