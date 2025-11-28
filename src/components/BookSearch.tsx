import React, { useState } from 'react';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import { BookCard } from './BookCard';
import { APIKeyStatus } from './APIKeyStatus';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BookSearchProps {
  onBookSelect: (book: any) => void;
  onSearchComplete: () => void;
}

export function BookSearch({ onBookSelect, onSearchComplete }: BookSearchProps) {
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  const searchBooks = async (searchQuery: string, startIndex = 0) => {
    if (!searchQuery.trim()) {
      setError('Please enter a search query');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4a811d38/search-books`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            query: searchQuery,
            startIndex,
            maxResults: 12,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to search books');
      }

      const data = await response.json();
      
      if (startIndex === 0) {
        setBooks(data.items || []);
      } else {
        setBooks(prev => [...prev, ...(data.items || [])]);
      }
      
      setTotalItems(data.totalItems || 0);
      setSearched(true);
      onSearchComplete();
    } catch (err: any) {
      console.error('Search error:', err);
      setError(err.message || 'Failed to search books. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchBooks(query, 0);
  };

  const loadMore = () => {
    searchBooks(query, books.length);
  };

  return (
    <div className="space-y-6">
      {/* API Key Status */}
      <APIKeyStatus />
      
      {/* Search Form */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h2 className="text-gray-900 mb-4">Search Books from Around the World</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, author, ISBN, or keywords..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Searching...
              </>
            ) : (
              <>
                <Search size={20} />
                Search Books
              </>
            )}
          </button>
        </form>
        
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-red-800">{error}</p>
          </div>
        )}
      </div>

      {/* Search Results */}
      {searched && (
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-gray-900">
              Search Results
            </h2>
            <p className="text-gray-600">
              {totalItems.toLocaleString()} books found
            </p>
          </div>

          {books.length === 0 ? (
            <div className="text-center py-12">
              <BookMarked className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600">No books found. Try a different search query.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onClick={() => onBookSelect(book)}
                  />
                ))}
              </div>

              {books.length < totalItems && (
                <div className="mt-8 text-center">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="px-8 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Loading...' : 'Load More Books'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function BookMarked({ className, size }: { className?: string; size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}
