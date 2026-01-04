import { NextRequest } from 'next/server'
import { prisma } from './prisma'

export interface AuthUser {
    id: string
    email: string
    name?: string
    microsoftId: string
}

/**
 * Get user from database or create if doesn't exist
 * For now, we'll use a simple approach with email from MSAL token
 * In production, you'd verify the actual MSAL token
 */
export async function getUserFromRequest(request: NextRequest): Promise<AuthUser | null> {
    // Get email from header (set by MSAL on client side)
    const email = request.headers.get('x-user-email')
    const microsoftId = request.headers.get('x-user-id')
    const name = request.headers.get('x-user-name')

    if (!email || !microsoftId) {
        return null
    }

    // Find or create user
    let user = await prisma.user.findUnique({
        where: { email }
    })

    if (!user) {
        user = await prisma.user.create({
            data: {
                email,
                microsoftId,
                name: name || undefined,
            }
        })
    }

    return {
        id: user.id,
        email: user.email,
        name: user.name || undefined,
        microsoftId: user.microsoftId,
    }
}

/**
 * Middleware to require authentication
 * Returns user or throws 401 error
 */
export async function requireAuth(request: NextRequest): Promise<AuthUser> {
    const user = await getUserFromRequest(request)

    if (!user) {
        throw new Error('Unauthorized')
    }

    return user
}
