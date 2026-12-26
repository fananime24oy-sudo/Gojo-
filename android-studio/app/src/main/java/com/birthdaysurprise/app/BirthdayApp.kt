package com.birthdaysurprise.app

import android.app.Application
import com.birthdaysurprise.app.data.BirthdayDatabase
import com.birthdaysurprise.app.data.BirthdayRepository
import com.birthdaysurprise.app.data.SettingsDataStore

class BirthdayApp : Application() {
    val repository: BirthdayRepository by lazy {
        val db = BirthdayDatabase.getInstance(this)
        val settings = SettingsDataStore(this)
        BirthdayRepository(this, db, settings)
    }
}
