/* Save em texto curto: comprime e confere, e acha o código no meio de qualquer mensagem, como na Mina e na fábrica. */
const soma=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
/* para no limite: um código adulterado não pode encher a memória */
const TETO=512*1024,passa=async(b,T)=>{const r=new Blob([b]).stream().pipeThrough(T).getReader(),l=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>TETO){r.cancel().catch(()=>{});throw Error('grande')}l.push(value)}const o=new Uint8Array(n);n=0;for(const c of l){o.set(c,n);n+=c.length}return o};
export async function empacota(json){
  let b=new TextEncoder().encode(json),v='0';try{b=await passa(b,new CompressionStream('deflate-raw'));v='1'}catch(e){}
  let s='';for(const c of b)s+=String.fromCharCode(c);const x=v+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');return`XILIN-${soma(x)}-${x}x`;
}
/* devolve o JSON ou uma frase dizendo o que houve */
export async function desempacota(t){
  t=String(t);if(t.length>TETO)return{erro:'O código é grande demais'};const cru=t.trim();if(cru[0]==='{')return{json:cru};
  for(const q of[t,t.replace(/\s+/g,'')]){const m=q.match(/XILIN-([0-9a-z]+)-([A-Za-z0-9_-]+)x/);if(!m||soma(m[2])!==m[1])continue;
    try{let b=Uint8Array.from(atob(m[2].slice(1).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(m[2][0]==='1')b=await passa(b,new DecompressionStream('deflate-raw'));return{json:new TextDecoder().decode(b)}}catch(e){return{erro:'O código está danificado'}}}
  try{const j=atob(cru);if(j[0]==='{')return{json:j}}catch(e){}
  return{erro:/XILIN-/.test(t)?'O código veio incompleto. Copie de novo, inteiro':'Não achei um código aí. Ele começa com XILIN'};
}
