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
