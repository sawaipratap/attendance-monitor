'use client'

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Logo } from '../components/Logo';
import { saveUserConfig, saveClassSchedules, saveAttendanceRecords, getParsedCourses, StoredCourse } from '../utils/storage';
import { AttendanceRecord, UserConfig } from '../types';
import { CheckCircle, BookOpen, Calendar, Clock, Plus, Minus, Sparkles } from 'lucide-react';
import { getOnboardingState } from './OnboardingScreens';
import './InitialAttendanceScreen.css';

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

export const InitialAttendanceScreen: React.FC = () => {
    const router = useRouter();
    const state = getOnboardingState();
    const [isVisible, setIsVisible] = useState(false);

    const semester = state?.semester || 5;
    // Use parsed courses from session state (set during timetable upload) or from storage
    const courses = state?.parsedCourses || getParsedCourses();

    const [attendance, setAttendance] = useState<Record<string, {
        L: { attended: number; total: number };
        T: { attended: number; total: number };
        P: { attended: number; total: number };
    }>>(() => {
        const initial: Record<string, {
            L: { attended: number; total: number };
            T: { attended: number; total: number };
            P: { attended: number; total: number };
        }> = {};
        courses.forEach((course: StoredCourse) => {
            initial[course.id] = {
                L: { attended: 0, total: 0 },
                T: { attended: 0, total: 0 },
                P: { attended: 0, total: 0 }
            };
        });
        return initial;
    });

    useEffect(() => {
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const handleIncrementAttended = (courseId: string, type: 'L' | 'T' | 'P') => {
        setAttendance(prev => {
            const newAttended = prev[courseId][type].attended + 1;
            const currentTotal = prev[courseId][type].total;
            return {
                ...prev,
                [courseId]: {
                    ...prev[courseId],
                    [type]: {
                        attended: newAttended,
                        total: Math.max(currentTotal, newAttended) // Auto-adjust total if needed
                    },
                },
            };
        });
    };

    const handleDecrementAttended = (courseId: string, type: 'L' | 'T' | 'P') => {
        setAttendance(prev => ({
            ...prev,
            [courseId]: {
                ...prev[courseId],
                [type]: {
                    ...prev[courseId][type],
                    attended: Math.max(0, prev[courseId][type].attended - 1),
                },
            },
        }));
    };

    const handleIncrementTotal = (courseId: string, type: 'L' | 'T' | 'P') => {
        setAttendance(prev => ({
            ...prev,
            [courseId]: {
                ...prev[courseId],
                [type]: {
                    ...prev[courseId][type],
                    total: prev[courseId][type].total + 1,
                },
            },
        }));
    };

    const handleDecrementTotal = (courseId: string, type: 'L' | 'T' | 'P') => {
        setAttendance(prev => {
            const newTotal = Math.max(0, prev[courseId][type].total - 1);
            const currentAttended = prev[courseId][type].attended;
            return {
                ...prev,
                [courseId]: {
                    ...prev[courseId],
                    [type]: {
                        attended: Math.min(currentAttended, newTotal), // Ensure attended <= total
                        total: newTotal,
                    },
                },
            };
        });
    };

    const handleInputChange = (courseId: string, type: 'L' | 'T' | 'P', field: 'attended' | 'total', value: string) => {
        const num = parseInt(value) || 0;
        setAttendance(prev => {
            const current = prev[courseId][type];
            let newAttended = field === 'attended' ? Math.max(0, num) : current.attended;
            let newTotal = field === 'total' ? Math.max(0, num) : current.total;

            // Ensure attended <= total
            if (field === 'attended' && newAttended > newTotal) {
                newTotal = newAttended;
            } else if (field === 'total' && newTotal < newAttended) {
                newAttended = newTotal;
            }

            return {
                ...prev,
                [courseId]: {
                    ...prev[courseId],
                    [type]: {
                        attended: newAttended,
                        total: newTotal,
                    },
                },
            };
        });
    };

    const getTotalAttended = () => {
        return Object.values(attendance).reduce((sum, counts) =>
            sum + counts.L.attended + counts.T.attended + counts.P.attended, 0
        );
    };

    const handleSave = () => {
        const config: UserConfig = {
            selectedSemester: semester,
            semesterStartDate: state?.startDate || new Date().toISOString().split('T')[0],
            semesterEndDate: state?.endDate || new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            holidays: state?.holidays || {
                monday: 0,
                tuesday: 0,
                wednesday: 0,
                thursday: 0,
                friday: 0,
                saturday: 0,
            },
            hasCompletedOnboarding: true,
        };
        saveUserConfig(config);
        saveClassSchedules(state?.schedules || []);

        const records: AttendanceRecord[] = [];
        const today = new Date().toISOString().split('T')[0];

        Object.entries(attendance).forEach(([courseId, counts]) => {
            for (let i = 0; i < counts.L.attended; i++) {
                records.push({
                    courseId,
                    type: 'L',
                    date: today,
                    attended: true,
                    timestamp: Date.now(),
                });
            }
            for (let i = 0; i < counts.T.attended; i++) {
                records.push({
                    courseId,
                    type: 'T',
                    date: today,
                    attended: true,
                    timestamp: Date.now(),
                });
            }
            for (let i = 0; i < counts.P.attended; i++) {
                records.push({
                    courseId,
                    type: 'P',
                    date: today,
                    attended: true,
                    timestamp: Date.now(),
                });
            }

            // Add absent records for total - attended
            for (let i = 0; i < counts.L.total - counts.L.attended; i++) {
                records.push({
                    courseId,
                    type: 'L',
                    date: today,
                    attended: false,
                    timestamp: Date.now(),
                });
            }
            for (let i = 0; i < counts.T.total - counts.T.attended; i++) {
                records.push({
                    courseId,
                    type: 'T',
                    date: today,
                    attended: false,
                    timestamp: Date.now(),
                });
            }
            for (let i = 0; i < counts.P.total - counts.P.attended; i++) {
                records.push({
                    courseId,
                    type: 'P',
                    date: today,
                    attended: false,
                    timestamp: Date.now(),
                });
            }
        });

        saveAttendanceRecords(records);
        // Clear onboarding state
        if (typeof window !== 'undefined') {
            sessionStorage.removeItem('onboardingState');
        }
        router.push('/onboarding/complete');
    };

    const handleSkip = () => {
        const config: UserConfig = {
            selectedSemester: semester,
            semesterStartDate: state?.startDate || new Date().toISOString().split('T')[0],
            semesterEndDate: state?.endDate || new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            holidays: state?.holidays || {
                monday: 0,
                tuesday: 0,
                wednesday: 0,
                thursday: 0,
                friday: 0,
                saturday: 0,
            },
            hasCompletedOnboarding: true,
        };
        saveUserConfig(config);
        saveClassSchedules(state?.schedules || []);
        saveAttendanceRecords([]);

        // Clear onboarding state
        if (typeof window !== 'undefined') {
            sessionStorage.removeItem('onboardingState');
        }
        router.push('/onboarding/complete');
    };

    const totalClasses = getTotalAttended();

    return (
        <GradientBackground>
            <div className="initial-attendance-container">
                {/* Logo Header */}
                <div className={`onboarding-header ${isVisible ? 'visible' : ''}`}>
                    <Logo size="large" onClick={() => router.push('/')} />
                    <div className="progress-indicator">
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                    </div>
                </div>

                <div className="initial-attendance-content">
                    <div className={`onboarding-header-text ${isVisible ? 'visible' : ''}`}>
                        <h1 className="onboarding-title">
                            <CheckCircle className="title-icon" size={40} />
                            Initial Attendance
                        </h1>
                        <p className="onboarding-subtitle">
                            Enter classes you've already attended (optional - you can skip this step)
                        </p>

                        {totalClasses > 0 && (
                            <div className="total-classes-badge">
                                <Sparkles size={18} />
                                <span>{totalClasses} {totalClasses === 1 ? 'class' : 'classes'} attended</span>
                            </div>
                        )}
                    </div>

                    <div className={`courses-attendance-list ${isVisible ? 'visible' : ''}`}>
                        {courses.map((course: StoredCourse, index: number) => (
                            <GlassCard
                                key={course.id}
                                className="course-attendance-card"
                                style={{ animationDelay: `${index * 0.08}s` }}
                            >
                                <h3 className="course-attendance-name">
                                    <BookOpen size={20} />
                                    {course.title}
                                </h3>

                                <div className="attendance-inputs">
                                    {(['L', 'T', 'P'] as const).map(type => {
                                        const count = course[type];
                                        if (count === 0) return null;

                                        const Icon = classTypeIcons[type];

                                        return (
                                            <div key={type} className="attendance-input-group">
                                                <label>
                                                    <Icon size={14} />
                                                    {classTypeLabels[type]}
                                                </label>

                                                <div className="attendance-dual-controls">
                                                    <div className="attendance-field">
                                                        <span className="field-label">Attended</span>
                                                        <div className="attendance-controls">
                                                            <button
                                                                onClick={() => handleDecrementAttended(course.id, type)}
                                                                disabled={attendance[course.id][type].attended === 0}
                                                                className="attendance-button"
                                                                type="button"
                                                            >
                                                                <Minus size={16} />
                                                            </button>

                                                            <input
                                                                type="number"
                                                                min="0"
                                                                value={attendance[course.id][type].attended}
                                                                onChange={(e) => handleInputChange(course.id, type, 'attended', e.target.value)}
                                                                className="attendance-input"
                                                            />

                                                            <button
                                                                onClick={() => handleIncrementAttended(course.id, type)}
                                                                className="attendance-button"
                                                                type="button"
                                                            >
                                                                <Plus size={16} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <span className="slash-separator">/</span>

                                                    <div className="attendance-field">
                                                        <span className="field-label">Total</span>
                                                        <div className="attendance-controls">
                                                            <button
                                                                onClick={() => handleDecrementTotal(course.id, type)}
                                                                disabled={attendance[course.id][type].total === 0}
                                                                className="attendance-button"
                                                                type="button"
                                                            >
                                                                <Minus size={16} />
                                                            </button>

                                                            <input
                                                                type="number"
                                                                min="0"
                                                                value={attendance[course.id][type].total}
                                                                onChange={(e) => handleInputChange(course.id, type, 'total', e.target.value)}
                                                                className="attendance-input"
                                                            />

                                                            <button
                                                                onClick={() => handleIncrementTotal(course.id, type)}
                                                                className="attendance-button"
                                                                type="button"
                                                            >
                                                                <Plus size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </GlassCard>
                        ))}
                    </div>

                    <div className={`initial-attendance-footer ${isVisible ? 'visible' : ''}`}>
                        <button className="skip-button" onClick={handleSkip}>
                            Skip This Step
                        </button>
                        <PrimaryButton onClick={handleSave} className="continue-button">
                            Save & Complete
                            <CheckCircle size={20} />
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </GradientBackground>
    );
};
