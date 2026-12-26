package com.birthdaysurprise.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.viewmodel.compose.viewModel
import com.birthdaysurprise.app.ui.BirthdayRoot
import com.birthdaysurprise.app.ui.BirthdayViewModel
import com.birthdaysurprise.app.ui.BirthdayViewModelFactory

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val repository = (application as BirthdayApp).repository
        setContent {
            val vm: BirthdayViewModel = viewModel(
                factory = BirthdayViewModelFactory(repository)
            )
            BirthdayRoot(viewModel = vm)
        }
    }
}
