import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Debug Companion — AI Error Solver",
  description: "Paste your error and get instant AI-powered explanation, cause, and fix",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#0d0d14] text-[#e2e8f0] antialiased`}>
        {children}
      </body>
    </html>
  )
}