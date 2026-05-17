import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function POST(req: NextRequest) {
  const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
  const userEmail = process.env.NEXT_PUBLIC_TEST_USER_EMAIL!

  try {
    const { packageId, provider } = await req.json()

    if (!packageId) {
      return NextResponse.json(
        { ok: false, error: 'packageId is required' },
        { status: 400 }
      )
    }

    // 1. DYNAMIC PACKAGES LOOKUP: Fetch available packages from bootstrap
    const bootstrapData = await settle.billing.bootstrap(userId)
    const availablePackages = bootstrapData.availablePackages || []

    const selectedPackage = availablePackages.find(pkg => pkg.id === packageId)

    if (!selectedPackage) {
      return NextResponse.json(
        { ok: false, error: `Credit package not found for ID: ${packageId}` },
        { status: 404 }
      )
    }

    // 2. INITIALIZE PAYMENT SESSION VIA PAYMENTS ENGINE
    // Default checkout is paystack, but can be overridden with solana
    const selectedProvider = provider === 'solana' ? 'solana' : 'paystack'

    const paymentSession = await settle.payments.initialize({
      endUserId: userId,
      email: userEmail,
      amountKobo: selectedPackage.priceKobo,
      provider: selectedProvider,
      metadata: {
        packageId: selectedPackage.id,
        credits: selectedPackage.credits,
        packageName: selectedPackage.name,
      },
    })

    return NextResponse.json({
      ok: true,
      data: {
        checkoutUrl: paymentSession.checkoutUrl,
        reference: paymentSession.reference,
        packageName: selectedPackage.name,
        priceKobo: selectedPackage.priceKobo,
        credits: selectedPackage.credits,
        provider: selectedProvider,
      },
    })

  } catch (error) {
    console.error('Failed to initialize payment topup:', error)
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Payment initialization failed',
      },
      { status: 500 }
    )
  }
}
