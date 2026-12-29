package app.unecho

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.webkit.CookieManager
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.*
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

class MainActivity : Activity() {
    private var web: WebView? = null
    private lateinit var errorView: View
    private var failedUrl: String? = null
    private val home = "https://www.tiktok.com/"

    /** User-agent fixo: evita depender da regex do UA do sistema e reduz re-layouts. */
    private val fixedUserAgent =
        "Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT) ||
            !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            setContentView(TextView(this).apply { text = getString(R.string.old_webview) })
            return
        }
        val view = WebView(this)
        web = view
        view.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT
            mediaPlaybackRequiresUserGesture = true
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            useWideViewPort = true
            loadWithOverviewMode = true
            builtInZoomControls = true
            displayZoomControls = false
            userAgentString = fixedUserAgent
        }
        val origins = setOf("https://www.tiktok.com")
        WebViewCompat.addWebMessageListener(view, "unechoNative", origins, Bridge(applicationContext))
        WebViewCompat.addDocumentStartJavaScript(view, script(), origins)
        view.webViewClient = Client(::showError) { recreate() }

        errorView = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(0xFF101014.toInt())
            isClickable = true
            visibility = View.GONE
            addView(TextView(context).apply { text = getString(R.string.offline); setTextColor(-1) })
            addView(Button(context).apply {
                text = getString(R.string.retry)
                setOnClickListener { errorView.visibility = View.GONE; view.loadUrl(failedUrl ?: home) }
            }, ViewGroup.LayoutParams(-2, -2))
        }
        val root = FrameLayout(this)
        root.addView(view)
        root.addView(errorView)
        root.setOnApplyWindowInsetsListener { v, i ->
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                val b = i.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime())
                v.setPadding(b.left, b.top, b.right, b.bottom)
            }
            i
        }
        setContentView(root)
        if (state == null || view.restoreState(state) == null) view.loadUrl(home)
    }

    private fun asset(n: String) = assets.open(n).bufferedReader().use { it.readText() }

    private fun script() = listOf(
        "(()=>{if(window.top!==window||!window.unechoNative)return",
        asset("shim.js"), asset("worker.js"),
        "if(/^\\\\/@[^/]+\\\\/video\\\\//.test(location.pathname)){", asset("lite.js"), "}",
        "const boot=()=>{", asset("panel.js"), "}",
        "document.readyState==='loading'?addEventListener('DOMContentLoaded',boot,{once:true}):boot()",
        "})()"
    ).joinToString(";\n")

    private fun showError() {
        failedUrl = web?.url
        errorView.visibility = View.VISIBLE
    }

    @Deprecated("back")
    override fun onBackPressed() {
        val view = web
        if (view != null && view.canGoBack()) view.goBack() else @Suppress("DEPRECATION") super.onBackPressed()
    }

    override fun onSaveInstanceState(out: Bundle) { super.onSaveInstanceState(out); web?.saveState(out) }
    override fun onStart() { super.onStart(); web?.onResume(); web?.resumeTimers() }
    override fun onStop() { web?.onPause(); web?.pauseTimers(); CookieManager.getInstance().flush(); super.onStop() }
    override fun onDestroy() {
        web?.let { (it.parent as? ViewGroup)?.removeView(it); it.destroy() }
        web = null
        super.onDestroy()
    }
}
