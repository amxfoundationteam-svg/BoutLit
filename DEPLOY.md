# BoutLit — Deploy to BoutLit.com (GitHub + Vercel, Free)

## What you need (all free, all browser-based)
- GitHub account → github.com
- Vercel account → vercel.com
- Neon Postgres → neon.tech
- Stripe account → stripe.com
- Agora account → console.agora.io
- Pusher account → pusher.com

---

## Step 1 — Push code to GitHub

1. Go to **github.com** → click **+** → **New repository**
2. Name it `boutlit` → set to **Private** → click **Create repository**
3. GitHub will show you commands. Use the ones under "push an existing repository":

You can't run git locally — use **GitHub Desktop** (browser-uploadable) or:
- In StackBlitz: Terminal → `git init && git add . && git commit -m "initial" && git remote add origin https://github.com/YOUR_USERNAME/boutlit.git && git push -u origin main`
- Or: drag the entire `BoutLit app` folder to **github.com/new** using the file upload option

---

## Step 2 — Set up Neon database

1. Go to **neon.tech** → Sign up free → Create project named `boutlit`
2. Click **SQL Editor** → paste and run everything from `prisma/neon-setup.sql`
3. Copy your **Connection string** (looks like `postgresql://user:pass@host/boutlit`)

---

## Step 3 — Connect Vercel to GitHub

1. Go to **vercel.com** → Sign up with GitHub
2. Click **Add New Project** → Import your `boutlit` repo
3. Framework: **Next.js** (auto-detected)
4. Click **Environment Variables** → add all of these:

```
DATABASE_URL          = postgresql://... (from Neon)
NEXTAUTH_SECRET       = (random string from randomkeygen.com → "256-Bit Hex")
NEXTAUTH_URL          = https://boutlit.com

STRIPE_SECRET_KEY          = sk_live_... (or sk_test_... for testing)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = pk_live_... (or pk_test_...)
STRIPE_WEBHOOK_SECRET      = whsec_... (from Stripe webhook setup below)

AGORA_APP_ID               = (from console.agora.io)
AGORA_APP_CERTIFICATE      = (from console.agora.io)
NEXT_PUBLIC_AGORA_APP_ID   = (same as AGORA_APP_ID)

PUSHER_APP_ID         = (from pusher.com)
PUSHER_KEY            = (from pusher.com)
PUSHER_SECRET         = (from pusher.com)
PUSHER_CLUSTER        = us2
NEXT_PUBLIC_PUSHER_KEY     = (same as PUSHER_KEY)
NEXT_PUBLIC_PUSHER_CLUSTER = us2
```

5. Click **Deploy** — Vercel builds and deploys automatically

---

## Step 4 — Point BoutLit.com to Vercel

1. In Vercel → your project → **Settings** → **Domains**
2. Click **Add Domain** → type `boutlit.com` → click Add
3. Vercel shows you DNS records to add
4. Log into your domain registrar (wherever you bought BoutLit.com)
5. Find DNS settings → add the records Vercel showed you (usually an A record and CNAME)
6. Wait up to 24 hours for DNS to propagate (usually under 1 hour)

---

## Step 5 — Set up Stripe webhook

After deploy, set up Stripe to send payment events to your app:

1. Go to **stripe.com** → Dashboard → Developers → Webhooks
2. Click **Add endpoint**
3. URL: `https://boutlit.com/api/stripe/webhook`
4. Events to listen for: `payment_intent.succeeded`, `payment_intent.payment_failed`
5. Copy the **Signing secret** → add as `STRIPE_WEBHOOK_SECRET` in Vercel env vars
6. Redeploy in Vercel (Settings → Deployments → Redeploy)

---

## Step 6 — Test everything

1. Visit **boutlit.com** → you should see the homepage
2. Click **Sign up free** → create a buyer account
3. Create a seller account → go to Dashboard → Connect Stripe
4. Create a stream → Go live (needs camera permission)
5. In another browser → visit the stream → buy a product (use Stripe test card `4242 4242 4242 4242`)
6. Check buyer wallet → should show 15% cashback credited

---

## Fee flow recap

| | Amount | Example on $100 |
|---|---|---|
| Buyer pays | 100% | $100 |
| Seller receives | 80% | $80 (via Stripe Connect) |
| Buyer wallet credit | 15% | $15 (auto after payment) |
| Platform keeps | 5% | $5 |

The 20% platform fee is taken automatically at Stripe checkout via `application_fee_amount`.
The 15% cashback is credited by the Stripe webhook when `payment_intent.succeeded` fires.
