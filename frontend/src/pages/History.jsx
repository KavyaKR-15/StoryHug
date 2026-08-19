import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Calendar, Bookmark } from 'lucide-react';

const History = () => {
  const { api } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/history');
        setHistory(res.data);
      } catch (err) {
        console.error('Error fetching history logs', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <span className="kids-badge bg-lavender bg-opacity-20 text-slate-700">Reading Logs</span>
          <h1 className="text-4xl text-slate-800 font-kids">My Reading History 📖</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Here's a record of all the books you've checked out and returned. Keep reading to grow your history!
          </p>
        </div>

        {/* Logs Shelf */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary mx-auto"></div>
            <p className="font-kids text-lg text-slate-400 mt-4">Retrieving reading logs... ⏰</p>
          </div>
        ) : history.length === 0 ? (
          <div className="kids-card bg-white p-12 text-center max-w-md mx-auto space-y-4 border border-slate-100">
            <span className="text-5xl">📜</span>
            <h3 className="text-2xl text-slate-800 font-kids">No logs yet!</h3>
            <p className="text-slate-400 font-semibold font-sans text-sm leading-relaxed">
              Your reading logs will appear here as soon as you borrow your first storybook.
            </p>
          </div>
        ) : (
          <div className="kids-card bg-white overflow-hidden border border-slate-100">
            
            {/* Header banner */}
            <div className="bg-primary bg-opacity-5 border-b border-slate-100 p-4 font-kids text-base text-slate-700 text-left">
              📚 Log of Actions
            </div>

            <div className="divide-y divide-slate-100">
              {history.map((log) => {
                const book = log.bookId || {};
                const isBorrow = log.action === 'Borrowed';

                return (
                  <div key={log._id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left">
                    
                    <div className="flex gap-4 items-center">
                      {/* Playful book circle icon */}
                      <div className={`p-2.5 rounded-full border border-slate-100 ${
                        isBorrow ? 'bg-primary bg-opacity-10' : 'bg-emerald-50'
                      } shrink-0`}>
                        <BookOpen className={`w-5 h-5 ${isBorrow ? 'text-primary' : 'text-emerald-500'}`} />
                      </div>

                      <div className="space-y-1">
                        <span className="kids-badge text-xxs font-bold px-2 py-0 bg-slate-50 text-slate-400">
                          {book.category || 'Story'}
                        </span>
                        <h4 className="font-kids text-lg text-slate-800 leading-snug">
                          {book.title || 'Deleted Book'}
                        </h4>
                        <p className="text-slate-400 font-semibold font-sans text-xs">
                          Author: {book.author || 'Unknown'}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-start sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 pt-2 sm:pt-0 gap-2 border-slate-50">
                      {/* Action status badge */}
                      <span className={`kids-badge text-xs font-bold px-3 py-1 border ${
                        isBorrow 
                          ? 'bg-primary bg-opacity-10 border-primary-light text-primary-dark' 
                          : 'bg-emerald-50 border-emerald-100 text-emerald-700'
                      }`}>
                        {isBorrow ? '📥 Borrowed' : '📤 Returned'}
                      </span>
                      
                      {/* Timestamp */}
                      <div className="flex items-center gap-1.5 text-slate-400 font-sans font-semibold text-xs mt-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-300" />
                        <span>{formatDate(log.date)}</span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default History;
