import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Clock, AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import BookTileCover from '../components/BookTileCover';

const MyRentals = () => {
  const { api } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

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
            Track your book deliveries and view your active borrowed books here.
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-sky-50/70 border border-sky-100 rounded-2xl px-4 sm:px-5 py-3.5 text-left">
              <p className="font-sans text-xs font-semibold text-slate-600">
                Want more stories? You can order another set of books even while borrowing your current set!
              </p>
              <Link to="/books" className="kids-btn-primary px-4 py-2 text-xs inline-flex items-center justify-center gap-1.5 shrink-0 w-full sm:w-auto">
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Order Another Set
              </Link>
            </div>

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
                                : 'bg-emerald-50 border-emerald-250 text-emerald-700'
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
                        <div className="pt-1 border-t border-slate-100 text-[11px] font-sans font-semibold text-emerald-700 flex items-center gap-1.5">
                          <span>✅ Delivered by admin. Books are active on your bookshelf below.</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Shelf Section — frameless box tiles (2 cols phone, 3 tablet, 4 laptop) */}
            {activeRentals.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl sm:text-2xl text-slate-800 font-kids text-left">My Active Bookshelf</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10">
                  {activeRentals.map((rental) => {
                    const book = rental.bookId || {};
                    const daysLeft = getDaysRemaining(rental.dueDate);
                    const isOverdue = daysLeft <= 0;

                    return (
                      <article key={rental._id} className="group flex flex-col text-left">
                        <BookTileCover book={book} />

                        <div className="pt-2.5 sm:pt-3 flex flex-col gap-1.5">
                          <h3 className="font-sans text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 leading-snug" title={book.title}>
                            {book.title}
                          </h3>
                          <p className="font-sans text-[11px] font-medium text-slate-500 line-clamp-1">
                            {book.author}
                          </p>
                          <p className="font-sans text-[10px] sm:text-[11px] font-semibold text-slate-500">
                            Due: {formatDate(rental.dueDate)}
                          </p>

                          <div className="pt-0.5">
                            {isOverdue ? (
                              <span className="inline-flex items-center gap-1 text-destructive font-kids text-[11px] font-bold bg-red-50 px-2.5 py-0.5 border border-red-100 rounded-full">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                Overdue
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-kids text-[11px] font-bold bg-emerald-50 px-2.5 py-0.5 border border-emerald-100 rounded-full">
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                                {daysLeft} days left
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
            
          </div>
        )}

      </div>
    </div>
  );
};

export default MyRentals;
