# Debug Companion 🐛

> AI-Powered Error Debugging Assistant

Paste any error message and get an instant AI explanation, root cause analysis, and ready-to-use fix. Built for developers who want to spend less time Googling errors.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![AI](https://img.shields.io/badge/AI-LLaMA_3.1-purple?style=for-the-badge)
![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?style=for-the-badge&logo=tailwindcss)

---

## ✨ Features

### 🔍 Smart Error Detection
- Auto-detects error type (React, Node.js, TypeScript, JavaScript, Python, CSS, Database, API)
- Severity classification (Critical, Warning, Info)
- Tag extraction for quick reference

### 🤖 AI Analysis
- Clear explanation of what the error means
- Root cause analysis
- Step-by-step fix instructions
- Fixed code snippet with syntax highlighting

### 📤 Share Errors
- Share any debug session via link
- Anyone can open the link and see the full analysis
- Sessions stored for 30 days via Upstash Redis

### 📚 Debug History
- All sessions saved locally
- Expandable history with full details
- One-click to reload any previous session
- Clear history anytime

### 🎨 UI/UX
- Dark theme with smooth animations
- Syntax highlighted code blocks
- Copy code with one click
- Responsive design

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 |
| Animations | Framer Motion |
| AI | LLaMA 3.1 via OpenRouter (free) |
| Storage | Upstash Redis (share sessions) |
| State | Zustand + localStorage (history) |
| Code Highlight | React Syntax Highlighter |
| Icons | Lucide React |
| Deploy | Vercel |

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR-USERNAME/debug-companion.git
cd debug-companion
npm install