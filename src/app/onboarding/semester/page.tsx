'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { SemesterSelectionScreen } from '@/screens/OnboardingScreens'

export default function SemesterPage() {
    return (
        <ProtectedRoute>
            <SemesterSelectionScreen />
        </ProtectedRoute>
    )
}
