import type { ErrorType, Severity } from "@/store/debugStorse"

export function detectErrorType(error: string): ErrorType {
  const e = error.toLowerCase()

  if (e.includes("react") || e.includes("jsx") || e.includes("hook") ||
      e.includes("component") || e.includes("useState") || e.includes("useEffect") ||
      e.includes("rendered more hooks") || e.includes("not a function") && e.includes("render"))
    return "React"

  if (e.includes("cannot find module") || e.includes("enoent") ||
      e.includes("node_modules") || e.includes("require") ||
      e.includes("npm") || e.includes("process.env"))
    return "Node.js"

  if (e.includes("type") && (e.includes("is not assignable") || e.includes("does not exist") ||
      e.includes("ts(") || e.includes("typescript") || e.includes("interface") ||
      e.includes("generic")))
    return "TypeScript"

  if (e.includes("syntaxerror") || e.includes("referenceerror") ||
      e.includes("typeerror") || e.includes("rangeerror") ||
      e.includes("undefined is not") || e.includes("null is not"))
    return "JavaScript"

  if (e.includes("python") || e.includes("indentation") ||
      e.includes("nameerror") || e.includes("attributeerror") ||
      e.includes("importerror") || e.includes("pip"))
    return "Python"

  if (e.includes("css") || e.includes("tailwind") ||
      e.includes("styled") || e.includes("selector"))
    return "CSS"

  if (e.includes("prisma") || e.includes("mongoose") ||
      e.includes("sql") || e.includes("database") ||
      e.includes("query") || e.includes("connection refused") && e.includes("5432"))
    return "Database"

  if (e.includes("fetch") || e.includes("axios") || e.includes("cors") ||
      e.includes("404") || e.includes("401") || e.includes("500") ||
      e.includes("network") || e.includes("api"))
    return "API"

  return "Unknown"
}

export function detectSeverity(error: string): Severity {
  const e = error.toLowerCase()

  const critical = [
    "cannot read", "is not a function", "fatal", "crash",
    "memory leak", "stack overflow", "econnrefused", "enoent",
    "segfault", "out of memory", "killed"
  ]

  const warning = [
    "deprecated", "warning", "warn", "missing", "undefined",
    "null", "nan", "failed to", "could not"
  ]

  if (critical.some(k => e.includes(k))) return "critical"
  if (warning.some(k => e.includes(k))) return "warning"
  return "info"
}

export const LANG_COLORS: Record<string, string> = {
  "React": "#61DAFB",
  "Node.js": "#68A063",
  "TypeScript": "#3178C6",
  "JavaScript": "#F7DF1E",
  "Python": "#3572A5",
  "CSS": "#563D7C",
  "Database": "#336791",
  "API": "#FF6B6B",
  "Unknown": "#8B949E",
}

export const SEVERITY_CONFIG = {
  critical: { label: "Critical", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
  warning: { label: "Warning", color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
  info: { label: "Info", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
}