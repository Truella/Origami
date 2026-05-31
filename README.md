# Origami — Visual Query Builder

A schema-driven visual query builder built with Next.js 16. Construct complex nested database queries through a graphical interface — no raw syntax required.

## Tech Stack

- Next.js 16 (App Router) + TypeScript (strict)
- TailwindCSS + shadcn/ui (Origami theme)
- Zustand + Immer (state management)
- DnD Kit (drag-and-drop)
- Framer Motion (animations)
- Vitest + React Testing Library (testing)
- Vercel (deployment)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Running Tests

```bash
npm run test
npm run test -- --coverage
```

## Deployment

Auto-deployed to Vercel on merge to `main`. Pull requests generate preview deployments.
