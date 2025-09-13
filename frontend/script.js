document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatContainer = document.getElementById('chat-container');
    const sendButton = document.getElementById('send-button');

    // Add message to chat
    function addMessage(message, isUser = false, isThinking = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`;
        
        const messageContent = document.createElement('div');
        messageContent.className = `p-4 rounded-lg shadow max-w-3xl ${isUser ? 'bg-blue-500 text-white' : 'bg-white'}`;
        
        if (isThinking) {
            // Add typing indicator
            messageContent.innerHTML = `
                <div class="flex space-x-1 items-center">
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                </div>
            `;
        } else {
            messageContent.textContent = message;
        }
        
        messageDiv.appendChild(messageContent);
        chatContainer.appendChild(messageDiv);
        
        // Scroll to bottom
        chatContainer.scrollTop = chatContainer.scrollHeight;
        
        return { messageDiv, messageContent };
    }

    // Handle form submission
    async function handleSubmit(e) {
        e.preventDefault();
        const message = userInput.value.trim();
        
        if (message === '') return;
        
        // Add user message to chat
        addMessage(message, true);
        
        // Clear input
        userInput.value = '';
        
        // Show thinking indicator
        const thinking = addMessage('', false, true);
        
        try {
            // CALL BACKEND API AND GET RESPONSE AND SHOW IN CHAT
            const response = await fetch('http://localhost:3000/chat', {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message
                })
            });

            const msg = await response.json();
            
            // Remove thinking indicator and show actual response
            chatContainer.removeChild(thinking.messageDiv);
            addMessage(msg.message);
        } catch (error) {
            // Remove thinking indicator and show error
            chatContainer.removeChild(thinking.messageDiv);
            addMessage('Sorry, there was an error processing your request.');
            console.error('Error:', error);
        }
    }

    // Event listeners
    chatForm.addEventListener('submit', handleSubmit);
    sendButton.addEventListener('click', handleSubmit);
    
    // Allow sending message with Shift+Enter for new line, Enter to send
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    });
});
