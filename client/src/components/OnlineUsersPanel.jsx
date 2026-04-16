// client/src/components/OnlineUsersPanel.jsx
import React from 'react';
import { getNicknameColor } from '../utils/colorHash';

export default function OnlineUsersPanel({ users, onClose }) {
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 200,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 52,
          right: 16,
          width: 180,
          maxHeight: 300,
          overflowY: 'auto',
          borderRadius: 12,
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.25)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          zIndex: 201,
          padding: '12px 0',
        }}
      >
        <div
          style={{
            padding: '0 16px 8px',
            fontSize: 12,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.8)',
            borderBottom: '1px solid rgba(255,255,255,0.15)',
            marginBottom: 8,
          }}
        >
          在线用户 ({users.length})
        </div>
        {users.length === 0 && (
          <div style={{ padding: '8px 16px', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
            暂无在线用户
          </div>
        )}
        {users.map((nickname) => (
          <div
            key={nickname}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 16px',
              fontSize: 14,
              color: 'rgba(255,255,255,0.95)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: getNicknameColor(nickname),
              }}
            />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {nickname}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
