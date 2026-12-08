# 配置参考

所有环境变量一览。本地开发复制到 `backend/.env` / `frontend/.env`；生产用 `.env.production`。

## 后端（backend/.env）

| 变量 | 含义 | 默认值 | 是否必填 |
|---|---|---|---|
| `PORT` | 后端监听端口 | `5001` | 否 |
| `NODE_ENV` | 运行环境 | `development` | 否 |
| `DB_HOST` | MySQL 主机 | `localhost` | 否 |
| `DB_PORT` | MySQL 端口 | `3306` | 否 |
| `DB_USER` | MySQL 用户 | `root` | 否 |
| `DB_PASSWORD` | MySQL 密码 | `root` | **生产必填** |
| `DB_NAME` | 数据库名 | `heiqiaoba_hms` | 否 |
| `JWT_SECRET` | JWT 签名密钥 | 无 | **必填**（务必强随机） |
| `JWT_EXPIRE` | 员工令牌有效期 | `1d` | 否 |
| `CLIENT_URL` | 前端地址（CORS） | `http://localhost:3000` | **生产必填** |
| `FRONTEND_URL` | 邮件中的链接域名 | 回退到 `CLIENT_URL` | 否 |
| `ADMIN_NAME` | 首个管理员姓名 | `Administrator` | 否 |
| `ADMIN_EMAIL` | 首个管理员邮箱 | 空 | 空库初始化时必填 |
| `ADMIN_PASSWORD` | 首个管理员密码 | 空 | 空库初始化时必填 |
| `SEED_DEMO_DATA` | 是否写入演示数据 | `false` | 否（**生产必须 false**） |
| `EMAIL_HOST` | SMTP 主机 | 空 | 否 |
| `EMAIL_PORT` | SMTP 端口 | `587` | 否 |
| `EMAIL_USER` | SMTP 用户 | 空 | 否 |
| `EMAIL_PASS` | SMTP 密码 | 空 | 否 |
| `EMAIL_FROM` | 发件人（含空格时必须加引号） | `HeiQiaoBa HMS <noreply@example.com>` | 否 |
| `LOG_LEVEL` | 日志级别（`debug` 输出调试） | `info` | 否 |

## 前端（frontend/.env）

| 变量 | 含义 | 默认值 | 是否必填 |
|---|---|---|---|
| `VITE_API_URL` | 后端 API 地址 | `/api`（走 Vite proxy / Nginx 反代） | 仅前后端分离部署时必填 |

## 一键脚本环境变量

| 变量 | 含义 | 默认值 |
|---|---|---|
| `BACKEND_PORT` | 后端端口（start.sh 传给后端） | `5001` |
| `FRONTEND_PORT` | 前端端口（start.sh 传给 Vite） | `3000` |
| `VITE_API_TARGET` | Vite proxy 目标（可覆盖 `BACKEND_PORT`） | `http://localhost:$BACKEND_PORT` |
| `DB_PORT` | MySQL 端口 | `3306` |
| `KEEP_DOCKER` | stop.sh 是否保留 Colima | `1` |

## 生产编排（.env.production）

见 [`.env.production.example`](../.env.production.example)，其中 `DOMAIN` / `DB_PASSWORD` / `JWT_SECRET` 为强制必填（compose 用 `${VAR:?}` 校验）。
