// client/src/components/MessageList.jsx
import React, { useRef, useEffect } from 'react';
import { getNicknameColor } from '../utils/colorHash';

function formatTime(timestamp) {
  const d = new Date(timestamp);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

export default function MessageList({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px 20px',
        lineHeight: 1.8,
        fontSize: 14,
      }}
    >
      {messages.map((msg) => {
        if (msg.type === 'system') {
          return (
            <div
              key={msg.id}
              style={{
                textAlign: 'center',
                color: 'rgba(255,255,255,0.6)',
                fontSize: 12,
                margin: '8px 0',
              }}
            >
              {formatTime(msg.timestamp)} {msg.content}
            </div>
          );
        }

        return (
          <div
            key={msg.id}
            style={{
              marginBottom: 4,
              display: 'flex',
              alignItems: 'baseline',
              gap: 8,
            }}
          >
            <span
              style={{
                fontWeight: 600,
                color: getNicknameColor(msg.nickname),
                flexShrink: 0,
              }}
            >
              {msg.nickname}
            </span>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, flexShrink: 0 }}>
              {formatTime(msg.timestamp)}
            </span>
            <span style={{ color: 'rgba(255,255,255,0.95)', wordBreak: 'break-word' }}>
              {msg.content}
            </span>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
