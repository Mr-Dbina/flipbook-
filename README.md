# Flipbook Studio

Kiosk-style web app for recording a short video, applying a frame and filter, and exporting a printable flipbook PDF. Built with Next.js 16, React 19, and Tailwind v4. Everything runs client-side.

## Prerequisites

- Node.js 20+
- A package manager: `bun`, `npm`, `pnpm`, or `yarn`
- A modern browser with camera access (Chrome, Edge, or Firefox recommended)

## Getting started

```bash
# Install
bun install        # or: npm install

# Run the dev server
bun run dev        # or: npm run dev
```

Open <http://localhost:3000> and grant camera permission.

## Scripts

| Bun             | npm             | What it does                              |
| --------------- | --------------- | ----------------------------------------- |
| `bun run dev`   | `npm run dev`   | Start the dev server on port 3000         |
| `bun run build` | `npm run build` | Production build                          |
| `bun run start` | `npm run start` | Serve the production build                |
| `bun run lint`  | `npm run lint`  | Run ESLint                                |

## Project layout

```
app/
  layout.tsx         Root layout, fonts, BoothProvider
  page.tsx           Idle landing screen
  globals.css        Tailwind v4 + design tokens

  welcome/           Intro
  capture/           Camera + recording
  frame/             Pick a frame style
  enhance/           Apply filters
  payment/           Payment screen
  output/            Preview + export PDF

  _components/       Shared UI
  _lib/              Booth context, frame extraction, filters, PDF builder

public/              Static assets
```

User flow: `/  →  /welcome  →  /capture  →  /frame  →  /enhance  →  /payment  →  /output`. Shared state lives in `app/_lib/booth-context.tsx`.

## Conventions

- Import from project root with `@/...` (e.g. `@/app/_components/icons`)
- `_components` and `_lib` folders are ignored by the router — keep shared code there
- Client components need `"use client"` at the top
- Style with Tailwind utilities; design tokens live in `app/globals.css`
- This is **Next.js 16** — APIs differ from older versions. Check `node_modules/next/dist/docs/` before relying on patterns you remember from 13/14
