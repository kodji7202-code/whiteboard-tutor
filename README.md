# Chalk · Android whiteboard tutor

A small, installable learning prototype: ask a question, watch a tutor write a step-by-step explanation, and follow simple animated diagrams. Built for Android first; the local HTML/CSS/JS classroom is portable to a future iOS shell.

## Try the APK

1. Download [chalk-78dfd4a-debug.apk](https://github.com/kodji7202-code/whiteboard-tutor/releases/download/v0.1.0-prototype/chalk-78dfd4a-debug.apk) to an Android phone running **Android 8.0 or newer**. The public release download needs no login.
2. Open it. If Android asks, allow installation from your browser or file manager, then install. This is a debug-signed prototype, not a Play Store release.
3. Start with **Make math click**, **Follow your nature**, or **A world of little wonders**. No account, API key, or network is needed for these curated demos.
4. Use Pause, Replay, writing speed, step dots, and Next. The last step offers a check-your-understanding question.
5. For Romanian demos choose **Settings → Lesson language → Română**, then open a demo again.

### Ask your own questions

Open **Settings → Connect OpenAI key**, enter your own project key, save, and select **Live AI**. Return to Learn and ask a question. A follow-up from an open lesson includes a bounded text summary of that lesson for context. Questions can be in any language; the language picker can override the question's language. The interface itself is English.

The default model is `gpt-6-luna`, using the Responses API with reasoning effort `none`, strict JSON output, `store:false`, and a maximum of 4,200 output tokens. Detailed lessons request 6–8 teaching steps, two worked examples, reasoning, common mistakes and a worked quiz answer. Model access still depends on your OpenAI project. The app makes **no background requests and no automatic retries**. It caps questions at 1,200 characters and counts at most 20 API request attempts per local calendar day on this installation, including failed attempts. This is a convenience limit, **not a provider-enforced account spending cap**; set your OpenAI project budget separately. Demo use costs nothing. No key ships in source or the APK.

### Voice, honestly

Tap the microphone for Android's installed speech-recognition activity. Review the transcript, then tap Send. Tap **Read this step aloud** for Android TextToSpeech. These do not use OpenAI audio credits. Depending on the phone's installed recognizer/voice and language packs, voice may need internet or be unavailable; the app reports that and typing remains available. This is **tap-to-talk, not simultaneous realtime conversation**, and not a bundled universal offline voice model. On a stock AOSP emulator, missing recognition/voice engines are expected.

## Build and check

Lessons now use fitted, learner-controlled board pages rather than a scrolling sheet. Body text, equations, diagrams and quiz explanations get their own space without shrinking the handwriting. The default writes roughly ten characters per second, pausing at punctuation; 0.5×, 1× and 1.5× are available. Pages never advance automatically. “Show whole page” finishes the current animation, then “Next page” continues. Previous, Replay and Read aloud apply to the visible page. “Ask a question” opens the follow-up composer; it is normally collapsed to leave more room for the board. All six English/Romanian demos contain eight teaching steps with worked examples.

Requirements: JDK 17, Android SDK platform 35 and build tools 35.0.0 (AGP may also install its default 34.0.0), an `ANDROID_HOME` environment variable or local `local.properties` with `sdk.dir`, and Node 20+ for the small fixture check. No Android Studio or JavaScript dependency install is required. Gradle 8.9 is pinned in the wrapper.

On Windows, `scripts/setup.ps1` downloads the JDK/SDK if missing, installs build packages, and assembles the app. It asks SDK Manager to accept the development SDK licenses. Subsequent builds:

```powershell
.\gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug --console=plain
node --test
```

On macOS/Linux with a configured JDK/SDK:

```sh
./gradlew :app:assembleDebug :app:testDebugUnitTest :app:lintDebug --console=plain
node --test
```

APK: `app/build/outputs/apk/debug/app-debug.apk`. Install on a running emulator with `adb install -r app/build/outputs/apk/debug/app-debug.apk`.

Unit tests cover strict scene validation, Unicode, incomplete/refused model responses, bounded response sizes, request settings, HTTP failures, and no retries. Node checks validate the six bundled bilingual demo fixtures. UI acceptance testing must use the installed APK; testing only the web classroom is not an Android emulator pass.

GitHub Actions runs the same build and checks on pull requests and pushes. Its `chalk-debug-apk` artifact contains an installable APK; `android-check-reports` contains the JVM and lint reports. CI APKs use an ephemeral debug signing key, so uninstall an existing differently signed build before installing one (this clears that installation's local data). CI does not make paid API calls or claim emulator UI coverage.

## Architecture and data

- Native Java `Activity`: local-only WebView classroom, native question input/navigation (kept outside WebView repaint during keyboard resize), encrypted API-key dialog, HTTPS OpenAI client on a worker, Android speech intents/TTS, local request counter.
- Classroom assets: responsive UI, handwritten text reveal and SVG stroke animation, small declarative scene language (`none`, `flow`, `cycle`, `triangle`), replay/pause/step/speed, quizzes and last-10 lesson history. Model strings are set as text nodes, never executed as HTML/SVG.
- API key: encrypted with AES-GCM under a non-exportable Android Keystore key. It is never sent back to JavaScript. App backup and cleartext traffic are disabled. Removing the key does not delete lessons; clearing lessons does not remove the key. Uninstalling deletes local app data.
- Questions and bounded previous-lesson context go directly to OpenAI only in Live AI mode. The app requests that responses not be stored (`store:false`); OpenAI's other retention policies still apply. Recognition audio is handled by the user's installed speech provider, not this app's OpenAI client.
- The WebView loads only bundled assets from an intercepted HTTPS origin, blocks network loads and external navigation, disallows file/content access, and uses a restrictive Content Security Policy. Fonts are bundled locally with their license.

## Prototype limits and next approvals

**Not a production key architecture.** BYOK is suitable for the owner's private prototype; before a public test, approve and deploy a backend with authenticated users, server-side keys, rate/budget controls and a privacy policy. Never distribute an owner-funded secret inside an APK.

The animations are a replay of a completed structured lesson, not token-by-token streaming. Diagrams are intentionally constrained templates, not arbitrary illustrations or handwriting synthesis. A model can still be wrong: important explanations should be checked. Only the demo curriculum is curated. General-purpose learning, all languages, and low-end devices require broader evaluation.

Before shipping publicly: approve backend/hosting and spending limits, product name/branding, licensing, privacy and store listing, release signing and Play Console access. Continuous voice, richer vector scenes, a live pen, and iOS are later work, not hidden features in this build. The initial APK is debug-signed; future APK updates need the same signing key, which is not committed.

References: [GPT-6 Luna](https://platform.openai.com/docs/models/gpt-6-luna), [Responses API](https://platform.openai.com/docs/api-reference/responses/create), [structured outputs](https://platform.openai.com/docs/guides/structured-outputs), [Android speech intent](https://developer.android.com/reference/android/speech/RecognizerIntent), [TextToSpeech](https://developer.android.com/reference/android/speech/tts/TextToSpeech).
