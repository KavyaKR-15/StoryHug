import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Calendar, Clock, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';

const MyRentals = () => {
  const { api } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [confirmOrder, setConfirmOrder] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rentalsRes, ordersRes] = await Promise.all([
        api.get('/rentals'),
        api.get('/orders')
      ]);
      setRentals(rentalsRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error('Error fetching rentals and orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReturnRequest = async (rentalId, title) => {
    if (!window.confirm(`Request return for book "${title}"?`)) {
      return;
    }
    try {
      const res = await api.put(`/return/${rentalId}`);
      setMessage(res.data.message || `Return request sent for "${title}"!`);
      fetchData();
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      console.error('Error requesting return', err);
      alert(err.response?.data?.message || 'Failed to submit return request.');
    }
  };

  const handleConfirmReceipt = async () => {
    if (!confirmOrder) return;
    try {
      const res = await api.post(`/orders/${confirmOrder._id}/confirm-receipt`);
      setMessage(res.data.message || 'Receipt confirmed and borrowing activated! 🎉');
      setConfirmOrder(null);
      fetchData();
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to confirm receipt.');
    }
  };

  const activeRentals = rentals.filter((r) => r.status === 'Active');
  const activeOrders = orders.filter((o) => ['ORDER_PLACED', 'ORDER_CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(o.status));

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getDaysRemaining = (dueDateStr) => {
    const today = new Date();
    const due = new Date(dueDateStr);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <span className="kids-badge bg-secondary bg-opacity-15 text-secondary-dark">My Bookshelf</span>
          <h1 className="text-4xl text-slate-800 font-kids">My Borrowed Books & Orders 📚</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Track your book deliveries and manage your active borrowed books here.
          </p>
        </div>

        {/* Success alert */}
        {message && (
          <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 px-5 py-4 rounded-2xl font-kids text-sm flex items-center gap-2 max-w-xl mx-auto shadow-sm animate-bounce-slow">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span className="font-semibold font-sans">{message}</span>
          </div>
        )}

        {/* Shelf Display */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary mx-auto"></div>
            <p className="font-kids text-lg text-slate-400 mt-4">Organizing your bookshelf... ⏰</p>
          </div>
        ) : activeRentals.length === 0 && activeOrders.length === 0 ? (
          <div className="card-hug bg-white p-12 text-center max-w-md mx-auto space-y-5 border border-slate-100/60">
            <span className="text-6xl animate-bounce-slow inline-block">🫙</span>
            <h3 className="text-2xl text-slate-800 font-kids">Your shelf is empty!</h3>
            <p className="text-slate-400 font-semibold font-sans text-sm leading-relaxed">
              You don't have any books borrowed or pending delivery orders right now.
            </p>
            <Link to="/books" className="kids-btn-primary block">
              Find Books 📚
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* Orders Section */}
            {activeOrders.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl text-slate-800 font-kids text-left">My Book Orders 📦</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeOrders.map((order) => (
                    <div key={order._id} className="card-hug bg-white p-5 text-left border border-slate-100/60 flex flex-col justify-between space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary"></div>
                      
                      <div className="flex justify-between items-start border-b border-slate-100 pb-2 gap-2">
                        <div>
                          <span className="text-slate-450 text-[10px] font-bold uppercase font-kids">Order ID</span>
                          <h3 className="font-kids text-base text-slate-800 font-bold">{order.orderId}</h3>
                          <p className="text-slate-400 font-semibold font-sans text-[10px]">
                            Date: {formatDate(order.orderDate)}
                          </p>
                        </div>
                        
                        <span className={`kids-badge text-xxs font-bold px-2 py-0.5 shrink-0 ${
                          order.status === 'ORDER_PLACED'
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : order.status === 'ORDER_CONFIRMED'
                              ? 'bg-purple-50 border-purple-200 text-purple-700'
                              : order.status === 'OUT_FOR_DELIVERY'
                                ? 'bg-amber-50 border-amber-250 text-amber-700'
                                : 'bg-emerald-50 border-emerald-250 text-emerald-700 animate-pulse'
                        }`}>
                          {order.status === 'ORDER_PLACED' && 'Waiting for Book Delivery'}
                          {order.status === 'ORDER_CONFIRMED' && 'Order Confirmed'}
                          {order.status === 'OUT_FOR_DELIVERY' && 'Out for Delivery 🚚'}
                          {order.status === 'DELIVERED' && 'Delivered 📦'}
                        </span>
                      </div>

                      <div className="space-y-2 flex-grow">
                        <span className="text-slate-450 text-[10px] font-bold uppercase font-kids">Books ordered ({order.books.length})</span>
                        <div className="space-y-1">
                          {order.books.map((b) => (
                            <div key={b._id} className="text-xs font-semibold text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100/50 truncate">
                              📖 {b.title}
                            </div>
                          ))}
                        </div>
                      </div>

                      {order.status === 'DELIVERED' && (
                        <div className="pt-2">
                          <button
                            onClick={() => setConfirmOrder(order)}
                            className="kids-btn-primary w-full py-2 bg-emerald-500 hover:bg-emerald-450 text-white font-kids text-xs shrink-0 shadow-xs"
                          >
                            I Received My Books ✨
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Shelf Section */}
            {activeRentals.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl text-slate-800 font-kids text-left">My Active Bookshelf 📖</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {activeRentals.map((rental) => {
                    const book = rental.bookId || {};
                    const daysLeft = getDaysRemaining(rental.dueDate);
                    const isOverdue = daysLeft <= 0;

                    return (
                      <div key={rental._id} className="card-hug bg-white p-6 text-left flex flex-col justify-between space-y-6 relative overflow-hidden border border-slate-100/60">
                        
                        {isOverdue && (
                          <div className="absolute top-0 left-0 right-0 h-2 bg-destructive"></div>
                        )}

                        <div className="flex gap-4">
                          <div className="w-24 h-32 border border-slate-200/50 rounded-2xl bg-indigo-50/30 flex items-center justify-center text-slate-700 shrink-0 overflow-hidden shadow-xs">
                            {book.image ? (
                              <img src={book.image} alt={book.title} className="w-full h-full object-cover" />
                            ) : (
                              <BookOpen className="w-8 h-8 stroke-[2] text-primary" />
                            )}
                          </div>

                          <div className="space-y-1.5 flex-grow">
                            <span className="kids-badge text-xxs font-bold px-2 py-0.5 bg-slate-50 text-slate-400">
                              {book.category}
                            </span>
                            <h3 className="text-xl text-slate-800 line-clamp-1 leading-snug font-kids" title={book.title}>
                              {book.title}
                            </h3>
                            <p className="text-slate-400 font-bold font-sans text-xs">
                              Author: {book.author}
                            </p>

                            <div className="pt-2 space-y-1 text-xs font-semibold font-sans text-slate-450">
                              <div className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                <span>Borrowed: {formatDate(rental.borrowDate)}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                <span>Return Date: {formatDate(rental.dueDate)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {rental.returnStatus === 'RETURN_REJECTED' && (
                          <div className="bg-red-50 border border-red-100 rounded-2xl p-3 text-xs font-sans text-red-800 font-semibold leading-relaxed">
                            ⚠️ Rejection Reason: {rental.returnRejectionReason || 'No reason provided'}
                          </div>
                        )}

                        <div className="border-t border-slate-100 pt-4 flex justify-between items-center gap-2">
                          {isOverdue ? (
                            <div className="flex items-center gap-1 text-destructive font-kids text-xs font-bold bg-red-50 px-2.5 py-1 border border-red-100 rounded-full">
                              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
                              <span>Overdue! ⏰</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-emerald-600 font-kids text-xs font-bold bg-emerald-50 px-2.5 py-1 border border-emerald-100 rounded-full">
                              <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span>{daysLeft} days remaining</span>
                            </div>
                          )}

                          {rental.returnStatus === 'RETURN_REQUESTED' ? (
                            <div className="font-kids text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-3 py-1.5 rounded-full shadow-inner animate-pulse">
                              ⌛ Return Request Sent
                            </div>
                          ) : (
                            <button
                              onClick={() => handleReturnRequest(rental._id, book.title)}
                              className="kids-btn-outline px-4 py-2 text-xs flex items-center gap-1.5 border border-slate-200 hover:border-indigo-400 transition-all font-kids"
                            >
                              <RotateCcw className="w-3.5 h-3.5 stroke-[2]" />
                              {rental.returnStatus === 'RETURN_REJECTED' ? 'Request Return Again' : 'Request Book Return'}
                            </button>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
          </div>
        )}

        {/* Receipt Confirmation Modal */}
        {confirmOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in animate-duration-300">
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl relative flex flex-col items-center text-center space-y-6">
              <div className="bg-emerald-50 p-5 rounded-full shadow-inner animate-bounce-slow text-3xl">
                📚
              </div>
              
              <div className="space-y-3">
                <h3 className="text-2xl text-slate-800 font-kids">Did you receive your books? 🎒</h3>
                <p className="text-slate-500 font-semibold font-sans text-sm leading-relaxed">
                  Please confirm that you have received all the books in good condition.
                </p>
                <div className="inline-block bg-slate-50 border border-slate-100 rounded-2xl px-4 py-1.5 font-kids text-xs text-slate-600 font-bold max-w-xs truncate shadow-xs">
                  Order ID: {confirmOrder.orderId}
                </div>
              </div>

              <div className="flex gap-3 w-full pt-2">
                <button
                  onClick={handleConfirmReceipt}
                  className="kids-btn-primary flex-1 py-3 bg-emerald-500 hover:bg-emerald-450 text-white font-kids text-xs"
                >
                  Yes, I Received My Books 🎉
                </button>
                <button
                  onClick={() => setConfirmOrder(null)}
                  className="kids-btn-outline flex-1 py-3 border border-slate-200 text-slate-500 font-kids text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MyRentals;
