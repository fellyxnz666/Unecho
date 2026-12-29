package app.unecho

import android.content.Intent
import android.webkit.*

class Client(private val onError: () -> Unit, private val onCrash: () -> Unit) : WebViewClient() {
    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val url = request.url
        if (url.scheme != "https") return true // bloqueia intent:, snssdk:, http
        val host = url.host.orEmpty()
        if (host == "tiktok.com" || host.endsWith(".tiktok.com")) return false
        if (request.isForMainFrame && request.hasGesture())
            runCatching { view.context.startActivity(Intent(Intent.ACTION_VIEW, url)) }
        return request.isForMainFrame
    }
    override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
        if (request.isForMainFrame) onError()
    }
    override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, response: WebResourceResponse) {
        if (request.isForMainFrame && response.statusCode >= 500) onError()
    }
    override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
        onCrash()
        return true
    }
}
