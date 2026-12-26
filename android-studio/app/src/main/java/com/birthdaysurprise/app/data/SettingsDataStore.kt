package com.birthdaysurprise.app.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.birthdaysurprise.app.domain.AccentTheme
import com.birthdaysurprise.app.domain.BirthdayLogic
import com.birthdaysurprise.app.domain.ThemeMode
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.birthdayDataStore by preferencesDataStore(name = "birthday_settings")

data class UserSettings(
    val recipientName: String = BirthdayLogic.DEFAULT_RECIPIENT,
    val senderName: String = BirthdayLogic.DEFAULT_SENDER,
    val tagline: String = BirthdayLogic.DEFAULT_TAGLINE,
    val introLine1: String = BirthdayLogic.DEFAULT_INTRO_1,
    val introLine2: String = BirthdayLogic.DEFAULT_INTRO_2,
    val themeMode: ThemeMode = ThemeMode.DARK,
    val accentTheme: AccentTheme = AccentTheme.ROSE,
    val autoPlay: Boolean = true
)

class SettingsDataStore(private val context: Context) {
    private object Keys {
        val RECIPIENT_NAME = stringPreferencesKey("recipient_name")
        val SENDER_NAME = stringPreferencesKey("sender_name")
        val TAGLINE = stringPreferencesKey("tagline")
        val INTRO_1 = stringPreferencesKey("intro_line_1")
        val INTRO_2 = stringPreferencesKey("intro_line_2")
        val THEME_MODE = stringPreferencesKey("theme_mode")
        val ACCENT_THEME = stringPreferencesKey("accent_theme")
        val AUTO_PLAY = booleanPreferencesKey("auto_play")
    }

    val settingsFlow: Flow<UserSettings> = context.birthdayDataStore.data.map { prefs ->
        val rawThemeMode = prefs[Keys.THEME_MODE]
        val parsedMode = ThemeMode.entries.firstOrNull { it.name == rawThemeMode } ?: ThemeMode.DARK
        UserSettings(
            recipientName = BirthdayLogic.sanitizeName(prefs[Keys.RECIPIENT_NAME], BirthdayLogic.DEFAULT_RECIPIENT),
            senderName = BirthdayLogic.sanitizeName(prefs[Keys.SENDER_NAME], BirthdayLogic.DEFAULT_SENDER),
            tagline = BirthdayLogic.sanitizeText(prefs[Keys.TAGLINE], BirthdayLogic.DEFAULT_TAGLINE, 80),
            introLine1 = BirthdayLogic.sanitizeText(prefs[Keys.INTRO_1], BirthdayLogic.DEFAULT_INTRO_1, 18),
            introLine2 = BirthdayLogic.sanitizeText(prefs[Keys.INTRO_2], BirthdayLogic.DEFAULT_INTRO_2, 18),
            themeMode = parsedMode,
            accentTheme = AccentTheme.fromId(prefs[Keys.ACCENT_THEME]),
            autoPlay = prefs[Keys.AUTO_PLAY] ?: true
        )
    }

    suspend fun updateSettings(settings: UserSettings) {
        context.birthdayDataStore.edit { prefs ->
            prefs[Keys.RECIPIENT_NAME] = BirthdayLogic.sanitizeName(settings.recipientName, BirthdayLogic.DEFAULT_RECIPIENT)
            prefs[Keys.SENDER_NAME] = BirthdayLogic.sanitizeName(settings.senderName, BirthdayLogic.DEFAULT_SENDER)
            prefs[Keys.TAGLINE] = BirthdayLogic.sanitizeText(settings.tagline, BirthdayLogic.DEFAULT_TAGLINE, 80)
            prefs[Keys.INTRO_1] = BirthdayLogic.sanitizeText(settings.introLine1, BirthdayLogic.DEFAULT_INTRO_1, 18)
            prefs[Keys.INTRO_2] = BirthdayLogic.sanitizeText(settings.introLine2, BirthdayLogic.DEFAULT_INTRO_2, 18)
            prefs[Keys.THEME_MODE] = settings.themeMode.name
            prefs[Keys.ACCENT_THEME] = settings.accentTheme.id
            prefs[Keys.AUTO_PLAY] = settings.autoPlay
        }
    }

    suspend fun resetDefaults() {
        updateSettings(UserSettings())
    }
}
