'use client'

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, TrendingUp, User } from 'lucide-react';
import './BottomNav.css';

export const BottomNav: React.FC = () => {
    const pathname = usePathname();
    const navItems = [
        { to: '/home', icon: Home, label: 'Home' },
        { to: '/today', icon: Calendar, label: 'Today' },
        { to: '/trends', icon: TrendingUp, label: 'Trends' },
        { to: '/profile', icon: User, label: 'Profile' },
    ];

    return (
        <nav className="bottom-nav">
            <div className="bottom-nav-blur" />
            <div className="bottom-nav-content">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.to;
                    return (
                        <Link
                            key={item.to}
                            href={item.to}
                            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
                        >
                            <Icon size={24} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};
