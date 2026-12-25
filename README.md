# Somewhere Someday

**Every adventure starts somewhere.**

Somewhere Someday is an original, responsive travel wishlist website. It lets people discover eight curated destinations, find places by name or country, filter by category and save their dream destinations to a personal travel journal.

## Features

- Eight destination cards with illustrative images, destination names, countries and short descriptions.
- Instant case-insensitive search by destination name or country.
- Category filters: All places, Beach, Mountain, City and Nature; search and filters work together.
- Add or remove destinations using the heart on each card.
- Separate **My Someday Journal** section displays saved destinations.
- Saved places, notes and visited status persist after refresh with `localStorage`.
- Responsive layout: four-, three-, two- or single-column destination grids according to screen width.
- Optional details dialog, alphabetical sorting, empty states and clear/reset controls.

### Original touch — My Someday Journal

Instead of a plain wishlist, each saved place has a private 300-character travel note ("why I want to go") and a **Someday / Visited** status. Saved and visited counts update immediately. Filter saved places by their status. This turns the wishlist into a small, personal travel journal without complicating the core website.

## Technology

Plain HTML5, CSS3 and vanilla JavaScript. There is no framework, database, user account, API or build step. Destination images are original AI-generated illustrative travel scenes, bundled locally and optimized as WebP; they are not photographs taken at those locations. The design is original rather than a copy of any reference website.

## Run locally

Extract the project directory. Open `dist/index.html` in a browser, or use a small local server (recommended for consistent localStorage behaviour):

```bash
python -m http.server 8000 --directory dist
```

Then visit `http://localhost:8000/`. No package installation is needed.

## Structure

```text
somewhere-someday/
├── README.md
├── dist/
│   ├── index.html         # Semantic layout, form controls and dialog
│   ├── styles.css          # Responsive editorial travel-journal design
│   ├── destinations.js     # Curated destination data
│   ├── wishlist.js         # Pure search/filter/storage/state helpers
│   ├── app.js              # DOM rendering and user interactions
│   └── assets/             # Local WebP destination images and favicon
└── tests/
    └── wishlist.test.cjs   # Automated functionality tests
```

## How it works

- The destination catalogue is a static array in `destinations.js`.
- Search, category and sorting state are combined in `filterPlaces()`.
- Wishlist entries are stored as a JSON object keyed by destination ID. Each entry contains a note, visited boolean and saved timestamp.
- `wishlist.js` validates stored data, handles corrupted/unavailable storage, and exposes testable functions.
- `app.js` renders the current state, handles events, updates counters, and saves changes. User notes are inserted as text, not raw HTML.
- Media queries adapt grids, navigation and dialog details for smaller screens.

Saved data belongs to the current browser/profile and origin. No notes are sent to a server or synced across devices. Removing a place also removes its journal note and visited status; removal of a place with a note asks for confirmation.

## Test the project

Requires Node.js 18 or later only for the tests:

```bash
node --test tests/wishlist.test.cjs
```

Six automated tests cover the catalogue, name/country search, combined filtering and sorting, saved-place storage, note/visited persistence and corrupted/unavailable storage. The UI was also checked in a browser on desktop and a 390px responsive viewport, including save/remove, search, filters, notes, visited and refresh persistence.

## Submit or deploy

### GitHub repository

Create an empty GitHub repository named `somewhere-someday` (choose public/private according to your submission instructions). In the extracted project folder:

```bash
git init
git add .
git commit -m "Build Somewhere Someday travel wishlist"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/somewhere-someday.git
git push -u origin main
```

### GitHub Pages (optional)

If your GitHub repository supports Pages, copy the files inside `dist` to a folder called `docs` in your repository, commit and push. Open **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/docs`. GitHub will show the deployed link once publication completes. All assets are relative paths, so the project can also be deployed by selecting `dist` as the publish directory on a static hosting service.

## Demo walkthrough

The accompanying silent MP4 is a short, captioned walkthrough built from genuine browser screenshots taken while testing search, category filters, the wishlist, notes, refresh persistence, removal and the mobile layout. It is a screen-capture walkthrough rather than a continuous raw screen recording.

