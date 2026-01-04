'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { OnboardingCompleteScreen } from '@/screens/OnboardingScreens'

export default function CompletePage() {
    return (
        <ProtectedRoute>
            <OnboardingCompleteScreen />
        </ProtectedRoute>
    )
}
