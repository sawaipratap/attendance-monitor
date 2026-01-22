import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering - this route uses request.url and request.headers
export const dynamic = 'force-dynamic'

// GET /api/attendance - Get attendance records
export async function GET(request: NextRequest) {
    try {
        const user = await requireAuth(request)
        const { searchParams } = new URL(request.url)

        const courseId = searchParams.get('courseId')
        const startDate = searchParams.get('startDate')
        const endDate = searchParams.get('endDate')

        const where: any = { userId: user.id }

        if (courseId) {
            where.courseId = courseId
        }

        if (startDate && endDate) {
            where.date = {
                gte: startDate,
                lte: endDate,
            }
        }

        const records = await prisma.attendanceRecord.findMany({
            where,
            include: {
                course: true,
            },
            orderBy: {
                date: 'desc',
            }
        })

        return NextResponse.json(records)
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error('Error fetching attendance:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST /api/attendance - Mark attendance
export async function POST(request: NextRequest) {
    try {
        const user = await requireAuth(request)
        const body = await request.json()

        const { records } = body

        if (!Array.isArray(records)) {
            return NextResponse.json({ error: 'Invalid records data' }, { status: 400 })
        }

        // Create attendance records
        const createdRecords = await Promise.all(
            records.map((record: { courseId: string; type: string; date: string; attended: boolean }) =>
                prisma.attendanceRecord.create({
                    data: {
                        userId: user.id,
                        courseId: record.courseId,
                        type: record.type,
                        date: record.date,
                        attended: record.attended,
                    },
                    include: {
                        course: true,
                    }
                })
            )
        )

        return NextResponse.json(createdRecords)
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error('Error saving attendance:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
