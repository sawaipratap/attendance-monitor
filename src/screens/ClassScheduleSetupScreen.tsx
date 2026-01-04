'use client'

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Logo } from '../components/Logo';
import { getCoursesForSemester } from '../data/curriculum';
import { ClassSchedule, Course, WeekDay } from '../types';
import { Clock, BookOpen, Calendar, CheckCircle, Sparkles } from 'lucide-react';
import { getOnboardingState } from './OnboardingScreens';
import './ClassScheduleSetupScreen.css';

const weekDays: { key: WeekDay; label: string; full: string }[] = [
    { key: 'monday', label: 'Mon', full: 'Monday' },
    { key: 'tuesday', label: 'Tue', full: 'Tuesday' },
    { key: 'wednesday', label: 'Wed', full: 'Wednesday' },
    { key: 'thursday', label: 'Thu', full: 'Thursday' },
    { key: 'friday', label: 'Fri', full: 'Friday' },
    { key: 'saturday', label: 'Sat', full: 'Saturday' },
];

const classTypeIcons = {
    L: BookOpen,
    T: Calendar,
    P: Clock
};

const classTypeLabels = {
    L: 'Lectures',
    T: 'Tutorials',
    P: 'Practicals'
};

// Update onboarding state in sessionStorage
const updateOnboardingState = (data: Record<string, any>) => {
    if (typeof window !== 'undefined') {
        const existing = getOnboardingState() || {};
        sessionStorage.setItem('onboardingState', JSON.stringify({ ...existing, ...data }));
    }
};

export const ClassScheduleSetupScreen: React.FC = () => {
    const router = useRouter();
    const state = getOnboardingState();
    const [isVisible, setIsVisible] = useState(false);

    const semester = state?.semester || 5;
    const courses = getCoursesForSemester(semester)?.courses || [];

    const [schedules, setSchedules] = useState<ClassSchedule[]>([]);

    useEffect(() => {
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const toggleDay = (courseId: string, type: 'L' | 'T' | 'P', day: WeekDay) => {
        setSchedules(prev => {
            const existing = prev.find(s => s.courseId === courseId && s.type === type);

            if (existing) {
                const newDays = existing.days.includes(day)
                    ? existing.days.filter(d => d !== day)
                    : [...existing.days, day];

                if (newDays.length === 0) {
                    return prev.filter(s => !(s.courseId === courseId && s.type === type));
                }

                return prev.map(s =>
                    s.courseId === courseId && s.type === type
                        ? { ...s, days: newDays }
                        : s
                );
            } else {
                return [...prev, { courseId, type, days: [day] }];
            }
        });
    };

    const isDaySelected = (courseId: string, type: 'L' | 'T' | 'P', day: WeekDay) => {
        const schedule = schedules.find(s => s.courseId === courseId && s.type === type);
        return schedule?.days.includes(day) || false;
    };

    const getSelectedDaysCount = (courseId: string, type: 'L' | 'T' | 'P') => {
        const schedule = schedules.find(s => s.courseId === courseId && s.type === type);
        return schedule?.days.length || 0;
    };

    const handleContinue = () => {
        updateOnboardingState({ schedules });
        router.push('/onboarding/initial-attendance');
    };

    return (
        <GradientBackground>
            <div className="onboarding-container course-schedule-screen">
                {/* Logo Header */}
                <div className={`onboarding-header ${isVisible ? 'visible' : ''}`}>
                    <Logo size="large" onClick={() => router.push('/')} />
                    <div className="progress-indicator">
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                        <div className="progress-dot"></div>
                    </div>
                </div>

                <div className="onboarding-content">
                    <div className={`onboarding-header-text ${isVisible ? 'visible' : ''}`}>
                        <h1 className="onboarding-title">
                            <Clock className="title-icon" size={40} />
                            Class Schedule
                        </h1>
                        <p className="onboarding-subtitle">
                            Select the days when each type of class occurs
                        </p>
                    </div>

                    <div className={`courses-schedule-list ${isVisible ? 'visible' : ''}`}>
                        {courses.map((course, index) => (
                            <GlassCard
                                key={course.id}
                                className="course-schedule-card"
                                style={{ animationDelay: `${index * 0.08}s` }}
                            >
                                <h3 className="course-schedule-name">
                                    <BookOpen size={20} />
                                    {course.title}
                                </h3>

                                {(['L', 'T', 'P'] as const).map(type => {
                                    const count = course[type];
                                    if (count === 0) return null;

                                    const Icon = classTypeIcons[type];
                                    const selectedCount = getSelectedDaysCount(course.id, type);

                                    return (
                                        <div key={type} className="class-type-schedule">
                                            <div className="class-type-header">
                                                <Icon className="class-type-icon" size={18} />
                                                <span className="class-type-label">
                                                    {classTypeLabels[type]} ({count})
                                                </span>
                                                {selectedCount > 0 && (
                                                    <div className="selected-days-count">
                                                        <CheckCircle size={14} />
                                                        {selectedCount} {selectedCount === 1 ? 'day' : 'days'}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="days-grid">
                                                {weekDays.map(day => {
                                                    const isSelected = isDaySelected(course.id, type, day.key);
                                                    return (
                                                        <button
                                                            key={day.key}
                                                            className={`day-button ${isSelected ? 'selected' : ''}`}
                                                            onClick={() => toggleDay(course.id, type, day.key)}
                                                        >
                                                            {day.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </GlassCard>
                        ))}
                    </div>

                    <div className={`onboarding-actions ${isVisible ? 'visible' : ''}`}>
                        <PrimaryButton
                            onClick={handleContinue}
                            className="continue-button"
                        >
                            <Sparkles size={20} />
                            Continue
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </GradientBackground>
    );
};
