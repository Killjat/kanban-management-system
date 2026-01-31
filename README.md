# 多项目看板管理系统

支持多项目协作的看板管理系统 - 开发团队内部工具

## 🎯 核心功能

### 多项目管理
- **项目创建**: 支持创建多个独立项目
- **项目模板**: 提供预定义模板快速创建项目
- **项目切换**: 便捷的项目标签切换界面
- **项目统计**: 实时显示项目进度和任务统计

### 任务管理
- **看板视图**: 经典的待办-进行中-已完成三列布局
- **任务详情**: 支持标题、描述、优先级、负责人、标签
- **任务历史**: 记录任务状态变更历史
- **任务筛选**: 按项目、状态、优先级、负责人筛选

### 团队协作
- **任务分配**: 为任务指定负责人
- **标签系统**: 使用标签对任务进行分类
- **项目成员**: 管理项目团队成员
- **实时更新**: 自动刷新数据保持同步

## 🚀 快速开始

### 本地开发
```bash
npm install
npm run dev
```

### 局域网部署

#### 方式一：快速部署
```bash
./deploy-lan.sh
```

#### 方式二：PM2部署（推荐）
```bash
./deploy-lan-pm2.sh
```

#### 方式三：Docker部署
```bash
./deploy-docker-lan.sh
```

详细的局域网部署指南请参考 [DEPLOY-LAN.md](./DEPLOY-LAN.md)

### 生产部署

#### 方式一：传统部署
```bash
./deploy.sh
```

#### 方式二：Docker 部署
```bash
# 单独运行
docker-compose up -d

# 生产环境部署
./scripts/deploy-production.sh
```

## 📋 使用指南

### 创建项目
1. 点击"新建项目"按钮
2. 填写项目名称和描述
3. 选择项目颜色
4. 点击"创建项目"

### 使用项目模板
系统提供以下预定义模板：
- **Web开发项目**: 包含需求分析、技术选型、开发、测试、部署等任务
- **移动应用开发**: 包含原型设计、UI设计、开发、优化、发布等任务
- **数据分析项目**: 包含数据收集、清洗、分析、建模、可视化等任务
- **营销活动项目**: 包含市场调研、策划、执行、监控、分析等任务

### 管理任务
1. 选择项目后点击"新建任务"
2. 填写任务详情：标题、描述、优先级、负责人、标签
3. 任务会自动出现在"待办"列中
4. 拖拽任务卡片可以改变状态（功能开发中）

### 项目协作
- 使用标签对任务进行分类，如：`frontend,api,urgent`
- 为任务分配负责人，便于团队协作
- 查看项目统计了解整体进度
- 利用任务历史追踪变更记录

## 📊 API 接口

### 项目管理
```
GET    /api/projects              # 获取所有项目
POST   /api/projects              # 创建新项目
GET    /api/projects/:id          # 获取项目详情
PUT    /api/projects/:id          # 更新项目
DELETE /api/projects/:id          # 归档项目
GET    /api/projects/:id/tasks    # 获取项目任务
GET    /api/projects/:id/stats    # 获取项目统计
POST   /api/projects/:id/duplicate # 复制项目
```

### 项目模板
```
GET    /api/projects/templates    # 获取可用模板
POST   /api/projects/from-template # 从模板创建项目
```

### 任务管理
```
GET    /api/tasks                 # 获取任务列表
POST   /api/tasks                 # 创建新任务
PUT    /api/tasks/:id             # 更新任务
DELETE /api/tasks/:id             # 删除任务
GET    /api/tasks/stats           # 获取任务统计
GET    /api/tasks/:id/history     # 获取任务历史
```

## � 健康检查

服务提供健康检查端点：
```
GET /api/health
```

返回示例：
```json
{
  "status": "ok",
  "service": "kanban-management-system",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## � 项目结构

```
├── .github/workflows/    # GitHub Actions CI/CD 配置
├── database/            # 数据库文件和迁移
│   ├── db.js           # 数据库连接和初始化
│   ├── migrations.js   # 数据库迁移脚本
│   └── kanban.db       # SQLite 数据库文件
├── public/              # 静态文件
│   └── index.html      # 多项目看板界面
├── routes/              # API 路由
│   ├── projects.js     # 项目管理路由
│   ├── tasks.js        # 任务管理路由
│   └── ip.js           # IP检测路由
├── scripts/             # 部署脚本
├── utils/               # 工具函数
│   ├── taskHistory.js  # 任务历史记录
│   └── projectTemplates.js # 项目模板
├── Dockerfile           # Docker 配置
├── docker-compose.yml   # Docker Compose 配置
├── ecosystem.config.js  # PM2 配置
└── server.js           # 主服务器文件
```

## 🗄️ 数据库结构

### 项目表 (projects)
- `id`: 项目唯一标识
- `name`: 项目名称
- `description`: 项目描述
- `color`: 项目颜色
- `status`: 项目状态 (active/archived/completed)
- `created_at`: 创建时间
- `updated_at`: 更新时间

### 任务表 (tasks)
- `id`: 任务唯一标识
- `title`: 任务标题
- `description`: 任务描述
- `status`: 任务状态 (todo/in-progress/done)
- `priority`: 优先级 (low/medium/high)
- `project_id`: 所属项目ID
- `assignee`: 负责人
- `tags`: 标签 (逗号分隔)
- `created_at`: 创建时间
- `updated_at`: 更新时间
- `completed_at`: 完成时间

### 任务历史表 (task_history)
- `id`: 历史记录ID
- `task_id`: 任务ID
- `old_status`: 原状态
- `new_status`: 新状态
- `changed_by`: 操作人
- `changed_at`: 变更时间

## ⚠️ 注意事项

- 这是内部开发工具，建议只在内网访问
- 生产环境建议配置反向代理和 HTTPS
- 定期备份数据库文件 `database/kanban.db`
- 项目删除为软删除（归档），数据不会丢失

## 🔧 环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| NODE_ENV | development | 运行环境 |
| PORT | 3002 | 服务端口 |

## 📝 开发指南

1. 克隆项目
2. 安装依赖：`npm install`
3. 启动开发服务：`npm run dev`
4. 访问：http://localhost:3002

## 🚀 部署指南

### 生产环境部署步骤

1. **准备服务器环境**
   - 安装 Node.js 18+
   - 安装 PM2 或 Docker

2. **使用传统方式部署**
   ```bash
   git clone <repository>
   cd kanban-management-system
   ./deploy.sh
   ```

3. **使用 Docker 部署**
   ```bash
   git clone <repository>
   cd kanban-management-system
   ./scripts/deploy-production.sh
   ```

### CI/CD 配置

GitHub Actions 会自动：
- 在代码推送时运行测试
- 构建生产版本
- 部署到配置的服务器

需要在 GitHub 仓库设置中配置以下 Secrets：
- `SERVER_HOST`: 服务器地址
- `SERVER_USER`: 服务器用户名
- `SERVER_KEY`: SSH 私钥

## 📞 支持

如有问题，请联系开发团队或创建 Issue。