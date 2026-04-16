// client/src/components/ChatRoom.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../hooks/useSocket';
import NicknameModal from './NicknameModal';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import OnlineUsersPanel from './OnlineUsersPanel';

export default function ChatRoom() {
  const { connected, error, setError, join, sendMessage, on, off } = useSocket();
  const [hasJoined, setHasJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [showUserPanel, setShowUserPanel] = useState(false);

  useEffect(() => {
    const handleInit = ({ history, users: userList }) => {
      setMessages(history);
      setUsers(userList);
      setHasJoined(true);
      setError(null);
    };

    const handleChatMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    const handleUserJoined = ({ message }) => {
      setMessages((prev) => [...prev, message]);
    };

    const handleUserLeft = ({ message }) => {
      setMessages((prev) => [...prev, message]);
    };

    const handleUserListUpdate = (userList) => {
      setUsers(userList);
    };

    on('init', handleInit);
    on('chat message', handleChatMessage);
    on('user joined', handleUserJoined);
    on('user left', handleUserLeft);
    on('user list update', handleUserListUpdate);

    return () => {
      off('init', handleInit);
      off('chat message', handleChatMessage);
      off('user joined', handleUserJoined);
      off('user left', handleUserLeft);
      off('user list update', handleUserListUpdate);
    };
  }, [on, off, setError]);

  const handleJoin = useCallback((nickname) => {
    join(nickname);
  }, [join]);

  const handleSend = useCallback((content) => {
    sendMessage(content);
  }, [sendMessage]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        position: 'relative',
      }}
    >
      {!hasJoined && <NicknameModal onSubmit={handleJoin} error={error} />}

      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '14px 20px',
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 16, color: '#fff' }}>公开聊天大厅</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 13, color: connected ? '#a7f3d0' : '#fca5a5' }}>
            {connected ? `● ${users.length} 在线` : '● 已断开'}
          </span>
          <button
            onClick={() => setShowUserPanel((v) => !v)}
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.2)',
              color: '#fff',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            在线用户
          </button>
        </div>
      </div>

      {/* Connection warning */}
      {!connected && hasJoined && (
        <div
          style={{
            padding: '8px 20px',
            background: 'rgba(239, 68, 68, 0.25)',
            color: '#fca5a5',
            fontSize: 13,
            textAlign: 'center',
          }}
        >
          连接已断开，正在尝试重连...
        </div>
      )}

      {/* Messages */}
      <MessageList messages={messages} />

      {/* Input */}
      <MessageInput onSend={handleSend} disabled={!connected} />

      {/* Online Users Panel */}
      {showUserPanel && <OnlineUsersPanel users={users} onClose={() => setShowUserPanel(false)} />}
    </div>
  );
}
