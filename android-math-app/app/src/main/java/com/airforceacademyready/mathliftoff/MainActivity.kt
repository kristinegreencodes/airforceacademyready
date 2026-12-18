package com.airforceacademyready.mathliftoff

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.util.Locale

/**
 * Shows the Math Lift-Off lessons (the same web app as the Windows version,
 * bundled in the APK's assets) in a full-screen WebView.
 *
 * Nothing is downloaded: every page, picture and font comes from the APK.
 * Progress is saved by the lessons themselves in the WebView's local storage.
 */
class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private var speech: Speech? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(PAGE_COLOR, PAGE_COLOR),
            navigationBarStyle = SystemBarStyle.light(PAGE_COLOR, PAGE_COLOR),
        )
        super.onCreate(savedInstanceState)

        // Serves the bundled lessons from a secure https:// address, so the
        // page can use local storage and load its scripts and fonts normally.
        val assets = WebViewAssetLoader.Builder()
            .setDomain(APP_HOST)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            setBackgroundColor(PAGE_COLOR)
            overScrollMode = WebView.OVER_SCROLL_NEVER
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                allowFileAccess = false
                allowContentAccess = false
                mediaPlaybackRequiresUserGesture = false
                // The lessons size their own text; ignore the system font scale
                // so the layouts made for phones do not overflow.
                textZoom = 100
                setSupportZoom(false)
            }
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest,
                ): WebResourceResponse? = assets.shouldInterceptRequest(request.url)

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest,
                ): Boolean {
                    if (request.url.host == APP_HOST) return false
                    openOutside(request.url)
                    return true
                }
            }
        }

        speech = Speech(this)
        webView.addJavascriptInterface(AndroidBridge(), "AndroidApp")

        val root = FrameLayout(this).apply {
            setBackgroundColor(PAGE_COLOR)
            addView(
                webView,
                FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT,
                ),
            )
        }
        // Keep the lessons clear of the status bar, the navigation bar, a
        // camera cut-out and the on-screen keyboard.
        ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                    WindowInsetsCompat.Type.displayCutout() or
                    WindowInsetsCompat.Type.ime(),
            )
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(root)

        // Back closes a dialog or leaves a lesson first; on the home screen it
        // closes the app as usual.
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(BACK_SCRIPT) { handled ->
                    if (handled != "true") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                        isEnabled = true
                    }
                }
            }
        })

        if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
            webView.loadUrl(START_URL)
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onPause() {
        speech?.stop()
        webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onDestroy() {
        speech?.shutdown()
        speech = null
        webView.removeJavascriptInterface("AndroidApp")
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.destroy()
        super.onDestroy()
    }

    private fun openOutside(uri: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: ActivityNotFoundException) {
            // No app can open it: stay on the lesson.
        }
    }

    /** What the lesson pages can call as `window.AndroidApp`. */
    private inner class AndroidBridge {
        @JavascriptInterface
        fun speak(text: String) {
            runOnUiThread { speech?.speak(text) }
        }

        @JavascriptInterface
        fun stopSpeaking() {
            runOnUiThread { speech?.stop() }
        }

        @JavascriptInterface
        fun canSpeak(): Boolean = speech?.ready == true
    }

    /** Reads questions aloud with the phone's own text-to-speech voice. */
    private class Speech(activity: ComponentActivity) : TextToSpeech.OnInitListener {
        private val tts = TextToSpeech(activity.applicationContext, this)

        @Volatile
        var ready = false
            private set
        private var waiting: String? = null

        override fun onInit(status: Int) {
            if (status != TextToSpeech.SUCCESS) return
            val result = tts.setLanguage(Locale.US)
            ready = result != TextToSpeech.LANG_MISSING_DATA &&
                result != TextToSpeech.LANG_NOT_SUPPORTED
            if (!ready) ready = tts.setLanguage(Locale.getDefault()) >= TextToSpeech.LANG_AVAILABLE
            tts.setSpeechRate(0.95f)
            waiting?.let { speak(it) }
            waiting = null
        }

        fun speak(text: String) {
            if (!ready) {
                waiting = text
                return
            }
            tts.speak(text.take(TextToSpeech.getMaxSpeechInputLength() - 1), TextToSpeech.QUEUE_FLUSH, null, "lesson")
        }

        fun stop() {
            waiting = null
            if (ready) tts.stop()
        }

        fun shutdown() {
            ready = false
            tts.stop()
            tts.shutdown()
        }
    }

    private companion object {
        const val APP_HOST = WebViewAssetLoader.DEFAULT_DOMAIN
        const val START_URL = "https://$APP_HOST/assets/index.html"
        const val BACK_SCRIPT = "window.__appBack ? window.__appBack() : false"
        val PAGE_COLOR = Color.rgb(0xFB, 0xFA, 0xF6)
    }
}
