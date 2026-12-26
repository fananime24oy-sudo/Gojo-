package com.birthdaysurprise.app.data

import android.content.Context
import android.net.Uri
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import java.io.File

class BirthdayRepository(
    private val context: Context,
    private val database: BirthdayDatabase,
    private val settingsStore: SettingsDataStore
) {
    val settings: Flow<UserSettings> = settingsStore.settingsFlow
    val spreads: Flow<List<CardSpreadEntity>> = database.cardSpreadDao().observeAll()
    val photos: Flow<List<MemoryPhotoEntity>> = database.memoryPhotoDao().observeAll()

    suspend fun saveSettings(settings: UserSettings) {
        settingsStore.updateSettings(settings)
    }

    suspend fun addSpread(message: String, subtitle: String, tintHex: Long, sortOrder: Int) {
        database.cardSpreadDao().insert(
            CardSpreadEntity(
                message = message.trim(),
                subtitle = subtitle.trim(),
                tintHex = tintHex,
                sortOrder = sortOrder
            )
        )
    }

    suspend fun deleteSpread(id: Long) {
        database.cardSpreadDao().deleteById(id)
    }

    suspend fun addPhotoFromUri(uri: Uri, caption: String, tintHex: Long, sortOrder: Int): Boolean =
        withContext(Dispatchers.IO) {
            try {
                val photosDir = File(context.filesDir, "memories").apply { mkdirs() }
                val targetFile = File(photosDir, "mem_${System.currentTimeMillis()}.jpg")
                val input = context.contentResolver.openInputStream(uri) ?: return@withContext false
                input.use { src ->
                    targetFile.outputStream().use { dst ->
                        src.copyTo(dst)
                    }
                }
                database.memoryPhotoDao().insert(
                    MemoryPhotoEntity(
                        caption = caption.trim().ifEmpty { "Birthday Memory" },
                        localPath = targetFile.absolutePath,
                        fallbackTintHex = tintHex,
                        sortOrder = sortOrder
                    )
                )
                true
            } catch (_: Exception) {
                false
            }
        }

    suspend fun updatePhotoCaption(id: Long, caption: String) {
        database.memoryPhotoDao().updateCaption(id, caption.trim().ifEmpty { "Birthday Memory" })
    }

    suspend fun deletePhoto(photo: MemoryPhotoEntity) {
        withContext(Dispatchers.IO) {
            if (photo.localPath.isNotEmpty()) {
                val file = File(photo.localPath)
                if (file.exists()) {
                    file.delete()
                }
            }
            database.memoryPhotoDao().deleteById(photo.id)
        }
    }

    suspend fun resetAllDefaults() {
        withContext(Dispatchers.IO) {
            val photosDir = File(context.filesDir, "memories")
            if (photosDir.exists()) {
                photosDir.deleteRecursively()
            }
            database.cardSpreadDao().deleteAll()
            database.memoryPhotoDao().deleteAll()
            database.cardSpreadDao().insertAll(BirthdayDatabase.DEFAULT_SPREADS)
            database.memoryPhotoDao().insertAll(BirthdayDatabase.DEFAULT_PHOTOS)
            settingsStore.resetDefaults()
        }
    }
}
