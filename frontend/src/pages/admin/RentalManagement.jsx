import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Calendar, User, Clock, AlertTriangle, CheckCircle, RotateCcw, XCircle, ChevronRight, ChevronDown, MapPin, Phone } from 'lucide-react';

const RentalManagement = () => {
  const { api } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'rentals';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [rentals, setRentals] = useState([]);
  const [rentalFilter, setRentalFilter] = useState('all');
  const [expandedUsers, setExpandedUsers] = useState({});
  const [orders, setOrders] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [editingOrderDates, setEditingOrderDates] = useState({});

  // Rejection modal state
  const [rejectingRequest, setRejectingRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rentalsRes, ordersRes, returnsRes] = await Promise.all([
        api.get('/rentals'),
        api.get('/orders'),
        api.get('/admin/returns')
      ]);
      setRentals(rentalsRes.data);
      setOrders(ordersRes.data);
      setReturnRequests(returnsRes.data);
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update tab state when search params change (e.g. from dashboard links)
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    if (!window.confirm(`Are you sure you want to update this order status to "${newStatus}"?`)) {
      return;
    }
    setMessage('');
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setMessage(res.data.message || `Order status updated successfully!`);
      fetchData();
      setTimeout(() => setMessage(''), 4500);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update order status.');
    }
  };

  const handleConfirmReturn = async (rentalId, bookTitle, readerName) => {
    if (!window.confirm(`Confirm physical return of "${bookTitle}" from reader "${readerName}"?`)) {
      return;
    }
    setMessage('');
    try {
      const res = await api.post(`/admin/returns/${rentalId}/confirm`);
      setMessage(res.data.message || 'Book return confirmed and inventory updated!');
      fetchData();
      setTimeout(() => setMessage(''), 4500);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to confirm return.');
    }
  };

  const handleRejectReturn = async () => {
    if (!rejectionReason.trim()) {
      alert('Please enter a rejection reason.');
      return;
    }
    setMessage('');
    try {
      const res = await api.post(`/admin/returns/${rejectingRequest._id}/reject`, {
        reason: rejectionReason
      });
      setMessage(res.data.message || 'Return request rejected.');
      setRejectingRequest(null);
      setRejectionReason('');
      fetchData();
      setTimeout(() => setMessage(''), 4500);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to reject return.');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const toInputDate = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  };

  const getFallbackStartDate = (order) => {
    return order.borrowingStartDate || order.receivedAt || order.orderDate || new Date();
  };

  const getFallbackDueDate = (order) => {
    if (order.borrowingEndDate) return order.borrowingEndDate;
    const start = new Date(getFallbackStartDate(order));
    return new Date(start.getTime() + (order.rentalDuration || 30) * 86400000);
  };

  const handleStartEditDates = (order) => {
    const start = getFallbackStartDate(order);
    const due = getFallbackDueDate(order);
    setEditingOrderDates(prev => ({
      ...prev,
      [order._id]: {
        start: toInputDate(start),
        due: toInputDate(due)
      }
    }));
  };

  const handleDateChange = (orderId, field, value) => {
    setEditingOrderDates(prev => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [field]: value
      }
    }));
  };

  const handleCancelEditDates = (orderId) => {
    setEditingOrderDates(prev => {
      const copy = { ...prev };
      delete copy[orderId];
      return copy;
    });
  };

  const handleSaveDates = async (orderId) => {
    const current = editingOrderDates[orderId];
    if (!current?.start || !current?.due) {
      alert('Please enter both Start Date and Due Date.');
      return;
    }
    setMessage('');
    try {
      const res = await api.put(`/orders/${orderId}/dates`, {
        borrowingStartDate: current.start,
        borrowingEndDate: current.due
      });
      setMessage(res.data.message || 'Start and Due dates updated successfully!');
      handleCancelEditDates(orderId);
      fetchData();
      setTimeout(() => setMessage(''), 4500);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update dates.');
    }
  };

  const toggleUserExpand = (userKey) => {
    setExpandedUsers(prev => ({
      ...prev,
      [userKey]: !prev[userKey]
    }));
  };

  const filteredRentals = useMemo(() => {
    return rentals.filter(r =>
      rentalFilter === 'all'
        ? true
        : rentalFilter === 'active'
          ? r.status === 'Active'
          : r.status === 'Returned'
    );
  }, [rentals, rentalFilter]);

  const groupedRentalsByUser = useMemo(() => {
    const today = new Date();
    const groupsMap = new Map();

    for (const rental of filteredRentals) {
      const student = rental.userId || {};
      const userKey = student._id || 'deleted-user';

      if (!groupsMap.has(userKey)) {
        groupsMap.set(userKey, {
          userKey,
          name: student.name || 'Deleted User',
          phone: student.phone || 'N/A',
          email: student.email || '',
          standard: student.standard || '',
          rentals: [],
          activeCount: 0,
          returnedCount: 0,
          overdueCount: 0
        });
      }

      const group = groupsMap.get(userKey);
      group.rentals.push(rental);
      if (rental.status === 'Returned') {
        group.returnedCount += 1;
      } else {
        group.activeCount += 1;
        if (rental.dueDate && new Date(rental.dueDate) < today) {
          group.overdueCount += 1;
        }
      }
    }

    return Array.from(groupsMap.values()).sort((a, b) => {
      if (b.overdueCount !== a.overdueCount) return b.overdueCount - a.overdueCount;
      if (b.activeCount !== a.activeCount) return b.activeCount - a.activeCount;
      return a.name.localeCompare(b.name);
    });
  }, [filteredRentals]);

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-left space-y-1">
          <span className="kids-badge bg-rosePeach bg-opacity-25 text-slate-700">Rental Tracking</span>
          <h1 className="text-3xl text-slate-800 font-kids">Order & Rental Management 📋</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Process new reader orders, dispatch deliveries, and verify physical book returns.
          </p>
        </div>

        {/* Success Alert */}
        {message && (
          <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 px-4 py-3 rounded-2xl font-kids text-sm flex items-center gap-2 max-w-xl animate-bounce-slow shadow-xs">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
            <span className="font-semibold font-sans">{message}</span>
          </div>
        )}

        {/* Tab switcher (horizontally scrollable on narrow phones) */}
        <div className="flex border-b border-slate-200 gap-2 sm:gap-4 overflow-x-auto whitespace-nowrap">
          <button
            onClick={() => { setActiveTab('rentals'); setSearchParams({ tab: 'rentals' }); }}
            className={`font-kids text-sm sm:text-base pb-2 border-b-2 px-2 transition-all shrink-0 ${
              activeTab === 'rentals'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-slate-450 hover:text-slate-600'
            }`}
          >
            All Rentals 📋
          </button>
          <button
            onClick={() => { setActiveTab('orders'); setSearchParams({ tab: 'orders' }); }}
            className={`font-kids text-sm sm:text-base pb-2 border-b-2 px-2 transition-all relative shrink-0 ${
              activeTab === 'orders'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-slate-450 hover:text-slate-600'
            }`}
          >
            Order Processing 📦
            {orders.filter(o => o.status === 'ORDER_PLACED').length > 0 && (
              <span className="ml-1 bg-amber-500 text-white rounded-full text-[10px] w-4.5 h-4.5 inline-flex items-center justify-center font-bold font-sans animate-pulse">
                {orders.filter(o => o.status === 'ORDER_PLACED').length}
              </span>
            )}
          </button>
          <button
            onClick={() => { setActiveTab('returns'); setSearchParams({ tab: 'returns' }); }}
            className={`font-kids text-sm sm:text-base pb-2 border-b-2 px-2 transition-all relative shrink-0 ${
              activeTab === 'returns'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-slate-450 hover:text-slate-600'
            }`}
          >
            Return Requests ⏳
            {returnRequests.length > 0 && (
              <span className="ml-1 bg-red-500 text-white rounded-full text-[10px] w-4.5 h-4.5 inline-flex items-center justify-center font-bold font-sans animate-pulse">
                {returnRequests.length}
              </span>
            )}
          </button>
        </div>

        {/* View Loading state */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary mx-auto"></div>
            <p className="font-kids text-lg text-slate-400 mt-4">Retrieving library logs... ⏰</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* TABS CONTENT */}

            {/* TAB 1: RENTALS LIST */}
            {activeTab === 'rentals' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setRentalFilter('all')}
                      className={`px-3 py-1.5 rounded-full text-xs font-kids font-bold transition-all ${
                        rentalFilter === 'all'
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      All Books ({rentals.length})
                    </button>
                    <button
                      onClick={() => setRentalFilter('active')}
                      className={`px-3 py-1.5 rounded-full text-xs font-kids font-bold transition-all ${
                        rentalFilter === 'active'
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Active Borrows ({rentals.filter(r => r.status === 'Active').length})
                    </button>
                    <button
                      onClick={() => setRentalFilter('returned')}
                      className={`px-3 py-1.5 rounded-full text-xs font-kids font-bold transition-all ${
                        rentalFilter === 'returned'
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Returned ({rentals.filter(r => r.status === 'Returned').length})
                    </button>
                  </div>
                  <span className="text-xs text-slate-400 font-sans font-semibold">
                    Click a reader's name to expand their books list.
                  </span>
                </div>

                {groupedRentalsByUser.length === 0 ? (
                  <div className="kids-card bg-white p-12 text-center max-w-md mx-auto space-y-4 border border-slate-100">
                    <span className="text-5xl">🫙</span>
                    <h3 className="text-2xl text-slate-800 font-kids">No rentals found</h3>
                    <p className="text-slate-400 font-semibold font-sans text-sm">No records matching the selected filter.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {groupedRentalsByUser.map((group) => {
                      const isExpanded = !!expandedUsers[group.userKey];
                      const today = new Date();
                      const accentBar = group.overdueCount > 0
                        ? 'bg-red-400'
                        : group.activeCount > 0
                          ? 'bg-primary'
                          : 'bg-emerald-400';

                      return (
                        <div
                          key={group.userKey}
                          className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all"
                        >
                          {/* Clickable Collapsed User Summary Row */}
                          <button
                            type="button"
                            onClick={() => toggleUserExpand(group.userKey)}
                            aria-expanded={isExpanded}
                            className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50/80 transition-colors relative"
                          >
                            <span className={`absolute top-0 bottom-0 left-0 w-1.5 ${accentBar}`} />

                            <div className="flex items-center gap-3.5 min-w-0 pl-1">
                              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary-dark font-kids font-bold text-base flex items-center justify-center shrink-0">
                                {(group.name || '?').charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-kids text-base sm:text-lg text-slate-800 font-bold truncate">
                                  {group.name}
                                </h3>
                                <p className="text-slate-400 font-semibold font-sans text-xs flex items-center gap-1.5 mt-0.5 truncate">
                                  <Phone className="w-3 h-3 shrink-0" />
                                  <span>{group.phone}</span>
                                  {group.standard && (
                                    <>
                                      <span className="text-slate-300">•</span>
                                      <span>Class {group.standard}</span>
                                    </>
                                  )}
                                </p>
                                <div className="flex sm:hidden flex-wrap items-center gap-1 mt-1.5">
                                  {group.overdueCount > 0 && (
                                    <span className="kids-badge bg-red-50 border-red-200 text-red-700 text-[10px] px-2 py-0">
                                      {group.overdueCount} Overdue
                                    </span>
                                  )}
                                  {group.activeCount > 0 && (
                                    <span className="kids-badge bg-primary/10 border-primary/20 text-primary-dark text-[10px] px-2 py-0">
                                      {group.activeCount} Active
                                    </span>
                                  )}
                                  {group.returnedCount > 0 && (
                                    <span className="kids-badge bg-emerald-50 border-emerald-200 text-emerald-700 text-[10px] px-2 py-0">
                                      {group.returnedCount} Returned
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                              <div className="hidden sm:flex items-center gap-1.5">
                                {group.overdueCount > 0 && (
                                  <span className="kids-badge bg-red-50 border-red-200 text-red-700 text-[11px]">
                                    {group.overdueCount} Overdue
                                  </span>
                                )}
                                {group.activeCount > 0 && (
                                  <span className="kids-badge bg-primary/10 border-primary/20 text-primary-dark text-[11px]">
                                    {group.activeCount} Active
                                  </span>
                                )}
                                {group.returnedCount > 0 && (
                                  <span className="kids-badge bg-emerald-50 border-emerald-200 text-emerald-700 text-[11px]">
                                    {group.returnedCount} Returned
                                  </span>
                                )}
                              </div>
                              <span className="text-xs font-sans font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                                {group.rentals.length} {group.rentals.length === 1 ? 'book' : 'books'}
                              </span>
                              <ChevronDown
                                className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180 text-primary' : ''
                                }`}
                              />
                            </div>
                          </button>

                          {/* Expandable Books List for this User */}
                          {isExpanded && (
                            <div className="border-t border-slate-100 bg-slate-50/50 divide-y divide-slate-100 px-4 sm:px-6 py-2">
                              {group.rentals.map((rental) => {
                                const book = rental.bookId || {};
                                const due = new Date(rental.dueDate);
                                const isOverdue = rental.status === 'Active' && due < today;

                                return (
                                  <div
                                    key={rental._id}
                                    className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left"
                                  >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                      <div className="w-10 h-14 bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                                        {book.image ? (
                                          <img
                                            src={book.image}
                                            alt={book.title}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover object-top"
                                          />
                                        ) : (
                                          <BookOpen className="w-5 h-5 text-primary/70" />
                                        )}
                                      </div>

                                      <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <h4 className="font-kids text-sm sm:text-base text-slate-800 font-bold truncate max-w-md">
                                            {book.title || 'Deleted Book'}
                                          </h4>
                                          <span className={`kids-badge text-[10px] font-bold px-2 py-0.5 ${
                                            rental.status === 'Returned'
                                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                              : isOverdue
                                                ? 'bg-red-50 border-red-200 text-red-700'
                                                : 'bg-primary/10 border-primary/20 text-primary-dark'
                                          }`}>
                                            {rental.status === 'Returned' ? 'Returned' : isOverdue ? 'Overdue' : 'Active'}
                                          </span>
                                        </div>

                                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] font-sans font-semibold text-slate-500">
                                          <span>Borrowed: <strong className="text-slate-700">{formatDate(rental.borrowDate)}</strong></span>
                                          <span>Due: <strong className={isOverdue ? 'text-red-600' : 'text-slate-700'}>{formatDate(rental.dueDate)}</strong></span>
                                          {rental.status === 'Returned' && rental.returnDate && (
                                            <span>Returned: <strong className="text-emerald-700">{formatDate(rental.returnDate)}</strong></span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="shrink-0 w-full md:w-auto">
                                      {rental.status === 'Active' ? (
                                        <button
                                          onClick={() => handleConfirmReturn(rental._id, book.title, group.name)}
                                          className="kids-btn-primary w-full md:w-auto px-3.5 py-2 md:py-1.5 text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-kids shadow-xs inline-flex items-center justify-center gap-1.5"
                                        >
                                          <RotateCcw className="w-3.5 h-3.5" />
                                          Mark as Returned
                                        </button>
                                      ) : (
                                        <span className="text-[11px] text-emerald-700 font-sans font-semibold">
                                          Verified in inventory
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: ORDER PROCESSING */}
            {activeTab === 'orders' && (
              orders.length === 0 ? (
                <div className="kids-card bg-white p-12 text-center max-w-md mx-auto space-y-4 border border-slate-100">
                  <span className="text-5xl">🫙</span>
                  <h3 className="text-2xl text-slate-800 font-kids">No orders placed</h3>
                  <p className="text-slate-400 font-semibold font-sans text-sm">No book orders have been logged yet.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order._id} className="kids-card bg-white p-6 text-left border border-slate-100 flex flex-col md:flex-row md:items-stretch gap-6 relative overflow-hidden">
                      <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-primary"></div>
                      
                      {/* Left Info Column */}
                      <div className="flex-grow space-y-4 md:w-3/5">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b border-slate-100 pb-3">
                          <div>
                            <span className="text-slate-400 text-xxs font-bold uppercase font-kids">Order Reference</span>
                            <h3 className="font-kids text-xl text-slate-850 font-bold">{order.orderId}</h3>
                            <p className="text-slate-400 font-semibold font-sans text-xs">
                              Placed: {formatDate(order.orderDate)}
                            </p>
                          </div>
                          
                          <span className={`kids-badge text-xxs font-bold px-2.5 py-0.5 shrink-0 ${
                            order.status === 'ORDER_PLACED'
                              ? 'bg-blue-50 border-blue-200 text-blue-700'
                              : order.status === 'ORDER_CONFIRMED'
                                ? 'bg-purple-50 border-purple-200 text-purple-700'
                                : order.status === 'OUT_FOR_DELIVERY'
                                  ? 'bg-amber-50 border-amber-250 text-amber-700'
                                  : order.status === 'DELIVERED'
                                    ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                                    : order.status === 'BORROWED_ACTIVE'
                                      ? 'bg-emerald-50 border-emerald-250 text-emerald-800'
                                      : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}>
                            {order.status === 'ORDER_PLACED' && 'Waiting for Book Delivery'}
                            {order.status === 'ORDER_CONFIRMED' && 'Order Confirmed / Processing'}
                            {order.status === 'OUT_FOR_DELIVERY' && 'Out For Delivery'}
                            {order.status === 'DELIVERED' && 'Delivered / In Reading 📖'}
                            {order.status === 'BORROWED_ACTIVE' && 'Borrowing Active'}
                            {order.status === 'RETURNED' && 'Returned'}
                            {order.status === 'CANCELLED' && 'Cancelled'}
                          </span>
                        </div>

                        {/* Reader details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 font-sans font-semibold text-xs text-slate-400">
                          <div>
                            <span className="block text-slate-400 text-xxs uppercase font-kids">Reader Name</span>
                            <span className="text-slate-700 font-bold">{order.readerName}</span>
                          </div>
                          <div>
                            <span className="block text-slate-400 text-xxs uppercase font-kids">Contact details</span>
                            <span className="text-slate-750 flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-slate-350" /> {order.readerContact}
                            </span>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="block text-slate-400 text-xxs uppercase font-kids">Delivery Address</span>
                            <span className="text-slate-650 flex items-start gap-1 mt-0.5 leading-relaxed">
                              <MapPin className="w-3.5 h-3.5 text-slate-350 shrink-0 mt-0.5" />
                              {order.deliveryAddress}
                            </span>
                          </div>
                          {['DELIVERED', 'BORROWED_ACTIVE'].includes(order.status) && (
                            <div className="sm:col-span-2 grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                              <div>
                                <span className="block text-slate-400 text-xxs uppercase font-kids">Start Date</span>
                                <span className="text-emerald-700 font-bold">{formatDate(getFallbackStartDate(order))}</span>
                              </div>
                              <div>
                                <span className="block text-slate-400 text-xxs uppercase font-kids">Due Date</span>
                                <span className="text-emerald-700 font-bold">{formatDate(getFallbackDueDate(order))}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Books details */}
                        <div className="space-y-2">
                          <span className="text-slate-450 text-xxs font-bold uppercase font-kids">Selected Books ({order.books.length})</span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {order.books.map((b) => (
                              <div key={b._id} className="text-xs font-semibold text-slate-750 bg-slate-50 p-2.5 rounded-xl border border-slate-100/50 flex justify-between items-center">
                                <span className="truncate max-w-[150px]">📖 {b.title}</span>
                                <span className="text-[10px] text-slate-400 font-bold">Qty: {b.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right Action Column */}
                      <div className="md:w-2/5 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 flex flex-col justify-center space-y-3">
                        <span className="text-slate-400 text-xxs font-bold uppercase font-kids text-center md:text-left">Order Lifecycle Action</span>
                        
                        {order.status === 'ORDER_PLACED' && (
                          <div className="flex flex-col gap-2 w-full">
                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'ORDER_CONFIRMED')}
                              className="kids-btn-primary py-2.5 bg-primary hover:bg-primary-light font-kids text-xs"
                            >
                              Confirm Order ✅
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'CANCELLED')}
                              className="kids-btn-outline py-2 border border-red-200 text-red-500 hover:bg-red-50 font-kids text-xs"
                            >
                              Cancel Order ❌
                            </button>
                          </div>
                        )}

                        {order.status === 'ORDER_CONFIRMED' && (
                          <div className="flex flex-col gap-2 w-full">
                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'OUT_FOR_DELIVERY')}
                              className="kids-btn-primary py-2.5 bg-amber-500 hover:bg-amber-450 font-kids text-xs text-white"
                            >
                              Out For Delivery 🚚
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'CANCELLED')}
                              className="kids-btn-outline py-2 border border-red-200 text-red-500 hover:bg-red-50 font-kids text-xs"
                            >
                              Cancel Order ❌
                            </button>
                          </div>
                        )}

                        {order.status === 'OUT_FOR_DELIVERY' && (
                          <div className="flex flex-col gap-2 w-full">
                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'DELIVERED')}
                              className="kids-btn-primary py-2.5 bg-emerald-500 hover:bg-emerald-450 font-kids text-xs text-white animate-pulse"
                            >
                              Mark Delivered 📦
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'CANCELLED')}
                              className="kids-btn-outline py-2 border border-red-200 text-red-500 hover:bg-red-50 font-kids text-xs"
                            >
                              Cancel Order ❌
                            </button>
                          </div>
                        )}

                        {order.status === 'DELIVERED' && (
                          <div className="flex flex-col gap-2 w-full">
                            <div className="text-left bg-emerald-50 border border-emerald-150 p-3.5 rounded-2xl text-xs font-semibold text-emerald-800 leading-relaxed font-sans shadow-2xs">
                              <div className="flex justify-between items-start mb-1.5">
                                <span className="font-kids font-bold text-emerald-900 flex items-center gap-1">
                                  🟢 Delivered & In Reading
                                </span>
                                {!editingOrderDates[order._id] && (
                                  <button
                                    onClick={() => handleStartEditDates(order)}
                                    className="text-[11px] text-emerald-700 hover:text-emerald-900 underline font-kids font-bold flex items-center gap-1 shrink-0 ml-2"
                                  >
                                    <Calendar className="w-3 h-3" />
                                    Edit Dates
                                  </button>
                                )}
                              </div>

                              {editingOrderDates[order._id] ? (
                                <div className="space-y-2 pt-1 border-t border-emerald-200/60 mt-1.5">
                                  <div>
                                    <label className="block text-[10px] font-bold text-emerald-900 uppercase font-kids">Start Date</label>
                                    <input
                                      type="date"
                                      value={editingOrderDates[order._id].start}
                                      onChange={(e) => handleDateChange(order._id, 'start', e.target.value)}
                                      className="w-full mt-0.5 px-2 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-emerald-900 uppercase font-kids">Due Date</label>
                                    <input
                                      type="date"
                                      value={editingOrderDates[order._id].due}
                                      onChange={(e) => handleDateChange(order._id, 'due', e.target.value)}
                                      className="w-full mt-0.5 px-2 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div className="flex gap-2 pt-1">
                                    <button
                                      onClick={() => handleSaveDates(order._id)}
                                      className="kids-btn-primary flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-kids text-[11px]"
                                    >
                                      Save Dates
                                    </button>
                                    <button
                                      onClick={() => handleCancelEditDates(order._id)}
                                      className="kids-btn-outline flex-1 py-1.5 border border-slate-300 text-slate-600 font-kids text-[11px]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-0.5 text-slate-700">
                                  <div><strong>Start:</strong> {formatDate(getFallbackStartDate(order))}</div>
                                  <div><strong>Due:</strong> {formatDate(getFallbackDueDate(order))}</div>
                                </div>
                              )}
                            </div>

                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'RETURNED')}
                              className="kids-btn-primary py-2.5 bg-emerald-600 hover:bg-emerald-550 font-kids text-xs text-white flex items-center justify-center gap-1.5 shadow-xs"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Mark Order Returned 📥
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'CANCELLED')}
                              className="kids-btn-outline py-2 border border-red-200 text-red-500 hover:bg-red-50 font-kids text-xs"
                            >
                              Cancel Order ❌
                            </button>
                          </div>
                        )}

                        {order.status === 'BORROWED_ACTIVE' && (
                          <div className="flex flex-col gap-2 w-full">
                            <div className="text-left bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl text-xs font-semibold text-emerald-800 leading-relaxed font-sans shadow-2xs">
                              <div className="flex justify-between items-start mb-1.5">
                                <span className="font-kids font-bold text-emerald-900 block mb-1">🟢 Borrowing Active!</span>
                                {!editingOrderDates[order._id] && (
                                  <button
                                    onClick={() => handleStartEditDates(order)}
                                    className="text-[11px] text-emerald-700 hover:text-emerald-900 underline font-kids font-bold flex items-center gap-1 shrink-0 ml-2"
                                  >
                                    <Calendar className="w-3 h-3" />
                                    Edit Dates
                                  </button>
                                )}
                              </div>

                              {editingOrderDates[order._id] ? (
                                <div className="space-y-2 pt-1 border-t border-emerald-200/60 mt-1.5">
                                  <div>
                                    <label className="block text-[10px] font-bold text-emerald-900 uppercase font-kids">Start Date</label>
                                    <input
                                      type="date"
                                      value={editingOrderDates[order._id].start}
                                      onChange={(e) => handleDateChange(order._id, 'start', e.target.value)}
                                      className="w-full mt-0.5 px-2 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-emerald-900 uppercase font-kids">Due Date</label>
                                    <input
                                      type="date"
                                      value={editingOrderDates[order._id].due}
                                      onChange={(e) => handleDateChange(order._id, 'due', e.target.value)}
                                      className="w-full mt-0.5 px-2 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div className="flex gap-2 pt-1">
                                    <button
                                      onClick={() => handleSaveDates(order._id)}
                                      className="kids-btn-primary flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-kids text-[11px]"
                                    >
                                      Save Dates
                                    </button>
                                    <button
                                      onClick={() => handleCancelEditDates(order._id)}
                                      className="kids-btn-outline flex-1 py-1.5 border border-slate-300 text-slate-600 font-kids text-[11px]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-0.5 text-slate-700">
                                  <div><strong>Start:</strong> {formatDate(getFallbackStartDate(order))}</div>
                                  <div><strong>Due:</strong> {formatDate(getFallbackDueDate(order))}</div>
                                </div>
                              )}
                            </div>

                            <button
                              onClick={() => handleUpdateOrderStatus(order._id, 'RETURNED')}
                              className="kids-btn-primary py-2.5 bg-emerald-600 hover:bg-emerald-550 font-kids text-xs text-white flex items-center justify-center gap-1.5 shadow-xs"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Mark Order Returned 📥
                            </button>
                          </div>
                        )}

                        {['RETURNED', 'CANCELLED'].includes(order.status) && (
                          <div className="text-center md:text-left bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs font-semibold text-slate-450 font-sans">
                            No action required. Order is closed.
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* TAB 3: RETURN REQUESTS */}
            {activeTab === 'returns' && (
              returnRequests.length === 0 ? (
                <div className="kids-card bg-white p-12 text-center max-w-md mx-auto space-y-4 border border-slate-100">
                  <span className="text-5xl">🫙</span>
                  <h3 className="text-2xl text-slate-800 font-kids">No return requests</h3>
                  <p className="text-slate-400 font-semibold font-sans text-sm">There are no pending book return requests.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {returnRequests.map((rental) => {
                    const student = rental.userId || {};
                    const book = rental.bookId || {};
                    const order = rental.orderId || {};

                    return (
                      <div key={rental._id} className="kids-card bg-white p-6 text-left flex flex-col justify-between space-y-4 relative overflow-hidden border border-slate-100">
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-500 animate-pulse"></div>

                        <div className="space-y-4 flex-grow">
                          <div className="flex justify-between items-start border-b border-slate-100 pb-2 gap-2">
                            <div>
                              <span className="text-slate-400 text-xxs font-bold uppercase font-kids">Request Reference</span>
                              <h3 className="font-kids text-base text-slate-850 font-bold truncate max-w-[180px]">{rental._id}</h3>
                              <p className="text-slate-400 font-semibold font-sans text-[10px] mt-0.5">
                                Requested: {formatDate(rental.returnRequestedDate)}
                              </p>
                            </div>
                            <span className="kids-badge text-xxs font-bold px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-800 animate-pulse shrink-0">
                              Return Requested
                            </span>
                          </div>

                          {/* Reader and Book details */}
                          <div className="space-y-3 font-sans font-semibold text-xs text-slate-500">
                            <div className="flex gap-2.5 items-start">
                              <User className="w-4 h-4 text-slate-350 shrink-0 mt-0.5" />
                              <div>
                                <span className="block text-slate-400 text-xxs uppercase font-kids">Reader</span>
                                <span className="text-slate-800 font-bold">{student.name || 'Unknown Reader'}</span>
                                <span className="block text-[10px] text-slate-400 mt-0.5">Class: {student.standard || 'N/A'}</span>
                              </div>
                            </div>

                            <div className="flex gap-2.5 items-start">
                              <BookOpen className="w-4 h-4 text-slate-350 shrink-0 mt-0.5" />
                              <div>
                                <span className="block text-slate-400 text-xxs uppercase font-kids">Book (ID: {book._id})</span>
                                <span className="text-slate-800 font-bold line-clamp-1">{book.title || 'Unknown Book'}</span>
                                <span className="block text-[10px] text-slate-400 mt-0.5">Author: {book.author || 'N/A'}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2 font-sans font-semibold text-[10px] text-slate-400">
                              <div>
                                <span className="block text-slate-400 uppercase font-kids">Borrow Date</span>
                                <span className="text-slate-700">{formatDate(rental.borrowDate)}</span>
                              </div>
                              <div>
                                <span className="block text-slate-400 uppercase font-kids">Due Date</span>
                                <span className="text-slate-700">{formatDate(rental.dueDate)}</span>
                              </div>
                              {order.orderId && (
                                <div className="col-span-2">
                                  <span className="block text-slate-400 uppercase font-kids">Parent Order</span>
                                  <span className="text-slate-700 font-bold">{order.orderId}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Return actions buttons */}
                        <div className="border-t border-slate-100 pt-3 flex gap-2">
                          <button
                            onClick={() => handleConfirmReturn(rental._id, book.title, student.name)}
                            className="kids-btn-primary flex-1 py-2 bg-emerald-500 hover:bg-emerald-450 text-white font-kids text-xs"
                          >
                            Confirm Return
                          </button>
                          <button
                            onClick={() => setRejectingRequest(rental)}
                            className="kids-btn-outline flex-1 py-2 border border-red-200 text-red-500 hover:bg-red-50 font-kids text-xs"
                          >
                            Reject Return
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}

          </div>
        )}

        {/* Rejection Reason Modal */}
        {rejectingRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in animate-duration-300">
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl relative flex flex-col space-y-4 text-left">
              <h3 className="text-xl text-slate-805 font-kids border-b border-slate-100 pb-2">
                Reject Return Request ❌
              </h3>
              
              <p className="text-slate-500 font-semibold font-sans text-xs leading-relaxed">
                Provide a reason explaining why the book return request for "{rejectingRequest.bookId?.title}" is being rejected. The reader will receive a notification.
              </p>

              <div className="space-y-1">
                <label className="block font-kids text-slate-700 font-bold text-xs">
                  Rejection Reason
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="kids-input h-20 text-xs font-semibold py-2 px-3 leading-relaxed"
                  placeholder="Enter detailed rejection reason (e.g. book damaged, incorrect book returned)..."
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleRejectReturn}
                  className="kids-btn-primary flex-1 py-2.5 bg-red-500 hover:bg-red-450 text-white font-kids text-xs"
                >
                  Submit Rejection
                </button>
                <button
                  onClick={() => {
                    setRejectingRequest(null);
                    setRejectionReason('');
                  }}
                  className="kids-btn-outline flex-1 py-2.5 border border-slate-200 text-slate-500 font-kids text-xs"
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

export default RentalManagement;
