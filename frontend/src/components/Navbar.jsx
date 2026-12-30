import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Heart, Menu, X, LogOut, User as UserIcon, Bell, Check } from 'lucide-react';
import logoImg from '../assets/StoryHug Logo.jpg';

const Navbar = () => {
  const { user, logout, isAdmin, api } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Notifications State
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Error fetching notifications', err);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchNotifications();
      }
    }, 30000); // refresh every 30s only when tab is visible
    return () => clearInterval(interval);
  }, [user]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (n) => {
    if (!n.isRead) {
      await handleMarkAsRead(n._id);
    }
    setShowNotifications(false);
    if (isAdmin) {
      if (n.title.toLowerCase().includes('return')) {
        navigate('/admin/rentals?tab=rentals');
      } else {
        navigate('/admin/rentals?tab=orders');
      }
    } else {
      navigate('/my-rentals');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const renderBell = (mode = 'desktop') => {
    return (
      <div className="relative">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-full transition-all relative shrink-0"
          title="Notifications"
        >
          <Bell className="w-5 h-5 stroke-[2.2]" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center font-bold font-sans animate-pulse">
              {unreadCount}
            </span>
          )}
        </button>
        {showNotifications && (
          <div className={`absolute ${mode === 'mobile' ? '-right-12' : 'right-0'} mt-2 w-[calc(100vw-2rem)] max-w-xs sm:w-80 bg-white rounded-3xl border border-slate-100 shadow-2xl z-50 p-4 space-y-3 animate-fade-in text-left`}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="font-kids font-bold text-slate-800 text-sm">Notifications 🔔</span>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-primary hover:underline font-kids text-xs font-bold"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2 font-sans">
              {notifications.length === 0 ? (
                <p className="text-slate-400 text-center py-4 text-xs font-semibold">No notifications yet!</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n._id}
                    onClick={() => handleNotificationClick(n)}
                    className={`p-3 rounded-2xl border text-xs font-semibold cursor-pointer transition-all ${
                      n.isRead
                        ? 'bg-white border-slate-55 text-slate-400'
                        : 'bg-indigo-50/40 border-indigo-100 text-slate-700 hover:bg-indigo-50'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-kids font-bold text-slate-700">{n.title}</span>
                      {!n.isRead && (
                        <span className="w-2.5 h-2.5 bg-primary rounded-full shrink-0 mt-0.5"></span>
                      )}
                    </div>
                    <p className="text-slate-400 text-[11px] font-normal mt-1 whitespace-pre-line leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) => 
    `font-kids text-lg px-4 py-2 rounded-full border border-transparent transition-all duration-150 ${
      isActive(path) 
        ? 'bg-primary bg-opacity-10 text-primary-dark shadow-sm border-primary-light/20' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
    }`;

  return (
    <nav className="kids-glass-nav">
      <div className="kids-rainbow-bar"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Brand Logo Image with white background blended out */}
          <Link to="/" className="flex items-center gap-2 group select-none">
            <img 
              src={logoImg} 
              alt="StoryHug Logo" 
              decoding="async"
              width="64"
              height="64"
              className="h-16 w-auto object-contain transition-transform group-hover:-rotate-3"
              style={{ mixBlendMode: 'multiply' }}
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            
            {/* Public guest links */}
            {!user && (
              <>
                <Link to="/" className={linkClass('/')}>Home</Link>
                <Link to="/books" className={linkClass('/books')}>Books</Link>
                <Link to="/about" className={linkClass('/about')}>About</Link>
                <Link to="/login" className={linkClass('/login')}>Login</Link>
                <Link to="/register" className="kids-btn-secondary px-5 py-2 text-sm ml-2">Join</Link>
                <Link to="/admin-login" className="font-kids text-slate-400 hover:text-slate-600 text-sm ml-4 border-l border-slate-200 pl-4 py-1">Admin</Link>
              </>
            )}

            {/* Logged in User links */}
            {user && !isAdmin && (
              <>
                <Link to="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>
                <Link to="/books" className={linkClass('/books')}>Available Books</Link>
                <Link to="/my-rentals" className={linkClass('/my-rentals')}>My Rentals</Link>
                <Link to="/history" className={linkClass('/history')}>History</Link>
                
                <div className="flex items-center gap-2 ml-4">
                  {renderBell('desktop')}
                  <Link to="/profile" className="flex items-center gap-1.5 font-kids text-slate-600 bg-white border border-slate-100 px-3.5 py-1.5 rounded-full shadow-sm hover:bg-slate-50 transition-all">
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    <span>{user.name.split(' ')[0]} 📚</span>
                  </Link>
                  <button 
                    onClick={handleLogout} 
                    className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}

            {/* Logged in Admin links */}
            {user && isAdmin && (
              <>
                <Link to="/admin/dashboard" className={linkClass('/admin/dashboard')}>Dashboard</Link>
                <Link to="/admin/books" className={linkClass('/admin/books')}>Books</Link>
                <Link to="/admin/users" className={linkClass('/admin/users')}>Users</Link>
                <Link to="/admin/rentals" className={linkClass('/admin/rentals')}>Rentals</Link>
                <Link to="/admin/reports" className={linkClass('/admin/reports')}>Reports</Link>
                
                <div className="flex items-center gap-3 ml-4">
                  {renderBell('desktop')}
                  <span className="font-kids text-accent-dark bg-accent bg-opacity-15 px-3.5 py-1.5 rounded-full shadow-sm">
                    👑 Admin
                  </span>
                  <button 
                    onClick={handleLogout} 
                    className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="md:hidden flex items-center gap-2">
            {user && renderBell('mobile')}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-500 hover:bg-slate-50 rounded-xl border border-slate-100 shadow-sm"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden bg-background border-t border-slate-100 p-4 space-y-2 flex flex-col items-stretch transition-all duration-300">
          {!user && (
            <>
              <Link to="/" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Home</Link>
              <Link to="/books" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Books</Link>
              <Link to="/about" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">About</Link>
              <Link to="/login" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Login</Link>
              <Link to="/register" onClick={() => setIsOpen(false)} className="kids-btn-secondary w-full text-center">Join</Link>
              <Link to="/admin-login" onClick={() => setIsOpen(false)} className="text-center font-kids py-1 text-slate-400 border-t border-slate-200 mt-2">Admin Login</Link>
            </>
          )}

          {user && !isAdmin && (
            <>
              <div className="text-center font-kids font-bold text-slate-700 bg-white border border-slate-100 p-2 rounded-2xl mb-2">
                Hey {user.name} 👋
              </div>
              <Link to="/dashboard" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Dashboard</Link>
              <Link to="/books" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Available Books</Link>
              <Link to="/my-rentals" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">My Rentals</Link>
              <Link to="/history" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">History</Link>
              <Link to="/profile" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">My Profile</Link>
              <button onClick={handleLogout} className="kids-btn-secondary w-full text-center bg-red-400 hover:bg-red-300">Logout</button>
            </>
          )}

          {user && isAdmin && (
            <>
              <div className="text-center font-kids font-bold text-slate-700 bg-accent bg-opacity-15 border border-slate-100 p-2 rounded-2xl mb-2">
                👑 Admin Portal
              </div>
              <Link to="/admin/dashboard" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Dashboard</Link>
              <Link to="/admin/books" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Manage Books</Link>
              <Link to="/admin/users" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Manage Users</Link>
              <Link to="/admin/rentals" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Rentals Tracking</Link>
              <Link to="/admin/reports" onClick={() => setIsOpen(false)} className="text-center font-kids py-2 text-slate-600 hover:bg-slate-50 rounded-xl">Reports</Link>
              <button onClick={handleLogout} className="kids-btn-secondary w-full text-center bg-red-400 hover:bg-red-300">Logout</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
