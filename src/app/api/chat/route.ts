import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

        const { childId, consultationId, messages, imageUrl, audio } = await req.json()

        // 1. Agar audio (Base64) kelsa, uni STT (Speech-to-Text) qilish kerak
        // Hozircha matnli xabarlarni qayta ishlaymiz
        // Kelajakda bu yerda Google Gemini yoki Whisper API ulanadi

        let lastUserMessage = messages[messages.length - 1].content

        // 2. AI dan javob olish (Streaming)
        // Bu yerda o'zingizning AI API kalitingizni ulashingiz kerak

        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder()

                // Namuna javob (AI javob berayotgandek stream qilish)
                const aiText = "Assalomu alaykum! Men Pediatric AI botiman. Sizga qanday yordam bera olaman?"
                const words = aiText.split(' ')

                for (const word of words) {
                    const data = JSON.stringify({ text: word + ' ' })
                    controller.enqueue(encoder.encode(`data: ${data}\n\n`))
                    await new Promise(r => setTimeout(r, 100))
                }

                const doneData = JSON.stringify({
                    done: true,
                    consultationId: consultationId || 'new-id',
                    riskLevel: 'LOW'
                })
                controller.enqueue(encoder.encode(`data: ${doneData}\n\n`))
                controller.close()
            }
        })

        return new Response(stream, {
            headers: { 'Content-Type': 'text/event-stream' }
        })

    } catch (error) {
        console.error('Chat error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
