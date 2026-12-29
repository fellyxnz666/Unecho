package app.unecho

import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.provider.MediaStore
import android.webkit.WebView
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebMessageCompat
import androidx.webkit.WebViewCompat
import org.json.JSONObject

class Bridge(private val ctx: Context) : WebViewCompat.WebMessageListener {
    private val prefs = ctx.getSharedPreferences("unecho", Context.MODE_PRIVATE)
    private val allowed = setOf("job", "reposts_diag32", "unechoHistory", "unechoReadOnce", "unechoOpen:1", "ticket")

    /** Sessão em memória, protegida por monitor para evitar race conditions. */
    private val memory = HashMap<String, String>()
    private val lock = Any()

    override fun onPostMessage(view: WebView, message: WebMessageCompat, sourceOrigin: Uri,
                               isMainFrame: Boolean, replyProxy: JavaScriptReplyProxy) {
        if (!isMainFrame) return
        val m = runCatching { JSONObject(message.data ?: return) }.getOrNull() ?: return
        val reply = JSONObject().put("id", m.optInt("id"))
        val ok = runCatching {
            val op = m.getString("op")
            if (op == "log") saveLog(m.getString("value")) else {
                val key = m.getString("key")
                require(key in allowed)
                val session = m.getString("area") == "session"
                synchronized(lock) {
                    when (op) {
                        "get" -> reply.put("value", if (session) memory[key] else prefs.getString(key, null))
                        "set" -> m.getString("value").let { it ->
                            require(it.length < 1_000_000)
                            if (session) memory.put(key, it) else prefs.edit().putString(key, it).apply()
                        }
                        "remove" -> if (session) memory.remove(key) else prefs.edit().remove(key).apply()
                        else -> error("op")
                    }
                }
            }
        }.isSuccess
        replyProxy.postMessage(reply.put("ok", ok).toString())
    }

    private fun saveLog(text: String) {
        val values = ContentValues().apply {
            put(MediaStore.Downloads.DISPLAY_NAME, "Reposts-log-${System.currentTimeMillis()}.txt")
            put(MediaStore.Downloads.MIME_TYPE, "text/plain")
        }
        val r = ctx.contentResolver
        val uri = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: error("insert")
        r.openOutputStream(uri)!!.use { it.write(text.toByteArray()) }
    }
}
