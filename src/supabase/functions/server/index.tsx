import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'

const app = new Hono()

app.use('*', cors())
app.use('*', logger(console.log))

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

// Search books using Google Books API
app.post('/make-server-4a811d38/search-books', async (c) => {
  try {
    const { query, startIndex = 0, maxResults = 12 } = await c.req.json()

    if (!query) {
      return c.json({ error: 'Query is required' }, 400)
    }

    const apiKey = Deno.env.get('GOOGLE_BOOKS_API_KEY') || ''
    
    if (!apiKey) {
      console.error('GOOGLE_BOOKS_API_KEY is not set')
      return c.json({ 
        error: 'Google Books API key is not configured. Please add your API key in the settings.' 
      }, 500)
    }
    
    // Fetch from Google Books API
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&startIndex=${startIndex}&maxResults=${maxResults}&key=${apiKey}`
    console.log(`Fetching books with query: ${query}`)
    
    const response = await fetch(url)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Google Books API error: ${response.status} ${response.statusText}`, errorText)
      
      let errorData
      try {
        errorData = JSON.parse(errorText)
      } catch (e) {
        errorData = { error: { message: errorText } }
      }
      
      if (response.status === 403) {
        // Parse the activation URL from the error
        const activationUrl = errorData?.error?.details?.find((d: any) => 
          d['@type'] === 'type.googleapis.com/google.rpc.ErrorInfo'
        )?.metadata?.activationUrl
        
        return c.json({ 
          error: 'Books API is not enabled. Please enable it in your Google Cloud Console.',
          activationUrl: activationUrl || 'https://console.developers.google.com/apis/api/books.googleapis.com/overview',
          needsActivation: true
        }, 403)
      }
      
      if (response.status === 400) {
        return c.json({ error: 'Invalid API key or request. Please check your Google Books API key.' }, 400)
      }
      
      return c.json({ 
        error: errorData?.error?.message || `Google Books API error (${response.status}): ${response.statusText}`,
        activationUrl: null
      }, response.status)
    }

    const data = await response.json()
    
    // Store search in history
    const searchId = `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    await kv.set(searchId, {
      query,
      timestamp: Date.now(),
      resultCount: data.totalItems || 0
    })

    return c.json(data)
  } catch (error) {
    console.error('Error in search-books endpoint:', error)
    return c.json({ error: `Server error while searching books: ${error.message}` }, 500)
  }
})

// Get book details by ID
app.get('/make-server-4a811d38/book/:id', async (c) => {
  try {
    const bookId = c.req.param('id')

    if (!bookId) {
      return c.json({ error: 'Book ID is required' }, 400)
    }

    const apiKey = Deno.env.get('GOOGLE_BOOKS_API_KEY') || ''
    
    if (!apiKey) {
      console.error('GOOGLE_BOOKS_API_KEY is not set')
      return c.json({ 
        error: 'Google Books API key is not configured. Please add your API key in the settings.' 
      }, 500)
    }
    
    // Fetch book details from Google Books API
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes/${bookId}?key=${apiKey}`
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Google Books API error for book ${bookId}: ${response.status} ${response.statusText}`, errorText)
      
      let errorData
      try {
        errorData = JSON.parse(errorText)
      } catch (e) {
        errorData = { error: { message: errorText } }
      }
      
      if (response.status === 403) {
        const activationUrl = errorData?.error?.details?.find((d: any) => 
          d['@type'] === 'type.googleapis.com/google.rpc.ErrorInfo'
        )?.metadata?.activationUrl
        
        return c.json({ 
          error: 'Books API is not enabled. Please enable it in your Google Cloud Console.',
          activationUrl: activationUrl || 'https://console.developers.google.com/apis/api/books.googleapis.com/overview',
          needsActivation: true
        }, 403)
      }
      
      if (response.status === 400) {
        return c.json({ error: 'Invalid API key or request. Please check your Google Books API key.' }, 400)
      }
      
      return c.json({ 
        error: errorData?.error?.message || `Google Books API error (${response.status}): ${response.statusText}`,
        activationUrl: null
      }, response.status)
    }

    const data = await response.json()
    
    return c.json(data)
  } catch (error) {
    console.error('Error in book details endpoint:', error)
    return c.json({ error: `Server error while fetching book details: ${error.message}` }, 500)
  }
})

// Get AI-based recommendations
app.post('/make-server-4a811d38/recommendations', async (c) => {
  try {
    const { interests, genres, recentSearches } = await c.req.json()

    // Build recommendation query based on user interests
    let query = ''
    if (interests && interests.length > 0) {
      query = interests.join(' OR ')
    } else if (genres && genres.length > 0) {
      query = genres.map((g: string) => `subject:${g}`).join(' OR ')
    } else if (recentSearches && recentSearches.length > 0) {
      query = recentSearches[0]
    } else {
      // Default popular books
      query = 'bestseller'
    }

    const apiKey = Deno.env.get('GOOGLE_BOOKS_API_KEY') || ''
    
    if (!apiKey) {
      console.error('GOOGLE_BOOKS_API_KEY is not set')
      return c.json({ 
        error: 'Google Books API key is not configured. Please add your API key in the settings.' 
      }, 500)
    }
    
    // Fetch recommendations with relevance ordering
    console.log(`Fetching recommendations with query: ${query}`)
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&orderBy=relevance&maxResults=20&key=${apiKey}`
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Google Books API error for recommendations: ${response.status} ${response.statusText}`, errorText)
      
      let errorData
      try {
        errorData = JSON.parse(errorText)
      } catch (e) {
        errorData = { error: { message: errorText } }
      }
      
      if (response.status === 403) {
        const activationUrl = errorData?.error?.details?.find((d: any) => 
          d['@type'] === 'type.googleapis.com/google.rpc.ErrorInfo'
        )?.metadata?.activationUrl
        
        return c.json({ 
          error: 'Books API is not enabled. Please enable it in your Google Cloud Console.',
          activationUrl: activationUrl || 'https://console.developers.google.com/apis/api/books.googleapis.com/overview',
          needsActivation: true
        }, 403)
      }
      
      if (response.status === 400) {
        return c.json({ error: 'Invalid API key or request. Please check your Google Books API key.' }, 400)
      }
      
      return c.json({ 
        error: errorData?.error?.message || `Google Books API error (${response.status}): ${response.statusText}`,
        activationUrl: null
      }, response.status)
    }

    const data = await response.json()
    
    // Store recommendation request
    const recId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    await kv.set(recId, {
      interests,
      genres,
      timestamp: Date.now(),
      resultCount: data.totalItems || 0
    })

    return c.json(data)
  } catch (error) {
    console.error('Error in recommendations endpoint:', error)
    return c.json({ error: `Server error while generating recommendations: ${error.message}` }, 500)
  }
})

// Save user preference
app.post('/make-server-4a811d38/save-preference', async (c) => {
  try {
    const { userId, preferenceType, value } = await c.req.json()

    if (!userId || !preferenceType) {
      return c.json({ error: 'UserId and preferenceType are required' }, 400)
    }

    const key = `user_${userId}_${preferenceType}`
    await kv.set(key, {
      value,
      timestamp: Date.now()
    })

    return c.json({ success: true })
  } catch (error) {
    console.error('Error in save-preference endpoint:', error)
    return c.json({ error: `Server error while saving preference: ${error.message}` }, 500)
  }
})

// Get user preferences
app.get('/make-server-4a811d38/get-preferences/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')

    if (!userId) {
      return c.json({ error: 'UserId is required' }, 400)
    }

    const preferences = await kv.getByPrefix(`user_${userId}_`)
    
    return c.json({ preferences })
  } catch (error) {
    console.error('Error in get-preferences endpoint:', error)
    return c.json({ error: `Server error while fetching preferences: ${error.message}` }, 500)
  }
})

// Get search history
app.get('/make-server-4a811d38/search-history', async (c) => {
  try {
    const history = await kv.getByPrefix('search_')
    
    // Filter out invalid entries and sort by timestamp (most recent first)
    const validHistory = history.filter((item: any) => 
      item && item.value && typeof item.value.timestamp === 'number'
    )
    
    const sortedHistory = validHistory.sort((a: any, b: any) => 
      b.value.timestamp - a.value.timestamp
    )
    
    // Return last 10 searches
    return c.json({ history: sortedHistory.slice(0, 10) })
  } catch (error) {
    console.error('Error in search-history endpoint:', error)
    return c.json({ error: `Server error while fetching search history: ${error.message}` }, 500)
  }
})

// Library Q&A endpoint
app.post('/make-server-4a811d38/library-qa', async (c) => {
  try {
    const { question } = await c.req.json()

    if (!question) {
      return c.json({ error: 'Question is required' }, 400)
    }

    console.log(`Processing library Q&A: ${question}`)

    // Analyze the question and determine the type
    const lowerQuestion = question.toLowerCase()
    
    let answer = ''
    let bookSuggestions = []
    let searchQuery = ''

    // Pattern matching for different types of questions
    if (lowerQuestion.includes('recommend') || lowerQuestion.includes('suggest') || lowerQuestion.includes('what should i read')) {
      // Recommendation questions
      answer = "Based on your interests, I'd be happy to recommend some books! "
      
      // Extract genre/topic from question
      if (lowerQuestion.includes('fiction')) {
        searchQuery = 'fiction bestseller'
        answer += "Here are some popular fiction books you might enjoy:"
      } else if (lowerQuestion.includes('mystery') || lowerQuestion.includes('thriller')) {
        searchQuery = 'mystery thriller bestseller'
        answer += "Here are some gripping mystery and thriller books:"
      } else if (lowerQuestion.includes('romance')) {
        searchQuery = 'romance bestseller'
        answer += "Here are some popular romance novels:"
      } else if (lowerQuestion.includes('science fiction') || lowerQuestion.includes('sci-fi') || lowerQuestion.includes('scifi')) {
        searchQuery = 'science fiction bestseller'
        answer += "Here are some amazing science fiction books:"
      } else if (lowerQuestion.includes('fantasy')) {
        searchQuery = 'fantasy bestseller'
        answer += "Here are some fantastic fantasy books:"
      } else if (lowerQuestion.includes('biography') || lowerQuestion.includes('memoir')) {
        searchQuery = 'biography memoir bestseller'
        answer += "Here are some inspiring biographies and memoirs:"
      } else if (lowerQuestion.includes('history') || lowerQuestion.includes('historical')) {
        searchQuery = 'history historical bestseller'
        answer += "Here are some engaging history books:"
      } else if (lowerQuestion.includes('business') || lowerQuestion.includes('entrepreneur')) {
        searchQuery = 'business entrepreneurship bestseller'
        answer += "Here are some insightful business books:"
      } else if (lowerQuestion.includes('self-help') || lowerQuestion.includes('self help') || lowerQuestion.includes('personal development')) {
        searchQuery = 'self-help personal development bestseller'
        answer += "Here are some transformative self-help books:"
      } else if (lowerQuestion.includes('classic')) {
        searchQuery = 'classic literature'
        answer += "Here are some timeless classic books:"
      } else {
        searchQuery = 'bestseller popular'
        answer += "Here are some popular books across various genres:"
      }
    } else if (lowerQuestion.includes('how to') || lowerQuestion.includes('how do i')) {
      // How-to questions about using the library
      if (lowerQuestion.includes('search') || lowerQuestion.includes('find')) {
        answer = "To search for books:\n\n1. Use the 'Search Books' tab to find books by title, author, or topic\n2. Enter your search query and browse through the results\n3. Click on any book to see detailed information, including summaries and reviews\n4. You can also use the 'AI Recommendations' tab to get personalized book suggestions based on your interests!"
      } else if (lowerQuestion.includes('recommend') || lowerQuestion.includes('suggestion')) {
        answer = "To get AI recommendations:\n\n1. Go to the 'AI Recommendations' tab\n2. Enter your interests or select genres you enjoy\n3. Our AI will analyze your preferences and suggest relevant books\n4. Your search history also helps us provide better recommendations!"
      } else if (lowerQuestion.includes('history')) {
        answer = "To view your search history:\n\n1. Click on the 'Search History' tab\n2. You'll see your recent searches with timestamps\n3. This helps you track what you've been looking for\n4. The AI uses this history to provide better recommendations!"
      } else {
        answer = "Here's how to use the Smart Library Assistant:\n\n• **Search Books**: Find books by title, author, or topic using the Google Books database\n• **AI Recommendations**: Get personalized book suggestions based on your interests\n• **Search History**: Track your previous searches\n• **Ask Questions**: That's this feature! Ask me anything about books\n\nWhat would you like to explore?"
      }
    } else if (lowerQuestion.includes('genre') || lowerQuestion.includes('category') || lowerQuestion.includes('type of book')) {
      answer = "Our library has books across many genres:\n\n• **Fiction**: Mystery, Thriller, Romance, Literary Fiction\n• **Science Fiction & Fantasy**: Sci-Fi, Fantasy, Dystopian\n• **Non-Fiction**: Biography, History, Science, Philosophy\n• **Business & Self-Help**: Personal Development, Entrepreneurship\n• **Classics**: Timeless literature from various periods\n• **Young Adult**: Coming-of-age stories and adventures\n• **Children's Books**: Picture books and early readers\n\nWhat genre interests you?"
    } else if (lowerQuestion.includes('author')) {
      // Extract potential author name
      answer = "I can help you find books by specific authors! You can search for any author using the Search Books feature. Some popular authors include:\n\n• Fiction: Stephen King, J.K. Rowling, Margaret Atwood\n• Mystery: Agatha Christie, Dan Brown, Gillian Flynn\n• Science Fiction: Isaac Asimov, Philip K. Dick, Andy Weir\n• Fantasy: Brandon Sanderson, Patrick Rothfuss, N.K. Jemisin\n\nWho are you looking for?"
    } else if (lowerQuestion.includes('popular') || lowerQuestion.includes('bestseller') || lowerQuestion.includes('trending')) {
      searchQuery = 'bestseller 2024'
      answer = "Here are some of the most popular and trending books right now:"
    } else if (lowerQuestion.includes('classic')) {
      searchQuery = 'classic literature'
      answer = "Here are some timeless classics that every reader should explore:"
    } else if (lowerQuestion.includes('beginner') || lowerQuestion.includes('start reading')) {
      searchQuery = 'beginner friendly popular'
      answer = "Great choice to start reading! Here are some accessible and engaging books perfect for beginners:"
    } else {
      // General question - try to extract keywords and search
      const keywords = question.split(' ').filter(word => 
        word.length > 3 && 
        !['what', 'where', 'when', 'who', 'how', 'about', 'tell', 'show'].includes(word.toLowerCase())
      ).join(' ')
      
      if (keywords) {
        searchQuery = keywords
        answer = `I found some books related to "${keywords}" that might interest you:`
      } else {
        answer = "I'm your AI Library Assistant! I can help you with:\n\n• Finding books on any topic\n• Getting personalized reading recommendations\n• Answering questions about books, authors, and genres\n• Suggesting books based on your mood or interests\n• Guiding you on how to use the library features\n\nWhat would you like to know about?"
      }
    }

    // Fetch book suggestions if we have a search query
    if (searchQuery) {
      const apiKey = Deno.env.get('GOOGLE_BOOKS_API_KEY') || ''
      
      if (apiKey) {
        try {
          const booksResponse = await fetch(
            `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchQuery)}&orderBy=relevance&maxResults=5&key=${apiKey}`
          )
          
          if (booksResponse.ok) {
            const booksData = await booksResponse.json()
            bookSuggestions = booksData.items || []
          }
        } catch (error) {
          console.error('Error fetching book suggestions for Q&A:', error)
        }
      }
    }

    // Store the Q&A interaction
    const qaId = `qa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    await kv.set(qaId, {
      question,
      answer,
      timestamp: Date.now(),
      hadBookSuggestions: bookSuggestions.length > 0
    })

    return c.json({ 
      answer,
      bookSuggestions
    })
  } catch (error) {
    console.error('Error in library-qa endpoint:', error)
    return c.json({ error: `Server error while processing question: ${error.message}` }, 500)
  }
})

Deno.serve(app.fetch)
