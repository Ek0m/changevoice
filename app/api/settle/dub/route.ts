import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'
import { InsufficientCreditsError } from 'settlesettle'

// Dynamic event type name for dubbing cost mapping
const BILLING_EVENT_TYPE = 'VIDEO_MINUTE_PROCESSED'
const FALLBACK_COST_PER_MINUTE = 10

// Mock AI Video Dubbing simulated process
async function mockDubVideo(videoUrl: string, language: string, durationMinutes: number) {
  // Simulate processing delay (scaled by duration)
  await new Promise(r => setTimeout(r, Math.max(2000, durationMinutes * 1200)))
  
  const flagMap: Record<string, string> = {
    yo: '🇳🇬 Yoruba',
    ha: '🇳🇬 Hausa',
    sw: '🇰🇪 Swahili',
    ig: '🇳🇬 Igbo',
    am: '🇪🇹 Amharic',
    fr: '🌍 French',
  }
  const langLabel = flagMap[language] || language

  return {
    originalLanguage: 'English',
    targetLanguage: langLabel,
    durationMinutes,
    transcript: `[Dubbed Transcript (${langLabel}) for: ${videoUrl}]
    
1. (0:00 - 0:15) Transcribing original english audio... Done.
2. (0:15 - 0:30) Translating neural tokens to ${langLabel}... Done.
3. (0:30 - ${durationMinutes}:00) Synthesizing high-fidelity local dialect voice dubs... Done.

Dubbing successfully completed. Duration: ${durationMinutes} minutes. Clean audio track generated.`,
    audioUrl: `/mock-audio/dubbed_${language}.mp3`,
    confidence: +(0.92 + Math.random() * 0.06).toFixed(2),
  }
}

export async function POST(req: NextRequest) {
  const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
  
  try {
    const { videoUrl, language, durationMinutes } = await req.json()

    if (!videoUrl || !language || !durationMinutes) {
      return NextResponse.json(
        { ok: false, error: 'videoUrl, language, and durationMinutes are required' },
        { status: 400 }
      )
    }

    const duration = Math.ceil(Number(durationMinutes))

    // 1. DYNAMIC PRICING LOOKUP: Fetch active rules from the SettleSettle bootstrap endpoint
    const bootstrapData = await settle.billing.bootstrap(userId)
    const activeRules = bootstrapData.walletState?.activeRules || []
    
    // Find the rule for video minutes processing
    const billingRule = activeRules.find(r => r.eventType === BILLING_EVENT_TYPE)
    const costPerMinute = billingRule ? billingRule.cost : FALLBACK_COST_PER_MINUTE
    
    const creditsRequired = duration * costPerMinute

    // 2. DEBIT WALLET BEFORE AI PROCESSING
    await settle.wallet.debit(userId, {
      amount: creditsRequired,
      description: `Dubbed ${duration} min video → ${language.toUpperCase()}`,
      metadata: { videoUrl, language, durationMinutes },
    })

    // 3. RUN MOCK AI DUBBING PROCESS
    const result = await mockDubVideo(videoUrl, language, durationMinutes)

    // 4. TELEMETRY EVENT TRACKING (Non-blocking but executed here)
    try {
      await settle.events.track({
        userId,
        eventType: BILLING_EVENT_TYPE,
        quantity: duration,
        metadata: { language, videoUrl, creditsUsed: creditsRequired },
      })
    } catch (evtErr) {
      console.warn('Telemetry event tracking failed (non-blocking):', evtErr)
    }

    // 5. GET REFRESHED WALLET STATE
    const { balance: newBalance } = await settle.wallet.getBalance(userId)

    return NextResponse.json({
      ok: true,
      data: {
        ...result,
        creditsUsed: creditsRequired,
        costPerMinute,
        newBalance,
      },
    })

  } catch (error) {
    console.error('Dub processing error:', error)

    // 6. DETECT INSUFFICIENT CREDITS ERROR AND ENFORCE PAYWALL (402)
    if (error instanceof InsufficientCreditsError) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Insufficient credits in wallet',
          code: 'INSUFFICIENT_CREDITS',
          currentBalance: error.currentBalance,
          requestedAmount: error.requestedAmount,
        },
        { status: 402 }
      )
    }

    // Check by properties if typing mapping differs
    const errObj = error as any
    if (errObj.status === 402 || errObj.code === 'INSUFFICIENT_CREDITS') {
      return NextResponse.json(
        {
          ok: false,
          error: 'Insufficient credits in wallet',
          code: 'INSUFFICIENT_CREDITS',
          currentBalance: errObj.currentBalance || 0,
          requestedAmount: errObj.requestedAmount || 0,
        },
        { status: 402 }
      )
    }

    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Dubbing process failed',
      },
      { status: 500 }
    )
  }
}
