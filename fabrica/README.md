# Brinquedópolis

Tycoon de fábrica de brinquedos em 3D, para navegador. A equipe anda, trabalha, come e descansa sozinha; você compra melhorias com o dinheiro que ela gera.

JavaScript puro com [Three.js](https://threejs.org) 0.188 guardado em `lib/`, sem etapa de build. Modelos, texturas e sons são feitos por código. Abra por um servidor (o navegador bloqueia módulos direto do arquivo): `npx http-server .` na raiz do repositório e entre em `/fabrica/`.

| Arquivo | O que tem |
| --- | --- |
| `js/dados.js` | Preços, salas, missões e a planta |
| `js/regras.js` | Economia e salvamento, sem tela |
| `js/gente.js` | Rotina de cada pessoa, sem tela |
| `js/arte.js` | Modelos 3D e texturas |
| `js/mundo.js` | Cena, câmera e toque |
| `js/tela.js` | Painéis, balões e avisos |
| `js/som.js` | Efeitos e música |
| `js/jogo.js` | Liga tudo |

- Testes: `node fabrica/ferramentas/testar.mjs`
- Ritmo do jogo: `node fabrica/ferramentas/simular.mjs 90`

Ao mudar qualquer arquivo, suba o número de `CASA` em `sw.js`.
