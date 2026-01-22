'use client'

import React, { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Logo } from '../components/Logo';
import { Upload, Image as ImageIcon, Loader2, CheckCircle, AlertCircle, Edit3, Trash2, Clock, MapPin } from 'lucide-react';
import { getOnboardingState } from './OnboardingScreens';
import './TimetableUploadScreen.css';

interface ParsedClass {
    courseName: string;
    day: string;
    startTime: string;
    endTime: string;
    roomNumber?: string;
    type: 'L' | 'T' | 'P';
}

interface ParsedTimetable {
    classes: ParsedClass[];
    error?: string;
}

// Update onboarding state in sessionStorage
const updateOnboardingState = (data: Record<string, any>) => {
    if (typeof window !== 'undefined') {
        const existing = getOnboardingState() || {};
        sessionStorage.setItem('onboardingState', JSON.stringify({ ...existing, ...data }));
    }
};

const dayLabels: Record<string, string> = {
    'monday': 'Mon',
    'tuesday': 'Tue',
    'wednesday': 'Wed',
    'thursday': 'Thu',
    'friday': 'Fri',
    'saturday': 'Sat',
    'sunday': 'Sun',
};

const typeLabels: Record<string, string> = {
    'L': 'Lecture',
    'T': 'Tutorial',
    'P': 'Practical',
};

export const TimetableUploadScreen: React.FC = () => {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [parsedTimetable, setParsedTimetable] = useState<ParsedTimetable | null>(null);
    const [error, setError] = useState<string | null>(null);

    React.useEffect(() => {
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const handleFileSelect = useCallback((file: File) => {
        if (!file.type.startsWith('image/')) {
            setError('Please upload an image file');
            return;
        }

        setSelectedImage(file);
        setError(null);
        setParsedTimetable(null);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    }, [handleFileSelect]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    }, [handleFileSelect]);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleProcessImage = async () => {
        if (!selectedImage) return;

        setIsProcessing(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('image', selectedImage);

            const response = await fetch('/api/parse-timetable', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to process image');
            }

            setParsedTimetable(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to process timetable');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRemoveClass = (index: number) => {
        if (!parsedTimetable) return;

        setParsedTimetable({
            ...parsedTimetable,
            classes: parsedTimetable.classes.filter((_, i) => i !== index),
        });
    };

    const handleContinue = () => {
        if (!parsedTimetable) return;

        // Helper function to normalize course names for matching
        // Handles truncated names like "Statistics and Data Ana" vs "Statistics and Data Anal"
        const normalizeName = (name: string): string => {
            return name.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '');
        };

        // Find if a similar course name already exists in the map
        const findSimilarCourse = (
            name: string,
            existingKeys: string[]
        ): string | null => {
            const normalized = normalizeName(name);
            const isLab = name.toLowerCase().includes('lab');

            for (const key of existingKeys) {
                const existingNormalized = normalizeName(key);
                const existingIsLab = key.toLowerCase().includes('lab');

                // Don't merge lab and non-lab courses
                if (isLab !== existingIsLab) {
                    continue;
                }

                // Check if one is a prefix of the other (handles truncation)
                if (normalized.startsWith(existingNormalized) ||
                    existingNormalized.startsWith(normalized)) {
                    return key;
                }

                // Check string similarity (simple Levenshtein-like check)
                // If names are very similar (differ by only a few chars at the end)
                const minLen = Math.min(normalized.length, existingNormalized.length);
                if (minLen >= 10) {  // Only for longer names
                    const prefix = normalized.slice(0, minLen - 2);
                    const existingPrefix = existingNormalized.slice(0, minLen - 2);
                    if (prefix === existingPrefix) {
                        return key;
                    }
                }
            }
            return null;
        };

        // Convert parsed classes to StoredCourse format
        // Group by course name to aggregate schedule entries
        const courseMap = new Map<string, {
            id: string;
            title: string;
            L: number;
            T: number;
            P: number;
            schedule: { day: string; startTime: string; endTime: string; roomNumber?: string; type: 'L' | 'T' | 'P' }[];
        }>();

        parsedTimetable.classes.forEach((cls) => {
            // Find matching course key or use the current name
            const existingKeys = Array.from(courseMap.keys());
            const matchingKey = findSimilarCourse(cls.courseName, existingKeys);
            const courseKey = matchingKey || cls.courseName;

            if (courseMap.has(courseKey)) {
                const existing = courseMap.get(courseKey)!;
                existing.schedule.push({
                    day: cls.day,
                    startTime: cls.startTime,
                    endTime: cls.endTime,
                    roomNumber: cls.roomNumber,
                    type: cls.type,
                });
                // Increment L/T/P count based on type
                if (cls.type === 'L') existing.L++;
                else if (cls.type === 'T') existing.T++;
                else if (cls.type === 'P') existing.P++;
                // Keep the longer name as the title AND update ID to match
                if (cls.courseName.length > existing.title.length) {
                    existing.title = cls.courseName;
                    existing.id = `course-${cls.courseName.toLowerCase().replace(/\s+/g, '-')}`;
                }
            } else {
                courseMap.set(courseKey, {
                    id: `course-${courseKey.toLowerCase().replace(/\s+/g, '-')}`,
                    title: cls.courseName,
                    L: cls.type === 'L' ? 1 : 0,
                    T: cls.type === 'T' ? 1 : 0,
                    P: cls.type === 'P' ? 1 : 0,
                    schedule: [{
                        day: cls.day,
                        startTime: cls.startTime,
                        endTime: cls.endTime,
                        roomNumber: cls.roomNumber,
                        type: cls.type,
                    }],
                });
            }
        });

        // Convert to array and calculate total credits
        const courses = Array.from(courseMap.values()).map(course => ({
            ...course,
            TC: course.L + course.T + course.P, // Simple credit calculation
        }));

        // Import and save to localStorage
        import('../utils/storage').then(({ saveParsedCourses, saveClassSchedules }) => {
            saveParsedCourses(courses);

            // Also create ClassSchedule entries for compatibility
            const schedules = courses.flatMap(course => {
                const schedulesByType = new Map<'L' | 'T' | 'P', string[]>();
                course.schedule.forEach(s => {
                    if (!schedulesByType.has(s.type)) {
                        schedulesByType.set(s.type, []);
                    }
                    if (!schedulesByType.get(s.type)!.includes(s.day)) {
                        schedulesByType.get(s.type)!.push(s.day);
                    }
                });

                return Array.from(schedulesByType.entries()).map(([type, days]) => ({
                    courseId: course.id,
                    type,
                    days: days as any,
                }));
            });

            saveClassSchedules(schedules);
        });

        // Also save to session for onboarding continuation
        updateOnboardingState({
            parsedCourses: courses,
            parsedTimetable: parsedTimetable.classes,
        });

        router.push('/onboarding/initial-attendance');
    };

    const handleReset = () => {
        setSelectedImage(null);
        setImagePreview(null);
        setParsedTimetable(null);
        setError(null);
    };

    return (
        <GradientBackground>
            <div className="onboarding-container timetable-upload-screen">
                {/* Logo Header */}
                <div className={`onboarding-header ${isVisible ? 'visible' : ''}`}>
                    <Logo size="large" onClick={() => router.push('/')} />
                    <div className="progress-indicator">
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                        <div className="progress-dot active"></div>
                        <div className="progress-dot"></div>
                    </div>
                </div>

                <div className="onboarding-content">
                    <div className={`onboarding-header-text ${isVisible ? 'visible' : ''}`}>
                        <h1 className="onboarding-title">
                            <Upload className="title-icon" size={40} />
                            Upload Timetable
                        </h1>
                        <p className="onboarding-subtitle">
                            Upload a screenshot of your student portal timetable and we'll automatically extract your schedule
                        </p>
                    </div>

                    {/* Upload Zone */}
                    {!parsedTimetable && (
                        <GlassCard className={`upload-zone-card ${isVisible ? 'visible' : ''}`}>
                            <div
                                className={`upload-zone ${isDragOver ? 'drag-over' : ''} ${imagePreview ? 'has-image' : ''}`}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onClick={!imagePreview ? handleUploadClick : undefined}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileInputChange}
                                    className="file-input"
                                />

                                {imagePreview ? (
                                    <div className="image-preview-container">
                                        <img src={imagePreview} alt="Timetable preview" className="image-preview" />
                                        <div className="image-actions">
                                            <button className="action-button change" onClick={handleUploadClick}>
                                                <Edit3 size={16} />
                                                Change
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="upload-placeholder">
                                        <div className="upload-icon-wrapper">
                                            <ImageIcon size={48} />
                                        </div>
                                        <h3>Drop your timetable image here</h3>
                                        <p>or click to browse</p>
                                        <span className="supported-formats">Supports: JPG, PNG, WEBP</span>
                                    </div>
                                )}
                            </div>

                            {error && (
                                <div className="error-message">
                                    <AlertCircle size={18} />
                                    {error}
                                </div>
                            )}

                            {imagePreview && !isProcessing && (
                                <PrimaryButton
                                    onClick={handleProcessImage}
                                    className="process-button"
                                >
                                    <Upload size={20} />
                                    Analyze Timetable
                                </PrimaryButton>
                            )}

                            {isProcessing && (
                                <div className="processing-indicator">
                                    <Loader2 size={24} className="spinner" />
                                    <span>Analyzing your timetable...</span>
                                </div>
                            )}
                        </GlassCard>
                    )}

                    {/* Parsed Results */}
                    {parsedTimetable && parsedTimetable.classes.length > 0 && (
                        <div className={`parsed-results ${isVisible ? 'visible' : ''}`}>
                            <div className="results-header">
                                <div className="results-title">
                                    <CheckCircle size={24} className="success-icon" />
                                    <h2>Found {parsedTimetable.classes.length} Classes</h2>
                                </div>
                                <button className="reset-button" onClick={handleReset}>
                                    <Trash2 size={16} />
                                    Start Over
                                </button>
                            </div>

                            <div className="classes-grid">
                                {parsedTimetable.classes.map((cls, index) => (
                                    <GlassCard key={index} className="class-card">
                                        <div className="class-header">
                                            <span className={`class-type type-${cls.type}`}>
                                                {typeLabels[cls.type]}
                                            </span>
                                            <button
                                                className="remove-class"
                                                onClick={() => handleRemoveClass(index)}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        <h3 className="class-name">{cls.courseName}</h3>
                                        <div className="class-details">
                                            <div className="class-day">
                                                {dayLabels[cls.day] || cls.day}
                                            </div>
                                            <div className="class-time">
                                                <Clock size={14} />
                                                {cls.startTime} - {cls.endTime}
                                            </div>
                                            {cls.roomNumber && (
                                                <div className="class-room">
                                                    <MapPin size={14} />
                                                    {cls.roomNumber}
                                                </div>
                                            )}
                                        </div>
                                    </GlassCard>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    {parsedTimetable && parsedTimetable.classes.length > 0 && (
                        <div className={`onboarding-actions ${isVisible ? 'visible' : ''}`}>
                            <PrimaryButton
                                onClick={handleContinue}
                                className="continue-button"
                            >
                                <CheckCircle size={20} />
                                Confirm & Continue
                            </PrimaryButton>
                        </div>
                    )}
                </div>
            </div>
        </GradientBackground>
    );
};
