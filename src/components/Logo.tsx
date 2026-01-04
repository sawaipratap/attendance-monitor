import React from 'react';
import { BarChart3 } from 'lucide-react';
import './Logo.css';

interface LogoProps {
    size?: 'small' | 'medium' | 'large';
    showText?: boolean;
    className?: string;
    onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({
    size = 'medium',
    showText = true,
    className = '',
    onClick
}) => {
    const sizeMap = {
        small: { icon: 20, text: 'text-sm' },
        medium: { icon: 28, text: 'text-base' },
        large: { icon: 36, text: 'text-lg' }
    };

    return (
        <div
            className={`app-logo ${size} ${className}`}
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
        >
            <div className="logo-icon-wrapper">
                <BarChart3
                    size={sizeMap[size].icon}
                    strokeWidth={2.5}
                    className="logo-icon"
                />
            </div>
            {showText && (
                <span className={`logo-text ${sizeMap[size].text}`}>
                    AttendanceMonitor
                </span>
            )}
        </div>
    );
};
