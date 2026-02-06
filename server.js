const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 9000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from the root directory

// Load environment variables
require('dotenv').config();

// Initialize Gemini with API key from environment variable
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// In-memory storage for conversation history (in production, use a database)
const conversations = new Map();

// API endpoint for chat interactions
app.post('/api/chat', async (req, res) => {
  try {
    const { message, userId = 'default' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get or create conversation history for the user
    let conversationHistory = conversations.get(userId) || [];

    // Add user message to history
    const userMessage = {
      sender: 'user',
      text: message,
      timestamp: new Date()
    };
    
    conversationHistory.push(userMessage);

    // Keep only the last 5 messages
    if (conversationHistory.length > 5) {
      conversationHistory = conversationHistory.slice(-5);
    }

    // Prepare the conversation context for the API
    const context = conversationHistory
      .map(msg => `${msg.sender}: ${msg.text}`)
      .join('\n');
    
    const fullPrompt = `Context:\n${context}\n\nUser: ${message}\nBot:`;

    // Check if API key is available
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: 'Gemini API key is not configured on the server. Please contact the administrator.' 
      });
    }

    // Initialize the model
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Generate content using the Gemini API
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    // Add bot response to history
    const botMessage = {
      sender: 'bot',
      text: text,
      timestamp: new Date()
    };
    
    conversationHistory.push(botMessage);

    // Keep only the last 5 messages after adding the bot response
    if (conversationHistory.length > 5) {
      conversationHistory = conversationHistory.slice(-6);
    }

    // Update the conversation history for the user
    conversations.set(userId, conversationHistory);

    // Return the bot's response
    res.json({
      success: true,
      response: text,
      conversationHistory: conversationHistory
    });
  } catch (error) {
    console.error('Error processing chat request:', error);
    res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error.message 
    });
  }
});

// Endpoint to get conversation history
app.get('/api/history/:userId?', (req, res) => {
  const userId = req.params.userId || 'default';
  const history = conversations.get(userId) || [];
  
  res.json({
    success: true,
    conversationHistory: history
  });
});

// Endpoint to clear conversation history
app.delete('/api/history/:userId?', (req, res) => {
  const userId = req.params.userId || 'default';
  conversations.delete(userId);
  
  res.json({
    success: true,
    message: 'Conversation history cleared'
  });
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to use the chatbot`);
});