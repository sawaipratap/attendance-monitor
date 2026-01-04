'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { SettingsScreen } from '@/screens/SettingsScreen'

export default function SettingsPage() {
    return (
        <ProtectedRoute>
            <SettingsScreen />
        </ProtectedRoute>
    )
}
