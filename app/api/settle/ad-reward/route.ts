import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function POST(req: NextRequest) {
  try {
    const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
    
    // Trigger rewarded ad credits allocation in SettleSettle
    const rewardResult = await settle.billing.rewardAd(userId)

    return NextResponse.json({
      ok: true,
      data: {
        creditsAwarded: rewardResult.creditsAwarded,
        newBalance: rewardResult.newBalance,
        userId: rewardResult.userId,
      },
    })
  } catch (error) {
    console.error('Failed to reward ad credits:', error)
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Ad reward verification failed',
      },
      { status: 500 }
    )
  }
}
