import React, { useState, useEffect } from 'react';
import { BookSearch } from './components/BookSearch';
import { BookRecommendations } from './components/BookRecommendations';
import { BookDetails } from './components/BookDetails';
import { SearchHistory } from './components/SearchHistory';
import { LibraryQA } from './components/LibraryQA';
import { LibraryHeader } from './components/LibraryHeader';
import { BookOpen, Sparkles, History, MessageCircle } from 'lucide-react';
import { projectId, publicAnonKey } from './utils/supabase/info';

type View = 'search' | 'recommendations' | 'history' | 'qa';

export default function App() {
  const [activeView, setActiveView] = useState<View>('search');
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [searchHistory, setSearchHistory] = useState<any[]>([]);

  useEffect(() => {
    loadSearchHistory();
  }, []);

  const loadSearchHistory = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4a811d38/search-history`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSearchHistory(data.history || []);
      }
    } catch (error) {
      console.error('Error loading search history:', error);
    }
  };

  const handleBookSelect = (book: any) => {
    setSelectedBook(book);
  };

  const handleBackToList = () => {
    setSelectedBook(null);
  };

  const handleSearchComplete = () => {
    loadSearchHistory();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <LibraryHeader />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => {
                setActiveView('search');
                setSelectedBook(null);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                activeView === 'search'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <BookOpen size={20} />
              Search Books
            </button>
            <button
              onClick={() => {
                setActiveView('recommendations');
                setSelectedBook(null);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                activeView === 'recommendations'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Sparkles size={20} />
              AI Recommendations
            </button>
            <button
              onClick={() => {
                setActiveView('history');
                setSelectedBook(null);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                activeView === 'history'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <History size={20} />
              Search History
            </button>
            <button
              onClick={() => {
                setActiveView('qa');
                setSelectedBook(null);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                activeView === 'qa'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <MessageCircle size={20} />
              Ask Questions
            </button>
          </div>
        </div>

        {/* Content Area */}
        {selectedBook ? (
          <BookDetails book={selectedBook} onBack={handleBackToList} />
        ) : (
          <>
            {activeView === 'search' && (
              <BookSearch 
                onBookSelect={handleBookSelect} 
                onSearchComplete={handleSearchComplete}
              />
            )}
            {activeView === 'recommendations' && (
              <BookRecommendations onBookSelect={handleBookSelect} />
            )}
            {activeView === 'history' && (
              <SearchHistory 
                history={searchHistory} 
                onRefresh={loadSearchHistory}
              />
            )}
            {activeView === 'qa' && (
              <LibraryQA />
            )}
          </>
        )}
      </div>
    </div>
  );
}
