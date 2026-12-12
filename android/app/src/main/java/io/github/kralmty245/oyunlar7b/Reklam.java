package io.github.kralmty245.oyunlar7b;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;

/** AdMob ödüllü reklamı. Sitedeki sure.js bu sınıfı "AndroidReklam" adıyla çağırır. */
public class Reklam {

    private final Activity activity;
    private final WebView web;
    private RewardedAd ad;
    private static boolean started;
    private boolean loading, showWhenReady, earned;

    Reklam(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
    }

    @JavascriptInterface
    public void hazirla() {
        activity.runOnUiThread(this::load);
    }

    @JavascriptInterface
    public void goster() {
        activity.runOnUiThread(() -> {
            if (ad != null) {
                show();
            } else {
                showWhenReady = true;
                load();
            }
        });
    }

    static void init(Activity activity) {
        if (started) return;
        started = true;
        // çocuklara uygun, kişiselleştirilmemiş reklam
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
                .setTagForChildDirectedTreatment(RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE)
                .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G)
                .build());
        MobileAds.initialize(activity, status -> { });
    }

    private void load() {
        if (ad != null || loading) return;
        loading = true;
        init(activity);
        RewardedAd.load(activity, activity.getString(R.string.admob_odullu), new AdRequest.Builder().build(),
                new RewardedAdLoadCallback() {
                    @Override
                    public void onAdLoaded(RewardedAd loaded) {
                        loading = false;
                        ad = loaded;
                        if (showWhenReady) show();
                    }

                    @Override
                    public void onAdFailedToLoad(LoadAdError error) {
                        loading = false;
                        if (showWhenReady) {
                            showWhenReady = false;
                            result("yok");
                        }
                    }
                });
    }

    private void show() {
        showWhenReady = false;
        earned = false;
        RewardedAd current = ad;
        ad = null;
        current.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                result(earned ? "odul" : "iptal");
            }

            @Override
            public void onAdFailedToShowFullScreenContent(AdError error) {
                result("yok");
            }
        });
        current.show(activity, reward -> earned = true);
    }

    private void result(String r) {
        web.evaluateJavascript("window.__reklamSonuc && window.__reklamSonuc('" + r + "')", null);
    }
}
