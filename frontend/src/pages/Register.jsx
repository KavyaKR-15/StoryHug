import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Phone, MapPin, School, GraduationCap, Award } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    address: '',
    school: '',
    standard: ''
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const { name, email, password, phone, age, address, school, standard } = formData;
    
    // Simple validation
    if (!name || !email || !password || !phone || !age || !address || !school || !standard) {
      setErrorMsg('Please fill in all the required fields!');
      return;
    }

    if (isNaN(Number(age)) || Number(age) <= 0) {
      setErrorMsg('Please enter a valid age!');
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate(redirectTo);
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Email might already be taken.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-12 px-4 flex justify-center items-center">
      <div className="kids-card max-w-2xl w-full bg-white p-8 md:p-10 space-y-6 relative border border-slate-100">
        
        {/* Playful top banner decorative */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-secondary"></div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-secondary bg-opacity-10 rounded-2xl border border-secondary-light/20 shadow-sm mb-1">
            <GraduationCap className="w-8 h-8 text-secondary-dark stroke-[2.5]" />
          </div>
          <h1 className="text-3xl text-slate-800 font-kids">Join the Reading Club! 🌟</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Rent up to 5 books for only ₹250 flat price.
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
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Full Name */}
            <div className="space-y-2 text-left">
              <label className="block font-kids text-slate-550 text-sm">Full Name</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 pointer-events-none">
                  <User className="w-5 h-5 stroke-[2.5]" />
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Kavya K"
                  className="kids-input kids-input-with-icon"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2 text-left">
              <label className="block font-kids text-slate-550 text-sm">Email Address</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 pointer-events-none">
                  <Mail className="w-5 h-5 stroke-[2.5]" />
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="kavya@email.com"
                  className="kids-input kids-input-with-icon"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2 text-left">
              <label className="block font-kids text-slate-550 text-sm">Choose Password</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 pointer-events-none">
                  <Lock className="w-5 h-5 stroke-[2.5]" />
                </span>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="kids-input kids-input-with-icon"
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-2 text-left">
              <label className="block font-kids text-slate-550 text-sm">Phone Number</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 pointer-events-none">
                  <Phone className="w-5 h-5 stroke-[2.5]" />
                </span>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="kids-input kids-input-with-icon"
                />
              </div>
            </div>

            {/* Age */}
            <div className="space-y-2 text-left">
              <label className="block font-kids text-slate-550 text-sm">Age (Years)</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 pointer-events-none">
                  <Award className="w-5 h-5 stroke-[2.5]" />
                </span>
                <input
                  type="number"
                  name="age"
                  required
                  min="3"
                  max="18"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="10"
                  className="kids-input kids-input-with-icon"
                />
              </div>
            </div>

            {/* Standard/Class */}
            <div className="space-y-2 text-left">
              <label className="block font-kids text-slate-550 text-sm">Standard / Class</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 pointer-events-none">
                  <GraduationCap className="w-5 h-5 stroke-[2.5]" />
                </span>
                <input
                  type="text"
                  name="standard"
                  required
                  value={formData.standard}
                  onChange={handleChange}
                  placeholder="5th Grade"
                  className="kids-input kids-input-with-icon"
                />
              </div>
            </div>

            {/* School Name */}
            <div className="space-y-2 text-left md:col-span-2">
              <label className="block font-kids text-slate-550 text-sm">School Name</label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 pointer-events-none">
                  <School className="w-5 h-5 stroke-[2.5]" />
                </span>
                <input
                  type="text"
                  name="school"
                  required
                  value={formData.school}
                  onChange={handleChange}
                  placeholder="Little Flower Public School"
                  className="kids-input kids-input-with-icon"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2 text-left md:col-span-2">
              <label className="block font-kids text-slate-550 text-sm">Home Address</label>
              <div className="relative flex items-start">
                <span className="absolute left-4 top-3.5 text-slate-400 pointer-events-none">
                  <MapPin className="w-5 h-5 stroke-[2.5]" />
                </span>
                <textarea
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Your complete home delivery address"
                  rows="3"
                  className="kids-input kids-input-with-icon py-3"
                />
              </div>
            </div>

          </div>

          {/* Submit Action */}
          <div className="pt-4 space-y-4">
            <button
              type="submit"
              disabled={loading}
              className="kids-btn-secondary w-full py-4 text-xl bg-secondary hover:bg-secondary-light text-white"
            >
              {loading ? 'Creating Account... ⏰' : 'Sign Up 🎁'}
            </button>

            <p className="text-center font-sans font-semibold text-slate-400 text-sm">
              Already have an account?{' '}
              <Link to="/login" state={location.state} className="text-primary hover:underline font-kids">
                Log In here
              </Link>
            </p>
          </div>

        </form>

      </div>
    </div>
  );
};

export default Register;
