'use client'

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Logo } from '../components/Logo';
import { HolidayConfig, WeekDay } from '../types';
import { Calendar, Plus, Minus, Sparkles } from 'lucide-react';
import { getOnboardingState } from './OnboardingScreens';
import './HolidayConfigScreen.css';

const weekDays: { key: WeekDay; label: string; shortLabel: string }[] = [
    { key: 'monday', label: 'Monday', shortLabel: 'Mon' },
    { key: 'tuesday', label: 'Tuesday', shortLabel: 'Tue' },
    { key: 'wednesday', label: 'Wednesday', shortLabel: 'Wed' },
    { key: 'thursday', label: 'Thursday', shortLabel: 'Thu' },
    { key: 'friday', label: 'Friday', shortLabel: 'Fri' },
    { key: 'saturday', label: 'Saturday', shortLabel: 'Sat' },
];

// Update onboarding state in sessionStorage
const updateOnboardingState = (data: Record<string, any>) => {
    if (typeof window !== 'undefined') {
        const existing = getOnboardingState() || {};
        sessionStorage.setItem('onboardingState', JSON.stringify({ ...existing, ...data }));
    }
};

export const HolidayConfigScreen: React.FC = () => {
    const router = useRouter();
    const [isVisible, setIsVisible] = useState(false);

    // Get default holidays from previous step or use zeros
    const state = getOnboardingState();
    const defaultHolidays = state?.holidays || {
        monday: 0,
        tuesday: 0,
        wednesday: 0,
        thursday: 0,
        friday: 0,
        saturday: 0,
    };

    const [holidays, setHolidays] = useState<HolidayConfig>(defaultHolidays);

    useEffect(() => {
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const handleHolidayChange = (day: WeekDay, value: number) => {
        setHolidays(prev => ({ ...prev, [day]: Math.max(0, Math.min(20, value)) }));
    };

    const handleIncrement = (day: WeekDay) => {
        handleHolidayChange(day, holidays[day] + 1);
    };

    const handleDecrement = (day: WeekDay) => {
        handleHolidayChange(day, holidays[day] - 1);
    };

    const handleContinue = () => {
        updateOnboardingState({ holidays });
        router.push('/onboarding/schedule');
    };

    const totalHolidays = Object.values(holidays).reduce((sum, val) => sum + val, 0);

    return (
        <GradientBackground>
            <div className="onboarding-container">
                {/* Logo Header */}
                <div className={`onboarding-header ${isVisible ? 'visible' : ''}`}>
                    <Logo size="large" onClick={() => router.push('/')} />
                    <div className="progress-indicator">
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                        <div className="progress-dot"></div>
                        <div className="progress-dot"></div>
                    </div>
                </div>

                <div className="onboarding-content">
                    <div className={`onboarding-header-text ${isVisible ? 'visible' : ''}`}>
                        <h1 className="onboarding-title">
                            <Calendar className="title-icon" size={40} />
                            Holiday Configuration
                        </h1>
                        <p className="onboarding-subtitle">
                            Set the number of holidays for each weekday during your semester
                        </p>
                    </div>

                    <GlassCard className={`holidays-card ${isVisible ? 'visible' : ''}`}>
                        <div className="holidays-header">
                            <div className="total-holidays">
                                <Sparkles size={20} />
                                <span>Total: {totalHolidays} holidays</span>
                            </div>
                        </div>

                        <div className="holidays-grid">
                            {weekDays.map(({ key, label, shortLabel }, index) => (
                                <div
                                    key={key}
                                    className="holiday-row"
                                    style={{ animationDelay: `${index * 0.08}s` }}
                                >
                                    <div className="holiday-day-info">
                                        <span className="holiday-label">{label}</span>
                                        <span className="holiday-short-label">{shortLabel}</span>
                                    </div>

                                    <div className="holiday-controls">
                                        <button
                                            onClick={() => handleDecrement(key)}
                                            disabled={holidays[key] === 0}
                                            className="holiday-button"
                                            type="button"
                                        >
                                            <Minus size={18} />
                                        </button>

                                        <input
                                            type="number"
                                            min="0"
                                            max="20"
                                            value={holidays[key]}
                                            onChange={(e) => handleHolidayChange(key, parseInt(e.target.value) || 0)}
                                            className="holiday-input"
                                        />

                                        <button
                                            onClick={() => handleIncrement(key)}
                                            disabled={holidays[key] === 20}
                                            className="holiday-button"
                                            type="button"
                                        >
                                            <Plus size={18} />
                                        </button>
                                    </div>

                                    <div className="holiday-visual">
                                        <div
                                            className="holiday-bar"
                                            style={{ width: `${(holidays[key] / 20) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </GlassCard>

                    <div className={`onboarding-actions ${isVisible ? 'visible' : ''}`}>
                        <PrimaryButton
                            onClick={handleContinue}
                            className="continue-button"
                        >
                            Continue to Schedule
                            <span className="button-arrow">→</span>
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </GradientBackground>
    );
};
