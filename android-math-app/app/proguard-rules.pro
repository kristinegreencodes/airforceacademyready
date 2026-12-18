# Keep the methods the lesson pages call through window.AndroidApp.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
