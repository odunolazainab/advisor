
// ============================================
// API CONFIGURATION
// ============================================
const API_URL = "https://oluinioluwa814-wealthmangementadvisor.hf.space";

// ============================================
// TRY TO CONNECT TO REAL API FIRST
// ============================================

async function sendToAPI(userMessage) {
    try {
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query: userMessage })
        });
        
        if (!response.ok) {
            throw new Error(`API returned ${response.status}`);
        }
        
        // Handle streaming response
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullResponse = "";
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') {
                        return fullResponse;
                    }
                    if (data && !data.includes('ping')) {
                        fullResponse += data;
                    }
                }
            }
        }
        
        return fullResponse || "Thanks for your question!";
        
    } catch (error) {
        console.log("API not available, using mock responses");
        return null; // Return null to use mock responses
    }
}

// ============================================
// MOCK CHAT RESPONSES (FALLBACK)
// ============================================
const mockResponses = {
    "should i invest now": "Given your low risk profile, I'd recommend starting with a small monthly investment (like $100) into a conservative ETF rather than a lump sum. This spreads your risk over time.",
    "is this safe": "Conservative ETFs are relatively safe compared to stocks. However, all investments carry some risk. The Vanguard LifeStrategy 20% fund has historically lost value in only 3 out of the last 20 years.",
    "explain risk levels": "Risk levels: 🔴 High (stocks/crypto) → 🟡 Medium (mixed funds) → 🟢 Low (bonds/savings). You're in the Low category, which prioritizes capital preservation over growth.",
    "how to start investing": "Start with these 3 steps: 1) Build an emergency fund (3-6 months expenses), 2) Pay off high-interest debt, 3) Start with a conservative ETF like Vanguard LifeStrategy 20/80.",
    "best savings account": "High-yield savings accounts currently offer 4-5% APY. Online banks like Ally, Marcus, or SoFi are great options with FDIC insurance.",
    "retirement planning": "With your current savings rate of $850/month, you're on track for a comfortable retirement at 65. Increasing to $1000/month could let you retire 3 years earlier."
};

function getMockResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    for (const [key, response] of Object.entries(mockResponses)) {
        if (lowerMessage.includes(key)) {
            return response;
        }
    }
    return "Thanks for your question! Based on your profile, I'd recommend starting with our 'Beginner's Guide to Investing' in the Learn section. Would you like me to explain a specific financial topic?";
}

// ============================================
// CHAT FUNCTIONALITY (WORKS WITH OR WITHOUT API)
// ============================================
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

function addTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typingIndicator';
    typingDiv.style.background = '#e2e8f0';
    typingDiv.style.padding = '10px';
    typingDiv.style.borderRadius = '12px';
    typingDiv.style.marginBottom = '12px';
    typingDiv.innerHTML = '<strong>🤖 Advisor:</strong> <em>thinking...</em>';
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

async function handleSend() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Add user message
    addMessage(message, true);
    chatInput.value = '';
    
    // Show typing indicator
    addTypingIndicator();
    
    // Try API first, fallback to mock
    const apiResponse = await sendToAPI(message);
    removeTypingIndicator();
    
    if (apiResponse) {
        // API worked!
        addMessage(apiResponse, false);
    } else {
        // API failed, use mock response
        setTimeout(() => {
            const response = getMockResponse(message);
            addMessage(response, false);
        }, 500);
    }
}

// Event listeners
if (sendBtn) {
    sendBtn.addEventListener('click', handleSend);
}
if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
}

// Click on suggestion chips
document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        chatInput.value = chip.textContent;
        handleSend();
    });
});

// Optional: Show API status on page load
async function checkAPIStatus() {
    try {
        const response = await fetch(`${API_URL}/health`);
        if (response.ok) {
            console.log("✅ Connected to Wealth Advisor API");
            addSystemMessage("🟢 Live API connected");
        } else {
            console.log("⚠️ Using offline mode (API unavailable)");
            addSystemMessage("🟡 Using offline demo mode");
        }
    } catch (error) {
        console.log("🔌 Offline mode - using mock responses");
        addSystemMessage("🔌 Demo mode - AI responses are simulated");
    }
}

function addSystemMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.style.textAlign = 'center';
    msgDiv.style.fontSize = '11px';
    msgDiv.style.color = '#64748b';
    msgDiv.style.padding = '8px';
    msgDiv.style.marginBottom = '8px';
    msgDiv.textContent = text;
    chatMessages.insertBefore(msgDiv, chatMessages.firstChild);
}

// Check API status when page loads
setTimeout(checkAPIStatus, 1000);
