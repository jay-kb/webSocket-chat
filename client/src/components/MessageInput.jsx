// client/src/components/MessageInput.jsx
import React, { useState } from 'react';

export default function MessageInput({ onSend, disabled }) {
  const [content, setContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setContent('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        gap: 10,
        padding: '12px 20px',
        background: 'rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <input
        type="text"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={disabled ? '连接中...' : '输入消息...'}
        disabled={disabled}
        style={{
          flex: 1,
          padding: '10px 14px',
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.25)',
          background: 'rgba(255,255,255,0.2)',
          color: '#fff',
          fontSize: 14,
          outline: 'none',
        }}
      />
      <button
        type="submit"
        disabled={disabled || !content.trim()}
        style={{
          padding: '10px 18px',
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.4)',
          background: 'rgba(255,255,255,0.3)',
          color: '#fff',
          fontSize: 14,
          fontWeight: 600,
          cursor: disabled || !content.trim() ? 'not-allowed' : 'pointer',
          opacity: disabled || !content.trim() ? 0.6 : 1,
        }}
      >
        发送
      </button>
    </form>
  );
}
