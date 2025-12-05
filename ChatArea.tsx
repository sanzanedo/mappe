import React, { useState, useEffect, useRef } from 'react';
import { Message, Monument } from '../types';

interface ChatAreaProps {
  monument: Monument;
  messages: Message[];
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
  isPlayingAudio: boolean;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ 
  monument, 
  messages, 
  onSendMessage, 
  isProcessing,
  isPlayingAudio 
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Setup Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US'; // User speaks English
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        onSendMessage(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [onSendMessage]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-t-2xl shadow-inner">
      {/* Header */}
      <div className="bg-pisaRed text-white p-4 rounded-t-2xl flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-yellow-400 overflow-hidden">
             <img src={`https://picsum.photos/seed/${monument.id}/200`} alt="Tourist" className="w-full h-full object-cover" />
          </div>
          <div>
            <h3 className="font-bold text-sm">Tourist @ {monument.name}</h3>
            <p className="text-xs text-red-100 opacity-90">Spiega in Inglese!</p>
          </div>
        </div>
        {isPlayingAudio && (
            <div className="flex space-x-1 items-end h-4">
                <div className="w-1 bg-white animate-pulse h-2"></div>
                <div className="w-1 bg-white animate-pulse h-4 animation-delay-100"></div>
                <div className="w-1 bg-white animate-pulse h-3 animation-delay-200"></div>
            </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl shadow-sm text-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isProcessing && (
           <div className="flex justify-start">
             <div className="bg-gray-100 p-3 rounded-2xl rounded-bl-none text-xs text-gray-500 italic">
               Thinking... <i className="fas fa-circle-notch fa-spin ml-1"></i>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100 flex items-center space-x-2">
        <button 
          onClick={toggleListening}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-lg ${
            isListening ? 'bg-red-500 animate-pulse text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <i className={`fas ${isListening ? 'fa-stop' : 'fa-microphone'}`}></i>
        </button>
        
        <input 
          type="text" 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type or speak explanation..."
          className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pisaRed/50"
        />
        
        <button 
          onClick={handleSend}
          disabled={!inputText.trim() || isProcessing}
          className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 disabled:opacity-50 shadow-md"
        >
          <i className="fas fa-paper-plane text-xs"></i>
        </button>
      </div>
    </div>
  );
};