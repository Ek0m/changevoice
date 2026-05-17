import { SettleSettle } from 'settlesettle'

declare global {
  var settle: SettleSettle;
}

const settleInstance =
  globalThis.settle ||
  new SettleSettle({
    apiKey: process.env.SETTLESETTLE_API_KEY!,
    baseUrl: process.env.SETTLESETTLE_BASE_URL,
  })

globalThis.settle = settleInstance

export const settle = settleInstance
