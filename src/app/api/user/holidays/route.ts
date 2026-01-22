import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering - this route uses request.headers
export const dynamic = 'force-dynamic'

// POST /api/user/holidays - Update holiday configuration
export async function POST(request: NextRequest) {
    try {
        const user = await requireAuth(request)
        const body = await request.json()

        const { monday, tuesday, wednesday, thursday, friday, saturday } = body

        // Upsert holiday config
        const holidayConfig = await prisma.holidayConfig.upsert({
            where: { userId: user.id },
            update: {
                monday: monday ?? 0,
                tuesday: tuesday ?? 0,
                wednesday: wednesday ?? 0,
                thursday: thursday ?? 0,
                friday: friday ?? 0,
                saturday: saturday ?? 0,
            },
            create: {
                userId: user.id,
                monday: monday ?? 0,
                tuesday: tuesday ?? 0,
                wednesday: wednesday ?? 0,
                thursday: thursday ?? 0,
                friday: friday ?? 0,
                saturday: saturday ?? 0,
            }
        })

        return NextResponse.json(holidayConfig)
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error('Error updating holidays:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
