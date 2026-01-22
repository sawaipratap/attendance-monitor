import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering - this route uses request.headers
export const dynamic = 'force-dynamic'

// GET /api/user - Get current user's data
export async function GET(request: NextRequest) {
    try {
        const user = await requireAuth(request)

        // Get user with holiday config
        const userData = await prisma.user.findUnique({
            where: { id: user.id },
            include: {
                holidayConfig: true,
            }
        })

        if (!userData) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        return NextResponse.json({
            id: userData.id,
            email: userData.email,
            name: userData.name,
            selectedSemester: userData.selectedSemester,
            semesterStartDate: userData.semesterStartDate,
            semesterEndDate: userData.semesterEndDate,
            hasCompletedOnboarding: userData.hasCompletedOnboarding,
            holidays: userData.holidayConfig || null,
        })
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error('Error fetching user:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// PUT /api/user - Update user data
export async function PUT(request: NextRequest) {
    try {
        const user = await requireAuth(request)
        const body = await request.json()

        const { selectedSemester, semesterStartDate, semesterEndDate, hasCompletedOnboarding } = body

        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: {
                selectedSemester: selectedSemester !== undefined ? selectedSemester : undefined,
                semesterStartDate: semesterStartDate || undefined,
                semesterEndDate: semesterEndDate || undefined,
                hasCompletedOnboarding: hasCompletedOnboarding !== undefined ? hasCompletedOnboarding : undefined,
            }
        })

        return NextResponse.json({
            id: updatedUser.id,
            email: updatedUser.email,
            name: updatedUser.name,
            selectedSemester: updatedUser.selectedSemester,
            semesterStartDate: updatedUser.semesterStartDate,
            semesterEndDate: updatedUser.semesterEndDate,
            hasCompletedOnboarding: updatedUser.hasCompletedOnboarding,
        })
    } catch (error) {
        if (error instanceof Error && error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error('Error updating user:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
