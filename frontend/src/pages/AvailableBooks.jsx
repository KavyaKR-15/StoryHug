import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, BookOpen, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';

const AvailableBooks = () => {
  const { api, user } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [ageGroup, setAgeGroup] = useState('');

  // Book Selection States
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [address, setAddress] = useState(user?.address || '');

  // Notifications
  const [toastMsg, setToastMsg] = useState(null);
  const [toastType, setToastType] = useState('success');

  // Repetition Confirmation Modal State  
  const [confirmBook, setConfirmBook] = useState(null);

  const categoriesList = [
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
  const ageGroupsList = ['3-5 years', '6-8 years', '9-12 years', 'Teens'];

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
    const delayDebounceFn = setTimeout(() => {
      fetchBooks();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchBooks]);

  const handleSelectBook = (book) => {
    if (selectedBooks.some(b => b._id === book._id)) {
      setSelectedBooks(prev => prev.filter(b => b._id !== book._id));
    } else {
      if (selectedBooks.length >= 5) {
        showToast('You can select up to 5 books at a time.', 'error');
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
    }
  };

  const showToast = (message, type) => {
    setToastMsg(message);
    setToastType(type);
    setTimeout(() => {
      setToastMsg(null);
    }, 4500);
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Title */}
        <div className="text-center space-y-2">
          <span className="kids-badge bg-secondary bg-opacity-15 text-secondary-dark">Explore Stories</span>
          <h1 className="text-4xl text-slate-800 font-kids">Available Books in Library 📖</h1>
          <p className="text-slate-400 font-semibold font-sans text-sm">
            Pick your next favorite story. Click "Borrow Now" to add it to your reading shelf!
          </p>
        </div>

        {/* Floating toast notification */}
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 animate-bounce-slow max-w-sm">
            <div className={`rounded-3xl p-5 border ${toastType === 'success'
              ? 'bg-emerald-50 border-emerald-250 text-emerald-800 shadow-md'
              : 'bg-red-50 border-red-250 text-red-800 shadow-md'
              } flex items-start gap-3`}>
              {toastType === 'success'
                ? <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0" />
                : <AlertCircle className="w-6 h-6 text-red-500 shrink-0" />
              }
              <div>
                <h4 className="font-kids text-base font-bold">
                  {toastType === 'success' ? 'Hurray! 🎉' : 'Oops! ⚠️'}
                </h4>
                <p className="font-sans font-semibold text-xs mt-1">{toastMsg}</p>
              </div>
            </div>
          </div>
        )}

        {/* Custom Confirmation Modal for Repeat Borrowing */}
        {confirmBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-all duration-300 ease-out animate-fade-in">
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl relative flex flex-col items-center text-center space-y-6 transform scale-100 transition-all duration-300">

              {/* Question bubble / illustration icon */}
              <div className="bg-secondary bg-opacity-15 p-5 rounded-full shadow-inner animate-wiggle">
                <HelpCircle className="w-12 h-12 text-secondary-dark stroke-[2.5]" />
              </div>

              {/* Message */}
              <div className="space-y-3">
                <h3 className="text-2xl text-slate-800 font-kids">Read this adventure again? 📚</h3>
                <p className="text-slate-500 font-semibold font-sans text-sm leading-relaxed">
                  You have already read this book. Do you want to read it again or continue looking for new ones?
                </p>
                <div className="inline-block bg-slate-50 border border-slate-100 rounded-2xl px-4 py-2 font-kids text-sm text-slate-600 font-bold max-w-xs truncate shadow-xs">
                  📖 {confirmBook.title}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
                <button
                  onClick={() => handleBorrow(confirmBook.id, confirmBook.title, true)}
                  className="kids-btn-primary flex-1 py-3.5 text-sm bg-primary hover:bg-primary-light transition-all active:scale-[0.98]"
                >
                  Read it again ✨
                </button>
                <button
                  onClick={() => setConfirmBook(null)}
                  className="kids-btn-outline flex-1 py-3.5 text-sm bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 transition-all active:scale-[0.98]"
                >
                  Continue with new ones 🎒
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Search & Filter Panel */}
        <div className="card-hug bg-white p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center border border-slate-100/60">

          {/* Search Input */}
          <div className="relative md:col-span-6">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
              <Search className="w-5 h-5 stroke-[2.5]" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author, or keyword..."
              className="kids-input pl-12"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="kids-input appearance-none bg-white font-kids"
            >
              <option value="">All Categories 🎨</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Age Group Filter */}
          <div className="md:col-span-3">
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="kids-input appearance-none bg-white font-kids"
            >
              <option value="">All Ages 👦👧</option>
              {ageGroupsList.map((age) => (
                <option key={age} value={age}>{age}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary mx-auto"></div>
            <p className="font-kids text-lg text-slate-400 mt-4">Opening the bookshelves... ⏰</p>
          </div>
        ) : books.length === 0 ? (
          <div className="card-hug bg-white p-12 text-center max-w-md mx-auto space-y-4 border border-slate-100/60">
            <span className="text-5xl">🧐</span>
            <h3 className="text-2xl text-slate-800 font-kids">No books found!</h3>
            <p className="text-slate-400 font-semibold font-sans text-sm">
              We couldn't find any available books matching your search. Try changing the filters!
            </p>
            <button
              onClick={() => { setSearch(''); setCategory(''); setAgeGroup(''); }}
              className="kids-btn-outline"
            >
              Reset Filters 🔄
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {books.map((book) => (
              <div key={book._id} className="card-hug bg-white overflow-hidden flex flex-col justify-between border border-slate-100/60">

                {/* Book Image Cover */}
                <div className="bg-slate-50 h-60 border-b border-slate-100/60 relative flex items-center justify-center overflow-hidden">
                  {book.image ? (
                    <img
                      src={book.image}
                      alt={book.title}
                      className="w-full h-full object-contain p-2 transition-transform duration-300 hover:scale-105"
                      onError={(e) => { e.target.onerror = null; e.target.src = ''; }}
                    />
                  ) : (
                    // Playful SVG fallback cover
                    <div className="w-full h-full bg-gradient-to-br from-primary-light/10 to-accent-light/10 flex flex-col items-center justify-center p-6 text-center select-none">
                      <BookOpen className="w-14 h-14 text-primary stroke-[2] mb-3" />
                      <span className="font-kids text-lg text-slate-800 line-clamp-2 px-4 leading-tight">{book.title}</span>
                      <span className="font-sans font-semibold text-xs text-slate-400 mt-1">by {book.author}</span>
                      <div className="absolute top-3 right-3 bg-white bg-opacity-90 rounded-full px-2.5 py-1 font-kids text-xxs font-bold shadow-sm border border-slate-100/50">
                        📖 {book.category}
                      </div>
                    </div>
                  )}

                  {/* Age Group Badge */}
                  <div className="absolute bottom-3 left-3 bg-secondary text-white rounded-full px-3 py-1 font-kids text-xs font-bold shadow-sm">
                    👦 {book.ageGroup}
                  </div>
                </div>

                {/* Book Details */}
                <div className="p-6 text-left flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-xl text-slate-800 line-clamp-1 leading-snug font-kids" title={book.title}>
                      {book.title}
                    </h3>
                    <p className="text-slate-400 font-bold font-sans text-xs">
                      Author: {book.author}
                    </p>
                    <p className="text-slate-500 font-medium font-sans text-xs line-clamp-3 leading-relaxed">
                      {book.description}
                    </p>
                  </div>

                  {/* Footer copies & borrow action */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-kids font-bold text-xs text-emerald-600 bg-emerald-50 rounded-full px-3 py-1">
                      🟢 {book.availableCopies} available
                    </span>
                    <button
                      onClick={() => handleSelectBook(book)}
                      className={`kids-btn-primary px-4 py-2 text-xs transition-all ${
                        selectedBooks.some(b => b._id === book._id)
                          ? 'bg-emerald-500 hover:bg-emerald-450 text-white'
                          : 'bg-primary hover:bg-primary-light'
                      }`}
                    >
                      {selectedBooks.some(b => b._id === book._id) ? 'Selected ✅' : 'Select Book 🎒'}
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* Floating Checkout Bag */}
      {selectedBooks.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 shadow-2xl py-4 px-6 z-40 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3 text-left">
            <span className="text-3xl">🎒</span>
            <div>
              <h4 className="font-kids text-slate-800 font-bold text-sm">
                Your Book Bag ({selectedBooks.length} book{selectedBooks.length > 1 ? 's' : ''} selected)
              </h4>
              <p className="text-slate-400 text-xs font-semibold line-clamp-1 max-w-xl">
                {selectedBooks.map(b => b.title).join(', ')}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setAddress(user?.address || '');
              setShowCheckout(true);
            }}
            className="kids-btn-primary bg-primary hover:bg-primary-light px-6 py-3 font-kids text-sm shrink-0"
          >
            Borrow / Place Order ➜
          </button>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full border border-slate-100 shadow-2xl relative flex flex-col space-y-5 text-left">
            <h3 className="text-2xl text-slate-800 font-kids border-b border-slate-100 pb-3">
              Review Your Rental Order 📚
            </h3>
            
            {/* Book List */}
            <div className="space-y-2 max-h-36 overflow-y-auto pr-2">
              {selectedBooks.map(book => (
                <div key={book._id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                  <span className="font-kids text-xs text-slate-700 font-bold truncate max-w-[200px]">📖 {book.title}</span>
                  <span className="text-[10px] text-slate-400 font-bold font-sans">by {book.author}</span>
                </div>
              ))}
            </div>

            {/* Pricing Info */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex justify-between items-center text-emerald-800">
              <div>
                <span className="block font-kids font-bold text-[10px] uppercase tracking-wide">Package Price</span>
                <span className="font-kids font-bold text-base">₹250 Flat Price</span>
              </div>
              <div className="text-right">
                <span className="block font-kids font-bold text-[10px] uppercase tracking-wide">Rental Duration</span>
                <span className="font-kids font-bold text-base">30 Days</span>
              </div>
            </div>

            {/* Address Field */}
            <div className="space-y-2">
              <label className="block font-kids text-slate-700 font-bold text-sm">
                Confirm Delivery Address 📍
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="kids-input h-20 text-xs font-semibold py-2 px-3 leading-relaxed"
                placeholder="Enter your complete delivery address..."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handlePlaceOrder}
                className="kids-btn-primary flex-1 py-3 bg-primary hover:bg-primary-light font-kids text-xs"
              >
                Confirm & Place Order 🚀
              </button>
              <button
                onClick={() => setShowCheckout(false)}
                className="kids-btn-outline flex-1 py-3 border border-slate-200 text-slate-500 font-kids text-xs"
              >
                Cancel 🎒
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailableBooks;
