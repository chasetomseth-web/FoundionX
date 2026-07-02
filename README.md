# wiastro

An all-in-one e-commerce operating system built with Next.js 15, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Next.js 15** — App Router, server components, optimized performance
- **React 19** — Latest React with enhanced capabilities
- **Tailwind CSS** — Utility-first styling
- **Prisma + PostgreSQL** — Type-safe database ORM
- **Supabase** — Auth and realtime
- **Stripe** — Payments and webhooks
- **Brevo** — Transactional email
- **GoAffPro** — Affiliate tracking

## 🛠️ Installation

1. Install dependencies:
```bash
   npm install
```

2. Set up your environment variables:
```bash
   cp .env.example .env
```

3. Run database migrations:
```bash
   npx prisma migrate dev
```

4. Start the development server:
```bash
   npm run dev
```

5. Open [http://localhost:4028](http://localhost:4028)

## 📁 Project Structure
src/
├── app/              # Next.js App Router pages and API routes
├── components/       # Reusable UI components
├── contexts/         # React context providers
├── lib/              # Utilities, DB client, helpers
├── providers/        # Query and auth providers
├── styles/           # Global styles
prisma/
├── schema.prisma     # Database schema
├── migrations/       # Migration history

## 📦 Available Scripts

- `npm run dev` — Start development server on port 4028
- `npm run build` — Build for Cloudflare Workers (Next.js + OpenNext)
- `npm run serve` — Start production server (for local testing)
- `npm run lint` — Run ESLint
- `npm run lint:fix` — Auto-fix ESLint issues
- `npm run format` — Format with Prettier
- `npm run type-check` — TypeScript check

## ☁️ Cloudflare Deployment

This project deploys to Cloudflare Workers via OpenNext:

1. Build: `npm run build` (delegates to `opennextjs-cloudflare build`, which runs `prisma generate && next build` internally)
2. Deploy: Use the `cloudflare/wrangler-action` in GitHub Actions or run `wrangler deploy`

### Required Environment Variables (Cloudflare Pages)

Set these in your Cloudflare Pages project settings:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key
- `NEXT_PUBLIC_SITE_URL` — `https://wiastro.com`
- `DATABASE_URL` — PostgreSQL connection string
- `STRIPE_SECRET_KEY` — Stripe secret key
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook secret
- `RESEND_API_KEY` — Resend API key
- `CLOUDFLARE_API_TOKEN` — Cloudflare API token (for DNS management)
- `CLOUDFLARE_ZONE_ID` — Cloudflare zone ID

