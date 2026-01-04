'use client'

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, TrendingUp, User } from 'lucide-react';
import { GlassCard } from '../GlassCard';
import { Logo } from '../Logo';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
    const pathname = usePathname();
    const navItems = [
        { to: '/home', icon: Home, label: 'Home' },
        { to: '/today', icon: Calendar, label: 'Today' },
        { to: '/trends', icon: TrendingUp, label: 'Trends' },
        { to: '/profile', icon: User, label: 'Profile' },
    ];

    return (
        <div className="sidebar">
            <GlassCard className="sidebar-container" strong>
                <div className="sidebar-header">
                    <Logo size="small" showText={true} />
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item, index) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.to;
                        return (
                            <Link
                                key={item.to}
                                href={item.to}
                                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className="nav-item-icon">
                                    <Icon size={20} />
                                </div>
                                <span className="nav-item-label">{item.label}</span>
                                <div className="nav-item-indicator"></div>
                            </Link>
                        );
                    })}
                </nav>
            </GlassCard>
        </div>
    );
};
