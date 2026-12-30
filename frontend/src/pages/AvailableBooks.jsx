import { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, BookOpen, AlertCircle, CheckCircle, ChevronDown, Lock, X } from 'lucide-react';
import BookTileCover from '../components/BookTileCover';

const PLAN_CONFIG = {
  '₹100 Plan': { limit: 2, price: 100 },
  '₹150 Plan': { limit: 3, price: 150 },
  '₹200 Plan': { limit: 2, price: 200 },
  '₹250 Plan': { limit: 5, price: 250 },
  '₹400 Plan': { limit: 10, price: 400 }
};

const CATEGORIES_LIST = [
  'Adventure',
  'Alphabet & Counting Books',
  'Animal & Nature Books',
  'Animals',
  'Bedtime Stories',
  'Biography',
  'Classic Tales & Folk Stories',
  'Comic',
  'Emotion & Social Skills Books',
  'Encyclopedia',
  'Fairy Tales',
  'Fantasy',
  'Fiction',
  'Folktales',
  'History',
  'Moral Science',
  'Mystery',
  'Mythology',
  'National Geographic',
  'National geography',
  'Nature',
  'Non-Fiction',
  'Rhyming & Repetitive Books',
  'Sci-Fi',
  'Science',
  'Silly & Funny Books',
  'Technology'
];

const AGE_GROUPS_LIST = ['3-5 years', '6-8 years', '9-12 years', 'Teens'];

const AvailableBooks = () => {
  const { api, user, isAdmin } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [ageGroup, setAgeGroup] = useState('');

  // Book Selection States
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [address, setAddress] = useState(user?.address || '');
  const [submitting, setSubmitting] = useState(false);

  // Guest Login Prompt Modal State
  const [loginPromptBook, setLoginPromptBook] = useState(null);

  // Notifications
  const [toastMsg, setToastMsg] = useState(null);
  const [toastType, setToastType] = useState('success');

  const isFirstLoadRef = useRef(true);

  const userPlan = user?.plan || '₹250 Plan';
  const { limit: planLimit, price: planPrice } = PLAN_CONFIG[userPlan] || PLAN_CONFIG['₹250 Plan'];

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/available-books', {
        params: { search, category, ageGroup }
      });
      setBooks(res.data);
    } catch (err) {
      console.error('Error fetching available books', err);
    } finally {
      setLoading(false);
    }
  }, [api, search, category, ageGroup]);

  useEffect(() => {
    // Load immediately on initial mount / filter changes; debounce only typing in search
    if (isFirstLoadRef.current) {
      isFirstLoadRef.current = false;
      fetchBooks();
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      fetchBooks();
    }, search ? 250 : 0);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchBooks, search]);

  const showToast = (message, type) => {
    setToastMsg(message);
    setToastType(type);
    setTimeout(() => {
      setToastMsg(null);
    }, 4500);
  };

  const handleSelectBook = (book) => {
    if (!user) {
      setLoginPromptBook(book);
      return;
    }

    if (isAdmin) {
      showToast('Switch to a reader account to rent books.', 'error');
      return;
    }

    if (selectedBooks.some(b => b._id === book._id)) {
      setSelectedBooks(prev => prev.filter(b => b._id !== book._id));
    } else {
      if (selectedBooks.length >= planLimit) {
        showToast(`You can select up to ${planLimit} books per set under the ${userPlan}.`, 'error');
        return;
      }
      setSelectedBooks(prev => [...prev, book]);
    }
  };

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      showToast('Delivery address is required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        bookIds: selectedBooks.map(b => b._id),
        deliveryAddress: address
      });

      showToast(res.data.message || 'Order placed successfully! 🎉', 'success');
      setSelectedBooks([]);
      setShowCheckout(false);
      fetchBooks();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to place order.';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-6 sm:py-10 px-4 sm:px-6 lg:px-8 pb-36 sm:pb-28">
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-7">

        {/* Title */}
        <div className="text-center space-y-1.5 sm:space-y-2">
          <span className="kids-badge bg-secondary bg-opacity-15 text-secondary-dark">Explore Stories</span>
          <h1 className="text-2xl sm:text-4xl text-slate-800 font-kids">Available Books in Library</h1>
          <p className="text-slate-500 font-semibold font-sans text-xs sm:text-sm max-w-2xl mx-auto">
            {user
              ? `Select up to ${planLimit} books per set. You can also order another set anytime while borrowing a current set.`
              : 'Browse our complete collection freely! Log in or create an account when you are ready to rent.'}
          </p>
        </div>

        {/* Guest Notice Banner */}
        {!user && (
          <div className="bg-sky-50/80 border border-sky-200/80 rounded-2xl px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Lock className="w-4 h-4 text-primary shrink-0" />
              <p className="font-sans text-xs sm:text-sm font-semibold">
                You are browsing as a guest. Log in or sign up to select and rent books.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/login"
                state={{ from: '/books' }}
                className="kids-btn-primary px-4 py-2 text-xs flex-1 sm:flex-none"
              >
                Log In
              </Link>
              <Link
                to="/register"
                state={{ from: '/books' }}
                className="kids-btn-outline px-4 py-2 text-xs flex-1 sm:flex-none"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}

        {/* Floating toast notification */}
        {toastMsg && (
          <div className="fixed bottom-24 right-5 z-50 max-w-sm">
            <div className={`rounded-2xl p-4 border ${toastType === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-lg'
              : 'bg-red-50 border-red-200 text-red-800 shadow-lg'
              } flex items-start gap-3`}>
              {toastType === 'success'
                ? <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                : <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              }
              <div>
                <h4 className="font-kids text-sm font-bold">
                  {toastType === 'success' ? 'Success' : 'Oops!'}
                </h4>
                <p className="font-sans font-semibold text-xs mt-0.5">{toastMsg}</p>
              </div>
            </div>
          </div>
        )}

        {/* Search & Filter Panel */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center border border-slate-200/80 shadow-sm">

          {/* Search Input */}
          <div className="relative md:col-span-6">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 pointer-events-none">
              <Search className="w-5 h-5 stroke-[2.2]" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author, or keyword..."
              className="kids-input kids-input-with-icon pr-4 py-2.5 text-sm"
            />
          </div>

          {/* Category Filter */}
          <div className="relative md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="kids-input appearance-none bg-white font-sans font-semibold text-sm pl-4 pr-10 py-2.5 cursor-pointer"
            >
              <option value="">All Categories</option>
              {CATEGORIES_LIST.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Age Group Filter */}
          <div className="relative md:col-span-3">
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="kids-input appearance-none bg-white font-sans font-semibold text-sm pl-4 pr-10 py-2.5 cursor-pointer"
            >
              <option value="">All Ages</option>
              {AGE_GROUPS_LIST.map((age) => (
                <option key={age} value={age}>{age}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

        </div>

        {/* Result Count Bar (clean editorial header like collection view) */}
        {!loading && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="font-sans text-xs font-bold uppercase tracking-wider text-slate-500">
              <span className="text-slate-900 text-base font-kids mr-1">{books.length}</span>
              {books.length === 1 ? 'result' : 'results'}
            </p>
            {(search || category || ageGroup) && (
              <button
                onClick={() => { setSearch(''); setCategory(''); setAgeGroup(''); }}
                className="text-xs font-kids font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Books Grid — frameless rounded box tiles (2 cols phone, 3 tablet, 4 laptop) */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-9">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2.5 animate-pulse">
                <div className="aspect-[2/3] rounded-xl bg-slate-200/80" />
                <div className="space-y-1.5">
                  <div className="h-3.5 bg-slate-200 rounded w-5/6" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-8 bg-slate-100 rounded-lg mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 sm:p-12 text-center max-w-md mx-auto space-y-4 border border-slate-200/80 shadow-sm">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-xl sm:text-2xl text-slate-800 font-kids">No books found!</h3>
            <p className="text-slate-500 font-semibold font-sans text-xs sm:text-sm">
              We couldn't find any available books matching your search. Try changing the filters!
            </p>
            <button
              onClick={() => { setSearch(''); setCategory(''); setAgeGroup(''); }}
              className="kids-btn-outline text-sm py-2.5"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10">
            {books.map((book) => {
              const isSelected = selectedBooks.some(b => b._id === book._id);
              return (
                <article
                  key={book._id}
                  onClick={() => handleSelectBook(book)}
                  className="group cursor-pointer flex flex-col text-left"
                >
                  {/* Rounded Full-Bleed Cover Tile */}
                  <BookTileCover book={book} isSelected={isSelected} />

                  {/* Clean Minimal Details Directly Under the Tile */}
                  <div className="pt-2.5 sm:pt-3 flex flex-col flex-grow justify-between gap-2">
                    <div className="space-y-0.5 sm:space-y-1">
                      <h3
                        className="font-sans text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 leading-snug"
                        title={book.title}
                      >
                        {book.title}
                      </h3>
                      <p className="font-sans text-[11px] font-medium text-slate-500 line-clamp-1" title={book.author}>
                        {book.author}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-[11px] font-sans font-bold">
                        <span className="text-slate-800">{book.availableCopies} avail</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500 font-semibold">{book.ageGroup}</span>
                      </div>
                    </div>

                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectBook(book);
                        }}
                        className={`w-full py-2 sm:py-1.5 px-3 rounded-lg font-kids text-xs font-semibold transition-colors mt-1 ${
                          !user
                            ? 'bg-primary/90 hover:bg-primary text-white'
                            : isSelected
                              ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                              : 'bg-primary hover:bg-primary-dark text-white'
                        }`}
                      >
                        {!user ? 'Login to Rent' : isSelected ? 'Selected' : 'Select Book'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

      </div>

      {/* Login Required Modal for Guests */}
      {loginPromptBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm"
          onClick={() => setLoginPromptBook(null)}
        >
          <div
            className="bg-white rounded-3xl p-5 sm:p-7 max-w-sm w-full border border-slate-100 shadow-2xl relative flex flex-col space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLoginPromptBook(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-24 mx-auto">
              <BookTileCover book={loginPromptBook} />
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary-dark font-kids text-xs font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>Login Required</span>
              </div>
              <h3 className="text-xl text-slate-800 font-kids line-clamp-2">
                {loginPromptBook.title}
              </h3>
              <p className="text-slate-500 font-sans font-semibold text-xs leading-relaxed">
                Please log in or create an account to rent this book and build your reading set.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link
                to="/login"
                state={{ from: '/books' }}
                className="kids-btn-primary flex-1 py-2.5 text-sm"
              >
                Log In
              </Link>
              <Link
                to="/register"
                state={{ from: '/books' }}
                className="kids-btn-outline flex-1 py-2.5 text-sm"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Floating Checkout Bag */}
      {user && !isAdmin && selectedBooks.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-2xl py-3 px-4 sm:px-6 z-40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0">
            <span className="text-xl sm:text-2xl shrink-0">🎒</span>
            <div className="min-w-0">
              <h4 className="font-kids text-slate-800 font-bold text-xs sm:text-sm">
                Book Bag ({selectedBooks.length} / {planLimit} selected)
              </h4>
              <p className="text-slate-500 text-[11px] sm:text-xs font-semibold truncate max-w-xl">
                {selectedBooks.map(b => b.title).join(', ')}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setAddress(user?.address || '');
              setShowCheckout(true);
            }}
            className="kids-btn-primary bg-primary hover:bg-primary-dark px-5 py-2.5 font-kids text-xs sm:text-sm shrink-0 w-full sm:w-auto"
          >
            Borrow / Place Order →
          </button>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-5 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-100 shadow-2xl relative flex flex-col space-y-4 sm:space-y-5 text-left">
            <h3 className="text-2xl text-slate-800 font-kids border-b border-slate-100 pb-3">
              Review Your Rental Order
            </h3>

            {/* Book List */}
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {selectedBooks.map(book => (
                <div key={book._id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 gap-2">
                  <span className="font-sans text-xs text-slate-700 font-bold truncate">{book.title}</span>
                  <span className="text-[11px] text-slate-400 font-semibold font-sans shrink-0">by {book.author}</span>
                </div>
              ))}
            </div>

            {/* Pricing Info */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex justify-between items-center text-emerald-800">
              <div>
                <span className="block font-kids font-bold text-[10px] uppercase tracking-wide">{userPlan}</span>
                <span className="font-kids font-bold text-base">₹{planPrice} Flat Price</span>
              </div>
              <div className="text-right">
                <span className="block font-kids font-bold text-[10px] uppercase tracking-wide">Rental Duration</span>
                <span className="font-kids font-bold text-base">30 Days</span>
              </div>
            </div>

            <p className="text-[11px] font-sans font-semibold text-slate-500 bg-sky-50 border border-sky-100 rounded-xl px-3.5 py-2.5">
              Already borrowing a set? No problem — this order will be tracked as a separate set with its own delivery and due date.
            </p>

            {/* Address Field */}
            <div className="space-y-2">
              <label className="block font-kids text-slate-700 font-bold text-sm">
                Confirm Delivery Address
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="kids-input h-20 text-xs font-semibold py-2.5 px-3.5 leading-relaxed"
                placeholder="Enter your complete delivery address..."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handlePlaceOrder}
                disabled={submitting}
                className="kids-btn-primary flex-1 py-3 bg-primary hover:bg-primary-dark font-kids text-xs disabled:opacity-60"
              >
                {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
              </button>
              <button
                onClick={() => setShowCheckout(false)}
                disabled={submitting}
                className="kids-btn-outline flex-1 py-3 border border-slate-200 text-slate-500 font-kids text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailableBooks;
