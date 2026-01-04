import { AnalyticsEvent, AnalyticsSession } from '../types';

const ANALYTICS_STORAGE_KEY = 'attendanceMonitor_analytics';
const SESSION_STORAGE_KEY = 'attendanceMonitor_currentSession';

// Generate unique session ID
const generateSessionId = (): string => {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Get or create current session
export const getCurrentSession = (): AnalyticsSession => {
    try {
        const sessionData = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (sessionData) {
            return JSON.parse(sessionData);
        }
    } catch (error) {
        console.error('Error reading session:', error);
    }

    // Create new session
    const newSession: AnalyticsSession = {
        sessionId: generateSessionId(),
        startTime: Date.now(),
        events: [],
    };

    try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    } catch (error) {
        console.error('Error saving session:', error);
    }

    return newSession;
};

// Track an event
export const trackEvent = (eventName: string, data: Record<string, any> = {}): void => {
    try {
        const session = getCurrentSession();

        const event: AnalyticsEvent = {
            eventName,
            timestamp: Date.now(),
            data,
            sessionId: session.sessionId,
        };

        // Add event to session
        session.events.push(event);
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));

        // Also store in localStorage for persistence
        const allEvents = getStoredEvents();
        allEvents.push(event);
        localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(allEvents));

        console.log('📊 Event tracked:', eventName, data);
    } catch (error) {
        console.error('Error tracking event:', error);
    }
};

// Get all stored analytics events
export const getStoredEvents = (): AnalyticsEvent[] => {
    try {
        const data = localStorage.getItem(ANALYTICS_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error reading analytics:', error);
        return [];
    }
};

// Clear analytics data
export const clearAnalytics = (): void => {
    try {
        localStorage.removeItem(ANALYTICS_STORAGE_KEY);
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing analytics:', error);
    }
};

// Export analytics data
export const exportAnalytics = (): string => {
    const events = getStoredEvents();
    return JSON.stringify(events, null, 2);
};

// Common event tracking helpers
export const analytics = {
    screenView: (screenName: string) => {
        trackEvent('screen_view', { screenName });
    },

    buttonClick: (buttonName: string, location: string) => {
        trackEvent('button_click', { buttonName, location });
    },

    attendanceMarked: (courseId: string, attended: boolean, date: string) => {
        trackEvent('attendance_marked', { courseId, attended, date });
    },

    courseViewed: (courseId: string) => {
        trackEvent('course_viewed', { courseId });
    },

    settingsChanged: (setting: string, value: any) => {
        trackEvent('settings_changed', { setting, value });
    },
};
