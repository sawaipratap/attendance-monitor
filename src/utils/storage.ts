import { UserConfig, ClassSchedule, AttendanceRecord } from '../types';

const STORAGE_KEYS = {
    USER_CONFIG: 'attendanceMonitor_userConfig',
    CLASS_SCHEDULES: 'attendanceMonitor_classSchedules',
    ATTENDANCE_RECORDS: 'attendanceMonitor_attendanceRecords',
    ANALYTICS_EVENTS: 'attendanceMonitor_analytics',
} as const;

// User Config
export const getUserConfig = (): UserConfig | null => {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.USER_CONFIG);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error reading user config:', error);
        return null;
    }
};

export const saveUserConfig = (config: UserConfig): void => {
    try {
        localStorage.setItem(STORAGE_KEYS.USER_CONFIG, JSON.stringify(config));
    } catch (error) {
        console.error('Error saving user config:', error);
    }
};

// Class Schedules
export const getClassSchedules = (): ClassSchedule[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.CLASS_SCHEDULES);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error reading class schedules:', error);
        return [];
    }
};

export const saveClassSchedules = (schedules: ClassSchedule[]): void => {
    try {
        localStorage.setItem(STORAGE_KEYS.CLASS_SCHEDULES, JSON.stringify(schedules));
    } catch (error) {
        console.error('Error saving class schedules:', error);
    }
};

// Attendance Records
export const getAttendanceRecords = (): AttendanceRecord[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.ATTENDANCE_RECORDS);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error reading attendance records:', error);
        return [];
    }
};

export const saveAttendanceRecords = (records: AttendanceRecord[]): void => {
    try {
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE_RECORDS, JSON.stringify(records));
    } catch (error) {
        console.error('Error saving attendance records:', error);
    }
};

// Clear all data
export const clearAllData = (): void => {
    try {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    } catch (error) {
        console.error('Error clearing data:', error);
    }
};

// Parsed Courses (from timetable image upload)
const PARSED_COURSES_KEY = 'attendanceMonitor_parsedCourses';

export interface StoredCourse {
    id: string;
    title: string;
    L: number;
    T: number;
    P: number;
    TC: number;
    schedule?: {
        day: string;
        startTime: string;
        endTime: string;
        roomNumber?: string;
        type: 'L' | 'T' | 'P';
    }[];
}

export const getParsedCourses = (): StoredCourse[] => {
    try {
        const data = localStorage.getItem(PARSED_COURSES_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error reading parsed courses:', error);
        return [];
    }
};

export const saveParsedCourses = (courses: StoredCourse[]): void => {
    try {
        localStorage.setItem(PARSED_COURSES_KEY, JSON.stringify(courses));
    } catch (error) {
        console.error('Error saving parsed courses:', error);
    }
};

// Helper to get courses - returns parsed courses if available, falls back to empty array
export const getUserCourses = (): StoredCourse[] => {
    return getParsedCourses();
};

// Get today's classes with times from parsed schedule
export const getTodaysClasses = (): {
    courseId: string;
    courseName: string;
    type: 'L' | 'T' | 'P';
    startTime: string;
    endTime: string;
    roomNumber?: string;
}[] => {
    const courses = getParsedCourses();
    const today = new Date();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDay = dayNames[today.getDay()];

    const todaysClasses: {
        courseId: string;
        courseName: string;
        type: 'L' | 'T' | 'P';
        startTime: string;
        endTime: string;
        roomNumber?: string;
    }[] = [];

    courses.forEach(course => {
        if (course.schedule) {
            course.schedule.forEach(slot => {
                if (slot.day.toLowerCase() === currentDay) {
                    todaysClasses.push({
                        courseId: course.id,
                        courseName: course.title,
                        type: slot.type,
                        startTime: slot.startTime,
                        endTime: slot.endTime,
                        roomNumber: slot.roomNumber,
                    });
                }
            });
        }
    });

    // Sort by start time
    todaysClasses.sort((a, b) => a.startTime.localeCompare(b.startTime));

    return todaysClasses;
};
