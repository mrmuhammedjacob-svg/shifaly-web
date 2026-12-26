# Shifaly website (2.0)

Self-help ruqya training: guided ruqya sessions with verse-by-verse recitation, the full Quran (114 surahs),
30 morning and 30 evening adhkar plus daily sets, a tasbih, authentic duas, 69 iman lessons, habits, programs,
a practitioner safety checker and contact details for personal advice.

Built with React 19, TypeScript and Vite. The same build runs as a website, as an installable web app
(manifest + service worker on an https host) and as an Android or iOS app through Capacitor.

## Run and build

    npm install
    npm run dev        # local preview
    npm run build      # static site in dist/ (relative paths, host anywhere)

## Phone app (Capacitor)

Capacitor 9 needs Node 24 or newer, plus Android Studio (Android) or Xcode (iOS).

    npm run app:sync   # build the site and copy it into android/ and ios/
    npm run android    # open in Android Studio, then Run or Build > Generate Signed Bundle
    npm run ios        # open in Xcode

The app id is `org.justmuslim.shifaly.web` so it can't clash with the existing Expo app
(`org.justmuslim.ruqya`). Change it in `capacitor.config.ts` before the first store upload if you want otherwise.
App icons still use the Capacitor defaults; generate them from the Shifaly logo with `npx @capacitor/assets generate`.

## Data

- `src/data/app.json`: adhkar sets, duas and Quranic/Prophetic collections from the Shifaly app 1.0.6 (wording unchanged).
- `src/data/lessons.json`: the app's journey of iman (17 units, 69 lessons).
- `src/data/site.json`: sessions, finder, programs, FAQ, safety checker and family guide from the earlier site.
- `public/q/*.json`: one file per surah, `[arabic, transliteration, english]` (Tanzil Uthmani, Saheeh International).
- Recitation streams from `verses.quran.com` (Quran.com's audio host). Nothing is cached or re-hosted.

Progress is stored in the browser under `ruqya.*` keys, the same keys as the earlier site, so it carries over.
Not reviewed by a scholar yet.

## Hosting

Every push to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/pages.yml`).
Live address: https://mrmuhammedjacob-svg.github.io/shifaly-web/
