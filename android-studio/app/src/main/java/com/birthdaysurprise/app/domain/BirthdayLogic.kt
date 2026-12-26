package com.birthdaysurprise.app.domain

import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.pow
import kotlin.math.sin

enum class ThemeMode(val label: String) {
    SYSTEM("System"),
    LIGHT("Light"),
    DARK("Dark")
}

enum class AccentTheme(
    val id: String,
    val label: String,
    val primaryHex: Long,
    val secondaryHex: Long,
    val lightPrimaryHex: Long,
    val softGlowHex: Long
) {
    ROSE(
        id = "rose",
        label = "Rose Pink",
        primaryHex = 0xFFF27EB0,
        secondaryHex = 0xFFFFC4DE,
        lightPrimaryHex = 0xFFC93A78,
        softGlowHex = 0xFFEB98BE
    ),
    GOLD(
        id = "gold",
        label = "Champagne Gold",
        primaryHex = 0xFFEBC078,
        secondaryHex = 0xFFFFE7B8,
        lightPrimaryHex = 0xFF9E6B1E,
        softGlowHex = 0xFFEBD09A
    ),
    LAVENDER(
        id = "lavender",
        label = "Soft Lavender",
        primaryHex = 0xFFB896F2,
        secondaryHex = 0xFFE0D1FF,
        lightPrimaryHex = 0xFF6A45B5,
        softGlowHex = 0xFFCEB7F7
    ),
    CORAL(
        id = "coral",
        label = "Warm Coral",
        primaryHex = 0xFFF29682,
        secondaryHex = 0xFFFFCFC2,
        lightPrimaryHex = 0xFFC4523B,
        softGlowHex = 0xFFF2B3A4
    );

    companion object {
        fun fromId(value: String?): AccentTheme =
            entries.firstOrNull { it.id == value } ?: ROSE
    }
}

data class SequenceStep(
    val text: String,
    val durationMs: Long,
    val isHeart: Boolean = false
)

data class HeartSlot(
    val index: Int,
    /** Normalized X offset in [-1.0, 1.0] */
    val nx: Float,
    /** Normalized Y offset in [-1.0, 1.0] */
    val ny: Float
)

data class BookFlipState(
    val isOpen: Boolean,
    val spreadIndex: Int
)

object BirthdayLogic {
    const val DEFAULT_RECIPIENT = "Sonu"
    const val DEFAULT_SENDER = "Your best friend"
    const val DEFAULT_TAGLINE = "Celebrate Your Best Friend"
    const val DEFAULT_INTRO_1 = "Happy"
    const val DEFAULT_INTRO_2 = "Birthday"
    const val HEART_SYMBOL = "♥"

    fun sanitizeName(raw: String?, fallback: String = DEFAULT_RECIPIENT): String {
        val cleaned = raw.orEmpty()
            .replace(Regex("\\s+"), " ")
            .trim()
            .take(28)
        return cleaned.ifEmpty { fallback }
    }

    fun sanitizeText(raw: String?, fallback: String, maxLen: Int = 140): String {
        val cleaned = raw.orEmpty()
            .replace(Regex("\\s+"), " ")
            .trim()
            .take(maxLen)
        return cleaned.ifEmpty { fallback }
    }

    fun buildSequenceTimeline(
        recipientName: String,
        introLine1: String = DEFAULT_INTRO_1,
        introLine2: String = DEFAULT_INTRO_2
    ): List<SequenceStep> {
        val safeName = sanitizeName(recipientName, DEFAULT_RECIPIENT)
        val word1 = sanitizeText(introLine1, DEFAULT_INTRO_1, 18)
        val word2 = sanitizeText(introLine2, DEFAULT_INTRO_2, 18)
        return listOf(
            SequenceStep(text = "3", durationMs = 900L),
            SequenceStep(text = "2", durationMs = 900L),
            SequenceStep(text = "1", durationMs = 900L),
            SequenceStep(text = word1, durationMs = 1250L),
            SequenceStep(text = word2, durationMs = 1250L),
            SequenceStep(text = safeName, durationMs = 1550L),
            SequenceStep(text = HEART_SYMBOL, durationMs = 1500L, isHeart = true)
        )
    }

    /**
     * Generates evenly spaced points along a smooth parametric heart curve
     * using cumulative arc-length resampling so photo tiles never bunch at the cleft or tip.
     */
    fun generateHeartCollagePoints(count: Int = 16): List<HeartSlot> {
        val safeCount = count.coerceIn(1, 32)
        val samples = 720
        val xs = DoubleArray(samples + 1)
        val ys = DoubleArray(samples + 1)
        val cumLen = DoubleArray(samples + 1)

        var maxAbsX = 0.001
        var maxAbsY = 0.001
        var minY = Double.MAX_VALUE
        var maxY = -Double.MAX_VALUE

        for (i in 0..samples) {
            val t = (i.toDouble() / samples) * (Math.PI * 2.0)
            val x = 16.0 * sin(t).pow(3.0)
            val y = -(13.0 * cos(t) - 5.0 * cos(2.0 * t) - 2.0 * cos(3.0 * t) - cos(4.0 * t))
            xs[i] = x
            ys[i] = y
            if (kotlin.math.abs(x) > maxAbsX) maxAbsX = kotlin.math.abs(x)
            if (y < minY) minY = y
            if (y > maxY) maxY = y
        }

        val midY = (minY + maxY) * 0.5
        for (i in 0..samples) {
            ys[i] = ys[i] - midY
            if (kotlin.math.abs(ys[i]) > maxAbsY) maxAbsY = kotlin.math.abs(ys[i])
        }

        cumLen[0] = 0.0
        for (i in 1..samples) {
            cumLen[i] = cumLen[i - 1] + hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1])
        }
        val totalLen = cumLen[samples]
        val result = ArrayList<HeartSlot>(safeCount)

        for (k in 0 until safeCount) {
            val target = (k.toDouble() / safeCount) * totalLen
            var idx = 1
            while (idx < samples && cumLen[idx] < target) {
                idx++
            }
            val segLen = (cumLen[idx] - cumLen[idx - 1]).coerceAtLeast(1e-6)
            val frac = ((target - cumLen[idx - 1]) / segLen).coerceIn(0.0, 1.0)
            val x = xs[idx - 1] + (xs[idx] - xs[idx - 1]) * frac
            val y = ys[idx - 1] + (ys[idx] - ys[idx - 1]) * frac
            result.add(
                HeartSlot(
                    index = k,
                    nx = (x / maxAbsX).toFloat().coerceIn(-1f, 1f),
                    ny = (y / maxAbsY).toFloat().coerceIn(-1f, 1f)
                )
            )
        }
        return result
    }

    fun computeNextBookStep(current: BookFlipState, spreadCount: Int): BookFlipState {
        if (spreadCount <= 0) return BookFlipState(isOpen = false, spreadIndex = 0)
        if (!current.isOpen) return BookFlipState(isOpen = true, spreadIndex = 0)
        return if (current.spreadIndex < spreadCount - 1) {
            BookFlipState(isOpen = true, spreadIndex = current.spreadIndex + 1)
        } else {
            current
        }
    }

    fun computePrevBookStep(current: BookFlipState): BookFlipState {
        if (!current.isOpen) return current
        return if (current.spreadIndex > 0) {
            BookFlipState(isOpen = true, spreadIndex = current.spreadIndex - 1)
        } else {
            BookFlipState(isOpen = false, spreadIndex = 0)
        }
    }

    fun buildShareSummary(recipientName: String, senderName: String, tagline: String): String {
        val name = sanitizeName(recipientName, DEFAULT_RECIPIENT)
        val sender = sanitizeName(senderName, DEFAULT_SENDER)
        val tag = sanitizeText(tagline, DEFAULT_TAGLINE, 80)
        return "Happy Birthday $name! $tag — from $sender."
    }
}
