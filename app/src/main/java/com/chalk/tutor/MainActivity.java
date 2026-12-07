package com.chalk.tutor;

import android.annotation.SuppressLint;
import android.annotation.TargetApi;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.text.InputType;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsAnimation;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final int VOICE = 100;
    private WebView web;
    private ClassroomControls controls;
    private KeyVault vault;
    private SharedPreferences prefs;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private TextToSpeech speech;
    private boolean speechReady, busy, destroyed;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        vault = new KeyVault(this); prefs = getSharedPreferences("usage", MODE_PRIVATE);
        web = new WebView(this); web.setBackgroundColor(Color.rgb(246,245,239));
        FrameLayout root = new FrameLayout(this); root.setBackgroundColor(Color.rgb(246,245,239));
        LinearLayout column = new LinearLayout(this); column.setOrientation(LinearLayout.VERTICAL);
        column.setFocusableInTouchMode(true);
        column.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        controls = new ClassroomControls(this, new ClassroomControls.Actions() {
            @Override public void submit(String question) { callClassroom("submitNative", question); }
            @Override public void closeInput() { callClassroom("closeInput", ""); }
            @Override public void listen(String language) { MainActivity.this.listen(language); }
            @Override public void navigate(String screen) { callClassroom("navigate", screen); }
        });
        column.addView(controls, new LinearLayout.LayoutParams(-1, -2));
        root.addView(column, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 30) configureInsets(root);
        setContentView(root, new ViewGroup.LayoutParams(-1, -1));
        WebSettings settings = web.getSettings(); settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false); settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); settings.setBlockNetworkLoads(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false); settings.setSupportMultipleWindows(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !allowed(request.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (allowed(uri)) {
                    String file = uri.getPath().substring("/assets/".length());
                    if (!file.contains("..")) try {
                        String mime = file.endsWith(".html") ? "text/html" : file.endsWith(".css") ? "text/css" : file.endsWith(".js") ? "application/javascript" : file.endsWith(".json") ? "application/json" : "font/ttf";
                        WebResourceResponse response = new WebResourceResponse(mime, "UTF-8", getAssets().open(file));
                        response.setResponseHeaders(java.util.Map.of("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'"));
                        return response;
                    } catch (Exception ignored) { /* An absent asset is a closed response, never a network load. */ }
                }
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onPageFinished(WebView view, String url) { config(); }
        });
        web.addJavascriptInterface(new Bridge(), "ChalkNative");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onJsConfirm(WebView view, String url, String message, android.webkit.JsResult result) {
                new AlertDialog.Builder(MainActivity.this).setTitle("Chalk").setMessage(message)
                    .setPositiveButton("Delete", (d, w) -> result.confirm())
                    .setNegativeButton("Cancel", (d, w) -> result.cancel()).setOnCancelListener(d -> result.cancel()).show();
                return true;
            }
        });
        speech = new TextToSpeech(this, status -> { speechReady = status == TextToSpeech.SUCCESS; config(); });
        speech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { emit("speaking", true); }
            @Override public void onDone(String id) { emit("speaking", false); }
            @Override public void onError(String id) { emit("speaking", false); emit("error", "Your device voice could not read this lesson."); }
        });
        web.loadUrl(ORIGIN + "/assets/index.html");
    }
    @TargetApi(30)
    private void configureInsets(FrameLayout root) {
        // Legacy adjustResize waits for the IME animation to finish. Own the
        // insets on Android 11+ and resize the classroom on each animation frame.
        // Older devices retain the manifest's adjustResize behavior.
        getWindow().setDecorFitsSystemWindows(false);
        java.util.Set<WindowInsetsAnimation> imeAnimations = new java.util.HashSet<>();
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            // Android dispatches the FINAL insets after onPrepare, before the
            // first animated frame. Applying them here on close puts controls
            // underneath the still-visible IME. Let onProgress own that interval.
            if (imeAnimations.isEmpty()) applyInsets(root, insets);
            return WindowInsets.CONSUMED;
        });
        root.setWindowInsetsAnimationCallback(new WindowInsetsAnimation.Callback(WindowInsetsAnimation.Callback.DISPATCH_MODE_STOP) {
            @Override public void onPrepare(WindowInsetsAnimation animation) {
                if ((animation.getTypeMask() & WindowInsets.Type.ime()) != 0) imeAnimations.add(animation);
            }
            @Override public WindowInsets onProgress(WindowInsets insets, java.util.List<WindowInsetsAnimation> animations) {
                applyInsets(root, insets); return insets;
            }
            @Override public void onEnd(WindowInsetsAnimation animation) {
                if (imeAnimations.remove(animation) && imeAnimations.isEmpty()) {
                    WindowInsets settled = root.getRootWindowInsets();
                    if (settled != null) applyInsets(root, settled);
                }
            }
        });
    }
    @TargetApi(30)
    private static void applyInsets(FrameLayout root, WindowInsets insets) {
        Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
        int bottom = Math.max(bars.bottom, insets.getInsets(WindowInsets.Type.ime()).bottom);
        root.setPadding(bars.left, bars.top, bars.right, bottom);
    }
    private static boolean allowed(Uri uri) {
        return "https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getHost()) && uri.getPort() == -1 && uri.getPath() != null && uri.getPath().startsWith("/assets/");
    }
    private void callClassroom(String method, String value) {
        if (!destroyed && web != null) web.evaluateJavascript("window.ChalkApp && window.ChalkApp." + method + "(" + JSONObject.quote(value) + ")", null);
    }
    private void emit(String type, Object data) {
        runOnUiThread(() -> { if (destroyed || web == null) return;
            try { String json = new JSONObject().put("type", type).put("data", data).toString(); web.evaluateJavascript("window.ChalkApp && window.ChalkApp.receive(" + json + ")", null); }
            catch (Exception ignored) { /* No request or secret is logged. */ }
        });
    }
    private int used() { return LocalDate.now().toString().equals(prefs.getString("day", "")) ? prefs.getInt("count", 0) : 0; }
    private void config() {
        if (web == null) return;
        try { emit("config", new JSONObject().put("native", true).put("nativeComposer", true).put("hasKey", !vault.read().isEmpty()).put("requests", used()).put("limit", 20).put("model", TutorClient.MODEL).put("tts", speechReady)); }
        catch (Exception e) { emit("error", "The saved key cannot be opened. Remove it in Settings and add it again."); }
    }
    private final class Bridge {
        @JavascriptInterface public void send(String raw) {
            if (raw == null || raw.length() > 20000) return;
            runOnUiThread(() -> {
                try {
                    JSONObject message = new JSONObject(raw);
                    switch (message.getString("action")) {
                        case "config": config(); break;
                        case "composer": controls.update(message); break;
                        case "clearQuestion": controls.setQuestion(""); break;
                        case "setQuestion": controls.setQuestion(message.optString("text")); break;
                        case "settings": keyDialog(); break;
                        case "ask": ask(message); break;
                        case "listen": listen(message.optString("language", "en")); break;
                        case "speak": speak(message.getString("text"), message.optString("language", "en")); break;
                        case "stopSpeech": speech.stop(); emit("speaking", false); break;
                        case "exit": finish(); break;
                        default: break;
                    }
                } catch (Exception e) { emit("error", "That action could not be completed. Please try again."); }
            });
        }
    }
    private void keyDialog() {
        LinearLayout layout = new LinearLayout(this); layout.setOrientation(LinearLayout.VERTICAL); layout.setPadding(48, 12, 48, 12);
        TextView note = new TextView(this); note.setText("Personal testing only. Your key is encrypted on this device, never bundled in the APK. Questions go directly to OpenAI. Do not share your key.\n\n20 request attempts/day on this installation; not an account spending cap. Set your own project budget in OpenAI.\n\nLeave blank to keep your current key."); layout.addView(note);
        EditText input = new EditText(this); input.setSingleLine(true); input.setHint("OpenAI API key"); input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        input.setImportantForAutofill(android.view.View.IMPORTANT_FOR_AUTOFILL_NO); layout.addView(input);
        TextView error = new TextView(this); error.setTextColor(Color.rgb(160, 45, 45)); error.setTextSize(13);
        error.setAccessibilityLiveRegion(android.view.View.ACCESSIBILITY_LIVE_REGION_POLITE);
        error.setVisibility(android.view.View.GONE); layout.addView(error);
        ScrollView content = new ScrollView(this); content.addView(layout);
        AlertDialog dialog = new AlertDialog.Builder(this).setTitle("Connect your tutor").setView(content).setNegativeButton("Cancel", null)
            .setNeutralButton("Remove key", (d, w) -> { if (busy) { emit("error", "Wait for the current lesson before removing the key."); return; } vault.clear(); config(); emit("notice", "Key removed. Demo mode is ready."); })
            .setPositiveButton("Save", null).create();
        dialog.setOnShowListener(d -> dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String key = input.getText().toString().trim();
            if (!key.isEmpty() && (!key.startsWith("sk-") || key.length() < 20 || key.length() > 500)) {
                error.setText("Enter an OpenAI secret key beginning sk-."); error.setVisibility(android.view.View.VISIBLE); return;
            }
            try {
                if (key.isEmpty() && vault.read().isEmpty()) {
                    error.setText("Enter your OpenAI key, or tap Cancel to keep using free demos."); error.setVisibility(android.view.View.VISIBLE); return;
                }
                if (!key.isEmpty()) vault.write(key);
                config(); dialog.dismiss(); emit("notice", key.isEmpty() ? "Current key kept. No changes made." : "Key saved. Select Live AI to ask your own questions.");
            } catch (Exception e) {
                error.setText("Could not securely save this key. Try again or tap Cancel."); error.setVisibility(android.view.View.VISIBLE);
            }
        }));
        dialog.show();
    }
    private void ask(JSONObject message) throws Exception {
        if (busy) { emit("error", "A lesson is already being prepared."); return; }
        String key = vault.read(); String question = message.getString("question").trim(); String id = message.getString("id");
        if (key.isEmpty()) { fail(id, "Add your own OpenAI key in Settings, or use a free demo lesson."); return; }
        if (used() >= 20) { fail(id, "Today's local 20-request limit is reached. Free demo lessons still work."); return; }
        if (question.isEmpty() || question.length() > TutorClient.MAX_QUESTION) { fail(id, "Use a question between 1 and 1,200 characters."); return; }
        String context = message.optString("context", ""); if (context.length() > 2400) context = context.substring(0, 2400);
        String language = message.optString("language", "auto"); if (language.length() > 40) language = "auto";
        if (!prefs.edit().putString("day", LocalDate.now().toString()).putInt("count", used() + 1).commit()) {
            fail(id, "Could not save the local request count. No API request was sent."); return;
        }
        busy = true; config();
        String previous = context; String requestedLanguage = language;
        worker.execute(() -> {
            try { JSONObject lesson = new TutorClient().lesson(key, question, requestedLanguage, previous);
                emit("lesson", new JSONObject().put("id", id).put("lesson", lesson)); }
            catch (java.net.SocketTimeoutException e) { fail(id, "OpenAI took too long. No automatic retry was made; you can try again."); }
            catch (IllegalArgumentException e) { fail(id, e.getMessage()); }
            catch (Exception e) { fail(id, "Could not load a lesson. Check your connection or try a shorter question. No automatic retry was made."); }
            finally { runOnUiThread(() -> { busy = false; config(); }); }
        });
    }
    private void fail(String id, String message) {
        try { emit("lessonError", new JSONObject().put("id", id).put("message", message)); } catch (Exception ignored) { }
    }
    private void listen(String language) {
        speech.stop(); emit("speaking", false);
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_PROMPT, "Ask your tutor a question").putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        if (!language.equals("auto")) intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        try { startActivityForResult(intent, VOICE); }
        catch (android.content.ActivityNotFoundException e) { emit("error", "No speech recognizer is installed. Use your keyboard microphone or type a question."); }
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == VOICE && result == RESULT_OK && data != null) {
            ArrayList<String> words = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (words != null && !words.isEmpty()) emit("transcript", words.get(0));
        }
    }
    private void speak(String text, String language) {
        if (!speechReady) { emit("error", "Device text-to-speech is unavailable. Install a voice in Android settings."); return; }
        if (text.length() > 3900) text = text.substring(0, 3900);
        int result = speech.setLanguage(Locale.forLanguageTag(language.equals("auto") ? Locale.getDefault().toLanguageTag() : language));
        if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) { emit("error", "This language's voice is not installed on your device."); return; }
        speech.setSpeechRate(0.92f);
        if (speech.speak(text, TextToSpeech.QUEUE_FLUSH, null, "lesson") == TextToSpeech.ERROR) emit("error", "Device voice could not start.");
    }
    @Override public void onBackPressed() { web.evaluateJavascript("window.ChalkApp && window.ChalkApp.back()", null); }
    @Override protected void onStop() { super.onStop(); if (speech != null) { speech.stop(); emit("speaking", false); } }
    @Override protected void onDestroy() {
        destroyed = true; worker.shutdownNow();
        if (speech != null) { speech.stop(); speech.shutdown(); }
        if (web != null) {
            web.removeJavascriptInterface("ChalkNative"); web.stopLoading();
            if (web.getParent() instanceof ViewGroup) ((ViewGroup) web.getParent()).removeView(web);
            web.destroy(); web = null;
        }
        super.onDestroy();
    }
}
