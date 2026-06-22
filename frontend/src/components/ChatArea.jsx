import React, { useEffect, useRef } from 'react';
import { Menu, Terminal, Zap, Code, BookOpen } from 'lucide-react';
import MessageItem from './MessageItem';

const SUGGESTIONS = [
  {
    icon: <Terminal size={18} style={{ color: 'hsl(199, 89%, 48%)' }} />,
    title: 'Kubernetes Pod Lifecycle',
    desc: 'Explain what happens when a Pod starts up.',
    prompt: 'Explain the lifecycle of a Kubernetes Pod from creation to termination.'
  },
  {
    icon: <Code size={18} style={{ color: 'hsl(263, 80%, 65%)' }} />,
    title: 'FastAPI CORS Setup',
    desc: 'Provide a clean config template.',
    prompt: 'Show how to properly configure CORS in a FastAPI backend.'
  },
  {
    icon: <BookOpen size={18} style={{ color: 'hsl(142, 70%, 45%)' }} />,
    title: 'Stateless vs Stateful App',
    desc: 'What is the main difference?',
    prompt: 'Explain stateless vs stateful architectures for cloud deployment.'
  },
  {
    icon: <Zap size={18} style={{ color: 'hsl(45, 93%, 47%)' }} />,
    title: 'Vite Environment Variables',
    desc: 'How to setup in frontend.',
    prompt: 'Show how to use environment variables in a React + Vite app.'
  }
];

/**
 * ChatArea component houses the main scrolling conversational message threads.
 * Triggers auto-scrolling to current updates and renders beautiful welcome states when idle.
 */
export default function ChatArea({
  messages,
  loading,
  error,
  onSend,
  onToggleSidebar
}) {
  const messagesEndRef = useRef(null);

  // Smooth scroll container to bottom when messages list size shifts
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, error]);

  return (
    <main className="chat-area">
      <header className="chat-header">
        <button
          className="sidebar-toggle"
          onClick={onToggleSidebar}
          title="Toggle Navigation Sidebar"
          aria-label="Toggle navigation sidebar"
        >
          <Menu size={20} />
        </button>
        
        <div className="chat-title-info">
          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>AI Chat Assistant</div>
          <div className="chat-model-badge">llama-3.1-8b-instant</div>
        </div>
        
        <div style={{ width: 32 }} /> {/* Spacer to align title center */}
      </header>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="welcome-container">
            <div className="welcome-logo">🤖</div>
            <h2 className="welcome-title">How can I help you today?</h2>
            <p className="welcome-subtitle">
              Submit your prompt below to receive AI-generated insights from Gemini. Or select one of the suggested prompts:
            </p>
            
            <div className="suggestions-grid">
              {SUGGESTIONS.map((s, index) => (
                <button
                  key={index}
                  className="suggestion-card"
                  onClick={() => onSend(s.prompt)}
                  aria-label={`Send suggested prompt: ${s.title}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    {s.icon}
                    <span className="suggestion-prompt">{s.title}</span>
                  </div>
                  <div className="suggestion-desc">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <MessageItem key={index} role={msg.role} text={msg.text} />
          ))
        )}

        {/* Floating animated loading spinner/loader */}
        {loading && (
          <div className="message-row ai">
            <div className="avatar ai">AI</div>
            <div className="message-content">
              <div className="loader-container">
                <span>Generating response</span>
                <div className="loader-dots">
                  <span className="loader-dot" />
                  <span className="loader-dot" />
                  <span className="loader-dot" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Display connection/logical error banners */}
        {error && (
          <div className="error-banner" role="alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Anchor point to target scroll behavior */}
        <div ref={messagesEndRef} />
      </div>
    </main>
  );
}
