# ARCHIX STUDIO — requisitos

## Objetivo
Entregar um estúdio web funcional para edição de quartos, começando por um ambiente seed pronto para teste e mantendo o domínio extensível para outros cômodos.

## Must-have do milestone
- Interface desktop-first responsiva com dark mode nativo.
- Barra superior com projeto, cômodo, vistas Planta 2D / Perspectiva 3D / Split / Antes e Depois, undo/redo, salvar, exportar e Copiloto IA.
- Painel esquerdo com catálogo por categorias: cômodos, paredes, pisos, mobília, iluminação e materiais.
- Viewport central interativo com planta SVG e perspectiva visual, compartilhando o mesmo estado de objetos.
- Inspetor contextual com dimensões, posição, rotação, elevação, material, cor, duplicar, travar e excluir.
- Criação rápida de objeto a partir do catálogo e seleção de itens na planta/3D.
- Medidas do quarto em metros, cálculo de piso, perímetro, área de paredes e estimativa simples de compra com margem.
- Seed inicial com dois layouts de quarto.
- Persistência local imediata e endpoint tRPC/DB preparado para salvar o projeto.
- Copiloto com comandos naturais frequentes e fallback seguro sem chave externa.
- Estados de vazio, carregamento/salvamento e feedback de ações.
- Testes de metragem, histórico e parsing do copiloto.

## Fora do milestone atual, mas previsto
- Motor WebGL/Three.js com orbit controls, colisão física e iluminação HDR.
- Upload de foto com visão e geração de imagem.
- Exportação PDF final com cotas renderizadas e compartilhamento por link público.
- Autenticação multiusuário, permissões e versionamento persistido completo.
- Catálogo de dezenas de produtos e materiais parametrizados.

## Critérios de aceite
1. Abrir `/` mostra o estúdio com dados seed, sem tela de exemplo.
2. Selecionar, adicionar, duplicar, excluir, mover e editar um item atualiza planta e perspectiva.
3. Undo e redo restauram snapshots reais do estado.
4. Trocar piso/cor e alternar iluminação atualiza o viewport e o inspetor.
5. Salvar grava a versão local e informa o estado ao usuário; o servidor possui procedimento de persistência tolerante à ausência do banco.
6. `pnpm check`, `pnpm test` e `pnpm build` passam.
