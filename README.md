# Forest Defense Prototype

Este é um protótipo de jogo arcade 2D construído com HTML5 Canvas e Vanilla JavaScript.

## 🌲 Como Jogar
1. Abra o arquivo `index.html` em seu navegador.
2. Clique em **INICIAR JOGO**.
3. **Controles**:
   - **Teclado**: Use as setas (Arrows) ou WASD para mover.
   - **Mouse/Touch**: Clique/Toque e arraste para que o Espírito da Floresta siga seu cursor.
4. **Objetivo**:
   - Proteja a **Árvore Ancestral** no centro.
   - Colida com as **Serras Elétricas** para destruí-las (+10 pontos).
   - Não deixe as serras tocarem na árvore (-10 de vida).
   - Colete **Gotas de Água** que caem do topo para curar a floresta (+5 de vida).

## 🎨 Ativos (Assets)
O código está configurado para procurar pelas imagens na pasta `assets/`:
- `player_spirit.png`
- `ancient_tree.png`
- `chainsaw_enemy.png`
- `water_drop.png`
- `forest_bg.png`

**Nota**: Como a geração de imagens via IA atingiu o limite de cota, o jogo inclui um **sistema de renderização de backup** que desenha versões estilizadas desses elementos usando vetores (Canvas API). O jogo é totalmente funcional e visualmente polido mesmo sem os arquivos de imagem originais.

## 🛠️ Tecnologias
- HTML5 / CSS3 (Design Premium com Glassmorphism)
- JavaScript Vanilla (Lógica de Jogo, Física e Partículas)
- Fontes: Google Fonts (Outfit)
