# ARCHIX STUDIO — arquitetura e direção

## Direção de produto
O ARCHIX STUDIO é um estúdio de edição espacial para pessoas que precisam tomar decisões de layout, material e atmosfera com rapidez. A primeira entrega prioriza o fluxo de um quarto real: selecionar uma planta inicial, editar objetos e acabamentos, visualizar em planta e perspectiva, pedir ajuda ao copiloto e salvar uma versão.

## Design

### Movimentos considerados
- **Estúdio CAD editorial** (0,06): uma linguagem de ferramenta profissional, precisa e silenciosa, com acentos de cobre e azul para ações.
- **Galeria de interiores** (0,04): uma experiência mais aspiracional, apoiada por grandes imagens e navegação mínima.
- **Industrial neon** (0,03): alto contraste, superfícies escuras e brilho mais expressivo para um produto de visualização.

Escolha: **Estúdio CAD editorial**.

### Princípios
1. A tela de trabalho é protagonista; os painéis orientam sem competir com a planta.
2. Cada ação importante tem um estado visível: seleção, material, iluminação, salvamento e alertas.
3. Precisão técnica (medidas, áreas, dimensões) convive com sinais editoriais (chips, swatches e nomes de cena).
4. O produto deve parecer calmo, denso e confiável, não como um dashboard genérico.

### Paleta
Base quase preta azulada (#0e1115) para recuar chrome e aumentar contraste; superfícies #171b21 e #20252d com bordas discretas; cobre queimado (#c8865d) como assinatura para estados ativos e decisões de material; azul elétrico (#75a8ff) para seleção e foco. O cobre comunica matéria e construção, enquanto o azul reserva a camada de sistema.

### Layout
Estrutura de três zonas persistentes: catálogo estreito à esquerda, viewport livre no centro e inspetor contextual à direita. O topo é uma faixa de comando horizontal; a barra inferior flutua como uma régua de ferramentas. Em telas menores, os painéis viram drawers e o viewport mantém prioridade.

### Elementos de assinatura
- Logomarca textual ARCHIX com um pequeno marcador de planta em cobre.
- Trama de grid pontilhado e cotas monoespaçadas dentro do viewport.
- Chips de material com swatch circular e nome técnico curto.

### Interação e animação
Seleção usa um contorno azul suave e uma microelevação. Mudanças de material fazem uma transição de 180ms; abertura do copiloto desliza em 220ms; estados de salvamento usam uma mudança curta de opacidade, nunca um spinner permanente. Não há animações decorativas no canvas que prejudiquem a leitura.

### Tipografia
`Inter` para interface e `IBM Plex Mono` para cotas, IDs e metadados. Títulos em 16–22px com peso 650; labels em 10–11px uppercase com tracking; valores técnicos em 12px monoespaçada.

### Marca
Essência: **um estúdio inteligente que transforma intenção em decisões espaciais editáveis**. Personalidade: preciso, material, colaborativo. Voz: direta e útil — “A planta está pronta para decisão.” / “A circulação junto à porta ficou com 82 cm.”

### Wordmark e cor
Wordmark em caixa alta com espaçamento controlado e marcador `⌘` geométrico simplificado. Cor proprietária: cobre queimado `#c8865d`.

## Arquitetura técnica
- **Superfícies:** React + TypeScript + Vite para a estação web e Expo/React Native para Android/iOS, com a mesma paleta, linguagem de interação e contrato serializável de projeto.
- **Frontend web:** React + TypeScript + Vite, com estado de projeto local e sincronização opcional via tRPC.
- **Frontend mobile:** `mobile/App.tsx` com navegação compacta por abas, modais para catálogo/inspetor/copiloto, persistência local preparada para sincronização e componentes React Native sem dependência de DOM.
- **Modelo:** `ProjectState` serializável contendo dimensões, paredes, itens, materiais, iluminação e seleção.
- **Visualização:** SVG responsivo para planta 2D; composição CSS 3D em perspectiva para a primeira iteração, mantendo o mesmo modelo de objetos. A camada está pronta para trocar o renderer por Three.js sem mudar o contrato do estado.
- **Persistência:** localStorage para resposta imediata e tabela MySQL `projects` através de tRPC para salvar versões nomeadas. Fallback local é seguro quando o banco não está disponível.
- **IA:** copiloto local baseado em intenções simples nas duas superfícies, com fallback sem chave externa. A fronteira do serviço fica separada para receber o LLM gerenciado depois.
- **Validação:** funções puras de metragem, serialização do projeto, undo/redo e comandos do copiloto testadas com Vitest.

## Limitações atuais deliberadas
A perspectiva 3D atual é um renderer CSS interativo no web e uma composição visual compacta no mobile, não um motor WebGL completo. Ela representa escala relativa, materiais e objetos, mas ainda não fornece colisão física, orbit controls de câmera ou exportação PDF rasterizada. O modelo de domínio não muda quando o renderer Three.js/Expo GL for introduzido. O runtime mobile gerenciado e os builds de loja dependem de uma sessão Mobile Dev dedicada; esta sessão já está vinculada ao projeto web.
