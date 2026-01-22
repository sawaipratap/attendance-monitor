import { Course, AttendanceRecord, CourseStats, ClassSchedule, HolidayConfig, WeekDay } from '../types';

// Calculate total weeks in semester
export const calculateTotalWeeks = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.ceil(diffDays / 7);
};

// Get day name from date
const getDayName = (date: Date): WeekDay => {
    const days: WeekDay[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as any;
    return days[date.getDay()] || 'monday';
};

// Calculate total classes for a specific class type
export const calculateTotalClasses = (
    course: Course,
    classType: 'L' | 'T' | 'P',
    schedule: ClassSchedule | undefined,
    startDate: string,
    endDate: string,
    holidays: HolidayConfig
): number => {
    if (!schedule || schedule.days.length === 0) return 0;

    const classesPerWeek = classType === 'L' ? course.L : classType === 'T' ? course.T : course.P;
    if (classesPerWeek === 0) return 0;

    // Count actual occurrences of each scheduled weekday in the date range
    const dayCounts: Record<WeekDay, number> = {
        monday: 0,
        tuesday: 0,
        wednesday: 0,
        thursday: 0,
        friday: 0,
        saturday: 0
    };

    // Iterate through each day from start to end
    const current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
        const dayName = getDayName(current);
        if (schedule.days.includes(dayName)) {
            dayCounts[dayName]++;
        }
        current.setDate(current.getDate() + 1);
    }

    // Calculate total classes accounting for holidays
    let totalClasses = 0;
    schedule.days.forEach(day => {
        const occurrences = dayCounts[day];
        const holidaysOnThisDay = holidays[day] || 0;
        const workingDays = Math.max(0, occurrences - holidaysOnThisDay);
        totalClasses += workingDays;
    });

    return totalClasses;
};

// Calculate attendance stats for a course
export const calculateCourseStats = (
    course: Course,
    classSchedules: ClassSchedule[],
    attendanceRecords: AttendanceRecord[],
    startDate: string,
    endDate: string,
    holidays: HolidayConfig
): CourseStats => {
    // Find schedules for this course
    const lectureSchedule = classSchedules.find(s => s.courseId === course.id && s.type === 'L');
    const tutorialSchedule = classSchedules.find(s => s.courseId === course.id && s.type === 'T');
    const practicalSchedule = classSchedules.find(s => s.courseId === course.id && s.type === 'P');

    // Calculate totals for entire semester
    const totalLectures = calculateTotalClasses(course, 'L', lectureSchedule, startDate, endDate, holidays);
    const totalTutorials = calculateTotalClasses(course, 'T', tutorialSchedule, startDate, endDate, holidays);
    const totalPracticals = calculateTotalClasses(course, 'P', practicalSchedule, startDate, endDate, holidays);

    // Calculate classes held so far (up to today)
    const today = new Date();
    const start = new Date(startDate);
    const todayStr = today.toISOString().split('T')[0];

    const heldLectures = today >= start
        ? calculateTotalClasses(course, 'L', lectureSchedule, startDate, todayStr, holidays)
        : 0;
    const heldTutorials = today >= start
        ? calculateTotalClasses(course, 'T', tutorialSchedule, startDate, todayStr, holidays)
        : 0;
    const heldPracticals = today >= start
        ? calculateTotalClasses(course, 'P', practicalSchedule, startDate, todayStr, holidays)
        : 0;

    // Calculate attended
    const courseRecords = attendanceRecords.filter(r => r.courseId === course.id);
    const attendedLectures = courseRecords.filter(r => r.type === 'L' && r.attended).length;
    const attendedTutorials = courseRecords.filter(r => r.type === 'T' && r.attended).length;
    const attendedPracticals = courseRecords.filter(r => r.type === 'P' && r.attended).length;

    // Calculate overall stats
    const totalClasses = totalLectures + totalTutorials + totalPracticals;
    const heldClasses = heldLectures + heldTutorials + heldPracticals;
    const totalAttended = attendedLectures + attendedTutorials + attendedPracticals;

    // Current percentage based on classes held so far
    const currentPercentage = heldClasses > 0 ? (totalAttended / heldClasses) * 100 : 100;

    // Overall percentage based on total semester classes
    const overallPercentage = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 100;

    // Calculate minimum required for 75% overall
    const minimumRequiredFor75 = Math.ceil(totalClasses * 0.75);
    const classesNeededFor75 = Math.max(0, minimumRequiredFor75 - totalAttended);

    // Calculate how many classes can be skipped while maintaining 75%
    const canSkip = Math.max(0, totalAttended - minimumRequiredFor75);

    // Determine status based on current percentage
    let status: 'safe' | 'warning' | 'danger';
    if (currentPercentage >= 80) {
        status = 'safe';
    } else if (currentPercentage >= 75) {
        status = 'warning';
    } else {
        status = 'danger';
    }

    return {
        courseId: course.id,
        totalLectures,
        attendedLectures,
        totalTutorials,
        attendedTutorials,
        totalPracticals,
        attendedPracticals,
        totalClasses,
        totalAttended,
        heldClasses,
        currentPercentage,
        overallPercentage,
        classesNeededFor75,
        canSkip,
        status,
    };
};

// Calculate overall semester stats
export const calculateOverallStats = (
    allCourseStats: CourseStats[]
): { percentage: number; canSkip: number; status: 'safe' | 'warning' | 'danger' } => {
    const totalClasses = allCourseStats.reduce(
        (sum, stat) => sum + stat.totalLectures + stat.totalTutorials + stat.totalPracticals,
        0
    );
    const attendedClasses = allCourseStats.reduce(
        (sum, stat) => sum + stat.attendedLectures + stat.attendedTutorials + stat.attendedPracticals,
        0
    );
    const canSkip = allCourseStats.reduce((sum, stat) => sum + stat.canSkip, 0);

    const percentage = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 100;

    let status: 'safe' | 'warning' | 'danger';
    if (percentage >= 80) {
        status = 'safe';
    } else if (percentage >= 75) {
        status = 'warning';
    } else {
        status = 'danger';
    }

    return { percentage, canSkip, status };
};

// Get classes scheduled for a specific date
export const getClassesForDate = (
    date: string,
    courses: Course[],
    classSchedules: ClassSchedule[]
): { courseId: string; courseName: string; type: 'L' | 'T' | 'P' }[] => {
    const day = getDayName(new Date(date));

    const scheduledClasses: { courseId: string; courseName: string; type: 'L' | 'T' | 'P' }[] = [];

    classSchedules.forEach(schedule => {
        if (schedule.days.includes(day)) {
            const course = courses.find(c => c.id === schedule.courseId);
            if (course) {
                scheduledClasses.push({
                    courseId: schedule.courseId,
                    courseName: course.title,
                    type: schedule.type,
                });
            }
        }
    });

    return scheduledClasses;
};

// Format percentage
export const formatPercentage = (percentage: number): string => {
    return `${Math.round(percentage)}%`;
};

// Get status color
export const getStatusColor = (status: 'safe' | 'warning' | 'danger'): string => {
    switch (status) {
        case 'safe': return '#10B981'; // Green
        case 'warning': return '#F59E0B'; // Yellow
        case 'danger': return '#EF4444'; // Red
    }
};

// Calculate stats from StoredCourse (parsed timetable format)
export const calculateCourseStatsFromParsed = (
    course: { id: string; L: number; T: number; P: number; schedule?: { day: string; type: 'L' | 'T' | 'P' }[] },
    attendanceRecords: AttendanceRecord[],
    startDate: string,
    endDate: string,
    holidays: HolidayConfig
): CourseStats => {
    // Count how many times each type appears on each day from the schedule
    const scheduleByTypeAndDay: Record<'L' | 'T' | 'P', string[]> = {
        L: [],
        T: [],
        P: [],
    };

    if (course.schedule) {
        course.schedule.forEach(slot => {
            const day = slot.day.toLowerCase();
            if (!scheduleByTypeAndDay[slot.type].includes(day)) {
                scheduleByTypeAndDay[slot.type].push(day);
            }
        });
    }

    // Count occurrences of each day in the date range
    const countDayOccurrences = (days: string[], start: string, end: string): number => {
        if (days.length === 0) return 0;

        const startD = new Date(start);
        const endD = new Date(end);
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        let count = 0;

        const current = new Date(startD);
        while (current <= endD) {
            const dayName = dayNames[current.getDay()];
            if (days.includes(dayName)) {
                count++;
            }
            current.setDate(current.getDate() + 1);
        }

        // Subtract total holidays proportionally
        days.forEach(day => {
            const holidayCount = holidays[day as keyof HolidayConfig] || 0;
            count = Math.max(0, count - holidayCount);
        });

        return count;
    };

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const start = new Date(startDate);

    // Calculate totals for entire semester
    const totalLectures = countDayOccurrences(scheduleByTypeAndDay.L, startDate, endDate);
    const totalTutorials = countDayOccurrences(scheduleByTypeAndDay.T, startDate, endDate);
    const totalPracticals = countDayOccurrences(scheduleByTypeAndDay.P, startDate, endDate);

    // Calculate classes held so far
    const heldLectures = today >= start ? countDayOccurrences(scheduleByTypeAndDay.L, startDate, todayStr) : 0;
    const heldTutorials = today >= start ? countDayOccurrences(scheduleByTypeAndDay.T, startDate, todayStr) : 0;
    const heldPracticals = today >= start ? countDayOccurrences(scheduleByTypeAndDay.P, startDate, todayStr) : 0;

    // Calculate attended from records
    const courseRecords = attendanceRecords.filter(r => r.courseId === course.id);
    const attendedLectures = courseRecords.filter(r => r.type === 'L' && r.attended).length;
    const attendedTutorials = courseRecords.filter(r => r.type === 'T' && r.attended).length;
    const attendedPracticals = courseRecords.filter(r => r.type === 'P' && r.attended).length;

    // Calculate overall stats
    const totalClasses = totalLectures + totalTutorials + totalPracticals;
    const heldClasses = heldLectures + heldTutorials + heldPracticals;
    const totalAttended = attendedLectures + attendedTutorials + attendedPracticals;

    // Current percentage based on classes held so far
    const currentPercentage = heldClasses > 0 ? (totalAttended / heldClasses) * 100 : 100;

    // Overall percentage based on total semester classes
    const overallPercentage = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 100;

    // Calculate minimum required for 75% overall
    const minimumRequiredFor75 = Math.ceil(totalClasses * 0.75);
    const classesNeededFor75 = Math.max(0, minimumRequiredFor75 - totalAttended);

    // Calculate how many classes can be skipped while maintaining 75%
    const canSkip = Math.max(0, totalAttended - minimumRequiredFor75);

    // Determine status based on current percentage
    let status: 'safe' | 'warning' | 'danger';
    if (currentPercentage >= 80) {
        status = 'safe';
    } else if (currentPercentage >= 75) {
        status = 'warning';
    } else {
        status = 'danger';
    }

    return {
        courseId: course.id,
        totalLectures,
        attendedLectures,
        totalTutorials,
        attendedTutorials,
        totalPracticals,
        attendedPracticals,
        totalClasses,
        totalAttended,
        heldClasses,
        currentPercentage,
        overallPercentage,
        classesNeededFor75,
        canSkip,
        status,
    };
};
