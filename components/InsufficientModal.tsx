'use client'

import { AlertOctagon, Coins, Sparkles, X, Tv } from 'lucide-react'

interface InsufficientModalProps {
  isOpen: boolean
  onClose: () => void
  currentBalance: number
  requestedAmount: number
  onOpenTopUp: () => void
  onWatchAd: () => Promise<void>
  isWatchingAd: boolean
}

export default function InsufficientModal({
  isOpen,
  onClose,
  currentBalance,
  requestedAmount,
  onOpenTopUp,
  onWatchAd,
  isWatchingAd,
}: InsufficientModalProps) {
  if (!isOpen) return null

  const deficit = Math.max(0, requestedAmount - currentBalance)

  const handleWatchAdClick = async () => {
    await onWatchAd()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop backdrop-blur */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800/80 rounded-3xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        
        {/* Glow element */}
        <div className="absolute -top-12 -left-12 w-40 h-40 bg-red-500/10 rounded-full blur-[60px]" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 p-1.5 rounded-full hover:bg-zinc-900 transition-colors"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {/* Content */}
        <div className="p-6 pt-8 space-y-6">
          <div className="flex flex-col items-center text-center">
            {/* Warning Icon Badge */}
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20 mb-4 animate-bounce">
              <AlertOctagon className="h-8 w-8" />
            </div>

            <h3 className="text-xl font-extrabold text-white tracking-wide">
              Credits Required
            </h3>
            <p className="text-xs font-semibold text-zinc-400 max-w-xs mt-1.5 leading-relaxed">
              Your wallet balance is insufficient to process this video dubbing request.
            </p>
          </div>

          {/* Shortfall breakdown details */}
          <div className="bg-zinc-900/50 border border-zinc-900 rounded-2xl p-4 space-y-3.5">
            <div className="flex justify-between items-center text-xs text-zinc-400">
              <span className="font-semibold">Required for this Dub</span>
              <span className="font-mono font-bold text-zinc-200">{requestedAmount} CR</span>
            </div>
            
            <div className="flex justify-between items-center text-xs text-zinc-400 border-t border-zinc-800/60 pt-3">
              <span className="font-semibold">Your Wallet Balance</span>
              <span className="font-mono font-bold text-zinc-200">{currentBalance} CR</span>
            </div>

            <div className="flex justify-between items-center text-sm font-extrabold border-t border-zinc-800/60 pt-3 text-red-400">
              <span>Required Shortfall</span>
              <span className="font-mono bg-red-500/10 px-2 py-0.5 rounded-lg border border-red-500/15">
                {deficit} CR
              </span>
            </div>
          </div>

          {/* Call to Actions */}
          <div className="space-y-3">
            {/* Main topup action */}
            <button
              onClick={() => {
                onClose()
                onOpenTopUp()
              }}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-extrabold text-sm transition-all duration-300 shadow-xl shadow-cyan-500/10 active:scale-98"
            >
              <Coins className="h-4.5 w-4.5 text-black" />
              Purchase Credits Package
            </button>

            {/* Rewarded Ad Option */}
            <button
              onClick={handleWatchAdClick}
              disabled={isWatchingAd}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700 text-zinc-200 font-extrabold text-xs transition-all duration-200 active:scale-98 disabled:opacity-50"
            >
              <Tv className="h-4.5 w-4.5 text-zinc-400" />
              {isWatchingAd ? 'Watching Rewarded Video Ad...' : 'Watch Rewarded Ad (+5 Credits Free)'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-zinc-900/30 border-t border-zinc-900/50 flex items-center justify-center text-[10px] text-zinc-500 font-semibold gap-1">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" /> Keep dubbing, earn or top up instantly.
        </div>
      </div>
    </div>
  )
}
