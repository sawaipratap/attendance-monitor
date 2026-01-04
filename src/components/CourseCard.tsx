import React from 'react';
import { GlassCard } from './GlassCard';
import { ProgressRing } from './ProgressRing';
import { CourseStats } from '../types';
import './CourseCard.css';

interface CourseCardProps {
    courseName: string;
    stats: CourseStats;
    onPress: () => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ courseName, stats, onPress }) => {
    const getStatusColor = () => {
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

    return (
        <GlassCard className="course-card" onClick={onPress}>
            <div className="course-card-content">
                <div className="course-card-left">
                    <h3 className="course-card-title">{courseName}</h3>
                    <p className="course-card-subtitle">
                        {stats.totalAttended}/{stats.heldClasses} classes
                    </p>
                    {stats.canSkip > 0 && (
                        <p className="course-card-can-skip">
                            Can skip {stats.canSkip} more
                        </p>
                    )}
                </div>
                <div className="course-card-right">
                    <ProgressRing
                        percentage={stats.currentPercentage}
                        size={80}
                        color={getStatusColor()}
                    />
                </div>
            </div>
        </GlassCard>
    );
};
