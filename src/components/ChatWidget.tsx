import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, X, Send, Bot, User, Sparkles } from 'lucide-react';

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: "Hi there! 👋 I'm APEX Arc's AI assistant. I can help you explore career paths, understand assessment results, or answer questions about different professions. What would you like to know?",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lower = userMessage.toLowerCase();
    
    if (lower.includes('career') || lower.includes('job')) {
      return "Great question about careers! Based on our database, some of the fastest-growing fields include Technology, Healthcare, and Data Science. Would you like to explore any specific career path? You can also take our assessment for personalized recommendations!";
    }
    
    if (lower.includes('assessment') || lower.includes('test') || lower.includes('quiz')) {
      return "Our career assessment takes about 10-15 minutes and covers your interests, strengths, and preferences. It uses AI to match you with the best career paths. Ready to start? Head to the Assessment page!";
    }
    
    if (lower.includes('salary') || lower.includes('money') || lower.includes('pay')) {
      return "Salary varies significantly by field and experience level. For example, Software Engineers can earn ₹6L-25L+, while Data Scientists might earn ₹8L-30L+. Check individual career pages for detailed salary information!";
    }
    
    if (lower.includes('skill') || lower.includes('learn')) {
      return "Building the right skills is crucial! I recommend starting with online platforms like Coursera, Udemy, and edX. Each career path on our platform lists the key skills you'll need. Would you like skill recommendations for a specific career?";
    }
    
    if (lower.includes('help') || lower.includes('how')) {
      return "I can help you with:\n• Exploring different career paths\n• Understanding assessment results\n• Getting salary and growth information\n• Finding skill-building resources\n• General career guidance\n\nJust ask me anything!";
    }
    
    return "That's an interesting question! I'd recommend checking out our career explorer page for detailed information. You can also take our AI-powered assessment for personalized recommendations. Is there anything specific about a career you'd like to know?";
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const botResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(inputValue),
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const suggestions = [
    'What careers match me?',
    'How to start in tech?',
    'Career assessment tips',
    'Salary expectations?',
  ];

  return (
    <>
      {/* Chat FAB */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-br from-[#6C5CE7] to-[#a855f7] text-white shadow-xl shadow-[#6C5CE7]/30 hover:shadow-2xl hover:shadow-[#6C5CE7]/40 hover:scale-110 transition-all duration-300 group"
          aria-label="Open chat"
        >
          <MessageCircle className="h-6 w-6 group-hover:rotate-12 transition-transform" />
          {/* Ping indicator */}
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#FF6B6B] rounded-full border-2 border-white animate-breathe" />
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[520px] bg-white rounded-2xl shadow-2xl shadow-gray-300/40 border border-gray-100 flex flex-col overflow-hidden animate-scale-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#6C5CE7] to-[#a855f7] p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">APEX Arc AI</h3>
                <p className="text-white/60 text-xs">Career guidance assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/20 transition-colors text-white/80 hover:text-white"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ maxHeight: '300px' }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
              >
                <div className={`flex items-end space-x-2 max-w-[85%] ${
                  msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
                    msg.sender === 'bot'
                      ? 'bg-[#6C5CE7]/10'
                      : 'bg-[#FF6B6B]/10'
                  }`}>
                    {msg.sender === 'bot' ? (
                      <Bot className="h-4 w-4 text-[#6C5CE7]" />
                    ) : (
                      <User className="h-4 w-4 text-[#FF6B6B]" />
                    )}
                  </div>

                  {/* Bubble */}
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-br from-[#6C5CE7] to-[#a855f7] text-white rounded-br-md'
                      : 'bg-gray-50 border border-gray-100 text-gray-700 rounded-bl-md'
                  }`}>
                    {msg.text.split('\n').map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < msg.text.split('\n').length - 1 && <br />}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-full bg-[#6C5CE7]/10 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-[#6C5CE7]" />
                </div>
                <div className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 rounded-bl-md">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 rounded-full bg-[#6C5CE7]/40 animate-bounce" style={{ animationDelay: '0s' }} />
                    <div className="w-2 h-2 rounded-full bg-[#6C5CE7]/40 animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <div className="w-2 h-2 rounded-full bg-[#6C5CE7]/40 animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 1 && (
            <div className="px-4 pb-2">
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setInputValue(suggestion);
                      handleSendMessage();
                    }}
                    className="px-3 py-1.5 bg-[#6C5CE7]/6 text-[#6C5CE7] rounded-full text-xs font-medium hover:bg-[#6C5CE7]/12 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex items-center space-x-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about careers..."
                className="flex-1 bg-gray-50 border-gray-100 focus:border-[#6C5CE7]/50 focus:ring-1 focus:ring-[#6C5CE7]/10 text-sm rounded-xl"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="p-2.5 rounded-xl bg-gradient-to-br from-[#FF6B6B] to-[#FFA07A] text-white disabled:opacity-40 hover:shadow-lg hover:shadow-[#FF6B6B]/20 transition-all duration-200 disabled:hover:shadow-none"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatWidget;
