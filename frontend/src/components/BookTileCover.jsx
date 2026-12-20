import { useState } from 'react';
import { BookOpen, Check } from 'lucide-react';

const BookTileCover = ({ book, isSelected = false }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-slate-100 shadow-sm transition-all duration-200 ${
        isSelected
          ? 'ring-2 ring-emerald-500 ring-offset-2 shadow-md'
          : 'ring-1 ring-slate-200/70 group-hover:shadow-lg group-hover:-translate-y-0.5'
      }`}
    >
      {book?.image && !imgFailed ? (
        <img
          src={book.image}
          alt={book.title || 'Book cover'}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-b from-slate-50 to-slate-200/70 flex flex-col items-center justify-between p-4 text-center select-none">
          <div className="w-full h-1 bg-primary/70 rounded-full" />
          <div className="space-y-2 px-1">
            <BookOpen className="w-9 h-9 sm:w-10 sm:h-10 text-primary/70 stroke-[1.75] mx-auto" />
            <span className="font-kids text-xs sm:text-sm font-bold text-slate-800 line-clamp-3 leading-snug block">
              {book?.title || 'Untitled Book'}
            </span>
            {book?.author && (
              <span className="font-sans text-[10px] sm:text-[11px] font-semibold text-slate-500 line-clamp-1 block">
                {book.author}
              </span>
            )}
          </div>
          <span className="font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-slate-400 line-clamp-1">
            {book?.category || 'Storybook'}
          </span>
        </div>
      )}

      {isSelected && (
        <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md ring-2 ring-white">
          <Check className="w-4 h-4 stroke-[3]" />
        </div>
      )}
    </div>
  );
};

export default BookTileCover;
