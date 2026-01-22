export interface Course {
    id: string;
    title: string;
    L: number; // Lectures per week
    T: number; // Tutorials per week
    P: number; // Practicals per week
    TC: number; // Total credits
}

export interface SemesterData {
    semester: number;
    courses: Course[];
}

export interface ClassSchedule {
    courseId: string;
    type: 'L' | 'T' | 'P';
    days: WeekDay[]; // Which days this class occurs
}

export type WeekDay = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';

export interface HolidayConfig {
    monday: number;
    tuesday: number;
    wednesday: number;
    thursday: number;
    friday: number;
    saturday: number;
}

export interface UserConfig {
    selectedSemester: number; // 1-8
    semesterStartDate: string; // ISO date string
    semesterEndDate: string;   // ISO date string
    holidays: HolidayConfig;
    hasCompletedOnboarding: boolean;
}

export interface AttendanceRecord {
    courseId: string;
    type: 'L' | 'T' | 'P';
    date: string; // ISO date string
    attended: boolean;
    timestamp?: number; // Unix timestamp when record was created/updated
}

export interface CourseStats {
    courseId: string;
    totalLectures: number;
    attendedLectures: number;
    totalTutorials: number;
    attendedTutorials: number;
    totalPracticals: number;
    attendedPracticals: number;
    totalClasses: number;           // Total classes in entire semester
    totalAttended: number;          // Total attended so far
    heldClasses: number;            // Classes held so far (estimated)
    currentPercentage: number;      // attended / held (current status)
    overallPercentage: number;      // attended / total (projected)
    classesNeededFor75: number;     // Classes needed to reach 75% overall
    canSkip: number;                // Classes can skip
    status: 'safe' | 'warning' | 'danger';
}

export interface WeeklyTrend {
    weekNumber: number;
    weekLabel: string; // e.g., "W1", "Jan 1-7"
    startDate: string;
    endDate: string;
    percentage: number;
    attended: number;
    total: number;
}

export interface MonthlyTrend {
    month: number; // 0-11
    monthLabel: string; // e.g., "January"
    year: number;
    percentage: number;
    attended: number;
    total: number;
}

export interface TrendData {
    courseId: string;
    weeklyTrends: WeeklyTrend[];
    monthlyTrends: MonthlyTrend[];
    direction: 'improving' | 'declining' | 'stable';
    changePercentage: number; // Change from previous period
}

export type DateRangePreset = '7days' | '30days' | 'semester' | 'custom';

export interface DateRange {
    preset: DateRangePreset;
    startDate: string;
    endDate: string;
}

// Analytics types
export interface AnalyticsEvent {
    eventName: string;
    timestamp: number;
    data: Record<string, any>;
    sessionId: string;
    userId?: string;
}

export interface AnalyticsSession {
    sessionId: string;
    startTime: number;
    endTime?: number;
    events: AnalyticsEvent[];
}

// Parsed Timetable Types (for AI-based schedule extraction)
export interface ParsedClass {
    courseName: string;
    day: string;
    startTime: string;  // HH:MM format
    endTime: string;    // HH:MM format
    roomNumber?: string;
    type: 'L' | 'T' | 'P';
}

export interface ParsedTimetable {
    classes: ParsedClass[];
    error?: string;
}
