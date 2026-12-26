# Budgey

A spending tracker. Take or upload a photo of something you bought, tag it (name, amount, category, reason), then see it in a gallery, a monthly recap and a weekly spending forecast.

- **Frontend:** React 19 + Vite, plain JavaScript and CSS. No router: `App.jsx` switches screens with state.
- **Backend:** FastAPI in `backend/`, for the photo classifier and the forecast. See `backend/README.md`.
- **Data:** IndexedDB in your browser, through Dexie.

## What changed in the refactor

Features and looks stayed the same. The code underneath was reorganized.

### Summary

| Area | Before | After |
|---|---|---|
| Layout | screens and helpers mixed in `src/` | grouped by feature, plus `shared/` and `storage/` |
| `App.jsx` | screens, saving, resizing and classifier calls | switches screens and connects them to data |
| `Recap.jsx` | about 550 lines | 123; one file per slide |
| `Phototag.jsx` | about 390 lines | renamed `PhotoTag.jsx`, 131; form parts and hooks split out |
| `Gallery.jsx` | about 370 lines | 148; header, grid, details and viewer split out |
| Storage | `localStorage`, photos as text | IndexedDB (Dexie), photos as Blobs |
| Tests | 30 | 42: added categories, money, filters, recap data and migration |
| Lint | 1 error in the recap pie chart | fixed |
| Comments | some functions unexplained | plain-language comments on functions |

### Behavior differences

- Saved data is read before the app first appears.
- Data now moves to the database on first start (see **Data** below).
- If the database can't be opened after the move, the app shows a message instead of old data.
- If old saved entries are unreadable, a copy is kept under `budgey:entries.unreadable`.
- `budgeyfill.js` writes to the database once your data has moved.
- The unused `App.css` was deleted.
- New libraries: `dexie`, and `fake-indexeddb` for tests.

## Run it

You need [Node.js](https://nodejs.org) (LTS).

```
npm install
npm run dev
```

Open http://localhost:5173. For a phone-sized view in Chrome, press `F12`, then `Ctrl + Shift + M`.

Without the backend the app still works: you pick the category yourself, and no new forecast is made.

| Command | What it does |
|---|---|
| `npm test` | runs the tests |
| `npm run lint` | checks the code |
| `npm run build` | builds the release version into `dist/` |
| `npm run preview` | serves the built version |

The backend address comes from `VITE_API_URL` (default `http://localhost:8000`, see `.env.example`).

## Screens

- **Camera:** take or upload a photo, or flip the camera.
- **Tag:** name, amount, category and reason. The classifier can suggest the category. Also used to edit an entry.
- **Gallery:** totals, photos by month, filters (year, month, category, reason), details, full photo, edit and delete.
- **Recap:** a story of last month's spending, with a forecast slide on forecast months and a share card.
- **Settings:** weekly spending target. In development only, also the [seed importer](Seed%20Data%20Importer%20ReadME.md).

## Folders

`App.jsx` chooses the screen and `main.jsx` loads saved data before starting it. `index.css` holds global styles and `assets/` the icons and images.

### `src/features/`

| Folder | File | Job |
|---|---|---|
| `camera` | `Camera.jsx` | live camera, flip, shutter, upload |
| `tagging` | `PhotoTag.jsx` | the tag and edit form |
| | `CategoryField.jsx`, `ReasonPicker.jsx`, `ClassifyPill.jsx` | parts of the form |
| | `useCapture.js` | the new photo and the classifier call |
| | `useCategoryChoice.js`, `useSheetDrag.js`, `reasons.js` | category autofill, sheet dragging, reason list |
| `gallery` | `Gallery.jsx` | the gallery screen |
| | `SpendingSummary.jsx`, `RecapBanner.jsx`, `MonthSection.jsx` | header, recap button, photo grid |
| | `DetailsCard.jsx`, `PhotoViewer.jsx`, `DeleteConfirm.jsx` | opening and deleting a photo |
| | `FilterSheet.jsx`, `galleryFilter.js`, `galleryData.js` | filters and totals |
| `recap` | `Recap.jsx`, `slides/` | slide player and the slides |
| | `recapData.js`, `recapShare.js` | recap numbers and share card |
| | `icons.jsx`, `useCountUp.js` | icons and counting animation |
| `forecast` | `forecast.js`, `useForecasts.js` | when a forecast is due, and fetching it |
| | `forecastSlide.js`, `ForecastChart.jsx` | forecast slide numbers and chart |
| `settings` | `Settings.jsx`, `useSettings.js`, `seedImporter.js` | weekly target and dev importer |

### `src/shared/`

| File | Job |
|---|---|
| `api.js` | backend calls |
| `categories.js` | category names and cleanup |
| `money.js`, `image.js` | peso formatting, photo resizing |
| `useEntries.js` | add, edit and delete entries |
| `icons.js` | icon file list |

### `src/storage/`

| File | Job |
|---|---|
| `index.js` | the app loads and saves through here |
| `db.js` | database tables |
| `migrate.js` | copies and checks old data |
| `photos.js` | converts photos to and from Blobs |
| `entryStore.js`, `settingsStore.js`, `forecastStore.js` | `localStorage` reading for migration and fallback, plus input checks |

### How a photo is saved

1. `Camera.jsx` hands the photo to `useCapture.js`, which also asks the classifier for a category.
2. `PhotoTag.jsx` collects the details.
3. `App.jsx` shrinks the photo and `useEntries.js` adds the entry.
4. `storage/index.js` writes it to the database.

Each component sits beside its CSS. Smaller parts of a screen share the screen's CSS. Tests sit next to the code they test.

## Data

```json
{
  "id": "lq3k9x2abc",
  "name": "Milk Tea",
  "amount": 120,
  "category": "Beverages",
  "reason": "Reward",
  "photo": "(a Blob in the database)",
  "createdAt": "2026-11-19T08:43:00.000Z"
}
```

- **Categories:** Beverages, Footwear, Clothing, Food, or your own name under Other.
- **Reasons:** Need, Reward or Want.
- **Database `budgey`:** table `entries`, and table `kv` (entry order, settings, forecasts, migration mark).
- Only `src/storage/` reads or writes saved data (plus the `budgeyfill.js` test script).
- Photos are shrunk to at most 900px.

**Moving from `localStorage`:** on first start, the old `budgey:entries`, `budgey:settings` and `budgey:forecasts` are copied into the database and checked, including photo bytes. The old data is not deleted. If the check fails, the app keeps using `localStorage` and tries again next start.

Data stays on one device and one web address. Clearing site data deletes it, and there is no backup or export yet.

## Test data

Paste `budgeyfill.js` into the browser console, run `budgeySeedLong()`, then reload. `budgeySeedClear()` removes the fake entries.

## Deploy (Firebase Hosting)

Project `budgey-1e9e0`. You must be added to the Firebase project.

```
npm install -g firebase-tools
firebase login
npm run build
firebase hosting:channel:deploy test     # temporary test link
firebase deploy --only hosting           # main site: https://budgey-1e9e0.web.app
```

Always build first. `.env` values are fixed at build time. A test link has separate data from the main site.

## Known limits

- The camera only works on `localhost` or `https`.
- An entry's date is when it was saved, not when the photo was taken.
- The Poppins font comes from Google Fonts, so offline it falls back to another font.

## Troubleshooting

- **"Camera unavailable":** close other apps using the camera, allow it in the browser's site settings, then reload.
- **PowerShell says scripts are disabled:** use `npm.cmd` instead of `npm`.
- **Photos seem missing:** check the address. `localhost:5173` and `localhost:5174` have separate data.
