import React, { useState, useEffect } from 'react';
import { Key, CheckCircle, XCircle, ExternalLink, AlertTriangle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function APIKeyStatus() {
  const [status, setStatus] = useState<'checking' | 'valid' | 'invalid' | 'missing' | 'needsActivation'>('checking');
  const [showDetails, setShowDetails] = useState(false);
  const [activationUrl, setActivationUrl] = useState<string>('');

  useEffect(() => {
    checkAPIKey();
  }, []);

  const checkAPIKey = async () => {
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
            query: 'test',
            startIndex: 0,
            maxResults: 1,
          }),
        }
      );

      if (response.ok) {
        setStatus('valid');
      } else {
        const errorData = await response.json();
        if (errorData.needsActivation) {
          setStatus('needsActivation');
          setActivationUrl(errorData.activationUrl || '');
          setShowDetails(true);
        } else if (errorData.error && errorData.error.includes('not configured')) {
          setStatus('missing');
        } else {
          setStatus('invalid');
        }
      }
    } catch (error) {
      console.error('Error checking API key:', error);
      setStatus('invalid');
    }
  };

  if (status === 'checking') {
    return null;
  }

  if (status === 'valid') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2">
          <CheckCircle className="text-green-600" size={20} />
          <p className="text-green-800">Google Books API is connected and working!</p>
        </div>
      </div>
    );
  }

  if (status === 'needsActivation') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-5 mb-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={24} />
          <div className="flex-1">
            <h3 className="text-red-900 mb-2">Books API Not Enabled</h3>
            <p className="text-red-800 mb-3">
              The Google Books API needs to be enabled in your Google Cloud Console before you can use this application.
            </p>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-4 border border-red-200">
                <p className="text-sm text-red-900 mb-2">Click the button below to enable the API:</p>
                <a
                  href={activationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Key size={18} />
                  Enable Books API Now
                  <ExternalLink size={16} />
                </a>
              </div>
              <div className="text-sm text-red-800 space-y-2">
                <p>After enabling the API:</p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Wait 1-2 minutes for changes to take effect</li>
                  <li>Click "Check Again" below</li>
                  <li>Start searching for books!</li>
                </ol>
              </div>
              <button
                onClick={checkAPIKey}
                className="px-4 py-2 bg-white border border-red-300 text-red-900 rounded-lg hover:bg-red-50 transition-colors"
              >
                Check Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
      <div className="flex items-start gap-3">
        <XCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
        <div className="flex-1">
          <p className="text-amber-900 mb-2">
            {status === 'missing' 
              ? 'Google Books API key is not configured.' 
              : 'There might be an issue with your Google Books API key.'}
          </p>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-amber-700 underline text-sm hover:text-amber-900"
          >
            {showDetails ? 'Hide' : 'Show'} setup instructions
          </button>
          
          {showDetails && (
            <div className="mt-3 space-y-3 text-sm text-amber-900">
              <p>To use this Smart Library Assistant, you need a free Google Books API key:</p>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>Visit the Google Cloud Console</li>
                <li>Create a new project or select an existing one</li>
                <li>Enable the "Books API"</li>
                <li>Create credentials (API Key)</li>
                <li>Copy your API key</li>
                <li>Add it to the GOOGLE_BOOKS_API_KEY environment variable in Supabase</li>
              </ol>
              <a
                href="https://developers.google.com/books/docs/v1/using#APIKey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors mt-2"
              >
                <Key size={16} />
                Get API Key
                <ExternalLink size={14} />
              </a>
              <button
                onClick={checkAPIKey}
                className="ml-2 px-4 py-2 bg-white border border-amber-300 text-amber-900 rounded-lg hover:bg-amber-50 transition-colors"
              >
                Check Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
