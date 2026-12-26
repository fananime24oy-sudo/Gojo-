package com.birthdaysurprise.app.ui.screens

import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CardGiftcard
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.birthdaysurprise.app.data.UserSettings
import com.birthdaysurprise.app.domain.BirthdayLogic
import kotlinx.coroutines.delay
import kotlin.math.sin
import kotlin.random.Random

@Composable
fun WishScreen(
    settings: UserSettings,
    replaySeed: Int,
    onOpenCard: () -> Unit,
    onReplay: () -> Unit,
    modifier: Modifier = Modifier
) {
    val timeline = remember(settings.recipientName, settings.introLine1, settings.introLine2) {
        BirthdayLogic.buildSequenceTimeline(
            recipientName = settings.recipientName,
            introLine1 = settings.introLine1,
            introLine2 = settings.introLine2
        )
    }

    var stepIndex by remember(replaySeed, timeline) { mutableIntStateOf(0) }
    var showCatFinale by remember(replaySeed, timeline) { mutableIntStateOf(0) }
    var timeSeconds by remember { mutableFloatStateOf(0f) }

    val rainColumns = remember(replaySeed) {
        val rng = Random(42 + replaySeed)
        List(30) { idx ->
            Triple(
                idx / 30f,
                rng.nextFloat(),
                0.20f + rng.nextFloat() * 0.32f
            )
        }
    }

    // Continuous smooth animation clock for dense pink Matrix rain & floating sparkles
    LaunchedEffect(Unit) {
        var lastNanos = 0L
        while (true) {
            withFrameNanos { now ->
                if (lastNanos != 0L) {
                    val dt = ((now - lastNanos) / 1_000_000_000f).coerceAtMost(0.05f)
                    timeSeconds += dt
                }
                lastNanos = now
            }
        }
    }

    // Step through 3 -> 2 -> 1 -> Happy -> Birthday -> Name -> Heart -> Cat finale
    LaunchedEffect(replaySeed, timeline, settings.autoPlay) {
        stepIndex = 0
        showCatFinale = 0
        if (settings.autoPlay) {
            for (i in timeline.indices) {
                stepIndex = i
                delay(timeline[i].durationMs)
            }
            showCatFinale = 1
        }
    }

    val accentColor = Color(settings.accentTheme.primaryHex)
    val accentSoft = Color(settings.accentTheme.secondaryHex)
    val textPaint = remember {
        Paint(Paint.ANTI_ALIAS_FLAG).apply {
            typeface = Typeface.MONOSPACE
            textAlign = Paint.Align.CENTER
        }
    }

    val matrixGlyphs = remember { "HAPPYBIRTHDAY★♥✿01" }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color(0xFF06040A), Color(0xFF120A1B), Color(0xFF08060D))
                )
            )
    ) {
        // Dense dual-stream pink Matrix rain + soft bokeh glow
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height
            textPaint.textSize = (w / 24f).coerceIn(24f, 44f)

            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(accentColor.copy(alpha = 0.22f), Color.Transparent),
                    center = Offset(w * 0.5f, h * 0.44f),
                    radius = w * 0.65f
                ),
                radius = w * 0.65f,
                center = Offset(w * 0.5f, h * 0.44f)
            )

            drawIntoCanvas { canvas ->
                rainColumns.forEachIndexed { colIdx, (xFrac, offset, speed) ->
                    val x = (xFrac + 0.016f) * w
                    // Primary stream
                    val headY = (((timeSeconds * speed + offset) % 1.35f) - 0.15f) * h
                    for (trail in 0..5) {
                        val y = headY - trail * (textPaint.textSize * 1.15f)
                        if (y < -40f || y > h + 40f) continue
                        val alpha = ((1f - trail / 6f) * 0.45f).coerceIn(0f, 1f)
                        val glyphIdx = ((colIdx * 7 + trail + (timeSeconds * 4f).toInt()) % matrixGlyphs.length + matrixGlyphs.length) % matrixGlyphs.length
                        textPaint.color = if (trail == 0) {
                            accentSoft.copy(alpha = (alpha + 0.2f).coerceAtMost(0.75f)).toArgb()
                        } else {
                            accentColor.copy(alpha = alpha).toArgb()
                        }
                        canvas.nativeCanvas.drawText(
                            matrixGlyphs[glyphIdx].toString(),
                            x,
                            y,
                            textPaint
                        )
                    }
                    // Secondary staggered stream for dense rain feel
                    val headY2 = (((timeSeconds * (speed * 0.78f) + offset + 0.52f) % 1.35f) - 0.15f) * h
                    for (trail in 0..3) {
                        val y = headY2 - trail * (textPaint.textSize * 1.12f)
                        if (y < -40f || y > h + 40f) continue
                        val alpha = ((1f - trail / 4f) * 0.25f).coerceIn(0f, 1f)
                        val glyphIdx = ((colIdx * 3 + trail + (timeSeconds * 3f).toInt()) % matrixGlyphs.length + matrixGlyphs.length) % matrixGlyphs.length
                        textPaint.color = accentColor.copy(alpha = alpha).toArgb()
                        canvas.nativeCanvas.drawText(
                            matrixGlyphs[glyphIdx].toString(),
                            x,
                            y,
                            textPaint
                        )
                    }
                }
            }

            // Gentle twinkling stars
            for (s in 0..24) {
                val sx = ((s * 73 % 100) / 100f) * w
                val sy = ((s * 41 % 100) / 100f) * h
                val twinkle = (0.35f + 0.45f * sin(timeSeconds * 2.2f + s)).coerceIn(0.1f, 0.9f)
                drawCircle(
                    color = accentSoft.copy(alpha = twinkle * 0.6f),
                    radius = if (s % 3 == 0) 3.5f else 2f,
                    center = Offset(sx, sy)
                )
            }
        }

        // Foreground Stage Content
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp, vertical = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Subtle Brand Tagline Top
            Surface(
                color = Color(0x99120D1C),
                shape = RoundedCornerShape(999.dp)
            ) {
                Text(
                    text = settings.tagline,
                    color = accentSoft,
                    style = MaterialTheme.typography.labelMedium,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 7.dp)
                )
            }

            // Center Reveal: Countdown Words OR Birthday Cat Finale
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                contentAlignment = Alignment.Center
            ) {
                if (showCatFinale == 0) {
                    val step = timeline.getOrElse(stepIndex) { timeline.first() }
                    AnimatedContent(
                        targetState = step,
                        transitionSpec = {
                            (fadeIn(tween(340)) + scaleIn(tween(380), initialScale = 0.86f))
                                .togetherWith(fadeOut(tween(240)))
                        },
                        label = "wish_sequence"
                    ) { activeStep ->
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = activeStep.text,
                                fontSize = if (activeStep.isHeart) 110.sp else if (activeStep.text.length <= 2) 108.sp else 54.sp,
                                lineHeight = 62.sp,
                                fontWeight = FontWeight.Bold,
                                color = accentSoft,
                                textAlign = TextAlign.Center
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = "For ${settings.recipientName}",
                                color = Color.White.copy(alpha = 0.7f),
                                style = MaterialTheme.typography.bodyMedium
                            )
                        }
                    }
                } else {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Text(
                            text = "HAPPY BIRTHDAY",
                            fontSize = 26.sp,
                            fontWeight = FontWeight.ExtraBold,
                            letterSpacing = 3.sp,
                            color = accentSoft
                        )
                        Text(
                            text = settings.recipientName,
                            fontSize = 36.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        BirthdayCatIllustration(
                            accentColor = accentColor,
                            bobOffset = sin(timeSeconds * 3.8f) * 6f
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = "Best friend edition • From ${settings.senderName}",
                            color = Color.White.copy(alpha = 0.75f),
                            style = MaterialTheme.typography.bodySmall,
                            textAlign = TextAlign.Center
                        )
                    }
                }
            }

            // Bottom Actions
            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedButton(
                    onClick = onReplay,
                    shape = RoundedCornerShape(999.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Refresh,
                        contentDescription = null,
                        tint = accentSoft,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.size(6.dp))
                    Text("Replay", color = Color.White)
                }

                Button(
                    onClick = onOpenCard,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = accentColor,
                        contentColor = Color(0xFF1A0D16)
                    ),
                    shape = RoundedCornerShape(999.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.CardGiftcard,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.size(6.dp))
                    Text("Open Card", fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun BirthdayCatIllustration(
    accentColor: Color,
    bobOffset: Float
) {
    Canvas(modifier = Modifier.size(190.dp)) {
        val cx = size.width / 2f
        val cy = size.height / 2f + bobOffset

        // Party hat
        val hatPath = Path().apply {
            moveTo(cx, cy - 82f)
            lineTo(cx - 24f, cy - 38f)
            lineTo(cx + 24f, cy - 38f)
            close()
        }
        drawPath(path = hatPath, color = accentColor)
        drawCircle(color = Color(0xFFFFE5A8), radius = 8f, center = Offset(cx, cy - 84f))

        // Cat ears
        val leftEar = Path().apply {
            moveTo(cx - 38f, cy - 16f)
            lineTo(cx - 26f, cy - 52f)
            lineTo(cx - 8f, cy - 28f)
            close()
        }
        val rightEar = Path().apply {
            moveTo(cx + 38f, cy - 16f)
            lineTo(cx + 26f, cy - 52f)
            lineTo(cx + 8f, cy - 28f)
            close()
        }
        drawPath(path = leftEar, color = Color(0xFFFFF5FA))
        drawPath(path = rightEar, color = Color(0xFFFFF5FA))

        // Body & Head
        drawRoundRect(
            color = Color(0xFFFFF5FA),
            topLeft = Offset(cx - 42f, cy + 8f),
            size = Size(84f, 68f),
            cornerRadius = CornerRadius(32f, 32f)
        )
        drawCircle(color = Color(0xFFFFF5FA), radius = 42f, center = Offset(cx, cy - 8f))

        // Eyes & blush
        drawCircle(color = Color(0xFF281726), radius = 5.5f, center = Offset(cx - 15f, cy - 12f))
        drawCircle(color = Color(0xFF281726), radius = 5.5f, center = Offset(cx + 15f, cy - 12f))
        drawCircle(color = accentColor.copy(alpha = 0.5f), radius = 8f, center = Offset(cx - 24f, cy + 1f))
        drawCircle(color = accentColor.copy(alpha = 0.5f), radius = 8f, center = Offset(cx + 24f, cy + 1f))

        // Cute nose
        drawCircle(color = accentColor, radius = 4f, center = Offset(cx, cy - 2f))

        // Mini Acoustic Guitar across body
        drawLine(
            color = Color(0xFFD69A61),
            start = Offset(cx - 10f, cy + 38f),
            end = Offset(cx + 58f, cy + 12f),
            strokeWidth = 10f
        )
        drawCircle(color = Color(0xFFE0A76E), radius = 22f, center = Offset(cx - 12f, cy + 40f))
        drawCircle(color = Color(0xFFD1935A), radius = 16f, center = Offset(cx + 10f, cy + 30f))
        drawCircle(color = Color(0xFF472C1E), radius = 7f, center = Offset(cx - 6f, cy + 37f))
    }
}
