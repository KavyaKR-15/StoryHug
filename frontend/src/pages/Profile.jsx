import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, GraduationCap, MapPin, School, Calendar, Award } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <span className="kids-badge bg-secondary bg-opacity-15 text-secondary-dark">Student Card</span>
          <h1 className="text-4xl text-slate-800 font-kids">My Reader Profile 👦👧</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Here is your registered membership profile at StoryHug.
          </p>
        </div>

        {/* Playful Library Card Representation */}
        <div className="card-hug bg-white p-8 space-y-6 relative overflow-hidden border border-slate-100/60 shadow-md">
          
          {/* Decorative bar */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-primary"></div>
          
          {/* Card Header */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div className="text-left">
              <span className="font-kids text-2xl text-slate-800">StoryHug Library</span>
              <p className="font-sans font-bold text-slate-400 text-xxs tracking-wider uppercase mt-0.5">
                Official Reader Card
              </p>
            </div>
            <div className="bg-secondary text-white rounded-full px-3 py-1 font-kids text-xs font-bold shadow-sm">
              📚 Member
            </div>
          </div>

          {/* Card Body */}
          <div className="space-y-4 text-left font-sans font-semibold text-slate-500 text-sm">
            
            {/* Student Name */}
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-slate-400 shrink-0" />
              <div>
                <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">Student Name</span>
                <span className="text-slate-800 text-base font-bold font-kids">{user?.name}</span>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-slate-400 shrink-0" />
              <div>
                <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">Email Address</span>
                <span className="text-slate-800 font-bold">{user?.email}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Phone */}
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-slate-400 shrink-0" />
                <div>
                  <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">Phone Number</span>
                  <span className="text-slate-800 font-sans">{user?.phone}</span>
                </div>
              </div>

              {/* Age */}
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-slate-400 shrink-0" />
                <div>
                  <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">Student Age</span>
                  <span className="text-slate-800 font-sans">{user?.age} Years</span>
                </div>
              </div>

              {/* Standard */}
              <div className="flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-slate-400 shrink-0" />
                <div>
                  <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">Standard / Class</span>
                  <span className="text-slate-800 font-kids">{user?.standard}</span>
                </div>
              </div>

              {/* Joined Date */}
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
                <div>
                  <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">Joined Date</span>
                  <span className="text-slate-800 font-sans">{formatDate(user?.createdAt || new Date())}</span>
                </div>
              </div>
            </div>

            {/* School */}
            <div className="flex items-center gap-3 border-t border-slate-100 pt-3">
              <School className="w-5 h-5 text-slate-400 shrink-0" />
              <div>
                <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">School Name</span>
                <span className="text-slate-800">{user?.school}</span>
              </div>
            </div>

            {/* Home Address */}
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
              <div>
                <span className="block text-slate-400 text-xxs font-bold uppercase font-kids">Delivery Address</span>
                <span className="text-slate-800 leading-normal">{user?.address}</span>
              </div>
            </div>

          </div>

          {/* Footer banner */}
          <div className="bg-primary bg-opacity-5 border border-slate-100 rounded-2xl p-4 font-sans text-xs font-bold text-slate-400 text-center flex items-center justify-center gap-1.5">
            <span>🛡️ Active Package: 5 Books for ₹250 flat price</span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;
