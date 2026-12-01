import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Bot,
  Send,
  X,
  Minimize2,
  Maximize2,
  RotateCcw,
  User,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Compass,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import aiApi from '../../api/aiApi';

export default function FloatingAIChatbot() {
  const { user } = useAuth();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [hasUnread, setHasUnread] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const studentName = user?.name ? user.name.split(' ')[0] : 'there';
  const targetCareerTitle = user?.targetCareer?.title || 'Tech Engineering';

  // Quick suggestion chips
  const quickPrompts = [
    'What should I learn next?',
    'How do I improve my resume ATS score?',
    'Top 5 interview questions for ' + targetCareerTitle,
    'Recommend a portfolio project to get hired',
    'How can I boost my placement probability?',
  ];

  // Initialize with welcoming message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          message: `Hi ${studentName}! 👋 I'm your **SkillBridge AI Career Mentor**.\n\nI have full visibility into your profile, target role (**${targetCareerTitle}**), and skill gaps. How can I help you today?`,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  }, [studentName, targetCareerTitle]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // If user is already on the dedicated full-page /student/ai-assistant, hide the floating widget to avoid duplicates
  if (location.pathname === '/student/ai-assistant') {
    return null;
  }

  const handleSendMessage = async (customText = null) => {
    const textToSend = customText || inputText;
    if (!textToSend || !textToSend.trim() || isLoading) return;

    const trimmed = textToSend.trim();
    setInputText('');

    const tempUserMsg = {
      id: 'usr_' + Date.now(),
      role: 'user',
      message: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setIsLoading(true);

    try {
      const res = await aiApi.sendMessage(trimmed, conversationId);

      if (res?.success && res.message) {
        if (res.conversationId && !conversationId) {
          setConversationId(res.conversationId);
        }

        const aiMsg = {
          id: res.assistantMessage?._id || 'ai_' + Date.now(),
          role: 'assistant',
          message: res.message,
          createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, aiMsg]);
        if (!isOpen) {
          setHasUnread(true);
        }
      } else {
        throw new Error(res?.message || 'Unexpected response from AI service');
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          role: 'assistant',
          message:
            "I'm currently recalibrating my models. Here is a quick tip: continue building hands-on projects and verify your core skill competencies in the Assessment tab!",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetChat = () => {
    setConversationId(null);
    setMessages([
      {
        id: 'welcome_new',
        role: 'assistant',
        message: `Fresh conversation started! Ask me anything about ${targetCareerTitle}, system design, or interview tactics.`,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 text-white font-semibold shadow-[0_8px_30px_rgba(245,158,11,0.35)] hover:shadow-[0_12px_40px_rgba(245,158,11,0.55)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border border-amber-300/30"
            aria-label="Open AI Career Assistant"
          >
            {/* Live Green Status Pulse */}
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>

            <Sparkles className="w-5 h-5 text-amber-200 group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-xs tracking-wide font-bold hidden sm:inline">Ask AI Mentor</span>

            {/* Unread Message Dot */}
            {hasUnread && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-500 border-2 border-[#07090E] rounded-full animate-bounce" />
            )}
          </button>
        )}
      </div>

      {/* Pop-up Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[94vw] sm:w-[410px] h-[590px] max-h-[85vh] flex flex-col bg-[#0A0D15]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          role="dialog"
          aria-label="SkillBridge AI Assistant Chat"
        >
          {/* Header */}
          <div className="p-3.5 sm:p-4 bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-transparent border-b border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0A0D15]" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white truncate tracking-tight">
                    SkillBridge AI Mentor
                  </h3>
                  <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    Live
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                  <span>Target:</span>
                  <span className="text-amber-400 font-medium">{targetCareerTitle}</span>
                </p>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1 text-slate-400">
              <button
                onClick={handleResetChat}
                title="Restart conversation"
                className="p-1.5 rounded-lg hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                aria-label="New chat"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <Link
                to="/student/ai-assistant"
                onClick={() => setIsOpen(false)}
                title="Open in Full Page Assistant"
                className="p-1.5 rounded-lg hover:text-amber-400 hover:bg-white/[0.08] transition-colors cursor-pointer"
                aria-label="Full screen assistant"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={() => setIsOpen(false)}
                title="Minimize chatbot"
                className="p-1.5 rounded-lg hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                aria-label="Close chatbot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Conversation Thread Area */}
          <div className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-white/10 text-xs leading-relaxed">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl shadow-sm ${
                      isUser
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-medium rounded-tr-none shadow-orange-500/10'
                        : 'bg-white/[0.05] border border-white/10 text-slate-200 rounded-tl-none'
                    }`}
                  >
                    <div className="whitespace-pre-wrap select-text break-words">
                      {msg.message}
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-6 h-6 rounded-lg bg-white/10 text-slate-300 flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-bold">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Loader Indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 text-slate-400 text-xs py-1">
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <div className="bg-white/[0.05] border border-white/10 px-3 py-2 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips (horizontal scroll) */}
          <div className="px-3 py-2 border-t border-white/[0.06] bg-black/20 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                disabled={isLoading}
                className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] hover:text-amber-300 text-slate-400 border border-white/10 transition-colors flex-shrink-0 cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Footer Input Bar */}
          <div className="p-3 border-t border-white/[0.08] bg-[#07090E]/90 flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything (e.g., resume tips, mock questions)..."
              disabled={isLoading}
              className="flex-1 bg-white/[0.05] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 disabled:opacity-50"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim() || isLoading}
              className="p-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-orange-500/20"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
