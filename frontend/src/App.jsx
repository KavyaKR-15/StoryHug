import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';

// User Pages
import UserDashboard from './pages/UserDashboard';
import AvailableBooks from './pages/AvailableBooks';
import MyRentals from './pages/MyRentals';
import History from './pages/History';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageBooks from './pages/admin/ManageBooks';
import ManageUsers from './pages/admin/ManageUsers';
import RentalManagement from './pages/admin/RentalManagement';
import Reports from './pages/admin/Reports';

// Protected Route Wrapper for Students
const PrivateRoute = ({ children }) => {
  const { user, isAdmin } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (isAdmin) {
    // If admin accidentally visits a student page, send to admin home
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

// Protected Route Wrapper for Admin
const AdminRoute = ({ children }) => {
  const { user, isAdmin } = useAuth();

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
