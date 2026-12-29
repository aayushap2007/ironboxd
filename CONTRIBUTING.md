# Contributing to ironboxd

Thanks for contributing to **ironboxd**! Here's how to get up and running smoothly.

## Local Setup

```bash
git clone https://github.com/aayushap2007/ironboxd.git
cd ironboxd
npm install
npm run dev
```

Visit the printed local URL in your browser. Without signing in, the app loads a full interactive **sample preview** so you can explore and test every screen right away.

## Checks Before Opening a PR

```bash
npm run check   # TypeScript typecheck (tsc --noEmit)
npm run build   # Vite production build -> dist/
```

GitHub Actions automatically runs both checks on every push and pull request to `main`.

## Guidelines

- **Keep it minimal & rounded:** Follow the existing warm orange-and-black frosted glassmorphism classes in `src/index.css` (`glass-panel`, `glass-deck-active`, `glass-deck-peek`, `btn-3d-orange`, `btn-glass-smoke`, `btn-glass-white`).
- **Mobile + desktop parity:** Verify layout and interactions at both `390×844` (phone) and `1280×800` (desktop) — especially scrolling isolation inside `WorkoutPlanView` and dot/drawer calendars on mobile.
- **No secrets in commits:** Never commit `.env*` files, service account keys, or personal tokens.
- **Keep schema & rules in sync:** If you modify fields written to Firestore (`workouts`, `workoutPlans`, or `profiles`), update both `firestore.rules` and `firebase-blueprint.json` in the same PR.
- **Dependency placement:** Frontend packages (`react`, `react-dom`, `firebase`, `lucide-react`) are kept in `devDependencies` because Vite bundles them into `dist/`, keeping production container deploys compact (`~5 MB` `node_modules`).
