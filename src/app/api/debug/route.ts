import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const { error, code, errorType } = await req.json()

  try {
    const controller = new AbortController()
    setTimeout(() => controller.abort(), 15000)

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Debug Companion"
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.1-8b-instruct",
        messages: [
          {
            role: "system",
            content: `You are an expert debugging assistant. Analyze errors and provide clear, actionable solutions.

Return ONLY a valid JSON object with this exact structure (no markdown, no backticks):
{
  "explanation": "Clear explanation of what this error means in simple terms (2-3 sentences)",
  "cause": "The root cause of why this error happens (2-3 sentences)",
  "solution": "Step-by-step explanation of how to fix it (3-4 sentences)",
  "fixedCode": "The corrected code snippet (only if code was provided or you can demonstrate the fix)",
  "tags": ["array", "of", "3-5", "relevant", "tags"]
}

Rules:
- Be specific and practical
- If code was provided, show the fixed version
- If no code, show a typical fix example
- Tags should be lowercase keywords
- Return ONLY the JSON, no extra text`
          },
          {
            role: "user",
            content: `Error Type: ${errorType}

Error Message:
${error}

${code ? `Relevant Code:\n\`\`\`\n${code}\n\`\`\`` : "No code provided."}`
          }
        ]
      })
    })

    // ✅ handle API errors
    if (!response.ok) {
      const errText = await response.text()
      console.error("OpenRouter Error:", errText)

      return NextResponse.json({
        explanation: "API request failed",
        cause: errText,
        solution: "Check your API key or model availability",
        fixedCode: null,
        tags: ["api-error"]
      }, { status: 500 })
    }

    const data = await response.json()

    // ✅ safe extraction
    const text = data?.choices?.[0]?.message?.content || "{}"

    try {
      // ✅ clean JSON
      const clean = text
        .replace(/```json|```/g, "")
        .replace(/^[^{]*({[\s\S]*})[^}]*$/, "$1")
        .trim()

      const parsed = JSON.parse(clean)

      return NextResponse.json(parsed)

    } catch (parseError) {
      console.error("Parse Error:", text)

      return NextResponse.json({
        explanation: "The AI response format was invalid.",
        cause: "Model returned non-JSON or malformed JSON.",
        solution: "Try again or provide clearer input.",
        fixedCode: null,
        tags: ["parse-error"]
      })
    }

  } catch (err: any) {
    console.error("Server Error:", err)

    return NextResponse.json({
      explanation: "Server error occurred",
      cause: err.message || "Unknown error",
      solution: "Try again later",
      fixedCode: null,
      tags: ["server-error"]
    }, { status: 500 })
  }
}