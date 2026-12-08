#!/bin/bash
# 一键关闭本地开发环境：前端 + 后端 + MySQL（可选 Colima）。
# 只关闭本项目启动的服务，不影响其他项目。
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$ROOT/.dev-pids"
KEEP_DOCKER="${KEEP_DOCKER:-1}"

echo "==> [1/3] 关闭前端/后端进程"
closed=0
if [ -f "$PID_FILE" ]; then
  while read -r pid; do
    [ -n "$pid" ] || continue
    if kill -0 "$pid" 2>/dev/null; then
      cmd="$(ps -p "$pid" -o command= 2>/dev/null)"
      # 先确认 PID 属于本项目，避免误杀 PID 复用后的无关进程
      if echo "$cmd" | grep -qF -e "$ROOT/backend" -e "$ROOT/frontend" -e "heiqiaoba-hms" -e "npm run dev"; then
        # npm run dev 会派生 node/nodemon/vite 子进程：仅在该 pgid 不是当前脚本 pgid 时组杀
        pgid="$(ps -o pgid= -p "$pid" 2>/dev/null | tr -d ' ')"
        mypgid="$(ps -o pgid= -p $$ 2>/dev/null | tr -d ' ')"
        if [ -n "$pgid" ] && [ "$pgid" != "$mypgid" ]; then
          kill -- "-$pgid" 2>/dev/null || true
        fi
        kill "$pid" 2>/dev/null || true
        closed=1
      else
        echo "    ⚠️  PID $pid 不属于本项目，跳过（可能是已复用的 PID）"
      fi
    fi
  done <"$PID_FILE"
  rm -f "$PID_FILE"
fi

# 兜底：按项目路径匹配残留进程，排除自身
remaining="$(pgrep -f "$ROOT/frontend.*vite|$ROOT/backend.*nodemon|$ROOT/backend.*server\.js" 2>/dev/null | grep -v "$$" | tr '\n' ' ')"
if [ -n "$remaining" ]; then
  kill $remaining 2>/dev/null || true
  closed=1
  sleep 2
  still="$(pgrep -f "$ROOT/frontend.*vite|$ROOT/backend.*nodemon|$ROOT/backend.*server\.js" 2>/dev/null | grep -v "$$" | tr '\n' ' ')"
  [ -n "$still" ] && kill -9 $still 2>/dev/null || true
fi
[ "$closed" -eq 1 ] && echo "    已关闭本项目进程" || echo "    未发现本项目进程"

echo "==> [2/3] 停止 MySQL 容器"
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  env_file=""
  [ -f "$ROOT/backend/.env" ] && env_file="--env-file $ROOT/backend/.env"
  # shellcheck disable=SC2086
  if docker compose -f "$ROOT/backend/docker-compose.yml" $env_file ps --status running 2>/dev/null | grep -q mysql; then
    # shellcheck disable=SC2086
    docker compose -f "$ROOT/backend/docker-compose.yml" $env_file stop mysql >/dev/null 2>&1 || true
    echo "    已停止（数据保留在命名卷）"
  else
    echo "    MySQL 容器未在运行，跳过"
  fi
else
  echo "    Docker 不可用，跳过"
fi

echo "==> [3/3] Docker 引擎 (Colima)"
if [ "$KEEP_DOCKER" = "1" ]; then
  echo "    保留运行（Colima 是共享的，其他项目可能也在用）"
  echo "    如需彻底关闭：colima stop"
else
  echo "    按要求关闭 Colima..."
  colima stop >/dev/null 2>&1 || true
fi

echo ""
echo "✅ HeiQiaoBa HMS 已关闭"
echo "   重新启动：./scripts/start.sh"
