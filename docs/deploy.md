# 生产部署指引

> 本项目的生产部署目标是一台带 Docker 的 Linux 服务器（个人 VPS/云主机）。
> 推荐用根目录的 `docker-compose.prod.yml` 一条命令起全栈（MySQL + 后端 + 前端 + Caddy 自动 HTTPS）。

## 1. 准备

- Docker + Docker Compose v2
- 一个域名（Caddy 自动申请 HTTPS 证书用）
- 服务器开放 80/443

## 2. 一键生产部署（推荐）

```bash
cp .env.production.example .env.production
# 编辑 .env.production：至少填写 DOMAIN / DB_PASSWORD / JWT_SECRET
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

访问 `https://你的域名`，Caddy 会自动申请并续期证书。
只有 Caddy 暴露 80/443；MySQL、后端、前端都在内网，不直接暴露公网。

常用运维：

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f backend
docker compose --env-file .env.production -f docker-compose.prod.yml ps
docker compose --env-file .env.production -f docker-compose.prod.yml down
```

## 3. 手工部署（不用 Docker 全栈时）

以下为不使用生产 compose 时的手工方案，需自备 Nginx/Caddy 与 Node 运行环境。

### 配置环境变量

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env` 生产必填项：

| 变量 | 说明 |
|---|---|
| `JWT_SECRET` | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` 生成 |
| `DB_PASSWORD` | MySQL root 密码，建议强随机 |
| `DB_NAME` | 数据库名，默认 `heiqiaoba_hms` |
| `CLIENT_URL` | 前端站点地址（CORS 白名单），如 `https://hms.example.com` |
| `FRONTEND_URL` | 邮件中的链接地址，与 `CLIENT_URL` 保持一致 |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | 首个管理员，空库启动时自动创建 |
| `SEED_DEMO_DATA` | **必须为 `false`**（生产禁止演示弱密码账号） |
| `EMAIL_HOST` / `EMAIL_PORT` / `EMAIL_USER` / `EMAIL_PASS` | SMTP（可选） |

`frontend/.env` 生产必填项：

- `VITE_API_URL`：后端 API 地址。若前后端同域反代（`/api` → 后端），填 `/api`；
  否则填 `https://api.example.com/api`。

## 3.1 启动数据库

```bash
cd backend && docker compose up -d mysql
```

> 数据卷 `mysql_data` 持久化在 Docker 命名卷中，容器重建不丢数据。
> compose 文件默认把 3306 暴露到 `127.0.0.1`，生产建议进一步限制访问来源。

## 3.2 构建并启动后端

```bash
cd backend
npm ci --no-audit --no-fund
NODE_ENV=production npm start      # 建议用 pm2 / systemd 守护
```

后端监听 `PORT`（默认 5001），健康检查：`/api/health`。

## 3.3 构建并启动前端

```bash
cd frontend
npm ci --no-audit --no-fund
npm run build                       # 产物在 dist/
```

用 Nginx / Caddy 托管 `dist/`，并把 `/api` 反向代理到后端：

```nginx
server {
    listen 80;
    server_name hms.example.com;

    root /path/to/heiqiaoba-hms/frontend/dist;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }

    location /api/ {
        proxy_pass http://127.0.0.1:5001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

HTTPS 建议用 Caddy 自动申请证书，或在 Nginx 前挂 Cloudflare / certbot。

## 4. 备份

详见根目录 [`scripts/backup.sh`](../scripts/backup.sh) 与 README「备份与恢复」章节。
生产建议加 cron 每日备份并异地保存：

```cron
0 3 * * * /path/to/heiqiaoba-hms/scripts/backup.sh /path/to/backups >> /var/log/hms-backup.log 2>&1
```

## 5. 升级

```bash
git pull
cd backend && npm ci --no-audit --no-fund
cd ../frontend && npm ci --no-audit --no-fund && npm run build
# 重启后端进程；前端静态文件由 Nginx 自动读取新产物
```

> 数据库表结构由 `backend/src/config/schema.js` 在启动时自动 `CREATE TABLE IF NOT EXISTS`。
> 已存在的库需要新字段/新表时，在 `backend/migrations/` 新增 `NNN_说明.sql`，
> 应用启动会自动执行并记录到 `schema_migrations` 表，也可手工 `cd backend && npm run db:migrate`。
> 改 schema 时须同步 `database/schema.sql`。
