import { Configuration, PopupRequest } from '@azure/msal-browser';

// MSAL configuration for Next.js
// Using process.env.NEXT_PUBLIC_* for client-side access
export const msalConfig: Configuration = {
    auth: {
        clientId: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID || "YOUR_CLIENT_ID_HERE",
        authority: process.env.NEXT_PUBLIC_AZURE_TENANT_ID
            ? `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_AZURE_TENANT_ID}`
            : "https://login.microsoftonline.com/common",
        redirectUri: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
    cache: {
        cacheLocation: "localStorage",
        storeAuthStateInCookie: false,
    },
};

// Scopes for login request
export const loginRequest: PopupRequest = {
    scopes: ["User.Read"],
};

// Allowed email domain
export const ALLOWED_DOMAIN = "stu.upes.ac.in";
