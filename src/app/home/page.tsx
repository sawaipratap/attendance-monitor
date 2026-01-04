'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { MainLayout } from '@/components/layout/MainLayout'
import { HomeScreen } from '@/screens/HomeScreen'

export default function Home() {
    return (
        <ProtectedRoute>
            <MainLayout>
                <HomeScreen />
            </MainLayout>
        </ProtectedRoute>
    )
}
