// client/src/components/NicknameModal.jsx
import React, { useState } from 'react';

export default function NicknameModal({ onSubmit, error }) {
  const [nickname, setNickname] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      setLocalError('昵称不能为空');
      return;
    }
    setLocalError('');
    onSubmit(trimmed);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          width: '90%',
          maxWidth: 360,
          padding: 32,
          borderRadius: 16,
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.25)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        }}
      >
        <h2 style={{ marginBottom: 8, color: '#fff', textAlign: 'center' }}>
          欢迎加入聊天室
        </h2>
        <p style={{ marginBottom: 24, color: 'rgba(255,255,255,0.85)', textAlign: 'center', fontSize: 14 }}>
          输入一个昵称，开始聊天吧
        </p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="你的昵称"
            autoFocus
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.2)',
              color: '#fff',
              fontSize: 16,
              outline: 'none',
              marginBottom: 16,
            }}
          />
          {(localError || error) && (
            <div style={{ marginBottom: 12, color: '#fca5a5', fontSize: 13, textAlign: 'center' }}>
              {localError || error}
            </div>
          )}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.4)',
              background: 'rgba(255,255,255,0.25)',
              color: '#fff',
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            进入聊天室
          </button>
        </form>
      </div>
    </div>
  );
}
