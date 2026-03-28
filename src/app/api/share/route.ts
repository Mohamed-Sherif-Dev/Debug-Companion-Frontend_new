import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export async function POST(req: Request) {
  try {
    const entry = await req.json()
    const shareId = (entry as any).sharedId

    if (!shareId) return NextResponse.json({ error: "No shareId" }, { status: 400 })

    await redis.setex(`debug:${shareId}`, 60 * 60 * 24 * 30, JSON.stringify(entry))

    return NextResponse.json({ success: true, shareId })
  } catch {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const shareId = searchParams.get("id")

    if (!shareId) return NextResponse.json({ error: "No shareId" }, { status: 400 })

    const data = await redis.get(`debug:${shareId}`)
    if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 })

    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}