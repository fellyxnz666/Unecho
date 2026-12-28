# Unecho Android (WebView 2.0)

Port direto da **`Unecho-1.7.sh`** para Android nativo (Kotlin + WebView).

## O que foi portado fielmente da 1.7
- `owner()`, `barrier()`, `repostTab()`, `displayed()`, `gridFor()`, `underline()`, `state()`, `cards()`
- `navigateReposts()`, `scan()` com `MutationObserver` em `href`, `hidden`, `aria-hidden`
- `marker()`, `labels()`, `named()`, `near()`, `hover()`, `tip()`, `target()`, `removalNotice()`
- `run()` com clique SVG (`MouseEvent`) / HTML (`.click()`), `job.phase='sent'`, verificação `sameVideo` / `clearState` e rollback de 1 s

## Correções e ganhos incluídos
- **Bloqueio de rede real (`shouldInterceptRequest`)**: em modo **Turbo ON**, bloqueia vídeos, fontes e rastreadores antes do download (em vez de apenas esconder via CSS).
- **`removalNotice()` sem corte `j < 6`**: observa o toast de remoção do TikTok durante todo o loop de verificação.
- **`scan()` sem varredura completa redundante a cada 2 s**: reduz trabalho na main thread durante a rolagem.
- **UI nativa em tema escuro (`#101014`)**: sem Shadow DOM e sem o JPEG Base64 embutido no script.
- **SQLite nativo (`BatchStore`)**: substitui `worker33.js`, `chrome.storage`, `navigator.locks` e os identificadores legados.
- **Fluxo de item incerto nativo**: diálogo com `Já removi · seguir` e `Separar em dúvida`, sem repetir clique automático.

## Como gerar o APK
### Android Studio (PC)
1. Extraia o zip e abra a pasta no Android Studio.
2. Aguarde o sync do Gradle e rode **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### GitHub Actions (sem PC)
1. Suba os arquivos para um repositório no GitHub.
2. Abra **Actions → Build Unecho APK → Run workflow** e baixe `Unecho-debug-apk`.
