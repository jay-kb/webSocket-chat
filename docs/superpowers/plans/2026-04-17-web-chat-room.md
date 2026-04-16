# 网页版聊天室 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现一个单房间匿名聊天室，包含 React 前端和 Node.js + Socket.io 后端，支持昵称登录、实时聊天、最近 200 条历史消息、在线用户列表。

**Architecture：** 前后端分离结构。前端用 Vite + React 通过 Socket.io 与后端通信；后端用 Express + Socket.io 处理连接、广播消息、维护内存中的在线用户列表和最近 200 条消息历史。

**Tech Stack：** React 18, Vite, Node.js, Express, Socket.io, CSS（无 UI 库）

---

## File Structure

```
webSocket/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatRoom.jsx
│   │   │   ├── MessageList.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   ├── OnlineUsersPanel.jsx
│   │   │   └── NicknameModal.jsx
│   │   ├── hooks/
│   │   │   └── useSocket.js
│   │   ├── utils/
│   │   │   └── colorHash.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── index.js
│   ├── messageStore.js
│   ├── userManager.js
│   └── package.json
├── package.json          # root workspace scripts
└── README.md
```

**Decomposition rationale：**
- `server/messageStore.js`：隔离消息存储逻辑（最近 200 条），便于测试
- `server/userManager.js`：隔离在线用户管理（添加、移除、查重），便于测试
- `client/src/utils/colorHash.js`：生成昵称的固定颜色，纯函数，独立测试
- `client/src/hooks/useSocket.js`：封装 Socket.io 连接和事件订阅，简化组件

---

## Task 1: Initialize project and Git repository

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/package.json`
- Create: `/Users/qinsx/project/AI/webSocket/.gitignore`

- [ ] **Step 1: Initialize Git**

```bash
cd /Users/qinsx/project/AI/webSocket
git init
```

- [ ] **Step 2: Write root package.json with workspace scripts**

```json
{
  "name": "web-chat-room",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "cd server && npm run dev",
    "dev:client": "cd client && npm run dev",
    "install:all": "npm install && cd server && npm install && cd ../client && npm install"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

- [ ] **Step 3: Write .gitignore**

```gitignore
node_modules/
dist/
.env
.env.local
*.log
.superpowers/
```

- [ ] **Step 4: Commit**

```bash
git add package.json .gitignore
git commit -m "chore: initialize project with root package.json and gitignore"
```

---

## Task 2: Server foundation – Express + Socket.io setup

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/server/package.json`
- Create: `/Users/qinsx/project/AI/webSocket/server/index.js`

- [ ] **Step 1: Create server package.json**

```json
{
  "name": "web-chat-room-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node index.js",
    "start": "node index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.4",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "vitest": "^1.2.0"
  }
}
```

- [ ] **Step 2: Install server dependencies**

```bash
cd /Users/qinsx/project/AI/webSocket/server
npm install
```

- [ ] **Step 3: Write minimal server/index.js**

```javascript
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('a user connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('user disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
```

- [ ] **Step 4: Verify server starts**

```bash
cd /Users/qinsx/project/AI/webSocket/server
timeout 3 node index.js || true
```

Expected console output contains: `Server listening on port 3000`

- [ ] **Step 5: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add server/
git commit -m "feat(server): setup express and socket.io server"
```

---

## Task 3: Server – message store module with tests

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/server/messageStore.js`
- Create: `/Users/qinsx/project/AI/webSocket/server/messageStore.test.js`

- [ ] **Step 1: Write failing test**

```javascript
// server/messageStore.test.js
import { describe, it, expect, beforeEach } from 'vitest';
import { createMessageStore } from './messageStore.js';

describe('messageStore', () => {
  let store;

  beforeEach(() => {
    store = createMessageStore({ limit: 3 });
  });

  it('should return empty history initially', () => {
    expect(store.getHistory()).toEqual([]);
  });

  it('should add and retrieve messages', () => {
    store.addMessage({ id: '1', content: 'hello' });
    expect(store.getHistory()).toHaveLength(1);
    expect(store.getHistory()[0].content).toBe('hello');
  });

  it('should enforce the limit', () => {
    store.addMessage({ id: '1', content: 'a' });
    store.addMessage({ id: '2', content: 'b' });
    store.addMessage({ id: '3', content: 'c' });
    store.addMessage({ id: '4', content: 'd' });
    const history = store.getHistory();
    expect(history).toHaveLength(3);
    expect(history[0].content).toBe('b');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/qinsx/project/AI/webSocket/server
npx vitest run messageStore.test.js
```

Expected: FAIL (module not found or function not defined)

- [ ] **Step 3: Implement messageStore.js**

```javascript
// server/messageStore.js
export function createMessageStore(options = {}) {
  const limit = options.limit ?? 200;
  const messages = [];

  function addMessage(message) {
    messages.push(message);
    if (messages.length > limit) {
      messages.shift();
    }
  }

  function getHistory() {
    return [...messages];
  }

  return {
    addMessage,
    getHistory,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd /Users/qinsx/project/AI/webSocket/server
npx vitest run messageStore.test.js
```

Expected: 3 tests PASS

- [ ] **Step 5: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add server/messageStore.js server/messageStore.test.js
git commit -m "feat(server): add in-memory message store with tests"
```

---

## Task 4: Server – user manager module with tests

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/server/userManager.js`
- Create: `/Users/qinsx/project/AI/webSocket/server/userManager.test.js`

- [ ] **Step 1: Write failing test**

```javascript
// server/userManager.test.js
import { describe, it, expect, beforeEach } from 'vitest';
import { createUserManager } from './userManager.js';

describe('userManager', () => {
  let users;

  beforeEach(() => {
    users = createUserManager();
  });

  it('should have no users initially', () => {
    expect(users.getUserList()).toEqual([]);
    expect(users.hasNickname('alice')).toBe(false);
  });

  it('should add a user and retrieve nickname', () => {
    users.addUser('socket-1', 'alice');
    expect(users.getNickname('socket-1')).toBe('alice');
    expect(users.getUserList()).toContain('alice');
  });

  it('should reject duplicate nickname', () => {
    users.addUser('socket-1', 'alice');
    expect(users.addUser('socket-2', 'alice')).toBe(false);
  });

  it('should remove a user', () => {
    users.addUser('socket-1', 'alice');
    const removed = users.removeUser('socket-1');
    expect(removed).toBe('alice');
    expect(users.getUserList()).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/qinsx/project/AI/webSocket/server
npx vitest run userManager.test.js
```

Expected: FAIL

- [ ] **Step 3: Implement userManager.js**

```javascript
// server/userManager.js
export function createUserManager() {
  const socketToNickname = new Map();
  const nicknames = new Set();

  function addUser(socketId, nickname) {
    const trimmed = nickname.trim();
    if (!trimmed || nicknames.has(trimmed)) {
      return false;
    }
    socketToNickname.set(socketId, trimmed);
    nicknames.add(trimmed);
    return true;
  }

  function removeUser(socketId) {
    const nickname = socketToNickname.get(socketId);
    if (nickname) {
      socketToNickname.delete(socketId);
      nicknames.delete(nickname);
    }
    return nickname || null;
  }

  function getNickname(socketId) {
    return socketToNickname.get(socketId) || null;
  }

  function getUserList() {
    return Array.from(nicknames);
  }

  function hasNickname(nickname) {
    return nicknames.has(nickname.trim());
  }

  return {
    addUser,
    removeUser,
    getNickname,
    getUserList,
    hasNickname,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd /Users/qinsx/project/AI/webSocket/server
npx vitest run userManager.test.js
```

Expected: 4 tests PASS

- [ ] **Step 5: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add server/userManager.js server/userManager.test.js
git commit -m "feat(server): add user manager with nickname deduplication and tests"
```

---

## Task 5: Server – wire up Socket.io events

**Files:**
- Modify: `/Users/qinsx/project/AI/webSocket/server/index.js`

- [ ] **Step 1: Integrate messageStore and userManager into server**

Replace the contents of `server/index.js` with:

```javascript
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { createMessageStore } from './messageStore.js';
import { createUserManager } from './userManager.js';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const messageStore = createMessageStore({ limit: 200 });
const userManager = createUserManager();

function createSystemMessage(content) {
  return {
    id: `${Date.now()}-${Math.random()}`,
    nickname: '',
    content,
    timestamp: Date.now(),
    type: 'system',
  };
}

io.on('connection', (socket) => {
  socket.on('join', (nickname) => {
    const trimmed = String(nickname).trim();
    if (!trimmed) {
      socket.emit('error', '昵称不能为空');
      return;
    }

    if (userManager.hasNickname(trimmed)) {
      socket.emit('error', '该昵称已被使用');
      return;
    }

    const added = userManager.addUser(socket.id, trimmed);
    if (!added) {
      socket.emit('error', '加入失败，请重试');
      return;
    }

    socket.emit('init', {
      history: messageStore.getHistory(),
      users: userManager.getUserList(),
    });

    const joinMsg = createSystemMessage(`${trimmed} 加入了聊天室`);
    messageStore.addMessage(joinMsg);
    socket.broadcast.emit('user joined', {
      nickname: trimmed,
      timestamp: joinMsg.timestamp,
      message: joinMsg,
    });
    io.emit('user list update', userManager.getUserList());
  });

  socket.on('chat message', (content) => {
    const nickname = userManager.getNickname(socket.id);
    if (!nickname) {
      socket.emit('error', '请先设置昵称');
      return;
    }

    const trimmed = String(content).trim();
    if (!trimmed) {
      return;
    }

    const message = {
      id: `${Date.now()}-${Math.random()}`,
      nickname,
      content: trimmed,
      timestamp: Date.now(),
      type: 'chat',
    };

    messageStore.addMessage(message);
    io.emit('chat message', message);
  });

  socket.on('disconnect', () => {
    const nickname = userManager.removeUser(socket.id);
    if (nickname) {
      const leaveMsg = createSystemMessage(`${nickname} 离开了聊天室`);
      messageStore.addMessage(leaveMsg);
      io.emit('user left', {
        nickname,
        timestamp: leaveMsg.timestamp,
        message: leaveMsg,
      });
      io.emit('user list update', userManager.getUserList());
    }
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
```

- [ ] **Step 2: Verify server starts without errors**

```bash
cd /Users/qinsx/project/AI/webSocket/server
timeout 3 node index.js || true
```

Expected: `Server listening on port 3000`

- [ ] **Step 3: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add server/index.js
git commit -m "feat(server): implement join, chat, disconnect socket events"
```

---

## Task 6: Client – initialize Vite + React project

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/package.json`
- Create: `/Users/qinsx/project/AI/webSocket/client/index.html`
- Create: `/Users/qinsx/project/AI/webSocket/client/vite.config.js`
- Create: `/Users/qinsx/project/AI/webSocket/client/src/main.jsx`

- [ ] **Step 1: Create client package.json**

```json
{
  "name": "web-chat-room-client",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "socket.io-client": "^4.7.4"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8"
  }
}
```

- [ ] **Step 2: Install client dependencies**

```bash
cd /Users/qinsx/project/AI/webSocket/client
npm install
```

- [ ] **Step 3: Write index.html**

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>公开聊天大厅</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body, #root { width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Write vite.config.js**

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
      },
    },
  },
});
```

- [ ] **Step 5: Write src/main.jsx**

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 6: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/
git commit -m "feat(client): initialize vite + react project"
```

---

## Task 7: Client – color hash utility

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/src/utils/colorHash.js`

- [ ] **Step 1: Write colorHash.js**

```javascript
// client/src/utils/colorHash.js
const PALETTE = [
  '#fde047', // yellow
  '#fca5a5', // red
  '#93c5fd', // blue
  '#a7f3d0', // green
  '#c4b5fd', // purple
  '#fdba74', // orange
  '#f9a8d4', // pink
  '#67e8f9', // cyan
];

export function getNicknameColor(nickname) {
  let hash = 0;
  for (let i = 0; i < nickname.length; i++) {
    hash = nickname.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PALETTE.length;
  return PALETTE[index];
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/src/utils/colorHash.js
git commit -m "feat(client): add nickname color hash utility"
```

---

## Task 8: Client – useSocket hook

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/src/hooks/useSocket.js`

- [ ] **Step 1: Write useSocket.js**

```javascript
// client/src/hooks/useSocket.js
import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

export function useSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const socket = io('/', {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setError(null);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('error', (msg) => {
      setError(msg);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const join = useCallback((nickname) => {
    socketRef.current?.emit('join', nickname);
  }, []);

  const sendMessage = useCallback((content) => {
    socketRef.current?.emit('chat message', content);
  }, []);

  const on = useCallback((event, handler) => {
    socketRef.current?.on(event, handler);
  }, []);

  const off = useCallback((event, handler) => {
    socketRef.current?.off(event, handler);
  }, []);

  return {
    socket: socketRef.current,
    connected,
    error,
    setError,
    join,
    sendMessage,
    on,
    off,
  };
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/src/hooks/useSocket.js
git commit -m "feat(client): add useSocket hook for socket.io integration"
```

---

## Task 9: Client – NicknameModal component

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/src/components/NicknameModal.jsx`

- [ ] **Step 1: Write NicknameModal.jsx**

```jsx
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
```

- [ ] **Step 2: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/src/components/NicknameModal.jsx
git commit -m "feat(client): add NicknameModal component"
```

---

## Task 10: Client – MessageList component

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/src/components/MessageList.jsx`

- [ ] **Step 1: Write MessageList.jsx**

```jsx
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
```

- [ ] **Step 2: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/src/components/MessageList.jsx
git commit -m "feat(client): add MessageList component"
```

---

## Task 11: Client – MessageInput component

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/src/components/MessageInput.jsx`

- [ ] **Step 1: Write MessageInput.jsx**

```jsx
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
```

- [ ] **Step 2: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/src/components/MessageInput.jsx
git commit -m "feat(client): add MessageInput component"
```

---

## Task 12: Client – OnlineUsersPanel component

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/src/components/OnlineUsersPanel.jsx`

- [ ] **Step 1: Write OnlineUsersPanel.jsx**

```jsx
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
```

- [ ] **Step 2: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/src/components/OnlineUsersPanel.jsx
git commit -m "feat(client): add OnlineUsersPanel component"
```

---

## Task 13: Client – ChatRoom and App components

**Files:**
- Create: `/Users/qinsx/project/AI/webSocket/client/src/components/ChatRoom.jsx`
- Modify: `/Users/qinsx/project/AI/webSocket/client/src/App.jsx`

- [ ] **Step 1: Write ChatRoom.jsx**

```jsx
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
```

- [ ] **Step 2: Write App.jsx**

```jsx
// client/src/App.jsx
import ChatRoom from './components/ChatRoom';

export default function App() {
  return <ChatRoom />;
}
```

- [ ] **Step 3: Commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add client/src/components/ChatRoom.jsx client/src/App.jsx
git commit -m "feat(client): integrate ChatRoom and App components"
```

---

## Task 14: Install root dependencies and run end-to-end verification

**Files:**
- Modify: `/Users/qinsx/project/AI/webSocket/package.json` (already exists)

- [ ] **Step 1: Install root concurrently dependency**

```bash
cd /Users/qinsx/project/AI/webSocket
npm install
```

- [ ] **Step 2: Start both dev servers in background and verify**

Terminal 1 (backend):
```bash
cd /Users/qinsx/project/AI/webSocket/server
node index.js &
```

Terminal 2 (frontend build check):
```bash
cd /Users/qinsx/project/AI/webSocket/client
npm run build
```

Expected: `vite build` outputs `dist/` folder without errors.

- [ ] **Step 3: Run backend tests one more time**

```bash
cd /Users/qinsx/project/AI/webSocket/server
npx vitest run
```

Expected: All tests in `messageStore.test.js` and `userManager.test.js` PASS.

- [ ] **Step 4: Final commit**

```bash
cd /Users/qinsx/project/AI/webSocket
git add -A
git commit -m "chore: finalize dev setup and verify build + tests"
```

---

## Self-Review Checklist

### 1. Spec coverage

| Spec Requirement | Covered By |
|------------------|------------|
| 完全匿名，输入昵称即可加入 | Task 9 (NicknameModal), Task 5 (server join event) |
| 单公共大厅 | Task 5 (no room concept), Task 13 (hardcoded room name) |
| 实时通信 Socket.io | Task 2, 5 (server), Task 8, 13 (client) |
| 最近 200 条历史消息 | Task 3 (messageStore), Task 5 (init event), Task 13 |
| 在线用户列表（悬浮面板） | Task 5 (user list events), Task 12 (OnlineUsersPanel), Task 13 |
| IRC/Discord 紧凑风格 | Task 10 (MessageList layout) |
| 渐变玻璃 UI 风格 | Task 9, 10, 11, 12, 13 (CSS styling) |
| 昵称重复处理 | Task 4 (userManager dedup), Task 5 (error emit), Task 9 |
| 连接断开提示 | Task 13 (connection banner) |
| 空消息过滤 | Task 5 (server), Task 11 (client disabled state) |

**No gaps identified.**

### 2. Placeholder scan

- No "TBD", "TODO", "implement later" found.
- No vague steps like "add appropriate error handling" without code.
- Every code step contains the exact file content or command.

### 3. Type consistency

- `messageStore.js` exports `createMessageStore` — used correctly in `server/index.js`.
- `userManager.js` exports `createUserManager` — used correctly in `server/index.js`.
- Socket event names (`join`, `chat message`, `init`, `user joined`, `user left`, `user list update`, `error`) match exactly between server and client.
