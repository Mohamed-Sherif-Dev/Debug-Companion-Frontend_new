"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bug, Sparkles, History, Zap, Copy, Check,
  Share2, Trash2, Code2, AlertTriangle, Info,
  ChevronDown, ChevronUp
} from "lucide-react"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"
import { useDebugStore, type DebugEntry } from "@/store/debugStorse"
import { detectErrorType, detectSeverity, LANG_COLORS, SEVERITY_CONFIG } from "@/lib/detectError"
import { formatDistanceToNow } from "date-fns"
import { v4 as uuidv4 } from "uuid"

type Step = "idle" | "loading" | "result"

export default function HomePage() {
  const [step, setStep] = useState<Step>("idle")
  const [error, setError] = useState("")
  const [code, setCode] = useState("")
  const [result, setResult] = useState<DebugEntry | null>(null)
  const [showHistory, setShowHistory] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null)
  const [sharing, setSharing] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)

  const { history, addEntry, removeEntry, clearHistory } = useDebugStore()

  async function handleDebug() {
    if (!error.trim()) return
    setStep("loading")

    const errorType = detectErrorType(error)
    const severity = detectSeverity(error)

    try {
      const res = await fetch("/api/debug", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error, code, errorType }),
      })

      const data = await res.json()

      const entry: DebugEntry = {
        id: uuidv4(),
        sharedId: uuidv4().slice(0, 8),
        error,
        language: errorType,
        severity,
        explanation: data.explanation,
        cause: data.cause,
        solution: data.solution,
        fixedCode: data.fixedCode,
        originalCode: code,
        tags: data.tags || [],
        timestamp: new Date().toISOString(),
      }

      addEntry(entry)
      setResult(entry)
      setStep("result")

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" })
      }, 100)
    } catch {
      setStep("idle")
      alert("Something went wrong. Please try again.")
    }
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  async function shareResult(entry: DebugEntry) {
    setSharing(true)
    try {
      await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      })
      const url = `${window.location.origin}/share/${entry.sharedId}`
      copyText(url, "share")
    } catch {
      alert("Failed to share. Try again.")
    } finally {
      setSharing(false)
    }
  }

  function reset() {
    setStep("idle")
    setResult(null)
    setError("")
    setCode("")
  }

  const severityIcon = {
    critical: <AlertTriangle className="w-4 h-4 text-red-400" />,
    warning: <AlertTriangle className="w-4 h-4 text-yellow-400" />,
    info: <Info className="w-4 h-4 text-blue-400" />,
  }

  return (
    <div className="min-h-screen bg-[#0d0d14]">

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-purple-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-red-600/4 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center">
              <Bug className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold">
              Debug <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">Companion</span>
            </h1>
          </div>
          <p className="text-slate-400 text-lg">
            Paste your error — get instant AI explanation, cause & fix
          </p>
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6 mb-6"
        >
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Error Message / Stack Trace *
            </label>
            <textarea
              value={error}
              onChange={(e) => setError(e.target.value)}
              placeholder={`Paste your error here...\n\nExample:\nTypeError: Cannot read properties of undefined (reading 'map')\n    at ProductList (components/ProductList.tsx:15:23)`}
              rows={6}
              className="w-full bg-[#111] border border-white/8 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500/50 resize-none text-sm font-mono"
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Relevant Code <span className="text-slate-600">(optional — helps AI give better fix)</span>
            </label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste the code that caused the error (optional)..."
              rows={4}
              className="w-full bg-[#111] border border-white/8 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500/50 resize-none text-sm font-mono"
            />
          </div>

          <div className="flex gap-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleDebug}
              disabled={!error.trim() || step === "loading"}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-400 hover:to-orange-400 disabled:opacity-40 text-white font-bold py-3 rounded-xl transition-all text-sm"
            >
              {step === "loading" ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing Error...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Debug with AI
                </>
              )}
            </motion.button>

            {step === "result" && (
              <button
                onClick={reset}
                className="px-5 py-3 glass rounded-xl text-slate-400 hover:text-white transition-colors text-sm"
              >
                New Error
              </button>
            )}
          </div>
        </motion.div>

        {/* Result */}
        <AnimatePresence>
          {step === "result" && result && (
            <motion.div
              ref={resultRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4 mb-8"
            >
              {/* Meta Bar */}
              <div className="glass rounded-2xl p-4 flex items-center gap-3 flex-wrap">
                <div
                  className="px-3 py-1 rounded-lg text-xs font-bold border"
                  style={{
                    color: LANG_COLORS[result.language],
                    backgroundColor: `${LANG_COLORS[result.language]}15`,
                    borderColor: `${LANG_COLORS[result.language]}30`,
                  }}
                >
                  {result.language}
                </div>

                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${SEVERITY_CONFIG[result.severity].bg} ${SEVERITY_CONFIG[result.severity].border} ${SEVERITY_CONFIG[result.severity].color}`}>
                  {severityIcon[result.severity]}
                  {SEVERITY_CONFIG[result.severity].label}
                </div>

                {result.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-white/5 text-slate-400 rounded-lg text-xs">
                    #{tag}
                  </span>
                ))}

                <div className="ml-auto">
                  <button
                    onClick={() => shareResult(result)}
                    disabled={sharing}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5 disabled:opacity-50"
                  >
                    {sharing ? (
                      <div className="w-3.5 h-3.5 border border-white/30 border-t-white rounded-full animate-spin" />
                    ) : copied === "share" ? (
                      <Check className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5" />
                    )}
                    {copied === "share" ? "Link Copied!" : sharing ? "Sharing..." : "Share"}
                  </button>
                </div>
              </div>

              {/* Explanation */}
              <div className="glass rounded-2xl p-5">
                <h3 className="font-bold text-sm text-slate-300 mb-3 flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Info className="w-3.5 h-3.5 text-blue-400" />
                  </div>
                  What's happening?
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">{result.explanation}</p>
              </div>

              {/* Cause */}
              <div className="glass rounded-2xl p-5">
                <h3 className="font-bold text-sm text-slate-300 mb-3 flex items-center gap-2">
                  <div className="w-6 h-6 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
                  </div>
                  Root Cause
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">{result.cause}</p>
              </div>

              {/* Solution */}
              <div className="glass rounded-2xl p-5 border border-green-500/15">
                <h3 className="font-bold text-sm text-slate-300 mb-3 flex items-center gap-2">
                  <div className="w-6 h-6 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5 text-green-400" />
                  </div>
                  How to Fix
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">{result.solution}</p>
              </div>

              {/* Fixed Code */}
              {result.fixedCode && (
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-white/6">
                    <div className="flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-green-400" />
                      <span className="text-sm font-semibold text-slate-300">Fixed Code</span>
                    </div>
                    <button
                      onClick={() => copyText(result.fixedCode!, "code")}
                      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      {copied === "code"
                        ? <><Check className="w-3.5 h-3.5 text-green-400" /><span className="text-green-400">Copied!</span></>
                        : <><Copy className="w-3.5 h-3.5" />Copy</>
                      }
                    </button>
                  </div>
                  <SyntaxHighlighter
                    language={result.language === "Node.js" ? "javascript" : result.language.toLowerCase()}
                    style={oneDark}
                    customStyle={{ margin: 0, borderRadius: 0, fontSize: "13px", maxHeight: "400px" }}
                  >
                    {result.fixedCode}
                  </SyntaxHighlighter>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* History */}
        <div className="glass rounded-2xl overflow-hidden">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/3 transition-colors"
          >
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-sm">Debug History</span>
              <span className="bg-white/10 text-slate-400 text-xs px-2 py-0.5 rounded-full">
                {history.length}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {history.length > 0 && (
                <button
                  onClick={(e) => { e.stopPropagation(); clearHistory() }}
                  className="text-xs text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              )}
              {showHistory
                ? <ChevronUp className="w-4 h-4 text-slate-400" />
                : <ChevronDown className="w-4 h-4 text-slate-400" />
              }
            </div>
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                className="overflow-hidden border-t border-white/6"
              >
                {history.length === 0 ? (
                  <div className="py-10 text-center text-slate-600 text-sm">
                    No debug sessions yet
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {history.map((entry) => (
                      <div key={entry.id}>
                        <button
                          onClick={() => setExpandedHistory(expandedHistory === entry.id ? null : entry.id)}
                          className="w-full flex items-start gap-3 px-5 py-4 hover:bg-white/3 transition-colors text-left"
                        >
                          <div
                            className="w-2 h-2 rounded-full mt-2 shrink-0"
                            style={{ backgroundColor: LANG_COLORS[entry.language] }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-300 truncate font-mono">
                              {entry.error.slice(0, 80)}{entry.error.length > 80 ? "..." : ""}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-slate-500">{entry.language}</span>
                              <span className="text-slate-700">•</span>
                              <span className={`text-xs ${SEVERITY_CONFIG[entry.severity].color}`}>
                                {SEVERITY_CONFIG[entry.severity].label}
                              </span>
                              <span className="text-slate-700">•</span>
                              <span className="text-xs text-slate-500">
                                {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={(e) => { e.stopPropagation(); removeEntry(entry.id) }}
                              className="p-1.5 text-slate-600 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            {expandedHistory === entry.id
                              ? <ChevronUp className="w-4 h-4 text-slate-500" />
                              : <ChevronDown className="w-4 h-4 text-slate-500" />
                            }
                          </div>
                        </button>

                        <AnimatePresence>
                          {expandedHistory === entry.id && (
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: "auto" }}
                              exit={{ height: 0 }}
                              className="overflow-hidden bg-black/20 px-5 pb-4"
                            >
                              <div className="pt-3 space-y-3">
                                <div>
                                  <p className="text-xs text-slate-500 mb-1 font-semibold uppercase">Explanation</p>
                                  <p className="text-sm text-slate-300 leading-relaxed">{entry.explanation}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-slate-500 mb-1 font-semibold uppercase">Solution</p>
                                  <p className="text-sm text-slate-300 leading-relaxed">{entry.solution}</p>
                                </div>
                                {entry.fixedCode && (
                                  <div>
                                    <p className="text-xs text-slate-500 mb-2 font-semibold uppercase">Fixed Code</p>
                                    <SyntaxHighlighter
                                      language="javascript"
                                      style={oneDark}
                                      customStyle={{ margin: 0, borderRadius: "8px", fontSize: "12px", maxHeight: "200px" }}
                                    >
                                      {entry.fixedCode}
                                    </SyntaxHighlighter>
                                  </div>
                                )}
                                <div className="flex gap-2 pt-1">
                                  <button
                                    onClick={() => {
                                      setResult(entry)
                                      setError(entry.error)
                                      setCode(entry.originalCode || "")
                                      setStep("result")
                                      setShowHistory(false)
                                    }}
                                    className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
                                  >
                                    View Full Result →
                                  </button>
                                  <span className="text-slate-700">|</span>
                                  <button
                                    onClick={() => shareResult(entry)}
                                    className="text-xs text-slate-400 hover:text-white transition-colors"
                                  >
                                    Share
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="text-center mt-8 text-slate-600 text-xs">
          Built by Mohammed Sherif • Powered by LLaMA 3.1
        </div>
      </div>
    </div>
  )
}