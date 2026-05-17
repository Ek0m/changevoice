'use client'

import { useState, useEffect } from 'react'
import { Sparkles, AlertTriangle, Play, HelpCircle, Activity, Tv } from 'lucide-react'
import WalletBadge, { ActiveRule, LedgerEntry } from '@/components/WalletBadge'
import VideoInput from '@/components/VideoInput'
import ProcessingCard, { DubResult } from '@/components/ProcessingCard'
import InsufficientModal from '@/components/InsufficientModal'
import TopUpModal, { CreditPackage } from '@/components/TopUpModal'

export default function Home() {
  // SettleSettle states
  const [balance, setBalance] = useState<number | null>(null)
  const [activeRules, setActiveRules] = useState<ActiveRule[]>([])
  const [transactions, setTransactions] = useState<LedgerEntry[]>([])
  const [packages, setPackages] = useState<CreditPackage[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modals / Drawer toggles
  const [isTopUpOpen, setIsTopUpOpen] = useState(false)
  const [isInsufficientOpen, setIsInsufficientOpen] = useState(false)
  const [requestedAmount, setRequestedAmount] = useState(0)

  // Dubbing Workspace states
  const [isProcessing, setIsProcessing] = useState(false)
  const [status, setStatus] = useState<'idle' | 'processing' | 'result'>('idle')
  const [dubResult, setDubResult] = useState<DubResult | null>(null)
  const [currentDubParams, setCurrentDubParams] = useState({ durationMinutes: 1, targetLanguage: 'yo' })

  // Simulated rewarded ads
  const [isWatchingAd, setIsWatchingAd] = useState(false)

  // 1. Idempotent User Sync + Bootstrap Hydration on mount
  useEffect(() => {
    async function initApp() {
      try {
        setIsLoading(true)
        // Idempotently sync user profile with SettleSettle
        const syncRes = await fetch('/api/settle/sync-user', { method: 'POST' })
        const syncData = await syncRes.json()
        
        if (!syncData.ok) {
          console.warn('Idempotent user sync noticed:', syncData.error)
        }

        // Bootstrap visual, monetization, and wallet models
        await fetchBootstrap()
      } catch (err) {
        console.error('Failed initialization pipeline:', err)
      } finally {
        setIsLoading(false)
      }
    }
    initApp()
  }, [])

  // Dynamic cost evaluation for current minute fee
  const getCostPerMinute = () => {
    const rule = activeRules.find(r => r.eventType === 'VIDEO_MINUTE_PROCESSED')
    return rule ? rule.cost : 10
  }

  // Fetch / Refresh SettleSettle state
  const fetchBootstrap = async () => {
    try {
      const res = await fetch('/api/settle/bootstrap')
      const result = await res.json()
      
      if (result.ok && result.data) {
        const d = result.data
        setBalance(d.walletState?.currentBalance ?? 0)
        setActiveRules(d.walletState?.activeRules ?? [])
        setTransactions(d.walletState?.transactionLedger ?? [])
        setPackages(d.availablePackages ?? [])
      }
    } catch (err) {
      console.error('Failed to bootstrap wallet states:', err)
    }
  }

  // 2. Dub action: Debit first, mock AI, track usage event
  const handleDubSubmit = async (params: { videoUrl: string; language: string; durationMinutes: number }) => {
    setIsProcessing(true)
    setStatus('processing')
    setDubResult(null)
    setCurrentDubParams({
      durationMinutes: params.durationMinutes,
      targetLanguage: params.language,
    })

    try {
      const res = await fetch('/api/settle/dub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      })

      const json = await res.json()

      // Insufficient Credits: Intercept 402 and show paywall
      if (res.status === 402 || json.code === 'INSUFFICIENT_CREDITS') {
        setRequestedAmount(json.requestedAmount || (params.durationMinutes * getCostPerMinute()))
        setIsInsufficientOpen(true)
        setStatus('idle')
        setIsProcessing(false)
        return
      }

      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'VoiceShift processing failed')
      }

      // Success
      setDubResult(json.data)
      setStatus('result')
      setBalance(json.data.newBalance)
      
      // Refresh transactions history ledger asynchronously
      fetchBootstrap()

    } catch (err) {
      alert(err instanceof Error ? err.message : 'Dubbing process failed.')
      setStatus('idle')
    } finally {
      setIsProcessing(false)
    }
  }

  // 3. Dynamic TopUp Payment checkout initialization (Paystack/Solana)
  const handleTopUpSubmit = async (packageId: string, provider: 'paystack' | 'solana') => {
    try {
      const res = await fetch('/api/settle/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId, provider }),
      })

      const json = await res.json()

      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to initialize payment')
      }

      const { checkoutUrl, reference, packageName, credits } = json.data

      // Open payment checkout in a new tab
      if (checkoutUrl) {
        const width = 600
        const height = 700
        const left = window.screenX + (window.innerWidth - width) / 2
        const top = window.screenY + (window.innerHeight - height) / 2
        
        const win = window.open(
          checkoutUrl,
          'SettleSettle Checkout',
          `width=${width},height=${height},left=${left},top=${top},scrollbars=yes`
        )

        // Poll for balance updates
        const interval = setInterval(async () => {
          if (win && win.closed) {
            clearInterval(interval)
            await fetchBootstrap()
            alert(`Payment window closed. Resyncing balance...`)
          }
        }, 1500)

        // Auto-clear polling after 3 minutes in case
        setTimeout(() => clearInterval(interval), 180000)

        setIsTopUpOpen(false)
      } else {
        throw new Error('No checkout URL returned from payment initialization')
      }

    } catch (err) {
      alert(err instanceof Error ? err.message : 'Checkout redirection failed.')
    }
  }

  // 4. Watch Rewarded Ad flow: Simulates ad network, credits wallet
  const handleWatchAd = async () => {
    setIsWatchingAd(true)
    
    // Simulate 3.5 seconds ad view duration
    await new Promise(r => setTimeout(r, 3500))

    try {
      const res = await fetch('/api/settle/ad-reward', { method: 'POST' })
      const json = await res.json()

      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to reward ad credits')
      }

      const d = json.data
      setBalance(d.newBalance)
      setIsInsufficientOpen(false)
      
      // Reload bootstrap overview asynchronously
      fetchBootstrap()
      
      alert(`🎉 Awesome! You watched the ad and earned +${d.creditsAwarded} Free Credits. Refreshed balance: ${d.newBalance} CR`)

    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ad rewards allocation failed.')
    } finally {
      setIsWatchingAd(false)
    }
  }

  const isLowCredits = balance !== null && balance < 20

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-400">
      
      {/* 1. Header Grid */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/10">
              <Sparkles className="h-4.5 w-4.5 text-black animate-pulse" />
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-widest text-white uppercase bg-clip-text bg-gradient-to-r from-white to-zinc-400">
                ChangeVoice
              </span>
              <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest block leading-none">
                AI Dubbing API
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Wallet Integration pill dropdown */}
            <WalletBadge
              balance={balance}
              isLoading={isLoading}
              activeRules={activeRules}
              transactions={transactions}
              onRefresh={fetchBootstrap}
              onOpenTopUp={() => setIsTopUpOpen(true)}
            />
          </div>
        </div>
      </header>

      {/* 2. Low Credits Warning Banner */}
      {isLowCredits && (
        <div className="bg-amber-500/10 border-b border-amber-500/15 py-2.5 px-4 text-center text-xs text-amber-400 font-bold flex items-center justify-center gap-2 animate-pulse">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>Low Wallet Balance Alert: You have {balance} credits left. Dubbing costs {getCostPerMinute()} credits/min.</span>
          <button
            onClick={() => setIsTopUpOpen(true)}
            className="underline hover:text-white ml-1.5 transition-colors"
          >
            Top up wallet
          </button>
        </div>
      )}

      {/* 3. Main Product Workspace Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8">
        
        {/* Left Side: Dubbing Inputs Form */}
        <section className="w-full lg:w-[460px] shrink-0 space-y-6">
          <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-2xl shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl" />
            
            <div className="mb-6">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                Dubbing Orchestrator
              </h2>
              <p className="text-[11px] text-zinc-500 font-semibold mt-1">
                Configure voice translation parameters below
              </p>
            </div>

            <VideoInput
              costPerMinute={getCostPerMinute()}
              isProcessing={isProcessing}
              onSubmit={handleDubSubmit}
            />
          </div>

          {/* SettleSettle Quick Sandbox Integration Details card */}
          <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl text-[11px] leading-relaxed text-zinc-500 space-y-3">
            <span className="font-extrabold text-zinc-400 block uppercase tracking-wider text-[10px]">
              SettleSettle API Handshake
            </span>
            <div className="space-y-1.5 font-medium">
              <p className="flex justify-between">
                <span>1. UserSync Status</span>
                <span className="text-emerald-400 font-bold uppercase tracking-wider">Active</span>
              </p>
              <p className="flex justify-between border-t border-zinc-900 pt-1.5">
                <span>2. Wallet ID</span>
                <span className="font-mono text-zinc-400">voiceshift_demo_user</span>
              </p>
              <p className="flex justify-between border-t border-zinc-900 pt-1.5">
                <span>3. Dynamic Pricing rules</span>
                <span className="text-cyan-400 font-mono">Found ({activeRules.length} rules)</span>
              </p>
            </div>
          </div>
        </section>

        {/* Right Side: Dubbing Status & AI Waves Canvas */}
        <section className="flex-1 flex flex-col justify-stretch min-w-0">
          <div className="flex-1 bg-zinc-950 border border-zinc-900 p-6 rounded-2xl shadow-xl flex flex-col justify-stretch">
            
            <div className="flex justify-between items-center mb-6 border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-cyan-500" /> AI Workspace
                </span>
              </div>
              <span className="text-[10px] font-bold bg-zinc-900 text-zinc-500 py-0.5 px-2 rounded-full uppercase">
                Simulated Output
              </span>
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <ProcessingCard
                status={status}
                result={dubResult}
                durationMinutes={currentDubParams.durationMinutes}
                targetLanguage={currentDubParams.targetLanguage}
              />
            </div>
          </div>
        </section>
      </main>

      {/* 4. Paywall & Insufficient Wallet Overlays */}
      <InsufficientModal
        isOpen={isInsufficientOpen}
        onClose={() => setIsInsufficientOpen(false)}
        currentBalance={balance ?? 0}
        requestedAmount={requestedAmount}
        onOpenTopUp={() => setIsTopUpOpen(true)}
        onWatchAd={handleWatchAd}
        isWatchingAd={isWatchingAd}
      />

      <TopUpModal
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        packages={packages}
        isLoading={isLoading}
        onTopUp={handleTopUpSubmit}
      />

      {/* 5. Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950/60 py-6 text-center text-xs text-zinc-600 font-semibold mt-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 VoiceShift AI. Powered by SettleSettle Revenue OS.</p>
          <div className="flex gap-4 text-[11px]">
            <a href="https://settlesettle.uno" target="_blank" className="hover:text-zinc-400 transition-colors">
              SettleSettle API Docs
            </a>
            <span>•</span>
            <a href="#" className="hover:text-zinc-400 transition-colors">
              Terms of Use
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
