# ESPECIFICAÇÃO COMPLETA DE MODIFICAÇÕES — MINA SEM FUNDO

Stack atual do projeto: HTML5 Canvas, JavaScript modular, Three.js, GSAP e Web Audio API.
Planetas / Biomas: Terra, Lua, Marte, Vênus, Júpiter e Netuno.
Objetivo: Eliminar a sensação de jogo travado, modernizar o visual e o ritmo com referências do mercado incremental 2025–2026 e criar progressão contínua onde sempre existe algo para evoluir.

---

## 1. DIAGNÓSTICO & REGRAS DE GAME FEEL (DESTRAVAR SENSAÇÃO)

Problemas a eliminar:
- Upgrades "mortos" (Stat Creep: só +10% dano / +5% velocidade sem mudar como se joga).
- Gargalo invisível (jogador não sabe se falta dano DPS ou coleta OPM).
- Paredão de grind sem risco nem surpresa.
- Fricção de UI e transições lentas ao prestigiar ou trocar de planeta.

Ajustes imediatos de sensação:
- Hitstop de 20–40ms + micro screen shake no impacto crítico, sincronizado com pico de pitch na Web Audio API.
- Transformações visuais e mecânicas nos marcos de nível (10 / 25 / 50 / 100) das armas (não apenas escalonamento numérico).
- Eliminar transições e fades lentos ao trocar de planeta ou prestigiar (meta: menor que 300ms).

---

## 2. NOVAS MECÂNICAS CORE (REFERÊNCIAS 2025–2026)

### 2.1 Barra de Calamidade / Instabilidade Planetária
- Cada golpe enche uma barra de instabilidade local (a broca a laser/canhão de plasma acelera mais rápido).
- Eventos por planeta quando a barra enche:
  - Lua: micro-meteoros ou queda de poeira que atordoa drones até o jogador clicar neles para acordar.
  - Marte: tempestade de poeira que reduz visibilidade mas multiplica drop de minérios raros.
  - Vênus: onda de calor que exige parar o laser ou ativar resfriamento.
  - Júpiter / Netuno: picos de gravidade/pressão que esmagam parte do minério não coletado se não recolher rápido.
- Incluir risco-recompensa entre ganância e segurança.

### 2.2 Sistema de Risco: "Extrair ou Descer Mais"
- Camada opcional de mini-descida / elevador de risco.
- A cada nível descido, multiplica o valor do lote na bolsa.
- Jogador decide sacar antes que escudo/estabilidade zere ou perde parte do lote daquela descida.

### 2.3 Refinador Gravitacional estilo Plinko por Planeta
- Ao sair do planeta, o minério cai fisicamente por uma prancha de pinos/reatores usando a gravidade real do planeta (Lua: arcos longos e lentos; Júpiter: queda violenta).
- Upgrades no próprio refinador: pinos multiplicadores (2x, 5x), duplicadores e buraco negro de fusão.

### 2.4 Fundição / Ligas Planetárias (Economia em Camadas)
- Minério bruto pode ser refinado em Barra Refinada ou Liga Planetária (ex.: Ferro da Terra + Titânio da Lua = Liga Orbital).
- Mantém planetas anteriores úteis mesmo após desbloquear Júpiter e Netuno.

### 2.5 Logística como Mecânica (Coleta e Gargalos Visíveis)
- Ore Reclaiming: se o DPS for muito alto sem investir na equipe auxiliar/coletores, o excedente de minério no chão começa a sumir após X pedras.
- Ações manuais de suporte: clicar/arrastar para empurrar minérios aos coletores e clicar para acordar auxiliares atordoados.
- Separar claramente no HUD os indicadores de DPS vs. Coleta (OPM).

### 2.6 Relíquias, Museu Passivo e Auto-Upgrade por Duplicatas
- Artefatos raros escondidos em estratos específicos geram renda passiva contínua no Museu / Arquivo Planetário.
- Relíquias duplicadas nunca frustram: viram nível automaticamente (Lv 1 -> Lv 2 -> Lv 3), turbinando o passivo.

### 2.7 Geodos / Anomalias Raspáveis (Scratch Mechanics)
- Eventos rápidos e táteis de raspagem/quebra: podem gerar jackpots altos ou debuffs curtos (ex.: imposto de gravidade por 15s).

### 2.8 Marcos Visuais Silenciosos no Fundo
- Plantar elementos de curiosidade por profundidade sem textos longos: fósseis gigantes, cápsulas antigas com logs curtos de 1 linha, ruínas e estruturas alienígenas no núcleo de Netuno.

---

## 3. LAYOUT, MENUS & SISTEMA DE BOTÕES

### 3.1 Estrutura da Tela (Desktop / Responsiva)
- Palco livre no centro: Canvas/Three.js ocupa 65%+ da tela com mina, partículas, pets, números de dano flutuantes e anéis de progresso sutis no próprio bloco/planeta.
- Barra Superior fixa (~56px): Minério atual, Taxa OPM (coleta/min), DPS, Moeda de Prestígio, Evento Ativo com micro-timer (ex.: Chuva de Meteoros • 12:44) e botões rápidos de Áudio, Modo Zen e Tema.
- Dock Lateral Esquerdo (5 abas com ícone + bolinha de alerta discreta):
  1. Arsenal (Armas • Habilidades • Equipamentos)
  2. Companheiros (Pets • Equipe Auxiliar / Drones)
  3. Meta (Prestígio • Loja de Núcleo • Conquistas)
  4. Calendário (Eventos ao vivo • Próximos • Passe & Recompensas)
  5. Oficina (Personalização • Temas • Save/Backup)
- Gaveta Direita retrátil (~340px–380px): vidro fosco (`backdrop-filter: blur(14px)`), rolagem suave, opção de trocar para o lado esquerdo.
- Hotbar Inferior Centralizada (compacta): 5 slots de Habilidades Ativas (teclas 1–5) + slot da Habilidade do Pet (Q) + botão rápido de Extração / Calamidade (E).

### 3.2 Tokens CSS Base (Suporte a Múltiplos Temas via `data-theme`)
```css
:root,
[data-theme="orbital-dark"] {
  --bg-deep: #0b0f17;
  --surface: rgba(16, 23, 36, 0.78);
  --surface-elevated: rgba(24, 34, 52, 0.9);
  --border-subtle: rgba(148, 179, 255, 0.16);
  --border-active: rgba(245, 194, 66, 0.65);

  --text-primary: #eef2ff;
  --text-muted: #93a4c3;

  --accent-primary: #f5c242;   /* Ouro / Ação principal */
  --accent-tech: #38bdf8;      /* Habilidades / Laser / Info */
  --accent-prestige: #c084fc;  /* Moeda de Prestígio / Cósmico */
  --accent-danger: #fb7185;    /* Calamidade / Reset */
  --accent-success: #34d399;   /* Comprável / Recompensa pronta */

  --radius-card: 14px;
  --radius-btn: 10px;
  --blur-glass: blur(14px);
  --ease-snappy: cubic-bezier(0.22, 1, 0.36, 1);
}

.game-btn {
  background: var(--surface-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-btn);
  color: var(--text-primary);
  transition: transform 0.12s var(--ease-snappy), border-color 0.18s ease, box-shadow 0.18s ease;
}

.game-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: var(--accent-primary);
  box-shadow: 0 6px 20px rgba(245, 194, 66, 0.16);
}

.game-btn:active:not(:disabled) {
  transform: translateY(1px) scale(0.97);
}

.game-btn.is-affordable {
  border-color: var(--accent-success);
  box-shadow: inset 0 0 0 1px rgba(52, 211, 153, 0.25);
}

.game-btn.is-prestige {
  background: linear-gradient(135deg, rgba(192, 132, 252, 0.22), rgba(56, 189, 248, 0.14));
  border-color: var(--accent-prestige);
}
```

### 3.3 Anatomia de Botões Inteligentes
- 6 estados visuais:
  1. Disponível (borda verde sutil).
  2. Sem saldo (barra de progresso fina no rodapé mostrando % faltante).
  3. Bloqueado (cadeado + requisito no hover).
  4. Maximizado (dourado fosco).
  5. Novo / Não visto (ponto pulsante).
  6. Hold-to-Confirm (preenchimento linear em 0,8s para Prestígio e Desmontar itens — sem modais de confirmação).
- Seletor global de lote no topo das lojas: x1 | x10 | x100 | MAX (atalhos Shift = x10, Ctrl = MAX).
- Prévia de impacto antes da compra (ex.: "→ +14% DPS" ou "→ Desbloqueia Onda Sísmica (Lv 10)").

---

## 4. NOVAS ARMAS, HABILIDADES À PARTE & EQUIPAMENTOS

### 4.1 6 Classes de Armas (som único, Maestria individual permanente, marcos Lv 10 / 25 / 50 / 100)
1. **Picareta Sísmica** (golpe seco, crítico forte e combo por ritmo)
   - Lv 10: a cada 5º golpe, onda de choque lateral.
   - Lv 25: crítico gera estilhaço ricocheteante.
   - Lv 50: eco sísmico repete 30% do golpe.
2. **Martelo de Impacto** (segura clique para carregar mega-explosão)
   - Lv 10: raio de impacto +40%.
   - Lv 25: fenda no bloco (dano contínuo 3s).
   - Lv 50: martelada reduz pressão planetária.
3. **Serra de Fissão** (dano contínuo ao encostar e arrastar nos veios)
   - Lv 10: superaquece mais devagar.
   - Lv 25: duas lâminas orbitais passivas.
   - Lv 50: corta direto camadas raras.
4. **Canhão de Plasma / Laser** (feixe preciso e rápido, gera calor)
   - Lv 10: salto em cadeia para veio vizinho.
   - Lv 25: sobrecarga automática em críticos.
   - Lv 50: prisma divide o raio em 3.
5. **Sonda Gravitacional** (micro-singularidades que puxam e agrupam minério)
   - Lv 10: raio de atração +50%.
   - Lv 25: dano cresce conforme minérios puxados.
   - Lv 50: implosão duplica drop de relíquia.
6. **Lâmina de Antimatéria** (Endgame — ignora armadura em Júpiter/Netuno)
   - Lv 10: perfura 2 camadas simultaneamente.
   - Lv 25: cada 10º golpe congela a Calamidade.
   - Lv 50: distorce gravidade local ao acertar.

### 4.2 Habilidades à Parte (pontos ganhos por profundidade e prestígio)
Ativas (Hotbar teclas 1–5 com cooldown visual radial):
1. **Sobrecarga de Núcleo:** Velocidade x2.5 por 6s (acelera calor/instabilidade).
2. **Ressonância Magnética:** Puxa todos os minérios e geodos da tela instantaneamente com multiplicador 1.3x.
3. **Pulso Criogênico:** Resfria o planeta e pausa desastres/calamidade por 12s.
4. **Chuva de Perfuração:** Dispara 6 mini-brocas orbitais por 8s na área clicada.
5. **Dobra Temporal:** Simula 30s de produção de drones e pets em 2s reais.

Passivas (3 mini-trilhas de especialização):
- Ativo / Clique: bônus de combo, janela de crítico, explosão em cadeia.
- Idle / Drones: eficiência offline, velocidade de coleta (OPM), auto-acordar equipe.
- Caçador / Risco: chance de geodo, valor de relíquias, bônus durante Calamidades.

### 4.3 Equipamentos (5 Slots + Raridades + Afixos)
- Origem: geodos raros, eventos, marcos de profundidade e chefes de estrato.
- Progressão: Fusão (3 iguais -> próxima raridade) e Reforja com sucata mineral.
- Raridades: Comum -> Raro -> Épico -> Lendário -> Cósmico (borda animada + aura na UI).
- 5 Slots:
  1. **Visor / Capacete:** chance de crítico, destaque visual de veios ocultos, radar de relíquias.
  2. **Exoesqueleto / Traje:** resistência a gravidade extrema (Júpiter/Netuno), velocidade de ataque, redução de calor.
  3. **Mochila / Silo:** capacidade antes de saturar coleta, valor extra de venda, multiplicador no Refinador.
  4. **Módulo de Núcleo:** modificador de regra (ex.: "Críticos têm 8% de chance de gerar minicristal de prestígio", "Drones herdam 15% do dano de clique").
  5. **Amuleto / Relíquia Equipada:** sinergias entre planetas e pets (ex.: "+25% drop em Marte por cada pet de fogo/rocha na coleção").

---

## 5. SISTEMA DE PETS (COMPANHEIROS MINERADORES)

- Aparecem no Canvas/Three.js perto da escavação e reagem aos cliques.
- Bônus passivo de coleção vale mesmo para pets guardados/inativos.
- Slots: 2 ativos iniciais (+1 via Loja de Prestígio, +1 via Conquista Cósmica).
- Evolução em 3 estágios: Filhote (Lv 1) -> Veterano (Lv 10) -> Ascendido (Lv 25). Muda cor, partículas e tamanho.
- Duplicatas viram Essência do Pet automaticamente.
- Habilidade ativa acionada pela tecla `Q` (pet principal).

Lista de 6 pets:
1. **Toupeira de Silício** (Terra) | Cava veios rasos e acha geodos | Q: *Túnel Dourado* (spawna 3 blocos ricos) | Coleção: +4% chance de geodo.
2. **Sonda Lunática** (Lua) | Coleta minérios soltos com gravidade leve | Q: *Ímã Orbital* (limpa a tela em 1s) | Coleção: +5% velocidade de coleta.
3. **Escorpião de Ferrugem** (Marte) | Ferrão crítico em blocos endurecidos | Q: *Veneno Ácido* (-30% HP dos blocos por 8s) | Coleção: +4% dano crítico.
4. **Golem de Magma** (Vênus) | Derrete calor e alimenta fundição/ligas | Q: *Erupção* (converte calor em dinheiro extra) | Coleção: +6% valor de ligas.
5. **Baleia Estelar** (Júpiter) | Ignora esmagamento gravitacional e carrega cargas | Q: *Onda de Pressão* (hit em todos os veios) | Coleção: +5% eficiência em alta gravidade.
6. **Polvo Criogênico** (Netuno) | Segura a barra de Calamidade e busca relíquias | Q: *Vórtice Gelado* (congela instabilidade 15s) | Coleção: +3% chance de relíquia.

---

## 6. PRESTÍGIO, MOEDAS, CONQUISTAS & LOOP INFINITO

### 6.1 Estrutura de 2 Moedas
- **Fragmentos de Núcleo** (prestígio comum, resets de 15–45 min): escalam com profundidade e valor dos minérios refinados.
- **Selos Cósmicos** (ascensão maior, conquistas de prestígio e marcos planetários): moeda de longo prazo para mudanças permanentes de regra.

### 6.2 Loja / Árvore de Prestígio (4 Ramos + Sinergia Cross-Currency)
- Sinergia entre planetas: cada planeta antigo continua dando multiplicador cruzado nos novos planetas (ex.: cada 100t em Marte = +1% chance de relíquia em Vênus).
- Ramo Força & Ritmo: dano base permanente, redução de cooldown (1–5), início acelerado (começar com a 2ª ferramenta).
- Ramo Automação & QoL: auto-compra de upgrades básicos, auto-coleta de geodos, auto-ativar habilidades no modo idle, +1 slot de Pet.
- Ramo Fortuna & Relíquias: chance de item Épico/Lendário, multiplicador de Essência de Pet, duplicação de recompensa no Calendário.
- Ramo Drenos Infinitos (sem teto):
  - Ressonância Estelar (+X% multiplicador global com custo exponencial suave).
  - Afinidade Planetária (melhora permanentemente o rendimento de um planeta escolhido).
  - Engaste de Núcleo (+1% poder em todos os equipamentos equipados por nível).

### 6.3 Conquistas por Prestígio (Tiers: Bronze -> Prata -> Ouro -> Diamante -> Cósmico)
- **Veterano do Abismo:** realizar prestígios (1 / 5 / 15 / 50 / 150) -> +10% Fragmentos de Núcleo por tier.
- **Corredor da Crosta:** atingir 1.000m pós-prestígio rápido (15m / 8m / 4m / 90s) -> +5% velocidade global de escavação.
- **Mestre de Planetas:** prestigiar em todos os 6 planetas (1 / 3 / 10 / 25x) -> +1% multiplicador cruzado entre planetas.
- **Colecionador de Ferro:** atingir Maestria Lv 25 em N armas (2 / 4 / 6) -> +15% dano crítico + Skin Dourada.
- **Domador Espacial:** ter N pets Ascendidos (1 / 3 / 6) -> +1 slot de Pet (tier final) + aura.
- **Sobrevivente do Caos:** fechar descida sobrevivendo a 3 Calamidades (1 / 10 / 50x) -> +12% drops em eventos planetários.
- **Secreta — "O Que Há Lá Embaixo?":** clicar no fóssil/anomalia oculta 7 vezes em Netuno -> Relíquia Única + Título de Perfil.

### 6.4 Quatro Relógios de Dopamina
- Curto (30s–2min): próximo nível, geodo raspável, cooldown de habilidade.
- Médio (10–30min): marco Lv 10/25/50 de arma, próximo evento de 2h, rodada de prestígio.
- Longo (horas/dias): Pet Ascendido, fusão Lendário/Cósmico, meta semanal do Calendário, árvore de Selos Cósmicos.
- Infinito: Maestria de Planeta, Maestria de Arma, Drenos Infinitos de Núcleo e afinação de afixos.

---

## 7. TEXTURAS VIA GITHUB (SEM SALVAR NO NAVEGADOR)

- Regra: `localStorage` guarda apenas o save JSON (poucos KB). Nunca salvar imagens/base64 no `localStorage`.
- Hospedagem: criar repositório público de assets (ex.: `mina-sem-fundo-assets`) servido via GitHub Pages ou jsDelivr CDN (`https://cdn.jsdelivr.net/gh/SEU_USUARIO/mina-sem-fundo-assets@v1.0.0/...`) em vez de `raw.githubusercontent.com`.
- Formatos: WebP (`128x128` ou `256x256` em tile contínuo) para texturas de pedra/planeta; SVG para ícones de UI; lazy loading só do planeta atual.

Estrutura do repositório:
```text
mina-sem-fundo-assets/
├── manifest.json
├── icons/
├── weapons/
├── pets/
├── equipment/
├── skins/
└── planets/
    ├── terra/      # albedo.webp, normal.webp, rock_atlas.webp, bg_strata.webp
    ├── lua/
    ├── marte/
    ├── venus/
    ├── jupiter/
    └── netuno/
```

Formato de `manifest.json`:
```json
{
  "version": "1.0.0",
  "baseUrl": "https://cdn.jsdelivr.net/gh/SEU_USUARIO/mina-sem-fundo-assets@v1.0.0",
  "planets": {
    "terra": {
      "rock": "/planets/terra/rock_atlas.webp",
      "bg": "/planets/terra/bg_strata.webp"
    },
    "marte": {
      "rock": "/planets/marte/rock_atlas.webp",
      "bg": "/planets/marte/bg_strata.webp"
    }
  },
  "weapons": {
    "picareta_sismica": "/weapons/picareta_sismica.webp",
    "lamina_antimateria": "/weapons/lamina_antimateria.webp"
  },
  "pets": {
    "toupeira_silicio": "/pets/toupeira_silicio.webp"
  }
}
```

Módulo `textureLoader.js` (zero uso de localStorage, cache apenas em memória + HTTP cache, `crossOrigin = 'anonymous'`, `decoding = 'async'`, `cache: 'force-cache'` e fallback procedural):
```javascript
export class TextureRegistry {
  constructor(manifestUrl) {
    this.manifestUrl = manifestUrl;
    this.manifest = null;
    this.cache = new Map();
  }

  async init() {
    const res = await fetch(this.manifestUrl, { cache: 'force-cache' });
    this.manifest = await res.json();
  }

  getUrl(relativePath) {
    return `${this.manifest.baseUrl}${relativePath}?v=${this.manifest.version}`;
  }

  async loadImage(relativePath, fallbackColor = '#334155') {
    if (this.cache.has(relativePath)) return this.cache.get(relativePath);

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';

      img.onload = () => {
        this.cache.set(relativePath, img);
        resolve(img);
      };

      img.onerror = () => {
        const off = document.createElement('canvas');
        off.width = off.height = 64;
        const ctx = off.getContext('2d');
        ctx.fillStyle = fallbackColor;
        ctx.fillRect(0, 0, 64, 64);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillRect(32, 32, 32, 32);
        resolve(off);
      };

      img.src = this.getUrl(relativePath);
    });
  }

  async preloadPlanet(planetKey) {
    const assets = this.manifest?.planets?.[planetKey];
    if (!assets) return {};
    const entries = await Promise.all(
      Object.entries(assets).map(async ([k, path]) => [k, await this.loadImage(path)])
    );
    return Object.fromEntries(entries);
  }
}
```

---

## 8. CALENDÁRIO DE EVENTOS EM TEMPO REAL & RECOMPENSAS

- Determinístico sem backend usando `Date.now()` (UTC) e ciclos matemáticos fixos.
- Interface da aba Calendário:
  - Card Hero ao vivo: nome, planeta afetado, modificador claro, barra de contagem regressiva (MM:SS) e mini-meta pessoal (ex.: quebrar 120 veios -> +1 Baú Épico).
  - Grade de 7 dias + faixa das próximas 12h com categorias coloridas: Rápido (azul), Diário (dourado), Semanal (roxo), Sazonal/Especial (coral).
  - Tooltip de recompensas + botão "Focar Planeta".
  - Trilha de recompensas e Loja de Evento com Fichas Estelares (sobra converte em Fragmentos de Núcleo ou fica guardada).

Programação de eventos:
- **Chuva de Meteoros** (a cada 2h, 25 min): meteoros clicáveis de bônus -> Essência de Pet + fichas rápidas.
- **Veio Dourado** (a cada 2h alternado, 25 min): +150% valor de minérios -> ouro/minério bruto + chance de geodo.
- **Maré Gravitacional** (a cada 2h alternado, 25 min): -50% gravidade -> +2x velocidade de drop / OPM.
- **Contrato Planetário** (diário 24h): 3 micro-missões no planeta do dia -> Equipamento Raro+ garantido + Chave Cósmica.
- **Fissura do Núcleo — Chefe** (fim de semana 48h): bloco colossal por tempo/HP -> Selo Cósmico, Relíquia de Evento e Skin.
- **Alinhamento Orbital** (mensal/temporada): bônus cruzado entre 2 planetas + trilha de 20 marcos -> Pet exclusivo + Tema único.

Módulo `eventsCalendar.js`:
```javascript
const QUICK_CYCLE_MS = 2 * 60 * 60 * 1000;
const QUICK_DURATION_MS = 25 * 60 * 1000;

const QUICK_EVENTS = [
  { id: 'meteoros', name: 'Chuva de Meteoros', color: '#38bdf8', buff: '+2x Essência de Pet', planet: 'lua' },
  { id: 'veio_dourado', name: 'Veio Dourado', color: '#f5c242', buff: '+150% Valor de Minério', planet: 'terra' },
  { id: 'mare_grav', name: 'Maré Gravitacional', color: '#c084fc', buff: '-50% Gravidade / +2x OPM', planet: 'jupiter' }
];

export function formatCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return h === '00' ? `${m}:${sec}` : `${h}:${m}:${sec}`;
}

export function getCalendarSnapshot(now = Date.now(), lookAhead = 6) {
  const slotIndex = Math.floor(now / QUICK_CYCLE_MS);
  const slotStart = slotIndex * QUICK_CYCLE_MS;
  const slotEnd = slotStart + QUICK_DURATION_MS;

  const isActive = now < slotEnd;
  const currentEvent = QUICK_EVENTS[slotIndex % QUICK_EVENTS.length];

  const upcoming = [];
  for (let i = 1; i <= lookAhead; i++) {
    const idx = slotIndex + i;
    const startAt = idx * QUICK_CYCLE_MS;
    upcoming.push({
      ...QUICK_EVENTS[idx % QUICK_EVENTS.length],
      startAt,
      startsInMs: startAt - now,
      countdown: formatCountdown(startAt - now)
    });
  }

  return {
    active: isActive
      ? { ...currentEvent, remainingMs: slotEnd - now, countdown: formatCountdown(slotEnd - now) }
      : null,
    nextStartsIn: isActive ? null : formatCountdown(slotStart + QUICK_CYCLE_MS - now),
    upcoming
  };
}
```

---

## 9. PERSONALIZAÇÃO, ÁUDIO & QUALIDADE DE VIDA (QoL)

### 9.1 Personalização Avançada
- 6 temas completos via `data-theme`:
  1. Órbita Control Tower (escuro limpo + dourado/azul)
  2. Subsolo Industrial (grafite fosco + âmbar + bordas chanfradas)
  3. Cristal de Netuno (azul abissal + ciano translúcido)
  4. Núcleo Solar (carvão quente + laranja/cobre)
  5. Neon Cyber-Mina (preto OLED + violeta/magenta sutil)
  6. Minimalista Zen (alto contraste suave sem brilho excessivo)
- Controles de HUD: densidade (Compacta | Padrão | Ampla), opacidade dos painéis (40%–100%), tamanho de fonte (90%–120%), slider de intensidade de partículas (0%–100%), toggle screen shake, toggle números flutuantes, notação numérica (1.24M, 1.24e6, engenharia 1.24E6, completo), escolha do lado da gaveta (Direita/Esquerda).
- Cosméticos desbloqueáveis: skins de arma/feixe (Plasma Dourado, Void Violeta, Arco Voltaico), efeitos de impacto/cursor (faíscas, anel geométrico, pixeis retrô, poeira estelar), auras e acessórios de pet (coroa de prestígio, capacete espacial, trilha luminosa).
- Áudio procedural (Web Audio API): 4 presets de timbre (Clássico, Cristalino, Grave Pesado, Suave/ASMR) + sliders independentes (Impacto, UI/Botões, Eventos/Recompensas, Ambiente do Planeta).
- Exportar / Importar Perfil Visual via código curto JSON separado do save de progresso.

### 9.2 QoL Obrigatória
- Compra em lote (x1/x10/x100/MAX + Shift/Ctrl).
- Hotbar de habilidades ativas com cooldown visual (teclas 1–5, Q para pet, E para Extração/Calamidade).
- Auto-Pick / Auto-Buy desbloqueáveis no prestígio.
- Alertas discretos de gargalo no HUD (ex.: "Coletores saturados", "Próximo marco em 3 níveis").
- Hold-to-Confirm (0,8s) em vez de modais de confirmação.
- Backup de save em snapshot de sessão (`snapshot_backup`) além do `localStorage`.
- Relatório transparente de progresso offline opcional ao retornar.

---

## 10. ORDEM DE IMPLEMENTAÇÃO RECOMENDADA

1. **Tokens CSS + Dock de 5 abas + `TextureRegistry` no GitHub/jsDelivr** (transforma visual e deixa o navegador leve).
2. **Game Feel (hitstop, shake, áudio) + Transições menores que 300ms + QoL básica (lote, Hold-to-Confirm, snapshot_backup)**.
3. **Calendário JS (`eventsCalendar.js`) + Card ao vivo na barra superior**.
4. **Refinador Plinko + Barra de Calamidade + Extrair/Descer + Ligas + Relíquias + Geodos**.
5. **6 Armas com marcos + Habilidades (1–5 + passivas) + Equipamentos (5 slots)**.
6. **6 Pets com evolução e Q + Loja de Prestígio (2 moedas, 4 ramos, drenos infinitos) + Conquistas em tiers**.
7. **Personalização completa (6 temas, HUD, cosméticos, presets de áudio, exportar perfil visual)**.
8. **Sistema de Skins com raridades + Boneco TNT (0,000001%)**.
9. **Arcade Planetário: `MiniModeManager` + os 6 minigames temporários**.

---

## 11. REFERÊNCIA DO KIT MCP PARA O CLAUDE (CONFIGURAÇÃO LOCAL)

Conectores recomendados para a stack web do Mina sem fundo:
- **Filesystem (`@modelcontextprotocol/server-filesystem`)** — leitura/edição modular restrita à pasta do projeto.
- **Playwright (`@playwright/mcp@latest`)** — abre o jogo via servidor local (`http://localhost:...`), testa menus, tira prints do Canvas/Three.js e lê erros do console.
- **GitHub (integração oficial / `github-mcp-server`)** — versionamento e pontos de retorno antes de refatorações maiores (e repositório de assets).
- **Opcional — Documentação (ex.: Context7)** — consulta atualizada de Three.js, GSAP e Web Audio API.
- Nota: Supabase já autorizado no projeto Horas Extras — reaproveitar só se no futuro o jogo ganhar ranking/cloud save.

Exemplo de referência para `claude_desktop_config.json` (confirmar pacotes/versões oficiais antes de rodar):
```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Projetos\\mina-sem-fundo"
      ]
    },
    "playwright": {
      "command": "npx",
      "args": [
        "-y",
        "@playwright/mcp@latest"
      ]
    }
  }
}
```

---

## 12. SISTEMA DE SKINS DO BONECO PRINCIPAL & BONECO TNT

### 12.1 Estrutura Geral & Coleção
- Localização na UI: aba **Oficina -> Trajes** (ou **Arsenal -> Trajes**), com prévia animada em tempo real no palco.
- Sprites em WebP na pasta `/skins/` do repositório de assets no GitHub/jsDelivr (ex.: `operario_padrao.webp`, `boneco_tnt.webp`, `boneco_tnt_dinamite.webp`), carregados via `TextureRegistry` sem salvar imagens no `localStorage`.
- Bônus de coleção (opcional): cada skin desbloqueada dá **+1% multiplicador global passivo** (mesmo quando não está equipada).

### 12.2 Catálogo de Skins por Raridade
| Raridade | Nome da Skin | Como Desbloquear | Bônus Ativo (ao equipar) | Identidade Visual |
| :--- | :--- | :--- | :--- | :--- |
| Comum | Operário Padrão | Inicial (grátis) | +2% OPM base | Capacete amarelo, macacão industrial |
| Comum | Escavador de Cobre | Dinheiro do jogo (barato) | +12% valor de minério bruto | Traje cobreado, lanterna frontal |
| Comum | Astronauta da Poeira | Dinheiro do jogo (Lua) | -15% penalidade de gravidade baixa e +8% raio de coleta | Traje lunar branco + viseira dourada |
| Raro | Geólogo Sísmico | Dinheiro do jogo (Marte) | +18% chance de veios raros e geodos | Armadura ferrugem + scanner no pulso |
| Raro | Engenheiro Térmico | Dinheiro do jogo (Vênus) | -25% ganho de calor/instabilidade do Laser e Broca | Traje isolante âmbar com respiro fumegante |
| Épico | Mergulhador de Pressão | Dinheiro alto ou Conquista Mestre de Planetas (Tier 1) | +30% eficiência em Júpiter/Netuno e +10% valor no Refinador | Escafandro pesado ciano/titânio |
| Épico | Ciborgue do Núcleo | Conquista Veterano do Abismo (Tier 3) | +20% velocidade de ataque e -10% cooldown das habilidades 1–5 | Corpo grafite com juntas de plasma azul |
| Lendário | Espectro Orbital | Conquista Corredor da Crosta (Diamante) | +35% dano crítico e +12% Fragmentos de Núcleo | Capa holográfica translúcida violeta |
| Lendário | Monarca do Abismo | Conquista Colecionador de Ferro (Cósmico) | +25% poder em todos os equipamentos e +15% bônus de pets | Armadura dourada/obsidiana com coroa |
| Lendário | Guardião Criogênico | Evento Fissura do Núcleo / Alinhamento Orbital | +20% chance de relíquia e -30% avanço da barra de Calamidade | Traje glacial translúcido com partículas de neve |
| Único / Mítico | Boneco TNT | 0,000001% de chance (1 em 100.000.000) | Desequipa a arma principal e lança dinamites explosivas em área | Boneco feito de bananas de TNT com pavio aceso |

### 12.3 Mecânica Especial: Boneco TNT (0,000001%)
- Substituição total da arma principal: ao equipar o Boneco TNT, a arma atual (Picareta, Martelo, Serra, Laser, Sonda ou Antimatéria) é guardada automaticamente sem perder nível nem maestria, sumindo da mão e do palco. Ao trocar para outra skin, a arma anterior é restaurada.
- Fórmula sem punição: a dinamite herda **100% do DPS atual da melhor arma desbloqueada** multiplicado por **3.5x no impacto direto** e **1.8x no dano em área (splash)**, raio base de 120px.
- Física e ataque:
  - Clique / Segurar lança dinamites em arco obedecendo a gravidade real do planeta atual (Lua: arco longo; Júpiter: queda rápida).
  - Explosão em área (AoE) detona o bloco principal e todos os veios/blocos vizinhos, lançando estilhaços físicos para o Refinador.
  - Mega-Barril TNT a cada 5º arremesso: limpa uma fatia inteira do estrato e empurra os minérios para cima.
  - Risco x Recompensa: explosões aceleram a Barra de Calamidade em **+40%** (`calamityMultiplier: 1.4`).
- Juice e apresentação: chiado de pavio contínuo baixo, hitstop de 35–45ms na explosão, screen shake maior, onda de fumaça/luz laranja no Canvas/Three.js e som grave com reverb na Web Audio API.
- Drop histórico: alerta cinematográfico de tela inteira (com opção de desativar flash/som no Modo Zen), conquista secreta própria e título exclusivo **"Mito Vivo da Pólvora"**.
- Calibração matemática dos exatos 0,000001% (`1e-8` = 1 em 100.000.000):
  - Manter a taxa base por rolagem travada em exatos `0,000001%`.
  - Exibir contador real no menu de Skins: *"Tentativas totais: X (Chance por rolagem: 0,000001%)"*.
  - Executar a rolagem em qualquer evento de destruição (bloco quebrado, meteoro, geodo, fim de minigame e cápsula de skin) — e conceder pacotes de dezenas/centenas de rolagens extras em eventos especiais.

### 12.4 Referência de Código (`skinsSystem.js`)
```javascript
// skinsSystem.js — gerenciamento de skins, bônus e rolagem do Boneco TNT
export const TNT_DROP_CHANCE = 0.00000001; // Exatos 0,000001% (1 em 100.000.000)

export function rollTntDrop(rolls = 1, state) {
  state.tntTotalRolls = (state.tntTotalRolls || 0) + rolls;
  if (state.unlockedSkins.includes('boneco_tnt')) return false;

  // Math.random() no V8 tem 53 bits de precisão — suporta 1e-8 sem truncar para zero
  for (let i = 0; i < rolls; i++) {
    if (Math.random() < TNT_DROP_CHANCE) {
      state.unlockedSkins.push('boneco_tnt');
      return true;
    }
  }
  return false;
}

export function equipSkin(skinId, state, skinsCatalog) {
  if (!state.unlockedSkins.includes(skinId)) return false;

  const skin = skinsCatalog[skinId];
  state.activeSkinId = skinId;

  if (skin.replacesPrimaryWeapon) {
    // Guarda a arma atual sem perder nível/maestria
    if (state.equippedWeaponId && state.equippedWeaponId !== 'none') {
      state.storedWeaponId = state.equippedWeaponId;
    }
    state.equippedWeaponId = 'none';
    state.combatMode = 'dynamite_thrower';
  } else {
    // Restaura a arma guardada se sair do Boneco TNT
    if (state.equippedWeaponId === 'none' && state.storedWeaponId) {
      state.equippedWeaponId = state.storedWeaponId;
    }
    state.combatMode = 'standard_weapon';
  }

  return true;
}

export function getDynamiteStats(state, getBestWeaponDps) {
  const baseDps = getBestWeaponDps(state);
  return {
    directDamage: baseDps * 3.5,
    splashDamage: baseDps * 1.8,
    splashRadiusPx: 120,
    calamityMultiplier: 1.4,
    megaBarrelEvery: 5
  };
}
```

---

## 13. MODELOS DE "JOGO DENTRO DO JOGO" (MINIGAMES TEMPORÁRIOS)

Conceito: transformar o **Calendário de Eventos** em um **Arcade Planetário**. Quando um evento entra no ar (ou usando um *Ticket de Expedição*), abre uma arena isolada com regras próprias, duração curta (60s a 5 min) e recompensas que voltam direto para o jogo principal.

### 13.1 Catálogo de 6 Minigames Integrados
| Minigame | Gênero / Referência | Frequência no Calendário | Recompensa Principal | Reaproveita do Mina sem fundo |
| :--- | :--- | :--- | :--- | :--- |
| Expresso do Abismo | Endless Runner em trilho (3 faixas) | 48h (Fim de semana alternado) | Minério em escala + Fichas Estelares + Skin de evento | Sprites de rocha, partículas e tema do planeta |
| Escavação por Radar | Campo Minado tático em grade 8x8 | A cada 3h (janela de 15 min) | Relíquias, Geodos raros e +2 cargas com Boneco TNT | Lógica de geodos/anomalias e Web Audio |
| Esteira do Caos | Sorting rápido de ligas (A / S / D ou arraste) | Diário (corrida de 90s) | Ligas Planetárias prontas + Buff 2x Refino por 30 min | Paleta dos 6 planetas e receitas de Ligas |
| Defesa do Núcleo | Mini Tower Defense / Horda (3 min) | Semanal | Essência de Pet + Selos Cósmicos | Seus Pets equipados viram torres vivas |
| Fissura do Titã (Boss) | Arena 2D livre (WASD + mouse) / Boss Rush | Fim de semana (48h) | Equipamento Épico/Lendário + Selos + pacotes de rolagens TNT | Armas reais, Habilidades 1–5 e hitstop |
| Mergulho de Oxigênio | Escavação 2D vertical estilo Motherload | Temporada / Alinhamento Orbital | Baús exclusivos + Pet sazonal + Tema único | Gravidade real por planeta e estratos |

### 13.2 Regras Principais de Cada Modo
1. **Expresso do Abismo (Carrinho de Mina):** 3 trilhos verticais/em perspectiva; o boneco com a skin equipada pilota desviando de vigas, pulando buracos (Espaço ou Seta Cima) e trocando faixa (Esquerda/Direita). Coleta vagões dourados e latas de nitro com trilha procedural acelerando BPM. Termina após 3 batidas ou 2 minutos, convertendo distância em minério + fichas.
2. **Escavação por Radar (Campo Minado de Cargas):** grade 8x8 fechada com 12 cargas detonadoras. Radar indica proximidade de veio rico (verde/amarelo) ou bolsa de gás instável (vermelho). Opção de "Encerrar e Levar" a qualquer hora ou arriscar pelo baú central. Sinergia: **Boneco TNT equipado dá +2 cargas extra**.
3. **Esteira do Caos (Fábrica de Ligas):** corrida de 90s. Minérios dos 6 planetas descem com velocidade crescente e são direcionados via teclas A, S, D ou arraste. Errar zera o multiplicador (x1 -> x2 -> x4 -> x8); sequência perfeita ativa o **Modo Forno Turbo**.
4. **Defesa do Núcleo (Mini Tower Defense com Pets):** por 3 minutos, ondas de drones piratas e vermes metálicos avançam para o Núcleo central. Os 6 Pets funcionam como unidades posicionáveis (ex.: Polvo Criogênico aplica slow, Escorpião aplica crítico, Golem explode em área), enquanto o jogador atira com sua skin/arma.
5. **Fissura do Titã (Boss Arena WASD):** chefe colossal (ex.: Verme de Obsidiana em Vênus, Leviatã Magnético em Netuno) com ataques telegrafados no chão. Habilidades 1–5, skill Q do pet e arma/dinamite do Boneco TNT funcionam normalmente. Pontuação por dano permite repetir durante o fim de semana para bater recorde e ganhar pacotes de rolagens TNT.
6. **Mergulho de Oxigênio (Mini-Roguelite Vertical):** mapa de blocos 2D gerado por seed com barras de Oxigênio, Mochila e Broca. Cava em qualquer direção para artefatos raros, compra recarga de ar e escolhe voltar à superfície antes do oxigênio zerar (se zerar, perde 50% do saque da descida).

### 13.3 Arquitetura Isolada — Sandboxing (`MiniModeManager`)
Estrutura de módulos:
```text
src/
└── modes/
    ├── miniModeManager.js     # Liga/desliga modos, pausa visual principal e entrega loot
    ├── radarMines.js          # Escavação por Radar (8x8)
    ├── minecartRunner.js      # Expresso do Abismo
    ├── alloyConveyor.js       # Esteira do Caos
    ├── coreDefense.js         # Defesa do Núcleo (usa Pets)
    ├── titanArena.js          # Fissura do Titã (Boss WASD)
    └── oxygenDive.js          # Mergulho de Oxigênio
```
Regras de execução:
- Durante o minigame, a simulação idle de drones e pets do jogo principal continua contando em background, mas o palco principal 3D/Canvas não é renderizado por trás (economia de CPU/GPU).
- Ao finalizar (transição menor que 300ms), fecha o módulo, limpa listeners/intervalos da memória, soma os prêmios no save e exibe card compacto com "Jogar de novo" (se ainda houver ticket/evento) ou "Voltar à Mina".
- Anti-frustração: minigames nunca bloqueiam a progressão principal; eles aceleram o jogo e premiam cosméticos, skins, pets, rolagens extras da TNT e buffs temporários.