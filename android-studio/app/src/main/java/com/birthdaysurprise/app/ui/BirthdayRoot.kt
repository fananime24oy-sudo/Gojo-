package com.birthdaysurprise.app.ui

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CardGiftcard
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.birthdaysurprise.app.ui.screens.CardScreen
import com.birthdaysurprise.app.ui.screens.CollageScreen
import com.birthdaysurprise.app.ui.screens.SettingsScreen
import com.birthdaysurprise.app.ui.screens.WishScreen
import com.birthdaysurprise.app.ui.theme.BirthdayTheme

@Composable
fun BirthdayRoot(viewModel: BirthdayViewModel) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(state.statusMessage) {
        val msg = state.statusMessage
        if (msg != null) {
            snackbarHostState.showSnackbar(msg)
            viewModel.clearStatusMessage()
        }
    }

    BirthdayTheme(
        themeMode = state.settings.themeMode,
        accentTheme = state.settings.accentTheme
    ) {
        Scaffold(
            snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
            bottomBar = {
                NavigationBar {
                    AppTab.entries.forEach { tab ->
                        val icon = when (tab) {
                            AppTab.WISH -> Icons.Rounded.AutoAwesome
                            AppTab.CARD -> Icons.Rounded.CardGiftcard
                            AppTab.HEART -> Icons.Rounded.Favorite
                            AppTab.SETTINGS -> Icons.Rounded.Tune
                        }
                        NavigationBarItem(
                            selected = state.activeTab == tab,
                            onClick = { viewModel.selectTab(tab) },
                            icon = { Icon(imageVector = icon, contentDescription = tab.label) },
                            label = { Text(tab.label) }
                        )
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                when (state.activeTab) {
                    AppTab.WISH -> WishScreen(
                        settings = state.settings,
                        replaySeed = state.replaySeed,
                        onOpenCard = { viewModel.openCard() },
                        onReplay = { viewModel.replayWish() }
                    )

                    AppTab.CARD -> CardScreen(
                        settings = state.settings,
                        spreads = state.spreads,
                        bookState = state.bookState,
                        onNext = { viewModel.nextSpread() },
                        onPrev = { viewModel.prevSpread() },
                        onAddSpread = { msg, sub -> viewModel.addSpread(msg, sub) },
                        onDeleteSpread = { id -> viewModel.deleteSpread(id) }
                    )

                    AppTab.HEART -> CollageScreen(
                        settings = state.settings,
                        photos = state.photos,
                        onAddPhoto = { uri, caption -> viewModel.addPhoto(uri, caption) },
                        onUpdateCaption = { id, caption -> viewModel.updatePhotoCaption(id, caption) },
                        onDeletePhoto = { photo -> viewModel.deletePhoto(photo) }
                    )

                    AppTab.SETTINGS -> SettingsScreen(
                        settings = state.settings,
                        onSave = { viewModel.saveSettings(it) },
                        onResetDefaults = { viewModel.resetDefaults() }
                    )
                }
            }
        }
    }
}
