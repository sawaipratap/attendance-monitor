'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { MainLayout } from '@/components/layout/MainLayout'
import { TodayAttendanceScreen } from '@/screens/TodayAttendanceScreen'

export default function TodayPage() {
    return (
        <ProtectedRoute>
            <MainLayout>
                <TodayAttendanceScreen />
            </MainLayout>
        </ProtectedRoute>
    )
}
