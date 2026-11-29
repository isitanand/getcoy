# Coy — Discover Tab

A mobile-first swipe discovery tab built for Coy using Next.js (App Router), TypeScript, Tailwind CSS, and local JSON persistence.

## Overview

This project implements a standalone **Discover** experience alongside a blank **Home** placeholder tab in a bottom navigation bar:

- **32 seeded profiles** with name, age, photo, short bio, city/college, and interests.
- **10 pre-seeded incoming likes** (with a few placed near the top of the deck so mutual matches happen quickly during a demo).
- **Swipe & keyboard controls**: drag cards left/right on mobile or desktop, use the **Pass (`✕`)** and **Like (`♥`)** buttons, or press `←` / `→` arrow keys.
- **Mutual-only matching**: liking someone who already liked you triggers an **"It's a match!"** modal and adds them to the **Matches** view.
- **Privacy by design**: `GET /feed` never returns who has liked the user, and `POST /swipe` never reveals an unreciprocated like when you pass.
- **Persistent state**: all swipes and mutual matches are saved to `data/store.json` and survive page reloads.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js Route Handlers (`/feed`, `/swipe`, `/matches`, `/reset`)
- **Storage**: Atomic local JSON store (`data/store.json`)
- **Testing**: Node's built-in test runner (`tsx --test`)

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/feed` | Returns profiles the logged-in user has not swiped on yet (without exposing incoming likes). |
| `POST` | `/swipe` | Accepts `{ "profileId": string, "action": "like" \| "pass" }`. Records the swipe, returns `{ recorded, isMatch, match }`, and rejects duplicate swipes (`409`). |
| `GET` | `/matches` | Returns all mutual matches sorted newest-first. |
| `POST` | `/reset` | Resets `data/store.json` back to the initial seeded state for demo testing. |

## Project Structure

```text
src/
├── app/
│   ├── feed/route.ts         # GET /feed
│   ├── swipe/route.ts        # POST /swipe
│   ├── matches/route.ts      # GET /matches
│   ├── reset/route.ts        # POST /reset
│   ├── layout.tsx
│   ├── globals.css
│   └── page.tsx              # Tab shell (blank Home + Discover)
├── components/
│   ├── DiscoverView.tsx      # Feed/Matches state, keyboard shortcuts, empty state
│   ├── SwipeCard.tsx         # Draggable card with rotation & LIKE/PASS stamps
│   ├── MatchModal.tsx        # "It's a match!" modal
│   ├── MatchesView.tsx       # Mutual matches list
│   └── ProfilePhoto.tsx      # Profile image with initials fallback
└── lib/
    ├── types.ts              # Shared TypeScript interfaces
    ├── seed.ts               # 32 mock profiles + 10 server-side incoming likes
    ├── store.ts              # Atomic JSON read/write/reset helpers
    ├── discovery.ts          # Core feed, swipe, and matching business logic
    └── __tests__/
        └── discovery.test.ts # Unit tests for matching, persistence, and privacy
```

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tests & Verification

```bash
npm test
npm run lint
npm run build
```
