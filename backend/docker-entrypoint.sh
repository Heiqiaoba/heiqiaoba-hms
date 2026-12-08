#!/bin/sh
# 启动前先执行数据库迁移（幂等），再运行传入的命令
set -e

echo "==> 执行数据库迁移..."
node scripts/migrate.js || echo "⚠️ 迁移步骤遇到问题，继续启动（如为首次部署请检查数据库）"

exec "$@"
