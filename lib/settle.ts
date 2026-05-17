import { SettleSettle } from 'settlesettle'

const globalForSettle = global as unknown as { settle: SettleSettle }

export const settle =
  globalForSettle.settle ||
  new SettleSettle({
    apiKey: process.env.SETTLESETTLE_API_KEY!,
    baseUrl: process.env.SETTLESETTLE_BASE_URL,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForSettle.settle = settle
}
