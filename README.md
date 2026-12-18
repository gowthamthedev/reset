# RESET

A mobile-first progressive web app for tracking daily habits and sharing progress with a friend.

RESET helps you rebuild a routine without needing a perfect day. Set personal targets, log habits as you go, and see how often you meet your baseline. **Completing any five of eight habits counts as a consistent day.**

## Key features

- **Daily tracking** — Log water, protein, meals, steps, walking time, sleep, editing breaks, and daylight. Check off breakfast, lunch, and dinner to complete the meals habit.
- **Friend accountability** — Tap **Share with Friends** to open the device’s share sheet with a daily summary. It includes habit totals and any active streak, while leaving out notes, weight, and mood. If sharing is unavailable, fails, or is cancelled, RESET tries to copy the summary to the clipboard.
- **Progress over time** — Review past entries in History and compare consistent days across weeks in Insights. Optional rewards include XP, levels, streaks, and achievements.
- **Offline access and backups** — Use the app offline after the production build has been cached. Export a JSON backup from Settings and import it to restore your records.

## How it works

| Area | Implementation |
| --- | --- |
| Interface | `src/App.tsx` switches between Home, History, Insights, Profile, and Settings. `src/components/home/` contains the habit controls and daily progress summary. |
| State and storage | `src/context/AppContext.tsx` coordinates updates. `src/services/storage.ts` stores settings, records keyed by local date, and reward progress in browser `localStorage`. |
| Progress calculations | `src/domain/gamification.ts` evaluates the eight habits against daily targets. `src/domain/streaks.ts` and `src/domain/insights.ts` calculate streaks and trends. |
| Sharing | `src/domain/share.ts` formats the text summary and handles the Web Share and Clipboard APIs. |
| PWA | `vite.config.ts` configures the generated web app manifest and Workbox service worker. `src/main.tsx` registers the worker, which precaches static assets for offline use. |

## Tech stack

- **UI** — React 19, TypeScript, Tailwind CSS 4, Lucide React
- **Build and offline support** — Vite 8, vite-plugin-pwa, Workbox
- **Testing and linting** — Vitest, React Testing Library, jsdom, Oxlint

## Run locally

Use Node.js 22.12+ and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose the default targets or set your own during onboarding.

To check offline behavior, build and serve the production version.

```sh
npm run build
npm run preview
```

Open the preview URL while online, wait for the service worker to activate, then switch the browser to offline mode and reload.

Run the test suite and linter with

```sh
npm test
npm run lint
```

## Project status

RESET runs entirely in the browser. Records stay in the current browser profile, with no account or automatic cross-device sync. Export a backup before switching devices or clearing site data.
