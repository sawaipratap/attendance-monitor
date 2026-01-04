import React from 'react';
import { GlassCard } from '../components/GlassCard';
import { analytics } from '../utils/analytics';
import './ProfileScreen.css';

export const ProfileScreen: React.FC = () => {
    React.useEffect(() => {
        analytics.screenView('Profile');
    }, []);

    return (
        <div className="profile-screen">
            <div className="profile-header">
                <h1 className="profile-title">Profile</h1>
                <p className="profile-subtitle">Coming Soon</p>
            </div>

            <GlassCard className="coming-soon-card">
                <div className="coming-soon-icon">👤</div>
                <h2 className="text-primary">Profile Coming Soon</h2>
                <p className="text-secondary">
                    Manage your account settings and preferences here.
                </p>
            </GlassCard>
        </div>
    );
};
