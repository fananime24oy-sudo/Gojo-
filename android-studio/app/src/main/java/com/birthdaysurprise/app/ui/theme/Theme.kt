package com.birthdaysurprise.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import com.birthdaysurprise.app.domain.AccentTheme
import com.birthdaysurprise.app.domain.ThemeMode

@Composable
fun BirthdayTheme(
    themeMode: ThemeMode,
    accentTheme: AccentTheme,
    content: @Composable () -> Unit
) {
    val darkTheme = when (themeMode) {
        ThemeMode.DARK -> true
        ThemeMode.LIGHT -> false
        ThemeMode.SYSTEM -> isSystemInDarkTheme()
    }

    val colorScheme = if (darkTheme) {
        darkColorScheme(
            primary = Color(accentTheme.primaryHex),
            onPrimary = Color(0xFF1A0D16),
            secondary = Color(accentTheme.secondaryHex),
            onSecondary = Color(0xFF21121D),
            background = Color(0xFF09070F),
            onBackground = Color(0xFFFFEEF4),
            surface = Color(0xFF151120),
            onSurface = Color(0xFFFFEEF4),
            surfaceVariant = Color(0xFF211B30),
            onSurfaceVariant = Color(0xFFD1C3D8),
            outline = Color(0xFF3E3552)
        )
    } else {
        lightColorScheme(
            primary = Color(accentTheme.lightPrimaryHex),
            onPrimary = Color(0xFFFFFFFF),
            secondary = Color(accentTheme.primaryHex),
            onSecondary = Color(0xFF2B1B24),
            background = Color(0xFFFFF8FA),
            onBackground = Color(0xFF2B1B24),
            surface = Color(0xFFFFFFFF),
            onSurface = Color(0xFF2B1B24),
            surfaceVariant = Color(0xFFFCEBF2),
            onSurfaceVariant = Color(0xFF634857),
            outline = Color(0xFFE5CDD7)
        )
    }

    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
