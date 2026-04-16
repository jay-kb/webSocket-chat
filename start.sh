#!/bin/bash

# 启动脚本：同时启动后端和前端

set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_FILE="$ROOT_DIR/.pids"

# 清理已占用的端口
function kill_port() {
  local port=$1
  local pids
  pids=$(lsof -ti tcp:"$port" 2>/dev/null || true)
  if [ -n "$pids" ]; then
    echo "端口 $port 已被占用，正在释放..."
    echo "$pids" | xargs kill -9 2>/dev/null || true
    sleep 1
  fi
}

# 释放前后端端口
kill_port 3000
kill_port 5173

# 启动后端
echo "启动后端服务..."
cd "$ROOT_DIR/server"
node index.js > "$ROOT_DIR/server.log" 2>&1 &
SERVER_PID=$!

# 启动前端
echo "启动前端服务..."
cd "$ROOT_DIR/client"
npm run dev > "$ROOT_DIR/client.log" 2>&1 &
CLIENT_PID=$!

# 保存 PID
echo "$SERVER_PID" > "$PID_FILE"
echo "$CLIENT_PID" >> "$PID_FILE"

echo "=========================================="
echo "后端已启动，PID: $SERVER_PID，日志: server.log"
echo "前端已启动，PID: $CLIENT_PID，日志: client.log"
echo "=========================================="
echo "访问地址: http://localhost:5173"
echo ""
echo "停止服务请运行: ./stop.sh"
