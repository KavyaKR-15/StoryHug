import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Users, Mail, Phone, MapPin, GraduationCap, School, BookOpen, Trash2, ShieldAlert } from 'lucide-react';

const ManageUsers = () => {
  const { api } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/users');
        setUsers(res.data);
      } catch (err) {
        console.error('Error fetching admin users list', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleUpdatePlan = async (userId, newPlan) => {
    try {
      setUpdatingId(userId);
      setSuccessMsg('');
      setErrorMsg('');
      await api.put(`/users/${userId}/plan`, { plan: newPlan });
      setUsers(users.map(u => u._id === userId ? { ...u, plan: newPlan } : u));
      setSuccessMsg('Membership plan updated successfully! 🎁');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to update plan.');
      setTimeout(() => setErrorMsg(''), 4050);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userId, userName, hasBooks) => {
    const warningText = hasBooks
      ? `\nWARNING: This reader currently has active borrowed books. Removing them might leave orphaned rental records.`
      : '';
    if (window.confirm(`Are you sure you want to remove reader "${userName}"?${warningText}\n\nThis action cannot be undone.`)) {
      try {
        setSuccessMsg('');
        setErrorMsg('');
        await api.delete(`/users/${userId}`);
        setUsers(users.filter(u => u._id !== userId));
        setSuccessMsg(`Successfully removed reader "${userName}". 🗑️`);
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch (err) {
        console.error(err);
        setErrorMsg(err.response?.data?.message || 'Failed to remove reader.');
        setTimeout(() => setErrorMsg(''), 4050);
      }
    }
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-left space-y-1">
          <span className="kids-badge bg-lavender bg-opacity-15 text-slate-700">User Directory</span>
          <h1 className="text-3xl text-slate-800 font-kids">Manage Registered Readers 👦👧</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Review membership cards, update student subscription plans, or remove reader profiles.
          </p>
        </div>

        {/* Notifications */}
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-2xl font-kids text-sm flex items-center gap-2 shadow-sm animate-bounce">
            <span>🎉</span>
            <span className="font-semibold font-sans">{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl font-kids text-sm flex items-center gap-2 shadow-sm animate-pulse">
            <span>⚠️</span>
            <span className="font-semibold font-sans">{errorMsg}</span>
          </div>
        )}

        {/* Users list */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary mx-auto"></div>
            <p className="font-kids text-lg text-slate-400 mt-4">Retrieving student records... ⏰</p>
          </div>
        ) : users.length === 0 ? (
          <div className="kids-card bg-white p-12 text-center max-w-md mx-auto space-y-4 border border-slate-100">
            <span className="text-5xl">🤷</span>
            <h3 className="text-2xl text-slate-800 font-kids">No readers registered</h3>
            <p className="text-slate-400 font-semibold font-sans text-sm">
              There are no registered student user accounts in the database yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {users.map((student) => {
              const maxBooks = student.plan === '₹100 Plan' ? 2 : (student.plan === '₹150 Plan' ? 3 : (student.plan === '₹200 Plan' ? 2 : (student.plan === '₹400 Plan' ? 10 : 5)));
              return (
                <div key={student._id} className="kids-card bg-white p-6 text-left flex flex-col justify-between space-y-6 relative overflow-hidden border border-slate-100">
                  
                  {/* Visual strip */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-lavender"></div>

                  {/* Body details */}
                  <div className="space-y-4 font-sans font-semibold text-slate-500 text-sm">
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-kids text-2.5xl text-slate-800 leading-snug">{student.name}</h3>
                        <span className="text-slate-400 text-xs font-semibold">
                          Age: {student.age} Years old
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <select
                          disabled={updatingId === student._id}
                          value={student.plan || '₹250 Plan'}
                          onChange={(e) => handleUpdatePlan(student._id, e.target.value)}
                          className="bg-rosePeach bg-opacity-15 text-rosePeach-dark border border-rosePeach-light/30 rounded-xl px-2.5 py-1 text-xs font-kids font-bold focus:outline-none focus:ring-2 focus:ring-rosePeach hover:bg-opacity-25 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <option value="₹100 Plan">₹100 Plan (2 Books)</option>
                          <option value="₹150 Plan">₹150 Plan (3 Books)</option>
                          <option value="₹200 Plan">₹200 Plan (2 Books)</option>
                          <option value="₹250 Plan">₹250 Plan (5 Books)</option>
                          <option value="₹400 Plan">₹400 Plan (10 Books)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate" title={student.email}>{student.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{student.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>Class: {student.standard}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <School className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate" title={student.school}>{student.school}</span>
                      </div>
                      <div className="flex items-start gap-2 sm:col-span-2 border-t border-slate-100 pt-2">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-400 leading-normal">{student.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Borrowed books drawer display */}
                  <div className="bg-kidsWarm border border-slate-100 rounded-2xl p-4 space-y-2">
                    <div className="font-kids text-xs font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                      <BookOpen className="w-4 h-4 text-primary" />
                      <span>Borrowed Books ({student.borrowedBooks.length} / {maxBooks})</span>
                    </div>
                    {student.borrowedBooks.length === 0 ? (
                      <p className="text-slate-400 text-xs italic font-semibold">
                        No books currently borrowed.
                      </p>
                    ) : (
                      <ol className="list-decimal pl-5 text-xs text-slate-500 font-sans font-semibold space-y-1">
                        {student.borrowedBooks.map((title, idx) => (
                          <li key={idx} className="truncate" title={title}>
                            {title}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  {/* Footer actions */}
                  <div className="flex justify-between items-center border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-400 font-semibold font-sans">
                      Joined: {new Date(student.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <button
                      onClick={() => handleDeleteUser(student._id, student.name, student.borrowedBooks.length > 0)}
                      className="kids-btn-outline px-3 py-1.5 text-xs text-red-500 border border-red-200 bg-red-50/20 hover:bg-red-50 hover:text-red-650 transition-all font-kids flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Reader</span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default ManageUsers;
