# ARCHIX STUDIO Mobile

App nativo Expo/React Native para Android e iOS. A experiência mobile usa o mesmo vocabulário do estúdio web: cobre queimado para decisões, azul para seleção, superfícies escuras, catálogo por categorias, inspetor contextual e copiloto.

## Execução

A pasta está pronta para ser vinculada a uma sessão Mobile Dev gerenciada, que adicionará Metro/API nas portas fixas do template. Depois da vinculação, use `pnpm install`, `pnpm check` e o Preview Expo Go. Builds Android/iOS devem ser iniciados pelo Dashboard da sessão Mobile, preservando as credenciais e os identificadores nativos configurados.

### Gerar e baixar o APK Android

O arquivo `eas.json` inclui o perfil `preview`, configurado para distribuição interna e `buildType: "apk"`. No Dashboard Mobile Dev, selecione o build Android de preview e inicie a geração; quando o build terminar, o Dashboard exibirá o link de download e o QR code para instalar o APK. O perfil `production` usa `buildType: "app-bundle"` para publicação na Google Play.

Nesta sessão o projeto web já está vinculado ao único runtime Webdev disponível; por isso o app nativo foi preparado no repositório e não foi iniciado por Metro aqui.

## Escopo mobile implementado

A tela principal permite alternar projeto e cômodo, alternar Planta/3D/Split, tocar em objetos para seleção, abrir catálogo, inserir itens, editar dimensões e materiais no inspetor, aplicar cenas de luz, desfazer/refazer, salvar e enviar instruções ao Copiloto. O catálogo inclui estrutura, pisos, mobília, iluminação e materiais com presets paramétricos.

O layout é responsivo: em telefones pequenos o Split View fica vertical, o catálogo usa duas colunas e os cards de recursos empilham; em tablets e telefones maiores, o layout aproveita a largura disponível. O contexto do projeto é recolhido no cabeçalho quando a largura é muito pequena.
