# Simple Chatbot Agent

## Overview
This is a web-based chatbot agent that maintains a short conversation history of the last 5 messages. The chatbot provides a conversational interface powered by the Google Gemini API for more intelligent responses. The application features a secure backend implementation with local storage for conversation history.

## Features
- Web-based chat interface
- Maintains conversation history of the last 5 messages
- Powered by Google Gemini API for intelligent responses
- Secure backend implementation (API key stored server-side)
- Local storage for conversation persistence
- Responsive design that works on different screen sizes
- Smooth animations and user-friendly interface

## How It Works
The chatbot agent uses a secure backend approach:
- Frontend communicates with backend via REST API
- Backend handles all Gemini API interactions
- Conversation history is stored locally using in-memory storage (simulating a local database)
- Each user gets a unique ID to maintain individual conversation history
- The bot responds to user input using the powerful Google Gemini model

## Technologies Used
- Frontend: HTML5, CSS3, JavaScript (ES6)
- Backend: Node.js, Express.js
- Database: In-memory storage (simulating local DB)
- AI Service: Google Gemini API

## Setup Instructions
1. Clone or download this repository
2. Install dependencies: `npm install`
3. Add your Gemini API key to the `.env` file
4. Start the server: `npm start`
5. Visit `http://localhost:3000` in your browser
6. Start chatting with the bot!

## File Structure
```
simple_chatbot/
├── index.html          # Main HTML file with chat interface
├── styles.css          # CSS for styling the chat interface
├── script.js           # JavaScript for frontend functionality
├── server.js           # Backend server implementation
├── package.json        # Node.js dependencies
├── .env                # Environment variables (API key storage)
└── README.md           # This documentation file
```

## Security Features
- API key is stored server-side and never exposed to the client
- All API requests are handled by the backend
- Conversation history is managed securely on the server

## Customization
You can customize the chatbot by:
- Modifying the response logic in the backend `server.js`
- Adjusting the styling in `styles.css`
- Changing the number of messages stored in history by modifying the parameter in `server.js`

## Possible Enhancements
- Integration with MongoDB or other persistent databases
- User authentication and personalized conversations
- Export conversation history
- Support for multimedia messages (images, files)
- Rate limiting and additional security measures

## License
This project is open source and available under the MIT License.