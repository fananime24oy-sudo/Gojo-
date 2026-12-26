package com.birthdaysurprise.app.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.launch

@Entity(tableName = "card_spreads")
data class CardSpreadEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val message: String,
    val subtitle: String,
    val tintHex: Long,
    val sortOrder: Int = 0
)

@Entity(tableName = "memory_photos")
data class MemoryPhotoEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val caption: String,
    val localPath: String = "",
    val fallbackTintHex: Long = 0xFFF27EB0,
    val sortOrder: Int = 0
)

@Dao
interface CardSpreadDao {
    @Query("SELECT * FROM card_spreads ORDER BY sortOrder ASC, id ASC")
    fun observeAll(): Flow<List<CardSpreadEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(spread: CardSpreadEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(spreads: List<CardSpreadEntity>)

    @Query("DELETE FROM card_spreads WHERE id = :id")
    suspend fun deleteById(id: Long)

    @Query("DELETE FROM card_spreads")
    suspend fun deleteAll()
}

@Dao
interface MemoryPhotoDao {
    @Query("SELECT * FROM memory_photos ORDER BY sortOrder ASC, id ASC")
    fun observeAll(): Flow<List<MemoryPhotoEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(photo: MemoryPhotoEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(photos: List<MemoryPhotoEntity>)

    @Query("UPDATE memory_photos SET caption = :caption WHERE id = :id")
    suspend fun updateCaption(id: Long, caption: String)

    @Query("DELETE FROM memory_photos WHERE id = :id")
    suspend fun deleteById(id: Long)

    @Query("DELETE FROM memory_photos")
    suspend fun deleteAll()
}

@Database(
    entities = [CardSpreadEntity::class, MemoryPhotoEntity::class],
    version = 1,
    exportSchema = false
)
abstract class BirthdayDatabase : RoomDatabase() {
    abstract fun cardSpreadDao(): CardSpreadDao
    abstract fun memoryPhotoDao(): MemoryPhotoDao

    companion object {
        val DEFAULT_SPREADS = listOf(
            CardSpreadEntity(
                message = "Happy birthday best friend!",
                subtitle = "Wishing you endless laughter, cozy days, and unforgettable wins this year.",
                tintHex = 0xFFF27EB0,
                sortOrder = 0
            ),
            CardSpreadEntity(
                message = "Thanks for always having my back.",
                subtitle = "Every late-night talk and random adventure is better with you around.",
                tintHex = 0xFFEBC078,
                sortOrder = 1
            ),
            CardSpreadEntity(
                message = "Here is to our next chapter.",
                subtitle = "More playlists, more road trips, and more memories to add right here.",
                tintHex = 0xFFB896F2,
                sortOrder = 2
            )
        )

        val DEFAULT_PHOTOS = listOf(
            MemoryPhotoEntity(caption = "Best Friend Glow", localPath = "", fallbackTintHex = 0xFFF27EB0, sortOrder = 0),
            MemoryPhotoEntity(caption = "Golden Hour Laughs", localPath = "", fallbackTintHex = 0xFFEBC078, sortOrder = 1),
            MemoryPhotoEntity(caption = "Late Night Talks", localPath = "", fallbackTintHex = 0xFFB896F2, sortOrder = 2),
            MemoryPhotoEntity(caption = "Always Smiling", localPath = "", fallbackTintHex = 0xFFF29682, sortOrder = 3)
        )

        @Volatile
        private var INSTANCE: BirthdayDatabase? = null

        fun getInstance(context: Context): BirthdayDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    BirthdayDatabase::class.java,
                    "birthday_surprise.db"
                )
                    .addCallback(object : Callback() {
                        override fun onCreate(db: SupportSQLiteDatabase) {
                            super.onCreate(db)
                            CoroutineScope(Dispatchers.IO).launch {
                                val built = INSTANCE ?: return@launch
                                built.cardSpreadDao().insertAll(DEFAULT_SPREADS)
                                built.memoryPhotoDao().insertAll(DEFAULT_PHOTOS)
                            }
                        }
                    })
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
