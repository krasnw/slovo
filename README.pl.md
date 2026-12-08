<img src="icon-180.png" width="72" alt="Slovo">

# Slovo

[English](README.md) · **Polski** · [Русский](README.ru.md)

[![Otwórz](https://img.shields.io/badge/Otw%C3%B3rz-slovo-007aff)](https://krasnw.github.io/slovo/)
![HTML, CSS, JavaScript](https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-0%20dependencies-1a1a1a?logo=html5&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-118a3c?logo=pwa&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Safari-1a1a1a?logo=safari&logoColor=white)
![DeepL](https://img.shields.io/badge/DeepL-API-0f2b46?logo=deepl&logoColor=white)
![UI](https://img.shields.io/badge/UI-RU%20PL%20EN%20DE%20ES%20JA-ff9718)

Darmowe fiszki do nauki słówek z powtórkami w odstępach. Jedna strona HTML: bez konta, reklam i budowania projektu.

## Funkcje

- Przesuń w prawo, jeśli pamiętasz słowo, w lewo, jeśli nie. Dotknij, aby odwrócić kartę.
- Zapamiętane słowo wraca po 1, 3, 7, 16, 35, 80 i 180 dniach. Zapomniane wraca tego samego dnia.
- Osobny słownik dla każdego języka.
- Grupy, filtr według grupy oraz opis lub przykład do każdego słowa.
- Trzy sposoby nauki: fiszki, wpisywanie słowa i luka w przykładzie.
- Wymowa głosem urządzenia i, jeśli chcesz, powtórki w obie strony.
- Trudne słowa, statystyki i cofanie ostatniej odpowiedzi.
- Dodawanie wielu słów naraz jako listy. Niezapisane słowa zostają w szkicu.
- Automatyczne tłumaczenie w obie strony przez DeepL (opcjonalnie).
- Interfejs po rosyjsku, polsku, angielsku, niemiecku, hiszpańsku i japońsku. Dwa style (minimalizm i papier), jasny i ciemny motyw, własny kolor akcentu i rozmiar tekstu.
- Działa bez internetu. Kopię zapasową zapiszesz i wczytasz w ustawieniach.

## Instalacja na iPhonie

1. Otwórz **https://krasnw.github.io/slovo/** w Safari.
2. Wybierz **Udostępnij → Do ekranu początkowego**.
3. Uruchom aplikację z ekranu początkowego i tam dodawaj słowa. Safari ma osobną pamięć.

## Własna kopia

1. Zrób fork tego repozytorium.
2. Otwórz **Settings → Pages**, wybierz gałąź `main` i folder `/ (root)`, a potem zapisz.
3. Otwórz `https://<twoja-nazwa>.github.io/slovo/`.

## Uruchomienie na komputerze

```bash
git clone https://github.com/krasnw/slovo.git
cd slovo
python3 -m http.server 8000
```

Otwórz http://localhost:8000.

## Włączenie tłumaczenia

DeepL nie przyjmuje zapytań prosto z przeglądarki, dlatego potrzebny jest mały pośrednik. Wystarczy darmowy plan Cloudflare.

1. Zdobądź klucz [DeepL API](https://www.deepl.com/pro-api).
2. Utwórz Worker w [Cloudflare](https://dash.cloudflare.com/) i wklej kod z [`deepl-worker.js`](deepl-worker.js).
3. W `ALLOWED_ORIGIN` wpisz adres swojej strony bez ścieżki, na przykład `https://<twoja-nazwa>.github.io`. Lokalnie: `http://localhost:8000`.
4. Opublikuj Worker i skopiuj jego adres.
5. W aplikacji otwórz **Słownik → ustawienia**, wpisz klucz i adres, a potem wybierz **Sprawdź tłumaczenie**.

Nigdy nie wpisuj klucza do kodu.

## Twoje dane

Słowa, ustawienia i klucz DeepL są przechowywane w `localStorage` na urządzeniu. Podczas tłumaczenia tekst i klucz trafiają do DeepL przez Twój Worker, który ich nie zapisuje.

Aktualizacja aplikacji nie usuwa słów. Usunięcie jej z ekranu początkowego usuwa, więc zapisuj kopię. Kopia nie zawiera klucza DeepL.
