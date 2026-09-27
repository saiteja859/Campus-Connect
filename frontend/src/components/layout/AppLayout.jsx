import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Header from './Header';
import ChatBot from '../common/ChatBot';

const AppLayout = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Hide chatbot if user is admin or on admin routes
  // Also hide on /dashboard if user is admin (since HomePage renders AdminDashboard)
  const isAdminDashboard = location.pathname === '/dashboard' && user?.role === 'admin';
  const isAdminRoute = location.pathname.startsWith('/admin');

  const showChatBot = !isAdminDashboard && !isAdminRoute;

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
      {showChatBot && <ChatBot />}
    </div>
  );
};

export default AppLayout;