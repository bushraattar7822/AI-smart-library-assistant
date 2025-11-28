import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Star, 
  Calendar, 
  BookOpen, 
  Globe, 
  FileText,
  ExternalLink,
  Sparkles,
  Loader2
} from 'lucide-react';
import { AISummary } from './AISummary';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BookDetailsProps {
  book: any;
  onBack: () => void;
}

export function BookDetails({ book, onBack }: BookDetailsProps) {
  const [fullBook, setFullBook] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFullBookDetails();
  }, [book.id]);

  const loadFullBookDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4a811d38/book/${book.id}`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setFullBook(data);
      }
    } catch (error) {
      console.error('Error loading book details:', error);
    } finally {
      setLoading(false);
    }
  };

  const bookData = fullBook || book;
  const volumeInfo = bookData.volumeInfo || {};
  const imageLinks = volumeInfo.imageLinks || {};
  const saleInfo = bookData.saleInfo || {};
  
  const thumbnail = imageLinks.large || imageLinks.medium || imageLinks.thumbnail || imageLinks.smallThumbnail || '';
  const title = volumeInfo.title || 'Untitled';
  const subtitle = volumeInfo.subtitle || '';
  const authors = volumeInfo.authors || [];
  const publisher = volumeInfo.publisher || '';
  const publishedDate = volumeInfo.publishedDate || '';
  const description = volumeInfo.description || '';
  const pageCount = volumeInfo.pageCount || 0;
  const categories = volumeInfo.categories || [];
  const averageRating = volumeInfo.averageRating || 0;
  const ratingsCount = volumeInfo.ratingsCount || 0;
  const language = volumeInfo.language || '';
  const previewLink = volumeInfo.previewLink || '';
  const infoLink = volumeInfo.infoLink || '';
  const isAvailable = saleInfo.saleability === 'FOR_SALE';
  const buyLink = saleInfo.buyLink || '';

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
      {/* Back Button */}
      <div className="border-b border-gray-200 p-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Results
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center">
          <Loader2 className="animate-spin text-indigo-600" size={48} />
        </div>
      ) : (
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Book Cover */}
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden shadow-lg">
                  {thumbnail ? (
                    <img
                      src={thumbnail.replace('http:', 'https:')}
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="text-gray-400" size={64} />
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-6 space-y-3">
                  {previewLink && (
                    <a
                      href={previewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <BookOpen size={18} />
                      Preview Book
                      <ExternalLink size={16} />
                    </a>
                  )}
                  {isAvailable && buyLink && (
                    <a
                      href={buyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Buy Book
                      <ExternalLink size={16} />
                    </a>
                  )}
                  {infoLink && (
                    <a
                      href={infoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      More Info
                      <ExternalLink size={16} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Book Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title and Authors */}
              <div>
                <h1 className="text-gray-900 mb-2">{title}</h1>
                {subtitle && (
                  <h2 className="text-gray-700 mb-3">{subtitle}</h2>
                )}
                {authors.length > 0 && (
                  <p className="text-gray-600 mb-4">
                    by {authors.join(', ')}
                  </p>
                )}

                {/* Rating */}
                {averageRating > 0 && (
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={20}
                            className={
                              i < Math.floor(averageRating)
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }
                          />
                        ))}
                      </div>
                      <span className="text-gray-900">
                        {averageRating.toFixed(1)}
                      </span>
                    </div>
                    <span className="text-gray-600">
                      ({ratingsCount.toLocaleString()} ratings)
                    </span>
                  </div>
                )}
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                {publisher && (
                  <div className="flex items-start gap-2">
                    <BookOpen className="text-gray-400 flex-shrink-0 mt-1" size={18} />
                    <div>
                      <p className="text-gray-500 text-sm">Publisher</p>
                      <p className="text-gray-900">{publisher}</p>
                    </div>
                  </div>
                )}
                {publishedDate && (
                  <div className="flex items-start gap-2">
                    <Calendar className="text-gray-400 flex-shrink-0 mt-1" size={18} />
                    <div>
                      <p className="text-gray-500 text-sm">Published</p>
                      <p className="text-gray-900">{publishedDate}</p>
                    </div>
                  </div>
                )}
                {pageCount > 0 && (
                  <div className="flex items-start gap-2">
                    <FileText className="text-gray-400 flex-shrink-0 mt-1" size={18} />
                    <div>
                      <p className="text-gray-500 text-sm">Pages</p>
                      <p className="text-gray-900">{pageCount} pages</p>
                    </div>
                  </div>
                )}
                {language && (
                  <div className="flex items-start gap-2">
                    <Globe className="text-gray-400 flex-shrink-0 mt-1" size={18} />
                    <div>
                      <p className="text-gray-500 text-sm">Language</p>
                      <p className="text-gray-900">{language.toUpperCase()}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Categories */}
              {categories.length > 0 && (
                <div>
                  <h3 className="text-gray-900 mb-3">Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm"
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Summary */}
              {description && (
                <AISummary description={description} title={title} />
              )}

              {/* Full Description */}
              {description && (
                <div>
                  <h3 className="text-gray-900 mb-3">Full Description</h3>
                  <div
                    className="text-gray-700 leading-relaxed prose max-w-none"
                    dangerouslySetInnerHTML={{ __html: description }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
