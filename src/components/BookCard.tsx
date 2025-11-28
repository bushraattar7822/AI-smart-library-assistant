import React from 'react';
import { Star, BookOpen } from 'lucide-react';

interface BookCardProps {
  book: any;
  onClick: () => void;
}

export function BookCard({ book, onClick }: BookCardProps) {
  const volumeInfo = book.volumeInfo || {};
  const imageLinks = volumeInfo.imageLinks || {};
  const thumbnail = imageLinks.thumbnail || imageLinks.smallThumbnail || '';
  const title = volumeInfo.title || 'Untitled';
  const authors = volumeInfo.authors || [];
  const averageRating = volumeInfo.averageRating || 0;
  const ratingsCount = volumeInfo.ratingsCount || 0;
  const publishedDate = volumeInfo.publishedDate || '';

  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
    >
      <div className="aspect-[3/4] bg-gray-100 relative overflow-hidden">
        {thumbnail ? (
          <img
            src={thumbnail.replace('http:', 'https:')}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="text-gray-400" size={48} />
          </div>
        )}
        {averageRating > 0 && (
          <div className="absolute top-2 right-2 bg-yellow-400 text-gray-900 px-2 py-1 rounded-md flex items-center gap-1 shadow-md">
            <Star size={14} fill="currentColor" />
            <span className="text-sm">{averageRating.toFixed(1)}</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-gray-900 line-clamp-2 mb-2 group-hover:text-indigo-600 transition-colors">
          {title}
        </h3>
        {authors.length > 0 && (
          <p className="text-gray-600 text-sm mb-2 line-clamp-1">
            {authors.join(', ')}
          </p>
        )}
        {publishedDate && (
          <p className="text-gray-500 text-sm">
            {publishedDate.split('-')[0]}
          </p>
        )}
        {ratingsCount > 0 && (
          <p className="text-gray-500 text-xs mt-2">
            {ratingsCount.toLocaleString()} ratings
          </p>
        )}
      </div>
    </div>
  );
}
