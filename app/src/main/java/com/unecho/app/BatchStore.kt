package com.unecho.app

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class BatchStore(context: Context) : SQLiteOpenHelper(context, DB_NAME, null, DB_VERSION) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE state (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
        db.execSQL("CREATE TABLE logs (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, stage TEXT NOT NULL, msg TEXT NOT NULL)")
        db.execSQL("CREATE TABLE history (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, summary TEXT NOT NULL)")
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        db.execSQL("DROP TABLE IF EXISTS state")
        db.execSQL("DROP TABLE IF EXISTS logs")
        db.execSQL("DROP TABLE IF EXISTS history")
        onCreate(db)
    }

    fun getState(key: String, defaultValue: String = "{}"): String {
        readableDatabase.rawQuery("SELECT value FROM state WHERE key = ?", arrayOf(key)).use { c ->
            return if (c.moveToFirst()) c.getString(0) else defaultValue
        }
    }

    fun setState(key: String, value: String) {
        val cv = ContentValues().apply {
            put("key", key)
            put("value", value)
        }
        writableDatabase.insertWithOnConflict("state", null, cv, SQLiteDatabase.CONFLICT_REPLACE)
    }

    fun deleteState(key: String) {
        writableDatabase.delete("state", "key = ?", arrayOf(key))
    }

    fun addLog(stage: String, msg: String) {
        val ts = SimpleDateFormat("HH:mm:ss", Locale.US).format(Date())
        val cv = ContentValues().apply {
            put("ts", ts)
            put("stage", stage)
            put("msg", msg)
        }
        val db = writableDatabase
        db.insert("logs", null, cv)
        db.execSQL("DELETE FROM logs WHERE id NOT IN (SELECT id FROM logs ORDER BY id DESC LIMIT 500)")
    }

    fun getLogsText(limit: Int = 200): String {
        val sb = StringBuilder()
        readableDatabase.rawQuery(
            "SELECT ts, stage, msg FROM logs ORDER BY id DESC LIMIT ?",
            arrayOf(limit.toString())
        ).use { c ->
            while (c.moveToNext()) {
                sb.append("[").append(c.getString(0)).append("] ")
                    .append(c.getString(1)).append(": ")
                    .append(c.getString(2)).append("\n")
            }
        }
        return if (sb.isEmpty()) "Sem logs ainda." else sb.toString()
    }

    fun addHistory(summaryJson: String) {
        val ts = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).format(Date())
        val cv = ContentValues().apply {
            put("ts", ts)
            put("summary", summaryJson)
        }
        val db = writableDatabase
        db.insert("history", null, cv)
        db.execSQL("DELETE FROM history WHERE id NOT IN (SELECT id FROM history ORDER BY id DESC LIMIT 100)")
    }

    fun getHistoryText(limit: Int = 30): String {
        val sb = StringBuilder()
        readableDatabase.rawQuery(
            "SELECT ts, summary FROM history ORDER BY id DESC LIMIT ?",
            arrayOf(limit.toString())
        ).use { c ->
            while (c.moveToNext()) {
                sb.append(c.getString(0)).append(" — ").append(c.getString(1)).append("\n")
            }
        }
        return if (sb.isEmpty()) "Nenhum lote concluído ainda." else sb.toString()
    }

    fun clearLogs() {
        writableDatabase.delete("logs", null, null)
    }

    companion object {
        private const val DB_NAME = "unecho.db"
        private const val DB_VERSION = 1
    }
}
