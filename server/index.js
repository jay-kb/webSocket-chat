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
