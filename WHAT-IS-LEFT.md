# Какво остава за мен

Състояние към 24.12.2026 г. Играта е жива на https://music-game-iva.vercel.app/ —
един `index.html`, без сървър, без база, без акаунти, без бисквитки и без analytics.

## Какво е готово (в кода)

- Заглавия за сигурност (`vercel.json`): HSTS, nosniff, X-Frame-Options,
  Referrer-Policy, Permissions-Policy; CSP в режим „само докладва“.
- Описание, canonical, OG/Twitter картинка (`og.png`), JSON-LD.
- Икони (`icon.svg`, apple-touch-icon, 192/512) и `manifest.webmanifest`.
- `robots.txt` и `sitemap.xml`.
- Имена за екранен четец на стрелките и на игралното поле.
- Страница 404 на български; бележките и тестовете не се публикуват (`.vercelignore`).
- При неочаквана грешка излиза лента с бутон „Презареди“ вместо замръзнала игра.
- На началния екран пише, че играта не събира данни.
- 30 теста (`node --test tests/*.mjs`).
- `LICENSES.md` (няма чужди звуци, картинки, шрифтове или библиотеки) и
  `security/AUDIT_SUMMARY.md`.

## Ръчни стъпки — по ред

1. **Имейлът ти се вижда в историята на публичното репо.** Два commit-а са с
   личния ти Gmail като автор. Не може да се махне без пренаписване на историята.
   За напред: GitHub → Settings → Emails → „Keep my email addresses private“ и
   „Block command line pushes that expose my email“.
2. **Искаш ли играта да излиза в Google?** Сега е отворена за търсачки (така беше
   и преди). Ако е само за близки — кажи и се слага `noindex`; ако е публична —
   стъпка 3.
3. **Google Search Console** (само ако е публична): добави адреса, провери го с
   HTML таг и подай `sitemap.xml`. С `*.vercel.app` адрес не може DNS проверка.
4. **Виж как изглежда линкът** във Viber, Facebook и iMessage след deploy.
   Facebook пази стара версия — https://developers.facebook.com/tools/debug/
5. **Името на страницата носи име на човек** („…игра на Ива Йорданова“). Ако не
   искаш пълното име да е публично, смени реда в `index.html` (`#startScreen p`).
6. **Собствен домейн** — по желание; тогава смени адреса в `index.html`
   (canonical и og), `robots.txt`, `sitemap.xml` и `tests/site.test.mjs`.
7. **Името „Музикалното Оръдие“** — ако играта стане продукт, провери го в
   TMview (https://www.tmdn.org/tmview/).
8. **Тест на истински телефон**: 320 px ширина, едър текст, звук при изключен
   тих режим на iPhone.

## Проверки след deploy

```bash
curl -sI https://music-game-iva.vercel.app/ | grep -iE "strict-transport|x-frame|nosniff|content-security"
curl -s -o /dev/null -w "%{http_code}\n" https://music-game-iva.vercel.app/og.png       # 200
curl -s -o /dev/null -w "%{http_code}\n" https://music-game-iva.vercel.app/robots.txt   # 200
curl -s -o /dev/null -w "%{http_code}\n" https://music-game-iva.vercel.app/nyama        # 404
curl -s -o /dev/null -w "%{http_code}\n" https://music-game-iva.vercel.app/CLAUDE.md    # 404
```

## Какво не е направено и защо

- **CSP, който спира** — сега само докладва. Целият код и стил са вътре в
  страницата, така че политиката и без друго трябва да позволи inline; печалбата
  е малка, докато скриптът не се изнесе в отделен файл.
- **Клавиатурно управление и мащабиране** (`user-scalable=no`) — играта се играе
  с мишка или пръст; промяната е решение за самата игра, не поправка.
- **Отделна политика за поверителност** — страницата не събира и не изпраща нищо и
  го казва на началния екран. Ако играта стане публичен продукт, трябва и име и
  имейл за контакт; тях ги решаваш ти.
- **Sentry / analytics** — нова услуга с акаунт.
