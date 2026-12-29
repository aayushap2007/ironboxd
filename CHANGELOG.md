# Changelog

All notable updates to **ironboxd** are documented here.

## [1.4.0] — 2026-12-29

### Added
- **WhatsApp iOS-style Liquid Sliding Pill Tabs** (`SlidingPillTabs.tsx`) for both `Workout | Diary | Profile` (mobile) and `MON`–`SUN` (desktop & mobile), with tap, interactive left/right drag scrubbing, rubber-band resistance, live card-deck switching, and horizontal wheel/trackpad scrolling.
- **Directional Tab Transitions** (`animate-tab-right` / `animate-tab-left`) matching navigation direction.
- **Exercise Tick Marks & Crossed-Out Mode:** Completed exercises light up with an emerald checkmark, cross out their name, update `X/Y done` counters, and persist for the current date in `localStorage`.
- **Edit / Done Mode:** Replaced always-visible delete buttons with a header **Edit** pill (icon on mobile) that reveals rose-tinted trash buttons only when editing.
- **Smart Muscle-Based Auto-Titles:** Logging a planned day or toggling muscles live generates titles like `Push Day`, `Pull Day`, `Leg Day`, `Cardio Day`, `Push & Pull Day`, and `Push, Pull & Legs Day` without overwriting manual edits.
- **New Orange Dumbbell Brand Identity & PWA Icons:** Extracted clean favicons, `apple-touch-icon.png`, maskable icons, and `manifest.webmanifest` (`application/manifest+json`) so home-screen shortcuts show the logo cleanly.
- **Full-Width Centered Mobile Streak Pill:** Elongated the Streak card across mobile width while keeping it compact on desktop.
- **Visual Showcase PDF:** Added `Ironboxd_Showcase.pdf` (11-page `16:9` screenshot deck).

### Fixed
- **Strict Exercise Scroll Isolation:** Wheel scrolling and touch swiping inside the active day's exercise list never flip the weekday card.
- **Cloud Run Deploy Size:** Updated `.gcloudignore` to exclude caches, dotfiles, uploads, and PDFs.

## [1.3.0] — 2026-12-28

### Added
- **Viewport-Locked Static Workout Stage:** Locked the `Workout` tab to `100dvh` (`overflow-hidden`) with all 7 weekday cards gliding on GPU `transform: translate3d` while keeping the active card frame pinned vertically.
- **Opaque-Base Glass Deck Cards** (`.glass-deck-active` & `.glass-deck-peek`) eliminating ghost bleed-through across overlapping cards.
- **Interactive Year / Month / Week Counters** on Profile toggling cleanly between fractions (`12/365`, `9/31`, `1/7`) and percentages (`3%`, `29%`, `14%`).
- **Interactive Month Calendar on Profile** with glowing tinted dots and a tap-to-inspect **Selected Day Details** drawer on mobile.

### Changed
- **Default Landing Page:** Switched app landing tab and logo links to `Workout`.
- **Minimal Diary:** Removed `Training Consistency` chart, `Today's Plan` sidebar, `LIKES` counters, `Favorite Sessions`, and all heart/favorite UI clutter.
- **More Rounded Aesthetic:** Softened cards, modals, inputs, and mobile nav bar to full pill and deep rounded corners.

## [1.2.0] — 2026-12-25

### Added
- **Warm Orange & Black Frosted Glassmorphism Theme** with ambient floating orbs, desktop glass sidebar rail, and subtle 3D depth.
- **Workout Planner & 123-Exercise Library** across 20 muscles with glowing orange muscle-highlight SVG thumbnails (`MuscleHighlightThumb.tsx`).
- **Body Figure First Logging** (`BodyMapSVG.tsx`) with automatic weekday plan pre-selection synced to the date picker.

## [1.1.0] — 2026-12-24

### Added
- Simplified minimal logging (removed ratings, intensity, Gym/Spot, tags, key exercises, and auto-minutes).
- 4 expandable muscle categories (`Push`, `Pull`, `Legs`, `Core and Conditioning`) with optional `Cardio minutes` shown only when `Cardio` is selected.
- Strictly lowercase `@handle` enforcement on client and Firestore rules.
- Custom domain `https://ironboxd.cloud.run` mapped on Cloud Run with Firebase Auth (Google Sign-In) and Firestore Enterprise (`ironboxd-db`).
