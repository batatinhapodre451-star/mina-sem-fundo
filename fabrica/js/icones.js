/* ícones e baús reaproveitados da Mina sem fundo, mais alguns da fábrica */
const dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
export const ICO={
  avanco:'<path d="m4 5 8 7-8 7zM12 5l8 7-8 7z"/>',
  motor:'<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
  moeda:dot(12,12,8.5)+'<path d="M14.5 9c-.6-1-1.5-1.3-2.5-1.3-3 0-3.2 3.7 0 4.2 3.2.4 3 4.3 0 4.3-1.2 0-2.2-.4-2.7-1.5M12 6v1.7M12 16.3V18"/>',
  estrela:'<path d="M12 2.5 14 10l7.5 2-7.5 2-2 7.5L10 14l-7.5-2L10 10z"/>',
  mochila:'<path d="M6 10a6 6 0 0 1 12 0v10H6zM9 5V3h6v2M6 14h12M10 14v3h4v-3"/>',
  pilha:'<path d="M3 19h18M6 19l3-6 3 6M12 19l3-9 4 9"/>',
  relogio:dot(12,12,9)+'<path d="M12 7v5l3.5 2"/>',
  foguete:'<path d="M12 2c4 3 5 7 5 11l2 3v3l-4-2H9l-4 2v-3l2-3c0-4 1-8 5-11z"/>'+dot(12,9.5,1.8)+'<path d="M12 18v4"/>',
  radar:dot(12,12,9)+dot(12,12,4.5)+'<path d="M12 12 18.5 6"/>'+dot(12,12,.6),
  livro:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  equipe:'<path d="M5 13a7 7 0 0 1 14 0M3 13h18M12 6V4M8 13v2a4 4 0 0 0 8 0v-2"/>',
  modulo:'<path d="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'+dot(12,12,2),
  gema:'<path d="M6 4h12l4 6-10 11L2 10zM2 10h20M12 21 8 10l4-6 4 6z"/>',
  chave:dot(8,8,4.5)+'<path d="m11.2 11.2 8.8 8.8M16 16l3-3"/>',
  trofeu:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 14v4M8 20h8"/>',
  lista:'<path d="M5 5h14v14H5zM8 9h8M8 12h8M8 15h5"/>',
  agenda:'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4"/>',
  engrenagem:dot(12,12,3.2)+'<path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  loja:'<path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 20v-5h4v5"/>',
  alvo:dot(12,12,8)+dot(12,12,3)+'<path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5"/>',
  escudo:'<path d="m12 3 8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
  sino:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
  forja:'<path d="M3 9h12l5-3v4c0 3-3 4-6 4v2l3 3v1H7v-1l3-3v-2C6 14 3 12 3 9z"/>',
  fabrica:'<path d="M3 21V10l6 4v-4l6 4V4h6v17zM7 18h2M12 18h2M17 18h1"/>',
  frasco:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/>',
  andar:'<path d="M12 3 3 8l9 5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  mao:'<path d="M9 21c-3-3-5-6-5-8 1-1 2 0 4 2V5a1.5 1.5 0 013 0v6-1a1.5 1.5 0 013 0v1a1.5 1.5 0 013 0v1a1.5 1.5 0 013 0c0 5-1 9-4 9z"/>',
  mala:'<path d="M3 8h18v12H3zM9 8V5h6v3M3 13h18"/>',fogo:'<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 4-4z"/>'};
export const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]||''}</svg>`;
const BAUART={
  ferro:['#8ea3bd','#5d6f88','#3b485b','#d5e0ee'],ouro:['#f3bd3c','#b87a17','#6e430c','#fff0b4'],
  estelar:['#4a8fe0','#2a5aa8','#173463','#bfe6ff'],cosmico:['#9a5ae6','#5d2fa6','#2e1560','#f1d4ff']};
const EMBLEMA={
  ferro:'<circle cx="60" cy="58" r="4" fill="#1c2430"/><path d="M58.4 58h3.2l1 10h-5.2z" fill="#1c2430"/>',
  ouro:'<path d="m60 50 9 9-9 11-9-11z" fill="#ff5f7a" stroke="#ffd0d8" stroke-width="1.5"/>',
  estelar:'<path d="m60 48 3.2 8 8 3.2-8 3.2-3.2 8-3.2-8-8-3.2 8-3.2z" fill="#fff"/>',
  cosmico:'<circle cx="60" cy="59" r="7" fill="#ffcf4a"/><ellipse cx="60" cy="59" rx="13" ry="4" fill="none" stroke="#fff" stroke-width="2" transform="rotate(-18 60 59)"/>'};
export function bauSvg(k){
  const[a,b,d,l]=BAUART[k],rich=k!=='ferro',stars=k==='cosmico'||k==='estelar'?'<g fill="#fff" opacity=".8"><circle cx="30" cy="68" r="1.3"/><circle cx="91" cy="76" r="1.5"/><circle cx="38" cy="80" r="1"/><circle cx="84" cy="62" r="1"/></g>':'';
  return`<svg viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="60" cy="93" rx="46" ry="5" fill="#0006"/>
<path d="M18 50h84v8H18z" fill="${d}"/><g class="luz"><path d="M20 50h80L118 0H2z" fill="${l}" opacity=".55"/><path d="M32 50h56L98 4H22z" fill="#fff" opacity=".5"/></g>
<path d="M16 50h88v36a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5z" fill="${b}"/><path d="M16 50h88v8H16z" fill="${a}"/><path d="M16 82h88v4a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5z" fill="${d}"/>
<path d="M26 50h9v41h-9zM85 50h9v41h-9z" fill="${rich?l:a}" opacity="${rich?.75:.8}"/>${stars}
<g class="tampa"><path d="M14 50V38c0-15 12-24 27-24h38c15 0 27 9 27 24v12z" fill="${b}"/><path d="M14 40c0-17 12-26 27-26h38c15 0 27 9 27 26-4-10-14-16-27-16H41c-13 0-23 6-27 16z" fill="${a}"/><path d="M14 44h92v6H14z" fill="${d}"/><path d="M26 18q4-3 9-4v36h-9zM85 14q5 1 9 4v32h-9z" fill="${rich?l:a}" opacity="${rich?.75:.8}"/></g>
<g class="fecho"><rect x="46" y="44" width="28" height="30" rx="6" fill="${d}" stroke="${l}" stroke-width="2"/>${EMBLEMA[k]}</g></svg>`;
}
