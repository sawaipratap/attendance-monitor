'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { clearAllData } from '../utils/storage';
import { clearAnalytics } from '../utils/analytics';
import './SettingsScreen.css';

export const SettingsScreen: React.FC = () => {
    const router = useRouter();

    const handleResetData = () => {
        if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
            clearAllData();
            clearAnalytics();
            router.push('/onboarding/semester');
        }
    };

    const handleExportData = () => {
        const data = {
            config: localStorage.getItem('attendanceMonitor_userConfig'),
            schedules: localStorage.getItem('attendanceMonitor_classSchedules'),
            records: localStorage.getItem('attendanceMonitor_attendanceRecords'),
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance-data-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <GradientBackground>
            <div className="settings-container">
                <div className="settings-header">
                    <button className="back-button" onClick={() => router.back()}>
                        ← Back
                    </button>
                    <h1 className="settings-title">Settings</h1>
                </div>

                <div className="settings-content">
                    <GlassCard className="settings-section">
                        <h2 className="section-title">Data Management</h2>

                        <div className="setting-item">
                            <div className="setting-info">
                                <h3>Export Data</h3>
                                <p>Download all your attendance data as JSON</p>
                            </div>
                            <PrimaryButton variant="secondary" onClick={handleExportData}>
                                Export
                            </PrimaryButton>
                        </div>

                        <div className="setting-item">
                            <div className="setting-info">
                                <h3>Reset All Data</h3>
                                <p>Clear all data and start fresh</p>
                            </div>
                            <button className="danger-button" onClick={handleResetData}>
                                Reset
                            </button>
                        </div>
                    </GlassCard>

                    <GlassCard className="settings-section">
                        <h2 className="section-title">About</h2>
                        <p className="about-text">
                            Attendance Monitor Web v1.0.0
                        </p>
                        <p className="about-subtext">
                            Built with React + TypeScript + Next.js
                        </p>
                    </GlassCard>
                </div>
            </div>
        </GradientBackground>
    );
};

