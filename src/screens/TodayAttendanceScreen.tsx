import React, { useState, useEffect } from 'react';
import { Calendar, BookOpen, Clock, CheckCircle, Circle, Sparkles } from 'lucide-react';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { getUserConfig, getClassSchedules, getAttendanceRecords, saveAttendanceRecords } from '../utils/storage';
import { getCoursesForSemester } from '../data/curriculum';
import { getClassesForDate } from '../utils/calculator';
import { analytics } from '../utils/analytics';
import { Course, AttendanceRecord } from '../types';
import './TodayAttendanceScreen.css';

interface ClassAttendance {
    courseId: string;
    courseName: string;
    type: 'L' | 'T' | 'P';
    attended: boolean;
}

const classTypeIcons = {
    L: BookOpen,
    T: Calendar,
    P: Clock
};

const classTypeLabels = {
    L: 'Lecture',
    T: 'Tutorial',
    P: 'Practical'
};

export const TodayAttendanceScreen: React.FC = () => {
    const [todaysClasses, setTodaysClasses] = useState<ClassAttendance[]>([]);
    const [saved, setSaved] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        analytics.screenView('Today');
        loadTodaysClasses();
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const loadTodaysClasses = () => {
        const config = getUserConfig();
        const schedules = getClassSchedules();
        const records = getAttendanceRecords();

        if (!config) return;

        const courses = getCoursesForSemester(config.selectedSemester)?.courses || [];
        const today = new Date().toISOString().split('T')[0];
        const scheduled = getClassesForDate(today, courses, schedules);

        const todayRecords = records.filter(r => r.date === today);

        const classesWithAttendance = scheduled.map(cls => ({
            courseId: cls.courseId,
            courseName: cls.courseName,
            type: cls.type,
            attended: todayRecords.find(r => r.courseId === cls.courseId && r.type === cls.type)?.attended || false,
        }));

        setTodaysClasses(classesWithAttendance);

        if (todayRecords.length === scheduled.length) {
            setSaved(true);
        }
    };

    const toggleAttendance = (index: number) => {
        setTodaysClasses(prev => {
            const updated = [...prev];
            updated[index].attended = !updated[index].attended;
            return updated;
        });
        setSaved(false);
    };

    const handleSave = () => {
        const config = getUserConfig();
        if (!config) return;

        const today = new Date().toISOString().split('T')[0];
        const existingRecords = getAttendanceRecords();
        const filteredRecords = existingRecords.filter(r => r.date !== today);

        const newRecords: AttendanceRecord[] = todaysClasses.map(cls => ({
            courseId: cls.courseId,
            type: cls.type,
            date: today,
            attended: cls.attended,
            timestamp: Date.now(),
        }));

        saveAttendanceRecords([...filteredRecords, ...newRecords]);
        setSaved(true);

        newRecords.forEach(record => {
            analytics.attendanceMarked(record.courseId, record.attended, today);
        });
    };

    const attendedCount = todaysClasses.filter(c => c.attended).length;
    const totalCount = todaysClasses.length;

    if (todaysClasses.length === 0) {
        return (
            <GradientBackground>
                <div className="today-screen">
                    <div className={`today-header ${isVisible ? 'visible' : ''}`}>
                        <div className="header-icon-wrapper">
                            <Calendar className="header-icon" size={36} />
                        </div>
                        <div>
                            <h1 className="today-title">Today's Classes</h1>
                            <p className="today-subtitle">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                        </div>
                    </div>
                    <GlassCard className={`empty-state ${isVisible ? 'visible' : ''}`}>
                        <div className="empty-icon">
                            <Sparkles size={48} />
                        </div>
                        <p className="empty-text">No classes scheduled for today</p>
                        <p className="empty-subtext">Enjoy your day off! 🎉</p>
                    </GlassCard>
                </div>
            </GradientBackground>
        );
    }

    return (
        <GradientBackground>
            <div className="today-screen">
                <div className={`today-header ${isVisible ? 'visible' : ''}`}>
                    <div className="header-icon-wrapper">
                        <Calendar className="header-icon" size={36} />
                    </div>
                    <div>
                        <h1 className="today-title">Today's Classes</h1>
                        <p className="today-subtitle">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                    </div>
                    {totalCount > 0 && (
                        <div className="attendance-badge">
                            <CheckCircle size={16} />
                            <span>{attendedCount}/{totalCount} Attended</span>
                        </div>
                    )}
                </div>

                <div className={`classes-list ${isVisible ? 'visible' : ''}`}>
                    {todaysClasses.map((cls, index) => {
                        const Icon = classTypeIcons[cls.type];
                        return (
                            <GlassCard
                                key={`${cls.courseId}-${cls.type}`}
                                className={`class-item ${cls.attended ? 'attended' : ''}`}
                                onClick={() => toggleAttendance(index)}
                                style={{ animationDelay: `${index * 0.08}s` }}
                            >
                                <div className={`class-type-icon ${cls.type.toLowerCase()}`}>
                                    <Icon size={20} />
                                </div>
                                <div className="class-info">
                                    <h3 className="class-name">{cls.courseName}</h3>
                                    <p className="class-type">{classTypeLabels[cls.type]}</p>
                                </div>
                                <div className="checkbox-wrapper">
                                    {cls.attended ? (
                                        <CheckCircle className="check-icon checked" size={28} />
                                    ) : (
                                        <Circle className="check-icon" size={28} />
                                    )}
                                </div>
                            </GlassCard>
                        );
                    })}
                </div>

                <div className={`save-button-container ${isVisible ? 'visible' : ''}`}>
                    <PrimaryButton onClick={handleSave} disabled={saved}>
                        {saved ? (
                            <>
                                <CheckCircle size={20} />
                                Saved Successfully
                            </>
                        ) : (
                            <>
                                <Sparkles size={20} />
                                Save Attendance
                            </>
                        )}
                    </PrimaryButton>
                </div>
            </div>
        </GradientBackground>
    );
};
