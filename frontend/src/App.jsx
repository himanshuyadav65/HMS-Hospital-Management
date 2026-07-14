import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';

// Component imports
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Page imports
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import DoctorDashboard from './pages/Dashboard/DoctorDashboard';
import PatientDashboard from './pages/Dashboard/PatientDashboard';
import DoctorSearch from './pages/Patient/DoctorSearch';
import Appointments from './pages/Patient/Appointments';
import PrescriptionsList from './pages/Patient/PrescriptionsList';
import PatientProfile from './pages/Patient/PatientProfile';
import DoctorProfile from './pages/Doctor/DoctorProfile';
import DoctorSchedule from './pages/Doctor/DoctorSchedule';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';

// Layout Wrapper
const DashboardLayout = ({ children }) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6 focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
};

// Root redirect resolver
const RootRedirect = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role === 'Admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'Doctor') return <Navigate to="/doctor/dashboard" replace />;
  return <Navigate to="/patient/dashboard" replace />;
};

const App = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          {/* Toast notifications handler */}
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
          
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            {/* Root portal */}
            <Route path="/" element={<RootRedirect />} />

            {/* Admin Portal Routes */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <DashboardLayout>
                    <Routes>
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="doctors" element={<AdminDashboard />} />
                      <Route path="patients" element={<AdminDashboard />} />
                      <Route path="departments" element={<AdminDashboard />} />
                      <Route path="reviews" element={<AdminDashboard />} />
                      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                    </Routes>
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Doctor Portal Routes */}
            <Route
              path="/doctor/*"
              element={
                <ProtectedRoute allowedRoles={['Doctor']}>
                  <DashboardLayout>
                    <Routes>
                      <Route path="dashboard" element={<DoctorDashboard />} />
                      <Route path="schedule" element={<DoctorSchedule />} />
                      <Route path="profile" element={<DoctorProfile />} />
                      <Route path="*" element={<Navigate to="/doctor/dashboard" replace />} />
                    </Routes>
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Patient Portal Routes */}
            <Route
              path="/patient/*"
              element={
                <ProtectedRoute allowedRoles={['Patient']}>
                  <DashboardLayout>
                    <Routes>
                      <Route path="dashboard" element={<PatientDashboard />} />
                      <Route path="search" element={<DoctorSearch />} />
                      <Route path="appointments" element={<Appointments />} />
                      <Route path="prescriptions" element={<PrescriptionsList />} />
                      <Route path="profile" element={<PatientProfile />} />
                      <Route path="*" element={<Navigate to="/patient/dashboard" replace />} />
                    </Routes>
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
