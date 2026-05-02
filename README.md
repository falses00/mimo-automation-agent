# MIMO Automation Agent

安全的本地自动化代理，让 MIMO 项目能在用户本机安全执行自动化任务。

## 功能

- 本地服务：只监听 127.0.0.1，不开放公网
- 默认 dry-run：所有操作默认预览，不真实执行
- 用户确认：高风险动作必须用户确认
- 工作区限制：文件操作限制在用户选择的目录
- 命令白名单：只允许安全命令
- 审计日志：所有操作都有记录

## 安全规则

### 允许的命令
- git status, git log, git diff
- npm install, npm run build/test/dev
- ls, dir, pwd, echo

### 需要确认的命令
- git clone, git push
- npm publish
- rm, chmod, chown

### 禁止的命令
- sudo
- rm -rf /
- curl | sh
- 写入 C:\ 根目录
- 读取 .env 文件
- 记录 API key

## API Endpoints

### GET /api/health
健康检查

### POST /api/automation/plan
生成自动化计划

### POST /api/automation/run
执行自动化（默认 dry-run）

### POST /api/automation/browser
浏览器自动化

### POST /api/automation/files
文件操作

## 使用方式

```bash
# 安装
npm install

# 开发
npm run dev

# 构建
npm run build

# 启动
npm start
```

## 配置

环境变量：
- PORT: 服务端口（默认 8799）
- MIMO_DATA_DIR: 数据目录（默认 .data）

## 安全注意事项

1. 只监听 localhost
2. 默认 dry-run
3. 高风险命令需要确认
4. 所有操作有审计日志
5. 不记录敏感信息