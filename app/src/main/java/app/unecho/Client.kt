package app.unecho

import android.content.Intent
import android.webkit.*

class Client(private val onError: () -> Unit, private val onCrash: () -> Unit) : WebViewClient() {
    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val url = request.url ?: return true
        val scheme = url.scheme
        // A WebView so aceita http:// e https://. Qualquer outro esquema
        // (snssdk1233://, intent://, etc.) e bloqueado para evitar o
        // net::ERR_UNKNOWN_URL_SCHEME. Quando o deep link do TikTok traz
        // um redirect_url https, carregamos esse URL na propria WebView
        // para que a navegacao continue em vez de travar em branco.
        if (scheme != "http" && scheme != "https") {
            val redirectUrl = url.getQueryParameter("redirect_url")
                ?.takeIf { it.startsWith("http://") || it.startsWith("https://") }
            if (redirectUrl != null) {
                view.loadUrl(redirectUrl)
            }
            return true
        }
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
