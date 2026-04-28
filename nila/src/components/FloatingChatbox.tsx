import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const AI_RESPONSES = [
    'I understand your concern. Our team has been notified and will respond promptly.',
    'Thank you for reporting. Please ensure you have provided accurate location details.',
    'Your safety is our priority. If this is an emergency, please call 112 immediately.',
    'The relevant authorities have been alerted. You will receive updates via this app.',
    'We take all reports seriously. Expected response time is 30–60 minutes.',
    'Please stay safe and avoid the affected area until authorities clear it.',
    'Your complaint ID has been logged. Track it under "Track Status" in the menu.',
];

export const FloatingChatbox = () => {
    const { chatHistory, addChatMessage } = useAppStore();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatHistory, isOpen, isTyping]);

    const handleSend = () => {
        const trimmed = input.trim();
        if (!trimmed || isTyping) return;
        setInput('');

        addChatMessage({ role: 'user', content: trimmed });
        setIsTyping(true);

        setTimeout(() => {
            const response = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
            addChatMessage({ role: 'assistant', content: response });
            setIsTyping(false);
        }, 1200 + Math.random() * 800);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="relative">
            {/* Chat Popover */}
            {isOpen && (
                <div className="absolute bottom-16 right-0 w-[320px] sm:w-[360px] rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl shadow-black/60 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-200">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-900/80 to-indigo-900/80 border-b border-slate-700">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center">
                                <Bot className="h-4 w-4 text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-white">NILA Assistant</p>
                                <p className="text-[10px] text-green-400">● Online</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 max-h-[320px] min-h-[200px]">
                        {chatHistory.length === 0 && (
                            <div className="text-center py-6">
                                <Bot className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                                <p className="text-xs text-slate-500">Hi! I'm NILA's AI assistant.<br />How can I help you today?</p>
                            </div>
                        )}
                        {chatHistory.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                {msg.role === 'assistant' && (
                                    <div className="w-6 h-6 rounded-full bg-blue-900/60 flex items-center justify-center shrink-0 mt-0.5">
                                        <Bot className="h-3 w-3 text-blue-400" />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[240px] px-3 py-2 text-xs leading-relaxed ${msg.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-xl rounded-tr-none'
                                        : 'bg-slate-800 text-slate-200 rounded-xl rounded-tl-none'
                                        }`}
                                >
                                    {msg.content}
                                </div>
                                {msg.role === 'user' && (
                                    <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                                        <User className="h-3 w-3 text-slate-400" />
                                    </div>
                                )}
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex gap-2 items-center">
                                <div className="w-6 h-6 rounded-full bg-blue-900/60 flex items-center justify-center shrink-0">
                                    <Bot className="h-3 w-3 text-blue-400" />
                                </div>
                                <div className="bg-slate-800 rounded-xl rounded-tl-none px-3 py-2 flex items-center gap-1">
                                    <Loader2 className="h-3 w-3 text-slate-400 animate-spin" />
                                    <span className="text-xs text-slate-500">Typing...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-3 border-t border-slate-800 flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a message..."
                            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim() || isTyping}
                            className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                        >
                            <Send className="h-3.5 w-3.5 text-white" />
                        </button>
                    </div>
                </div>
            )}

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen((v) => !v)}
                className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 shadow-2xl shadow-blue-900/50 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
                title="NILA AI Assistant"
                aria-label="Open AI Assistant chat"
            >
                {isOpen ? (
                    <X className="h-6 w-6 text-white" />
                ) : (
                    <MessageCircle className="h-6 w-6 text-white" />
                )}
            </button>
        </div>
    );
};
