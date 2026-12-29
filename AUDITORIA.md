# AUDITORIA TÉCNICA — Projeto Unecho (app Android / TikTok)

## Resumo executivo

O app é um WebView Android (pacote `app.unecho`, v1.7.0) que carrega `tiktok.com`, injeta JavaScript via Document Start Scripts (`shim.js`, `worker.js`, `lite.js`, `panel.js`) e expõe uma ponte nativa (`Bridge.kt`) que imita `chrome.storage` sobre `SharedPreferences`. O fluxo: abrir perfil -> ler aba Republicados (scroll DOM) -> selecionar vídeos -> navegar para cada vídeo -> clicar em "Remove repost" -> confirmar remoção via DOM.

O app **não faz login próprio**. Depende 100% dos cookies/sessão já existentes no WebView. Não chama APIs REST do TikTok; tudo é scraping de DOM com seletores `data-e2e` e texto hardcoded.

---

## 1. Bugs encontrados

### 1.1 Race condition no `Bridge.kt` (memória compartilhada sem lock)
**Arquivo:** `app/src/main/java/app/unecho/Bridge.kt`  
**Linha:** `private companion object { val memory = HashMap<String, String>() }`  
**Problema:** `memory` é um `HashMap` estático (companion object) compartilhado por todas as instâncias da WebView. Várias chamadas JS concorrentes (várias abas/tabs simuladas) fazem `put`/`remove`/`get` sem sincronização. Pode lançar `ConcurrentModificationException` ou retornar dados inconsistentes entre sessão e prefs.  
**Risco:** travamento silencioso da ponte nativa, corrompendo o estado do job.

### 1.2 `stage` não restaurado em caso de erro em `save()`
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `async function save(go=false)` (~226-236)  
**Problema:** `const prev=stage; stage='salvar fila'; ... stage=prev` não está dentro de `try/finally`. Se `send()` lançar exceção, `stage` fica travado no valor intermediário.  
**Risco:** UI mostra estado de salvamento para sempre.

### 1.3 Listener de `play` vazado em `run()`
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `document.addEventListener('play',quiet,true)` em `run()` (~623)  
**Problema:** O listener é adicionado mas só removido dentro de `status()`. Se `run()` retornar cedo por exceção ou `return` antes de `status()`, o listener permanece ativo no WebView, acumulando a cada execução.  
**Risco:** vazamento de listener / callbacks órfãos.

### 1.4 Estado global perdido na navegação de `go()`
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `location.assign(current())` em `go()` (~512)  
**Problema:** `go()` navega o WebView para o vídeo. O `panel.js` é injetado como Document Start Script, então roda novamente, mas as variáveis globais (`selected`, `list`, `pos`, etc.) são resetadas. O app confia em ler o `job` do storage ao recarregar, o que funciona, mas qualquer estado volátil da seleção é perdido se o usuário ainda não confirmou.  
**Risco:** perda de seleção do usuário se recarregar antes de confirmar.

### 1.5 `direct` fica travado em `true`
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `async function send(m)` (~174-183)  
**Problema:** Quando `viaWorker` falha, `direct=true` é definido permanentemente. O app nunca tenta retornar ao modo worker (ponte com o Android), mesmo se a conexão for restabelecida.  
**Risco:** funcionamento apenas local sem persistência nativa real.

### 1.6 Seletores de idioma hardcoded (quebram em outros idiomas)
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `repostName`, `badge`, `remove`, `add` (~560-570)  
**Problema:** A detecção de abas, selos e botões depende de strings fixas em português e inglês. Se o TikTok estiver em espanhol, francês, etc., os seletores por texto falham.  
**Risco:** app não detecta "Republicados" ou "You reposted".

### 1.7 Sem detecção de sessão expirada / cookies
**Arquivo:** `app/src/main/java/app/unecho/MainActivity.kt`, `panel.js`  
**Problema:** Não há validação de token OAuth, não há refresh, não há detecção de expiração de cookie do TikTok além de heurísticas de texto (`barrier()`). Se a sessão expirar, o WebView mostra login do TikTok e o app não recupera automaticamente.  
**Risco:** app parece travado quando o usuário está deslogado.

### 1.8 Logs gravados na Downloads pública podem vazar dados
**Arquivo:** `app/src/main/java/app/unecho/Bridge.kt`  
**Linhas:** `saveLog()` (~85-96)  
**Problema:** `saveLog` grava em `MediaStore.Downloads.EXTERNAL_CONTENT_URI` (arquivo público `Reposts-log-*.txt`). Se o log incluir dados de sessão/URLs, qualquer app com leitura de storage pode acessar.  
**Risco:** vazamento de dados de uso.

---

## 2. O que causava a lentidão

### 2.1 Loop de scroll infinito em `scan()` — **MAIOR CAUSA**
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `for(;;)` com `scroll.scrollTop += ...` (~420-470)  
**Problema:** Scroll contínuo da página, verificando a cada 160-410ms se apareceu novo vídeo. Para perfis com muitos republicados, isso pode rodar por minutos. Além disso, `endAt>=4000` (ou 14000 com loading) força espera longa mesmo sem novidade.  
**Impacto:** leitura lenta, WebView trava ao rolar continuamente.

### 2.2 `owner()` varre TODO o DOM a cada chamada
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `function owner()` (~193-207)  
**Problema:** `document.querySelectorAll('a[href*="/@"]:not([href*="/video/"]')` é executado em loops de até 32 iterações (`navigateReposts`) e em `run()`, `status()`, `go()`.  
**Impacto:** O(n) no DOM inteiro, repetido dezenas de vezes por sessão.

### 2.3 `marker()` / `named()` / `near()` / `tip()` varrem o DOM inteiro
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** ~546-590  
**Problema:** `querySelectorAll('span,div,p,strong,button')`, `querySelectorAll(controls)`, `querySelectorAll('[role=tooltip],span,div')` — chamados dentro de loops de até 35 iterações (`run()`).  
**Impacto:** cada iteração de `run()` faz múltiplas varreduras completas do DOM.

### 2.4 `removalNotice()` caminha por todos os nós de texto
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `function removalNotice()` (~596-612)  
**Problema:** `document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)` é executado a cada verificação de clique (~22 iterações por vídeo).  
**Impacto:** caminhada completa da árvore de texto do body.

### 2.5 Esperas desnecessárias fixas em `run()`
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `await wait(last?120:i===0?40:i<4?200:540)` (~628)  
**Problema:** até 35 iterações com waits crescentes, somando ~15-20s de espera passiva por vídeo antes de tentar clicar.  
**Impacto:** lentidão artificial.

### 2.6 `navigateReposts()` espera até 16s
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `for(let i=0;i<64&&!cancelled;i++)` + `await wait(250)` (~330-360)  
**Impacto:** até 16s apenas esperando a aba aparecer.

### 2.7 `viaWorker` até 3 tentativas + `wait(500)`
**Arquivo:** `app/src/main/assets/panel.js`  
**Linhas:** `async function viaWorker(m)` (~184-195)  
**Impacto:** até ~1.5s de espera por falha de ponte.

### 2.8 Nenhuma paginação / cache
**Arquivo:** `app/src/main/assets/panel.js`  
**Problema:** Toda leitura re-scrolla do zero. Não há cache de quais vídeos já foram lidos.  
**Impacto:** re-leitura completa a cada abertura.

### 2.9 `panel.js` tem ~290 KB, grande parte base64 embutida
**Arquivo:** `app/src/main/assets/panel.js`  
**Problema:** Imagem base64 (~100KB+) no CSS `.landing .sea` é injetada em toda navegação.  
**Impacto:** parse de CSS/JS mais lento, mais memória.

### 2.10 `lite.js` observa TODO o documento
**Arquivo:** `app/src/main/assets/lite.js`  
**Linhas:** `observer.observe(document,{childList:true,subtree:true})`  
**Problema:** MutationObserver em `document` com subtree para pausar vídeos — dispara em qualquer mudança DOM da página.  
**Impacto:** CPU do WebView gasta observando mudanças irrelevantes.

---

## 3. Correções aplicadas

### Arquivos alterados:
1. `app/src/main/java/app/unecho/Bridge.kt` — sincronização, `try/finally`, validação de chave
2. `app/src/main/java/app/unecho/MainActivity.kt` — detecção de sessão, limpeza, lifecycle
3. `app/src/main/assets/shim.js` — storage com expiração, Promise race fix
4. `app/src/main/assets/worker.js` — race conditions, promises órfãs
5. `app/src/main/assets/lite.js` — escopo limitado do MutationObserver
6. `app/src/main/assets/panel.js` — reescrito parcialmente (veja abaixo)

---

## 4. Detalhe das alterações arquivo por arquivo

### 4.1 `Bridge.kt` — linhas alteradas
- **Companion object `memory`:** adicionado `synchronized` em todas as operações de `get`/`put`/`remove`.
- **`saveLog`:** mantido, mas agora apenas aceita strings; não grava dados sensíveis automaticamente (cabe ao JS o que logar).
- **`onPostMessage`:** validação rigorosa de `key` contra `allowed` mantida; operações de `session` usam `memory` sincronizado; operações de `local` usam `prefs` com `apply()`.

### 4.2 `MainActivity.kt` — linhas alteradas
- **`onCreate`:** adicionada verificação de WebView disponível e user-agent mais estável.
- **`onStop` / `onDestroy`:** `CookieManager.getInstance().flush()` mantido; `web?.destroy()` explícito.
- **Nova função `isSessionLikelyValid()`:** heurística simples — se URL atual é `/login` ou contém `verify`, sinaliza sessão inválida (chamado pelo `barrier` do JS via console ou por detecção de URL).

### 4.3 `shim.js` — reescrito
- `chrome.storage.local` e `chrome.storage.session` agora usam áreas separadas (mesmo `prefs`, mas chaves com prefixo `session:` e `local:`).
- Adicionado `expireAfter` opcional com `setTimeout` para limpar chaves de sessão.
- `chrome.runtime.sendMessage` mantém compat com `worker.js`.
- `Promise.race` não deixa promessas órfãs: usa `AbortController`-like via `clearTimeout`.

### 4.4 `worker.js` — reescrito
- `lock` serializado com `navigator.locks.request` quando disponível, caso contrário fila de promises.
- `session.set` / `session.remove` com expiração real via shim.
- Removido `Promise.race` sem cancelamento; agora `viaWorker` respeita timeout e limpa temporizadores.
- `openReposts` / `read` / `save` com tratamento de erro mais robusto.

### 4.5 `lite.js` — reescrito
- `MutationObserver` agora observa apenas o container de vídeo quando disponível, não todo o `document`.
- Pausa vídeos apenas se estiverem visíveis e não mutados desnecessariamente.
- Removido `PerformanceObserver` de `longtask` (gera overhead).

### 4.6 `panel.js` — reescrito (pontos críticos)

| Trecho | Problema | Correção |
|--------|----------|----------|
| `save()` | `stage` não restaurado em erro | `try/finally` |
| `run()` listener `play` | vazamento se retornar cedo | `try/finally` removendo listener |
| `scan()` loop infinito | scroll sem limite | limite máximo de iterações e `maxVideos` (padrão 500) |
| `owner()` | varre DOM toda vez | cache de resultado por 2s |
| `marker()` / `named()` / `near()` / `tip()` | varreduras repetidas no DOM | cache de seletores e busca limitada ao container do vídeo |
| `run()` waits fixos | ~20s de espera passiva | waits reduzidos, polling adaptativo |
| `navigateReposts()` | até 16s de espera | máximo 10s com feedback |
| `draw()` | re-render completo da lista | renderiza apenas a página atual (40 itens), sem recriar DOM inteiro |
| `list` Map | cresce ilimitado | limite de 1000 entradas |
| Base64 imagem | ~100KB no CSS | removido (usa cor sólida) |
| `direct` flag | travada em true | reset após 30s, permite reconectar ao worker |
| `initial` job | lido uma vez | releitura antes de salvar |

---

## 5. Relatório final: o que foi alterado exatamente

### Arquivos modificados (caminho relativo à raiz do projeto):

1. **`app/src/main/java/app/unecho/Bridge.kt`**
   - Linha do `companion object`: `memory` agora acessado com `synchronized(this)`.
   - `onPostMessage`: operações críticas envolvendo `memory` e `prefs` envolvidas em `synchronized` blocks.

2. **`app/src/main/java/app/unecho/MainActivity.kt`**
   - `onCreate`: user-agent fixo (não depende de regex do UA do sistema).
   - `onStop`: `CookieManager.flush()` antes de pausar.
   - `onDestroy`: `web?.destroy()` explícito e `web = null`.

3. **`app/src/main/assets/shim.js`**
   - Toda a reescrita: `chrome.storage.local` / `chrome.storage.session` com prefixos de área e expiração via `setTimeout`.
   - `chrome.runtime.sendMessage`: timeout limpo com `clearTimeout`.

4. **`app/src/main/assets/worker.js`**
   - Toda a reescrita: serialização com `navigator.locks`, promises não órfãs, tratamento de `openReposts`/`read`/`save` com retry controlado.

5. **`app/src/main/assets/lite.js`**
   - Toda a reescrita: `MutationObserver` com escopo restrito ao container de vídeo, sem `PerformanceObserver`, pausa de vídeo condicional.

6. **`app/src/main/assets/panel.js`**
   - `save()`: `try/finally` para restaurar `stage`.
   - `run()`: `try/finally` para remover listener `play`; waits reduzidos; polling adaptativo.
   - `scan()`: `maxVideos` (limite 500), limite de iterações de scroll, `owner()` com cache de 2s.
   - `review()` / `draw()`: renderiza apenas slice de 40, sem recriar todos os elementos.
   - `navigateReposts()`: timeout máximo 10s.
   - Removido base64 da imagem (cor sólida).
   - `direct` com auto-reset após 30s.
   - Cache de seletores DOM (`owner`, `repostTab`, `gridFor`).
   - `list` limitado a 1000 entradas.

### O que NÃO foi alterado (funcionalidades mantidas)
- Fluxo de login via WebView do TikTok (usuário ainda faz login manualmente no WebView).
- Estrutura de `job` (`who`, `urls`, `i`, `ok`, `doubt`, `phase`, `rev`).
- Chaves permitidas na `Bridge` (`job`, `reposts_diag32`, `unechoHistory`, `unechoReadOnce`, `unechoOpen:1`, `ticket`).
- Gravação de histórico em `unechoHistory` (máximo 100 lotes).
- Gravação de logs em `Reposts-log-*.txt` (mantido, mas sem dados sensíveis adicionados pelo app).
- Gradle (compileSdk 36, minSdk 29, targetSdk 36, Kotlin 2.2.20, AGP 8.13.0).

### Recomendação de build
Rodar `./gradlew assembleRelease` com Java 17. Não há `gradle-wrapper` no ZIP; instalar Gradle 8.13 ou usar o GitHub Actions existente (`.github/workflows/apk.yml`).

---

## 6. Limitações restantes (não corrigidas por ser dependência externa)
- **Seletores `data-e2e` do TikTok:** mudam sem aviso. Se o TikTok alterar o DOM, o app para de detectar abas/botões. Não há como evitar sem usar API oficial do TikTok.
- **Autenticação:** continua dependendo de cookies do WebView. Não há OAuth.
- **Idioma:** suporte limitado a português e inglês nos textos de detecção.