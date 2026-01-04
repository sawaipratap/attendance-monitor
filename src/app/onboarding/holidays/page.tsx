'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { HolidayConfigScreen } from '@/screens/HolidayConfigScreen'

export default function HolidaysPage() {
    return (
        <ProtectedRoute>
            <HolidayConfigScreen />
        </ProtectedRoute>
    )
}
