# BoutLit — Setup Guide
## No downloads required. Everything runs in your browser.

---

## How this works

You can't install Node.js locally — that's fine.
**StackBlitz** runs a full Node.js environment inside your browser tab.
You sign up for free accounts on each service below (all have permanent free tiers), then paste the keys into `.env.local`.

---

## Step 1 — Open the project in StackBlitz

1. Go to **https://stackblitz.com**
2. Sign in with GitHub (free)
3. Click **"Upload project"** (or drag the `BoutLit app` folder onto the page)
4. StackBlitz installs dependencies and starts the dev server automatically in the browser — no terminal, no Node install needed

> Alternatively: go to **https://stackblitz.com/fork/nextjs** to get a blank Next.js project, then paste these files in using the file tree on the left.

---

## Step 2 — Free services to sign up for

All free. All browser-based signup. No downloads.

### Database — Neon (free Postgres)
- Go to **https://neon.tech** → Sign up free
- Create a project → copy the **Connection string**
- Paste as `DATABASE_URL` in `.env.local`
- Free tier: 500 MB storage, always on

### Payments — Stripe (free test mode)
- Go to **https://stripe.com** → Sign up
- Dashboard → Developers → API keys
- Copy **Secret key** (`sk_test_...`) → `STRIPE_SECRET_KEY`
- Copy **Publishable key** (`pk_test_...`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- For webhooks in dev: use **Stripe's hosted webhook** — Dashboard → Webhooks → Add endpoint → paste your StackBlitz URL + `/api/stripe/webhook` → copy the signing secret → `STRIPE_WEBHOOK_SECRET`
- Free forever in test mode; real payments need identity verification (also free)

### Live Video — Agora (free tier)
- Go to **https://console.agora.io** → Sign up free
- Create a project → Enable **App Certificate**
- Copy **App ID** → `AGORA_APP_ID` and `NEXT_PUBLIC_AGORA_APP_ID`
- Copy **App Certificate** → `AGORA_APP_CERTIFICATE`
- Free tier: **10,000 minutes/month** (enough for a real launch)

### Live Chat — Pusher (free tier)
- Go to **https://pusher.com** → Sign up free → Create a Channels app
- Copy App ID, Key, Secret, Cluster from the app's Keys tab
- Free tier: 200,000 messages/day, 100 concurrent connections

### Auth secret
- Go to **https://generate-secret.vercel.app/32** — copy the string → `NEXTAUTH_SECRET`

---

## Step 3 — Fill in `.env.local`

Open `.env.local` in StackBlitz and paste your values:

```
DATABASE_URL="postgresql://..."

NEXTAUTH_SECRET="your-random-secret"
NEXTAUTH_URL="https://your-stackblitz-preview-url"

STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

AGORA_APP_ID="your-agora-app-id"
AGORA_APP_CERTIFICATE="your-agora-certificate"
NEXT_PUBLIC_AGORA_APP_ID="your-agora-app-id"

PUSHER_APP_ID="..."
PUSHER_KEY="..."
PUSHER_SECRET="..."
PUSHER_CLUSTER="us2"
NEXT_PUBLIC_PUSHER_KEY="..."
NEXT_PUBLIC_PUSHER_CLUSTER="us2"
```

---

## Step 4 — Run database migrations

In the StackBlitz terminal (bottom panel), run:
```
npx prisma db push
```

This creates all the tables in your Neon database automatically.

---

## Step 5 — You're live

StackBlitz gives you a preview URL like `https://xyz.stackblitz.io` — that's your app running.

---

## Step 6 — Deploy for free on Vercel

When you're ready to share with real users:

1. Go to **https://vercel.com** → Sign up with GitHub
2. Click **Import Project** → connect your GitHub repo (StackBlitz can push to GitHub)
3. Add all `.env.local` variables in Vercel's Environment Variables settings
4. Update `NEXTAUTH_URL` to your Vercel URL (e.g. `https://boutlit.vercel.app`)
5. Deploy — free on Vercel's Hobby plan forever

---

## Fee breakdown recap

| Party | Gets | Example on $100 sale |
|---|---|---|
| Seller | **80%** | $80 |
| Buyer cashback (wallet) | **15%** | $15 auto-credited |
| Platform keeps | **5%** | $5 |

The 20% Stripe `application_fee_amount` is taken automatically at checkout.
The 15% wallet credit is posted the moment Stripe fires `payment_intent.succeeded`.

---

## Total monthly cost at zero scale: $0
| Service | Free tier limit |
|---|---|
| Neon Postgres | 500 MB, always free |
| Vercel hosting | Unlimited hobby deploys |
| Stripe | Free in test mode; 2.9% + 30¢ per real transaction (industry standard) |
| Agora video | 10,000 min/month free |
| Pusher chat | 200k messages/day free |
