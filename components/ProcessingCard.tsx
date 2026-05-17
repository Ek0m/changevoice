'use client'

import { useState } from 'react'
import { Play, Pause, Download, BarChart2, CheckCircle2, Sparkles, ShieldCheck, Headphones } from 'lucide-react'

export interface DubResult {
  originalLanguage: string
  targetLanguage: string
  durationMinutes: number
  transcript: string
  audioUrl: string | null
  confidence: number
  creditsUsed: number
  costPerMinute: number
  newBalance: number
}

interface ProcessingCardProps {
  status: 'idle' | 'processing' | 'result'
  result: DubResult | null
  durationMinutes: number
  targetLanguage: string
}

export default function ProcessingCard({
  status,
  result,
  durationMinutes,
  targetLanguage,
}: ProcessingCardProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackProgress, setPlaybackProgress] = useState(0)

  // Simulated audio playback progress trigger
  const handlePlayToggle = () => {
    setIsPlaying(!isPlaying)
  }

  if (status === 'idle') {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-zinc-800/80 rounded-2xl bg-zinc-950/20 backdrop-blur-sm group hover:border-zinc-700/50 transition-colors duration-500">
        <div className="h-16 w-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-5 group-hover:scale-110 group-hover:border-cyan-500/30 group-hover:text-cyan-400 transition-all duration-500">
          <Headphones className="h-8 w-8" />
        </div>
        <h3 className="text-sm font-extrabold text-zinc-300 tracking-wide uppercase mb-2">
          Dubbing Workspace
        </h3>
        <p className="text-xs text-zinc-500 max-w-sm leading-relaxed font-medium">
          Fill in a video URL, select your target African language, and click "Dub Video" to begin AI translation and dialect matching.
        </p>
      </div>
    )
  }

  if (status === 'processing') {
    return (
      <div className="h-full flex flex-col justify-center items-center p-8 border border-zinc-900 rounded-2xl bg-zinc-950/50 backdrop-blur-xl relative overflow-hidden min-h-[400px]">
        {/* Animated backdrop glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-cyan-500/10 rounded-full blur-[80px] animate-pulse" />

        {/* Dynamic audio waves loading simulation */}
        <div className="flex items-center gap-1 mb-8 h-12">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="w-1.5 bg-gradient-to-t from-cyan-500 to-blue-400 rounded-full animate-wave"
              style={{
                height: `${20 + Math.sin(i * 0.5) * 20}px`,
                animationDelay: `${i * 0.1}s`,
                animationDuration: `${0.8 + Math.random() * 0.6}s`,
              }}
            />
          ))}
        </div>

        <div className="text-center space-y-3 z-10">
          <h3 className="text-sm font-extrabold text-zinc-200 tracking-widest uppercase flex items-center justify-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            Synthesizing Dialects
          </h3>
          <p className="text-xs text-zinc-400 max-w-xs font-semibold">
            Dubbing simulated video: <span className="text-cyan-400">{durationMinutes} min</span>
          </p>
          <div className="text-[11px] text-zinc-600 font-bold max-w-xs bg-zinc-900/60 py-1.5 px-3 rounded-lg border border-zinc-800/40">
            Mapping neural pathways for native dialect dubbing...
          </div>
        </div>
      </div>
    )
  }

  // Result UI State
  if (status === 'result' && result) {
    return (
      <div className="space-y-6 border border-zinc-800 rounded-2xl bg-zinc-950/40 p-6 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-500">
        
        {/* Success Header Card */}
        <div className="flex items-start justify-between border-b border-zinc-900 pb-4">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
              <CheckCircle2 className="h-3 w-3" /> Processing Succeeded
            </span>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              VoiceShift Localization Result
            </h3>
          </div>
          
          <div className="text-right leading-none">
            <span className="text-xs font-bold text-zinc-500">Credits Deducted</span>
            <div className="text-xl font-black text-cyan-400 mt-1">
              -{result.creditsUsed} CR
            </div>
          </div>
        </div>

        {/* Dubbing Quality Analytics Grid */}
        <div className="grid grid-cols-2 gap-3 bg-zinc-900/30 border border-zinc-900 p-3 rounded-xl">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
              <BarChart2 className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">AI Accuracy</span>
              <span className="text-xs font-extrabold text-zinc-200 mt-1">{(result.confidence * 100).toFixed(0)}% Dialect Fit</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 border-l border-zinc-900 pl-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Billing Checked</span>
              <span className="text-xs font-extrabold text-zinc-200 mt-1">{result.costPerMinute} CR / min rate</span>
            </div>
          </div>
        </div>

        {/* Simulated Audio Player Waveform */}
        <div className="space-y-3 bg-zinc-900/15 border border-zinc-900/40 p-4 rounded-xl">
          <div className="flex justify-between items-center text-xs font-bold text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Headphones className="h-3.5 w-3.5 text-cyan-400" /> Dubbed Audio Track
            </span>
            <span className="text-zinc-600 font-mono">0:00 / {result.durationMinutes}:00</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handlePlayToggle}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-200 hover:bg-white text-zinc-950 transition-colors shadow-lg active:scale-95"
            >
              {isPlaying ? <Pause className="h-4 w-4 fill-current text-zinc-950" /> : <Play className="h-4 w-4 fill-current ml-0.5 text-zinc-950" />}
            </button>
            
            {/* Visual audio sound bars representing waveform */}
            <div className="flex flex-1 items-end justify-between h-8 gap-0.5 px-2">
              {[...Array(30)].map((_, i) => {
                const heightPercent = 25 + Math.abs(Math.sin(i * 0.4)) * 75
                return (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      isPlaying ? 'bg-cyan-500 animate-pulse' : 'bg-zinc-800'
                    }`}
                    style={{
                      height: `${heightPercent}%`,
                      animationDelay: `${i * 0.05}s`
                    }}
                  />
                )
              })}
            </div>

            <button
              onClick={() => alert('Mock audio downloaded successfully!')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-all active:scale-95"
              title="Download Dubbed Audio"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Dubbed Transcript Section */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 block">
            Generated AI Transcript
          </label>
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 text-xs font-medium text-zinc-400 leading-relaxed font-mono whitespace-pre-wrap max-h-[160px] overflow-y-auto custom-scrollbar">
            {result.transcript}
          </div>
        </div>

        {/* Ledger Verification Details */}
        <div className="flex items-center justify-between text-[10px] text-zinc-600 font-bold bg-zinc-900/10 py-2 px-3 rounded-lg border border-zinc-900/50">
          <span>Usage tracked: VIDEO_MINUTE_PROCESSED</span>
          <span className="text-zinc-500 font-mono">End Balance: {result.newBalance} CR</span>
        </div>
      </div>
    )
  }

  return null
}
