"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Bug, ArrowLeft, Copy, Check, Code2, AlertTriangle, Info, Zap } from "lucide-react"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"
import type { DebugEntry } from "@/store/debugStorse"
import { LANG_COLORS, SEVERITY_CONFIG } from "@/lib/detectError"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"
import { use } from "react"

export default function SharePage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = use(params)
  const [entry, setEntry] = useState<DebugEntry | null>(null)
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<"loading" | "found" | "notfound">("loading")

  useEffect(() => {
    console.log("shareId:", shareId)
    async function fetchEntry() {
      try {
        if (!shareId || shareId === "undefined") {
          setStatus("notfound")
          return
        }
        const res = await fetch(`/api/share?id=${shareId}`)
        if (!res.ok) { setStatus("notfound"); return }
        const data = await res.json()
        setEntry(data)
        setStatus("found")
      } catch {
        setStatus("notfound")
      }
    }
    fetchEntry()
  }, [shareId])

  function copyCode(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#0d0d14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  if (status === "notfound") {
    return (
      <div className="min-h-screen bg-[#0d0d14] flex items-center justify-center px-4">
        <div className="text-center">
          <Bug className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Debug session not found</h1>
          <p className="text-slate-400 mb-6 text-sm">
            This shared session doesn't exist or has expired.
          </p>
          <Link
            href="/"
            className="bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold px-6 py-3 rounded-xl text-sm"
          >
            Debug a New Error
          </Link>
        </div>
      </div>
    )
  }

  if (!entry) return null

  return (
    <div className="min-h-screen bg-[#0d0d14]">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-10">

        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Debug Companion
          </Link>
          <div className="w-7 h-7 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
            <Bug className="w-4 h-4 text-white" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="glass rounded-2xl p-5">
            <p className="text-xs text-slate-500 mb-3 font-semibold uppercase tracking-wider">
              Shared Debug Session • {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
            </p>
            <div className="flex items-center gap-3 flex-wrap mb-3">
              <div
                className="px-3 py-1 rounded-lg text-xs font-bold border"
                style={{
                  color: LANG_COLORS[entry.language],
                  backgroundColor: `${LANG_COLORS[entry.language]}15`,
                  borderColor: `${LANG_COLORS[entry.language]}30`,
                }}
              >
                {entry.language}
              </div>
              <div className={`px-3 py-1 rounded-lg text-xs font-semibold border ${SEVERITY_CONFIG[entry.severity].bg} ${SEVERITY_CONFIG[entry.severity].border} ${SEVERITY_CONFIG[entry.severity].color}`}>
                {SEVERITY_CONFIG[entry.severity].label}
              </div>
              {entry.tags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-white/5 text-slate-500 rounded-lg text-xs">
                  #{tag}
                </span>
              ))}
            </div>
            <div className="bg-black/30 rounded-xl p-3 font-mono text-sm text-red-300 leading-relaxed whitespace-pre-wrap break-all">
              {entry.error}
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-sm text-slate-300 mb-3 flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Info className="w-3.5 h-3.5 text-blue-400" />
              </div>
              What's happening?
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">{entry.explanation}</p>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-sm text-slate-300 mb-3 flex items-center gap-2">
              <div className="w-6 h-6 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
              </div>
              Root Cause
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">{entry.cause}</p>
          </div>

          <div className="glass rounded-2xl p-5 border border-green-500/15">
            <h3 className="font-bold text-sm text-slate-300 mb-3 flex items-center gap-2">
              <div className="w-6 h-6 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-green-400" />
              </div>
              How to Fix
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">{entry.solution}</p>
          </div>

          {entry.fixedCode && (
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/6">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-semibold text-slate-300">Fixed Code</span>
                </div>
                <button
                  onClick={() => copyCode(entry.fixedCode!)}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  {copied
                    ? <><Check className="w-3.5 h-3.5 text-green-400" /><span className="text-green-400">Copied!</span></>
                    : <><Copy className="w-3.5 h-3.5" />Copy</>
                  }
                </button>
              </div>
              <SyntaxHighlighter
                language={entry.language === "Node.js" ? "javascript" : entry.language.toLowerCase()}
                style={oneDark}
                customStyle={{ margin: 0, borderRadius: 0, fontSize: "13px" }}
              >
                {entry.fixedCode}
              </SyntaxHighlighter>
            </div>
          )}

          <div className="glass rounded-2xl p-6 text-center">
            <Bug className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm mb-4">
              Got a different error? Debug it instantly with AI
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-400 hover:to-orange-400 text-white font-bold px-6 py-3 rounded-xl transition-all text-sm"
            >
              <Bug className="w-4 h-4" />
              Debug Your Error
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}