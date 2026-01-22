import { NextRequest, NextResponse } from 'next/server'
import { getCoursesForSemester } from '@/data/curriculum'

// Force dynamic rendering - this route uses request.url
export const dynamic = 'force-dynamic'

// GET /api/courses - Get courses for a semester
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const semester = searchParams.get('semester')

        if (!semester) {
            return NextResponse.json({ error: 'Semester parameter required' }, { status: 400 })
        }

        const semesterData = getCoursesForSemester(parseInt(semester))

        if (!semesterData) {
            return NextResponse.json({ error: 'Invalid semester' }, { status: 404 })
        }

        return NextResponse.json(semesterData.courses)
    } catch (error) {
        console.error('Error fetching courses:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
