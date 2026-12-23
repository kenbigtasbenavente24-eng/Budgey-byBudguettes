# Budgey

A spending tracker. Take or upload a photo of something you bought, tag it (name, amount, category, reason), then see it in a gallery, a monthly recap and a weekly spending forecast.

- **Frontend:** React 19 + Vite, plain JavaScript and CSS. No router: `App.jsx` switches screens with state.
- **Backend:** FastAPI in `backend/`, for the photo classifier and the forecast. See `backend/README.md`.
- **Data:** IndexedDB in your browser, through Dexie.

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

```
src/
  App.jsx, main.jsx, index.css
  features/
    camera/  tagging/  gallery/  recap/  forecast/  settings/
  shared/    backend calls, categories, money, icons, photo resizing, entry list
  storage/   database, migration, loading and saving
  assets/    icons and images
```

Each component sits beside its CSS. Smaller parts of a screen share the screen's CSS file. Tests are next to the code they test.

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
