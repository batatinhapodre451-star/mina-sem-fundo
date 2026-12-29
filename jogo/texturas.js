/* ---------- texturas: imagens do repositório, só na memória e no cache do navegador ---------- */
class TextureRegistry{
  constructor(url){this.url=url;this.base=url.slice(0,url.lastIndexOf('/'));this.manifest=null;this.cache=new Map()}
  async init(){this.manifest=await(await fetch(this.url,{cache:'force-cache'})).json()}
  /* devolve null se a imagem não abrir: aí o desenho por código continua valendo */
  load(path){
    if(!this.cache.has(path))this.cache.set(path,new Promise(ok=>{
      const i=new Image();i.crossOrigin='anonymous';i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>ok(null);
      i.src=`${this.base}${path}?v=${this.manifest.version}`}));
    return this.cache.get(path);
  }
}
const TEX=new TextureRegistry('assets/manifest.json'),PKEY=['terra','lua','marte','venus','netuno','saturno','jupiter'];
let rockTex=null,rockOf=-1;
/* só o planeta atual é baixado */
async function planetTexture(){
  const p=S.planet;if(rockOf===p)return;rockOf=p;rockTex=null;
  try{if(!TEX.manifest)await TEX.init();const a=TEX.manifest.planets[PKEY[p]],i=a&&await TEX.load(a.rock);if(S.planet===p)rockTex=i}catch(e){}
}
