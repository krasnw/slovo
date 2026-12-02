<img src="icon-180.png" width="72" alt="Slovo">

# Slovo

[English](README.md) · [Polski](README.pl.md) · **Русский**

[![Открыть](https://img.shields.io/badge/%D0%9E%D1%82%D0%BA%D1%80%D1%8B%D1%82%D1%8C-slovo-007aff)](https://krasnw.github.io/slovo/)
![HTML, CSS, JavaScript](https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-0%20dependencies-1a1a1a?logo=html5&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-118a3c?logo=pwa&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Safari-1a1a1a?logo=safari&logoColor=white)
![DeepL](https://img.shields.io/badge/DeepL-API-0f2b46?logo=deepl&logoColor=white)
![UI](https://img.shields.io/badge/UI-RU%20PL%20EN%20DE%20ES%20JA-ff9718)

Бесплатные карточки для изучения слов с интервальным повторением. Одна HTML-страница: без аккаунта, рекламы и сборки.

## Возможности

- Смахните вправо, если помните слово, и влево, если нет. Нажмите, чтобы перевернуть карточку.
- Слово, которое вы помните, вернётся через 1, 3, 7, 16, 35, 80 и 180 дней. Забытое вернётся в тот же день.
- Отдельный словарь для каждого языка.
- Группы, фильтр по группе, описание или пример к каждому слову.
- Автоперевод в обе стороны через DeepL (по желанию).
- Интерфейс на русском, польском, английском, немецком, испанском и японском. Светлая и тёмная темы.
- Работает без интернета. Резервную копию можно сохранить и загрузить в настройках.

## Установка на iPhone

1. Откройте **https://krasnw.github.io/slovo/** в Safari.
2. Нажмите **Поделиться → На экран «Домой»**.
3. Запустите приложение с экрана «Домой» и добавляйте слова там. У Safari своя, отдельная память.

## Своя копия

1. Сделайте форк этого репозитория.
2. Откройте **Settings → Pages**, выберите ветку `main` и папку `/ (root)`, сохраните.
3. Откройте `https://<ваше-имя>.github.io/slovo/`.

## Запуск на компьютере

```bash
git clone https://github.com/krasnw/slovo.git
cd slovo
python3 -m http.server 8000
```

Откройте http://localhost:8000.

## Как включить перевод

DeepL не принимает запросы прямо из браузера, поэтому нужен небольшой посредник. Хватит бесплатного тарифа Cloudflare.

1. Получите ключ [DeepL API](https://www.deepl.com/pro-api).
2. Создайте Worker в [Cloudflare](https://dash.cloudflare.com/) и вставьте код из [`deepl-worker.js`](deepl-worker.js).
3. В `ALLOWED_ORIGIN` укажите адрес своего сайта без пути, например `https://<ваше-имя>.github.io`. Для запуска на компьютере: `http://localhost:8000`.
4. Опубликуйте Worker и скопируйте его адрес.
5. В приложении откройте **Словарь → настройки**, впишите ключ и адрес, нажмите **Проверить перевод**.

Никогда не вставляйте ключ в код.

## Ваши данные

Слова, настройки и ключ DeepL хранятся в `localStorage` на устройстве. При переводе текст и ключ уходят в DeepL через ваш Worker, который их не сохраняет.

Обновление приложения слова не удаляет. Удаление с экрана «Домой» удаляет, поэтому сохраняйте копию. Ключ DeepL в неё не входит.
