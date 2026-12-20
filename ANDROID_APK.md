# ARCHIX STUDIO — APK Android

O projeto web existente foi empacotado com Capacitor 7, sem reescrever a interface, os fluxos ou a identidade visual.

- Nome: `ARCHIX STUDIO`
- Application ID: `com.archix.studio`
- Versão: `1.0`
- Version code: `1`
- Permissões: somente `INTERNET` (o app não solicita câmera ou acesso amplo a arquivos porque essas funções não existem na base atual)
- Ícone e splash: reutilizam os assets existentes em `mobile/assets/images/`
- Build local: `android/app/build/outputs/apk/debug/app-debug.apk`

## Build local

Requisitos: Node 22+, pnpm 10, JDK 21, Android SDK com Android Platform 35 e Build Tools 35.0.0.

```bash
pnpm install --frozen-lockfile
pnpm cap:sync
cd android
./gradlew assembleDebug --no-daemon
```

O APK instalável ficará em:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Para instalar em um dispositivo conectado com ADB:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Para verificar a soma SHA-256:

```bash
sha256sum android/app/build/outputs/apk/debug/app-debug.apk
```

No Windows, use `android\\gradlew.bat assembleDebug` no lugar de `./gradlew assembleDebug`.

## Build automático no GitHub Actions

O workflow `.github/workflows/android-apk.yml` pode ser executado manualmente em **Actions → Android APK → Run workflow** ou automaticamente após push em `main`. Ele instala Node, pnpm, JDK, Android SDK, executa `pnpm cap:sync`, gera o APK debug e publica como artefato:

- `archix-studio-android-debug`
- `app-debug.apk`
- `app-debug.apk.sha256`
- `app-debug.apk.metadata.txt`

O APK debug é assinado com a chave debug padrão do Android e pode ser instalado diretamente para testes. Para distribuição de produção, deve ser criado um keystore próprio e um perfil release separado; não foi criado um keystore privado nesta sessão.

## Offline e sincronização

A interface é empacotada localmente dentro do APK e continua abrindo sem rede. O estado do editor usa o fallback local já existente (`localStorage`); a persistência no backend/tRPC depende de conectividade e continua tentando sincronizar quando a rede está disponível. O projeto publicado segue acessível em `https://archix-quxvy5hc.manus.space/`.

## Estado desta sessão

O sandbox não possui Android SDK/Gradle instalados, então não foi possível produzir o binário `.apk` diretamente aqui. O projeto Android e o workflow de build estão prontos; após executar o workflow, o artefato baixável aparecerá na execução do GitHub Actions.
