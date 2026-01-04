import React from 'react';
import { User } from 'lucide-react';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { analytics } from '../utils/analytics';
import { useAuth } from '../contexts/AuthContext';
import { getUserConfig } from '../utils/storage';
import './ProfileScreen.css';

export const ProfileScreen: React.FC = () => {
    const { user, logout } = useAuth();
    const [isVisible, setIsVisible] = React.useState(false);
    const config = getUserConfig();

    React.useEffect(() => {
        analytics.screenView('Profile');
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    // Get initials from name for avatar
    const getInitials = (name?: string) => {
        if (!name) return '??';
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    // Format semester with ordinal suffix
    const formatSemester = (sem: number) => {
        const suffix = sem === 1 ? 'st' : sem === 2 ? 'nd' : sem === 3 ? 'rd' : 'th';
        return `${sem}${suffix} Semester`;
    };

    // Calculate batch years based on semester (4-year course)
    const getBatch = (semester: number) => {
        const currentYear = new Date().getFullYear();
        const yearOfStudy = Math.ceil(semester / 2);
        const startYear = currentYear - yearOfStudy;
        const endYear = startYear + 4;
        return `${startYear}-${endYear}`;
    };

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
        }
    };

    const handleEditProfile = () => {
        // TODO: Implement edit profile functionality
        alert('Edit profile feature coming soon!');
    };

    return (
        <GradientBackground>
            <div className="profile-screen">
                {/* Header */}
                <div className={`profile-header ${isVisible ? 'visible' : ''}`}>
                    <div className="header-content">
                        <div className="header-icon-wrapper">
                            <User className="header-icon" size={36} />
                        </div>
                        <div>
                            <h1 className="profile-title">Profile</h1>
                            <p className="profile-subtitle">Your account information</p>
                        </div>
                    </div>
                </div>

                {/* Profile Card */}
                <GlassCard className={`profile-card ${isVisible ? 'visible' : ''}`}>
                    <div className="profile-avatar-section">
                        <div className="profile-avatar">
                            {getInitials(user?.name)}
                        </div>
                        <div className="profile-info">
                            <h2 className="profile-name">{user?.name || 'User'}</h2>
                            <p className="profile-email">{user?.username || 'No email'}</p>
                        </div>
                    </div>
                </GlassCard>

                {/* Account Details Card */}
                <GlassCard className={`details-card ${isVisible ? 'visible' : ''}`}>
                    <h3 className="section-title">Account Details</h3>
                    <div className="details-list">
                        <div className="detail-row">
                            <span className="detail-label">Name</span>
                            <span className="detail-value">{user?.name || 'N/A'}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Email</span>
                            <span className="detail-value">{user?.username || 'N/A'}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Semester</span>
                            <span className="detail-value">
                                {config?.selectedSemester ? formatSemester(config.selectedSemester) : 'N/A'}
                            </span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Batch</span>
                            <span className="detail-value">
                                {config?.selectedSemester ? getBatch(config.selectedSemester) : 'N/A'}
                            </span>
                        </div>
                    </div>
                </GlassCard>

                {/* Actions Card */}
                <GlassCard className={`actions-card ${isVisible ? 'visible' : ''}`}>
                    <button className="edit-button" onClick={handleEditProfile}>
                        <span className="button-icon">✏️</span>
                        <span>Edit Profile</span>
                    </button>
                    <button className="logout-button" onClick={handleLogout}>
                        <span className="button-icon">🚪</span>
                        <span>Logout</span>
                    </button>
                </GlassCard>
            </div>
        </GradientBackground>
    );
};
