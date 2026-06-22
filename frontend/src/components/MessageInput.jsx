import React, { useRef, useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * MessageInput component captures the user prompts.
 * Features an auto-expanding height textarea and listens for keybind submissions (Enter vs Shift+Enter).
 */
export default function MessageInput({ onSend, disabled }) {
  const [prompt, setPrompt] = useState('');
  const textareaRef = useRef(null);

  // Automatically grow/shrink the textarea height relative to input contents
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; // Reset height to recalculate scrollHeight
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [prompt]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!prompt.trim() || disabled) return;
    onSend(prompt.trim());
    setPrompt('');
  };

  const handleKeyDown = (e) => {
    // If user hits 'Enter' without pressing 'Shift', submit the form
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="input-container">
      <form onSubmit={handleSubmit} className="input-box-wrapper">
        <textarea
          ref={textareaRef}
          className="input-textarea"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask MyKubeGPT anything..."
          rows={1}
          disabled={disabled}
          aria-label="Ask MyKubeGPT anything"
        />
        <button 
          type="submit" 
          className="send-btn" 
          disabled={disabled || !prompt.trim()}
          title="Send message"
          aria-label="Send prompt to AI"
        >
          <ArrowUp size={20} />
        </button>
      </form>
    </div>
  );
}
