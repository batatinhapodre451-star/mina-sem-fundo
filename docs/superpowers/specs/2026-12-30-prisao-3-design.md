# Xilindró, terceira leva

Pedido: aplicar as 10 frentes e a "Bíblia" 3D v2 inteiras. Aprovado pela pessoa ("aplique tudo", "faça tudo isso").

## Decisões
- **Modelos por código, sem `.glb` nem PBR baixado.** Os bancos citados não são alcançáveis daqui, e o jogo já tem estilo próprio. Tudo pesa pouco e não há arquivo que possa faltar.
- **Pastas:** os módulos continuam em `js/`. Separar em `core/`, `world/` etc. só mudaria endereços.
- **Rota:** caminhos calculados por corredor, sem flow field. O teste de uma hora de jogo garante que ninguém trava.
- **Luz:** uma direcional com sombra; postes e holofotes são planos e cones aditivos, sem SpotLight.
- **Raio-X:** um plano de corte nos materiais das salas; muro, gente e veículos usam materiais que não são cortados.
- **Créditos:** as estrelas de política já fazem esse papel.
- **Estrelas de diretor:** raiz do ganho, com base 3,3e8 em vez de 1e6, porque a economia do jogo é maior.
- **Fórmulas de preço:** mantidas as que já estavam calibradas no simulador.

## Alternativas descartadas
- Baixar modelos prontos: mistura de estilos e peso maior.
- Física e colisão entre bonecos: cara no celular e fonte de travamento.
