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
      metadata: {
        role: 'creator',
        tier: 'free_trial',
      },
    })

    return NextResponse.json({
      ok: true,
      data: user,
    })
  } catch (error) {
    console.error('Failed to sync user:', error)
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'User sync failed',
      },
      { status: 500 }
    )
  }
}
