# Xilindró: tycoon de prisão em 3D

Aprovado pelo usuário em conversa. Terceiro jogo do repositório, na pasta `prisao/`, com link próprio. A fábrica e a Mina não mudam.

## Por quê
O usuário gosta do Prison Empire: ver a galera andando sozinha e comprar melhorias com o dinheiro que ela dá. Na fábrica as pessoas eram enfeite. Aqui cada preso é o centro: chega, tem necessidades, paga cada etapa e dá problema.

## Como funciona
- **Ônibus** chega de tempo em tempo, com contagem na tela. Sem cela livre ele espera um pouco no portão; depois os presos voltam e o dinheiro se perde.
- **Check-in**: revista, foto, uniforme, cela. Cada passo paga e tem fila. O preso entra com roupa comum e sai de uniforme.
- **Rotina com sirene**: acordar, banho, refeição, trabalho, banho de sol, visita, dormir. Todos trocam de lugar juntos.
- **Etapa** = nível (paga mais e demora menos) + vagas (atende mais gente ao mesmo tempo). O painel mostra ganho e tempo, antes e depois. Quem não é atendido até a sirene não paga e fica mal.
- **Gargalo**: a etapa que não dá conta ganha fila de verdade e um selo que abre a melhoria certa.
- **Necessidades**: fome, higiene, sono, lazer e segurança. A média é o bem-estar, que mexe no que o preso paga, na tensão e na reabilitação.
- **Água e energia** são capacidade. No excesso a etapa fica lenta, chuveiros secam e a luz cai, sem parar tudo. Também há cano estourado e apagão.
- **Saída**: cumprida a pena, o reabilitado sai de roupa nova, paga bônus e deixa uma estrela.
- **Guarda**: quantidade, treino, seis equipamentos de contenção, colete, bota e rádio, todos visíveis no boneco. A força decide briga, túnel, fuga e rebelião; o toque ajuda.
- **Tensão** de 0 a 100: resmungo, mais briga, rebelião. Rebelião só com a prisão cheia, mal cuidada e depois da primeira soltura. O jogador chama reforço, negocia ou usa o jato. Toda crise tem prazo. Perder custa a transferência de alguns presos; nunca tira guarda, melhoria ou dinheiro guardado.
- **Oficina** junta encomendas que um caminhão leva, pagando à parte.
- **Alas**: cozinha, visita, oficina, quadra, lavanderia, enfermaria, biblioteca e blocos B, C e D (32 celas).
- **Programas**: melhorias permanentes pagas com estrelas; só aparecem depois da primeira.

## Decisões minhas
- Uma cela por preso. Lugares fixos. Só português. Sem gema, baú ou anúncio.
- A regra (`regras.js`) guarda fila, vaga e tempo de cada preso sem conhecer o 3D. `gente.js` só anda até onde a regra manda, ajustando o passo para chegar junto.
- A tensão e as crises não correm com o jogo fechado.
- `PRISOES` já é uma lista, para outras prisões no futuro. Nada disso aparece na tela.
- Tom de desenho: crimes bobos, briga com nuvem de poeira, sem sangue.

## Alternativas descartadas
Trocar a fábrica pela prisão (perderia o que está no ar) e calcular dinheiro pela posição na tela (dependeria do aparelho).
