import React from 'react';
import './PrimaryButton.css';

interface PrimaryButtonProps {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    className?: string;
    variant?: 'primary' | 'secondary';
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
    children,
    onClick,
    disabled = false,
    className = '',
    variant = 'primary'
}) => {
    const classes = `btn btn-${variant} ${className}`.trim();

    return (
        <button
            className={classes}
            onClick={onClick}
            disabled={disabled}
        >
            {children}
        </button>
    );
};
