import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Layout and Route Components
import AppLayout from './components/layout/AppLayout';
import PrivateRoute from './components/common/PrivateRoute';
import AdminRoute from './components/common/AdminRoute';

// Page Components
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ManageStudents from './pages/admin/ManageStudents';
import ManageJobs from './pages/admin/ManageJobs';
import PastJobs from './pages/admin/PastJobs';
import ViewApplicantsPage from './pages/admin/ViewApplicantsPage';
import MailHistory from './pages/admin/MailHistory';
import AddPlacementResult from './pages/admin/AddPlacementResult'; // <-- Import AddPlacementResult
import ManagePlacements from './pages/admin/ManagePlacements'; // <-- Import ManagePlacements
import StudentProfile from './pages/student/StudentProfile';
import BrowseJobs from './pages/student/BrowseJobs';
import JobDetailsPage from './pages/student/JobDetailsPage';

import MyApplications from './pages/student/MyApplications'; // <-- IMPORT THE NEW PAGE
import PlacementResults from './pages/student/PlacementResults'; // <-- Import PlacementResults

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Private Routes */}
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<HomePage />} />
            <Route path="/profile" element={<StudentProfile />} />
            <Route path="/jobs" element={<BrowseJobs />} />
            <Route path="/jobs/:id" element={<JobDetailsPage />} />

            <Route path="/applications" element={<MyApplications />} /> {/* <-- ADD THE ROUTE HERE */}
            <Route path="/placements" element={<PlacementResults />} /> {/* <-- Add Route */}

            {/* Admin-Only Routes */}
            <Route path="" element={<AdminRoute />}>
              <Route path="/admin/students" element={<ManageStudents />} />
              <Route path="/admin/jobs/past" element={<PastJobs />} />
              <Route path="/admin/jobs/:id/applications" element={<ViewApplicantsPage />} />
              <Route path="/admin/jobs" element={<ManageJobs />} />
              <Route path="/admin/mail-history" element={<MailHistory />} />
              <Route path="/admin/placements/add" element={<AddPlacementResult />} /> {/* <-- Add Route */}
              <Route path="/admin/placements" element={<ManagePlacements />} /> {/* <-- Add Route */}
            </Route>
          </Route>
        </Route>

      </Routes>
    </Router>
  );
}

export default App;