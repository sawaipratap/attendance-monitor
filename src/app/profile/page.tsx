'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { MainLayout } from '@/components/layout/MainLayout'
import { ProfileScreen } from '@/screens/ProfileScreen'

export default function ProfilePage() {
    return (
        <ProtectedRoute>
            <MainLayout>
                <ProfileScreen />
            </MainLayout>
        </ProtectedRoute>
    )
}
