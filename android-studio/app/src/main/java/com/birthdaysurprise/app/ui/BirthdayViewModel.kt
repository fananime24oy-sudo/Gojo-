package com.birthdaysurprise.app.ui

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.birthdaysurprise.app.data.BirthdayRepository
import com.birthdaysurprise.app.data.CardSpreadEntity
import com.birthdaysurprise.app.data.MemoryPhotoEntity
import com.birthdaysurprise.app.data.UserSettings
import com.birthdaysurprise.app.domain.BirthdayLogic
import com.birthdaysurprise.app.domain.BookFlipState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

enum class AppTab(val label: String) {
    WISH("Wish"),
    CARD("Card"),
    HEART("Heart"),
    SETTINGS("Settings")
}

data class BirthdayUiState(
    val settings: UserSettings = UserSettings(),
    val spreads: List<CardSpreadEntity> = emptyList(),
    val photos: List<MemoryPhotoEntity> = emptyList(),
    val activeTab: AppTab = AppTab.WISH,
    val bookState: BookFlipState = BookFlipState(isOpen = false, spreadIndex = 0),
    val replaySeed: Int = 0,
    val statusMessage: String? = null
)

class BirthdayViewModel(
    private val repository: BirthdayRepository
) : ViewModel() {

    private val activeTab = MutableStateFlow(AppTab.WISH)
    private val bookState = MutableStateFlow(BookFlipState(isOpen = false, spreadIndex = 0))
    private val replaySeed = MutableStateFlow(0)
    private val statusMessage = MutableStateFlow<String?>(null)

    private data class UiControls(
        val tab: AppTab,
        val book: BookFlipState,
        val seed: Int,
        val status: String?
    )

    private val controlsFlow = combine(
        activeTab,
        bookState,
        replaySeed,
        statusMessage
    ) { tab, book, seed, status ->
        UiControls(tab = tab, book = book, seed = seed, status = status)
    }

    val uiState: StateFlow<BirthdayUiState> = combine(
        repository.settings,
        repository.spreads,
        repository.photos,
        controlsFlow
    ) { settings, spreads, photos, controls ->
        val safeSpreadIdx = if (spreads.isEmpty()) 0 else controls.book.spreadIndex.coerceIn(0, spreads.lastIndex)
        BirthdayUiState(
            settings = settings,
            spreads = spreads,
            photos = photos,
            activeTab = controls.tab,
            bookState = controls.book.copy(spreadIndex = safeSpreadIdx),
            replaySeed = controls.seed,
            statusMessage = controls.status
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = BirthdayUiState()
    )

    fun selectTab(tab: AppTab) {
        activeTab.value = tab
    }

    fun replayWish() {
        replaySeed.value += 1
        activeTab.value = AppTab.WISH
    }

    fun openCard() {
        bookState.value = BookFlipState(isOpen = true, spreadIndex = 0)
        activeTab.value = AppTab.CARD
    }

    fun nextSpread() {
        val count = uiState.value.spreads.size
        bookState.value = BirthdayLogic.computeNextBookStep(bookState.value, count)
    }

    fun prevSpread() {
        bookState.value = BirthdayLogic.computePrevBookStep(bookState.value)
    }

    fun saveSettings(settings: UserSettings) {
        viewModelScope.launch {
            repository.saveSettings(settings)
            statusMessage.value = "Settings saved offline"
        }
    }

    fun addSpread(message: String, subtitle: String) {
        val trimmed = message.trim()
        if (trimmed.isEmpty()) return
        val accentHex = uiState.value.settings.accentTheme.primaryHex
        val order = uiState.value.spreads.size
        viewModelScope.launch {
            repository.addSpread(trimmed, subtitle.trim().ifEmpty { "Best friend wishes" }, accentHex, order)
            statusMessage.value = "Card page added"
        }
    }

    fun deleteSpread(id: Long) {
        viewModelScope.launch {
            repository.deleteSpread(id)
            statusMessage.value = "Card page removed"
        }
    }

    fun addPhoto(uri: Uri, caption: String) {
        val accentHex = uiState.value.settings.accentTheme.primaryHex
        val order = uiState.value.photos.size
        viewModelScope.launch {
            val ok = repository.addPhotoFromUri(uri, caption, accentHex, order)
            statusMessage.value = if (ok) "Photo saved offline" else "Could not load photo"
        }
    }

    fun updatePhotoCaption(id: Long, caption: String) {
        viewModelScope.launch {
            repository.updatePhotoCaption(id, caption)
            statusMessage.value = "Caption updated"
        }
    }

    fun deletePhoto(photo: MemoryPhotoEntity) {
        viewModelScope.launch {
            repository.deletePhoto(photo)
            statusMessage.value = "Memory removed"
        }
    }

    fun resetDefaults() {
        viewModelScope.launch {
            repository.resetAllDefaults()
            bookState.value = BookFlipState(isOpen = false, spreadIndex = 0)
            replaySeed.value += 1
            statusMessage.value = "Reset to defaults"
        }
    }

    fun clearStatusMessage() {
        statusMessage.value = null
    }
}

class BirthdayViewModelFactory(
    private val repository: BirthdayRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(BirthdayViewModel::class.java)) {
            return BirthdayViewModel(repository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class: ${modelClass.name}")
    }
}
