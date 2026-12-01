import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  HelpCircle,
  Plus,
  Trash2,
  MessageSquare,
  AlertCircle,
  RefreshCw,
  Target,
  Award,
  FileText,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import aiApi from '../../api/aiApi';

export default function AIAssistant() {
  const { user } = useAuth();

  // State
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingConversations, setIsFetchingConversations] = useState(true);
  const [studentTelemetry, setStudentTelemetry] = useState(null);
  const [errorBanner, setErrorBanner] = useState('');

  const messagesEndRef = useRef(null);

  // Suggested technical prompts
  const suggestedPrompts = [
    'What should I learn next based on my diagnostic assessment?',
    'How can I improve my resume ATS score and keywords?',
    'What top 5 technical interview questions should I prepare for?',
    'Which portfolio project should I build for my target career?',
    'How can I close my high-priority skill gaps faster?',
    'How do I prepare for React & JavaScript live coding rounds?',
    'Explain the difference between SQL and NoSQL for system design',
    'What should I do if my ATS resume score is below 70%?',
    'How do I prepare for behavioral and HR rounds in campus drives?',
    'How do I highlight my capstone projects on GitHub and LinkedIn?',
  ];

  // Auto-scroll helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initial Load: Fetch student telemetry and conversations
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsFetchingConversations(true);
    setErrorBanner('');
    try {
      // 1. Fetch Student Telemetry Context
      const contextRes = await aiApi.getStudentContext();
      if (contextRes?.success && contextRes.context) {
        setStudentTelemetry(contextRes.context);
      }

      // 2. Fetch Past Conversations
      const convRes = await aiApi.getConversations();
      if (convRes?.success && Array.isArray(convRes.conversations)) {
        setConversations(convRes.conversations);

        // If there are existing conversations, select the latest one
        if (convRes.conversations.length > 0) {
          selectConversation(convRes.conversations[0]._id);
        } else {
          // Initialize fresh greeting
          initDefaultGreeting(contextRes?.context);
        }
      } else {
        initDefaultGreeting(contextRes?.context);
      }
    } catch (err) {
      console.error('Failed to load AI Assistant initial data:', err);
      setErrorBanner('Could not synchronize your learning telemetry. Please try refreshing.');
    } finally {
      setIsFetchingConversations(false);
    }
  };

  const initDefaultGreeting = (telemetry) => {
    const studentName = user?.name || 'Student';
    const careerTitle =
      telemetry?.targetCareer?.title || user?.targetCareer?.title || 'Engineering';
    const scoreText =
      telemetry?.diagnosticAssessment?.score !== undefined
        ? ` (Diagnostic Score: ${telemetry.diagnosticAssessment.score}%)`
        : '';

    setMessages([
      {
        _id: 'welcome-msg',
        role: 'assistant',
        message: `Hello ${studentName}! I am your SkillBridge AI Career Advisor & Placement Mentor. I have reviewed your profile for **${careerTitle}**${scoreText}. Ask me anything about your learning roadmap, project blueprints, or resume preparation!`,
        createdAt: new Date().toISOString(),
      },
    ]);
    setActiveConversationId(null);
  };

  // Select existing conversation
  const selectConversation = async (conversationId) => {
    if (activeConversationId === conversationId) return;
    setActiveConversationId(conversationId);
    setErrorBanner('');

    try {
      const res = await aiApi.getConversation(conversationId);
      if (res?.success) {
        setMessages(res.messages || []);
        if (res.contextSummary) {
          // Update telemetry summary
          setStudentTelemetry((prev) => ({
            ...prev,
            targetCareer: { title: res.contextSummary.targetCareer },
            diagnosticAssessment: {
              score: res.contextSummary.assessmentScore,
            },
          }));
        }
      }
    } catch (err) {
      console.error('Failed to load conversation history:', err);
      setErrorBanner('Failed to load conversation history.');
    }
  };

  // Create new blank conversation
  const handleNewChat = () => {
    setActiveConversationId(null);
    initDefaultGreeting(studentTelemetry);
  };

  // Delete conversation
  const handleDeleteConversation = async (e, convId) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this conversation?')) return;

    try {
      await aiApi.deleteConversation(convId);
      const updatedList = conversations.filter((c) => c._id !== convId);
      setConversations(updatedList);

      if (activeConversationId === convId) {
        if (updatedList.length > 0) {
          selectConversation(updatedList[0]._id);
        } else {
          handleNewChat();
        }
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
      alert('Could not delete conversation.');
    }
  };

  // Send message
  const handleSendMessage = async (customPrompt) => {
    const textToSend = customPrompt || inputText;
    if (!textToSend || !textToSend.trim() || isLoading) return;

    const trimmed = textToSend.trim();
    setInputText('');
    setErrorBanner('');

    // Optimistically append student message
    const optimisticUserMsg = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      message: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setIsLoading(true);

    try {
      const res = await aiApi.sendMessage(trimmed, activeConversationId);

      if (res?.success) {
        const assistantReply = {
          _id: res.assistantMessage?._id || `reply-${Date.now()}`,
          role: 'assistant',
          message: res.message,
          createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantReply]);

        // If this was a new conversation, update conversation tracking
        if (!activeConversationId && res.conversationId) {
          setActiveConversationId(res.conversationId);
          // Refresh conversations sidebar
          const convListRes = await aiApi.getConversations();
          if (convListRes?.success) {
            setConversations(convListRes.conversations);
          }
        }
      } else {
        throw new Error(res?.message || 'Failed to generate advice');
      }
    } catch (err) {
      console.error('Chat error:', err);
      const errorReply = {
        _id: `err-${Date.now()}`,
        role: 'assistant',
        message:
          '⚠️ I encountered an error retrieving advice. Please ensure the backend server is reachable and try again.',
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to render markdown-like formatted text cleanly
  const renderFormattedMessage = (text) => {
    if (!text) return null;

    // Check for development fallback notice
    const isDevFallback = text.includes('AI service is not configured');

    const lines = text.split('\n');

    return (
      <div className="space-y-2 text-sm leading-relaxed">
        {isDevFallback && (
          <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Development Fallback Active</p>
              <p className="mt-0.5 text-amber-700">
                To receive live AI responses, add your <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">AI_API_KEY</code> (Google Gemini or OpenAI key) to the backend <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">.env</code> file. Your student telemetry context is already fully extracted and formatted on the server.
              </p>
            </div>
          </div>
        )}

        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={idx} className="h-1" />;

          // Bullet point
          if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="text-brand-500 font-bold">•</span>
                <span>{formatInlineText(trimmed.slice(2))}</span>
              </div>
            );
          }

          // Numbered list (e.g. "1. ")
          const matchNum = trimmed.match(/^(\d+)\.\s+(.*)/);
          if (matchNum) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="font-bold text-brand-600 text-xs mt-0.5">
                  {matchNum[1]}.
                </span>
                <span>{formatInlineText(matchNum[2])}</span>
              </div>
            );
          }

          // Regular paragraph
          return <p key={idx}>{formatInlineText(trimmed)}</p>;
        })}
      </div>
    );
  };

  // Helper for bold formatting: **bold**
  const formatInlineText = (str) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Header */}
      <PageHeader
        badge="Context-Aware Mentorship"
        title="SkillBridge AI Career Assistant"
        subtitle="Your personalized placement mentor powered by live diagnostic scores, skill gaps, learning roadmap, and resume ATS telemetry."
      />

      {/* Student Learning Telemetry Bar */}
      {studentTelemetry && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0A0D15]/90 p-4 rounded-2xl border border-white/[0.08] backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          {/* Target Career */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 border-r border-white/[0.08] last:border-none">
            <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Target className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Target Role</p>
              <p className="text-xs font-bold text-white truncate">
                {studentTelemetry.targetCareer?.title || 'Not Selected'}
              </p>
            </div>
          </div>

          {/* Diagnostic Assessment */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 border-r border-white/[0.08] last:border-none">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Diagnostic Score</p>
              <p className="text-xs font-bold text-white truncate font-mono">
                {studentTelemetry.diagnosticAssessment?.score !== undefined
                  ? `${studentTelemetry.diagnosticAssessment.score}% (${studentTelemetry.diagnosticAssessment.performance || 'Verified'})`
                  : 'Pending'}
              </p>
            </div>
          </div>

          {/* High Priority Skill Gap */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 border-r border-white/[0.08] last:border-none">
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Top Skill Gap</p>
              <p className="text-xs font-bold text-amber-400 truncate">
                {studentTelemetry.skillGaps?.highPriority?.[0]?.skill ||
                  studentTelemetry.skillGaps?.high?.[0]?.skill ||
                  'No critical gaps'}
              </p>
            </div>
          </div>

          {/* Resume ATS Score */}
          <div className="flex items-center gap-2.5 px-3 py-1.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Resume ATS</p>
              <p className="text-xs font-bold text-white truncate font-mono">
                {studentTelemetry.resumeSummary?.atsScore
                  ? `${studentTelemetry.resumeSummary.atsScore}/100`
                  : 'Not Uploaded'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {errorBanner && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-300 text-sm flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
            <span>{errorBanner}</span>
          </div>
          <button
            onClick={loadInitialData}
            className="text-xs font-semibold text-amber-400 hover:text-amber-300 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Suggested Prompts Pills */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 flex-shrink-0">
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            Suggested:
          </span>
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              disabled={isLoading}
              className="whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/10 hover:border-amber-400/30 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xs active:scale-95"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Main Container: Sidebar + Chat Thread */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Sidebar: Conversations Manager */}
        <Card padding="none" className="h-[580px] flex flex-col overflow-hidden shadow-sm lg:col-span-1 border-white/[0.08] bg-[#0A0D15]/90 rounded-2xl">
          <div className="p-3.5 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Conversations</span>
            </div>
            <Button
              onClick={handleNewChat}
              variant="outline"
              size="sm"
              icon={Plus}
              className="text-xs py-1 px-2.5 border-white/20 text-white hover:bg-white/[0.08]"
            >
              New
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 divide-y divide-white/[0.04]">
            {isFetchingConversations ? (
              <div className="flex items-center justify-center h-32 text-xs text-slate-400">
                <RefreshCw className="w-4 h-4 animate-spin mr-2 text-amber-400" /> Loading chats...
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                <p className="font-medium text-slate-300">No past conversations</p>
                <p className="mt-1">Send your first question to begin saving chats.</p>
              </div>
            ) : (
              conversations.map((c) => {
                const isActive = c._id === activeConversationId;
                return (
                  <div
                    key={c._id}
                    onClick={() => selectConversation(c._id)}
                    className={`group flex items-center justify-between p-2.5 rounded-xl text-left cursor-pointer transition-all ${
                      isActive
                        ? 'bg-white/[0.08] text-white font-semibold border border-white/10 shadow-xs'
                        : 'hover:bg-white/[0.04] text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-xs truncate">{c.title || 'Untitled Session'}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(c.lastMessageAt || c.updatedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleDeleteConversation(e, c._id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 rounded transition-opacity"
                      title="Delete conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Right Pane: Live Chat Thread */}
        <Card padding="none" className="h-[580px] flex flex-col justify-between overflow-hidden shadow-sm lg:col-span-3 border-white/[0.08] bg-[#0A0D15]/90 rounded-2xl">
          {/* Active Conversation Top Bar */}
          <div className="p-3.5 px-5 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse" />
              <div>
                <p className="text-xs font-bold text-white">
                  {conversations.find((c) => c._id === activeConversationId)?.title ||
                    'Active Mentorship Session'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {messages.length} messages in current thread
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded-full font-medium border border-amber-400/30">
                <Sparkles className="w-3 h-3 text-amber-400" /> Live Telemetry Linked
              </span>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-4 bg-[#07090E]/80">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user' || msg.sender === 'user';
              return (
                <div
                  key={msg._id || index}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs flex-shrink-0 font-bold shadow-xs ${
                      isUser
                        ? 'bg-amber-400 text-slate-950 font-black'
                        : 'bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 text-white'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-2xl p-4 rounded-2xl shadow-sm ${
                      isUser
                        ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 font-medium rounded-tr-none shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                        : 'bg-[#0E1322] border border-white/[0.08] text-slate-200 rounded-tl-none'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-sm leading-relaxed font-semibold">{msg.message || msg.text}</p>
                    ) : (
                      renderFormattedMessage(msg.message || msg.text)
                    )}

                    <div
                      className={`text-[10px] mt-2 flex items-center gap-1 ${
                        isUser ? 'text-slate-800 font-medium justify-end' : 'text-slate-400'
                      }`}
                    >
                      <span>
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : ''}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 text-white flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-[#0E1322] border border-white/[0.08] p-4 rounded-2xl rounded-tl-none shadow-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" />
                    <span
                      className="w-2 h-2 rounded-full bg-amber-400 animate-bounce"
                      style={{ animationDelay: '0.2s' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-amber-400 animate-bounce"
                      style={{ animationDelay: '0.4s' }}
                    />
                    <span className="text-xs text-slate-400 font-medium ml-2">
                      Synthesizing personalized advice...
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Textbox Bar */}
          <div className="p-3.5 sm:p-4 border-t border-white/[0.08] bg-[#0A0D15]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                placeholder="Ask about your skill gaps, roadmap, projects, or placement tips..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-amber-400/50 focus:border-amber-400/50 disabled:bg-white/[0.02] transition-colors"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                icon={Send}
                disabled={!inputText.trim() || isLoading}
                className="px-5 bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                {isLoading ? 'Thinking...' : 'Send'}
              </Button>
            </form>
            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1">
              <span>* AI guidance incorporates your verified SkillBridge profile telemetry.</span>
              <span>Press Enter to send</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
