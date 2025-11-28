import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, AlertCircle, TrendingUp } from 'lucide-react';
import { BookCard } from './BookCard';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BookRecommendationsProps {
  onBookSelect: (book: any) => void;
}

const POPULAR_GENRES = [
  'Fiction',
  'Mystery',
  'Science Fiction',
  'Fantasy',
  'Romance',
  'Thriller',
  'Biography',
  'History',
  'Self-Help',
  'Business',
  'Technology',
  'Science',
  'Philosophy',
  'Poetry',
  'Art',
  'Travel'
];

export function BookRecommendations({ onBookSelect }: BookRecommendationsProps) {
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Fiction']);
  const [interests, setInterests] = useState('');
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasRecommendations, setHasRecommendations] = useState(false);

  useEffect(() => {
    // Auto-load recommendations on mount
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    setLoading(true);
    setError('');

    try {
      const interestsList = interests
        .split(',')
        .map(i => i.trim())
        .filter(i => i.length > 0);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4a811d38/recommendations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            interests: interestsList,
            genres: selectedGenres,
            recentSearches: [],
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get recommendations');
      }

      const data = await response.json();
      setBooks(data.items || []);
      setHasRecommendations(true);
    } catch (err: any) {
      console.error('Recommendations error:', err);
      setError(err.message || 'Failed to load recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev => {
      if (prev.includes(genre)) {
        return prev.filter(g => g !== genre);
      } else {
        return [...prev, genre];
      }
    });
  };

  const handleGetRecommendations = () => {
    loadRecommendations();
  };

  return (
    <div className="space-y-6">
      {/* Preferences Form */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="text-indigo-600" size={24} />
          <h2 className="text-gray-900">AI-Powered Book Recommendations</h2>
        </div>
        
        <p className="text-gray-600 mb-6">
          Select your favorite genres and interests to get personalized book recommendations powered by AI
        </p>

        <div className="space-y-6">
          {/* Interests Input */}
          <div>
            <label className="block text-gray-700 mb-2">
              Your Interests (comma-separated)
            </label>
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g., artificial intelligence, space exploration, psychology..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          {/* Genre Selection */}
          <div>
            <label className="block text-gray-700 mb-3">
              Favorite Genres (select one or more)
            </label>
            <div className="flex flex-wrap gap-2">
              {POPULAR_GENRES.map((genre) => (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={`px-4 py-2 rounded-lg border transition-all ${
                    selectedGenres.includes(genre)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Get Recommendations Button */}
          <button
            onClick={handleGetRecommendations}
            disabled={loading || selectedGenres.length === 0}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Generating Recommendations...
              </>
            ) : (
              <>
                <TrendingUp size={20} />
                Get AI Recommendations
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-red-800">{error}</p>
          </div>
        )}
      </div>

      {/* Recommendations Results */}
      {hasRecommendations && (
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="text-purple-600" size={24} />
            <h2 className="text-gray-900">Recommended for You</h2>
          </div>

          {books.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600">
                No recommendations found. Try adjusting your preferences.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onClick={() => onBookSelect(book)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
