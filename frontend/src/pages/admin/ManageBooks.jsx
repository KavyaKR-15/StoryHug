import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Plus, Edit2, Trash2, X, BookOpen, ChevronDown } from 'lucide-react';
import BookTileCover from '../../components/BookTileCover';

const ManageBooks = () => {
  const { api } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [ageGroup, setAgeGroup] = useState('');

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: 'Adventure',
    ageGroup: '3-5 years',
    description: '',
    image: '',
    totalCopies: 1
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const categories = [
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
  const ageGroups = ['3-5 years', '6-8 years', '9-12 years', 'Teens'];

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/books', {
        params: { search, category, ageGroup }
      });
      setBooks(res.data);
    } catch (err) {
      console.error('Error fetching admin books list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchBooks();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search, category, ageGroup]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      title: '',
      author: '',
      category: 'Adventure',
      ageGroup: '3-5 years',
      description: '',
      image: '',
      totalCopies: 1
    });
    setError('');
    setShowForm(true);
  };

  const handleOpenEdit = (book) => {
    setIsEditing(true);
    setEditingId(book._id);
    setFormData({
      title: book.title,
      author: book.author,
      category: book.category,
      ageGroup: book.ageGroup,
      description: book.description,
      image: book.image || '',
      totalCopies: book.totalCopies
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (formData.totalCopies < 0) {
      setError('Quantity cannot be negative.');
      return;
    }

    try {
      if (isEditing) {
        await api.put(`/books/${editingId}`, formData);
        setMessage('Book updated successfully!');
      } else {
        await api.post('/books', formData);
        setMessage('Book added to library successfully!');
      }
      setShowForm(false);
      fetchBooks();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      return;
    }
    setError('');
    setMessage('');

    try {
      const res = await api.delete(`/books/${id}`);
      setMessage(res.data.message || 'Book removed successfully.');
      fetchBooks();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to delete book.');
      setTimeout(() => setError(''), 4000);
    }
  };

  return (
    <div className="kids-clouds-pattern min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Title & Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-left space-y-1">
            <span className="kids-badge bg-rosePeach-light text-slate-700">Collection Admin</span>
            <h1 className="text-3xl text-slate-800 font-kids">Manage Books Catalog 📚</h1>
          </div>
          <button
            onClick={handleOpenAdd}
            className="kids-btn-primary bg-primary hover:bg-primary-light text-white flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" /> Add New Book
          </button>
        </div>

        {/* Notifications */}
        {message && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl font-kids text-sm flex items-center gap-2">
            <span>✅</span>
            <span className="font-semibold font-sans">{message}</span>
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl font-kids text-sm flex items-center gap-2">
            <span>⚠️</span>
            <span className="font-semibold font-sans">{error}</span>
          </div>
        )}

        {/* Search & Filter bar */}
        <div className="kids-card bg-white p-5 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center border border-slate-200/80">
          <div className="relative md:col-span-6">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 pointer-events-none">
              <Search className="w-5 h-5 stroke-[2.2]" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search catalog by title, author..."
              className="kids-input kids-input-with-icon pr-4 py-2.5 text-sm"
            />
          </div>
          <div className="relative md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="kids-input appearance-none bg-white font-sans font-semibold text-sm pl-4 pr-10 py-2.5 cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <div className="relative md:col-span-3">
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="kids-input appearance-none bg-white font-sans font-semibold text-sm pl-4 pr-10 py-2.5 cursor-pointer"
            >
              <option value="">All Ages</option>
              {ageGroups.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Catalog Box Tile Grid (2 cols phone, 3 tablet, 4 laptop) */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-9">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2.5 animate-pulse">
                <div className="aspect-[2/3] rounded-xl bg-slate-200/80" />
                <div className="space-y-1.5">
                  <div className="h-3.5 bg-slate-200 rounded w-5/6" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="kids-card bg-white p-8 sm:p-12 text-center max-w-md mx-auto space-y-4 border border-slate-100">
            <span className="text-5xl">📖</span>
            <h3 className="text-xl sm:text-2xl text-slate-800 font-kids">No books registered</h3>
            <p className="text-slate-400 font-semibold font-sans text-xs sm:text-sm">
              There are no books currently stored matching these filter options. Click "Add New Book" to start!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-left font-sans text-xs font-bold uppercase tracking-wider text-slate-500 px-0.5">
              <span className="text-slate-900 text-base font-kids mr-1">{books.length}</span>
              {books.length === 1 ? 'book' : 'books'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10">
              {books.map((book) => (
                <article key={book._id} className="group flex flex-col text-left">
                  <BookTileCover book={book} />

                  <div className="pt-2.5 sm:pt-3 flex flex-col flex-grow justify-between gap-2">
                    <div className="space-y-0.5">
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
                        <span className={book.availableCopies > 0 ? 'text-emerald-600' : 'text-red-500'}>
                          {book.availableCopies}/{book.totalCopies} avail
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500 font-semibold truncate">{book.ageGroup}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(book)}
                        className="flex-1 py-1.5 px-2.5 border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg font-kids text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(book._id, book.title)}
                        className="py-1.5 px-2.5 border border-red-200 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg inline-flex items-center justify-center transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Book Add/Edit Form Overlay */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900 bg-opacity-40 flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="kids-card bg-white max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-8 space-y-5 relative text-left border border-slate-100 shadow-xl">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-2xl text-slate-800 font-kids">
                {isEditing ? 'Update Book 📚' : 'Add New Book 📚'}
              </h2>
              <button 
                onClick={() => setShowForm(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Title */}
              <div className="space-y-1">
                <label className="block font-kids text-slate-600 text-sm">Book Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Harry Potter"
                  className="kids-input py-2 px-4"
                />
              </div>

              {/* Author */}
              <div className="space-y-1">
                <label className="block font-kids text-slate-600 text-sm">Author Name</label>
                <input
                  type="text"
                  name="author"
                  required
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="e.g. J.K. Rowling"
                  className="kids-input py-2 px-4"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category */}
                <div className="space-y-1">
                  <label className="block font-kids text-slate-600 text-sm">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="kids-input py-2 px-4 appearance-none font-kids"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Age Group */}
                <div className="space-y-1">
                  <label className="block font-kids text-slate-600 text-sm">Age Group</label>
                  <select
                    name="ageGroup"
                    value={formData.ageGroup}
                    onChange={handleInputChange}
                    className="kids-input py-2 px-4 appearance-none font-kids"
                  >
                    {ageGroups.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <label className="block font-kids text-slate-600 text-sm">Total Quantity (Copies)</label>
                <input
                  type="number"
                  name="totalCopies"
                  required
                  min="0"
                  value={formData.totalCopies}
                  onChange={handleInputChange}
                  placeholder="5"
                  className="kids-input py-2 px-4"
                />
              </div>

              {/* Image URL */}
              <div className="space-y-1">
                <label className="block font-kids text-slate-600 text-sm">Book Image Cover URL (Optional)</label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/cover.jpg"
                  className="kids-input py-2 px-4"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block font-kids text-slate-600 text-sm">Description</label>
                <textarea
                  name="description"
                  required
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Brief synopsis of the storyline..."
                  rows="3"
                  className="kids-input py-2 px-4"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="kids-btn-outline px-5 py-2.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="kids-btn-primary px-6 py-2.5 text-sm bg-primary hover:bg-primary-light"
                >
                  {isEditing ? 'Save Changes' : 'Add Book'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default ManageBooks;
