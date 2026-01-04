'use client'

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { ProgressRing } from '../components/ProgressRing';
import { getUserConfig, getClassSchedules, getAttendanceRecords } from '../utils/storage';
import { getCoursesForSemester } from '../data/curriculum';
import { calculateCourseStats } from '../utils/calculator';
import { CourseStats } from '../types';
import './CourseDetailsScreen.css';

interface CourseDetailsScreenProps {
    courseId?: string;
}

export const CourseDetailsScreen: React.FC<CourseDetailsScreenProps> = ({ courseId: propCourseId }) => {
    const router = useRouter();
    const courseId = propCourseId;
    const [stats, setStats] = useState<CourseStats | null>(null);
    const [courseName, setCourseName] = useState('');


    useEffect(() => {
        loadCourseData();
    }, [courseId]);

    const loadCourseData = () => {
        const config = getUserConfig();
        if (!config || !courseId) return;

        const courses = getCoursesForSemester(config.selectedSemester)?.courses || [];
        const course = courses.find(c => c.id === courseId);
        if (!course) return;

        setCourseName(course.title);

        const schedules = getClassSchedules();
        const records = getAttendanceRecords();

        const courseStats = calculateCourseStats(
            course,
            schedules,
            records,
            config.semesterStartDate,
            config.semesterEndDate,
            config.holidays
        );

        setStats(courseStats);
    };

    const getStatusColor = () => {
        if (!stats) return 'var(--color-text-secondary)';
        switch (stats.status) {
            case 'safe':
                return 'var(--color-primary)';
            case 'warning':
                return 'var(--color-warning)';
            case 'danger':
                return 'var(--color-danger)';
            default:
                return 'var(--color-text-secondary)';
        }
    };

    const getStatusBadge = () => {
        if (!stats) return null;
        const badges = {
            safe: { text: 'Safe', emoji: '✅' },
            warning: { text: 'Warning', emoji: '⚠️' },
            danger: { text: 'Danger', emoji: '🚨' },
        };
        return badges[stats.status];
    };

    if (!stats) {
        return (
            <GradientBackground>
                <div className="course-details-container">
                    <p>Loading...</p>
                </div>
            </GradientBackground>
        );
    }

    const badge = getStatusBadge();

    return (
        <GradientBackground>
            <div className="course-details-container">
                <div className="course-details-content">
                    <button className="close-button" onClick={() => router.back()}>
                        <X size={24} />
                    </button>

                    <GlassCard className="course-details-card">
                        <h1 className="course-name">{courseName}</h1>

                        <div className="progress-section">
                            <ProgressRing
                                percentage={stats.currentPercentage}
                                size={120}
                                color={getStatusColor()}
                            />
                            <div className="status-badge" style={{ background: getStatusColor() }}>
                                {badge?.emoji} {badge?.text}
                            </div>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-box">
                                <p className="stat-label">Total Classes</p>
                                <p className="stat-number">{stats.totalClasses}</p>
                            </div>
                            <div className="stat-box">
                                <p className="stat-label">Attended</p>
                                <p className="stat-number text-success">{stats.totalAttended}</p>
                            </div>
                            <div className="stat-box">
                                <p className="stat-label">Held So Far</p>
                                <p className="stat-number">{stats.heldClasses}</p>
                            </div>
                            <div className="stat-box">
                                <p className="stat-label">Can Skip</p>
                                <p className="stat-number text-success">{stats.canSkip}</p>
                            </div>
                        </div>

                        {stats.classesNeededFor75 > 0 && (
                            <div className="alert-box">
                                <p>
                                    ⚠️ You need to attend <strong>{stats.classesNeededFor75} more classes</strong> to reach 75% attendance
                                </p>
                            </div>
                        )}

                        <div className="breakdown-section">
                            <h3>Class Breakdown</h3>
                            <div className="breakdown-grid">
                                {stats.totalLectures > 0 && (
                                    <div className="breakdown-item">
                                        <span className="breakdown-label">Lectures</span>
                                        <span className="breakdown-value">
                                            {stats.attendedLectures}/{stats.totalLectures}
                                        </span>
                                    </div>
                                )}
                                {stats.totalTutorials > 0 && (
                                    <div className="breakdown-item">
                                        <span className="breakdown-label">Tutorials</span>
                                        <span className="breakdown-value">
                                            {stats.attendedTutorials}/{stats.totalTutorials}
                                        </span>
                                    </div>
                                )}
                                {stats.totalPracticals > 0 && (
                                    <div className="breakdown-item">
                                        <span className="breakdown-label">Practicals</span>
                                        <span className="breakdown-value">
                                            {stats.attendedPracticals}/{stats.totalPracticals}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </GradientBackground>
    );
};
