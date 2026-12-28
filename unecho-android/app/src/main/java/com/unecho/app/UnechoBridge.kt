package com.unecho.app

import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject

class UnechoBridge(
    private val store: BatchStore,
    private val onNavigate: (String) -> Unit,
    private val onUrlsScanned: (String, List<String>) -> Unit,
    private val onStatusUpdate: (String) -> Unit,
    private val onUncertainItem: (String) -> Unit,
    private val onBatchFinished: (String) -> Unit
) {
    private val mainHandler = Handler(Looper.getMainLooper())

    @JavascriptInterface
    fun getStateJson(): String = store.getState(JOB_KEY, "{}")

    @JavascriptInterface
    fun saveStateJson(json: String) {
        store.setState(JOB_KEY, json)
        runCatching {
            val obj = JSONObject(json)
            val total = obj.optJSONArray("urls")?.length() ?: 0
            val idx = obj.optInt("i", 0)
            val ok = obj.optInt("ok", 0)
            val likely = obj.optInt("likely", 0)
            val doubt = obj.optInt("doubt", 0)
            val phase = obj.optString("phase", "idle")
            if (total > 0) {
                emitStatus("$idx/$total · OK $ok · Prov $likely · Dúv $doubt ($phase)")
            }
        }
    }

    @JavascriptInterface
    fun getPendingReadJson(): String = store.getState(PENDING_READ_KEY, "{}")

    @JavascriptInterface
    fun setPendingReadJson(json: String) = store.setState(PENDING_READ_KEY, json)

    @JavascriptInterface
    fun clearPendingRead() = store.deleteState(PENDING_READ_KEY)

    @JavascriptInterface
    fun clearJob(summaryJson: String) {
        store.deleteState(JOB_KEY)
        if (summaryJson.isNotBlank() && summaryJson != "{}") {
            store.addHistory(summaryJson)
        }
        mainHandler.post { onBatchFinished(summaryJson) }
    }

    @JavascriptInterface
    fun log(stage: String, message: String) {
        store.addLog(stage, message)
        if (stage == "status" || stage == "error") {
            emitStatus(message)
        }
    }

    @JavascriptInterface
    fun reportUncertain(message: String) {
        store.addLog("uncertain", message)
        mainHandler.post { onUncertainItem(message) }
    }

    @JavascriptInterface
    fun navigateTo(url: String) {
        val full = if (url.startsWith("/@")) "https://www.tiktok.com$url" else url
        if (full.startsWith("https://www.tiktok.com/")) {
            mainHandler.post { onNavigate(full) }
        } else {
            store.addLog("security", "Navegação bloqueada fora do TikTok: $url")
        }
    }

    @JavascriptInterface
    fun reportScannedUrls(who: String, urlsJson: String) {
        val list = mutableListOf<String>()
        runCatching {
            val arr = JSONArray(urlsJson)
            for (i in 0 until arr.length()) {
                val u = arr.optString(i)
                if (u.startsWith("/@") || u.startsWith("https://www.tiktok.com/")) {
                    list.add(u.removePrefix("https://www.tiktok.com"))
                }
            }
        }
        mainHandler.post { onUrlsScanned(who, list) }
    }

    private fun emitStatus(text: String) {
        mainHandler.post { onStatusUpdate(text) }
    }

    companion object {
        const val JOB_KEY = "active_job"
        const val PENDING_READ_KEY = "pending_read"
    }
}
