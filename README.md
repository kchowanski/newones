# New Ones — strona wizytówka

Statyczna strona (HTML + CSS + odrobina JS), bez części serwerowej. Hosting: GitHub Pages.
Strony są generowane przez [Eleventy](https://www.11ty.dev/) z szablonów i plików z treścią.
Treść można edytować w panelu pod adresem `/admin` (Sveltia CMS).

## Struktura
- `src/_data/*.json` — **treść** stron (teksty, zdjęcia, galerie); te pliki zmienia panel
  - `site.json` — dane firmy, telefony, stopka (wspólne dla wszystkich stron)
  - `home.json`, `onas.json`, `budowa.json`, `wykonczenia.json`, `realizacje.json`, `kontakt.json`
- `src/*.njk` — **układ** poszczególnych stron (HTML z miejscami na treść)
- `src/_includes/base.njk` — wspólny `<head>`, nagłówek z menu, pasek CTA, stopka
- `src/_includes/macros.njk` — zdjęcia, baner podstrony, akordeon z etapami, galeria
- `src/admin/` — panel: `config.yml` określa, które pola są edytowalne
- `assets/css/style.css` — wygląd; kolory firmowe na górze pliku (`--orange`, `--bg`)
- `assets/js/main.js` — menu mobilne, akordeony, galeria (lightbox)
- `assets/img/uploads/` — zdjęcia wgrane przez panel (już zmniejszone, bez EXIF/GPS)
- `eleventy.config.js` — budowanie: filtry do zdjęć, markdownu, telefonów

Wynik trafia do `_site/` (nie jest w repozytorium — buduje go GitHub Actions).

## Panel do edycji (`/admin`)
Panel zapisuje zmiany bezpośrednio w tym repozytorium (commit na `main`), a GitHub Actions
w ciągu ~1–2 minut przebudowuje i publikuje stronę. Nie ma serwera ani bazy danych.

**Dostęp dla nowej osoby (jednorazowo):**
1. Osoba zakłada darmowe konto na github.com i włącza *Settings → Emails → Keep my email addresses private*
   (inaczej jej adres e-mail będzie widoczny w historii publicznego repozytorium).
2. Właściciel repo: *Settings → Collaborators → Add people* → login tej osoby (rola *Write*). Osoba akceptuje zaproszenie.
3. Osoba tworzy token: github.com → *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*:
   - *Resource owner*: właściciel repo, *Repository access*: *Only select repositories* → `newones`
   - *Permissions → Repository permissions → Contents*: **Read and write**
   - *Expiration*: np. rok (po wygaśnięciu trzeba wygenerować nowy)
4. Wchodzi na `https://<adres strony>/admin/` → *Sign In Using Access Token* → wkleja token.
   Przeglądarka go zapamięta. Token traktować jak hasło.

**Zdjęcia:** panel sam zmniejsza je do maks. 2400 px, zamienia na WebP i usuwa metadane (w tym GPS),
zanim wyśle je do repozytorium. Przy budowaniu powstają dodatkowo mniejsze wersje (miniatury, `srcset`).
Nie wrzucaj oryginałów z telefonu bezpośrednio przez github.com — ominą to czyszczenie.

**Zmiana układu strony** (nowa sekcja, nowe pole): dodaj pole do pliku JSON w `src/_data/`,
użyj go w szablonie `src/*.njk` i dopisz do `src/admin/config.yml`, żeby było widoczne w panelu.

## Aktualizacja panelu
Panel (Sveltia CMS) ładuje się w przypiętej wersji z kontrolą integralności (`src/admin/index.html`),
bo ten skrypt ma dostęp do tokenu z prawem zapisu. Aby zaktualizować (np. 2–3 razy w roku):
1. Wybierz wersję sprzed co najmniej 2 tygodni z https://www.npmjs.com/package/@sveltia/cms?activeTab=versions
2. Policz skrót i podmień numer wersji oraz `integrity`:
   ```
   curl -s https://unpkg.com/@sveltia/cms@WERSJA/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A
   ```
   (wynik poprzedź `sha384-`). Po wdrożeniu sprawdź, czy panel się otwiera.

## Fonty
Bebas Neue i Montserrat (licencja SIL OFL) są w `assets/fonts/` i ładują się z tej strony, a nie z serwerów
Google (bez przekazywania adresów IP odwiedzających do Google). Deklaracje `@font-face` są na początku `style.css`.

## Przejścia między stronami
`@view-transition` na końcu `style.css`: nagłówek i pasek kontaktu zostają na miejscu, treść się przenika.
Działa w Chrome/Edge/Safari 18.2+, w pozostałych przeglądarkach strona przeładowuje się zwyczajnie.

## Zmiany w CSS/JS
Linki do `style.css` i `main.js` mają numer wersji (`?v=4`). Po zmianie tych plików podbij `assetVersion`
w `src/_data/build.js`, żeby przeglądarki odwiedzających pobrały nową wersję zamiast starej z pamięci.

## Podgląd lokalny
Wymaga Node.js 20+.
```
npm install
npm start
```
i otwórz http://localhost:8080 (strona przebudowuje się sama po każdej zmianie).
Panel lokalnie: http://localhost:8080/admin/ → *Work with Local Repository* → wskaż folder repozytorium
(zmiany zapisują się w plikach na dysku, bez commitów).

## Publikacja na GitHub Pages
1. Utwórz repozytorium i wypchnij pliki do gałęzi `main`.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**
   (publikację robi `.github/workflows/deploy.yml` po każdym pushu na `main`).
3. Własna domena: Settings → Pages → Custom domain → `newones.pl` (lub `www.newones.pl`).
   W DNS domeny ustaw rekordy A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   oraz CNAME `www` → `<login>.github.io`. **Nie zmieniaj rekordów MX** — obsługują pocztę w Google Workspace.
4. Zaznacz *Enforce HTTPS*.
