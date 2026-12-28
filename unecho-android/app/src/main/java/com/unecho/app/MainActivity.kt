package com.unecho.app

import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicInteger

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var tvStats: TextView
    private lateinit var btnTurbo: Button
    private lateinit var btnScan: Button
    private lateinit var btnPause: Button
    private lateinit var btnLogs: Button
    private lateinit var store: BatchStore

    @Volatile private var turboEnabled = true
    @Volatile private var batchRunning = false
    private val blockedCount = AtomicInteger(0)

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        store = BatchStore(this)
        webView = findViewById(R.id.webView)
        tvStats = findViewById(R.id.tvStats)
        btnTurbo = findViewById(R.id.btnTurbo)
        btnScan = findViewById(R.id.btnScan)
        btnPause = findViewById(R.id.btnPause)
        btnLogs = findViewById(R.id.btnLogs)

        setupWebView()
        setupButtons()
        setupBackNavigation()

        webView.loadUrl("https://www.tiktok.com/")
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val cookies = CookieManager.getInstance()
        cookies.setAcceptCookie(true)
        cookies.setAcceptThirdPartyCookies(webView, true)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            userAgentString = userAgentString.replace("; wv", "").replace("Version/4.0 ", "")
        }

        val bridge = UnechoBridge(
            store = store,
            onNavigate = { url -> webView.loadUrl(url) },
            onUrlsScanned = { who, urls -> showReviewDialog(who, urls) },
            onStatusUpdate = { text -> tvStats.text = text },
            onUncertainItem = { msg -> showUncertainDialog(msg) },
            onBatchFinished = { summary ->
                batchRunning = false
                tvStats.text = "Lote concluído · bloqueados: ${blockedCount.get()}"
                Toast.makeText(this, "Lote finalizado!", Toast.LENGTH_SHORT).show()
                store.addLog("batch", "Finalizado: $summary | reqs bloqueadas=${blockedCount.get()}")
            }
        )

        webView.addJavascriptInterface(bridge, "UnechoBridge")
        webView.webChromeClient = WebChromeClient()
        webView.webViewClient = UnechoWebViewClient(
            context = this,
            isTurboEnabled = { turboEnabled },
            isBatchRunning = { batchRunning },
            onBlockedRequest = { blockedCount.incrementAndGet() }
        )
    }

    private fun setupButtons() {
        btnTurbo.setOnClickListener {
            turboEnabled = !turboEnabled
            btnTurbo.text = if (turboEnabled) "Turbo ON" else "Turbo OFF"
            val color = if (turboEnabled) R.color.ok_green else R.color.text_secondary
            btnTurbo.setTextColor(ContextCompat.getColor(this, color))
            store.addLog("turbo", if (turboEnabled) "Ativado" else "Desativado")
        }

        btnScan.setOnClickListener {
            tvStats.text = "Localizando perfil..."
            webView.evaluateJavascript("window.UnechoEngine && window.UnechoEngine.navigateReposts();", null)
        }

        btnPause.setOnClickListener {
            batchRunning = false
            webView.evaluateJavascript("window.UnechoEngine && window.UnechoEngine.pauseBatch();", null)
            tvStats.text = "Pausado"
        }

        btnLogs.setOnClickListener { showLogsDialog() }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })
    }

    private fun showUncertainDialog(msg: String) {
        batchRunning = false
        AlertDialog.Builder(this)
            .setTitle("Confirmação manual")
            .setMessage("$msg\n\nO último clique não foi repetido automaticamente. Confira o vídeo na tela.")
            .setPositiveButton("Já removi · seguir") { _, _ ->
                batchRunning = true
                webView.evaluateJavascript("window.UnechoEngine && window.UnechoEngine.confirmManualAndNext();", null)
            }
            .setNeutralButton("Separar em dúvida") { _, _ ->
                batchRunning = true
                webView.evaluateJavascript("window.UnechoEngine && window.UnechoEngine.markDoubtAndNext();", null)
            }
            .setNegativeButton("Ficar aqui", null)
            .show()
    }

    private fun showReviewDialog(who: String, urls: List<String>) {
        if (urls.isEmpty()) {
            AlertDialog.Builder(this)
                .setTitle("Nenhum republicado encontrado")
                .setMessage("Confira se a aba Reposts está selecionada no seu perfil e tente novamente.")
                .setPositiveButton("OK", null)
                .show()
            return
        }

        val checked = BooleanArray(urls.size) { true }
        val labels = urls.mapIndexed { idx, u ->
            val parts = u.split("/")
            val author = parts.getOrNull(1) ?: ""
            val shortId = parts.lastOrNull()?.takeLast(8) ?: ""
            "${idx + 1}. $author · …$shortId"
        }.toTypedArray()

        AlertDialog.Builder(this)
            .setTitle("${urls.size} vídeos em ${who.removePrefix("/")}")
            .setMultiChoiceItems(labels, checked) { _, which, isChecked ->
                checked[which] = isChecked
            }
            .setPositiveButton("Confirmar remoção") { _, _ ->
                val selected = urls.filterIndexed { i, _ -> checked[i] }
                if (selected.isEmpty()) return@setPositiveButton
                blockedCount.set(0)
                batchRunning = true
                val job = JSONObject().apply {
                    put("who", who)
                    put("urls", JSONArray(selected))
                    put("i", 0)
                    put("ok", 0)
                    put("manual", 0)
                    put("likely", 0)
                    put("doubt", 0)
                    put("phase", "ready")
                    put("running", true)
                }
                store.setState(UnechoBridge.JOB_KEY, job.toString())
                tvStats.text = "0/${selected.size} · iniciando..."
                webView.loadUrl("https://www.tiktok.com${selected.first()}")
            }
            .setNeutralButton("Inverter") { dialog, _ ->
                dialog.dismiss()
                val inv = urls.filterIndexed { i, _ -> !checked[i] }
                showReviewDialog(who, inv.ifEmpty { urls })
            }
            .setNegativeButton("Cancelar", null)
            .show()
    }

    private fun showLogsDialog() {
        val text = "=== HISTÓRICO ===\n" + store.getHistoryText(20) + "\n=== LOGS ===\n" + store.getLogsText(200)
        AlertDialog.Builder(this)
            .setTitle("Diagnóstico Unecho")
            .setMessage(text)
            .setPositiveButton("Compartilhar") { _, _ ->
                val sendIntent = Intent().apply {
                    action = Intent.ACTION_SEND
                    putExtra(Intent.EXTRA_TEXT, text)
                    type = "text/plain"
                }
                startActivity(Intent.createChooser(sendIntent, "Exportar diagnóstico"))
            }
            .setNeutralButton("Copiar") { _, _ ->
                val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("Unecho Logs", text))
                Toast.makeText(this, "Copiado", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("Limpar logs") { _, _ ->
                store.clearLogs()
                Toast.makeText(this, "Logs limpos", Toast.LENGTH_SHORT).show()
            }
            .show()
    }

    override fun onPause() {
        super.onPause()
        CookieManager.getInstance().flush()
        webView.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onDestroy() {
        CookieManager.getInstance().flush()
        webView.destroy()
        super.onDestroy()
    }
}
