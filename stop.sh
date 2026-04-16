#!/bin/bash

# 停止脚本：停止前后端服务

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_FILE="$ROOT_DIR/.pids"

function kill_port() {
  local port=$1
  local pids
  pids=$(lsof -ti tcp:"$port" 2>/dev/null || true)
  if [ -n "$pids" ]; then
    echo "停止端口 $port 上的进程..."
    echo "$pids" | xargs kill -9 2>/dev/null || true
  fi
}

# 按 PID 文件停止
if [ -f "$PID_FILE" ]; then
  echo "正在停止已记录的服务..."
  while IFS= read -r pid; do
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      echo "停止进程 PID: $pid"
      kill -9 "$pid" 2>/dev/null || true
    fi
  done < "$PID_FILE"
  rm -f "$PID_FILE"
fi

# 按端口清理残留进程
kill_port 3000
kill_port 5173

echo "=========================================="
echo "所有服务已停止"
echo "=========================================="
