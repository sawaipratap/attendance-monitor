import React from 'react';
import './ProgressRing.css';

interface ProgressRingProps {
    percentage: number;
    size?: number;
    color?: string;
    strokeWidth?: number;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
    percentage,
    size = 100,
    color = 'var(--color-primary)',
    strokeWidth = 8
}) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="progress-ring-container" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="progress-ring-svg">
                {/* Background circle */}
                <circle
                    className="progress-ring-bg"
                    stroke="var(--color-border)"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                {/* Progress circle */}
                <circle
                    className="progress-ring-progress"
                    stroke={color}
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={offset}
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </svg>
            <div className="progress-ring-text" style={{ color }}>
                {Math.round(percentage)}%
            </div>
        </div>
    );
};
