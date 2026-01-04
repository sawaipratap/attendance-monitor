'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { ClassScheduleSetupScreen } from '@/screens/ClassScheduleSetupScreen'

export default function SchedulePage() {
    return (
        <ProtectedRoute>
            <ClassScheduleSetupScreen />
        </ProtectedRoute>
    )
}
