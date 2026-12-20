import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Always-needed shell components
import Navbar from './components/Navbar';
import Home from './pages/Home';

// Lazy-loaded routes for faster initial page load
const About = lazy(() => import('./pages/About'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));

// User Pages
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const AvailableBooks = lazy(() => import('./pages/AvailableBooks'));
const MyRentals = lazy(() => import('./pages/MyRentals'));
const History = lazy(() => import('./pages/History'));
const Profile = lazy(() => import('./pages/Profile'));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ManageBooks = lazy(() => import('./pages/admin/ManageBooks'));
const ManageUsers = lazy(() => import('./pages/admin/ManageUsers'));
const RentalManagement = lazy(() => import('./pages/admin/RentalManagement'));
const Reports = lazy(() => import('./pages/admin/Reports'));

const PageLoader = () => (
  <div className="kids-clouds-pattern min-h-[60vh] flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-primary mx-auto"></div>
      <p className="font-kids text-sm text-slate-400 mt-3">Loading...</p>
    </div>
  </div>
);

// Protected Route Wrapper for Students
const PrivateRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

// Protected Route Wrapper for Admin
const AdminRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/admin-login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-grow">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            {/* User Routes (Protected) */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <UserDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/books"
              element={
                <PrivateRoute>
                  <AvailableBooks />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-rentals"
              element={
                <PrivateRoute>
                  <MyRentals />
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute>
                  <History />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />

            {/* Admin Routes (Protected) */}
            <Route
              path="/admin/dashboard"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/books"
              element={
                <AdminRoute>
                  <ManageBooks />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <ManageUsers />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/rentals"
              element={
                <AdminRoute>
                  <RentalManagement />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <AdminRoute>
                  <Reports />
                </AdminRoute>
              }
            />

            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {/* Playful Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center shadow-inner font-kids text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto px-4">
          <p className="flex justify-center items-center gap-1">
            Made with <span className="text-bubblegum font-sans">❤️</span> for little readers —
            <span className="font-bold text-slate-700"> StoryHug Book Club</span>
          </p>
          <p className="text-xs text-slate-400 font-sans mt-1">
            &copy; {new Date().getFullYear()} StoryHug. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
