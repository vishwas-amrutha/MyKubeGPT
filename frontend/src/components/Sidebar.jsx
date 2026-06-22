import React from 'react';
import { Plus, MessageSquare, Trash2, Bot } from 'lucide-react';

/**
 * Sidebar component that presents chat session history (persisted during active browser window tab session).
 */
export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isSidebarOpen,
  setIsSidebarOpen,
  backendStatus
}) {
  return (
    <>
      {/* Dark blur background when sidebar is pulled out on mobile */}
      {isSidebarOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setIsSidebarOpen(false)} 
        />
      )}
      
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h1 className="sidebar-title">
            <Bot size={22} style={{ color: 'hsl(263, 80%, 65%)' }} />
            MyKubeGPT
          </h1>
        </div>
        
        <button className="new-chat-btn" onClick={onNewChat}>
          <Plus size={18} />
          New Chat
        </button>

        <nav className="history-list">
          {sessions.length === 0 ? (
            <div style={{ 
              padding: '1.5rem 0', 
              textAlign: 'center', 
              color: 'var(--text-muted)', 
              fontSize: '0.85rem',
              fontStyle: 'italic'
            }}>
              No active chats
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className={`history-item ${session.id === activeSessionId ? 'active' : ''}`}
                onClick={() => {
                  onSelectSession(session.id);
                  setIsSidebarOpen(false); // Close sidebar on mobile select
                }}
              >
                <MessageSquare size={16} style={{ flexShrink: 0 }} />
                <span className="history-title-text" title={session.title}>
                  {session.title}
                </span>
                <button
                  className="delete-session-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  title="Delete chat"
                  aria-label={`Delete chat session ${session.title}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="footer-status">
            {backendStatus === 'healthy' ? (
              <>
                <span className="status-dot" style={{ backgroundColor: 'hsl(142, 76%, 45%)', boxShadow: '0 0 8px hsl(142, 76%, 45%)' }} />
                <span>Connected</span>
              </>
            ) : backendStatus === 'connecting' ? (
              <>
                <span className="status-dot" style={{ backgroundColor: 'hsl(45, 93%, 47%)', boxShadow: '0 0 8px hsl(45, 93%, 47%)' }} />
                <span>Connecting to API...</span>
              </>
            ) : (
              <>
                <span className="status-dot" style={{ backgroundColor: 'var(--error-color)', boxShadow: '0 0 8px var(--error-color)' }} />
                <span>Backend Offline</span>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
