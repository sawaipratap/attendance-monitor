import React from 'react';
import './GlassCard.css';

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    strong?: boolean;
    style?: React.CSSProperties;
}

export const GlassCard: React.FC<GlassCardProps> = ({
    children,
    className = '',
    onClick,
    strong = false,
    style
}) => {
    const baseClass = strong ? 'glass-card-strong' : 'glass-card';
    const classes = `${baseClass} ${className}`.trim();

    return (
        <div
            className={classes}
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
        >
            {children}
        </div>
    );
};
