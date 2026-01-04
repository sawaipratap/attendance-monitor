'use client'

import React, { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { GradientBackground } from '../GradientBackground';
import './MainLayout.css';

interface MainLayoutProps {
    children: ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const pathname = usePathname();
    const [isMobile, setIsMobile] = React.useState(false);

    React.useEffect(() => {
        // Set initial value
        setIsMobile(window.innerWidth < 768);

        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <GradientBackground>
            <div className="main-layout">
                {!isMobile && <Sidebar />}
                <main className="main-content">
                    {children}
                </main>
                {isMobile && <BottomNav />}
            </div>
        </GradientBackground>
    );
};
