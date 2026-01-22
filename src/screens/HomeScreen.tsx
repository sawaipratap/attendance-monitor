'use client'

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Settings, TrendingUp, BookOpen, CheckCircle } from 'lucide-react';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { CourseCard } from '../components/CourseCard';
import { getUserConfig, getAttendanceRecords, getUserCourses, StoredCourse } from '../utils/storage';
import { calculateCourseStatsFromParsed, calculateOverallStats, formatPercentage } from '../utils/calculator';
import { analytics } from '../utils/analytics';
import { CourseStats } from '../types';
import './HomeScreen.css';

export const HomeScreen: React.FC = () => {
    const router = useRouter();
    const [courseStats, setCourseStats] = useState<CourseStats[]>([]);
    const [semester, setSemester] = useState(1);
    const [courses, setCourses] = useState<StoredCourse[]>([]);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        analytics.screenView('Home');
        loadData();
        // Trigger entrance animations
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const loadData = () => {
        const config = getUserConfig();
        const records = getAttendanceRecords();

        if (!config) {
            // No onboarding completed, redirect to onboarding
            router.push('/onboarding/semester');
            return;
        }

        // Use parsed courses from storage instead of hardcoded curriculum
        const parsedCourses = getUserCourses();

        // If user has config but no courses, redirect to schedule setup
        if (parsedCourses.length === 0) {
            router.push('/onboarding/schedule');
            return;
        }

        setSemester(config.selectedSemester);
        setCourses(parsedCourses);

        const stats = parsedCourses.map(course =>
            calculateCourseStatsFromParsed(
                course,
                records,
                config.semesterStartDate,
                config.semesterEndDate,
                config.holidays
            )
        );
        setCourseStats(stats);
    };

    const overallStats = courseStats.length > 0 ? calculateOverallStats(courseStats) : null;

    const handleCourseClick = (courseId: string) => {
        analytics.courseViewed(courseId);
        router.push(`/course/${courseId}`);
    };

    const handleSettingsClick = () => {
        router.push('/settings');
    };

    if (!courses.length) {
        return (
            <GradientBackground>
                <div className="home-screen">
                    <div className="home-header-skeleton">
                        <div className="loading-shimmer"></div>
                    </div>
                </div>
            </GradientBackground>
        );
    }

    return (
        <GradientBackground>
            <div className="home-screen">
                {/* Header */}
                <div className={`home-header ${isVisible ? 'visible' : ''}`}>
                    <div className="header-content">
                        <div className="header-icon-wrapper">
                            <BookOpen className="header-icon" size={32} />
                        </div>
                        <div>
                            <h1 className="home-title">Semester {semester}</h1>
                            <p className="home-subtitle">{courses.length} Courses</p>
                        </div>
                    </div>
                    <button className="settings-button" onClick={handleSettingsClick}>
                        <Settings size={24} />
                    </button>
                </div>

                {/* Overall Stats Card */}
                {overallStats && (
                    <GlassCard className={`overall-stats-card ${isVisible ? 'visible' : ''}`}>
                        <div className="stats-header">
                            <TrendingUp className="stats-icon" size={24} />
                            <h2 className="stats-title">Your Progress</h2>
                        </div>

                        <div className="stats-content">
                            {/* Circular Progress */}
                            <div className="circular-progress-wrapper">
                                <svg width="180" height="180" viewBox="0 0 180 180" className="circular-progress-svg">
                                    <defs>
                                        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" stopColor="#6B8E6F" />
                                            <stop offset="100%" stopColor="#8FBC94" />
                                        </linearGradient>
                                    </defs>
                                    {/* Background Circle */}
                                    <circle
                                        cx="90"
                                        cy="90"
                                        r="70"
                                        fill="none"
                                        stroke="rgba(107, 142, 111, 0.1)"
                                        strokeWidth="12"
                                    />
                                    {/* Progress Circle */}
                                    <circle
                                        cx="90"
                                        cy="90"
                                        r="70"
                                        fill="none"
                                        stroke="url(#progressGradient)"
                                        strokeWidth="12"
                                        strokeLinecap="round"
                                        strokeDasharray={`${2 * Math.PI * 70}`}
                                        strokeDashoffset={`${2 * Math.PI * 70 * (1 - (Math.min(overallStats.percentage, 100) / 100))}`}
                                        transform="rotate(-90 90 90)"
                                        className="progress-circle"
                                    />
                                </svg>
                                <div className="progress-center">
                                    <div className={`progress-percentage ${overallStats.percentage >= 75 ? 'text-success' : 'text-danger'}`}>
                                        {formatPercentage(overallStats.percentage)}
                                    </div>
                                    <div className="progress-label">Overall</div>
                                    <div className="progress-sublabel">Attendance</div>
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="stats-info-grid">
                                <div className="stat-info-card">
                                    <div className="stat-info-icon success">
                                        <CheckCircle size={20} />
                                    </div>
                                    <div className="stat-info-content">
                                        <p className="stat-info-label">Classes to Skip</p>
                                        <p className="stat-info-value">{overallStats.canSkip}</p>
                                        <p className="stat-info-hint">
                                            {overallStats.canSkip > 0 ? 'Stay above 75%' : 'Attend all classes'}
                                        </p>
                                    </div>
                                </div>

                                <div className="stat-info-card">
                                    <div className="stat-info-icon primary">
                                        <TrendingUp size={20} />
                                    </div>
                                    <div className="stat-info-content">
                                        <p className="stat-info-label">Status</p>
                                        <p className="stat-info-value">
                                            {overallStats.percentage >= 75 ? 'Safe' : 'At Risk'}
                                        </p>
                                        <p className="stat-info-hint">
                                            {overallStats.percentage >= 75 ? 'Above 75%' : 'Below 75%'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {overallStats.percentage >= 75 && (
                            <div className="achievement-badge">
                                <CheckCircle size={16} />
                                <span>Great job! Keep it up!</span>
                            </div>
                        )}
                    </GlassCard>
                )}

                {/* Courses Grid */}
                <div className={`courses-section ${isVisible ? 'visible' : ''}`}>
                    <h2 className="section-title">Your Courses</h2>

                    <div className="courses-grid">
                        {courseStats.map((stats, index) => {
                            const course = courses[index];
                            return (
                                <div
                                    key={course.id}
                                    className="course-card-wrapper"
                                    style={{ animationDelay: `${index * 0.08}s` }}
                                >
                                    <CourseCard
                                        courseName={course.title}
                                        stats={stats}
                                        onPress={() => handleCourseClick(course.id)}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </GradientBackground>
    );
};
