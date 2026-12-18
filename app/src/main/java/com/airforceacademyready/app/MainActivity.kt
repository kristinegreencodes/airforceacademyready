package com.airforceacademyready.app

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.airforceacademyready.app.data.AppState
import com.airforceacademyready.app.ui.AppRoot
import com.airforceacademyready.app.ui.theme.AfaReadyTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        // Light status-bar icons over the navy headers; dark icons over the white bottom bar.
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
        )
        super.onCreate(savedInstanceState)
        val state = AppState(applicationContext)
        setContent {
            AfaReadyTheme {
                AppRoot(state)
            }
        }
    }
}
