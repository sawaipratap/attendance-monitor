'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { TimetableUploadScreen } from '@/screens/TimetableUploadScreen'

export default function SchedulePage() {
    return (
        <ProtectedRoute>
            <TimetableUploadScreen />
        </ProtectedRoute>
    )
}
