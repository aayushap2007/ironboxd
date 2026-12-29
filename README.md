<p align="center">
  <img src="public/logo.png" alt="ironboxd logo" width="84" height="84" />
</p>

<h1 align="center">ironboxd</h1>

<p align="center">
  Minimal gym workout planner &amp; diary built with a warm orange-and-black frosted glassmorphism UI.
</p>

<p align="center">
  <a href="https://ironboxd.cloud.run"><strong>Live App → ironboxd.cloud.run</strong></a>
  &nbsp;·&nbsp;
  <a href="Ironboxd_Showcase.pdf"><strong>Visual Showcase (PDF)</strong></a>
</p>

---

## Features

- **Stacked Weekday Workout Deck (`Workout`):**
  - Viewport-locked static stage (`100dvh`) with all 7 weekday cards stacked in an overlapping rounded card deck — focused automatically on today's weekday.
  - Scroll/swipe on card edges, drag the liquid-glass `MON`–`SUN` sliding pill bar, tap peeking cards, or use arrow keys to glide between days.
  - Strictly isolated inner exercise scrolling so scrolling workouts never flips the day.
  - **Exercise Checkmarks & Edit Mode:** Tap any exercise to tick it off and cross it out (saved per day in `localStorage` so it resets fresh tomorrow). Tap **Edit** to reveal delete icons.
  - **100+ Exercise Library:** Categorized across **Push**, **Pull**, **Legs**, and **Core and Conditioning** with glowing muscle-highlight SVG thumbnails and custom exercise support.
- **Minimal Workout Diary (`Diary`):**
  - Clean Diary list & interactive Month Calendar toggle with category filter pills and session detail modals.
  - **Smart Auto-Titles:** Logging a workout automatically names it from the selected muscle groups (`Push Day`, `Pull Day`, `Leg Day`, `Cardio Day`, `Push & Pull Day`, `Push, Pull & Legs Day`, etc.) and updates live unless you type a custom title.
  - **Body Figure First:** Interactive front/back `BodyMapSVG` that auto-selects the planned weekday's muscles when logging.
- **Profile & Progress (`Profile`):**
  - Editable display name, lowercase-only `@handle`, and bio.
  - Clickable **This Year** (`/365` or `/366`), **This Month**, and **This Week** (`/7`) counters that toggle between fractions and percentages, plus current/best **Streak**.
  - Interactive Month Calendar with full title pills on desktop and color-coded dots + a tap-to-inspect **Selected Day Details** drawer on mobile.
- **Smooth iOS-Style Navigation:**
  - Reusable [`SlidingPillTabs`](src/components/SlidingPillTabs.tsx) switcher for both `Workout | Diary | Profile` (mobile) and `MON`–`SUN`, supporting tap, horizontal drag/scrub with liquid lift, and trackpad/wheel horizontal scrolling.
- **Installable Web App Shortcut:**
  - Includes `manifest.webmanifest`, `apple-touch-icon.png`, `favicon.ico`, and maskable PWA icons matching the orange dumbbell logo.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Auth & Database:** Firebase Authentication (Google Sign-In) & Cloud Firestore Enterprise (`ironboxd-db`)
- **Hosting:** Express static server (`server.js`) deployed on Google Cloud Run (`asia-south1`)

## Local Development

```bash
npm install
npm run dev
```

Build for production and serve locally:

```bash
npx tsc --noEmit
npm run build
npm start
```

> **Note:** `react`, `react-dom`, `firebase`, and `lucide-react` are listed under `devDependencies` because Vite bundles them into `dist/`, allowing production containers to prune `devDependencies` cleanly after building.

## Project Structure

```text
├── public/                     # App icons, favicons, and web manifest
├── src/
│   ├── components/
│   │   ├── BodyMapSVG.tsx      # Interactive front/back muscle figure
│   │   ├── BrandLogo.tsx       # ironboxd logo component
│   │   ├── DiaryView.tsx       # Clean workout diary & calendar view
│   │   ├── LogWorkoutModal.tsx # Logging modal with live auto-titles
│   │   ├── MuscleHighlightThumb.tsx
│   │   ├── ProfileView.tsx     # Counters (% toggle) & month calendar
│   │   ├── SlidingPillTabs.tsx # Liquid-glass draggable pill switcher
│   │   ├── WorkoutDetailModal.tsx
│   │   ├── WorkoutPlanView.tsx # Viewport-locked stacked weekday deck
│   │   └── WorkoutPoster.tsx
│   ├── data/                   # Muscle metadata & 100+ exercise library
│   ├── utils/                  # Date & streak helpers
│   ├── App.tsx                 # Shell, Firebase Auth & Firestore sync
│   ├── firebase.ts             # Firebase client initialization
│   ├── index.css               # Glassmorphism styles & motion keyframes
│   └── types.ts
├── firebase-blueprint.json     # Firestore data model
├── firestore.rules             # Owner-only Firestore security rules
├── server.js                   # Express production server
└── Ironboxd_Showcase.pdf       # 11-page visual preview PDF
```

## Showcase

See **[`Ironboxd_Showcase.pdf`](Ironboxd_Showcase.pdf)** for an 11-page full-bleed `16:9` screenshot presentation of the desktop and mobile experience.
