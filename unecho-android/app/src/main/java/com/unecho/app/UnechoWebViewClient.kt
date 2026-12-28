package com.unecho.app

import android.content.Context
import android.graphics.Bitmap
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.ByteArrayInputStream

class UnechoWebViewClient(
    private val context: Context,
    private val isTurboEnabled: () -> Boolean,
    private val isBatchRunning: () -> Boolean,
    private val onBlockedRequest: () -> Unit
) : WebViewClient() {

    private val engineScript: String by lazy {
        context.assets.open("engine.js").bufferedReader().use { it.readText() }
    }

    private val emptyResponse: WebResourceResponse
        get() = WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))

    override fun shouldInterceptRequest(
        view: WebView?,
        request: WebResourceRequest?
    ): WebResourceResponse? {
        val url = request?.url?.toString()?.lowercase() ?: return super.shouldInterceptRequest(view, request)
        val turbo = isTurboEnabled()
        val batch = isBatchRunning()

        // Bloqueio real na rede (substitui o hide via CSS do lite.js)
        if (turbo && (batch || isHeavyMedia(url))) {
            if (isHeavyMedia(url) || isNonEssentialAsset(url, batch)) {
                onBlockedRequest()
                return emptyResponse
            }
        }
        return super.shouldInterceptRequest(view, request)
    }

    override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
        super.onPageStarted(view, url, favicon)
        if (url != null && url.contains("tiktok.com")) {
            view?.evaluateJavascript(EARLY_LITE_JS, null)
        }
    }

    override fun onPageFinished(view: WebView?, url: String?) {
        super.onPageFinished(view, url)
        if (url != null && url.contains("tiktok.com")) {
            view?.evaluateJavascript(engineScript, null)
            view?.evaluateJavascript("window.UnechoEngine && window.UnechoEngine.onPageReady();", null)
        }
    }

    private fun isHeavyMedia(url: String): Boolean {
        return url.endsWith(".mp4") ||
            url.endsWith(".m3u8") ||
            url.endsWith(".ts") ||
            url.endsWith(".webm") ||
            url.endsWith(".mp3") ||
            url.endsWith(".m4a") ||
            url.contains("videoplayback") ||
            url.contains("/aweme/v1/play") ||
            (url.contains("byteoversea.com/obj/") && url.contains("video"))
    }

    private fun isNonEssentialAsset(url: String, batch: Boolean): Boolean {
        if (!batch) return false
        val isFont = url.endsWith(".woff2") || url.endsWith(".woff") || url.endsWith(".ttf")
        val isHeavyImg = url.endsWith(".webp") || url.endsWith(".gif") || url.endsWith(".png") || url.endsWith(".jpg") || url.endsWith(".jpeg")
        val isAvatar = url.contains("avt") || url.contains("avatar")
        val isTracker = url.contains("analytics") || url.contains("log_pb") || url.contains("mon.tiktokv.com")
        return isFont || isTracker || (isHeavyImg && !isAvatar)
    }

    companion object {
        private const val EARLY_LITE_JS = """
            (function() {
              try {
                var s = document.createElement('style');
                s.id = 'unecho-early-lite';
                s.textContent = 'video{box-shadow:none!important;filter:none!important} [class*="DivBlur"],[class*="BlurBackground"]{background-image:none!important;filter:none!important} [class*="Recommend"] img,[class*="Related"] img{visibility:hidden!important} [class*="Recommend"],[class*="Recommend"] *{animation:none!important;transition:none!important}';
                (document.head || document.documentElement).appendChild(s);
              } catch (_) {}
            })();
        """
    }
}
