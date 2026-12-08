#!/bin/bash
# 备份脚本：用 mysqldump 导出数据库，打包成单个 tar.gz。
#
# 用法：
#   ./scripts/backup.sh [输出目录]
# 默认输出到 ./backups/。
#
# 恢复：
#   tar xzf backup-xxx.tar.gz -C restore/
#   docker compose exec -T mysql mysql -u root -p"$DB_PASSWORD" "$DB_NAME" < restore/database.sql
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="${1:-$ROOT/backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

mkdir -p "$OUT_DIR"

# 只读取 DB_* 变量，不 source 整个 .env：
# EMAIL_FROM 这类值（如 "HeiQiaoBa HMS <...>"）在 shell 里 source 会语法报错，
# 且 source 任意内容有执行风险。逐行解析并去掉可选引号即可。
if [ -f "$ROOT/backend/.env" ]; then
  while IFS='=' read -r key value; do
    case "$key" in
      DB_HOST|DB_PORT|DB_USER|DB_PASSWORD|DB_NAME)
        value="${value%\"}"; value="${value#\"}"; value="${value%\'}"; value="${value#\'}"
        export "$key=$value"
        ;;
    esac
  done < <(grep -vE '^[[:space:]]*(#|$)' "$ROOT/backend/.env")
fi
DB_USER="${DB_USER:-root}"
DB_NAME="${DB_NAME:-heiqiaoba_hms}"
DB_PORT="${DB_PORT:-3306}"

echo "==> 导出数据库 $DB_NAME..."
# 用 MYSQL_PWD 从环境变量传密码，避免出现在命令行
if command -v docker >/dev/null 2>&1 && docker ps --format '{{.Names}}' 2>/dev/null | grep -q '^heiqiaoba-hms-mysql$'; then
  docker exec -e MYSQL_PWD="${DB_PASSWORD:-root}" heiqiaoba-hms-mysql \
    mysqldump -u "$DB_USER" --single-transaction --no-tablespaces "$DB_NAME" >"$WORK/database.sql"
else
  MYSQL_PWD="${DB_PASSWORD:-root}" mysqldump -h "${DB_HOST:-127.0.0.1}" -P "$DB_PORT" \
    -u "$DB_USER" --single-transaction --no-tablespaces "$DB_NAME" >"$WORK/database.sql"
fi
echo "数据库导出完成: $(wc -c <"$WORK/database.sql") bytes"

echo "==> 生成校验和..."
(cd "$WORK" && shasum -a 256 database.sql > SHA256SUMS)

echo "==> 打包..."
tar czf "$OUT_DIR/backup-$STAMP.tar.gz" -C "$WORK" .
echo "✅ 备份完成: $OUT_DIR/backup-$STAMP.tar.gz"
