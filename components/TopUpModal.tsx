'use client'

import { useState } from 'react'
import { X, CreditCard, ShieldCheck, Sparkles, Coins, Zap } from 'lucide-react'

export interface CreditPackage {
  id: string
  name: string
  description: string | null
  credits: number
  priceKobo: number
}

interface TopUpModalProps {
  isOpen: boolean
  onClose: () => void
  packages: CreditPackage[]
  isLoading: boolean
  onTopUp: (packageId: string, provider: 'paystack' | 'solana') => Promise<void>
}

export default function TopUpModal({
  isOpen,
  onClose,
  packages,
  isLoading,
  onTopUp,
}: TopUpModalProps) {
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null)
  const [paymentProvider, setPaymentProvider] = useState<'paystack' | 'solana'>('paystack')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen) return null

  // Automatically select the first package if none is selected
  if (packages.length > 0 && selectedPkg === null) {
    setSelectedPkg(packages[0].id)
  }

  const handleCheckout = async () => {
    if (!selectedPkg) return

    setIsSubmitting(true)
    try {
      await onTopUp(selectedPkg, paymentProvider)
    } catch (err) {
      console.error('Checkout initialization failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800/80 rounded-3xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        
        {/* Glow */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-cyan-500/10 rounded-full blur-[80px]" />
        
        {/* Header */}
        <div className="p-6 pb-4 border-b border-zinc-900/60 flex justify-between items-center bg-gradient-to-r from-zinc-950 via-zinc-950 to-cyan-950/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
              <Coins className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Purchase Workspace Credits
              </h3>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mt-0.5">
                Dynamic pricing synced to SettleSettle
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 p-1.5 rounded-full hover:bg-zinc-900 transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
          
          {/* Packages Listing Section */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block px-1">
              Select Package Tier
            </span>

            {isLoading ? (
              <div className="space-y-2.5">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-zinc-900/40 border border-zinc-900 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : packages.length === 0 ? (
              <div className="text-center py-8 text-xs text-zinc-500 font-medium">
                No credit packages registered on SettleSettle.
              </div>
            ) : (
              <div className="space-y-2.5">
                {packages.map((pkg) => {
                  const isSelected = selectedPkg === pkg.id
                  const nairaPrice = pkg.priceKobo / 100
                  // Dynamic dollar pricing estimation (1 credit ~ 0.01 USDC, meaning $1 per 100 credits, or priceKobo / 100000)
                  const usdcPrice = pkg.priceKobo / 100000

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkg(pkg.id)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all duration-300 ${
                        isSelected
                          ? 'bg-cyan-500/5 border-cyan-500 shadow-md shadow-cyan-500/5'
                          : 'bg-zinc-900/30 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isSelected ? 'bg-cyan-500/10 text-cyan-400' : 'bg-zinc-800 text-zinc-400'
                        }`}>
                          <Zap className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col min-w-0 leading-tight">
                          <span className="text-xs font-extrabold text-zinc-200 truncate">
                            {pkg.name}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-semibold mt-1">
                            {pkg.description || `Instantly adds ${pkg.credits} credits to wallet`}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end leading-none shrink-0 pl-3">
                        <span className={`text-sm font-extrabold ${isSelected ? 'text-cyan-400' : 'text-zinc-200'}`}>
                          {pkg.credits} Credits
                        </span>
                        <div className="text-[10px] text-zinc-500 font-bold mt-1.5 space-x-1.5">
                          <span>₦{nairaPrice.toLocaleString()}</span>
                          <span className="border-l border-zinc-800 pl-1.5">USDC {usdcPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Payment gateway rails picker */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block px-1">
              Select Payment Method
            </span>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentProvider('paystack')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-300 ${
                  paymentProvider === 'paystack'
                    ? 'bg-cyan-500/5 border-cyan-500 text-cyan-400'
                    : 'bg-zinc-900/30 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/50 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <CreditCard className="h-5 w-5 mb-1.5" />
                <span className="text-xs font-bold">Paystack Checkout</span>
                <span className="text-[9px] font-semibold text-zinc-500 mt-1">Cards / Naira Banks</span>
              </button>
              
              <button
                type="button"
                onClick={() => setPaymentProvider('solana')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-300 ${
                  paymentProvider === 'solana'
                    ? 'bg-cyan-500/5 border-cyan-500 text-cyan-400'
                    : 'bg-zinc-900/30 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/50 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div className="flex h-5 w-5 items-center justify-center font-bold text-sm bg-zinc-800 text-zinc-300 rounded-full mb-1.5">
                  S
                </div>
                <span className="text-xs font-bold">Solana Web3</span>
                <span className="text-[9px] font-semibold text-zinc-500 mt-1">USDC SPL Tokens</span>
              </button>
            </div>
          </div>

          {/* Verification badge */}
          <div className="flex items-center gap-2 p-3 bg-zinc-900/20 border border-zinc-900 rounded-xl text-[10px] text-zinc-500 font-semibold leading-normal">
            <ShieldCheck className="h-4.5 w-4.5 text-cyan-500 shrink-0" />
            <span>Payments are securely audited and cleared on SettleSettle platform rails. Wallet credits will instantly update on successful clearance.</span>
          </div>

          {/* Checkout Submit Trigger */}
          <button
            onClick={handleCheckout}
            disabled={isSubmitting || !selectedPkg || isLoading}
            className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-extrabold text-sm transition-all duration-300 shadow-xl shadow-cyan-500/10 active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
          >
            <Sparkles className="h-4.5 w-4.5 text-black" />
            {isSubmitting ? 'Initializing Secure Checkout...' : 'Proceed to Gateway Payment'}
          </button>
        </div>
      </div>
    </div>
  )
}
