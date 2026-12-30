# Brinquedópolis: tycoon de fábrica em 3D

**Para quê:** jogo novo do repositório, por link, no celular e no computador. O dono gosta muito de Prison Empire Tycoon e o quer como base do estilo. O que mais puxa: ver a galera andando sozinha e comprar melhorias com o dinheiro que ela gera.

**Aprovado na conversa:** Three.js, fábrica de brinquedos, câmera de cima sem boneco, lugares fixos, melhorias que aparecem na cena, salas novas, problemas leves resolvidos com um toque, renda com o jogo fechado. Primeira versão: uma fábrica completa.

**Como funciona**
- Três linhas de esteira (patinho, carrinho, robô), cada uma com prensa, forno, pintura e embalagem. O brinquedo muda de cara a cada etapa e paga ao cair no caminhão.
- Cada funcionário tem rotina própria: chega pela portaria, trabalha, come, descansa, às vezes vai embora e outro entra. A linha rende conforme quem está no posto.
- Salas: almoxarifado (matéria), energia, refeitório, descanso, oficina e escritório. Matéria ou energia faltando deixa tudo mais lento; ânimo alto acelera.
- Marcos de nível trocam o visual da máquina.
- Acontecimentos: máquina quebrada, apagão, ideia de funcionário, visita da escola, brinquedo dourado (coleção) e caixinha do caminhão.
- Missões em sequência mostram o próximo passo.

**Do jogo de referência** vêm só ideias de funcionamento. Nome, arte, textos e números são próprios. Sem anúncio e sem compra com dinheiro.

**Caminhos considerados:** Unity (não dá para montar neste ambiente e pesa mais no link), Three.js (escolhido), desenho 2D imitando 3D (mais leve, mas o dono quer 3D).

**Partes:** `dados` (números), `regras` (economia, sem tela), `gente` (rotina, sem tela), `arte` (modelos), `mundo` (cena, câmera e toque), `tela` (painéis), `som`, `jogo` (liga tudo). Regras e gente rodam no Node para teste e simulação.

**Fica para depois:** segunda fábrica e outros produtos.
