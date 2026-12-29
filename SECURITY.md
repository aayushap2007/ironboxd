# Security Policy

## Reporting a Vulnerability

If you discover a security issue in **ironboxd** (for example, in Firestore rules, authentication handling, or XSS/injection risks), please do **not** open a public issue with exploit details.

Instead, report it privately via **GitHub Security Advisories** on this repository (`Security` → `Report a vulnerability`), including:
- A brief description of the vulnerability and impact
- Steps to reproduce it
- Any suggested fix

## Security Model

- **Authentication:** End-user sign-in is handled exclusively via **Firebase Authentication (Google Sign-In)** — no passwords, custom JWTs, or hardcoded credentials are stored.
- **Database Isolation:** All Cloud Firestore collections (`workouts`, `workoutPlans`, and `profiles`) are enforced with **owner-only** access rules in [`firestore.rules`](firestore.rules), including field validation, lowercase `@handle` enforcement, and size bounds.
- **Client Firebase Config:** `firebase-applet-config.json` contains public browser SDK identifiers (not admin secrets). Data security relies on Firebase Auth token verification and Firestore Security Rules.
- **Local Completion State:** Daily exercise tick marks (`ironboxd:done:YYYY-MM-DD`) are stored only in the user's browser `localStorage` and contain no personal data.
