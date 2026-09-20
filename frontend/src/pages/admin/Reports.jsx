import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BarChart3, TrendingUp, HelpCircle, FileText, Calendar, Sparkles } from 'lucide-react';

const Reports = () => {
  const { api } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const [statsRes, historyRes] = await Promise.all([
          api.get('/dashboard-stats'),
          api.get('/history')
        ]);
        setStats(statsRes.data);
        setHistory(historyRes.data);
      } catch (err) {
        console.error('Error fetching reports data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, []);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-left space-y-1">
          <span className="kids-badge bg-rosePeach bg-opacity-20 text-slate-700">Library Reports</span>
          <h1 className="text-3xl text-slate-800 font-kids">Reading & Business Analytics 📊</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Review library membership transactions, book usage rates, and total generated revenue metrics.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary mx-auto"></div>
            <p className="font-kids text-lg text-slate-400 mt-4">Generating analytics report... ⏰</p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Business report metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Financial summary card */}
              <div className="kids-card bg-white p-6 text-left space-y-4 border border-slate-100">
                <h3 className="text-xl text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 font-kids">
                  <TrendingUp className="w-5 h-5 text-emerald-500" /> Package Revenue Summary
                </h3>
                <div className="space-y-3 font-sans font-semibold text-slate-500 text-xs">
                  <div className="flex justify-between">
                    <span>Total Subscribed Users</span>
                    <span className="text-slate-800 font-bold">{stats?.subscribedUsers || 0} readers</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Subscription Packages</span>
                    <span className="text-slate-800 font-bold">₹200 – ₹250 / cycle</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivered Rental Batches</span>
                    <span className="text-slate-800 font-bold">{stats?.orderStats?.completedOrdersCount || 0} completed</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-2 text-sm">
                    <span className="text-slate-700 font-bold">Total Generated Revenue</span>
                    <span className="text-emerald-500 font-extrabold text-lg">₹{stats?.totalRevenue}</span>
                  </div>
                </div>
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl border border-emerald-100 text-xxs font-semibold font-sans">
                  🎉 Excellent! All readers are active under the storybook rental package subscription model.
                </div>
              </div>

              {/* Inventory overview card */}
              <div className="kids-card bg-white p-6 text-left space-y-4 border border-slate-100">
                <h3 className="text-xl text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 font-kids">
                  <BarChart3 className="w-5 h-5 text-primary" /> Inventory Usage Rates
                </h3>
                <div className="space-y-3 font-sans font-semibold text-slate-500 text-xs">
                  <div className="flex justify-between">
                    <span>Unique Story Titles</span>
                    <span className="text-slate-800 font-bold">{stats?.totalBooks} titles</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Borrowed Copies</span>
                    <span className="text-slate-800 font-bold">{stats?.borrowedBooks} copies</span>
                  </div>
                  <div className="flex justify-between">
                    <span>In-Stock Available Copies</span>
                    <span className="text-slate-800 font-bold">{stats?.availableBooks} copies</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-2">
                    <span>Library Catalog Usage Rate</span>
                    <span className="text-primary font-extrabold">
                      {stats?.totalBooks > 0 
                        ? Math.round((stats.borrowedBooks / (stats.borrowedBooks + stats.availableBooks)) * 100) 
                        : 0}% borrowed
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Reading Transactions List */}
            <div className="kids-card bg-white overflow-hidden text-left border border-slate-100">
              <div className="bg-primary bg-opacity-5 border-b border-slate-100 p-4 font-kids text-base text-slate-700 flex items-center gap-2">
                <FileText className="w-5 h-5" /> Recent Activity Audit Trail ({history.length} operations)
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 font-sans font-semibold text-slate-500 text-sm">
                  <thead className="bg-slate-50 font-kids text-slate-600 text-xxs border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3">Student Name</th>
                      <th className="px-6 py-3">Book Title</th>
                      <th className="px-6 py-3">Action Type</th>
                      <th className="px-6 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {history.slice(0, 15).map((log) => (
                      <tr key={log._id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3 font-kids text-slate-800">{log.userId?.name || 'Deleted Reader'}</td>
                        <td className="px-6 py-3 text-slate-600">{log.bookId?.title || 'Deleted Book'}</td>
                        <td className="px-6 py-3">
                          <span className={`kids-badge text-xxs px-2 py-0.5 border ${
                            log.action === 'Borrowed' 
                              ? 'bg-primary bg-opacity-10 border-primary-light text-primary-dark' 
                              : 'bg-emerald-50 border-emerald-100 text-emerald-700'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-300" />
                            {formatDate(log.date)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {history.length > 15 && (
                <div className="bg-slate-50 p-3 text-center border-t border-slate-100 text-xs text-slate-400 font-semibold font-sans">
                  Showing the 15 most recent library actions.
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Reports;
