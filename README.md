<img src="icon-180.png" width="72" alt="Slovo">

# Slovo

**English** · [Polski](README.pl.md) · [Русский](README.ru.md)

[![Open app](https://img.shields.io/badge/Open%20app-slovo-007aff)](https://krasnw.github.io/slovo/)
![HTML, CSS, JavaScript](https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-0%20dependencies-1a1a1a?logo=html5&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-118a3c?logo=pwa&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Safari-1a1a1a?logo=safari&logoColor=white)
![DeepL](https://img.shields.io/badge/DeepL-API-0f2b46?logo=deepl&logoColor=white)
![UI](https://img.shields.io/badge/UI-RU%20PL%20EN%20DE%20ES%20JA-ff9718)

Free vocabulary flashcards with spaced repetition. One HTML page: no account, no ads, no build step.

## Features

- Swipe right if you remember a word, left if you don't. Tap to flip the card.
- A word you remember comes back after 1, 3, 7, 16, 35, 80 and 180 days. A forgotten one comes back the same day.
- A separate dictionary for each language.
- Groups, a group filter, and a description or example for each word.
- Three ways to study: cards, typing the word, and filling the gap in an example.
- Pronunciation with your device's voice, and optional practice in both directions.
- Hard words, statistics, and undo for the last answer.
- Add many words at once as a list. Unsaved words are kept as a draft.
- Automatic translation in both directions with DeepL (optional).
- Interface in Russian, Polish, English, German, Spanish and Japanese. Two styles (minimal and paper), light and dark appearance, your own accent color and text size.
- Works offline. Save and load a backup in settings.

## Install on iPhone

1. Open **https://krasnw.github.io/slovo/** in Safari.
2. Tap **Share → Add to Home Screen**.
3. Open the app from the Home Screen and add your words there. Safari keeps its own separate storage.

## Host your own copy

1. Fork this repository.
2. Open **Settings → Pages**, choose the `main` branch and the `/ (root)` folder, then save.
3. Open `https://<your-name>.github.io/slovo/`.

## Run on your computer

```bash
git clone https://github.com/krasnw/slovo.git
cd slovo
python3 -m http.server 8000
```

Open http://localhost:8000.

## Turn on translation

DeepL does not accept requests straight from a browser, so you need a small proxy. The Cloudflare free plan is enough.

1. Get a [DeepL API](https://www.deepl.com/pro-api) key.
2. Create a Worker on [Cloudflare](https://dash.cloudflare.com/) and paste the code from [`deepl-worker.js`](deepl-worker.js).
3. Set `ALLOWED_ORIGIN` to your site's origin without a path, for example `https://<your-name>.github.io`. For local use, set `http://localhost:8000`.
4. Deploy the Worker and copy its address.
5. In the app, open **Library → settings**, enter the key and the address, and tap **Test translation**.

Never put the key in the code.

## Your data

Words, settings and the DeepL key are kept in `localStorage` on your device. For translation, the text and the key go to DeepL through your Worker, which does not store them.

Updating the app does not erase your words. Removing it from the Home Screen does, so keep a backup. The backup does not include the DeepL key.
