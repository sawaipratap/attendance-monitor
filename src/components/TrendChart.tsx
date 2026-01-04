import React from 'react';
import { WeeklyTrend, MonthlyTrend } from '../types';
import './TrendChart.css';

interface TrendChartProps {
    data: WeeklyTrend[] | MonthlyTrend[];
    title: string;
    subtitle?: string;
    showComparison?: boolean;
}

export const TrendChart: React.FC<TrendChartProps> = ({
    data,
    title,
    subtitle,
    showComparison = true,
}) => {
    if (data.length === 0) {
        return (
            <div className="trend-chart-card">
                <h3 className="chart-title">{title}</h3>
                <div className="chart-empty">
                    <p>No data available yet</p>
                </div>
            </div>
        );
    }

    const chartWidth = 800;
    const chartHeight = 200;
    const padding = { top: 20, right: 40, bottom: 40, left: 50 };
    const innerWidth = chartWidth - padding.left - padding.right;
    const innerHeight = chartHeight - padding.top - padding.bottom;

    // Calculate positions
    const maxPercentage = 100;
    const minPercentage = 0;
    const xStep = innerWidth / (data.length - 1 || 1);
    const yScale = innerHeight / (maxPercentage - minPercentage);

    const points = data.map((item, index) => ({
        x: index * xStep,
        y: innerHeight - (item.percentage - minPercentage) * yScale,
        percentage: item.percentage,
        label: 'weekLabel' in item
            ? item.weekLabel.split(' • ')[0]
            : item.monthLabel.slice(0, 3),
    }));

    // Create smooth path
    const createPath = () => {
        if (points.length === 0) return '';

        let path = `M ${points[0].x},${points[0].y}`;

        for (let i = 1; i < points.length; i++) {
            const xMid = (points[i - 1].x + points[i].x) / 2;
            const yMid = (points[i - 1].y + points[i].y) / 2;
            const cpX = (xMid + points[i - 1].x) / 2;
            const cpY = points[i - 1].y;

            path += ` Q ${cpX},${cpY} ${xMid},${yMid}`;

            const cpX2 = (xMid + points[i].x) / 2;
            const cpY2 = points[i].y;
            path += ` Q ${cpX2},${cpY2} ${points[i].x},${points[i].y}`;
        }

        return path;
    };

    // Calculate comparison
    const lastValue = data[data.length - 1]?.percentage || 0;
    const previousValue = data[data.length - 2]?.percentage || lastValue;
    const change = lastValue - previousValue;
    const changePercentage = previousValue !== 0
        ? ((change / previousValue) * 100).toFixed(1)
        : '0';

    return (
        <div className="trend-chart-card">
            <div className="chart-header">
                <div>
                    <h3 className="chart-title">{title}</h3>
                    {subtitle && <p className="chart-subtitle">{subtitle}</p>}
                </div>
            </div>

            <div className="chart-container">
                <svg
                    width="100%"
                    height={chartHeight}
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    preserveAspectRatio="xMidYMid meet"
                >
                    <g transform={`translate(${padding.left}, ${padding.top})`}>
                        {/* Grid lines */}
                        {[0, 25, 50, 75, 100].map((value) => {
                            const y = innerHeight - (value * yScale);
                            return (
                                <g key={`grid-${value}`}>
                                    <line
                                        x1={0}
                                        y1={y}
                                        x2={innerWidth}
                                        y2={y}
                                        stroke="rgba(0,0,0,0.05)"
                                        strokeWidth="1"
                                    />
                                    <text
                                        x={-10}
                                        y={y + 4}
                                        fontSize="10"
                                        fill="var(--color-text-tertiary)"
                                        textAnchor="end"
                                    >
                                        {value}%
                                    </text>
                                </g>
                            );
                        })}

                        {/* Line path */}
                        <path
                            d={createPath()}
                            stroke="var(--color-primary)"
                            strokeWidth="3"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />

                        {/* Data points */}
                        {points.map((point, index) => (
                            <g key={`point-${index}`}>
                                <circle
                                    cx={point.x}
                                    cy={point.y}
                                    r={index === points.length - 1 ? 6 : 4}
                                    fill="var(--color-primary)"
                                />
                                {/* X-axis labels */}
                                <text
                                    x={point.x}
                                    y={innerHeight + 25}
                                    fontSize="10"
                                    fill="var(--color-text-tertiary)"
                                    textAnchor="middle"
                                >
                                    {point.label}
                                </text>
                            </g>
                        ))}
                    </g>
                </svg>
            </div>

            {/* Comparison footer */}
            {showComparison && (
                <div className="chart-footer">
                    <div className="trend-indicator">
                        <span className={`trend-text ${change >= 0 ? 'positive' : 'negative'}`}>
                            {change >= 0 ? '↗' : '↘'} {Math.abs(parseFloat(changePercentage))}%
                        </span>
                        <span className="comparison-text">vs previous period</span>
                    </div>
                </div>
            )}
        </div>
    );
};
