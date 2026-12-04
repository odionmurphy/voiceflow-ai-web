# VoiceFlow AI — Web Business Dashboard

The web counterpart to the mobile app — login, Overview stats, Appointments,
Customers, AI Settings, and business Settings, all talking to the same
backend API your mobile app already uses.

## Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4 (CSS-first config, see `app/globals.css` for the design tokens)
- No extra state library — plain React Context for auth/business state, matching
  the mobile app's pattern

## Design
- **Palette**: blue (`#2563eb`) with a light, high-contrast background and
  restrained teal/red status colors.
- **Type**: system font stacks; builds do not need to download Google Fonts.
- **Signature element**: a small pulsing amber dot next to the logo, meant to
  read as "the AI is listening" — used sparingly (login page, sidebar) rather
  than overused throughout.

## Setup

```bash
npm install
cp .env.local.example .env.local
```

Edit `.env.local` if your backend isn't running on the default `localhost:4000`:
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

For production, set `NEXT_PUBLIC_API_URL` in the hosting provider to the public
HTTPS URL of the backend API, for example
`https://your-backend.example.com/api`. Do not use `localhost` in production.

The supplied GA4 Measurement ID (`G-F68S6KL9HY`) is configured by default.
To use a different ID, set `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` in `.env.local` and
in the Vercel project's Environment Variables; setting it to an empty value
disables analytics. The GA tag loads only after a visitor accepts all cookies;
dashboard, login, and registration routes are excluded. Consent mode grants
analytics storage only after acceptance; advertising storage remains denied.
This direct GA4 setup does not require Google Tag Manager. Avoid installing the
same GA4 tag through GTM as well, or page views may be counted twice.

Vercel provisions and renews TLS certificates for configured domains and
redirects HTTP traffic to HTTPS. Add the custom domain under the project's
**Settings → Domains** and complete the DNS verification. The production app
also sends an HSTS header after a secure request.

Run it:
```bash
npm run dev
# -> http://localhost:3000
```

Make sure your backend (`../backend`) is running first — this dashboard is
just a client for that API, it doesn't run its own database logic.

## Pages

| Route | Purpose |
|---|---|
| `/login` | Email/password login (same accounts as the mobile app) |
| `/dashboard` | Overview: today's stats (appointments, calls answered/missed), today's schedule |
| `/dashboard/appointments` | Full appointment list with cancel action |
| `/dashboard/customers` | Customer list + add-customer form |
| `/dashboard/ai-settings` | Greeting, assistant name, services, FAQ, booking rules, escalation/notification settings — same fields as the mobile app's AI Settings screen |
| `/dashboard/messages` | SMS/email log — every booking confirmation, cancellation, and reminder sent, with delivery status |
| `/dashboard/settings` | Business profile editing, Google Calendar connect, billing/subscription plan |

The sidebar includes a business switcher if you have more than one business
on your account (matches the mobile app's Settings screen behavior).

## Notes
- Auth token is stored in `localStorage` (key `voiceflow_token`) — simple and
  fine for an internal dashboard MVP, though worth moving to an httpOnly
  cookie before any public-facing launch.
- Billing is wired up (Stripe Checkout + Billing Portal, under Settings), but the
  Overview page's "Revenue" stat card is still a placeholder — it would need
  per-appointment revenue (from `ai_settings.services[].price` × completed
  appointments), which is a separate calculation from the subscription plan itself.
- Call recordings/transcripts aren't surfaced in the UI yet, even though the
  backend's `/api/calls` endpoint already returns transcript data from the
  voice pipeline — natural next addition if you want it.
