'use client'

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Logo } from '../components/Logo';
import { getAllSemesters } from '../data/curriculum';
import { CheckCircle, Sparkles } from 'lucide-react';
import './OnboardingScreens.css';

// Store state in sessionStorage for onboarding flow
const setOnboardingState = (data: Record<string, any>) => {
    if (typeof window !== 'undefined') {
        sessionStorage.setItem('onboardingState', JSON.stringify(data));
    }
};

export const getOnboardingState = () => {
    if (typeof window !== 'undefined') {
        const data = sessionStorage.getItem('onboardingState');
        return data ? JSON.parse(data) : null;
    }
    return null;
};

export const SemesterSelectionScreen: React.FC = () => {
    const router = useRouter();
    const [selected, setSelected] = useState<number>(5);
    const [isVisible, setIsVisible] = useState(false);
    const semesters = getAllSemesters();

    useEffect(() => {
        // Trigger entrance animations
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const handleContinue = () => {
        // Semester dates: January 15, 2026 to May 5, 2026
        const startDate = '2026-01-15';
        const endDate = '2026-05-05';

        // Default holidays for this semester
        const defaultHolidays = {
            monday: 1,
            tuesday: 0,
            wednesday: 1,
            thursday: 0,
            friday: 0,
            saturday: 2,
        };

        // Store state in sessionStorage
        setOnboardingState({
            semester: selected,
            startDate,
            endDate,
            holidays: defaultHolidays
        });

        router.push('/onboarding/holidays');
    };

    return (
        <GradientBackground>
            <div className="onboarding-container">
                {/* Logo Header */}
                <div className={`onboarding-header ${isVisible ? 'visible' : ''}`}>
                    <Logo size="large" onClick={() => router.push('/')} />
                    <div className="progress-indicator">
                        <div className="progress-dot active"></div>
                        <div className="progress-dot"></div>
                        <div className="progress-dot"></div>
                        <div className="progress-dot"></div>
                    </div>
                </div>

                <div className="onboarding-content">
                    <div className={`onboarding-header-text ${isVisible ? 'visible' : ''}`}>
                        <h1 className="onboarding-title">
                            <Sparkles className="title-icon" size={40} />
                            Select Your Semester
                        </h1>
                        <p className="onboarding-subtitle">
                            Choose your current semester to customize your experience
                        </p>
                    </div>

                    <div className={`semester-grid ${isVisible ? 'visible' : ''}`}>
                        {semesters.map((sem, index) => (
                            <GlassCard
                                key={sem}
                                className={`semester-card ${selected === sem ? 'selected' : ''}`}
                                onClick={() => setSelected(sem)}
                                style={{
                                    animationDelay: `${index * 0.08}s`
                                }}
                            >
                                {selected === sem && (
                                    <div className="selected-indicator">
                                        <CheckCircle size={20} />
                                    </div>
                                )}
                                <span className="semester-number">{sem}</span>
                                <span className="semester-label">Semester</span>
                                <div className="semester-glowing-edge"></div>
                            </GlassCard>
                        ))}
                    </div>

                    <div className={`onboarding-actions ${isVisible ? 'visible' : ''}`}>
                        <PrimaryButton
                            onClick={handleContinue}
                            className="continue-button"
                        >
                            Continue to Setup
                            <span className="button-arrow">→</span>
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </GradientBackground>
    );
};

export const OnboardingCompleteScreen: React.FC = () => {
    const router = useRouter();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const handleFinish = () => {
        router.push('/home');
    };

    return (
        <GradientBackground>
            <div className="onboarding-container">
                <div className="onboarding-content complete-screen">
                    <div className={`completion-animation ${isVisible ? 'visible' : ''}`}>
                        <div className="success-circle">
                            <CheckCircle size={80} strokeWidth={2} />
                        </div>
                    </div>

                    <h1 className={`onboarding-title complete ${isVisible ? 'visible' : ''}`}>
                        All Set!
                    </h1>
                    <p className={`onboarding-subtitle ${isVisible ? 'visible' : ''}`}>
                        You're ready to start tracking your attendance
                    </p>

                    <GlassCard className={`complete-card ${isVisible ? 'visible' : ''}`}>
                        <p className="complete-text">
                            You can now mark your daily attendance and track your progress throughout the semester.
                        </p>
                        <div className="features-list">
                            <div className="feature-item">
                                <CheckCircle size={18} />
                                <span>Track attendance in real-time</span>
                            </div>
                            <div className="feature-item">
                                <CheckCircle size={18} />
                                <span>Monitor your progress</span>
                            </div>
                            <div className="feature-item">
                                <CheckCircle size={18} />
                                <span>Never miss the 75% threshold</span>
                            </div>
                        </div>
                    </GlassCard>

                    <div className={`onboarding-actions ${isVisible ? 'visible' : ''}`}>
                        <PrimaryButton
                            onClick={handleFinish}
                            className="finish-button"
                        >
                            Start Tracking
                            <Sparkles size={20} className="button-icon" />
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </GradientBackground>
    );
};
