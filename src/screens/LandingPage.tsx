'use client'

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import {
    TrendingUp,
    Target,
    Calendar,
    Lock,
    Download,
    CheckCircle,
    Settings,
    LineChart,
    ClipboardCheck
} from 'lucide-react';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { Logo } from '../components/Logo';
import { PrimaryButton } from '../components/PrimaryButton';
import './LandingPage.css';

export const LandingPage: React.FC = () => {
    const router = useRouter();
    const observerRef = useRef<IntersectionObserver | null>(null);
    const { login, isAuthenticated } = useAuth();

    useEffect(() => {
        // If already authenticated, redirect to onboarding or home
        if (isAuthenticated) {
            router.push('/onboarding/semester');
        }
    }, [isAuthenticated, router]);

    useEffect(() => {
        // Scroll progress bar
        const updateScrollProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = (scrollTop / docHeight) * 100;

            let progressBar = document.querySelector('.scroll-progress') as HTMLElement;
            if (!progressBar) {
                progressBar = document.createElement('div');
                progressBar.className = 'scroll-progress';
                document.body.appendChild(progressBar);
            }
            progressBar.style.width = scrollPercent + '%';
        };

        // Scroll animations
        observerRef.current = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -100px 0px' }
        );

        // Observe all animatable elements
        const animatedElements = document.querySelectorAll(
            '.section-header, .section-description, .feature-card, .step-card, .step-arrow-wrapper, .stat-card, .final-cta-card, .landing-footer'
        );

        animatedElements.forEach((el) => {
            observerRef.current?.observe(el);
        });

        // Navbar scroll effect
        const handleNavScroll = () => {
            const nav = document.querySelector('.landing-nav');
            if (window.scrollY > 50) {
                nav?.classList.add('scrolled');
            } else {
                nav?.classList.remove('scrolled');
            }
        };

        window.addEventListener('scroll', updateScrollProgress);
        window.addEventListener('scroll', handleNavScroll);
        updateScrollProgress();

        return () => {
            window.removeEventListener('scroll', updateScrollProgress);
            window.removeEventListener('scroll', handleNavScroll);
            observerRef.current?.disconnect();
            document.querySelector('.scroll-progress')?.remove();
        };
    }, []);

    const handleGetStarted = async () => {
        await login();
    };

    const handleLogin = async () => {
        await login();
    };

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <GradientBackground>
            <div className="landing-page">
                {/* Navigation */}
                <nav className="landing-nav">
                    <div className="nav-content">
                        <Logo
                            size="medium"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        />
                        <button className="login-button" onClick={handleLogin}>
                            Login
                        </button>
                    </div>
                </nav>

                {/* Hero Section */}
                <section className="hero-section" id="hero">
                    <h1 className="hero-title">Never Get Debarred Again</h1>
                    <p className="hero-subtitle">
                        Keep Control of Your Attendance. Track, Monitor, and Stay Above 75% - Always.
                    </p>
                    <div className="hero-buttons">
                        <PrimaryButton onClick={handleGetStarted} className="hero-cta">
                            Get Started Free
                        </PrimaryButton>
                        <button className="hero-secondary" onClick={() => scrollToSection('how-it-works')}>
                            View Demo
                        </button>
                    </div>

                    {/* Hero Preview - Enhanced Design */}
                    <div className="hero-preview">
                        <GlassCard className="preview-card">
                            <div className="preview-header">
                                <span className="preview-label">Live Dashboard Preview</span>
                            </div>

                            {/* Circular Progress */}
                            <div className="preview-main-stat">
                                <div className="circular-progress">
                                    <svg width="160" height="160" viewBox="0 0 160 160">
                                        <circle
                                            cx="80"
                                            cy="80"
                                            r="70"
                                            fill="none"
                                            stroke="rgba(107, 142, 111, 0.12)"
                                            strokeWidth="14"
                                        />
                                        <circle
                                            cx="80"
                                            cy="80"
                                            r="70"
                                            fill="none"
                                            stroke="url(#gradient)"
                                            strokeWidth="14"
                                            strokeLinecap="round"
                                            strokeDasharray="440"
                                            strokeDashoffset="79"
                                            transform="rotate(-90 80 80)"
                                        />
                                        <defs>
                                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#6B8E6F" />
                                                <stop offset="100%" stopColor="#8FBC94" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    <div className="progress-center">
                                        <div className="progress-value">82%</div>
                                        <div className="progress-label">Overall</div>
                                    </div>
                                </div>
                            </div>

                            {/* Course Progress Bars */}
                            <div className="preview-courses">
                                <div className="course-item">
                                    <div className="course-info">
                                        <CheckCircle size={18} />
                                        <span className="course-name">Data Structures</span>
                                        <span className="course-percentage">85%</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div className="progress-fill" style={{ width: '85%' }}></div>
                                    </div>
                                </div>

                                <div className="course-item">
                                    <div className="course-info">
                                        <CheckCircle size={18} />
                                        <span className="course-name">Operating Systems</span>
                                        <span className="course-percentage">78%</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div className="progress-fill" style={{ width: '78%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </GlassCard>
                    </div>
                </section>

                {/* Features Section */}
                <section className="features-section" id="features">
                    <h2 className="section-header">Everything You Need</h2>
                    <div className="features-grid">
                        <GlassCard className="feature-card">
                            <div className="feature-icon">
                                <TrendingUp size={48} strokeWidth={1.5} />
                            </div>
                            <h3 className="feature-title">Real-time Tracking</h3>
                            <p className="feature-description">
                                Track attendance across all courses with live percentage calculations
                            </p>
                        </GlassCard>

                        <GlassCard className="feature-card">
                            <div className="feature-icon">
                                <Target size={48} strokeWidth={1.5} />
                            </div>
                            <h3 className="feature-title">Smart Predictions</h3>
                            <p className="feature-description">
                                Know exactly how many classes you can skip without falling below 75%
                            </p>
                        </GlassCard>

                        <GlassCard className="feature-card">
                            <div className="feature-icon">
                                <LineChart size={48} strokeWidth={1.5} />
                            </div>
                            <h3 className="feature-title">Weekly Trends</h3>
                            <p className="feature-description">
                                Visualize your attendance patterns with beautiful charts
                            </p>
                        </GlassCard>

                        <GlassCard className="feature-card">
                            <div className="feature-icon">
                                <Calendar size={48} strokeWidth={1.5} />
                            </div>
                            <h3 className="feature-title">Multi-Semester Support</h3>
                            <p className="feature-description">
                                Manage courses from all 8 semesters in one place
                            </p>
                        </GlassCard>

                        <GlassCard className="feature-card">
                            <div className="feature-icon">
                                <Lock size={48} strokeWidth={1.5} />
                            </div>
                            <h3 className="feature-title">Privacy First</h3>
                            <p className="feature-description">
                                All your data stays on your device. No cloud, no tracking
                            </p>
                        </GlassCard>

                        <GlassCard className="feature-card">
                            <div className="feature-icon">
                                <Download size={48} strokeWidth={1.5} />
                            </div>
                            <h3 className="feature-title">Export Data</h3>
                            <p className="feature-description">
                                Download your attendance records anytime as JSON
                            </p>
                        </GlassCard>
                    </div>
                </section>

                {/* How It Works Section */}
                <section className="how-it-works-section" id="how-it-works">
                    <h2 className="section-header">How It Works</h2>
                    <p className="section-description">Get started in just 3 simple steps</p>

                    <div className="steps-container">
                        <GlassCard className="step-card">
                            <div className="step-icon-wrapper">
                                <div className="step-number">1</div>
                                <ClipboardCheck size={56} strokeWidth={1.5} className="step-illustration" />
                            </div>
                            <h3 className="step-title">Select Your Semester</h3>
                            <p className="step-description">
                                Choose your current semester from 1 to 8 and we'll load all your courses automatically
                            </p>
                        </GlassCard>

                        <div className="step-arrow-wrapper">
                            <div className="step-arrow">→</div>
                        </div>

                        <GlassCard className="step-card">
                            <div className="step-icon-wrapper">
                                <div className="step-number">2</div>
                                <Settings size={56} strokeWidth={1.5} className="step-illustration" />
                            </div>
                            <h3 className="step-title">Configure Your Schedule</h3>
                            <p className="step-description">
                                Set up your class timings, holidays, and attendance requirements in minutes
                            </p>
                        </GlassCard>

                        <div className="step-arrow-wrapper">
                            <div className="step-arrow">→</div>
                        </div>

                        <GlassCard className="step-card">
                            <div className="step-icon-wrapper">
                                <div className="step-number">3</div>
                                <LineChart size={56} strokeWidth={1.5} className="step-illustration" />
                            </div>
                            <h3 className="step-title">Track & Monitor</h3>
                            <p className="step-description">
                                Mark daily attendance and watch real-time stats to stay above 75% always
                            </p>
                        </GlassCard>
                    </div>
                </section>


                {/* Stats Section */}
                <section className="stats-section">
                    <h2 className="section-header">Trusted by Students Everywhere</h2>
                    <p className="section-description">Real metrics from real students</p>
                    <div className="stats-grid">
                        <GlassCard className="stat-card">
                            <div className="stat-icon-wrapper">
                                <div className="stat-icon students">
                                    <CheckCircle size={32} strokeWidth={2} />
                                </div>
                            </div>
                            <div className="stat-value">500+</div>
                            <div className="stat-label">Active Students</div>
                            <div className="stat-detail">Growing daily</div>
                        </GlassCard>

                        <GlassCard className="stat-card">
                            <div className="stat-icon-wrapper">
                                <div className="stat-icon semesters">
                                    <Calendar size={32} strokeWidth={2} />
                                </div>
                            </div>
                            <div className="stat-value">8</div>
                            <div className="stat-label">Semesters Supported</div>
                            <div className="stat-detail">Full curriculum coverage</div>
                        </GlassCard>

                        <GlassCard className="stat-card">
                            <div className="stat-icon-wrapper">
                                <div className="stat-icon privacy">
                                    <Lock size={32} strokeWidth={2} />
                                </div>
                            </div>
                            <div className="stat-value">100%</div>
                            <div className="stat-label">Privacy Guaranteed</div>
                            <div className="stat-detail">Local data only</div>
                        </GlassCard>
                    </div>
                </section>

                {/* Final CTA Section */}
                <section className="final-cta-section">
                    <GlassCard className="final-cta-card">
                        <h2 className="cta-title">Ready to Take Control?</h2>
                        <p className="cta-subtitle">
                            Join students who never worry about debarment. Start tracking your attendance today.
                        </p>
                        <PrimaryButton onClick={handleGetStarted} className="cta-button">
                            Start Tracking Now
                        </PrimaryButton>
                    </GlassCard>
                </section>

                {/* Footer */}
                <footer className="landing-footer">
                    <div className="footer-content">
                        <div className="footer-column">
                            <Logo
                                size="medium"
                                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            />
                            <p className="footer-tagline">Smart attendance tracking for smart students</p>
                        </div>
                        <div className="footer-column">
                            <h4 className="footer-heading">Product</h4>
                            <ul className="footer-links">
                                <li onClick={() => scrollToSection('features')}>Features</li>
                                <li onClick={() => scrollToSection('how-it-works')}>How it Works</li>
                                <li>Privacy Policy</li>
                            </ul>
                        </div>
                        <div className="footer-column">
                            <h4 className="footer-heading">About</h4>
                            <p className="footer-text">Made with ❤️ for students</p>
                            <p className="footer-text">100% Open Source</p>
                        </div>
                    </div>
                </footer>
            </div>
        </GradientBackground>
    );
};
