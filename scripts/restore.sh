#!/bin/bash
# 恢复脚本：从 backup.sh 生成的 tar.gz 恢复数据库。
#
# 用法：./scripts/restore.sh <backup.tar.gz>
# 流程：校验压缩包完整性 → 解析 DB_* → 检查 SQL 非空 → 二次确认 → 导入。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP="${1:?用法: ./scripts/restore.sh <backup.tar.gz>}"

if [ ! -f "$BACKUP" ]; then
  echo "❌ 备份文件不存在: $BACKUP"
  exit 1
fi

echo "==> [1/5] 校验压缩包完整性"
gzip -t "$BACKUP" || { echo "❌ gzip 校验失败，备份文件可能损坏"; exit 1; }
echo "    gzip 校验通过"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
tar xzf "$BACKUP" -C "$WORK"

if [ ! -s "$WORK/database.sql" ]; then
  echo "❌ 备份中 database.sql 为空或不存在，拒绝恢复"
  exit 1
fi
if ! grep -qi 'CREATE TABLE' "$WORK/database.sql"; then
  echo "❌ database.sql 中未发现建表语句，备份内容可疑，拒绝恢复"
  exit 1
fi
echo "    SQL 文件校验通过 ($(wc -c <"$WORK/database.sql") bytes)"

# 校验 SHA256SUMS（若备份中有）
if [ -f "$WORK/SHA256SUMS" ]; then
  (cd "$WORK" && shasum -a 256 -c SHA256SUMS) || { echo "❌ SHA256 校验失败"; exit 1; }
  echo "    SHA256 校验通过"
fi

# 解析 DB_*（不 source 整个 .env）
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

echo ""
echo "⚠️  即将把备份恢复到数据库 $DB_NAME（会覆盖现有数据）"
read -r -p "确认继续？输入 yes: " confirm
[ "$confirm" = "yes" ] || { echo "已取消"; exit 0; }

echo "==> [2/5] 导入数据库"
if command -v docker >/dev/null 2>&1 && docker ps --format '{{.Names}}' 2>/dev/null | grep -q '^heiqiaoba-hms-mysql$'; then
  docker exec -i -e MYSQL_PWD="${DB_PASSWORD:-root}" heiqiaoba-hms-mysql \
    mysql -u "$DB_USER" "$DB_NAME" <"$WORK/database.sql"
else
  MYSQL_PWD="${DB_PASSWORD:-root}" mysql -h "${DB_HOST:-127.0.0.1}" -P "$DB_PORT" \
    -u "$DB_USER" "$DB_NAME" <"$WORK/database.sql"
fi

echo "==> [3/5] 校验导入结果"
echo "    表数量: $(grep -c 'CREATE TABLE' "$WORK/database.sql")"
echo ""
echo "✅ 恢复完成: $BACKUP"
