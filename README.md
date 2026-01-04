# Attendance Monitor - Web Application

A fully functional web application for tracking class attendance with beautiful glassmorphism design.

## 🚀 Quick Start

```bash
# Install dependencies (if not already done)
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build  
npm run preview
```

Visit http://localhost:3000 to use the app.

## ✨ Features

### Complete Functionality
- ✅ **15 Screens** - Full app experience from onboarding to analytics
- ✅ **Real-time Calculations** - Accurate attendance percentages and predictions
- ✅ **Data Persistence** - localStorage with export/import
- ✅ **Responsive Design** - Mobile, tablet, and desktop layouts
- ✅ **Privacy-First Analytics** - Local event tracking, no third-party services

### User Journey

**First Time Setup** (6-step onboarding):
1. Select your semester (1-8)
2. Enter semester start/end dates
3. Configure holidays per weekday
4. Set class schedules (which days each class occurs)
5. Optionally enter past attendance
6. Complete and start tracking!

**Daily Usage**:
- **Home** - View all courses and overall attendance stats
- **Today** - Mark today's classes as attended/missed
- **Trends** - View attendance analytics (coming soon)
- **Profile** - Manage your profile (coming soon)

**Advanced**:
- Click any course to see detailed breakdown
- Export your data as JSON
- Reset and start fresh anytime

## 🎨 Design System

### Glassmorphism
- CSS `backdrop-filter: blur(20px)` on all cards
- Semi-transparent backgrounds with subtle borders
- Smooth hover animations

### Colors
- **Background**: Cream gradient (#FAFAF8 → #F0EDE6)
- **Primary**: Sage green (#6B8E6F)
- **Warning**: Muted red (#B07C7C)
- **Text**: Charcoal (#1A1A1A)

### Responsive Breakpoints
- **Mobile**: < 768px - Bottom navigation
- **Tablet**: 768px - 1023px - Bottom navigation
- **Desktop**: ≥ 1024px - Sidebar navigation

## 📖 Technical Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Routing**: React Router 6
- **Icons**: Lucide React
- **Styling**: Vanilla CSS with CSS Variables
- **Storage**: localStorage API
- **Type Safety**: Strict TypeScript

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/              # MainLayout, Sidebar, BottomNav
│   ├── GradientBackground
│   ├── GlassCard
│   ├── CourseCard
│   ├── ProgressRing
│   └── PrimaryButton
├── screens/
│   ├── HomeScreen
│   ├── TodayAttendanceScreen
│   ├── TrendsScreen
│   ├── ProfileScreen
│   ├── SettingsScreen
│   ├── CourseDetailsScreen
│   ├── OnboardingScreens (3 screens)
│   ├── HolidayConfigScreen
│   ├── ClassScheduleSetupScreen
│   └── InitialAttendanceScreen
├── data/
│   └── curriculum.ts        # All 8 semesters course data
├── utils/
│   ├── storage.ts           # localStorage wrapper
│   ├── analytics.ts         # Event tracking
│   └── calculator.ts        # Attendance calculations
├── types/index.ts
└── App.tsx                  # Routing
```

## 🔧 Available Scripts

- `npm run dev` - Start dev server with HMR
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run type-check` - Type check without building

## 💾 Data Management

### Storage Keys
- `attendanceMonitor_userConfig` - Semester, dates, holidays
- `attendanceMonitor_classSchedules` - Class schedules
- `attendanceMonitor_attendanceRecords` - Attendance history
- `attendanceMonitor_analytics` - Usage analytics

### Export Data
Navigate to Settings → Export Data to download JSON backup.

### Reset Data
Settings → Reset All Data (⚠️ Cannot be undone!)

## 🧮 Attendance Calculations

The app calculates:
- **Current %**: `(attended / classes_held_so_far) * 100`
- **Overall %**: `(attended / total_semester_classes) * 100`
- **Can Skip**: `max(0, attended - ceil(total * 0.75))`
- **Need for 75%**: `max(0, ceil(total * 0.75) - attended)`

Status indicators:
- 🟢 **Safe**: ≥ 80%
- 🟡 **Warning**: 75-79%
- 🔴 **Danger**: < 75%

## 🌐 Browser Support

- Chrome 76+ (backdrop-filter support)
- Firefox 103+
- Safari 9+
- Edge 79+

Older browsers will see glass cards without blur effect (graceful degradation).

## 📝 License

MIT

---

**Built with ❤️ using React + TypeScript + Vite**
