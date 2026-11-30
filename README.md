This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Authentication

Copy `.env.example` to `.env` and set `DATABASE_URL`. Set `INITIAL_ADMIN_EMAIL` and
`INITIAL_ADMIN_PASSWORD` (at least 12 characters), then initialize the database and
bootstrap the administrator:

```bash
npm run db:push
npm run db:seed
```

Public registration creates student accounts only. Administrators and staff can
access school management data; only administrators can change records or manage
administrator profiles. Session cookies are HTTP-only and backed by revocable,
seven-day maximum database sessions (one day unless “Remember me” is selected).

## CI/CD

GitHub Actions runs dependency installation, Prisma Client generation, linting,
type-checking, and a production build on pull requests targeting `main` and pushes
to `main`. Successful pushes deploy to Vercel production; pull requests from
branches in this repository receive Vercel preview deployments. Forked pull
requests run validation only because GitHub does not expose repository secrets to
them.

Add these repository Actions secrets before enabling deployments:

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

Set the application's required environment variables (including `DATABASE_URL`)
in the Vercel project. If the Vercel project is also configured to deploy directly
from Git, disable that automatic deployment to avoid duplicate deployments.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
