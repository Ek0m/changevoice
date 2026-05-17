'use client'

import { useState } from 'react'
import { Coins, RefreshCw, ChevronDown, Activity, ArrowUpRight, ArrowDownLeft, Sparkles, HelpCircle } from 'lucide-react'

export interface ActiveRule {
  eventType: string
  cost: number
}

export interface LedgerEntry {
  id: string
  type: 'CREDIT' | 'DEBIT' | 'AD_REWARD'
  amount: number
  balanceAfter: number
  description: string | null
  createdAt: string
}

interface WalletBadgeProps {
  balance: number | null
  isLoading: boolean
  activeRules: ActiveRule[]
  transactions: LedgerEntry[]
  onRefresh: () => Promise<void>
  onOpenTopUp: () => void
}

export default function WalletBadge({
  balance,
  isLoading,
  activeRules,
  transactions,
  onRefresh,
  onOpenTopUp,
}: WalletBadgeProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsRefreshing(true)
    await onRefresh()
    setIsRefreshing(false)
  }

  return (
    <div className="relative z-50">
      {/* Wallet badge trigger pill */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2 bg-zinc-900/80 hover:bg-zinc-800/90 border border-zinc-800 hover:border-cyan-500/50 rounded-full transition-all duration-300 backdrop-blur-md shadow-lg group active:scale-95"
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500/20 group-hover:scale-110 transition-all duration-300">
          <Coins className="h-4 w-4" />
        </div>
        <div className="flex flex-col items-start leading-none">
          <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Credits Wallet</span>
          <span className="text-sm font-bold text-zinc-200 mt-0.5">
            {balance === null ? (
              <div className="h-4 w-12 bg-zinc-800 animate-pulse rounded" />
            ) : (
              `${balance} CR`
            )}
          </span>
        </div>
        
        {/* Actions inside badge */}
        <div className="flex items-center gap-1.5 ml-2 border-l border-zinc-800 pl-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className={`text-zinc-500 hover:text-zinc-300 p-0.5 rounded-full hover:bg-zinc-800 transition-colors ${
              isRefreshing ? 'animate-spin text-cyan-400' : ''
            }`}
            title="Sync Balance"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <ChevronDown className={`h-4 w-4 text-zinc-500 group-hover:text-zinc-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Expanded Billing Panel */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-3 w-80 bg-zinc-950/95 border border-zinc-800/80 rounded-2xl shadow-2xl z-50 backdrop-blur-xl overflow-hidden animate-in fade-in slide-in-from-top-3 duration-300">
            {/* Header */}
            <div className="p-4 border-b border-zinc-900 bg-gradient-to-r from-cyan-950/20 via-zinc-950 to-zinc-950">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-cyan-400" /> Wallet Overview
                </span>
                <button
                  onClick={onOpenTopUp}
                  className="px-2.5 py-1 bg-cyan-500 hover:bg-cyan-400 text-black text-[11px] font-bold rounded-lg transition-colors shadow-lg shadow-cyan-500/20"
                >
                  Top Up
                </button>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-white bg-clip-text bg-gradient-to-b from-white to-zinc-400">
                  {balance ?? 0}
                </span>
                <span className="text-xs font-semibold text-zinc-500">Credits Available</span>
              </div>
            </div>

            {/* Content Tabs / Scroll area */}
            <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-3 space-y-4">
              
              {/* Dynamic Cost Rules */}
              <div>
                <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block mb-2 px-1">
                  Active Billing Rates
                </span>
                <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-2 space-y-1.5">
                  {activeRules.length === 0 ? (
                    <div className="flex items-center justify-between text-xs text-zinc-500 p-1.5">
                      <span>dubbing minute cost</span>
                      <span className="font-semibold text-zinc-300">10 credits</span>
                    </div>
                  ) : (
                    activeRules.map((rule, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs text-zinc-400 hover:text-zinc-200 p-1.5 rounded-lg hover:bg-zinc-900/60 transition-colors">
                        <span className="font-medium tracking-wide truncate max-w-[150px]" title={rule.eventType}>
                          {rule.eventType.toLowerCase().replace(/_/g, ' ')}
                        </span>
                        <span className="font-mono text-cyan-400 font-bold">
                          {rule.cost} credits/unit
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Transaction Ledger Log */}
              <div>
                <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block mb-2 px-1">
                  Recent Activity
                </span>
                <div className="space-y-1.5">
                  {transactions.length === 0 ? (
                    <div className="text-center py-6 text-xs text-zinc-600">
                      No transaction history found.
                    </div>
                  ) : (
                    transactions.map((tx) => {
                      const isDebit = tx.type === 'DEBIT'
                      const isAd = tx.type === 'AD_REWARD'
                      
                      return (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-2 rounded-xl bg-zinc-900/20 border border-zinc-900 hover:border-zinc-800 transition-all duration-300"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                              isDebit 
                                ? 'bg-red-500/10 text-red-400' 
                                : isAd 
                                  ? 'bg-amber-500/10 text-amber-400' 
                                  : 'bg-emerald-500/10 text-emerald-400'
                            }`}>
                              {isDebit ? (
                                <ArrowDownLeft className="h-4 w-4" />
                              ) : isAd ? (
                                <Sparkles className="h-3.5 w-3.5" />
                              ) : (
                                <ArrowUpRight className="h-4 w-4" />
                              )}
                            </div>
                            <div className="flex flex-col min-w-0 leading-tight">
                              <span className="text-[11px] font-semibold text-zinc-300 truncate">
                                {tx.description || (isDebit ? 'Usage Debit' : 'Credit Topup')}
                              </span>
                              <span className="text-[9px] text-zinc-600 font-medium mt-0.5">
                                {new Date(tx.createdAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end leading-none">
                            <span className={`text-xs font-mono font-bold ${
                              isDebit ? 'text-red-400' : 'text-emerald-400'
                            }`}>
                              {isDebit ? '-' : '+'}{tx.amount}
                            </span>
                            <span className="text-[9px] text-zinc-600 font-mono mt-0.5">
                              {tx.balanceAfter} CR
                            </span>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Footer info */}
            <div className="p-3 bg-zinc-900/30 border-t border-zinc-900/60 flex items-center justify-between text-[10px] text-zinc-500 font-medium">
              <span className="flex items-center gap-1">
                <HelpCircle className="h-3 w-3" /> Powered by SettleSettle
              </span>
              <span>Demo Account</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
