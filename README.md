# 员工成长档案与绩效评估系统

让员工成长、绩效反馈、培训成果与晋升观察形成可追踪、可复盘、可沉淀的组织人才数据闭环。

## 🛠 技术栈

- Frontend: React + Vite + Ant Design
- Backend: NestJS + Prisma + JWT + Swagger
- Database: SQLite
- Infra: 单 Dockerfile

## 🚀 启动指南 (How to Run)

1. 进入 `environment/` 目录。
2. 执行：`docker build -t employee-growth .`
3. 执行：`docker run --rm -p 8000:8000 employee-growth`
4. 打开浏览器访问 `http://localhost:8000`

## 🔗 服务地址 (Services)

- Frontend: http://localhost:8000
- Backend Swagger: http://localhost:8000/docs
- Backend API: http://localhost:8000/api

## 🧪 测试账号

- 系统管理员：admin / 123456
- HR 管理员：hr / 123456
- 部门主管：leader / 123456
- 普通员工：employee1 / 123456

## 🏗️ System Architecture

```mermaid
flowchart LR
  User[企业用户] --> Web[React + Ant Design 后台]
  Web --> Nginx[Nginx 静态服务与 API 代理]
  Nginx --> API[NestJS API]
  API --> Auth[JWT 鉴权与角色权限]
  API --> Service[成长档案/绩效/培训/晋升业务服务]
  Service --> Prisma[Prisma ORM]
  Prisma --> MySQL[(MySQL 8 utf8mb4)]
```

核心模块职责：

- 认证与权限：登录、注册、个人资料、密码修改、JWT 路由保护和角色菜单。
- 员工成长档案：HR 建档、主管确认、员工接收成长计划、归档观察。
- 绩效与培训：周期评分、培训成果记录、能力标签回写、绩效参考更新。
- 晋升观察：候选人进入观察、状态归档、候选能力标签沉淀。
- 统计看板：员工总数、待评绩效、培训完成率、晋升观察人数和部门绩效均值。

## 💾 Database Design

```mermaid
erDiagram
  departments ||--o{ users : contains
  departments ||--o{ employees : owns
  users ||--o| employees : binds
  employees ||--o{ performance_reviews : receives
  employees ||--o{ training_records : attends
  employees ||--o| promotion_candidates : observes
  employees ||--o{ feedback_logs : records
  employees ||--o{ goal_tasks : tracks
  users ||--o{ hr_audit_logs : writes

  departments {
    int id PK
    string name
    string code
  }
  users {
    int id PK
    string username
    string role
    string status
  }
  employees {
    int id PK
    string employee_no
    string name
    string growth_plan_status
  }
  performance_reviews {
    int id PK
    string review_month
    float score
    string status
  }
  training_records {
    int id PK
    string title
    string status
    int hours
  }
  promotion_candidates {
    int id PK
    string status
    date observed_since
  }
```

数据库配置要点：

- Type: SQLite
- Path in Docker: `/app/backend/data/app.db`
- 初始化：镜像构建时同步 Prisma schema，后端启动时自动补齐演示账号和业务样例数据。

## 📷 功能介绍

- 现代化后台登录页：双栏企业系统入口，不在登录界面暴露测试账号。
- 员工档案管理：员工列表、HR 建档、档案编辑、成长计划状态流转。
- 绩效评分管理：周期评分、评分建议、员工和部门维度追踪。
- 培训课程记录：课程、学时、成果记录，并同步更新员工能力标签。
- 晋升观察名单：候选人观察、能力标签、归档复盘。
- 组织部门管理：部门维护、员工数量展示和关联删除友好提示。
- 目标任务与反馈：成长目标进度、正向反馈、改进建议。
- 统计看板：关键指标卡片、部门绩效均值、重点档案与近期操作。
- 个人中心：资料更新、邮箱/手机号中文校验、密码修改。

## 🔌 接口说明

所有业务响应统一为 `{ code, message, data }`，受保护接口需要 `Authorization: Bearer <token>`。

| Method | Path | 说明 |
|---|---|---|
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/register` | 注册，默认普通员工 |
| GET | `/api/auth/me` | 当前用户 |
| PATCH | `/api/auth/profile` | 修改个人资料 |
| PATCH | `/api/auth/password` | 修改密码 |
| GET | `/api/dashboard/overview` | 统计看板 |
| GET/POST/PATCH/DELETE | `/api/employees` | 员工档案 |
| POST | `/api/employees/:id/confirm-plan` | 部门主管确认成长计划 |
| POST | `/api/employees/:id/receive-plan` | 员工接收成长计划 |
| GET/POST/PATCH | `/api/performance-reviews` | 绩效评分 |
| GET/POST | `/api/training-records` | 培训记录 |
| GET/POST | `/api/promotion-candidates` | 晋升观察 |
| PATCH | `/api/promotion-candidates/:id/archive` | 晋升观察归档 |
| GET/POST | `/api/goal-tasks` | 目标任务 |
| GET/POST | `/api/feedback-logs` | 反馈记录 |
| GET/POST/PATCH/DELETE | `/api/departments` | 组织部门 |
| GET | `/api/audit-logs` | 审计日志 |

## 🧭 Development Trajectory & Key Features

关键实现路径：

1. 数据建模：围绕员工、部门、绩效、培训、晋升、反馈和目标建立 MySQL + Prisma 关系模型。
2. 认证授权：实现 JWT 登录、角色识别、路由守卫、菜单权限和统一错误响应。
3. 业务闭环：实现 HR 建档、主管确认、员工接收、周期评分、培训成果回写、晋升观察归档。
4. 前端交互：用 Ant Design 搭建后台壳体、表格、抽屉表单、Toast 反馈和响应式布局。
5. 容器交付：前端、后端和数据库全部放入 Docker Compose，支持一键启动。

## 📁 Project Structure

```text
environment/
├── Dockerfile
└── repo/
    ├── README.md
    ├── backend/
    └── frontend/
```

## 🔧 Professional Engineering Practices

| 维度 | 实现情况 |
|---|---|
| 日志系统 | NestJS 使用标准 Logger，异常过滤器输出结构化请求错误信息，可通过 `docker compose logs app` 查看 |
| 错误处理 | 后端统一 `{code,message,data}`，前端 Axios 拦截器 2 秒内去重错误提示 |
| 数据校验 | 后端 DTO + class-validator，前端 Ant Design Form 中文校验 |
| 接口设计 | RESTful 资源接口，Swagger 自动生成文档 |
| 持久化 | MySQL Docker Volume 持久化，重启容器数据不丢 |
| 中文编码 | MySQL、初始化 SQL、后端接口和页面均使用 UTF-8 / utf8mb4 |
| 权限控制 | 系统管理员、HR、部门主管、普通员工按业务角色显示菜单和限制接口 |
| 一键部署 | `docker compose up --build` 启动完整前后端和数据库 |

## 🐳 Docker 镜像源配置 (Docker Registry Configuration)

本项目使用官方 Docker Hub 镜像：

- Build/runtime: `node:20-bookworm-slim`

Dockerfile 使用锁文件安装依赖，并在构建阶段完成前端打包、Prisma schema 同步和演示数据初始化。
