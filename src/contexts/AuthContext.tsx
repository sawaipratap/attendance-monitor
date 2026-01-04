import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PublicClientApplication, AccountInfo } from '@azure/msal-browser';
import { msalConfig, loginRequest, ALLOWED_DOMAIN } from '../config/authConfig';

interface AuthContextType {
    isAuthenticated: boolean;
    user: AccountInfo | null;
    login: () => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create MSAL instance
const msalInstance = new PublicClientApplication(msalConfig);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<AccountInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Initialize MSAL and check for existing authentication
        msalInstance.initialize().then(() => {
            msalInstance.handleRedirectPromise().then((response) => {
                if (response) {
                    handleLoginSuccess(response.account);
                } else {
                    const accounts = msalInstance.getAllAccounts();
                    if (accounts.length > 0) {
                        handleLoginSuccess(accounts[0]);
                    }
                }
                setIsLoading(false);
            }).catch((error) => {
                console.error('Error during redirect:', error);
                setIsLoading(false);
            });
        });
    }, []);

    const handleLoginSuccess = (account: AccountInfo | null) => {
        if (!account) {
            setIsAuthenticated(false);
            setUser(null);
            return;
        }

        // Validate email domain
        const email = account.username;
        if (email.endsWith(`@${ALLOWED_DOMAIN}`)) {
            setUser(account);
            setIsAuthenticated(true);
        } else {
            logout();
            alert(`Access denied. Only @${ALLOWED_DOMAIN} emails are allowed.`);
        }
    };

    const login = async () => {
        try {
            const response = await msalInstance.loginPopup(loginRequest);
            handleLoginSuccess(response.account);
        } catch (error) {
            console.error('Login failed:', error);
            alert('Login failed. Please try again.');
        }
    };

    const logout = () => {
        const logoutRequest = {
            account: msalInstance.getActiveAccount(),
        };
        msalInstance.logoutPopup(logoutRequest).then(() => {
            setUser(null);
            setIsAuthenticated(false);
        }).catch((error) => {
            console.error('Logout failed:', error);
        });
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
