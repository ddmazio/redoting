# ting · navigable prototype

A live, clickable version of the **Ting 2.0** design (FBAUL, Interaction Design 2024–25): a wearable and app that helps Gen Z meet people in real life. *The body senses it first.*

All 53 screens of the Figma file work as one app: sign-up, the questions, searching, the match, the walk to meet, the live interaction, the body-data summary and the settings. The wearable doesn’t exist, so pairing, vibration and body signals are simulated. What you type stays in your browser (localStorage).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

On a computer the app shows as a phone-sized screen, with a list of every screen beside it (numbered like the Figma frames) and shortcuts to start over, skip sign-up or get a new match. On a phone it runs full screen.

To record the screen, open `/?rec`: only the app shows, with square corners and a flat background. `/?rec=off` brings the list back.

## Stack

Vite, React 19, TypeScript, React Router. No backend. Deploys to Vercel as a static site (`vercel.json` sends every route to the app).

## Where things are

| Path | What |
|---|---|
| `src/screens/onboarding.tsx` | Splash, sign in, sign-up steps, pairing, permissions, consent |
| `src/screens/home.tsx` | Questions, Home, Connections, disconnected device |
| `src/screens/match.tsx` | Searching, match, waiting, map, safety, report, live interaction, after the meeting |
| `src/screens/summary.tsx` | Interaction summary (4 signals, 7 days, empty states) |
| `src/screens/profile.tsx` | Profile and settings |
| `src/data.ts` | All mock content (people, questions, summary charts) |
| `src/state.tsx` | App state, saved in localStorage |
| `src/ui.tsx`, `src/styles.css` | Shared components and design tokens from the Figma file |
