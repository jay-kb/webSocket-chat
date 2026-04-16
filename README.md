# 网页版聊天室

一个单房间的匿名实时聊天室。

## 技术栈

- 前端：React + Vite
- 后端：Node.js + Express + Socket.io
- 通信：WebSocket (Socket.io)

## 功能

- 完全匿名，输入昵称即可加入
- 单公共大厅，所有人实时聊天
- 服务端保留最近 200 条消息，新用户自动加载历史
- 在线用户列表（悬浮面板）
- 渐变玻璃风格 UI

## 快速开始

```bash
# 安装所有依赖
npm run install:all

# 同时启动前端和后端开发服务器
npm run dev
```

前端运行在 http://localhost:5173，后端运行在 http://localhost:3000。

## 构建

```bash
cd client
npm run build
```

## 测试

```bash
cd server
npx vitest run
```
