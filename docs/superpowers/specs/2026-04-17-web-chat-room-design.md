# 网页版聊天室设计文档

**日期：** 2026-04-17  
**主题：** 网页版公开社区聊天室  
**技术栈：** React + Vite + Node.js + Express + Socket.io

---

## 1. 产品定位

一个完全匿名、单房间的公开社区聊天室。用户输入昵称即可加入，看到最近 200 条历史消息，并与其他在线用户实时聊天。

### 核心特性
- 完全匿名：无需注册，输入昵称即可加入
- 单公共大厅：只有一个房间，所有人在同一空间
- 实时通信：基于 Socket.io 的消息收发
- 历史消息：服务端内存保存最近 200 条，新用户自动加载
- 在线用户：通过悬浮面板查看当前在线用户列表

---

## 2. 整体架构

### 前端
- **框架：** React 18 + Vite
- **通信：** `socket.io-client`
- **状态管理：** React `useState` + `useEffect`
- **UI 风格：** 渐变玻璃风格（紫蓝渐变背景 + 毛玻璃效果）

### 后端
- **运行环境：** Node.js
- **框架：** Express + Socket.io
- **数据存储：** 内存（最近 200 条消息 + 在线用户映射）
- **端口：** 3000（HTTP 与 WebSocket 复用同一端口）

### 项目结构

```
webSocket/
├── client/              # Vite + React 前端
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
├── server/              # Node.js + Express + Socket.io 后端
│   ├── index.js
│   └── package.json
└── README.md
```

---

## 3. 通信协议（Socket.io 事件）

### 客户端 → 服务端

| 事件 | 参数 | 说明 |
|------|------|------|
| `join` | `nickname: string` | 用户设置昵称后发送，服务端校验并加入房间 |
| `chat message` | `content: string` | 发送普通聊天消息 |

### 服务端 → 客户端

| 事件 | 参数 | 说明 |
|------|------|------|
| `init` | `{ history: Message[], users: string[] }` | 新用户加入时推送历史消息和在线用户列表 |
| `chat message` | `message: Message` | 广播新消息给所有在线用户 |
| `user joined` | `{ nickname: string, timestamp: number }` | 系统消息：某用户加入 |
| `user left` | `{ nickname: string, timestamp: number }` | 系统消息：某用户离开 |
| `user list update` | `users: string[]` | 在线用户列表变化时广播 |
| `error` | `message: string` | 错误提示（如昵称重复） |

### 消息结构

```ts
interface Message {
  id: string;           // uuid
  nickname: string;     // 发送者昵称（系统消息可为空）
  content: string;      // 消息内容
  timestamp: number;    // Unix 时间戳（毫秒）
  type: 'chat' | 'system';
}
```

---

## 4. UI 设计

### 整体布局
- 全屏单页应用
- 顶部栏：房间名、在线人数、在线用户面板触发按钮
- 中部：消息滚动区域
- 底部：固定输入框 + 发送按钮

### 视觉风格
- **渐变玻璃风格**
- 背景：紫蓝渐变（`linear-gradient(135deg, #667eea 0%, #764ba2 100%)`）
- 面板：半透明毛玻璃效果（`backdrop-filter: blur(10px)` + `rgba(255,255,255,0.15)`）
- 消息卡片：半透明深色圆角卡片，带内边距
- 昵称颜色：根据昵称哈希生成固定色值，保证同一昵称颜色始终一致
- 按钮：圆角、半透明、白色文字

### 组件职责

#### NicknameModal
- 首次访问时全屏覆盖弹窗
- 输入框 + 确认按钮
- 校验：不能为空、不能全是空格
- 服务端昵称重复时显示错误并允许重试

#### ChatRoom
- 主容器，管理 Socket 连接状态
- 渲染顶部栏、消息列表、输入区、在线用户面板

#### MessageList
- 渲染所有消息（系统消息 + 聊天消息）
- 自动滚动到最新消息
- 用户手动向上滚动时，底部显示"新消息"提示按钮

#### MessageInput
- 底部固定输入区
- `Enter` 发送，`Shift+Enter` 换行
- 输入为空时不触发发送

#### OnlineUsersPanel
- 点击顶部按钮后从右侧滑出的抽屉面板
- 显示当前在线用户列表，每个用户带色块标识
- 点击面板外部或关闭按钮收起

---

## 5. 错误处理

### 昵称重复
- 服务端检查当前在线用户中是否已有相同昵称
- 如重复，向该客户端发送 `error` 事件
- 客户端在 `NicknameModal` 中显示错误提示

### 连接断开
- 顶部栏显示断线提示（如红色"连接已断开，正在重连..."）
- Socket.io 自动重连机制生效
- 重连成功后恢复状态

### 空消息过滤
- 客户端和服务端双重校验
- 空字符串或纯空格消息不发送、不广播

---

## 6. 非功能需求

### 性能
- 消息列表限制为最近 200 条，服务端不保存更早消息
- 频繁更新（如用户列表变化）使用 Socket.io 广播，避免轮询

### 可维护性
- 前后端分离，各自有独立的 `package.json`
- 组件职责单一，便于后续扩展

### 部署
- 前端：`npm run build` 生成静态文件
- 后端：`node server/index.js` 启动服务
- 开发阶段使用 Vite 代理将前端请求转发到后端

---

## 7. 明确不做（YAGNI）

- 多房间/频道支持
- 用户注册与登录
- 消息持久化到数据库
- 图片/文件发送
- 私聊/@提及功能
- 消息撤回与编辑
- Emoji 选择器
