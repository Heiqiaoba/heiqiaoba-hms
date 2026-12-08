# AI 协作规范（AGENTS.md）

> 本项目是 HeiQiaoBa 的个人私有项目，托管于
> `https://github.com/Heiqiaoba/heiqiaoba-hms`。本文件供 AI 助手与人类协作者共同遵守；
> 修改代码前请先阅读，提交代码时必须遵循以下规范。

## 项目定位

- 酒店管理系统（HMS），私有化改造版，保留原项目完整业务功能，去除原作者署名、
  公开演示账号和第三方服务绑定；配置与品牌统一为 `HeiQiaoBa HMS`。
- 与原上游仓库无协作关系：不向上游提 PR / issue。
- 本项目遵循与个人博客（`HeiQiaoBa-personal-site`）、状态页（`heiqiaoba-status`）
  相同的工程规范。

## Commit Message 规范（中英双语，强制）

每条提交信息必须是中英双语，格式如下：

```
<type>: <中文一句话概述> / <English one-line summary>

[可选的正文，同样中英对照；每条要点一行]
```

- `type` 使用英文约定词：`feat` / `fix` / `docs` / `chore` / `refactor` / `test` / `perf` / `style`
- 主题行中文在前、英文在后，用 ` / ` 分隔；两边说同一件事；每边建议不超过 72 字符，不加句号
- 正文多条改动时逐行列出，每条中英对照；引用文件/模块名保持原样不翻译
- 禁止：只有中文或只有英文；`update code` / `修改代码` 这类无信息量主题；一次提交混合多个不相关改动

### 示例

```
feat: 一键启停脚本 + Tailwind hqb- 前缀 / add one-click scripts and Tailwind hqb- prefix

- 新增 scripts/start.sh 与 scripts/stop.sh / add scripts/start.sh and scripts/stop.sh
- 所有 className 统一加 hqb- 前缀 / prefix every className with hqb-
```

```
fix: 修复登录接口密码泄露日志 / remove password leak from login debug logs
```

## 其它约定

- **分支**：功能开发在 `feature/<主题>` 分支进行，验证通过后 fast-forward 合并回 `main`
- **验证**：提交前前端必须通过 `npm run build`；后端改动至少启动验证 `/api/health`
- **数据库**：改了 `backend/src/config/schema.js` 或 `database/schema.sql` 必须同步两边；
  已存在的库需要新字段/新表时，在 `backend/migrations/` 新增 `NNN_说明.sql`（版本号递增），
  应用启动会自动执行并记录到 `schema_migrations` 表，也可 `cd backend && npm run db:migrate` 手动执行
- **样式**：Tailwind 原子类统一使用 `hqb-` 前缀（`tailwind.config.js` 的 `prefix`），
  自定义组件类也以 `hqb-` 开头（如 `hqb-btn-primary`），避免与第三方样式冲突
- **品牌**：界面/文案/导出文件名统一使用 `HeiQiaoBa HMS`，不要回退为 `Hotel HMS`
- **敏感信息**：不得在控制台或日志打印密码、完整认证响应；`backend/.env` 不入库
- **启动**：`./scripts/start.sh` / `./scripts/stop.sh`（见 README）
- **仓库**：GitHub `Heiqiaoba/heiqiaoba-hms`，目录名 `heiqiaoba-hms`（全小写连字符）
