// Mock chat responses
const mockResponses = {
    "should i invest now": "Given your low risk profile, I'd recommend starting with a small monthly investment (like $100) into a conservative ETF rather than a lump sum. This spreads your risk over time.",
    "is this safe": "Conservative ETFs are relatively safe compared to stocks. However, all investments carry some risk. The Vanguard LifeStrategy 20% fund has historically lost value in only 3 out of the last 20 years.",
    "explain risk levels": "Risk levels: 🔴 High (stocks/crypto) → 🟡 Medium (mixed funds) → 🟢 Low (bonds/savings). You're in the Low category, which prioritizes capital preservation over growth."
};

// Chat functionality
const chatInput = document.querySelector('.chat-input input');
const sendBtn = document.querySelector('.send-btn');
const chatMessages = document.querySelector('.chat-messages');

function addMessage(text, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    if (isUser) {
        messageDiv.style.background = '#3b82f6';
        messageDiv.style.color = 'white';
        messageDiv.style.marginLeft = 'auto';
        messageDiv.style.maxWidth = '80%';
    } else {
        messageDiv.style.background = '#e2e8f0';
    }
    messageDiv.style.padding = '10px';
    messageDiv.style.borderRadius = '12px';
    messageDiv.style.marginBottom = '12px';
    messageDiv.innerHTML = `<strong>${isUser ? '👤 You' : '🤖 Advisor'}:</strong> ${text}`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getBotResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    for (const [key, response] of Object.entries(mockResponses)) {
        if (lowerMessage.includes(key)) {
            return response;
        }
    }
    return "Thanks for your question! Based on your profile, I'd recommend speaking with a human advisor for complex questions, or check out our 'Learn' section for educational content.";
}

function handleSend() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    addMessage(message, true);
    chatInput.value = '';
    
    setTimeout(() => {
        const response = getBotResponse(message);
        addMessage(response, false);
    }, 500);
}

sendBtn.addEventListener('click', handleSend);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
});

// Click on suggestion chips
document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        chatInput.value = chip.textContent;
        handleSend();
    });
});