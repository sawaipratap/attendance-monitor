import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering - this route uses request.headers
export const dynamic = 'force-dynamic'

// GET /api/schedules - Get all class schedules for current user
export async function GET(request: NextRequest) {
    try {
        const user = await requireAuth(request)

        const schedules = await prisma.classSchedule.findMany({
            where: { userId: user.id },
            include: {
                course: true,
            }
        })

        return NextResponse.json(schedules)
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error('Error fetching schedules:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST /api/schedules - Save/update class schedules
export async function POST(request: NextRequest) {
    try {
        const user = await requireAuth(request)
        const body = await request.json()

        const { schedules } = body

        if (!Array.isArray(schedules)) {
            return NextResponse.json({ error: 'Invalid schedules data' }, { status: 400 })
        }

        // Delete existing schedules for this user
        await prisma.classSchedule.deleteMany({
            where: { userId: user.id }
        })

        // Create new schedules
        const createdSchedules = await Promise.all(
            schedules.map((schedule: { courseId: string; type: string; days: string[] }) =>
                prisma.classSchedule.create({
                    data: {
                        userId: user.id,
                        courseId: schedule.courseId,
                        type: schedule.type,
                        days: schedule.days,
                    },
                    include: {
                        course: true,
                    }
                })
            )
        )

        return NextResponse.json(createdSchedules)
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error('Error saving schedules:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
