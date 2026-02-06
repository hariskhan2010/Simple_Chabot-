class ChatbotAgent {
    constructor(maxHistory = 5) {
        this.maxHistory = maxHistory;
        this.conversationHistory = [];
        this.userId = this.getUserId();
        this.initializeChat();
    }

    getUserId() {
        // Get or create a unique user ID
        let userId = localStorage.getItem('chatbot_user_id');
        if (!userId) {
            userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('chatbot_user_id', userId);
        }
        return userId;
    }

    async initializeChat() {
        // Load conversation history from backend
        try {
            const response = await fetch(`/api/history/${this.userId}`);
            const data = await response.json();

            if (data.success && data.conversationHistory.length > 0) {
                this.conversationHistory = data.conversationHistory;
                // Display previous conversation
                this.conversationHistory.forEach(msg => {
                    this.displayMessage(msg.sender, msg.text);
                });
            } else {
                // Add welcome message if no previous conversation
                this.addMessage('bot', 'Hello! I\'m your enhanced chatbot agent powered by Gemini API. How can I help you today?');
            }
        } catch (error) {
            console.error('Error loading conversation history:', error);
            // Add welcome message if there's an error loading history
            this.addMessage('bot', 'Hello! I\'m your enhanced chatbot agent powered by Gemini API. How can I help you today?');
        }
    }

    addMessage(sender, text) {
        const timestamp = new Date();
        const message = {
            sender,
            text,
            timestamp
        };

        // Add message to history
        this.conversationHistory.push(message);

        // Keep only the last N messages
        if (this.conversationHistory.length > this.maxHistory) {
            this.conversationHistory = this.conversationHistory.slice(-this.maxHistory);
        }

        // Display the message
        this.displayMessage(sender, text);
    }

    displayMessage(sender, text) {
        const chatMessages = document.getElementById('chatMessages');

        const messageElement = document.createElement('div');
        messageElement.classList.add('message');
        messageElement.classList.add(sender + '-message');
        messageElement.textContent = text;

        chatMessages.appendChild(messageElement);

        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async getBackendResponse(userMessage) {
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: userMessage,
                    userId: this.userId
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `API request failed with status ${response.status}`);
            }

            const data = await response.json();
            return data.response;
        } catch (error) {
            console.error('Error getting response from backend:', error);
            return 'Sorry, I encountered an error processing your request. Please try again.';
        }
    }

    async processUserMessage(userMessage) {
        if (!userMessage.trim()) {
            return;
        }

        // Add user message to history
        this.addMessage('user', userMessage);

        // Show a temporary "typing" indicator
        const typingIndicator = document.createElement('div');
        typingIndicator.classList.add('message', 'bot-message');
        typingIndicator.id = 'typing-indicator';
        typingIndicator.textContent = '...';
        document.getElementById('chatMessages').appendChild(typingIndicator);
        document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;

        try {
            // Get response from backend
            const response = await this.getBackendResponse(userMessage);

            // Remove typing indicator
            const indicator = document.getElementById('typing-indicator');
            if (indicator) {
                indicator.remove();
            }

            // Add bot response to history
            this.addMessage('bot', response);
        } catch (error) {
            console.error('Error processing message:', error);

            // Remove typing indicator
            const indicator = document.getElementById('typing-indicator');
            if (indicator) {
                indicator.remove();
            }

            // Add error message
            this.addMessage('bot', 'Sorry, I encountered an error. Please try again.');
        }
    }
}

// Initialize the chatbot when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const chatbot = new ChatbotAgent(5); // Maintain last 5 messages

    const userInput = document.getElementById('userInput');
    const sendButton = document.getElementById('sendButton');

    // Send message when button is clicked
    sendButton.addEventListener('click', () => {
        const message = userInput.value.trim();
        if (message) {
            chatbot.processUserMessage(message);
            userInput.value = '';
        }
    });

    // Send message when Enter key is pressed
    userInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            const message = userInput.value.trim();
            if (message) {
                chatbot.processUserMessage(message);
                userInput.value = '';
            }
        }
    });

    // Focus on input field when page loads
    userInput.focus();
});