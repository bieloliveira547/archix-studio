# ARCHIX STUDIO — requisitos

## Objetivo
Entregar um estúdio multiplataforma para edição completa de quartos e ambientes, com o web app como estação de trabalho desktop e um app nativo Android/iOS para revisão, edição rápida e apresentação em campo. O modelo de projeto deve ser compartilhado entre as superfícies.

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
- App mobile nativo com navegação de uma mão, editor compacto, catálogo, inspetor, cenas de iluminação, histórico, copiloto e sincronização com o mesmo contrato de projeto.
- Catálogo inicial amplo, com os principais objetos de quarto, materiais, estilos e presets de atmosfera visíveis no mobile.

## Próxima camada de produção
- Motor WebGL/Three.js nativo/web com orbit controls, colisão física e iluminação HDR.
- Upload de foto com visão e geração de imagem.
- Exportação PDF final com cotas renderizadas e compartilhamento por link público.
- Autenticação multiusuário, permissões e versionamento persistido completo.
- Catálogo de dezenas de produtos e materiais parametrizados com assets 3D proprietários.
- Builds assinadas e publicação nas lojas Google Play e App Store.

## Critérios de aceite
1. Abrir `/` mostra o estúdio com dados seed, sem tela de exemplo.
2. Selecionar, adicionar, duplicar, excluir, mover e editar um item atualiza planta e perspectiva.
3. Undo e redo restauram snapshots reais do estado.
4. Trocar piso/cor e alternar iluminação atualiza o viewport e o inspetor.
5. Salvar grava a versão local e informa o estado ao usuário; o servidor possui procedimento de persistência tolerante à ausência do banco.
6. `pnpm check`, `pnpm test` e `pnpm build` passam.
7. A pasta `mobile/` contém um app Expo/React Native executável em Android/iOS, com a mesma linguagem visual e o mesmo modelo de edição, aguardando apenas o runtime mobile gerenciado para preview e builds nativos.
