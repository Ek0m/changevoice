import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function GET(req: NextRequest) {
  try {
    const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
    const data = await settle.billing.bootstrap(userId)

    return NextResponse.json({
      ok: true,
      data,
    })
  } catch (error) {
    console.error('Failed to bootstrap billing:', error)
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Bootstrap failed',
      },
      { status: 500 }
    )
  }
}
