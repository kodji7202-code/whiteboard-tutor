package com.chalk.tutor;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.text.InputFilter;
import android.text.InputType;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONObject;

/** Native input stays drawable/focusable while the WebView repaints after IME resize. */
final class ClassroomControls extends LinearLayout {
    interface Actions { void submit(String question); void listen(String language); void navigate(String screen); void closeInput(); }
    private static final int PAPER = Color.rgb(246,245,239), GREEN = Color.rgb(56,107,83), MUTED = Color.rgb(114,122,112);
    private final LinearLayout composer;
    private final EditText question;
    private final Button send, microphone, closeInput;
    private final TextView caption;
    private final TextView[] labels = new TextView[3], icons = new TextView[3];
    private String language = "auto";

    ClassroomControls(Context context, Actions actions) {
        super(context); setOrientation(VERTICAL); setBackgroundColor(PAPER);
        composer = new LinearLayout(context); composer.setOrientation(VERTICAL); composer.setPadding(dp(20),dp(10),dp(20),dp(8));
        LinearLayout row = new LinearLayout(context); row.setGravity(Gravity.CENTER_VERTICAL); row.setPadding(dp(7),dp(6),dp(7),dp(6));
        row.setBackground(shape(Color.rgb(255,254,250), 17, Color.rgb(212,217,203)));
        closeInput = button("Close", "Close question input", false);
        closeInput.setVisibility(GONE);
        closeInput.setOnClickListener(v -> { hideKeyboard(); actions.closeInput(); });
        row.addView(closeInput, new LayoutParams(dp(42),dp(42)));
        microphone = button("Mic", "Speak a question", false);
        microphone.setOnClickListener(v -> { hideKeyboard(); actions.listen(language); });
        row.addView(microphone, new LayoutParams(dp(42),dp(42)));
        question = new EditText(context); question.setTextSize(14); question.setTextColor(Color.rgb(38,60,50)); question.setHintTextColor(Color.rgb(155,160,143));
        question.setHint("What are you curious about?"); question.setContentDescription("Your question"); question.setBackgroundColor(Color.TRANSPARENT);
        question.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
        question.setMinLines(1); question.setMaxLines(3); question.setPadding(dp(6),dp(7),dp(6),dp(7));
        question.setFilters(new InputFilter[]{new InputFilter.LengthFilter(1200)});
        question.setImeOptions(EditorInfo.IME_ACTION_SEND | EditorInfo.IME_FLAG_NO_EXTRACT_UI);
        question.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        row.addView(question, new LayoutParams(0,LayoutParams.WRAP_CONTENT,1));
        send = button("↑", "Ask tutor", true); send.setTextSize(24);
        Runnable submit = () -> { hideKeyboard(); actions.submit(question.getText().toString()); };
        send.setOnClickListener(v -> submit.run());
        question.setOnEditorActionListener((view, action, event) -> {
            if (action == EditorInfo.IME_ACTION_SEND || (event != null && event.getKeyCode() == KeyEvent.KEYCODE_ENTER && event.getAction() == KeyEvent.ACTION_DOWN && !event.isShiftPressed())) { submit.run(); return true; }
            return false;
        });
        row.addView(send, new LayoutParams(dp(42),dp(42))); composer.addView(row);
        caption = new TextView(context); caption.setTextSize(8); caption.setTextColor(MUTED); caption.setGravity(Gravity.CENTER); caption.setPadding(0,dp(7),0,0);
        caption.setText("Free demo · no API calls"); composer.addView(caption); addView(composer);
        LinearLayout nav = new LinearLayout(context); nav.setGravity(Gravity.CENTER); nav.setPadding(dp(20),0,dp(20),dp(4));
        String[] names = {"Learn", "My lessons", "Settings"}, screens = {"home", "library", "settings"}, symbols = {"⌂", "▤", "⚙"};
        for (int i=0; i<3; i++) {
            final String screen = screens[i];
            LinearLayout item = new LinearLayout(context); item.setOrientation(VERTICAL); item.setGravity(Gravity.CENTER);
            item.setContentDescription(names[i]); item.setFocusable(true); item.setBackground(new RippleDrawable(ColorStateList.valueOf(0x18386b53), null, null));
            icons[i] = new TextView(context); icons[i].setText(symbols[i]); icons[i].setTextSize(23); icons[i].setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            labels[i] = new TextView(context); labels[i].setText(names[i]); labels[i].setTextSize(9); labels[i].setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            item.addView(icons[i]); item.addView(labels[i]); item.setOnClickListener(v -> { hideKeyboard(); actions.navigate(screen); });
            nav.addView(item, new LayoutParams(0,LayoutParams.MATCH_PARENT,1));
        }
        addView(nav, new LayoutParams(LayoutParams.MATCH_PARENT,dp(66))); select("home");
    }
    void update(JSONObject state) {
        boolean visible = state.optBoolean("visible", true);
        if (!visible && composer.getVisibility() == VISIBLE) hideKeyboard();
        composer.setVisibility(visible ? VISIBLE : GONE);
        closeInput.setVisibility(visible && state.optString("screen").equals("lesson") ? VISIBLE : GONE);
        question.setHint(state.optString("placeholder", "What are you curious about?"));
        caption.setText(state.optString("caption")); language = state.optString("language", "auto");
        boolean enabled = !state.optBoolean("busy"); send.setEnabled(enabled); microphone.setEnabled(enabled); question.setEnabled(enabled);
        send.setAlpha(enabled ? 1f : .45f); select(state.optString("screen", "home"));
    }
    void setQuestion(String value) { question.setText(value); question.setSelection(question.length()); }
    private void hideKeyboard() {
        InputMethodManager ime = (InputMethodManager) getContext().getSystemService(Context.INPUT_METHOD_SERVICE);
        if (ime != null) ime.hideSoftInputFromWindow(question.getWindowToken(), 0);
        question.clearFocus();
    }
    private void select(String screen) {
        int selected = screen.equals("library") ? 1 : screen.equals("settings") ? 2 : 0;
        for (int i=0; i<3; i++) { int color = i == selected ? GREEN : MUTED; icons[i].setTextColor(color); labels[i].setTextColor(color); labels[i].setTypeface(null, i == selected ? Typeface.BOLD : Typeface.NORMAL); }
    }
    private Button button(String text, String description, boolean primary) {
        Button result = new Button(getContext()); result.setText(text); result.setTextSize(11); result.setAllCaps(false); result.setPadding(0,0,0,0);
        result.setMinWidth(0); result.setMinimumWidth(0); result.setContentDescription(description); result.setTextColor(primary ? Color.WHITE : GREEN);
        result.setBackground(new RippleDrawable(ColorStateList.valueOf(0x30386b53), shape(primary ? GREEN : Color.TRANSPARENT,12,Color.TRANSPARENT),null));
        return result;
    }
    private GradientDrawable shape(int color, int radius, int stroke) { GradientDrawable d = new GradientDrawable(); d.setColor(color); d.setCornerRadius(dp(radius)); d.setStroke(dp(1),stroke); return d; }
    private int dp(int value) { return Math.round(value * getResources().getDisplayMetrics().density); }
}
