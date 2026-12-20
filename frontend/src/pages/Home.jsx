import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, BookOpen, UserPlus, RefreshCw, ArrowRight } from 'lucide-react';
import heroImg from '../assets/hero-CVjygeXW.jpg';

const Home = () => {
  return (
    <div className="kids-clouds-pattern min-h-screen pb-16 flex flex-col justify-between">
      
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Value Prop & CTAs */}
          <div className="lg:col-span-6 text-left flex flex-col items-start space-y-6">
            
            {/* Playful Alert Badge */}
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-primary bg-opacity-15 rounded-full font-kids text-sm text-primary-dark font-extrabold border border-primary-light/20">
              <Sparkles className="w-4 h-4 text-primary-dark animate-pulse" />
              <span>A hug for every little reader</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6.5xl text-slate-800 font-extrabold leading-tight">
              Rent magical storybooks <br />
              for your children.
            </h1>

            {/* Prominent Value Prop Card: "₹250 / 5 books / 30 days" */}
            <div className="card-hug w-full bg-white p-6 flex flex-col justify-center border-l-8 border-l-secondary text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <BookOpen className="w-32 h-32 text-slate-900" />
              </div>
              <div className="text-slate-400 font-kids text-xs uppercase tracking-wider">The StoryHug Package</div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-1">
                <span className="text-4xl font-kids text-slate-800 font-extrabold">₹250</span>
                <span className="text-slate-400 font-sans font-bold text-lg">/</span>
                <span className="text-2xl font-kids text-primary">5 books</span>
                <span className="text-slate-400 font-sans font-bold text-lg">/</span>
                <span className="text-lg font-kids text-slate-500">30 days</span>
              </div>
              <p className="text-slate-500 font-sans text-xs font-semibold mt-2 max-w-md leading-relaxed">
                Borrow up to 5 books at a time under this package. No hidden fees. Cancel or repeat anytime.
              </p>
            </div>

            {/* Call to Actions */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/register" className="kids-btn-primary px-8 py-4 text-lg bg-primary hover:bg-primary-light">
                Start Reading 📚
              </Link>
              <Link to="/login" className="kids-btn-outline px-8 py-4 text-lg bg-white border border-slate-200">
                Browse Books
              </Link>
            </div>

          </div>

          {/* Right Column: Floating Illustration */}
          <div className="lg:col-span-6 flex justify-center w-full">
            <div className="relative w-full max-w-lg p-2 bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100/60 animate-float">
              
              {/* Kids reading cartoon illustration */}
              <img 
                src={heroImg} 
                alt="Kids reading cartoon illustration" 
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto bg-slate-50/50 rounded-2xl object-cover" 
              />
            </div>
          </div>

        </div>
      </div>

      {/* 3-Step "How it works" Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <h2 className="text-3xl md:text-4xl text-slate-800 text-center mb-12 flex justify-center items-center gap-2 font-kids">
          How the magic works <Sparkles className="w-7 h-7 text-secondary animate-spin" style={{ animationDuration: '4s' }} />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Step 1 */}
          <div className="card-hug bg-white p-8 text-center flex flex-col items-center space-y-4">
            <div className="bg-primary bg-opacity-10 p-4 rounded-3xl shadow-sm">
              <UserPlus className="w-8 h-8 text-primary stroke-[2.5]" />
            </div>
            <h3 className="text-2xl text-slate-800 font-kids">1. Sign Up</h3>
            <p className="text-slate-500 font-semibold font-sans text-sm">
              Tell us your child's name, age, address, and class standard.
            </p>
          </div>

          {/* Step 2 */}
          <div className="card-hug bg-white p-8 text-center flex flex-col items-center space-y-4">
            <div className="bg-secondary bg-opacity-10 p-4 rounded-3xl shadow-sm">
              <BookOpen className="w-8 h-8 text-secondary-dark stroke-[2.5]" />
            </div>
            <h3 className="text-2xl text-slate-800 font-kids">2. Pick 5 Books</h3>
            <p className="text-slate-500 font-semibold font-sans text-sm">
              Browse our colorful catalog and grab any 5 magical books at once.
            </p>
          </div>

          {/* Step 3 */}
          <div className="card-hug bg-white p-8 text-center flex flex-col items-center space-y-4">
            <div className="bg-accent bg-opacity-15 p-4 rounded-3xl shadow-sm">
              <RefreshCw className="w-8 h-8 text-accent-dark stroke-[2.5]" />
            </div>
            <h3 className="text-2xl text-slate-800 font-kids">3. Return & Repeat</h3>
            <p className="text-slate-500 font-semibold font-sans text-sm">
              Enjoy reading for 30 days, return them, and select your next batch!
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Home;
