/* ---------- pagamento: isolado do resto do jogo ----------
   Hoje nada é cobrado: comprar() sempre responde que ainda não está à venda.
   Para vender de verdade, troque só este arquivo por um que fale com um servidor
   (Stripe, Mercado Pago ou loja de app). O servidor confirma o pagamento; nunca o navegador. */
const pagamento={
  ativo:false,
  pacotes:[{id:'g100',gemas:100},{id:'g550',gemas:550},{id:'g1200',gemas:1200},{id:'g2800',gemas:2800}],
  async comprar(id){return{ok:false,id,motivo:'Ainda não está à venda'}}
};
