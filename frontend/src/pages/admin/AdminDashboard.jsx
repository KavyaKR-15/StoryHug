import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Users, Key, DollarSign, Clock, ShieldAlert, Sparkles, BookCheck } from 'lucide-react';

const AdminDashboard = () => {
  const { api } = useAuth();
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    availableBooks: 0,
    borrowedBooks: 0,
    totalRevenue: 0,
    dueSoon: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard-stats');
      setStats(res.data);
    } catch (err) {
      console.error('Error fetching admin dashboard statistics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Welcome Block */}
        <div className="card-hug bg-white p-8 text-left flex justify-between items-center relative overflow-hidden border border-slate-100/60">
          <div className="absolute top-0 left-0 right-0 h-2 bg-primary"></div>
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl text-slate-800 font-kids">
              StoryHug Admin Portal 👑
            </h1>
            <p className="text-slate-400 font-semibold font-sans text-sm">
              Monitor library collections, active readers, rental returns, and revenue plans!
            </p>
          </div>
          <button 
            onClick={fetchStats}
            className="kids-btn-outline px-4 py-2 text-xs bg-white shrink-0 border border-slate-205"
          >
            Refresh Data 🔄
          </button>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary mx-auto"></div>
            <p className="font-kids text-lg text-slate-400 mt-4">Loading stats dashboard... ⏰</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* 📚 Total Books */}
            <div className="card-hug bg-white p-6 flex items-center justify-between text-left border border-slate-100/60">
              <div className="space-y-2">
                <span className="text-slate-400 text-xs font-bold uppercase font-kids">Total Book Titles</span>
                <h3 className="text-4xl text-slate-800 font-kids">{stats.totalBooks}</h3>
                <Link to="/admin/books" className="block text-primary hover:underline font-kids text-xs pt-1">
                  Manage Books →
                </Link>
              </div>
              <div className="bg-primary bg-opacity-10 p-4 rounded-3xl border border-primary-light/10 shadow-xs">
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
            </div>

            {/* 👦 Total Users */}
            <div className="card-hug bg-white p-6 flex items-center justify-between text-left border border-slate-100/60">
              <div className="space-y-2">
                <span className="text-slate-400 text-xs font-bold uppercase font-kids">Registered Readers</span>
                <h3 className="text-4xl text-slate-800 font-kids">{stats.totalUsers}</h3>
                <Link to="/admin/users" className="block text-secondary-dark hover:underline font-kids text-xs pt-1">
                  Manage Users →
                </Link>
              </div>
              <div className="bg-secondary bg-opacity-10 p-4 rounded-3xl border border-secondary-light/10 shadow-xs">
                <Users className="w-8 h-8 text-secondary-dark" />
              </div>
            </div>

            {/* 📖 Available Books */}
            <div className="card-hug bg-white p-6 flex items-center justify-between text-left border border-slate-100/60">
              <div className="space-y-2">
                <span className="text-slate-400 text-xs font-bold uppercase font-kids">Total Available Copies</span>
                <h3 className="text-4xl text-slate-800 font-kids">{stats.availableBooks}</h3>
                <span className="text-slate-450 font-sans text-xs pt-2 block font-semibold">
                  In stock on shelves
                </span>
              </div>
              <div className="bg-emerald-50 p-4 rounded-3xl border border-emerald-100/40 shadow-xs">
                <BookCheck className="w-8 h-8 text-emerald-550" />
              </div>
            </div>

            {/* 🔒 Borrowed Books */}
            <div className="card-hug bg-white p-6 flex items-center justify-between text-left border border-slate-100/60">
              <div className="space-y-2">
                <span className="text-slate-400 text-xs font-bold uppercase font-kids">Active Borrows</span>
                <h3 className="text-4xl text-slate-800 font-kids">{stats.borrowedBooks}</h3>
                <Link to="/admin/rentals" className="block text-accent-dark hover:underline font-kids text-xs pt-1">
                  Track Rentals →
                </Link>
              </div>
              <div className="bg-accent bg-opacity-15 p-4 rounded-3xl border border-accent-light/10 shadow-xs">
                <Key className="w-8 h-8 text-accent-dark" />
              </div>
            </div>

            {/* 💰 Total Revenue */}
            <div className="card-hug bg-white p-6 flex items-center justify-between text-left border border-slate-100/60">
              <div className="space-y-2">
                <span className="text-slate-400 text-xs font-bold uppercase font-kids">Total Package Sales</span>
                <h3 className="text-4xl text-slate-800 font-kids">₹{stats.totalRevenue}</h3>
                <Link to="/admin/reports" className="block text-primary hover:underline font-kids text-xs pt-1">
                  View Reports →
                </Link>
              </div>
              <div className="bg-primary bg-opacity-10 p-4 rounded-3xl border border-primary-light/10 shadow-xs">
                <DollarSign className="w-8 h-8 text-primary" />
              </div>
            </div>

            {/* ⏰ Due Soon */}
            <div className="card-hug bg-white p-6 flex items-center justify-between text-left border border-slate-100/60">
              <div className="space-y-2">
                <span className="text-slate-400 text-xs font-bold uppercase font-kids">Due in 5 Days</span>
                <h3 className="text-4xl text-slate-800 font-kids">{stats.dueSoon}</h3>
                <span className="text-slate-450 font-sans text-xs pt-2 block font-semibold">
                  Requires return attention
                </span>
              </div>
              <div className="bg-destructive bg-opacity-10 p-4 rounded-3xl border border-destructive shadow-xs">
                <Clock className="w-8 h-8 text-destructive" />
              </div>
            </div>

          </div>
        )}

        {/* Orders & Return Requests status */}
        <div className="card-hug bg-white p-8 text-left space-y-6 border border-slate-100/60">
          <h2 className="text-2xl text-slate-800 border-b border-slate-100 pb-2 font-kids">
            📋 Orders & Return Requests Status
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-sans">
            
            {/* New Orders Awaiting Confirmation */}
            <div className={`p-5 rounded-3xl border flex flex-col justify-between space-y-2 transition-all hover:scale-[1.01] ${
              (stats.orderStats?.awaitingConfirmation || 0) > 0
                ? 'bg-amber-50/50 border-amber-250 shadow-sm'
                : 'bg-slate-50/50 border-slate-100'
            }`}>
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase font-kids">Awaiting Confirmation</span>
                <h4 className="font-kids text-3xl font-bold text-slate-805 mt-1">
                  {stats.orderStats?.awaitingConfirmation || 0}
                </h4>
              </div>
              <Link to="/admin/rentals?tab=orders" className="text-primary hover:underline font-kids text-xs font-bold pt-2">
                {(stats.orderStats?.awaitingConfirmation || 0) > 0 ? '⚠️ Process Orders →' : 'View Orders →'}
              </Link>
            </div>

            {/* Out for Delivery */}
            <div className="p-5 rounded-3xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between space-y-2">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase font-kids">Out for Delivery</span>
                <h4 className="font-kids text-3xl font-bold text-slate-805 mt-1">
                  {stats.orderStats?.outForDelivery || 0}
                </h4>
              </div>
              <Link to="/admin/rentals?tab=orders" className="text-primary hover:underline font-kids text-xs font-bold pt-2">
                Track Deliveries →
              </Link>
            </div>

            {/* Delivered Orders / Awaiting Reader Receipt */}
            <div className="p-5 rounded-3xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between space-y-2">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase font-kids">Delivered / Awaiting Confirmation</span>
                <h4 className="font-kids text-3xl font-bold text-slate-805 mt-1">
                  {stats.orderStats?.awaitingReaderConfirmation || 0}
                </h4>
              </div>
              <span className="text-slate-400 font-sans text-xs font-semibold pt-2 block">
                Waiting for student
              </span>
            </div>

            {/* Return Requests (Awaiting Admin physical verification) */}
            <div className={`p-5 rounded-3xl border flex flex-col justify-between space-y-2 transition-all hover:scale-[1.01] ${
              (stats.orderStats?.pendingReturns || 0) > 0
                ? 'bg-rose-50/50 border-rose-250 shadow-sm'
                : 'bg-slate-50/50 border-slate-100'
            }`}>
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase font-kids">Return Requests</span>
                <h4 className="font-kids text-3xl font-bold text-slate-805 mt-1">
                  {stats.orderStats?.pendingReturns || 0}
                </h4>
              </div>
              <Link to="/admin/rentals?tab=returns" className="text-primary hover:underline font-kids text-xs font-bold pt-2">
                {(stats.orderStats?.pendingReturns || 0) > 0 ? '🔴 Confirm Returns →' : 'View Return Log →'}
              </Link>
            </div>

          </div>

          {/* Other stats summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 font-sans font-semibold text-xs text-slate-500">
            <div className="flex justify-between items-center bg-slate-50/50 p-4 border border-slate-100 rounded-2xl">
              <span>🔵 Active Rentals in Book Bags:</span>
              <span className="font-kids font-bold text-slate-850">{stats.orderStats?.activeRentals || 0}</span>
            </div>
            <div className="flex justify-between items-center bg-slate-50/50 p-4 border border-slate-100 rounded-2xl">
              <span>🟢 Completed Returned Orders:</span>
              <span className="font-kids font-bold text-slate-850">{stats.orderStats?.completedRentals || 0}</span>
            </div>
          </div>

        </div>

        {/* Admin Section Redirect Shortcuts */}
        <div className="card-hug bg-white p-8 text-left space-y-6 border border-slate-100/60">
          <h2 className="text-2xl text-slate-800 border-b border-slate-100 pb-2 font-kids">
            🚀 Quick Admin Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/admin/books" className="kids-btn-primary py-3 text-center bg-primary hover:bg-primary-light">
              📚 Manage Books
            </Link>
            <Link to="/admin/users" className="kids-btn-secondary py-3 text-center bg-secondary hover:bg-secondary-light">
              👦 Manage Users
            </Link>
            <Link to="/admin/rentals" className="kids-btn-rose py-3 text-center">
              📅 Rentals Tracker
            </Link>
            <Link to="/admin/reports" className="kids-btn-outline py-3 text-center border border-slate-200">
              📊 View Reports
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
