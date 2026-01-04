import React from 'react';
import './GradientBackground.css';

export const GradientBackground: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <>
            <div className="gradient-background" />
            {children}
        </>
    );
};
