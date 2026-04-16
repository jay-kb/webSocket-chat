// client/src/components/MessageList.jsx
import React, { useRef, useEffect } from 'react';
import { getNicknameColor } from '../utils/colorHash';

function formatDateTime(timestamp) {
  const d = new Date(timestamp);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

export default function MessageList({ messages, myNickname }) {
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
        lineHeight: 1.6,
        fontSize: 14,
      }}
    >
      {messages
        .filter((msg) => msg.type !== 'system')
        .map((msg) => {
          const isSelf = msg.nickname === myNickname;
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justifyContent: isSelf ? 'flex-end' : 'flex-start',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  maxWidth: '75%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isSelf ? 'flex-end' : 'flex-start',
                  gap: 4,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12,
                  }}
                >
                  {!isSelf && (
                    <span
                      style={{
                        fontWeight: 600,
                        color: getNicknameColor(msg.nickname),
                      }}
                    >
                      {msg.nickname}
                    </span>
                  )}
                  <span style={{ color: 'rgba(255,255,255,0.5)' }}>
                    {formatDateTime(msg.timestamp)}
                  </span>
                  {isSelf && (
                    <span
                      style={{
                        fontWeight: 600,
                        color: getNicknameColor(msg.nickname),
                      }}
                    >
                      {msg.nickname}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: isSelf
                      ? 'rgba(255,255,255,0.25)'
                      : 'rgba(0,0,0,0.2)',
                    color: 'rgba(255,255,255,0.95)',
                    wordBreak: 'break-word',
                    border: isSelf
                      ? '1px solid rgba(255,255,255,0.3)'
                      : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
      <div ref={bottomRef} />
    </div>
  );
}
