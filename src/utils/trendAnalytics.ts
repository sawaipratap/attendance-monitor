import {
    AttendanceRecord,
    Course,
    ClassSchedule,
    HolidayConfig,
    WeeklyTrend,
    MonthlyTrend,
    TrendData,
} from '../types';

// Get start of week (Monday) for a given date
const getWeekStart = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
};

// Get week number from semester start
const getWeekNumber = (date: Date, semesterStart: Date): number => {
    const diffTime = date.getTime() - semesterStart.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7) + 1;
};

// Format date range for week label
const formatWeekLabel = (weekNumber: number, startDate: Date): string => {
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const formatDate = (d: Date) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[d.getMonth()]} ${d.getDate()}`;
    };

    return `W${weekNumber} • ${formatDate(startDate)}-${formatDate(endDate)}`;
};

// Calculate weekly trends for a course
export const calculateWeeklyTrends = (
    course: Course,
    classSchedules: ClassSchedule[],
    attendanceRecords: AttendanceRecord[],
    semesterStartDate: string,
    semesterEndDate: string,
    _holidays: HolidayConfig
): WeeklyTrend[] => {
    const semesterStart = new Date(semesterStartDate);
    const semesterEnd = new Date(semesterEndDate);
    const today = new Date();
    const effectiveEnd = today < semesterEnd ? today : semesterEnd;

    const weeklyData = new Map<number, { attended: number; total: number; startDate: Date }>();

    const courseSchedules = classSchedules.filter(s => s.courseId === course.id);
    const courseRecords = attendanceRecords.filter(r => r.courseId === course.id);

    const currentDate = new Date(semesterStart);
    while (currentDate <= effectiveEnd) {
        const weekNum = getWeekNumber(currentDate, semesterStart);
        const weekStart = getWeekStart(currentDate);

        if (!weeklyData.has(weekNum)) {
            weeklyData.set(weekNum, { attended: 0, total: 0, startDate: weekStart });
        }

        const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][currentDate.getDay()];
        const hasClass = courseSchedules.some(schedule =>
            schedule.days.includes(dayName as any)
        );

        if (hasClass) {
            const dateStr = currentDate.toISOString().split('T')[0];
            const record = courseRecords.find(r => r.date === dateStr);

            const weekData = weeklyData.get(weekNum)!;
            weekData.total++;
            if (record?.attended) {
                weekData.attended++;
            }
        }

        currentDate.setDate(currentDate.getDate() + 1);
    }

    const trends: WeeklyTrend[] = [];
    weeklyData.forEach((data, weekNum) => {
        const endDate = new Date(data.startDate);
        endDate.setDate(data.startDate.getDate() + 6);

        trends.push({
            weekNumber: weekNum,
            weekLabel: formatWeekLabel(weekNum, data.startDate),
            startDate: data.startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            percentage: data.total > 0 ? (data.attended / data.total) * 100 : 100,
            attended: data.attended,
            total: data.total,
        });
    });

    return trends.sort((a, b) => a.weekNumber - b.weekNumber);
};

// Calculate monthly trends
export const calculateMonthlyTrends = (
    course: Course,
    classSchedules: ClassSchedule[],
    attendanceRecords: AttendanceRecord[],
    semesterStartDate: string,
    semesterEndDate: string,
    _holidays: HolidayConfig
): MonthlyTrend[] => {
    const semesterStart = new Date(semesterStartDate);
    const semesterEnd = new Date(semesterEndDate);
    const today = new Date();
    const effectiveEnd = today < semesterEnd ? today : semesterEnd;

    const monthlyData = new Map<string, { attended: number; total: number; month: number; year: number }>();

    const courseSchedules = classSchedules.filter(s => s.courseId === course.id);
    const courseRecords = attendanceRecords.filter(r => r.courseId === course.id);

    const currentDate = new Date(semesterStart);
    while (currentDate <= effectiveEnd) {
        const monthKey = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;

        if (!monthlyData.has(monthKey)) {
            monthlyData.set(monthKey, {
                attended: 0,
                total: 0,
                month: currentDate.getMonth(),
                year: currentDate.getFullYear(),
            });
        }

        const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][currentDate.getDay()];
        const hasClass = courseSchedules.some(schedule =>
            schedule.days.includes(dayName as any)
        );

        if (hasClass) {
            const dateStr = currentDate.toISOString().split('T')[0];
            const record = courseRecords.find(r => r.date === dateStr);

            const monthData = monthlyData.get(monthKey)!;
            monthData.total++;
            if (record?.attended) {
                monthData.attended++;
            }
        }

        currentDate.setDate(currentDate.getDate() + 1);
    }

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const trends: MonthlyTrend[] = [];
    monthlyData.forEach((data) => {
        trends.push({
            month: data.month,
            monthLabel: monthNames[data.month],
            year: data.year,
            percentage: data.total > 0 ? (data.attended / data.total) * 100 : 100,
            attended: data.attended,
            total: data.total,
        });
    });

    return trends.sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return a.month - b.month;
    });
};

// Calculate trend direction and change
export const calculateTrendData = (
    course: Course,
    classSchedules: ClassSchedule[],
    attendanceRecords: AttendanceRecord[],
    semesterStartDate: string,
    semesterEndDate: string,
    _holidays: HolidayConfig
): TrendData => {
    const weeklyTrends = calculateWeeklyTrends(
        course,
        classSchedules,
        attendanceRecords,
        semesterStartDate,
        semesterEndDate,
        _holidays
    );

    const monthlyTrends = calculateMonthlyTrends(
        course,
        classSchedules,
        attendanceRecords,
        semesterStartDate,
        semesterEndDate,
        _holidays
    );

    let direction: 'improving' | 'declining' | 'stable' = 'stable';
    let changePercentage = 0;

    if (weeklyTrends.length >= 2) {
        const lastWeek = weeklyTrends[weeklyTrends.length - 1];
        const previousWeek = weeklyTrends[weeklyTrends.length - 2];

        changePercentage = lastWeek.percentage - previousWeek.percentage;

        if (changePercentage > 2) {
            direction = 'improving';
        } else if (changePercentage < -2) {
            direction = 'declining';
        }
    }

    return {
        courseId: course.id,
        weeklyTrends,
        monthlyTrends,
        direction,
        changePercentage,
    };
};

// Calculate overall trends for all courses
export const calculateOverallWeeklyTrends = (
    _courses: Course[],
    _classSchedules: ClassSchedule[],
    attendanceRecords: AttendanceRecord[],
    semesterStartDate: string,
    semesterEndDate: string,
    _holidays: HolidayConfig
): WeeklyTrend[] => {
    const semesterStart = new Date(semesterStartDate);
    const semesterEnd = new Date(semesterEndDate);
    const today = new Date();
    const effectiveEnd = today < semesterEnd ? today : semesterEnd;

    const weeklyData = new Map<number, { attended: number; total: number; startDate: Date }>();

    const currentDate = new Date(semesterStart);
    while (currentDate <= effectiveEnd) {
        const weekNum = getWeekNumber(currentDate, semesterStart);
        const weekStart = getWeekStart(currentDate);

        if (!weeklyData.has(weekNum)) {
            weeklyData.set(weekNum, { attended: 0, total: 0, startDate: weekStart });
        }

        const dateStr = currentDate.toISOString().split('T')[0];
        const dayRecords = attendanceRecords.filter(r => r.date === dateStr);

        const weekData = weeklyData.get(weekNum)!;
        weekData.total += dayRecords.length;
        weekData.attended += dayRecords.filter(r => r.attended).length;

        currentDate.setDate(currentDate.getDate() + 1);
    }

    const trends: WeeklyTrend[] = [];
    weeklyData.forEach((data, weekNum) => {
        const endDate = new Date(data.startDate);
        endDate.setDate(data.startDate.getDate() + 6);

        trends.push({
            weekNumber: weekNum,
            weekLabel: formatWeekLabel(weekNum, data.startDate),
            startDate: data.startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            percentage: data.total > 0 ? (data.attended / data.total) * 100 : 100,
            attended: data.attended,
            total: data.total,
        });
    });

    return trends.sort((a, b) => a.weekNumber - b.weekNumber);
};
