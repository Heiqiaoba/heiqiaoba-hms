# Railway 免费试用额度部署指引（HMS）

> 目标：用 Railway 的免费试用额度（trial credit）部署 **HeiQiaoBa HMS**。
> 共 3 个服务：MySQL 数据库 + 后端 API + 前端静态站。
> 全部使用 Railway 分配的免费 `*.railway.app` 子域名，平台自动 HTTPS。
>
> ⚠️ Railway 目前**没有永久免费层**，新账号有一次性的试用额度（约 $5）。
> 额度用完后按量计费；务必在 Railway 控制台开启用量上限提醒，用完及时删除项目。
> 若你需要永久免费，请改用「Fly.io 自托管」方案（MySQL 需自建）。

## 架构

```
浏览器 ──HTTPS──> 前端 (frontend, *.railway.app)
                     │  VITE_API_URL = 后端域名 + /api
                     ▼
                  后端 (backend, *.railway.app)
                     │  DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME
                     ▼
                  MySQL (Railway 插件，项目内网)
```

HMS 使用 Bearer Token（`localStorage`）鉴权，**无跨站 cookie 问题**；
前后端分离部署只需正确设置 `VITE_API_URL` 与 `CLIENT_URL`（CORS 白名单）即可。

## 准备

- GitHub 账号（仓库已公开：`Heiqiaoba/heiqiaoba-hms`）
- Railway 账号：https://railway.app（用 GitHub 登录）
- 一张银行卡（Railway 试用需验证，不会扣费；用完记得删除项目）

## 步骤一：创建项目与 MySQL

1. Railway 控制台 → **New Project** → **Empty Project**，命名 `heiqiaoba-hms`。
2. 在项目内 → **+ New** → **Database** → **Add MySQL**。
3. MySQL 服务创建后，进入其 **Variables** 页，记下以下变量的值
   （Railway 默认用户名是 `root`，变量名为 `MYSQL_ROOT_PASSWORD`）：

   | Railway 变量 | 用途 |
   |---|---|
   | `MYSQL_HOST` | 内网主机名 |
   | `MYSQL_PORT` | 端口（通常 3306） |
   | `MYSQL_USER` | 用户名（通常 `root`） |
   | `MYSQL_PASSWORD` 或 `MYSQL_ROOT_PASSWORD` | 密码 |
   | `MYSQL_DATABASE` | 数据库名（通常 `railway`） |

> 后端通过 `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` 连接，
> 所以要在后端服务里**新建同名变量**并把值填成上面的内网值（见步骤二）。

## 步骤二：部署后端

1. 项目内 → **+ New** → **GitHub Repo** → 选择 `heiqiaoba-hms`。
2. 服务改名 `hms-backend`。
3. **Settings** → **Build** → **Root Directory** 设为 `backend`
   （Nixpacks 读取 `backend/nixpacks.toml`）。
4. **Variables** 页添加：

   | 变量 | 值 | 说明 |
   |---|---|---|
   | `NODE_ENV` | `production` | 生产模式 |
   | `PORT` | `5001` | 后端端口（Railway 以注入值为准） |
   | `DB_HOST` | `${{MySQL.MYSQL_HOST}}` | 用 Railway 引用语法指向 MySQL 服务 |
   | `DB_PORT` | `${{MySQL.MYSQL_PORT}}` | 默认 3306 |
   | `DB_USER` | `${{MySQL.MYSQL_USER}}` | 默认 `root` |
   | `DB_PASSWORD` | `${{MySQL.MYSQL_ROOT_PASSWORD}}` | MySQL 密码 |
   | `DB_NAME` | `${{MySQL.MYSQL_DATABASE}}` | 默认 `railway` |
   | `JWT_SECRET` | 见下方命令生成 | 至少 32 位 |
   | `JWT_EXPIRE` | `1d` | token 有效期 |
   | `CLIENT_URL` | `https://<前端域名>.railway.app` | 前端域名，**最后回填** |
   | `SEED_DEMO_DATA` | `false` | **生产必须为 false** |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | 你设置的值 | 空库启动时自动创建首个管理员 |
   | `EMAIL_*` | 留空 | 不配 SMTP 不影响核心业务 |

   生成 `JWT_SECRET`：

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   > Railway 引用语法：值栏输入 `${{MySQL.MYSQL_HOST}}`；服务名按你在 Railway 里的
   > 实际名称调整（MySQL 插件默认叫 `MySQL`）。

5. **Settings** → **Networking** → **Generate Domain**，得到后端域名，
   例如 `https://hms-backend-production-xxxx.up.railway.app`。记下它。

> 数据库表结构会在后端启动时自动创建并执行 `backend/migrations/` 下的迁移，
> 空库还会按 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 创建首个管理员，无需手动导入 SQL。

## 步骤三：部署前端

1. 同一项目内 → **+ New** → **GitHub Repo** → 再次选择 `heiqiaoba-hms`。
2. 服务改名 `hms-frontend`。
3. **Settings** → **Build** → **Root Directory** 设为 `frontend`
   （Nixpacks 读取 `frontend/nixpacks.toml`，执行 `npm run build` 再 `npm start`）。
4. **Variables** 页添加：

   | 变量 | 值 | 说明 |
   |---|---|---|
   | `VITE_API_URL` | `https://<后端域名>/api` | 步骤二记下的后端域名 + `/api`，**不带末尾 `/`** |

5. **Settings** → **Networking** → **Generate Domain**，得到前端域名。

## 步骤四：回填 CORS

回到 **hms-backend** 的 **Variables**，把 `CLIENT_URL` 改为步骤三的前端域名：

```
CLIENT_URL=https://hms-frontend-production-yyyy.up.railway.app
```

Railway 会自动重启。至此前后端可通信。

## 步骤五：验证

1. 打开前端域名，用 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 登录。
2. 后端健康检查：`https://<后端域名>/api/health`
   应返回 `{"status":"ok",...}`；`https://<后端域名>/api/health/ready` 应返回 `{"status":"ready"}`。
3. 新建一个客房 / 预订，确认数据库读写正常。

## 常见问题

- **CORS 报错**：`CLIENT_URL` 必须与浏览器地址栏前端域名完全一致（含 `https://`，无末尾 `/`）。
- **登录 401 / 接口 404**：确认 `VITE_API_URL` 是 `https://<后端域名>/api`，且后端域名可访问。
- **数据库连接失败 / 健康检查 503**：确认后端变量用的是 Railway MySQL 的**内网**变量引用；
  检查 `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` 是否都已设置。
- ** Railways MySQL 需要 SSL？**：同一项目内的内网连接默认不走 SSL，本项目后端目前不配置 SSL；
  若你的 MySQL 实例强制 SSL，需要给 `backend/src/config/db.js` 的 pool 增加 `ssl: {}` 配置。
- **构建失败**：确认 Root Directory 设置正确（后端 `backend`、前端 `frontend`）。

## 清理（停止计费）

试用额度用完后，在 Railway 项目页 → **Settings** → **Delete Project**，
或单独删除 MySQL 服务即可停止产生费用。
