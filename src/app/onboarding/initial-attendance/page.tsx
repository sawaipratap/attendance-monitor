'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { InitialAttendanceScreen } from '@/screens/InitialAttendanceScreen'

export default function InitialAttendancePage() {
    return (
        <ProtectedRoute>
            <InitialAttendanceScreen />
        </ProtectedRoute>
    )
}
