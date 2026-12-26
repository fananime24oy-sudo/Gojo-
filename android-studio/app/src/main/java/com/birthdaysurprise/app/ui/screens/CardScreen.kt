package com.birthdaysurprise.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.birthdaysurprise.app.data.CardSpreadEntity
import com.birthdaysurprise.app.data.UserSettings
import com.birthdaysurprise.app.domain.BookFlipState

@Composable
fun CardScreen(
    settings: UserSettings,
    spreads: List<CardSpreadEntity>,
    bookState: BookFlipState,
    onNext: () -> Unit,
    onPrev: () -> Unit,
    onAddSpread: (String, String) -> Unit,
    onDeleteSpread: (Long) -> Unit,
    modifier: Modifier = Modifier
) {
    var showAddDialog by remember { mutableStateOf(false) }
    var draftMessage by remember { mutableStateOf("") }
    var draftSubtitle by remember { mutableStateOf("") }

    val accentColor = Color(settings.accentTheme.primaryHex)

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(20.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Birthday Card",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = if (bookState.isOpen && spreads.isNotEmpty()) {
                            "Page ${bookState.spreadIndex + 1} of ${spreads.size}"
                        } else {
                            "Tap the card cover to open"
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                IconButton(onClick = { showAddDialog = true }) {
                    Icon(
                        imageVector = Icons.Rounded.Add,
                        contentDescription = "Add card page",
                        tint = MaterialTheme.colorScheme.primary
                    )
                }
            }

            // Flip Card Body
            AnimatedContent(
                targetState = Pair(bookState.isOpen, bookState.spreadIndex),
                transitionSpec = {
                    val forward = targetState.second >= initialState.second
                    (slideInHorizontally(tween(340)) { if (forward) it / 3 else -it / 3 } + fadeIn(tween(300)))
                        .togetherWith(
                            slideOutHorizontally(tween(260)) { if (forward) -it / 3 else it / 3 } + fadeOut(tween(220))
                        )
                },
                label = "card_flip",
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .padding(vertical = 18.dp)
            ) { (isOpen, idx) ->
                if (!isOpen || spreads.isEmpty()) {
                    // Closed cream card cover
                    Card(
                        modifier = Modifier
                            .fillMaxSize()
                            .clickable(onClick = onNext),
                        shape = RoundedCornerShape(28.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF8F2)),
                        elevation = CardDefaults.cardElevation(defaultElevation = 10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color(0xFFFFFBF7), Color(0xFFFCEEE6))
                                    )
                                )
                                .padding(28.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Surface(
                                    color = accentColor.copy(alpha = 0.22f),
                                    shape = RoundedCornerShape(999.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Favorite,
                                        contentDescription = null,
                                        tint = Color(settings.accentTheme.lightPrimaryHex),
                                        modifier = Modifier
                                            .padding(20.dp)
                                            .size(48.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.height(24.dp))
                                Text(
                                    text = "For ${settings.recipientName}",
                                    fontSize = 34.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF2B1B24),
                                    textAlign = TextAlign.Center
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = "Best Friend Edition",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = Color(0xFF7D5868)
                                )
                                Spacer(modifier = Modifier.height(28.dp))
                                Text(
                                    text = "Tap anywhere to open",
                                    style = MaterialTheme.typography.labelLarge,
                                    color = Color(settings.accentTheme.lightPrimaryHex)
                                )
                            }
                        }
                    }
                } else {
                    val spread = spreads.getOrElse(idx) { spreads.first() }
                    Card(
                        modifier = Modifier.fillMaxSize(),
                        shape = RoundedCornerShape(28.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFFFFBF6)),
                        elevation = CardDefaults.cardElevation(defaultElevation = 10.dp)
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(26.dp),
                            verticalArrangement = Arrangement.SpaceBetween,
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Surface(
                                    color = Color(spread.tintHex).copy(alpha = 0.22f),
                                    shape = RoundedCornerShape(999.dp)
                                ) {
                                    Text(
                                        text = "Page ${idx + 1}",
                                        color = Color(0xFF3E2430),
                                        style = MaterialTheme.typography.labelMedium,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp)
                                    )
                                }
                                if (spreads.size > 1) {
                                    IconButton(onClick = { onDeleteSpread(spread.id) }) {
                                        Icon(
                                            imageVector = Icons.Rounded.Delete,
                                            contentDescription = "Delete page",
                                            tint = Color(0xFF8C6272)
                                        )
                                    }
                                }
                            }

                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier.padding(horizontal = 8.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Favorite,
                                    contentDescription = null,
                                    tint = Color(spread.tintHex),
                                    modifier = Modifier.size(34.dp)
                                )
                                Spacer(modifier = Modifier.height(16.dp))
                                Text(
                                    text = spread.message,
                                    fontSize = 28.sp,
                                    lineHeight = 36.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF2B1B24),
                                    textAlign = TextAlign.Center
                                )
                                Spacer(modifier = Modifier.height(14.dp))
                                Text(
                                    text = spread.subtitle,
                                    style = MaterialTheme.typography.bodyLarge,
                                    color = Color(0xFF6B4C5A),
                                    textAlign = TextAlign.Center
                                )
                            }

                            Text(
                                text = "— ${settings.senderName}",
                                style = MaterialTheme.typography.labelLarge,
                                color = Color(0xFF8A6070)
                            )
                        }
                    }
                }
            }

            // Prev / Next Controls
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedButton(
                    onClick = onPrev,
                    enabled = bookState.isOpen,
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(999.dp)
                ) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.size(6.dp))
                    Text(if (bookState.isOpen && bookState.spreadIndex == 0) "Cover" else "Prev")
                }

                Button(
                    onClick = onNext,
                    enabled = !bookState.isOpen || bookState.spreadIndex < spreads.lastIndex,
                    modifier = Modifier.weight(1f),
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                    shape = RoundedCornerShape(999.dp)
                ) {
                    Text(if (!bookState.isOpen) "Open Card" else "Next")
                    Spacer(modifier = Modifier.size(6.dp))
                    Icon(Icons.AutoMirrored.Rounded.ArrowForward, contentDescription = null, modifier = Modifier.size(18.dp))
                }
            }
        }
    }

    if (showAddDialog) {
        AlertDialog(
            onDismissRequest = { showAddDialog = false },
            title = { Text("Add Birthday Card Page") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = draftMessage,
                        onValueChange = { draftMessage = it },
                        label = { Text("Headline wish") },
                        placeholder = { Text("Happy birthday best friend!") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = draftSubtitle,
                        onValueChange = { draftSubtitle = it },
                        label = { Text("Personal note") },
                        placeholder = { Text("Write a memory or wish...") },
                        minLines = 2,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (draftMessage.isNotBlank()) {
                            onAddSpread(draftMessage, draftSubtitle)
                            draftMessage = ""
                            draftSubtitle = ""
                            showAddDialog = false
                        }
                    }
                ) {
                    Text("Save Page")
                }
            },
            dismissButton = {
                TextButton(onClick = { showAddDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}
