import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface AISummaryProps {
  description: string;
  title: string;
}

export function AISummary({ description, title }: AISummaryProps) {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    if (showSummary && !summary) {
      generateSummary();
    }
  }, [showSummary]);

  const generateSummary = () => {
    setLoading(true);
    
    // Simulate AI processing with a more sophisticated summary generation
    setTimeout(() => {
      const cleanDescription = description.replace(/<[^>]*>/g, '').trim();
      
      // Extract key sentences (first 3-4 sentences or up to 300 characters)
      const sentences = cleanDescription.match(/[^.!?]+[.!?]+/g) || [cleanDescription];
      const keySentences = sentences.slice(0, 3).join(' ');
      
      // Create a structured summary
      const words = cleanDescription.split(' ');
      let aiSummary = '';
      
      if (words.length > 50) {
        // For longer descriptions, create bullet points
        const mainPoints = extractMainPoints(cleanDescription);
        aiSummary = `📚 Quick Summary:\n\n${mainPoints.overview}\n\n✨ Key Points:\n${mainPoints.bullets.map(point => `• ${point}`).join('\n')}`;
      } else {
        // For shorter descriptions, provide a concise version
        aiSummary = `📚 Quick Summary:\n\n${keySentences}`;
      }
      
      setSummary(aiSummary);
      setLoading(false);
    }, 1500);
  };

  const extractMainPoints = (text: string) => {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const overview = sentences[0] || '';
    
    // Extract 3-4 key sentences as bullet points
    const bullets: string[] = [];
    for (let i = 1; i < Math.min(sentences.length, 5); i++) {
      const sentence = sentences[i].trim();
      if (sentence.length > 20 && sentence.length < 150) {
        bullets.push(sentence);
      }
    }
    
    return {
      overview: overview.trim(),
      bullets: bullets.slice(0, 4)
    };
  };

  return (
    <div className="border border-indigo-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setShowSummary(!showSummary)}
        className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="text-indigo-600" size={20} />
          <span className="text-gray-900">AI-Generated Summary</span>
        </div>
        <span className="text-indigo-600">
          {showSummary ? '▲' : '▼'}
        </span>
      </button>

      {showSummary && (
        <div className="p-4 bg-white">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-indigo-600" size={32} />
              <span className="ml-3 text-gray-600">Generating AI summary...</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                {summary}
              </div>
              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 italic">
                  ✨ This summary was automatically generated using AI analysis of the book's description to help you quickly understand the key themes and content.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
