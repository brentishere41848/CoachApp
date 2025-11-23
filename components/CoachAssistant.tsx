import React, { useState, useRef, useEffect } from 'react';
import { chatWithCoach } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Send, User, Bot, Loader2 } from 'lucide-react';

export const CoachAssistant: React.FC = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Hoi Coach! Waarmee kan ik je helpen vandaag? Vraag me gerust naar tactieken, spelregels of tips voor je team.' }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Prepare history for API (excluding the latest user message which is sent separately, 
      // but the service function handles history + new message logic usually. 
      // The provided `chatWithCoach` service takes history.
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await chatWithCoach(history, userMsg.text);
      
      const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: 'Sorry, ik kon even geen verbinding maken.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 m-2 sm:m-4">
       <div className="bg-gradient-to-r from-green-600 to-green-700 p-4 text-white shadow-sm flex-shrink-0">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Bot size={24} /> AI Assistent
          </h2>
          <p className="text-sm opacity-90">Stel je tactische vragen</p>
       </div>

       <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
               <div className={`flex max-w-[85%] sm:max-w-[75%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
                  }`}>
                    {/* Basic formatting support */}
                    {msg.text.split('\n').map((line, i) => (
                        <React.Fragment key={i}>
                            {line}
                            {i < msg.text.split('\n').length - 1 && <br />}
                        </React.Fragment>
                    ))}
                  </div>
               </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start">
               <div className="flex max-w-[75%] gap-2">
                 <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} />
                 </div>
                 <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-200 shadow-sm flex items-center">
                    <Loader2 size={16} className="animate-spin text-gray-400" />
                 </div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
       </div>

       <div className="p-4 bg-white border-t border-gray-200 flex-shrink-0">
         <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Bijv: Hoe speel ik tegen een 4-4-2 formatie?"
              className="flex-grow rounded-full border border-gray-300 px-4 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-shadow"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || loading}
              className="bg-green-600 text-white p-2.5 rounded-full hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              <Send size={20} />
            </button>
         </form>
       </div>
    </div>
  );
};
