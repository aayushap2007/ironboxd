<p align="center">
  <a href="https://ironboxd.cloud.run">
    <img src="docs/screenshots/hero-banner.jpg" alt="ironboxd — minimal gym workout planner and diary" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/aayushap2007/ironboxd/actions/workflows/ci.yml">
    <img src="https://github.com/aayushap2007/ironboxd/actions/workflows/ci.yml/badge.svg" alt="CI Build" />
  </a>
  <a href="https://ironboxd.cloud.run">
    <img src="https://img.shields.io/badge/Live-ironboxd.cloud.run-ff6c12?style=flat&logo=googlecloud&logoColor=white" alt="Live App" />
  </a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=flat&logo=firebase&logoColor=black" alt="Firebase" />
  <a href="https://github.com/aayushap2007/ironboxd/releases/tag/v1.4.0">
    <img src="https://img.shields.io/badge/Release-v1.4.0-ff6c12?style=flat&logo=github&logoColor=white" alt="Release v1.4.0" />
  </a>
  <img src="https://img.shields.io/badge/PWA-Installable-22e58b?style=flat" alt="Installable PWA" />
</p>

<p align="center">
  <strong><a href="https://ironboxd.cloud.run">Open Live App</a></strong>
  &nbsp;·&nbsp;
  <a href="#screenshots">Screenshots</a>
  &nbsp;·&nbsp;
  <a href="#complete-feature-list">Every Feature</a>
  &nbsp;·&nbsp;
  <a href="#controls--gestures">Controls</a>
  &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a>
  &nbsp;·&nbsp;
  <a href="#local-development">Local Setup</a>
  &nbsp;·&nbsp;
  <a href="Ironboxd_Showcase.pdf">Showcase PDF</a>
</p>

---

**ironboxd** is a fast, minimal gym workout planner and training diary wrapped in a warm orange-and-black frosted glassmorphism interface. It opens straight into a viewport-locked stacked weekday workout deck, tracks completed exercises with one-tap tick marks, logs sessions with an interactive front/back body map and smart muscle-based auto-titles, and syncs everything securely per user via Google Sign-In and Cloud Firestore.

No account is required to explore — visitors automatically get a fully interactive **sample preview** with sample weekly plans and logged sessions.

---

## Screenshots

### Mobile Experience (`390×844`)

<p align="center">
  <img src="docs/screenshots/mobile-showcase.jpg" alt="ironboxd mobile views: Workout deck with tick marks, Diary list, and Profile with elongated Streak card" width="100%" />
</p>

### Desktop Experience (`1440×810`)

| Stacked Weekday Workout Deck | Exercise Tick Marks & Crossed-Out Mode |
| :---: | :---: |
| <img src="docs/screenshots/workout-deck.jpg" alt="Stacked overlapping weekday workout card deck" /> | <img src="docs/screenshots/workout-ticked.jpg" alt="Exercises ticked off with green checkmarks and crossed-out names" /> |
| **Edit Mode (Delete Exercises)** | **123-Exercise Library Picker** |
| <img src="docs/screenshots/workout-edit.jpg" alt="Edit mode revealing trash buttons to remove exercises" /> | <img src="docs/screenshots/exercise-library.jpg" alt="Categorized exercise library with muscle highlight thumbnails" /> |
| **Log Workout (Body Map + Auto-Title)** | **Minimal Diary List** |
| <img src="docs/screenshots/log-modal.jpg" alt="Log Workout modal showing front/back body map and auto-generated Pull Day title" /> | <img src="docs/screenshots/diary-list.jpg" alt="Minimal workout diary list grouped by month" /> |
| **Workout Detail Modal** | **Diary Month Calendar** |
| <img src="docs/screenshots/workout-detail.jpg" alt="Workout detail modal showing vertical poster, notes, and body map" /> | <img src="docs/screenshots/diary-calendar.jpg" alt="Interactive monthly workout calendar" /> |
| **Profile Counters (Fractions)** | **Profile Counters (`%` Toggle Mode)** |
| <img src="docs/screenshots/profile-overview.jpg" alt="Profile showing fraction counters for This Year, This Month, and This Week" /> | <img src="docs/screenshots/profile-percent.jpg" alt="Profile showing percentage toggle counters and monthly calendar" /> |

> Want a standalone presentation deck? Open **[`Ironboxd_Showcase.pdf`](Ironboxd_Showcase.pdf)** (11 full-bleed `16:9` retina pages).

---

## Complete Feature List

Every single feature currently built into **ironboxd**:

### 1. Workout Planner (`Workout` — Default Landing Page)
- **Viewport-Locked Static Stage (`100dvh`):** Outer page, header, pill bars, sidebar, and footer stay completely frozen with zero scrollbar and zero page bounce while switching days.
- **Stacked Overlapping Weekday Card Deck:** All 7 days (`MONDAY`–`SUNDAY`) stay mounted inside a fixed-height stage and glide smoothly on GPU `transform: translate3d`.
  - Active card stays pinned at the exact same vertical anchor (`glass-deck-active` radiant orange gradient) regardless of which day is focused.
  - Up to **2 previous days** peek above and **2 upcoming days** peek below (`glass-deck-peek` opaque-base smoked dark cards — zero ghost bleed-through).
  - Opens automatically focused on **today's weekday** with an emerald **`Today`** pill badge and a matching green indicator dot beneath today in the `MON`–`SUN` bar.
- **Multiple Smooth Navigation Controls:**
  - **Drag/scrub** left ↔ right on the `MON`–`SUN` sliding pill bar (`liveSwitch` glides the stacked cards in real time with your finger).
  - **Horizontal wheel / trackpad scroll** right over the `MON`–`SUN` pill bar.
  - **Vertical scroll wheel** on card headers, peeking strips, or margins (non-passive listener with instant direction reversal and cooldown).
  - **Touch swipe / drag** on card headers and edges with live damped finger tracking and rubber-band edge resistance.
  - **Tap any peeking day card** (clean sibling overlay button — zero nested `<button>` elements).
  - **Keyboard arrows** (`ArrowUp` / `ArrowLeft` for previous day, `ArrowDown` / `ArrowRight` for next day).
  - **Desktop Up / Down chevron buttons** next to the `MON`–`SUN` bar.
- **Strict Exercise Scroll Isolation:** Any wheel scroll or touch swipe starting inside the dark rounded exercise container **only scrolls the exercises** — it can never accidentally flip the weekday.
- **One-Tap Exercise Tick Marks & Strikethrough:**
  - Default mode replaces delete buttons with glowing circular checkmark buttons (`Check`).
  - Tapping any exercise row checks it off, lights up an emerald checkmark, **crosses out the exercise name**, softens the row opacity, and updates the live subtitle counter (`2/4 done · 4 muscles`).
  - Peeking day badges reflect progress (`2/4`), glowing emerald when every exercise for that day is finished.
  - Saved per day in browser `localStorage` under `ironboxd:done:YYYY-MM-DD`, so checkmarks persist across reloads today and automatically reset fresh tomorrow.
- **Edit / Done Mode (Safe Exercise Deletion):**
  - Header **`Edit`** pill button (pencil icon on mobile) toggles into glossy orange **`Done`** mode.
  - Replaces checkmarks with rose-tinted circular trash delete buttons (`Trash2`) to prevent accidental deletions mid-workout.
  - Automatically exits edit mode when switching days or opening the Exercise Library modal.
- **Quick Day Logging (`Log <Day>`):** Launches the Log Workout modal pre-populated with that day's date, planned muscles, poster theme, and auto-generated muscle title.
- **123-Exercise Library Picker Modal (Portaled to `document.body`):**
  - Live **text search** by exercise name, target muscle, or equipment.
  - **Category filter pills** (`All`, `Push`, `Pull`, `Legs`, `Core and Conditioning`).
  - Horizontally scrollable **muscle sub-filter chips** with a right-edge fade mask.
  - **Glowing orange muscle-highlight SVG thumbnails** ([`MuscleHighlightThumb`](src/components/MuscleHighlightThumb.tsx)) alongside every exercise.
  - **Custom exercise creator** (up to `60` characters + target muscle dropdown, up to `30` exercises per day).
  - Sticky `Done` footer with a smooth top scroll-fade mask.
  - Isolated modal scrolling that never flips days behind the modal.

### 2. Built-In Muscle & Exercise Taxonomy
- **4 Expandable Categories & 20 Muscle / Conditioning Groups:**
  - **Push** (`5` muscles · `36` exercises): Chest, Upper Chest, Front Delts, Side Delts, Triceps
  - **Pull** (`7` muscles · `39` exercises): Lats, Upper Back, Traps, Rear Delts, Lower Back, Biceps, Forearms
  - **Legs** (`5` muscles · `28` exercises): Quads, Hamstrings, Glutes, Calves, Adductors
  - **Core and Conditioning** (`3` groups · `20` exercises): Abs, Obliques, Cardio
- **123 built-in exercises** covering barbell, dumbbell, machine, cable, bodyweight, and conditioning movements (`src/data/exercises.ts`).

### 3. Log Workout Modal (`+ Log`)
- **Interactive Front / Back Body Figure FIRST** ([`BodyMapSVG`](src/components/BodyMapSVG.tsx)): Displayed at the top of the modal; tap any muscle directly on the figure to highlight and toggle it.
- **Automatic Weekday Plan Selection:** Opening `+ Log` automatically selects the muscles planned for the chosen date's weekday (and re-applies cleanly whenever you change the Date picker), with a one-tap **`Clear`** pill.
- **Live Muscle-Based Auto-Titles** (`formatAutoWorkoutTitle`):
  - Automatically generates clean titles from your selected muscle groups — never `"Tuesday Workout"`.
  - Updates live as you add or remove muscles:
    - Single group: **`Push Day`**, **`Pull Day`**, **`Leg Day`**, **`Core Day`**, **`Cardio Day`**
    - Two groups: **`Push & Pull Day`**, **`Core & Cardio Day`**, **`Legs & Cardio Day`**, etc.
    - Three or more: **`Push, Pull & Legs Day`**, **`Push, Pull, Core & Cardio Day`**, etc.
  - Respects manual title edits (typing your own title stops auto-overwrite until cleared).
- **4 Expandable Muscle Category Cards:** Clicking a category smoothly expands its specific muscle chips with live selected count badges.
- **Optional Cardio Minutes:** Appears **only** when `Cardio` is selected (`1–600` min); never auto-filled, and only shown on diary rows/posters when explicitly entered.
- **Compact Notes:** Clean 2-row optional `Notes` field (up to `1,000` characters).
- **8 Poster Themes:** `Ember`, `Lava`, `Amber`, `Copper`, `Bronze`, `Crimson`, `Graphite`, and `Obsidian` — automatically matched to the primary category and customizable anytime.
- **Edit & Log Again Modes:** Edit any saved session in place or duplicate a past session onto today's date in one click.
- **Intentional Simplicity (Removed Clutter):** No star ratings, no intensity slider, no Gym/Spot field, no tags, no key exercises box, no split preset auto-fill buttons, no automated minutes, no likes, and no heart/favorite clutter.

### 4. Diary (`Diary`)
- **Ultra-Clean Distraction-Free Layout:** Contains only the `Diary` / `Calendar` toggle, category filter pills, and your sessions (no charts, no sidebars, no likes).
- **Month-Grouped List View:** Crisp rounded glass rows with day number, weekday, mini themed [`WorkoutPoster`](src/components/WorkoutPoster.tsx), title, category label, optional cardio minutes badge, clickable muscle filter pills, and hover **Edit** / **Delete** controls.
- **Interactive Month Calendar View:** Previous/next month arrows, **`Today`** jump button, orange highlight on today, hover `+` button to log directly on any date, full title pills on desktop, and glowing tinted dots + tap-to-inspect **Selected Day Details** drawer on mobile.
- **Category & Muscle Filtering:** Filter by `Push`, `Pull`, `Legs`, or `Core & Cardio`, or click any muscle pill to filter by that exact muscle (with a clearable chip in the toolbar).
- **Workout Detail Modal** ([`WorkoutDetailModal`](src/components/WorkoutDetailModal.tsx)): Rounded showcase modal featuring the full vertical workout poster, formatted date, Notes, interactive `BodyMapSVG` muscle summary, **Log Again**, **Edit**, and **Delete** (with confirmation dialog).

### 5. Profile & Consistency (`Profile`)
- **Radiant Glass Profile Header:** Displays Google profile photo (or initial avatar), editable display name (max `80` chars), strictly lowercase `@handle` (`[a-z0-9._-]`, max `40` chars, enforced client-side and in Firestore rules), and optional bio (max `240` chars).
- **Streak Card:** Current streak + all-time best streak (`Streak · Best Xd`), compact on desktop and **full-width centered** on mobile view.
- **Clickable Fraction ↔ Percentage Counters:**
  - **This Year:** Unique days logged out of `365` (`366` in leap years) ↔ **`%`**
  - **This Month:** Unique days logged out of days in the current month ↔ **`%`**
  - **This Week:** Unique days logged out of `7` (Mon–Sun) ↔ **`%`**
  - Each card includes an animated rounded progress bar and a `DAYS` / `%` indicator pill.
- **Interactive Month Calendar:** Replaces static heatmaps with the full rounded Month Calendar (`<`, `Today`, `>`, orange today highlight, desktop workout title pills, mobile glowing color-coded dots + tap-to-inspect **Selected Day Details** drawer, and `+ Log` on any date).

### 6. Navigation, Design System & PWA
- **WhatsApp iOS-Style Liquid-Glass Sliding Pill Tabs** ([`SlidingPillTabs`](src/components/SlidingPillTabs.tsx)):
  - Used for both **`Workout | Diary | Profile`** (mobile) and **`MON`–`SUN`** (desktop & mobile).
  - Single persistent glossy orange thumb that glides on spring physics (`cubic-bezier(0.32, 0.72, 0, 1)`), supports live touch/mouse **drag scrubbing** with subtle liquid stretch & glow, rubber-band edge resistance, and **horizontal wheel/trackpad scrolling**.
- **Directional Tab Slide Transitions:** Moving right (`Workout → Diary → Profile`) slides content from the right; moving left slides from the left (respecting `prefers-reduced-motion`).
- **Desktop Glass Sidebar Rail & Opaque Mobile Sticky Chrome:** Fixed left vertical icon rail on desktop (`md:`), solid-backed `#090604` / `#140e0b` mobile sticky header & pill bar with zero scroll bleed-through.
- **Warm Orange & Black Frosted Glassmorphism:** Floating ambient orbs, subtle 3D hover lift, amber-tinted native `<input type="date">` icon, deep rounded cards (`rounded-[34px]` / `rounded-[32px]` / `rounded-full`), custom scrollbar styling, and zero horizontal overflow on `390×844` mobile.
- **Custom Orange Dumbbell Logo & Installable Shortcut (PWA):**
  - Transparent crisp logo (`public/logo.png`) on the sidebar rail and mobile header.
  - Full-bleed solid orange gradient `apple-touch-icon.png` (`180×180`) and `icon-maskable-512.png` (`512×512`) so iOS and Android home-screen shortcuts look native.
  - `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `icon-192.png`, `icon-512.png`, `og:image`, and `manifest.webmanifest` served with `application/manifest+json`.
- **Auth, Sync & Sample Preview:**
  - **Firebase Authentication (Google Sign-In)** with graceful popup-blocked detection and standalone browser link for embedded previews.
  - **Cloud Firestore Enterprise (`ironboxd-db`)** real-time `onSnapshot` listeners with owner-only security rules (`firestore.rules`) covering `workouts`, `workoutPlans`, and `profiles`.
  - **Interactive Sample Preview:** First-time visitors can browse, flip days, tick exercises, switch tabs, and inspect modals before signing in; toast notifications confirm saves, updates, deletions, and sign-in/out.
  - **Automatic Cache Control (`server.js`):** `index.html` and `manifest.webmanifest` use `Cache-Control: no-cache`, while hashed Vite `/assets/*` bundles cache `1y, immutable`.

---

## Controls & Gestures

| Action | Where | Result |
| --- | --- | --- |
| **Vertical scroll wheel** | Card headers, peeking strips, or outer margins | Flips cleanly between `MONDAY`–`SUNDAY` while keeping the page frozen |
| **Vertical scroll / swipe** | Inside the dark exercise list box | Scrolls **only** exercises (strictly isolated from day switching) |
| **Horizontal wheel / trackpad** | Over `MON`–`SUN` or mobile `Workout \| Diary \| Profile` bar | Slides smoothly across days or tabs |
| **Drag / scrub left ↔ right** | On any `SlidingPillTabs` bar | Live liquid-glass thumb tracking (`liveSwitch` glides the card deck in real time) |
| **Touch swipe / drag** | On weekday card headers and edges | Damped finger tracking with rubber-band edge resistance |
| **Tap peeking day card** | Above or below the active weekday card | Jumps directly to that day |
| **Keyboard arrows** | `Workout` tab (`ArrowUp` / `ArrowLeft`, `ArrowDown` / `ArrowRight`) | Switches to the previous or next weekday |
| **Tap exercise row** | Default view (non-edit mode) | Checks off exercise with emerald tick mark & strikethrough (`localStorage`) |
| **Click `Edit` / pencil icon** | Active weekday card header | Toggles **`Done`** mode revealing circular rose delete buttons |
| **Click `This Year` / `This Month` / `This Week`** | `Profile` tab | Toggles each counter card between exact day fraction (`X/Y`) and `%` |

---

## Architecture

```mermaid
flowchart LR
  User["Browser / Installed PWA\n(Desktop & Mobile)"]
  CR["Google Cloud Run\nExpress server.js (asia-south1)"]
  Auth["Firebase Authentication\n(Google Sign-In)"]
  DB["Cloud Firestore Enterprise\n(ironboxd-db + firestore.rules)"]
  LS["Browser localStorage\n(Daily tick marks)"]

  User -- "HTTPS / Static SPA & Manifest" --> CR
  User -- "OAuth ID Token" --> Auth
  User -- "Real-time onSnapshot\n(owner-only reads/writes)" --> DB
  User -- "ironboxd:done:YYYY-MM-DD" --> LS
  Auth -. "Verifies request.auth.uid" .-> DB
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **UI & Language** | React 18, TypeScript 5.7 |
| **Styling & Motion** | Tailwind CSS 3.4, custom frosted glassmorphism CSS, GPU `translate3d` transitions |
| **Icons** | Lucide React + custom SVG body map & muscle highlight thumbnails |
| **Build Tool** | Vite 6 |
| **Auth & Database** | Firebase Auth (Google Sign-In), Cloud Firestore Enterprise (`ironboxd-db`) |
| **Server & Hosting** | Express 4 (`server.js`) on Google Cloud Run (`asia-south1`) |
| **CI / Maintenance** | GitHub Actions (`tsc --noEmit` + `vite build`), Dependabot |

---

## Local Development

```bash
git clone https://github.com/aayushap2007/ironboxd.git
cd ironboxd
npm install
npm run dev
```

Verify types, build, and run the production server locally:

```bash
npm run check     # TypeScript typecheck (tsc --noEmit)
npm run build     # Builds production assets to dist/
npm start         # Serves dist/ on http://127.0.0.1:8080
```

> **Note:** `react`, `react-dom`, `firebase`, and `lucide-react` are placed under `devDependencies` because Vite bundles them into `dist/`. Production deploys run `npm prune --omit=dev` after building, keeping `node_modules/` down to `~5 MB` (only `express`).

### Firebase Configuration
- Client SDK configuration lives in [`firebase-applet-config.json`](firebase-applet-config.json) (public browser identifiers).
- Security rules live in [`firestore.rules`](firestore.rules) and enforce owner-only access, schema validation, size bounds, and lowercase `@handle` constraints.
- Schema documentation lives in [`firebase-blueprint.json`](firebase-blueprint.json).

---

## Deployment (Google Cloud Run)

Production serves the Vite build through Express (`server.js`) with a lightweight `/healthz` check, `no-cache` headers on `index.html` and `manifest.webmanifest`, and `1y, immutable` caching on hashed `/assets/*` bundles.

```bash
npm ci
npm run check          # TypeScript check
npm run build          # Production bundle → dist/
npm prune --omit=dev   # Trims node_modules/ to ~5 MB (express only)
```

`.gcloudignore` excludes local caches, dotfiles, `docs/`, `.github/`, `*.md`, `*.pdf`, `upload/`, and local clone directories so source uploads stay small and deploy quickly to **Google Cloud Run** (`asia-south1`, mapped to `https://ironboxd.cloud.run`).

```bash
gcloud alpha run deploy ironboxd \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --quiet
```

> Make sure your Firebase Auth authorized domains include your Cloud Run URL, custom domain, and `localhost`.

---

## Project Structure

```text
├── .github/
│   ├── ISSUE_TEMPLATE/         # Bug report, feature request & chooser config
│   ├── workflows/ci.yml        # GitHub Actions typecheck + build CI
│   ├── dependabot.yml          # Grouped weekly npm & Actions updates
│   └── pull_request_template.md
├── docs/screenshots/           # Hero banner, mobile showcase & 10 desktop shots
├── public/                     # App icons, favicons & manifest.webmanifest
├── src/
│   ├── components/
│   │   ├── BodyMapSVG.tsx      # Interactive front/back muscle figure
│   │   ├── BrandLogo.tsx       # Orange dumbbell brand icon & wordmark
│   │   ├── DiaryView.tsx       # Clean workout diary list & calendar
│   │   ├── LogWorkoutModal.tsx # Logging modal with live auto-titles
│   │   ├── MuscleHighlightThumb.tsx
│   │   ├── ProfileView.tsx     # Streak, % toggle counters & calendar
│   │   ├── SlidingPillTabs.tsx # Liquid-glass draggable pill switcher
│   │   ├── WorkoutDetailModal.tsx
│   │   ├── WorkoutPlanView.tsx # Static stacked deck, ticks & edit mode
│   │   └── WorkoutPoster.tsx   # Themed vertical workout poster cards
│   ├── data/
│   │   ├── exercises.ts        # 123 categorized exercises
│   │   └── muscles.ts          # 20 muscles, 4 categories & 8 poster themes
│   ├── utils/dates.ts          # ISO date, calendar & streak calculations
│   ├── App.tsx                 # App shell, Auth & Firestore sync
│   ├── firebase.ts             # Firebase client initialization
│   ├── index.css               # Glassmorphism styles & animations
│   ├── main.tsx                # React entrypoint
│   └── types.ts                # Shared TypeScript interfaces
├── CHANGELOG.md                # Release history
├── CODE_OF_CONDUCT.md          # Community standards (Contributor Covenant 2.1)
├── CONTRIBUTING.md             # Contributor setup & conventions
├── SECURITY.md                 # Disclosure policy & security model
├── Ironboxd_Showcase.pdf       # 13-page visual presentation PDF
├── firebase-applet-config.json # Firebase Web SDK config
├── firebase-blueprint.json     # Firestore schema specification
├── firestore.rules             # Owner-only Firestore security rules
├── server.js                   # Express server with /healthz & cache headers
└── package.json
```

---

## Contributing & Security

- Found a bug or have an idea? Open an issue using the [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml) or [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml) template.
- Want to submit changes? See [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).
- Security concerns? Please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.
- Release notes live in [CHANGELOG.md](CHANGELOG.md) and on the [Releases page (`v1.4.0`)](https://github.com/aayushap2007/ironboxd/releases/tag/v1.4.0).
