import React from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Bot } from 'lucide-react';

/**
 * MessageItem component represents a single speech bubble in the chat view.
 * Utilizes ReactMarkdown to dynamically parse output syntax (lists, code blocks, tables).
 */
export default function MessageItem({ role, text }) {
  const isUser = role === 'user';

  return (
    <div className={`message-row ${isUser ? 'user' : 'ai'}`}>
      <div className={`avatar ${isUser ? 'user' : 'ai'}`} aria-label={isUser ? 'User Avatar' : 'AI Assistant Avatar'}>
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      <div className="message-content">
        {isUser ? (
          // Render plain text with line breaks preserved for the user
          <p style={{ whiteSpace: 'pre-wrap' }}>{text}</p>
        ) : (
          // Render markdown formatting from AI model response
          <ReactMarkdown>{text}</ReactMarkdown>
        )}
      </div>
    </div>
  );
}
