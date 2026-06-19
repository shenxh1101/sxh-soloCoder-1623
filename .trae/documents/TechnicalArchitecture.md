## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React + TypeScript"]
        B["Vite 构建工具"]
        C["Tailwind CSS 样式"]
        D["Zustand 状态管理"]
        E["React Router 路由"]
    end
    subgraph "数据层"
        F["本地 Mock 数据"]
        G["LocalStorage 持久化"]
    end
    subgraph "服务层"
        H["定时任务模拟"]
        I["权限控制"]
    end
    A --> B
    A --> C
    A --> D
    A --> E
    D --> F
    D --> G
    F --> H
    F --> I
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand
- **路由管理**：React Router DOM
- **图标库**：Lucide React
- **数据方案**：本地 Mock 数据 + LocalStorage 持久化
- **初始化模板**：react-ts

## 3. 路由定义

| 路由 | 页面 | 访问权限 |
|------|------|----------|
| /login | 登录页 | 公开 |
| /dashboard | 首页数据大屏 | 登录用户 |
| /items | 物品列表 | 登录用户 |
| /items/publish | 物品发布 | 员工/主管/管理员 |
| /items/:id | 物品详情 | 登录用户 |
| /audit | 审核管理 | 主管/管理员 |
| /transactions | 交易记录 | 登录用户 |
| /review/:id | 评价页面 | 交易双方 |
| /config | 系统配置 | 管理员 |
| /notifications | 通知中心 | 登录用户 |

## 4. 数据模型

### 4.1 ER 图

```mermaid
erDiagram
    USER ||--o{ ITEM : "发布"
    USER ||--o{ TRANSACTION : "参与"
    USER ||--o{ REVIEW : "撰写"
    USER }o--|| DEPARTMENT : "所属"
    ITEM ||--o{ TRANSACTION : "被交易"
    ITEM }o--|| CATEGORY : "属于"
    TRANSACTION ||--o{ REVIEW : "产生"
    TRANSACTION ||--|| USER : "买方"
    TRANSACTION ||--|| USER : "卖方"
    ITEM ||--o| AUDIT_LOG : "审核记录"

    USER {
        string id PK
        string name
        string role
        string departmentId FK
        string avatar
        string email
    }
    DEPARTMENT {
        string id PK
        string name
        string managerId FK
    }
    CATEGORY {
        string id PK
        string name
        string icon
        boolean active
    }
    ITEM {
        string id PK
        string title
        string description
        number price
        string categoryId FK
        string publisherId FK
        string images
        number stock
        string status
        date createdAt
        date expiresAt
        boolean cleaned
    }
    TRANSACTION {
        string id PK
        string itemId FK
        string buyerId FK
        string sellerId FK
        string type
        number price
        string status
        date createdAt
        date completedAt
    }
    REVIEW {
        string id PK
        string transactionId FK
        string reviewerId FK
        string revieweeId FK
        number rating
        string comment
        date createdAt
        boolean needAdminReview
    }
    AUDIT_LOG {
        string id PK
        string itemId FK
        string auditorId FK
        string status
        string comment
        date createdAt
    }
    NOTIFICATION {
        string id PK
        string userId FK
        string type
        string title
        string content
        boolean read
        date createdAt
    }
```

### 4.2 状态定义

- **物品状态 (ItemStatus)**：`pending`(待审核)、`approved`(已上架)、`rejected`(已拒绝)、`sold`(已售出)、`cleaned`(已清理)
- **交易状态 (TransactionStatus)**：`pending`(待确认)、`confirmed`(已确认)、`completed`(已完成)、`cancelled`(已取消)
- **交易类型 (TransactionType)**：`purchase`(购买)、`exchange`(交换)
- **用户角色 (UserRole)**：`employee`(员工)、`supervisor`(主管)、`admin`(管理员)

## 5. 核心目录结构

```
src/
├── components/          # 通用组件
│   ├── layout/         # 布局组件
│   ├── ui/             # UI 基础组件
│   ├── charts/         # 图表组件
│   └── common/         # 通用业务组件
├── pages/              # 页面组件
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── ItemList.tsx
│   ├── ItemPublish.tsx
│   ├── ItemDetail.tsx
│   ├── AuditList.tsx
│   ├── TransactionList.tsx
│   ├── ReviewPage.tsx
│   ├── SystemConfig.tsx
│   └── Notifications.tsx
├── store/              # Zustand 状态管理
│   ├── useAuthStore.ts
│   ├── useItemStore.ts
│   ├── useTransactionStore.ts
│   ├── useNotificationStore.ts
│   └── useConfigStore.ts
├── hooks/              # 自定义 Hooks
│   ├── useAutoRefresh.ts
│   ├── usePermission.ts
│   └── useTimer.ts
├── utils/              # 工具函数
│   ├── validators.ts
│   ├── formatters.ts
│   ├── constants.ts
│   └── mockData.ts
├── types/              # 类型定义
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 定时任务模拟

| 任务 | 触发时机 | 逻辑 |
|------|----------|------|
| 审核自动通过 | 每60秒检查 | 审核超过48小时且状态为pending的物品自动置为approved |
| 低分评价复核触发 | 评价提交时 | 评分<3分时标记needAdminReview=true |
| 物品自动清理 | 每60秒检查模拟周末 | 超过30天未成交且状态为approved的物品置为cleaned，发送通知 |
| 大屏数据刷新 | 每10秒 | 重新计算统计数据并更新视图 |
