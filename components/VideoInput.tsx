'use client'

import { useState, useEffect } from 'react'
import { Link2, Sparkles, AlertCircle, Clock, Globe } from 'lucide-react'

export interface Language {
  code: string
  label: string
  flag: string
}

export const LANGUAGES: Language[] = [
  { code: 'yo', label: 'Yoruba',  flag: '🇳🇬' },
  { code: 'ha', label: 'Hausa',   flag: '🇳🇬' },
  { code: 'sw', label: 'Swahili', flag: '🇰🇪' },
  { code: 'ig', label: 'Igbo',    flag: '🇳🇬' },
  { code: 'am', label: 'Amharic', flag: '🇪🇹' },
  { code: 'fr', label: 'French',  flag: '🌍' },
]

interface VideoInputProps {
  costPerMinute: number
  isProcessing: boolean
  onSubmit: (data: { videoUrl: string; language: string; durationMinutes: number }) => void
}

export default function VideoInput({ costPerMinute, isProcessing, onSubmit }: VideoInputProps) {
  const [videoUrl, setVideoUrl] = useState('')
  const [selectedLang, setSelectedLang] = useState('yo')
  const [duration, setDuration] = useState(1)
  const [error, setError] = useState('')

  // Clean error on changes
  useEffect(() => {
    if (videoUrl) setError('')
  }, [videoUrl])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!videoUrl) {
      setError('Please provide a video source URL')
      return
    }

    if (!videoUrl.trim().startsWith('http://') && !videoUrl.trim().startsWith('https://')) {
      setError('Please enter a valid HTTP/HTTPS video URL')
      return
    }

    onSubmit({
      videoUrl: videoUrl.trim(),
      language: selectedLang,
      durationMinutes: duration,
    })
  }

  const estimatedCredits = Math.ceil(duration) * costPerMinute

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Video URL Input */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
          Video Source URL
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-cyan-400 transition-colors">
            <Link2 className="h-4.5 w-4.5" />
          </div>
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            disabled={isProcessing}
            placeholder="https://youtube.com/watch?v=... or mp4 video link"
            className={`w-full pl-10 pr-4 py-3 bg-zinc-900/50 hover:bg-zinc-900/80 border ${
              error ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-800 focus:border-cyan-500'
            } rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 transition-all duration-300 backdrop-blur-sm`}
          />
        </div>
        {error && (
          <div className="flex items-center gap-1.5 text-xs text-red-400 mt-1.5 font-medium">
            <AlertCircle className="h-3.5 w-3.5" />
            {error}
          </div>
        )}
      </div>

      {/* Language Selector Cards */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-cyan-500" /> Target Language
          </label>
          <span className="text-[10px] font-semibold bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
            Simulated Dubs
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {LANGUAGES.map((lang) => {
            const isSelected = selectedLang === lang.code
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setSelectedLang(lang.code)}
                disabled={isProcessing}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-300 ${
                  isSelected
                    ? 'bg-cyan-500/10 border-cyan-500 shadow-md shadow-cyan-500/5 text-cyan-400'
                    : 'bg-zinc-900/30 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/50 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className="text-xl leading-none mb-1.5">{lang.flag}</span>
                <span className="text-xs font-bold tracking-wide">{lang.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Video Duration Selector */}
      <div className="space-y-2 bg-zinc-900/20 border border-zinc-800/40 p-4 rounded-2xl">
        <div className="flex justify-between items-center mb-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-cyan-500" /> Video Duration
          </label>
          <span className="text-xs font-extrabold text-white bg-zinc-800 px-2.5 py-0.5 rounded-lg border border-zinc-700">
            {duration} {duration === 1 ? 'minute' : 'minutes'}
          </span>
        </div>
        
        {/* Dynamic Cost Info */}
        <p className="text-[11px] text-zinc-500 leading-normal mb-3 font-medium">
          Deductions are calculated per-minute. The active cost is <span className="text-cyan-400 font-bold">{costPerMinute} credits</span> per minute.
        </p>

        {/* Buttons / Selector tabs for minutes */}
        <div className="flex gap-2">
          {[1, 2, 5, 10].map((mins) => {
            const isSelected = duration === mins
            return (
              <button
                key={mins}
                type="button"
                onClick={() => setDuration(mins)}
                disabled={isProcessing}
                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all duration-200 ${
                  isSelected
                    ? 'bg-zinc-100 border-zinc-200 text-zinc-900'
                    : 'bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 text-zinc-400'
                }`}
              >
                {mins} Min{mins > 1 ? 's' : ''}
              </button>
            )
          })}
        </div>
      </div>

      {/* Live Billable Actions Summary & Submit Button */}
      <div className="space-y-4 pt-2 border-t border-zinc-900">
        <div className="flex justify-between items-center text-xs font-semibold text-zinc-500 px-1">
          <span>Billing Rate</span>
          <span>{costPerMinute} credits / min</span>
        </div>
        <div className="flex justify-between items-center text-sm font-extrabold text-zinc-300 px-1 border-b border-zinc-900 pb-3">
          <span className="flex items-center gap-1.5">
            Total Estimated Cost
          </span>
          <span className="text-cyan-400 text-base">{estimatedCredits} credits</span>
        </div>

        <button
          type="submit"
          disabled={isProcessing}
          className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-extrabold text-sm transition-all duration-300 shadow-xl shadow-cyan-500/10 active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
        >
          <Sparkles className="h-4.5 w-4.5 text-black" />
          {isProcessing ? 'Processing Dubbing...' : `Dub Video → Debit ${estimatedCredits} Credits`}
        </button>
      </div>
    </form>
  )
}
