import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Users, ArrowRight, CheckCircle, Quote, Briefcase, FileText, BarChart3, Shield, Zap, Target } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

const LandingPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    placementRate: '60%',
    activeJobs: 0,
    totalStudents: 200
  });

  // Fetch real-time statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/api/public/stats');
        setStats(prevStats => ({
          ...prevStats,
          activeJobs: response.data.activeJobs || 0
        }));
      } catch (err) {
        // If API fails, keep default values
        console.error('Failed to fetch stats:', err);
      }
    };
    fetchStats();
  }, []);

  // Navigation handlers for the role cards
  const handleStudentClick = () => navigate('/login');
  const handleCoordinatorClick = () => navigate('/login');

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 overflow-x-hidden relative">
      {/* Background Image with Overlay */}
      <div className="fixed inset-0 z-0">
        <img
          src="/assets/images/college-background.jpg"
          alt="College Campus Background"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 1 }}
        />
        {/* Light overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/80 to-white/85" />
      </div>

      {/* Content Container */}
      <div className="relative z-10">
        {/* Navigation Bar */}
        <nav className="flex items-center justify-between px-6 md:px-12 py-5 bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-lg shadow-lg">
              <GraduationCap className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-800">Campus Connect</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/login" className="hidden sm:block text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="px-6 py-2.5 text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md active:scale-95">
              Get Started
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-blue-50 border border-blue-100 rounded-full shadow-sm">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                <span className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                  Campus Placement 2026
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] text-gray-900 mb-6">
                Connect with your <br />
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Dream Career</span>
              </h1>

              <p className="text-xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto">
                The most advanced placement management ecosystem. Built to empower students and streamline campus recruitments with precision and excellence.
              </p>

              {/* Login Options - Prominent Display */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-16">
                {/* Student Login Card */}
                <div
                  onClick={handleStudentClick}
                  className="group relative p-8 bg-white border-2 border-gray-200 rounded-3xl shadow-lg hover:shadow-2xl hover:border-blue-400 transition-all duration-300 cursor-pointer transform hover:-translate-y-2"
                >
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowRight className="text-blue-600" size={20} />
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:from-blue-600 group-hover:to-indigo-600 transition-all duration-300 shadow-md">
                    <Users className="text-blue-600 group-hover:text-white transition-colors" size={32} />
                  </div>
                  <h3 className="font-bold text-gray-900 text-2xl mb-2 group-hover:text-blue-600 transition-colors">Student Login</h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Access your dashboard, browse job opportunities, track applications, and manage your profile.
                  </p>
                  <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition-all">
                    <span>Sign in as Student</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* Placement Coordinator Login Card */}
                <div
                  onClick={handleCoordinatorClick}
                  className="group relative p-8 bg-white border-2 border-gray-200 rounded-3xl shadow-lg hover:shadow-2xl hover:border-indigo-400 transition-all duration-300 cursor-pointer transform hover:-translate-y-2"
                >
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowRight className="text-indigo-600" size={20} />
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:from-indigo-600 group-hover:to-purple-600 transition-all duration-300 shadow-md">
                    <GraduationCap className="text-indigo-600 group-hover:text-white transition-colors" size={32} />
                  </div>
                  <h3 className="font-bold text-gray-900 text-2xl mb-2 group-hover:text-indigo-600 transition-colors">Placement Coordinator Login</h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Manage job postings, review applications, track statistics, and coordinate campus placements.
                  </p>
                  <div className="flex items-center gap-2 text-indigo-600 font-semibold group-hover:gap-3 transition-all">
                    <span>Sign in as Coordinator</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics Section */}
        <section className="py-16 bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-white/50 text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="text-green-600" size={32} />
                </div>
                <p className="text-4xl font-black text-gray-900 mb-2">{stats.placementRate}</p>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Placement Rate</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-white/50 text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Briefcase className="text-blue-600" size={32} />
                </div>
                <p className="text-4xl font-black text-gray-900 mb-2">{stats.activeJobs}</p>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Active Jobs</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-white/50 text-center">
                <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="text-indigo-600" size={32} />
                </div>
                <p className="text-4xl font-black text-gray-900 mb-2">{stats.totalStudents}+</p>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Students</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
                Why Choose <span className="text-blue-600">Campus Connect</span>?
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Everything you need for seamless campus placement management
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="group bg-gradient-to-br from-white to-blue-50/50 p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className="bg-blue-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
                  <Zap className="text-blue-600 group-hover:text-white" size={28} />
                </div>
                <h4 className="font-bold text-gray-900 text-xl mb-3 group-hover:text-blue-600 transition-colors">Instant Job Alerts</h4>
                <p className="text-gray-600 leading-relaxed">Get notified immediately when companies post openings matching your criteria and preferences.</p>
              </div>

              <div className="group bg-gradient-to-br from-white to-indigo-50/50 p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className="bg-indigo-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors">
                  <FileText className="text-indigo-600 group-hover:text-white" size={28} />
                </div>
                <h4 className="font-bold text-gray-900 text-xl mb-3 group-hover:text-indigo-600 transition-colors">Digital Profiles</h4>
                <p className="text-gray-600 leading-relaxed">Maintain a dynamic academic profile and resume that's always ready for top recruiters.</p>
              </div>

              <div className="group bg-gradient-to-br from-white to-purple-50/50 p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className="bg-purple-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-purple-600 transition-colors">
                  <BarChart3 className="text-purple-600 group-hover:text-white" size={28} />
                </div>
                <h4 className="font-bold text-gray-900 text-xl mb-3 group-hover:text-purple-600 transition-colors">Verified Statistics</h4>
                <p className="text-gray-600 leading-relaxed">Transparent reporting and data analytics for both students and placement officers.</p>
              </div>

              <div className="group bg-gradient-to-br from-white to-green-50/50 p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className="bg-green-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-600 transition-colors">
                  <Shield className="text-green-600 group-hover:text-white" size={28} />
                </div>
                <h4 className="font-bold text-gray-900 text-xl mb-3 group-hover:text-green-600 transition-colors">Secure Platform</h4>
                <p className="text-gray-600 leading-relaxed">Your data is protected with enterprise-grade security and privacy controls.</p>
              </div>

              <div className="group bg-gradient-to-br from-white to-orange-50/50 p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className="bg-orange-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-orange-600 transition-colors">
                  <Target className="text-orange-600 group-hover:text-white" size={28} />
                </div>
                <h4 className="font-bold text-gray-900 text-xl mb-3 group-hover:text-orange-600 transition-colors">Smart Matching</h4>
                <p className="text-gray-600 leading-relaxed">AI-powered job matching helps you find opportunities that align with your skills.</p>
              </div>

              <div className="group bg-gradient-to-br from-white to-pink-50/50 p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className="bg-pink-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-pink-600 transition-colors">
                  <Briefcase className="text-pink-600 group-hover:text-white" size={28} />
                </div>
                <h4 className="font-bold text-gray-900 text-xl mb-3 group-hover:text-pink-600 transition-colors">Application Tracking</h4>
                <p className="text-gray-600 leading-relaxed">Track all your applications in one place with real-time status updates.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-24 bg-gradient-to-br from-gray-50 to-blue-50/30">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
              {/* Quote Block */}
              <div className="lg:col-span-7">
                <Quote className="text-blue-100 mb-6" size={64} strokeWidth={3} />
                <blockquote className="text-3xl md:text-4xl font-medium text-gray-800 leading-tight tracking-tight mb-8">
                  "Our mission is to provide equal opportunities for every student. Campus Connect bridges the gap between ambition and professional reality."
                </blockquote>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg">
                    PC
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-lg">Placement Cell</p>
                    <p className="text-sm font-semibold text-blue-600">University Administration</p>
                  </div>
                </div>
              </div>

              {/* Feature Highlights */}
              <div className="lg:col-span-5 space-y-6">
                <div className="group bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:-translate-y-1 transition-transform">
                  <h4 className="font-bold text-gray-900 text-lg mb-3 group-hover:text-blue-600 transition-colors">Streamlined Process</h4>
                  <p className="text-gray-600 leading-relaxed">From application to placement, everything is managed efficiently in one platform.</p>
                </div>
                <div className="group bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:-translate-y-1 transition-transform">
                  <h4 className="font-bold text-gray-900 text-lg mb-3 group-hover:text-blue-600 transition-colors">24/7 Access</h4>
                  <p className="text-gray-600 leading-relaxed">Access your dashboard anytime, anywhere. Your career opportunities never sleep.</p>
                </div>
                <div className="group bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:-translate-y-1 transition-transform">
                  <h4 className="font-bold text-gray-900 text-lg mb-3 group-hover:text-blue-600 transition-colors">Expert Support</h4>
                  <p className="text-gray-600 leading-relaxed">Dedicated support team ready to help you navigate your placement journey.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-blue-100 mb-10 leading-relaxed">
              Join thousands of students and coordinators already using Campus Connect
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="px-8 py-4 bg-white text-blue-600 font-bold rounded-full hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 bg-blue-700 text-white font-bold rounded-full hover:bg-blue-800 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1 border-2 border-white/20"
              >
                Sign In Now
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 border-t border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-lg shadow-md">
                  <GraduationCap className="text-white" size={20} />
                </div>
                <span className="text-lg font-bold text-gray-800">Campus Connect</span>
              </div>
              <div className="text-center md:text-right">
                <p className="text-gray-500 text-sm mb-2">
                  &copy; {new Date().getFullYear()} Campus Connect. All rights reserved.
                </p>
                <p className="text-gray-400 text-xs">
                  Designed for academic excellence and professional growth.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;