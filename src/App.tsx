import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';
import { LandingPage } from './screens/LandingPage';
import { HomeScreen } from './screens/HomeScreen';
import { TodayAttendanceScreen } from './screens/TodayAttendanceScreen';
import { TrendsScreen } from './screens/TrendsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { CourseDetailsScreen } from './screens/CourseDetailsScreen';
import {
    SemesterSelectionScreen,
    OnboardingCompleteScreen,
} from './screens/OnboardingScreens';
import { HolidayConfigScreen } from './screens/HolidayConfigScreen';
import { ClassScheduleSetupScreen } from './screens/ClassScheduleSetupScreen';
import { InitialAttendanceScreen } from './screens/InitialAttendanceScreen';
import { getUserConfig } from './utils/storage';
import './App.css';

function App() {
    const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user has completed onboarding
        const config = getUserConfig();
        setHasCompletedOnboarding(config?.hasCompletedOnboarding || false);
        setLoading(false);
    }, []);

    if (loading) {
        return null; // Or a loading spinner
    }

    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Landing Page */}
                    <Route path="/" element={<LandingPage />} />

                    {/* Onboarding Flow - Protected */}
                    <Route path="/onboarding/semester" element={<ProtectedRoute><SemesterSelectionScreen /></ProtectedRoute>} />
                    <Route path="/onboarding/holidays" element={<ProtectedRoute><HolidayConfigScreen /></ProtectedRoute>} />
                    <Route path="/onboarding/schedule" element={<ProtectedRoute><ClassScheduleSetupScreen /></ProtectedRoute>} />
                    <Route path="/onboarding/initial-attendance" element={<ProtectedRoute><InitialAttendanceScreen /></ProtectedRoute>} />
                    <Route path="/onboarding/complete" element={<ProtectedRoute><OnboardingCompleteScreen /></ProtectedRoute>} />

                    {/* Settings - Protected */}
                    <Route path="/settings" element={<ProtectedRoute><SettingsScreen /></ProtectedRoute>} />

                    {/* Course Details - Protected */}
                    <Route path="/course/:courseId" element={<ProtectedRoute><CourseDetailsScreen /></ProtectedRoute>} />

                    {/* Main App - Protected */}
                    <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                        <Route path="/home" element={<HomeScreen />} />
                        <Route path="/today" element={<TodayAttendanceScreen />} />
                        <Route path="/trends" element={<TrendsScreen />} />
                        <Route path="/profile" element={<ProfileScreen />} />
                    </Route>

                    {/* Catch all */}
                    <Route path="*" element={<Navigate to={hasCompletedOnboarding ? "/home" : "/"} replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
