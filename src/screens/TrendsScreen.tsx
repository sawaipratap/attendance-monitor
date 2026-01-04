import React, { useState, useEffect } from 'react';
import { TrendingUp, Award, Flame, Calendar, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { TrendChart } from '../components/TrendChart';
import { getUserConfig, getClassSchedules, getAttendanceRecords } from '../utils/storage';
import { getCoursesForSemester } from '../data/curriculum';
import {
    calculateOverallWeeklyTrends,
    calculateTrendData,
} from '../utils/trendAnalytics';
import { analytics } from '../utils/analytics';
import { TrendData, WeeklyTrend } from '../types';
import './TrendsScreen.css';

type TimeView = 'weekly' | 'monthly';

export const TrendsScreen: React.FC = () => {
    const [timeView, setTimeView] = useState<TimeView>('weekly');
    const [overallTrends, setOverallTrends] = useState<WeeklyTrend[]>([]);
    const [courseTrends, setCourseTrends] = useState<TrendData[]>([]);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        analytics.screenView('Trends');
        loadTrendsData();
        setTimeout(() => setIsVisible(true), 100);
    }, [timeView]);

    const loadTrendsData = () => {
        const config = getUserConfig();
        const schedules = getClassSchedules();
        const records = getAttendanceRecords();

        if (!config) return;

        const courses = getCoursesForSemester(config.selectedSemester)?.courses || [];

        const overall = calculateOverallWeeklyTrends(
            courses,
            schedules,
            records,
            config.semesterStartDate,
            config.semesterEndDate,
            config.holidays
        );
        setOverallTrends(overall);

        const perCourse = courses.map(course =>
            calculateTrendData(
                course,
                schedules,
                records,
                config.semesterStartDate,
                config.semesterEndDate,
                config.holidays
            )
        );
        setCourseTrends(perCourse);
    };

    const getBestWeek = () => {
        if (overallTrends.length === 0) return null;
        return overallTrends.reduce((best, current) =>
            current.percentage > best.percentage ? current : best
        );
    };

    const getCurrentStreak = () => {
        const records = getAttendanceRecords();
        const sortedRecords = [...records]
            .filter(r => r.attended)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        let streak = 0;
        const today = new Date();

        for (const record of sortedRecords) {
            const recordDate = new Date(record.date);
            const daysDiff = Math.floor((today.getTime() - recordDate.getTime()) / (1000 * 60 * 60 * 24));

            if (daysDiff <= streak + 7) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    };

    const bestWeek = getBestWeek();
    const currentStreak = getCurrentStreak();
    const courses = getCoursesForSemester(getUserConfig()?.selectedSemester || 5)?.courses || [];

    return (
        <GradientBackground>
            <div className="trends-screen">
                <div className={`trends-header ${isVisible ? 'visible' : ''}`}>
                    <div className="header-icon-wrapper">
                        <TrendingUp className="header-icon" size={36} />
                    </div>
                    <div>
                        <h1 className="trends-title">Attendance Trends</h1>
                        <p className="trends-subtitle">Track your progress over time</p>
                    </div>
                </div>

                {/* Time View Toggle */}
                <div className="toggle-container">
                    <button
                        className={`toggle-button ${timeView === 'weekly' ? 'active' : ''}`}
                        onClick={() => setTimeView('weekly')}
                    >
                        Weekly
                    </button>
                    <button
                        className={`toggle-button ${timeView === 'monthly' ? 'active' : ''}`}
                        onClick={() => setTimeView('monthly')}
                    >
                        Monthly
                    </button>
                </div>

                {/* Overall Trend Chart */}
                <TrendChart
                    data={timeView === 'weekly' ? overallTrends : []}
                    title="Overall Attendance"
                    subtitle={`${overallTrends.length} ${timeView === 'weekly' ? 'weeks' : 'months'}`}
                    showComparison={true}
                />

                {/* Quick Stats */}
                <div className={`stats-row ${isVisible ? 'visible' : ''}`}>
                    <GlassCard className="stat-card">
                        <div className="stat-icon-wrapper award">
                            <Award size={24} />
                        </div>
                        <p className="stat-label">Best Week</p>
                        <p className="stat-value">
                            {bestWeek ? `${Math.round(bestWeek.percentage)}%` : 'N/A'}
                        </p>
                        {bestWeek && (
                            <p className="stat-detail">
                                {bestWeek.weekLabel.split(' • ')[0]}
                            </p>
                        )}
                    </GlassCard>

                    <GlassCard className="stat-card">
                        <div className="stat-icon-wrapper flame">
                            <Flame size={24} />
                        </div>
                        <p className="stat-label">Current Streak</p>
                        <p className="stat-value">{currentStreak} days</p>
                        <p className="stat-detail">Keep it up!</p>
                    </GlassCard>
                </div>

                {/* Historical Comparison */}
                {overallTrends.length >= 2 && (
                    <GlassCard className={`comparison-card ${isVisible ? 'visible' : ''}`}>
                        <h3 className="section-subtitle">Historical Comparison</h3>
                        <div className="comparison-row">
                            <div className="comparison-column">
                                <p className="comparison-label">This Week</p>
                                <p className="comparison-percentage">
                                    {Math.round(overallTrends[overallTrends.length - 1].percentage)}%
                                </p>
                                <p className="comparison-stats">
                                    {overallTrends[overallTrends.length - 1].attended}/
                                    {overallTrends[overallTrends.length - 1].total} classes
                                </p>
                            </div>
                            <div className="comparison-divider">
                                {overallTrends[overallTrends.length - 1].percentage >=
                                    overallTrends[overallTrends.length - 2].percentage ? (
                                    <ArrowUp className="comparison-arrow positive" size={32} />
                                ) : (
                                    <ArrowDown className="comparison-arrow negative" size={32} />
                                )}
                            </div>
                            <div className="comparison-column">
                                <p className="comparison-label">Last Week</p>
                                <p className="comparison-percentage">
                                    {Math.round(overallTrends[overallTrends.length - 2].percentage)}%
                                </p>
                                <p className="comparison-stats">
                                    {overallTrends[overallTrends.length - 2].attended}/
                                    {overallTrends[overallTrends.length - 2].total} classes
                                </p>
                            </div>
                        </div>
                    </GlassCard>
                )}

                {/* Course Breakdown */}
                <div className="section-header">
                    <h2 className="section-title">Course Breakdown</h2>
                </div>

                <div className={`course-breakdown ${isVisible ? 'visible' : ''}`}>
                    {courseTrends.map((trendData, index) => {
                        const course = courses.find(c => c.id === trendData.courseId);
                        if (!course) return null;

                        const latestTrend = trendData.weeklyTrends[trendData.weeklyTrends.length - 1];
                        const TrendIcon = trendData.direction === 'improving' ? ArrowUp :
                            trendData.direction === 'declining' ? ArrowDown : Minus;
                        const trendColor = trendData.direction === 'improving' ? 'improving' :
                            trendData.direction === 'declining' ? 'declining' : 'stable';

                        return (
                            <GlassCard
                                key={course.id}
                                className="course-trend-card"
                                style={{ animationDelay: `${index * 0.08}s` }}
                            >
                                <div className="course-trend-header">
                                    <h4 className="course-trend-name">{course.title}</h4>
                                    <div className="course-trend-indicator">
                                        <div className={`trend-icon-wrapper ${trendColor}`}>
                                            <TrendIcon size={18} />
                                        </div>
                                        <span className={`trend-percentage ${trendColor}`}>
                                            {latestTrend ? `${Math.round(latestTrend.percentage)}%` : 'N/A'}
                                        </span>
                                    </div>
                                </div>
                                {trendData.changePercentage !== 0 && (
                                    <p className="course-trend-change">
                                        {Math.abs(trendData.changePercentage).toFixed(1)}% {trendData.direction}
                                    </p>
                                )}
                            </GlassCard>
                        );
                    })}
                </div>
            </div>
        </GradientBackground>
    );
};
