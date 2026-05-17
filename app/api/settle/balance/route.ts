import { NextRequest, NextResponse } from 'next/server'
import { settle } from '@/lib/settle'

export async function GET(req: NextRequest) {
  try {
    const userId = process.env.NEXT_PUBLIC_TEST_USER_ID!
    const data = await settle.wallet.getBalance(userId)

    return NextResponse.json({
      ok: true,
      data,
    })
  } catch (error) {
    console.error('Failed to get balance:', error)
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Balance query failed',
      },
      { status: 500 }
    )
  }
}
