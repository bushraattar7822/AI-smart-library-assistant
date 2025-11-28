import React from 'react';
import { History, Search, Clock, TrendingUp, RefreshCw } from 'lucide-react';

interface SearchHistoryProps {
  history: any[];
  onRefresh: () => void;
}

export function SearchHistory({ history, onRefresh }: SearchHistoryProps) {
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="text-indigo-600" size={24} />
            <h2 className="text-gray-900">Search History</h2>
          </div>
          <button
            onClick={onRefresh}
            className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
        <p className="text-gray-600 mt-2">
          View your recent searches and discover trends in your reading interests
        </p>
      </div>

      {/* History List */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        {history.length === 0 ? (
          <div className="text-center py-12">
            <Search className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No search history yet</p>
            <p className="text-gray-500 text-sm mt-2">
              Your searches will appear here to help track your reading interests
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item, index) => (
              <div
                key={item.key || index}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50/30 transition-all"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <Search className="text-indigo-600" size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900">{item.value.query}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-gray-500 text-sm">
                        <Clock size={14} />
                        {formatTimestamp(item.value.timestamp)}
                      </div>
                      <div className="flex items-center gap-1 text-gray-500 text-sm">
                        <TrendingUp size={14} />
                        {item.value.resultCount.toLocaleString()} results
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Insights */}
      {history.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-md border border-indigo-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-indigo-600" size={24} />
            <h3 className="text-gray-900">Reading Insights</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border border-indigo-100">
              <p className="text-gray-600 text-sm mb-1">Total Searches</p>
              <p className="text-gray-900">{history.length}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-indigo-100">
              <p className="text-gray-600 text-sm mb-1">Most Recent</p>
              <p className="text-gray-900 truncate">{history[0]?.value.query || 'N/A'}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-indigo-100">
              <p className="text-gray-600 text-sm mb-1">Total Books Found</p>
              <p className="text-gray-900">
                {history.reduce((sum, item) => sum + (item.value.resultCount || 0), 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
