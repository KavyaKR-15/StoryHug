import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Gift, Award, ArrowRight } from 'lucide-react';

const About = () => {
  return (
    <div className="kids-clouds-pattern min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Title */}
        <div className="text-center space-y-4">
          <span className="kids-badge bg-secondary bg-opacity-15 text-secondary-dark">About Our Library</span>
          <h1 className="text-4xl md:text-5xl text-slate-800">
            Welcome to <span className="text-primary">StoryHug</span>! 🤗
          </h1>
          <p className="text-slate-500 text-lg md:text-xl font-medium max-w-xl mx-auto font-sans">
            Where books get a cozy hug and stories come alive in the hands of young readers.
          </p>
        </div>

        {/* Big visual panel */}
        <div className="card-hug bg-white p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center border border-slate-100/65">
          <div className="md:w-1/2 space-y-4 text-left">
            <h2 className="text-3xl text-slate-800 font-kids">Our Magical Mission 🌟</h2>
            <p className="text-slate-500 font-medium font-sans leading-relaxed text-sm">
              We believe reading is the greatest superpower a child can have. StoryHug makes books easily accessible, affordable, and incredibly fun for kids of all school standards!
            </p>
            <p className="text-slate-500 font-medium font-sans leading-relaxed text-sm">
              For a small flat package of just <strong>₹250</strong>, children can build a monthly reading habit by borrowing up to 5 books at a time. No screen distractions—just pure, offline reading joy!
            </p>
          </div>
          <div className="md:w-1/2 bg-primary bg-opacity-5 p-6 rounded-3xl border border-primary-light/20 flex justify-center shadow-sm">
            <svg viewBox="0 0 200 200" className="w-48 h-48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="100" cy="100" r="80" fill="oklch(0.985 0.012 230)" />
              {/* Smiling sun */}
              <circle cx="100" cy="80" r="30" fill="oklch(0.78 0.16 55)" stroke="oklch(0.72 0.13 235)" strokeWidth="2.5" />
              <path d="M 90,75 Q 92,72 94,75" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
              <path d="M 106,75 Q 108,72 110,75" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
              <path d="M 93,92 Q 100,98 107,92" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
              {/* Sun rays */}
              <path d="M 100,40 L 100,20 M 100,120 L 100,140 M 60,80 L 40,80 M 140,80 L 160,80 M 70,50 L 55,35 M 130,110 L 145,125 M 70,110 L 55,125 M 130,50 L 145,35" stroke="oklch(0.72 0.13 235)" strokeWidth="2" strokeLinecap="round" />
              {/* Book open */}
              <path d="M 60,140 C 80,135 100,140 100,140 C 100,140 120,135 140,140 L 140,165 C 120,160 100,165 100,165 C 100,165 80,160 60,165 Z" fill="#FFF" stroke="oklch(0.72 0.13 235)" strokeWidth="2" />
              <path d="M 100,140 L 100,165" stroke="oklch(0.72 0.13 235)" strokeWidth="1.5" />
            </svg>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="card-hug bg-white p-6 text-left space-y-3">
            <div className="bg-primary bg-opacity-10 w-12 h-12 rounded-2xl flex items-center justify-center border border-primary-light shadow-sm">
              <Heart className="w-6 h-6 text-primary fill-primary" />
            </div>
            <h3 className="text-xl text-slate-800 font-kids">Child-Friendly System</h3>
            <p className="text-slate-400 font-medium text-xs font-sans leading-relaxed">
              Simple interface with big text, bright colors, and clean book categories so kids can browse independently.
            </p>
          </div>

          <div className="card-hug bg-white p-6 text-left space-y-3">
            <div className="bg-secondary bg-opacity-15 w-12 h-12 rounded-2xl flex items-center justify-center border border-secondary-light shadow-sm">
              <Gift className="w-6 h-6 text-secondary-dark fill-secondary-dark" />
            </div>
            <h3 className="text-xl text-slate-800 font-kids">Great Value (₹250)</h3>
            <p className="text-slate-400 font-medium text-xs font-sans leading-relaxed">
              Flat pricing with no hidden charges. Rent up to 5 books at once, keep them for 30 days.
            </p>
          </div>

          <div className="card-hug bg-white p-6 text-left space-y-3">
            <div className="bg-accent bg-opacity-20 w-12 h-12 rounded-2xl flex items-center justify-center border border-accent-light shadow-sm">
              <Award className="w-6 h-6 text-accent-dark fill-accent-dark" />
            </div>
            <h3 className="text-xl text-slate-800 font-kids">Reading History</h3>
            <p className="text-slate-400 font-medium text-xs font-sans leading-relaxed">
              Track borrowed books, logs, and completion status. Helps kids stay motivated and keep learning.
            </p>
          </div>

        </div>

        {/* Footer CTA */}
        <div className="text-center pt-6">
          <Link to="/register" className="kids-btn-primary inline-flex items-center gap-2 px-8 py-4 text-xl">
            Create Your Account Now <ArrowRight className="w-5 h-5 stroke-[2.5]" />
          </Link>
        </div>

      </div>
    </div>
  );
};

export default About;
