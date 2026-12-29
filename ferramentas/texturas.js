// Gera as texturas de pedra em assets/planets. Uso: node ferramentas/texturas.js (precisa do Playwright)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'..','assets');
/* escala do grão, contraste, rachaduras, alongamento horizontal, brilhos */
const LOOK={terra:[4,1,6,1,10],lua:[8,.8,0,1,4],marte:[4,1,3,2,6],venus:[3,1.2,9,1,14],netuno:[3,.9,7,1,26],saturno:[2,.9,0,5,8],jupiter:[2,1.1,0,4,8]};
(async()=>{
  const b=await chromium.launch(),p=await b.newPage(),man={version:'1.0.0',planets:{}};let seed=1;
  for(const k in LOOK){
    const data=await p.evaluate(([L,seed])=>{
      const N=128,[sc,con,cracks,str,shine]=L,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
      const h=(x,y)=>{const v=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453;return v-Math.floor(v)};
      /* ruído que se repete nas bordas */
      const noise=(x,y,fx,fy)=>{const X=x/N*fx,Y=y/N*fy,a=Math.floor(X),b=Math.floor(Y),u=X-a,v=Y-b,s=t=>t*t*(3-2*t),q=(i,j)=>h((a+i)%fx+fx*7,(b+j)%fy+fy*13);
        return (q(0,0)*(1-s(u))+q(1,0)*s(u))*(1-s(v))+(q(0,1)*(1-s(u))+q(1,1)*s(u))*s(v)};
      const im=g.createImageData(N,N);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        let v=.25,w=.25;for(let o=1;o<5;o++){const f=sc*2**o;v+=w*noise(x,y,Math.max(1,Math.round(f/str)),f);w/=2}
        const d=(v-.48)*con*2,i=(y*N+x)*4,light=d>0;im.data[i]=im.data[i+1]=im.data[i+2]=light?255:0;im.data[i+3]=Math.min(110,Math.abs(d)*(light?130:300));
      }
      g.putImageData(im,0,0);
      const all=fn=>{for(const a of[-N,0,N])for(const b of[-N,0,N]){g.save();g.translate(a,b);fn();g.restore()}};
      for(let i=0;i<cracks;i++){const pts=[[h(i,1)*N,h(i,2)*N]];for(let j=0;j<5;j++){const l=pts[j];pts.push([l[0]+(h(i,j+3)-.5)*34,l[1]+(h(i,j+9)-.3)*24])}
        for(const[o,col]of[[1.2,'#ffffff30'],[0,'#00000088']])all(()=>{g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();pts.forEach(q=>g.lineTo(q[0]+o,q[1]+o));g.stroke()})}
      for(let i=0;i<shine;i++)all(()=>{g.fillStyle='#ffffff66';g.beginPath();g.arc(h(i,31)*N,h(i,32)*N,.6+h(i,33)*1.4,0,7);g.fill()});
      return c.toDataURL('image/webp',.8);
    },[LOOK[k],seed++]);
    const d=path.join(OUT,'planets',k);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'rock.webp'),Buffer.from(data.split(',')[1],'base64'));
    man.planets[k]={rock:`/planets/${k}/rock.webp`};
  }
  fs.writeFileSync(path.join(OUT,'manifest.json'),JSON.stringify(man,null,2)+'\n');await b.close();
})();
