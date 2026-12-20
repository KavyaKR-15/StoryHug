import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Sparkles, User, GraduationCap, MapPin, Calendar, Clock } from 'lucide-react';

const UserDashboard = () => {
  const { user, api } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        const res = await api.get('/rentals');
        setRentals(res.data);
      } catch (err) {
        console.error('Error fetching rentals', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRentals();
  }, []);

  const activeRentals = rentals.filter((r) => r.status === 'Active');
  const borrowedCount = activeRentals.length;
  const plan = user?.plan || '₹250 Plan';
  const planLimit = plan === '₹100 Plan' ? 2 : plan === '₹150 Plan' ? 3 : plan === '₹200 Plan' ? 2 : plan === '₹400 Plan' ? 10 : 5;
  const planPrice = plan === '₹100 Plan' ? 100 : plan === '₹150 Plan' ? 150 : plan === '₹200 Plan' ? 200 : plan === '₹400 Plan' ? 400 : 250;
  const progressPercent = Math.min(100, Math.round((borrowedCount / planLimit) * 100));

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Welcome Section */}
        <div className="card-hug bg-white p-8 text-left flex flex-col md:flex-row justify-between items-center gap-6 border border-slate-100/60">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-secondary bg-opacity-10 rounded-full text-xs font-kids font-bold text-secondary-dark">
              <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
              <span>Happy Reading!</span>
            </div>
            <h1 className="text-3xl md:text-4.5xl text-slate-800">
              Welcome, {user?.name} 📚
            </h1>
            <p className="text-slate-400 font-semibold font-sans text-sm">
              Find your next adventure or review books you currently have!
            </p>
          </div>
          <div className="bg-primary bg-opacity-10 border border-primary-light/20 rounded-2xl p-5 flex flex-col items-center justify-center min-w-[200px] shadow-sm">
            <span className="font-kids text-5xl text-primary-dark">{borrowedCount}</span>
            <span className="text-xs font-bold font-kids text-slate-400 mt-2 uppercase tracking-wide">Active Borrows</span>
          </div>
        </div>

        {/* Profile and Package Info */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Student details card */}
          <div className="card-hug bg-white p-6 text-left md:col-span-7 space-y-4 border border-slate-100/60">
            <h2 className="text-2xl text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2 font-kids">
              <User className="w-6 h-6 text-primary" /> Student Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans font-semibold text-slate-500 text-sm">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-slate-400 shrink-0" />
                <span><strong>Class:</strong> {user?.standard}</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-slate-400 shrink-0" />
                <span><strong>School:</strong> {user?.school}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-slate-400 shrink-0" />
                <span><strong>Age:</strong> {user?.age} years old</span>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
                <span className="line-clamp-2"><strong>Address:</strong> {user?.address}</span>
              </div>
            </div>
            <div className="pt-2">
              <Link to="/profile" className="text-primary hover:underline font-kids text-xs">
                Edit Details →
              </Link>
            </div>
          </div>

          {/* Rental Package Card */}
          <div className="card-hug bg-white p-6 text-left md:col-span-5 space-y-4 border border-slate-100/60">
            <h2 className="text-2xl text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2 font-kids">
              🎁 Plan Details
            </h2>
            <div className="space-y-3 font-sans">
              <div className="bg-muted bg-opacity-40 p-4 rounded-2xl border border-slate-200/50 font-semibold text-slate-600">
                <div className="text-base font-kids text-slate-700">{planLimit} Storybooks per Set ({plan})</div>
                <div className="text-secondary-dark font-extrabold text-xl mt-1">₹{planPrice} Flat Price</div>
              </div>
              <div className="text-slate-450 text-xs font-semibold">
                Order up to {planLimit} storybooks per set. You can order another set anytime while borrowing your current books!
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-400">
                <span>Currently Borrowed ({borrowedCount})</span>
                <span>{planLimit} books / set</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 border border-slate-100/50 overflow-hidden">
                <div 
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

        </div>

        {/* Quick Shortcut panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Shortcut 1 */}
          <Link 
            to="/books" 
            className="card-hug bg-white p-6 hover:bg-slate-50/50 flex items-center justify-between text-left group border border-slate-100/60"
          >
            <div className="space-y-2">
              <h3 className="text-2xl text-slate-800 group-hover:text-primary transition-colors font-kids">
                Available Books 📖
              </h3>
              <p className="text-slate-400 font-semibold font-sans text-xs max-w-sm">
                Explore our full, colorful catalog of books. Borrow one immediately with a single click!
              </p>
            </div>
            <span className="text-xl bg-primary bg-opacity-10 text-primary-dark rounded-full p-2.5 shadow-sm transition-transform group-hover:translate-x-1">
              ➜
            </span>
          </Link>

          {/* Shortcut 2 */}
          <Link 
            to="/my-rentals" 
            className="card-hug bg-white p-6 hover:bg-slate-50/50 flex items-center justify-between text-left group border border-slate-100/60"
          >
            <div className="space-y-2">
              <h3 className="text-2xl text-slate-800 group-hover:text-secondary transition-colors font-kids">
                My Shelf 📅
              </h3>
              <p className="text-slate-400 font-semibold font-sans text-xs max-w-sm">
                View your currently borrowed books, track delivery progress, and check due dates.
              </p>
            </div>
            <span className="text-xl bg-secondary bg-opacity-15 text-secondary-dark rounded-full p-2.5 shadow-sm transition-transform group-hover:translate-x-1">
              ➜
            </span>
          </Link>

        </div>

      </div>
    </div>
  );
};

export default UserDashboard;
