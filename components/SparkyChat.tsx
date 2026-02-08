
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Bot } from 'lucide-react';
import { getAITutorResponse } from '../services/geminiService';
import { Grade } from '../types';

interface SparkyChatProps {
  grade: Grade;
}

const SparkyChat: React.FC<SparkyChatProps> = ({ grade }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ text: string; isBot: boolean }[]>([
    { text: "Hi there! I'm Sparky! Ask me anything about your lessons!", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
    setLoading(true);

    const response = await getAITutorResponse(userMsg, grade);
    setMessages(prev => [...prev, { text: response || "Something went wrong!", isBot: true }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-white w-80 h-96 rounded-2xl shadow-2xl flex flex-col overflow-hidden border-4 border-yellow-400">
          <div className="bg-yellow-400 p-3 flex justify-between items-center text-white font-bold">
            <div className="flex items-center gap-2">
              <Bot className="w-6 h-6" />
              <span>Sparky Tutor</span>
            </div>
            <button onClick={() => setIsOpen(false)}><X className="w-6 h-6" /></button>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-yellow-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.isBot ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.isBot ? 'bg-white text-gray-800' : 'bg-blue-500 text-white'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-gray-400 italic">Sparky is thinking...</div>}
          </div>

          <div className="p-3 bg-white border-t border-gray-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Sparky..."
              className="flex-1 px-3 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <button
              onClick={handleSend}
              className="bg-yellow-400 p-2 rounded-full text-white hover:bg-yellow-500"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-yellow-400 p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center gap-2 group"
        >
          <Bot className="w-8 h-8 text-white" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-white font-bold whitespace-nowrap">
            Chat with Sparky!
          </span>
        </button>
      )}
    </div>
  );
};

export default SparkyChat;
