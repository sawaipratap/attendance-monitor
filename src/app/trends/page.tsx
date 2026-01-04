'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { MainLayout } from '@/components/layout/MainLayout'
import { TrendsScreen } from '@/screens/TrendsScreen'

export default function TrendsPage() {
    return (
        <ProtectedRoute>
            <MainLayout>
                <TrendsScreen />
            </MainLayout>
        </ProtectedRoute>
    )
}
