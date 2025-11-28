import React from 'react';
import { BookMarked, Brain } from 'lucide-react';

export function LibraryHeader() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-lg">
            <BookMarked className="text-white" size={32} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-gray-900">AI-Based Smart Library Assistant</h1>
              <Brain className="text-indigo-600" size={24} />
            </div>
            <p className="text-gray-600 mt-1">
              Discover, explore, and get AI-powered book recommendations from millions of books worldwide
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
