# 黑巧巴酒店管理系统（HeiQiaoBa HMS）

仓库：https://github.com/Heiqiaoba/heiqiaoba-hms

HeiQiaoBa 的个人酒店管理系统，覆盖员工管理、客房、预订、支付、餐饮、报表与客人自助等完整业务。品牌统一为 `HeiQiaoBa HMS`。

## 目录

- `frontend/` — React 18 + Vite 5 + React Router + Tailwind（统一 `hqb-` class 前缀）+ Chart.js + react-hook-form + zod
- `backend/` — Node.js + Express + MySQL（mysql2）+ JWT + Nodemailer
- `database/` — 数据库建表 SQL
- `scripts/` — 一键启停 / 备份 / 恢复脚本（`start.sh` · `stop.sh` · `backup.sh` · `restore.sh`）
- `migrations/` — 数据库版本化迁移（位于 `backend/migrations/`）
- `docs/` — 生产部署与配置参考（`deploy.md` · `configuration.md`）
- `.github/workflows/ci.yml` — CI：前端构建 + 后端单测 + Compose 校验
- `AGENTS.md` — AI 协作规范（**commit 中英双语**为强制要求）

## 端口

| 服务 | 地址 |
|---|---|
| 前端 | http://localhost:3000 |
| 后端 | http://localhost:5001 |
| 健康检查 | http://localhost:5001/api/health |
| MySQL | localhost:3306 |

## 日常一键启动 / 关闭（本地开发）

```bash
./scripts/start.sh   # 一键启动：Colima → MySQL → 后端 → 前端
./scripts/stop.sh    # 一键关闭：前端 + 后端 + MySQL
```

`start.sh` 会检查 Docker 引擎（Colima）是否运行，没有就自动启动；首次运行自动生成
`backend/.env`（含随机 `JWT_SECRET`）、安装依赖、通过 Docker Compose 启动 MySQL，重复执行安全。
如果镜像拉取失败（网络不可达），脚本会提示错误并继续启动后端（数据库连接会失败，
需检查网络或本机 MySQL）。端口被其他项目占用时会直接报错退出，不会误判为"已运行"。

`stop.sh` 默认保留 Colima（共享引擎，其他项目可能在用），彻底关闭可执行 `colima stop`
或 `KEEP_DOCKER=0 ./scripts/stop.sh`。

端口可通过环境变量覆盖：`BACKEND_PORT` / `FRONTEND_PORT` / `DB_PORT`。

## 首次启动

```bash
# 1. 生成环境变量（start.sh 会自动完成后端部分；也可手动执行）
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# 填写 DB_*、JWT_SECRET，以及 ADMIN_EMAIL / ADMIN_PASSWORD（至少一个管理员）
# 生产部署时前端 VITE_API_URL 填后端域名，或同域反代时填 /api

# 2. 启动 MySQL（start.sh 会自动完成）
cd backend && docker compose up -d mysql

# 3. 启动服务（或用一键脚本）
cd backend && npm run dev      # http://localhost:5001
cd ../frontend && npm run dev  # http://localhost:3000
```

> 空库启动时会自动创建 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 指定的管理员；如需本地演示数据，
> 设置 `SEED_DEMO_DATA=true`（会产生公开弱密码账号，**仅限本机使用**）。

## 功能

- 员工登录：管理员 / 经理 / 前台 / 客房 / 维修 / 会计，JWT 鉴权 + 角色权限
- 客人管理、房间与房型管理、预订管理、入住/退房
- 支付、退款、发票、财务报表、Dashboard 统计
- 客房清洁、维修工单、费用管理
- 餐饮服务：菜单、下单、订单管理
- 客人自助端：登录、查看预订、留言等
- 邮件通知（通用 SMTP，可关闭）

## 技术栈

- 前端：React 18 + Vite 5 + React Router + Tailwind + Chart.js + react-hook-form + zod
- 后端：Node.js + Express + MySQL（mysql2）+ JWT + Nodemailer

## 工程规范

- **样式**：Tailwind 原子类统一使用 `hqb-` 前缀（`tailwind.config.js` 的 `prefix`），
  自定义组件类也以 `hqb-` 开头（如 `hqb-btn-primary`），避免与第三方样式冲突
- **品牌**：界面/文案/导出文件名统一使用 `HeiQiaoBa HMS`
- **多语言**：与个人博客同方案的轻量 i18n（`frontend/src/i18n/`），中文/英文一键切换，语言存于 `localStorage` 的 `hms-lang`；新增文案时在字典的 `zh` / `en` 两边同时补 key
- **安全**：不在控制台/日志打印密码与完整认证响应；`backend/.env` 不入库
- **提交**：commit message 必须中英双语，详见 [`AGENTS.md`](AGENTS.md)

## 云端部署（Railway 试用额度）

使用 Railway 免费试用额度部署到 `*.railway.app`（含 MySQL + 后端 + 前端），
详见 [`docs/RAILWAY-DEPLOY.md`](docs/RAILWAY-DEPLOY.md)。

## 备份与恢复

```bash
./scripts/backup.sh                            # 导出数据库到 ./backups/backup-YYYYMMDD-HHMMSS.tar.gz
./scripts/restore.sh ./backups/backup-xxx.tar.gz  # 校验完整性并恢复（会二次确认）
```

## 文档索引

| 文档 | 内容 |
|---|---|
| [`docs/deploy.md`](docs/deploy.md) | 生产部署：Docker Compose + 反向代理 + HTTPS + 备份 |
| [`docs/configuration.md`](docs/configuration.md) | 全部环境变量的含义、默认值与是否必填 |
| [`AGENTS.md`](AGENTS.md) | AI 协作规范：中英双语 commit、验证与数据库约定 |

## 说明

- 本项目为个人私有项目，不提供公开注册与外部账号绑定。
- 生产部署前请设置强随机 `JWT_SECRET`、配置 SMTP、开启 HTTPS，并不要开启 `SEED_DEMO_DATA`。
- **版权声明**：本项目代码公开仅供学习参考，未授予任何使用、修改或再分发许可，保留所有权利。如需使用请联系作者。

> 提交代码前请阅读 `AGENTS.md`：commit message 必须中英双语，且提交前前端通过 `npm run build`、
> 后端通过语法检查（CI 会自动执行）。
