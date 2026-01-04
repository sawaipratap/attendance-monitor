'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LandingPage } from '@/screens/LandingPage'
import { useAuth } from '@/contexts/AuthContext'
import { getUserConfig } from '@/utils/storage'

export default function HomePage() {
    const router = useRouter()
    const { isAuthenticated, isLoading } = useAuth()
    const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false)

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            // Check if user has completed onboarding
            const config = getUserConfig()
            if (config?.hasCompletedOnboarding) {
                router.push('/home')
            } else {
                router.push('/onboarding/semester')
            }
        }
    }, [isAuthenticated, isLoading, router])

    if (isLoading) {
        return null
    }

    return <LandingPage />
}
