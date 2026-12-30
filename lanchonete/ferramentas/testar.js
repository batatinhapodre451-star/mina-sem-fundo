// Confere as regras sem navegador. Uso: node lanchonete/ferramentas/testar.js
const fs=require('fs'),path=require('path'),assert=require('assert');
const ler=f=>fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),src=ler('dados.js')+ler('regras.js');
const testes={
'preparo: dourado dá lanche no ponto, cedo perde a faixa'(){toca(0);R.est[0].t=R.est[0].d*.9;assert.equal(toca(0),'perfeito');assert.equal(R.est[0].p,1);toca(0);R.est[0].t=R.est[0].d*.4;assert.equal(toca(0),'cedo');R.est[0].t=R.est[0].d*.9;assert.equal(toca(0),'cedo');tick(.5);assert.equal(R.est[0].n,1)},
'entrega: no ponto paga o dobro e a mão sobe o combo'(){const c=chegou();c.it=[{i:0,n:1,ok:0}];R.est[0].n=1;serve(c,false);const a=S.money;const d=chegou();d.it=[{i:0,n:1,ok:0}];d.raro=null;R.est[0].p=1;serve(d,true);assert.ok(Math.abs((S.money-a)/a-2*1.02)<1e-9);assert.equal(R.combo,1)},
'entrega parcial segura o lanche e termina depois'(){const c=chegou();c.it=[{i:0,n:2,ok:0}];R.est[0].n=1;assert.ok(serve(c,true));assert.equal(R.fila.length,1);assert.equal(serve(c,true),false);R.est[0].n=1;serve(c,true);assert.equal(R.fila.length,0);assert.ok(S.money>0)},
'freguês sem paciência vai embora e corta o combo'(){const c=chegou();c.pac=.1;c.nasc=1;R.combo=20;R.comboT=9;tick(.2);assert.equal(R.combo,10);assert.ok(!R.fila.includes(c))},
'compra: cobra certo, máximo cabe no bolso'(){S.money=1e6;const n=maxNiv(0),c=custoNiv(0,n);assert.ok(c<=1e6&&custoNiv(0,n+1)>1e6);assert.ok(compra(0,'max'));assert.ok(Math.abs(S.money-1e6+c)<1e-3);assert.ok(S.money>=0);assert.equal(compra(3),false)},
'compra: tudo pára no máximo e sem dinheiro nada muda'(){S.money=1e60;for(const m of MELH)for(let i=0;i<99;i++)melhora(MELH,'up',m.id);for(const m of MELH)assert.equal(S.up[m.id],m.max);S.money=0;assert.equal(cozinheiro(0),false)},
'equipe completa vende sozinha'(){S.prod[0].c=1;S.func.garcom=3;S.stat.serv=50;for(let i=0;i<1200;i++)tick(.05);assert.ok(S.money>0);assert.ok(S.stat.serv>55)},
'franquia: só com meta, guarda o que é permanente'(){assert.equal(franquia(),false);S.cidTot=meta();S.money=99;S.raros.et=1;S.perk.receita=2;const l=lucro();assert.ok(franquia());assert.equal(S.cid,1);assert.equal(S.money,0);assert.equal(S.raros.et,1);assert.ok(S.est>0);assert.ok(Math.abs(lucro()/l-1.6)<1e-9)},
'meta sempre cresce'(){for(let k=0;k<40;k++)assert.ok(meta(k+1)>meta(k))},
'acontecimentos: todos começam e terminam'(){S.stat.serv=50;for(const k of EVS){comecaEv(k);assert.equal(R.ev.k,k);R.evT=999;for(let i=0;i<700&&R.ev;i++)tick(.05);assert.equal(R.ev,null,k)}comecaEv('fiscal');for(let j=0;j<6;j++)limpa(j);assert.equal(S.stat.fisc,1)},
'encomenda: enche com os prontos e paga'(){novaEnc();const n=R.enc.n;R.est[0].n=n+2;assert.ok(mandaEnc());assert.equal(R.enc,null);assert.equal(R.est[0].n,2);assert.equal(S.stat.encs,1)},
'pico: só carregado'(){assert.equal(pico(),false);S.carga=100;assert.ok(pico());assert.equal(S.carga,0);for(let i=0;i<400;i++)tick(.05);assert.equal(R.pico,0)},
'raspadinha: chances somam 100 e gasta 3 cupons'(){assert.equal(PREMIOS.reduce((a,p)=>a+p.p,0),100);assert.equal(raspa(),null);S.cup=3;assert.ok(raspa());assert.equal(S.cup,0)},
'fora: precisa de garçom e tem teto de horas'(){assert.equal(fora(9999),0);S.prod[0].c=1;S.func.garcom=1;const a=fora(horasFora()*3600),b=fora(1e9);assert.ok(a>0);assert.ok(Math.abs(a-b)<1e-6);assert.equal(fora(-5),0)},
'presente: um por dia'(){assert.ok(presente());assert.equal(presente(),false)},
'salvamento: vai e volta igual, e lixo não quebra'(){S.money=123;S.prod[0].l=30;S.franq=[{c:0,l:2,t:9}];missoes();const t=codifica();assert.deepEqual(decodifica(t),S);for(const x of['','{}','null','[]','{"prod":5}','abc'])assert.equal(decodifica(x),null);const m=decodifica('{"prod":[{"l":"x"},null],"stat":{},"money":-5,"cid":1e99,"mis":[{"k":"zzz"}],"franq":[null]}');assert.equal(m.money,0);assert.equal(m.prod[0].l,1);assert.equal(m.mis.length,0)},
'números'(){assert.equal(fmt(950),'950');assert.equal(fmt(1234),'1,23 mil');assert.equal(fmt(1e6),'1,00 mi');assert.equal(fmt(999999),'999 mil')}};
let ruim=0;for(const[n,f]of Object.entries(testes)){try{new Function('assert',src+`;S.stat.serv=5;(${f.toString().replace(/^'[^']*'\(\)/,'function()')})()`)(assert);console.log('ok   ',n)}catch(e){ruim++;console.log('FALHA',n,'\n     ',e.message)}}
process.exit(ruim?1:0);
