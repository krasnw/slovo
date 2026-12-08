# Темы Slovo

Тема — это один файл `styles/themes/<имя>.css`. Компоненты и `app.js` при этом не меняются.

## Как устроены стили

| Файл | Слой | Что внутри |
|---|---|---|
| `styles/tokens.css` | `tokens` | порядок слоёв и шкалы: отступы, радиусы, типографика, размеры, движение |
| `styles/base.css` | `reset`, `base` | сброс, шрифт страницы, единый фокус |
| `styles/components.css` | `components`, `utilities` | компоненты `.c-*` и их собственные токены (`--btn-*`, `--card-*`, `--field-*`) |
| `styles/themes/*.css` | `theme` | роли цветов, форма, глубина; при желании — точечные токены компонентов |

Порядок слоёв: `reset, tokens, base, components, theme, utilities`. Тема идёт после компонентов, поэтому перекрывает их без `!important`.

## Три оси

- **Стиль** — `data-theme` на `<html>`.
- **Схема** — `data-scheme="light" | "dark"`. Выставляет `app.js` по настройке «Тема: Авто / Светлая / Тёмная».
- **Акцент** — выбирает пользователь. `app.js` задаёт `--color-accent`, `--color-on-accent` (белый или чёрный по контрасту) и `--color-accent-text` (оттенок с контрастом от 4.5:1 на фонах темы). Значения акцента в теме используются, пока скрипт не загрузился, и в витрине.

## Как добавить тему

1. Скопируйте `minimal.css` в `themes/<имя>.css` и замените `[data-theme="minimal"]` на `[data-theme="<имя>"]`.
2. Задайте каждый токен из списка ниже для светлой схемы и для `[data-scheme="dark"]`.
3. Подключите файл в `index.html`, `styleguide.html` и в список `FILES` в `sw.js`.
4. Добавьте имя в `THEMES` в `app.js` и в скрипт в `<head>` `index.html`, а подпись `th<Имя>` — в `i18n.js` (все 6 языков).
5. Откройте `styleguide.html`, переключите стиль, схему и акцент. Ничего не должно выпадать из темы.
6. Проверьте контраст: текст от 4.5:1, крупный текст и значимые иконки от 3:1.

## Обязательные токены

Цвета поверхностей: `--color-bg`, `--color-surface-1`, `--color-surface-2`, `--color-surface-overlay`, `--color-inverse-surface`, `--color-on-inverse`, `--color-on-inverse-accent`.

Текст и линии: `--color-text`, `--color-text-secondary`, `--color-text-tertiary`, `--color-icon-secondary`, `--color-border`, `--color-hairline`, `--color-scrim`, `--color-flag-ring`.

Статусы: `--color-success`, `--color-success-surface`, `--color-danger`, `--color-danger-surface`, `--color-danger-solid`, `--color-on-danger`, `--color-warning`, `--color-warning-surface`.

Акцент (значения по умолчанию): `--color-accent`, `--color-on-accent`, `--color-accent-text`, `--color-accent-surface`, `--color-focus`.

Иконки разделов: `--icon-tile-bg-1` … `--icon-tile-bg-5`, `--icon-tile-fg`.

Глубина и рамки: `--border-width`, `--border-color-card`, `--border-color-control`, `--shadow-card`, `--shadow-raised`, `--shadow-overlay`.

Отклик: `--press-opacity`, `--press-scale`, `--state-hover`.

Сегменты: `--seg-selected-bg`, `--seg-selected-shadow`.

Карточка: `--card-word-align` (положение слова по вертикали: `flex-start`, `center`, `flex-end`), `--card-front-bg`, `--card-front-text`, `--card-back-bg`, `--card-back-text`, `--card-back-tool-bg`, `--card-back-secondary`. По желанию: `--card-tool-bg` и `--card-tool-border` — заливка и обводка кнопок на лицевой стороне (в `glass.css` кнопки прозрачные, с обводкой).

## Что тема может переопределить по желанию

Любую шкалу из `tokens.css`: радиусы (`--radius-*`, `--radius-button`), шрифты (`--font-body`, `--font-display`), начертания и трекинг, длительности (`--dur-*`), толщину линий иконок (`--icon-stroke`). Пример — `paper.css`: засечки, малые радиусы, прямоугольные кнопки, рамки и тени.

Стекло и фон (значения по умолчанию в `tokens.css`):

- `--surface-blur` — `backdrop-filter` под поверхностями. По умолчанию `none`.
- `--live-bg` — `on` включает живой фон (`backdrop.js`, WebGL): пятно из цветов акцента, которое шевелится от тапов и свайпов и замирает через 2.5 с покоя. По умолчанию `off`.
- `--blob-opacity`, `--grain-opacity` — насыщенность пятна и зерно поверх.

В стеклянной теме действует правило слоёв: матовое стекло — только у поверхностей на фоне (карточка, шторка, нижняя панель), а всё, что лежит на них, — прозрачное с обводкой `--glass-line`. Новый компонент внутри карточки или шторки получает это правило сам, если берёт цвета из `--color-surface-1/2` и `--border-color-*`. И нигде не анимируйте `opacity` у стекла и его родителей: при значении меньше 1 размытие выключается.

Без WebGL рисуется запасной фон на CSS из того же акцента. Пример — `glass.css`: полупрозрачные поверхности поверх живого фона. При `prefers-reduced-transparency` тема отключает фон и делает поверхности плотными, при `prefers-reduced-motion` фон не анимируется.

Для `prefers-contrast: more` в теме переопределяются только роли: темнее `--color-text-secondary`, появляются рамки.
