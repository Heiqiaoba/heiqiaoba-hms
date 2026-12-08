#!/bin/bash
# 一键启动本地开发环境：Colima(Docker) → MySQL → 后端 → 前端。
# 重复执行安全：已运行的服务会跳过；PID 记录到 .dev-pids 供 stop.sh 精确关闭。
#
# 端口/凭据可通过环境变量或 backend/.env 覆盖：
#   BACKEND_PORT（默认 5001）、FRONTEND_PORT（默认 3000）
#   DB_PORT（默认 3306）、DB_PASSWORD / DB_NAME
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$ROOT/.dev-pids"
BACKEND_PORT="${BACKEND_PORT:-5001}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"
DB_PORT="${DB_PORT:-3306}"
LOG_BACKEND="/tmp/heiqiaoba-hms-backend.log"
LOG_FRONTEND="/tmp/heiqiaoba-hms-frontend.log"

cd "$ROOT"

# 端口占用者是否属于本项目：PID 文件命中，或监听进程命令行包含本项目路径
is_ours() {
  local port="$1" pids saved
  pids="$(lsof -nP -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null | sort -u | tr '\n' ' ')"
  [ -z "$pids" ] && return 1
  if [ -f "$PID_FILE" ]; then
    while read -r saved; do
      [ -n "$saved" ] || continue
      case " $pids " in *" $saved "*) return 0 ;; esac
    done <"$PID_FILE"
  fi
  for pid in $pids; do
    ps -p "$pid" -o command= 2>/dev/null | grep -qF -e "$ROOT/backend" -e "$ROOT/frontend" -e "heiqiaoba-hms" && return 0
  done
  return 1
}

port_in_use() { nc -z -w 1 127.0.0.1 "$1" >/dev/null 2>&1; }

echo "==> [1/6] 检查 Docker 引擎 (Colima)"
if command -v colima >/dev/null 2>&1; then
  if colima status >/dev/null 2>&1; then
    echo "    Colima 已在运行"
  else
    echo "    启动 Colima..."
    colima start --cpu 2 --memory 4 >/tmp/heiqiaoba-hms-colima.log 2>&1
    echo "    Colima 已启动"
  fi
else
  echo "    ⚠️  未安装 Colima：假设本机已有 Docker/MySQL，跳过容器启动"
fi

echo "==> [2/6] 准备环境变量"
if [ ! -f "$ROOT/backend/.env" ]; then
  cp "$ROOT/backend/.env.example" "$ROOT/backend/.env"
  # 自动生成强随机 JWT_SECRET；用 Node 读写，兼容 macOS/Linux
  if command -v node >/dev/null 2>&1; then
    node -e '
      const fs=require("fs"); const p="backend/.env";
      const secret=require("crypto").randomBytes(48).toString("hex");
      fs.writeFileSync(p, fs.readFileSync(p,"utf8").replace(/^JWT_SECRET=.*/m, "JWT_SECRET="+secret));
    '
  fi
  echo "    已生成 backend/.env（含随机 JWT_SECRET），请按需填写 ADMIN_EMAIL / ADMIN_PASSWORD"
else
  echo "    backend/.env 已存在，跳过"
fi

echo "==> [3/6] 启动 MySQL"
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  # 镜像拉取可能因网络不可达而卡住：后台运行 + 最长 90 秒等待，超时则提示本机 MySQL
  (cd "$ROOT/backend" && docker compose --env-file .env up -d mysql >/tmp/heiqiaoba-hms-mysql.log 2>&1) &
  compose_pid=$!
  status="starting"
  for i in $(seq 1 90); do
    status="$(docker inspect -f '{{.State.Health.Status}}' heiqiaoba-hms-mysql 2>/dev/null || echo starting)"
    [ "$status" = "healthy" ] && break
    kill -0 "$compose_pid" 2>/dev/null || break
    sleep 1
  done
  if [ "$status" = "healthy" ]; then
    echo "    MySQL: healthy (localhost:$DB_PORT)"
  elif port_in_use "$DB_PORT"; then
    echo "    容器未就绪，但 localhost:$DB_PORT 可连接（可能为本机 MySQL）"
  else
    echo "    ⚠️  MySQL 未能启动（镜像拉取或容器启动失败）"
    echo "       详情见 /tmp/heiqiaoba-hms-mysql.log；后端数据库连接会失败"
  fi
else
  echo "    Docker 不可用，假设本机 MySQL 已在 localhost:$DB_PORT 运行"
fi

echo "==> [4/6] 检查依赖"
for dir in backend frontend; do
  if [ ! -d "$ROOT/$dir/node_modules" ]; then
    echo "    安装 $dir 依赖（npm ci，按 lockfile 精确安装）..."
    (cd "$ROOT/$dir" && npm ci --no-audit --no-fund)
  else
    echo "    $dir 依赖已存在，跳过"
  fi
done

start_service() {
  local name="$1" dir="$2" port="$3" log="$4" cmd="$5" pid
  if port_in_use "$port"; then
    if is_ours "$port"; then
      echo "    $name 已在运行 (:$port)，跳过"
      return
    fi
    echo "    ❌ 端口 :$port 被其它进程占用，无法启动 $name："
    lsof -nP -iTCP:"$port" -sTCP:LISTEN 2>/dev/null || true
    exit 1
  fi
  echo "    启动 $name (:$port)..."
  (cd "$dir" && nohup env $cmd >"$log" 2>&1 & echo $! >>"$PID_FILE")
  pid="$(tail -1 "$PID_FILE")"
  for i in $(seq 1 10); do
    kill -0 "$pid" 2>/dev/null && return
    sleep 1
  done
  echo "    ❌ $name 启动失败，日志尾部："
  tail -20 "$log" || true
  exit 1
}

: >"$PID_FILE"
echo "==> [5/6] 启动后端"
# 显式传入 PORT，确保 BACKEND_PORT 覆盖生效
start_service "后端" "$ROOT/backend" "$BACKEND_PORT" "$LOG_BACKEND" "PORT=$BACKEND_PORT npm run dev"

echo "==> [6/6] 启动前端"
# 显式传入 --port，确保 FRONTEND_PORT 覆盖生效
start_service "前端" "$ROOT/frontend" "$FRONTEND_PORT" "$LOG_FRONTEND" "npm run dev -- --port $FRONTEND_PORT"

echo "==> 等待服务就绪..."
ready=0
for i in $(seq 1 40); do
  if curl -sf "http://127.0.0.1:$BACKEND_PORT/api/health" >/dev/null 2>&1; then ready=1; break; fi
  sleep 1
done
if [ "$ready" -eq 0 ]; then
  echo "    ❌ 后端健康检查未通过，日志尾部："
  tail -20 "$LOG_BACKEND" || true
  exit 1
fi

echo ""
echo "✅ HeiQiaoBa HMS 启动完成"
echo "   前端:    http://localhost:$FRONTEND_PORT"
echo "   后端:    http://localhost:$BACKEND_PORT"
echo "   健康检查: http://localhost:$BACKEND_PORT/api/health"
echo "   MySQL:   localhost:$DB_PORT"
echo "   日志:    $LOG_BACKEND  $LOG_FRONTEND"
echo "   关闭:    ./scripts/stop.sh"
