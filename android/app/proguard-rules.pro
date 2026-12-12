# WebView köprüsü: site bu metotları adıyla çağırır
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
