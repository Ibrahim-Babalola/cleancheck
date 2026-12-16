# CleanCheck

Web app for cleaning businesses: the client photographs their space, AI drafts a checklist, the client approves it, and both sides compare before/after photos against it.

**Stack:** React, TypeScript, Vite, Tailwind CSS v4, React Router. Hosted on Cloudflare (Pages) from GitHub.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Cloudflare Pages settings

- Build command: `npm run build`
- Build output directory: `dist`
- `public/_redirects` makes every path fall back to `index.html` so client-side routes work.

## Structure

```
src/
  index.css            Design tokens (colours) copied from the Figma "Colors" collection
  App.tsx              All routes: /owner/* and /client/*
  components/ui/       Button, TextField, StatusChip, ChecklistItem, tabs, photo tiles, cards…
  components/layout/   MobileScreen, ScreenHeader, Section, desktop shells
  screens/owner/       Login, SignUp, ConfirmEmail, Onboarding, Dashboard, AddClient, JobDetails, JobDay
  screens/client/      PhotoCapture, Processing, QuestionsChecklist, ReviewApprove, Dashboard,
                       ReviewCleaning, ReviewSent, ExpiredLink
  data/                Mock data + types. Screens only read from here, so the Cloudflare
                       back end later replaces this layer, not the screens.
```

## Screen map

| Route | Screen |
| --- | --- |
| `/owner/login`, `/owner/sign-up`, `/owner/confirm-email`, `/owner/onboarding` | Owner entry flow |
| `/owner/dashboard`, `/owner/dashboard/unconfirmed` | Dashboard (desktop layout from 1024px up) |
| `/owner/clients/new` | Add client |
| `/owner/jobs/amara`, `/owner/jobs/amara/day` | Job details (desktop layout) and Job day |
| `/client/photos` → `/processing` → `/checklist` → `/approve` → `/dashboard` | Client capture and approve flow |
| `/client/review`, `/client/review-sent`, `/client/expired` | After the job, and expired link |
