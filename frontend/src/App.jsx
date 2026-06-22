import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import MessageInput from './components/MessageInput';
import { sendChatMessage, checkBackendHealth } from './services/api';

const SESSION_STORAGE_KEY = 'mykubegpt_chat_sessions';

/**
 * App Orchestrator Component.
 * Integrates state management for active session keys, list entries, loaders, errors, and sidebar triggers.
 */
export default function App() {
  // Initialize sessions state from session-only browser storage
  const [sessions, setSessions] = useState(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  // Track active chat thread selection
  const [activeSessionId, setActiveSessionId] = useState(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.length > 0) return parsed[0].id;
      }
      return null;
    } catch (e) {
      return null;
    }
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState('connecting');

  // Verify API health state on load and run background interval check
  useEffect(() => {
    const verifyHealth = async () => {
      try {
        await checkBackendHealth();
        setBackendStatus('healthy');
      } catch (e) {
        setBackendStatus('offline');
      }
    };

    verifyHealth();
    const interval = setInterval(verifyHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  // Sync session changes back to sessionStorage
  useEffect(() => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  /**
   * Helper to truncate a message to generate a clean, brief sidebar title entry.
   */
  const truncateTitle = (text) => {
    if (text.length <= 26) return text;
    return text.substring(0, 24) + '...';
  };

  /**
   * Instantiates a fresh chat session structure.
   */
  const createNewSession = (firstPromptText = null) => {
    const newId = Date.now().toString();
    const newSession = {
      id: newId,
      title: firstPromptText ? truncateTitle(firstPromptText) : 'New Chat',
      messages: []
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
    return newSession;
  };

  /**
   * Appends messages, invokes the inference API, and updates local state.
   */
  const handleSendMessage = async (promptText) => {
    setError(null);
    setLoading(true);

    let currentSessionId = activeSessionId;
    let targetSession = sessions.find((s) => s.id === currentSessionId);

    // If user starts typing without an active chat session container, generate one
    if (!targetSession) {
      const newSess = createNewSession(promptText);
      currentSessionId = newSess.id;
      targetSession = newSess;
    }

    const userMessage = { role: 'user', text: promptText };
    const updatedMessages = [...targetSession.messages, userMessage];

    // If it's the first message of a 'New Chat', update the tab header title
    const updatedTitle =
      targetSession.messages.length === 0
        ? truncateTitle(promptText)
        : targetSession.title;

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === currentSessionId) {
          return {
            ...s,
            title: updatedTitle,
            messages: updatedMessages
          };
        }
        return s;
      })
    );

    try {
      const data = await sendChatMessage(promptText);
      const aiMessage = { role: 'assistant', text: data.response };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: [...updatedMessages, aiMessage]
            };
          }
          return s;
        })
      );
    } catch (err) {
      setError(err.message || 'Failed to complete inference. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSession = (id) => {
    setActiveSessionId(id);
    setError(null);
  };

  const handleDeleteSession = (id) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
    setError(null);
  };

  const handleNewChat = () => {
    createNewSession();
    setError(null);
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const activeMessages = activeSession ? activeSession.messages : [];

  return (
    <div className="app-container">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        backendStatus={backendStatus}
      />
      
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        flex: 1, 
        position: 'relative', 
        overflow: 'hidden' 
      }}>
        <ChatArea
          messages={activeMessages}
          loading={loading}
          error={error}
          onSend={handleSendMessage}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
        <MessageInput 
          onSend={handleSendMessage} 
          disabled={loading} 
        />
      </div>
    </div>
  );
}
