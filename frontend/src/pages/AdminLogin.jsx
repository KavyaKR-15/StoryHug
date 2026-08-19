import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Lock, Mail } from 'lucide-react';

const AdminLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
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
      
      // Ensure the logged in user is actually an administrator
      if (userInfo.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        setErrorMsg('Access denied. Administrator privileges required.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-16 px-4 flex justify-center items-center">
      <div className="kids-card max-w-md w-full bg-white p-8 md:p-10 space-y-6 relative border border-slate-100/50">
        
        {/* Playful top banner decorative */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-accent"></div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-accent bg-opacity-10 rounded-2xl border border-accent-light/20 shadow-sm mb-1 animate-bounce-slow">
            <ShieldAlert className="w-8 h-8 text-accent-dark stroke-[2.5]" />
          </div>
          <h1 className="text-3xl text-slate-800 font-kids">Admin Portal 👑</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Enter admin credentials to manage StoryHug library.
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
            <label className="block font-kids text-slate-500 text-sm">Admin Email</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-400 pointer-events-none">
                <Mail className="w-5 h-5 stroke-[2.5]" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@storyhug.com"
                className="kids-input kids-input-with-icon"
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
                className="kids-input kids-input-with-icon"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={loading}
              className="kids-btn-rose w-full py-4 text-xl"
            >
              {loading ? 'Entering Portal... ⏰' : 'Admin Login 👑'}
            </button>
          </div>

        </form>

        {/* Back Link */}
        <div className="text-center font-sans font-semibold text-sm">
          <Link to="/login" className="text-slate-400 hover:text-slate-650 flex items-center justify-center gap-1">
            <span>← Go to Student Login</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;
