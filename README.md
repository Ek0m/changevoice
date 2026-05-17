# VoiceShift AI — SettleSettle Integration Guide 🎙️

Welcome to **VoiceShift**! This is a high-fidelity demo application demonstrating how to integrate the **SettleSettle SDK** to power an AI video dubbing workspace with **dynamic credit-based billing**, **Usage Metering**, **Paystack/Solana dynamic checkouts**, and **rewarded ad monetization**.

This project implements **zero hardcoded pricing**. All billing rates, available package prices, and visual configs are loaded dynamically from SettleSettle's cloud.

---

## 🛠️ Step-by-Step Integration Tutorial

Follow these steps to learn how to integrate SettleSettle into your own Next.js 15+ App Router projects.

### Step 1: Install SettleSettle SDK
Add the official SettleSettle SDK and Lucide icons to your Node project:

```bash
npm install settlesettle lucide-react
```

---

### Step 2: Set Environment Variables
Add your SettleSettle API credentials and parameters to your local environment file (`.env.local`):

```bash
# SettleSettle Dashboard Credentials
SETTLESETTLE_API_KEY=ss_live_xxxxxxxxxxxxxxxxxxxxxxxx
SETTLESETTLE_BASE_URL=https://api.settlesettle.uno/v1

# Demo Account Credentials (No authentication required for demo sandbox)
NEXT_PUBLIC_TEST_USER_ID=voiceshift_demo_user
NEXT_PUBLIC_TEST_USER_EMAIL=demo@voiceshift.dev
NEXT_PUBLIC_TEST_USER_NAME=Demo Creator
```

---

### Step 3: Configure SettleSettle Singleton Client
Create a singleton instance of the SettleSettle client in `lib/settle.ts` to prevent duplicate SDK instantiations during HMR (Hot Module Replacement) and serverless function executions.

```typescript
// lib/settle.ts
import { SettleSettle } from 'settlesettle'

// 1. Declare 'settle' in the global scope so it's typed everywhere
declare global {
  var settle: SettleSettle;
}

// 2. Resolve singleton instance (preventing double instantiation in Next.js HMR development mode)
const settleInstance =
  globalThis.settle ||
  new SettleSettle({
    apiKey: process.env.SETTLESETTLE_API_KEY!,
    baseUrl: process.env.SETTLESETTLE_BASE_URL,
  })

// 3. Assign to globalThis so it is globally accessible directly as 'settle'
globalThis.settle = settleInstance

// 4. Export it for standard import patterns as well
export const settle = settleInstance

```

---

### Step 4: Idempotent User Syncing
When a user mounts your dashboard or logs into your application, idempotently sync their details to the SettleSettle registry using the `users.sync` module. This ensures the user profile exists and is updated instantly in SettleSettle.

Create `app/api/settle/sync-user/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function POST(req: NextRequest) {
  try {
    const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
    const email = process.env.NEXT_PUBLIC_TEST_USER_EMAIL!
    const name = process.env.NEXT_PUBLIC_TEST_USER_NAME!

    const user = await settle.users.sync({
      externalUserId: userId,
      email,
      name,
    })

    return NextResponse.json({ ok: true, data: user })
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}
```

---

### Step 5: Bootstrap the Billing Dashboard Layout
To render your wallet badge, active packages, transaction logs, and visual appearance colors, use SettleSettle's **`billing.bootstrap(userId)`** module. This queries the entire monetization setup in a single network round-trip instead of executing 4 separate API queries.

Create `app/api/settle/bootstrap/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function GET(req: NextRequest) {
  try {
    const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
    const bootstrapData = await settle.billing.bootstrap(userId)

    return NextResponse.json({ ok: true, data: bootstrapData })
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}
```

---

### Step 6: Debit-Before-Processing & Usage Metering
When executing a paid action (like AI dubbing), implement the **debit-before-processing** pattern. If the user doesn't have sufficient credits, the SDK throws an `InsufficientCreditsError` (402), saving you from running expensive GPU models.

Create `app/api/settle/dub/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'
import { InsufficientCreditsError } from 'settlesettle'

export async function POST(req: NextRequest) {
  const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
  
  try {
    const { videoUrl, language, durationMinutes } = await req.json()
    const duration = Math.ceil(Number(durationMinutes))

    // 1. DYNAMIC COST LOOKUP: Fetch active rules from bootstrap config
    const bootstrapData = await settle.billing.bootstrap(userId)
    const activeRules = bootstrapData.walletState?.activeRules || []
    
    // Find the rule for event billing
    const billingRule = activeRules.find(r => r.eventType === 'VIDEO_MINUTE_PROCESSED')
    const costPerMinute = billingRule ? billingRule.cost : 10 // fallback
    const creditsRequired = duration * costPerMinute

    // 2. ENFORCE DEBIT BEFORE CPU/GPU WORK
    await settle.wallet.debit(userId, {
      amount: creditsRequired,
      description: `Dubbed ${duration} min video → ${language.toUpperCase()}`,
    })

    // 3. EXECUTE GPU PROCESS (simulated mock process here)
    const result = await processAIDubbing(videoUrl, language, durationMinutes)

    // 4. TELEMETRY USAGE METERING: Log non-blocking usage event
    await settle.events.track({
      userId,
      eventType: 'VIDEO_MINUTE_PROCESSED',
      quantity: duration,
      metadata: { language, creditsUsed: creditsRequired },
    })

    const { balance: newBalance } = await settle.wallet.getBalance(userId)
    return NextResponse.json({ ok: true, data: { ...result, creditsUsed: creditsRequired, newBalance } })

  } catch (error) {
    // 5. CATCH WALLET DEFICIENCIES AND RETURN 402 PAYWALL CODE
    if (error instanceof InsufficientCreditsError) {
      return NextResponse.json({
        ok: false,
        code: 'INSUFFICIENT_CREDITS',
        currentBalance: error.currentBalance,
        requestedAmount: error.requestedAmount,
      }, { status: 402 })
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}
```

---

### Step 7: Dynamic Multi-Currency Payment Checkouts
SettleSettle lets users purchase custom credit bundles. To avoid hardcoding NGN or USDC pricing, load available packages dynamically from the bootstrap parameters, match the selected package, and initialize the checkout session.

Create `app/api/settle/topup/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function POST(req: NextRequest) {
  const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
  const userEmail = process.env.NEXT_PUBLIC_TEST_USER_EMAIL!

  try {
    const { packageId, provider } = await req.json()

    // 1. DYNAMIC PACKAGES LOOKUP
    const bootstrapData = await settle.billing.bootstrap(userId)
    const availablePackages = bootstrapData.availablePackages || []
    const selectedPackage = availablePackages.find(pkg => pkg.id === packageId)

    if (!selectedPackage) {
      return NextResponse.json({ ok: false, error: 'Package not found' }, { status: 404 })
    }

    // 2. INITIALIZE SECURE CHECKOUT RAIL
    // Supports 'paystack' (Cards/Banks) or 'solana' (USDC SPL Web3 tokens)
    const selectedProvider = provider === 'solana' ? 'solana' : 'paystack'

    const paymentSession = await settle.payments.initialize({
      endUserId: userId,
      email: userEmail,
      amountKobo: selectedPackage.priceKobo, // dynamic amount
      provider: selectedProvider,
      metadata: {
        packageId: selectedPackage.id,
        credits: selectedPackage.credits,
      },
    })

    return NextResponse.json({ ok: true, data: paymentSession })
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}
```

---

### Step 8: Rewarded Ads Allocation
Award credits after a user views a rewarded ad based on the credit rate defined in your developer SettleSettle configuration.

Create `app/api/settle/ad-reward/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function POST(req: NextRequest) {
  try {
    const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
    
    // Awards dynamic credits without hardcoding inside API
    const rewardResult = await settle.billing.rewardAd(userId)

    return NextResponse.json({ ok: true, data: rewardResult })
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
}
```

---

## ⚡ Clone & Run Locally

To boot up the complete, high-fidelity VoiceShift AI Dubbing Workspace locally:

1. Clone the repository and navigate to its folder:
   ```bash
   git clone https://github.com/ek0mn/changevoice.git
   cd changevoice
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your `.env.local` file and add your credentials:
   ```bash
   cp .env.example .env.local
   ```

4. Launch the local Next.js dev server:
   ```bash
   npm run dev
   ```

5. Open your browser to `http://localhost:3000` to view the beautiful workspace!

---

*Built by [Pathy Technology Limited](https://settlesettle.uno) — Revenue OS for African Developers.*
