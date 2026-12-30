import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Sparkles, BookOpen } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please enter both email and password!');
      return;
    }
    
    setLoading(true);
    try {
      const userInfo = await login(email, password);
      if (userInfo.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate(redirectTo);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-16 px-4 flex justify-center items-center">
      <div className="kids-card max-w-md w-full bg-white p-8 md:p-10 space-y-6 relative overflow-hidden">
        
        {/* Playful top banner decorative */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-primary"></div>
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-primary bg-opacity-10 rounded-2xl border border-primary-light/20 shadow-sm mb-2 animate-bounce-slow">
            <BookOpen className="w-8 h-8 text-primary stroke-[2.5]" />
          </div>
          <h1 className="text-3xl text-slate-800 font-kids">Welcome Back! 📚</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Log in to access your Storybook shelf!
          </p>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl font-kids text-sm flex items-center gap-2">
            <span>⚠️</span>
            <span className="font-semibold font-sans">{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Email input */}
          <div className="space-y-2 text-left">
            <label className="block font-kids text-slate-500 text-sm">Email Address</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-400 pointer-events-none">
                <Mail className="w-5 h-5 stroke-[2.5]" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@email.com"
                className="kids-input kids-input-with-icon focus:border-primary focus:ring-primary-light"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-2 text-left">
            <label className="block font-kids text-slate-500 text-sm">Password</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-400 pointer-events-none">
                <Lock className="w-5 h-5 stroke-[2.5]" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="kids-input kids-input-with-icon focus:border-primary focus:ring-primary-light"
              />
            </div>
          </div>

          {/* Submit & Register Buttons */}
          <div className="space-y-3 pt-3 flex flex-col items-stretch">
            <button
              type="submit"
              disabled={loading}
              className="kids-btn-primary w-full text-lg py-3.5 bg-primary hover:bg-primary-light text-white"
            >
              {loading ? 'Logging in... ⏰' : 'Login 🚀'}
            </button>
            
            <div className="text-center font-sans font-semibold text-slate-400 py-1 text-sm">
              or
            </div>

            <Link
              to="/register"
              state={location.state}
              className="kids-btn-outline w-full text-lg py-3.5 bg-white hover:bg-slate-50 text-slate-600 text-center"
            >
              Create Account (Join) ✨
            </Link>
          </div>

        </form>

        {/* Playful hint */}
        <div className="text-center text-xs font-semibold text-slate-400 font-sans flex justify-center items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-secondary animate-spin" />
          <span>Rent 5 books for ₹250 flat - No extra cost</span>
        </div>

      </div>
    </div>
  );
};

export default Login;
