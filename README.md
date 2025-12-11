# SyncBook 📊

一个跨平台的开源记账应用，支持多端部署、智能数据同步和自定义分类管理。

[English](#english-readme) | [中文](#中文-readme)

---

## 中文 README

### 📱 应用简介

SyncBook 是一个功能完整的跨平台记账工具，帮助用户轻松记录和管理日常开支和收入。该应用支持微信小程序、支付宝小程序、抖音小程序等多个平台，同时提供 H5 网页版本。

**核心特性：**

- ✅ 多平台支持（微信小程序、支付宝、抖音、QQ、京东等）
- ✅ 智能数据同步（WebDAV 协议）
- ✅ 灵活的分类管理
- ✅ 自定义颜色标签
- ✅ 数据统计与可视化
- ✅ 离线存储能力

### 🎯 主要功能

#### 1. **记账管理**

- 支持收入和支出记录
- 快速输入面板（Keypad）
- 交易列表查看和管理

#### 2. **分类管理**

- 创建自定义分类
- 支持 20+ 预设颜色
- 完整的自定义颜色输入功能
  - 支持 6 位和 3 位十六进制格式（如 `#FF5722` 或 `#FFF`）
  - 即时颜色预览
  - 输入验证与错误提示

#### 3. **数据同步**

- 基于 WebDAV 的云端同步
- 自动数据备份和恢复
- 支持多设备间的数据同步

#### 4. **数据统计**

- 多维度数据分析
- 可视化图表展示
- 收支对比统计

#### 5. **本地存储**

- 完整的本地数据持久化
- 离线模式支持

### 🛠 技术栈

- **框架**: [Taro 3.6](https://taro.jd.com/) - 跨端开发框架
- **语言**: TypeScript
- **UI 框架**: React
- **样式**: SCSS
- **状态管理**: 本地存储 + 自定义服务
- **构建工具**: Taro CLI

### 📂 项目结构

```
.
├── src/
│   ├── app.ts                 # 应用入口
│   ├── app.config.ts          # 应用配置
│   ├── app.scss               # 全局样式
│   ├── assets/                # 静态资源（如TabBar图标）
│   ├── components/            # 可复用组件
│   │   ├── CategoryGrid/      # 分类网格组件
│   │   ├── Chart/             # 图表组件
│   │   ├── Keypad/            # 快速输入面板
│   │   └── TransactionList/   # 交易列表
│   ├── pages/                 # 页面组件
│   │   ├── index/             # 首页（交易总览）
│   │   ├── add/               # 添加记录页
│   │   ├── category-add/      # 添加分类页
│   │   ├── stats/             # 统计分析页
│   │   └── settings/          # 设置页
│   ├── services/              # 业务逻辑服务
│   │   ├── StorageService.ts  # 本地存储服务
│   │   ├── SyncEngine.ts      # 数据同步引擎
│   │   └── WebDAVService.ts   # WebDAV 服务
│   ├── types/                 # TypeScript 类型定义
│   │   ├── index.ts
│   │   └── models.ts
│   └── utils/                 # 工具函数
│       └── dateUtils.ts       # 日期工具
├── config/                    # 构建配置
├── babel.config.js            # Babel 配置
├── tsconfig.json              # TypeScript 配置
├── project.config.json        # Taro 项目配置
└── package.json               # 项目依赖
```

### 🚀 快速开始

#### 前置要求

- Node.js 12.0 或更高版本
- npm 或 yarn 包管理器

#### 安装依赖

```bash
npm install
# 或
yarn install
```

#### 开发模式

开发不同平台的应用：

```bash
# 微信小程序
npm run dev:weapp

# 支付宝小程序
npm run dev:alipay

# 抖音小程序
npm run dev:tt

# H5 网页版
npm run dev:h5

# 快应用
npm run dev:quickapp
```

#### 构建生产版本

```bash
# 微信小程序
npm run build:weapp

# 支付宝小程序
npm run build:alipay

# H5 网页版
npm run build:h5

# 更多平台见 package.json 中的 scripts
```

### ⚙️ 配置说明

#### WebDAV 同步配置

编辑 `src/services/WebDAVService.ts`，配置您的 WebDAV 服务器：

```typescript
const webdavConfig = {
  url: 'https://your-webdav-server.com',
  username: 'your-username',
  password: 'your-password'
};
```

#### 自定义颜色

在 `src/components/CategoryGrid/index.tsx` 中修改预设颜色数组，或使用应用内的自定义颜色功能。

### 📖 使用指南

#### 添加记录

1. 点击首页的"+"按钮或进入"添加记录"页面
2. 输入金额和备注
3. 选择分类
4. 确认提交

#### 管理分类

1. 进入"设置"页面
2. 选择"分类管理"
3. 创建新分类或编辑现有分类
4. 选择预设颜色或输入自定义颜色代码

#### 查看统计

1. 进入"统计"页面
2. 查看收支对比、分类占比等数据
3. 支持按时间段筛选

#### 数据同步

1. 在"设置"中配置 WebDAV 账户
2. 点击"同步数据"按钮
3. 选择"上传"或"下载"
4. 等待同步完成

### 🎨 自定义颜色功能详解

本应用提供了灵活的颜色定制功能：

**预设颜色（20种）**

- 包括多种常用的亮色和深色选项
- 一键选择，无需手动输入

**自定义颜色**

- 点击"自定义"按钮打开输入框
- 输入有效的十六进制颜色代码
- 支持格式：`#RRGGBB` 或 `#RGB`
- 实时预览颜色效果
- 输入验证与错误提示

**示例颜色代码**

```
#FF5722 - 橙红色
#4CAF50 - 绿色
#2196F3 - 蓝色
#FFC107 - 琥珀色
#9C27B0 - 紫色
```

### 🔒 数据安全

- 所有数据都存储在本地设备上
- 云同步使用您的 WebDAV 服务器
- 支持自部署私有 WebDAV 服务
- 完全的数据所有权和控制权

### 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

#### 提交流程

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request

#### 开发规范

- 使用 TypeScript 进行开发
- 遵循项目现有的代码风格
- 为新功能添加相应的注释
- 测试您的更改

### 📝 许可证

本项目采用 MIT License 开源。详见 [LICENSE](./LICENSE) 文件。

### 🐛 问题反馈

如果您发现了 Bug 或有功能建议，欢迎在 [GitHub Issues](https://github.com/yourusername/syncbook/issues) 中提出。

### 📞 联系方式

- 📧 Email: 2508144552@qq.com
- 💬 GitHub Discussions: [讨论区](https://github.com/yourusername/syncbook/discussions)

### 🎓 学习资源

- [Taro 官方文档](https://taro.jd.com/)
- [React 官方文档](https://react.dev/)
- [TypeScript 官方文档](https://www.typescriptlang.org/)

### 📈 路线图

- [ ] 支持数据导入导出（CSV、Excel）
- [ ] 增加预算管理功能
- [ ] 支持定期交易（自动重复）
- [ ] 增强数据分析报告
- [ ] 支持多币种
- [ ] 离线地图位置记录
- [ ] 语音输入功能

---

## English README

### 📱 Introduction

Expense Tracker is a comprehensive cross-platform accounting tool that helps users easily record and manage daily expenses and income. The application supports multiple platforms including WeChat Mini Programs, Alipay, Douyin, QQ, Jingdong, and H5 web version.

**Key Features:**

- ✅ Multi-platform support (WeChat, Alipay, Douyin, QQ, Jingdong, etc.)
- ✅ Smart data synchronization (WebDAV protocol)
- ✅ Flexible category management
- ✅ Custom color labels
- ✅ Data statistics and visualization
- ✅ Offline storage capability

### 🎯 Main Features

#### 1. **Transaction Management**

- Support for income and expense records
- Quick input panel (Keypad)
- Transaction list view and management

#### 2. **Category Management**

- Create custom categories
- 20+ preset colors
- Full custom color input functionality
  - Supports 6-digit and 3-digit hexadecimal formats (e.g., `#FF5722` or `#FFF`)
  - Real-time color preview
  - Input validation with error prompts

#### 3. **Data Synchronization**

- WebDAV-based cloud synchronization
- Automatic data backup and restore
- Multi-device data sync support

#### 4. **Data Statistics**

- Multi-dimensional data analysis
- Visualized chart displays
- Income vs. expense comparison

#### 5. **Local Storage**

- Complete local data persistence
- Offline mode support

### 🛠 Technology Stack

- **Framework**: [Taro 3.6](https://taro.jd.com/) - Cross-platform development framework
- **Language**: TypeScript
- **UI Framework**: React
- **Styling**: SCSS
- **State Management**: Local storage + custom services
- **Build Tool**: Taro CLI

### 📂 Project Structure

```
.
├── src/
│   ├── app.ts                 # App entry point
│   ├── app.config.ts          # App configuration
│   ├── app.scss               # Global styles
│   ├── assets/                # Static assets
│   ├── components/            # Reusable components
│   │   ├── CategoryGrid/      # Category grid component
│   │   ├── Chart/             # Chart component
│   │   ├── Keypad/            # Quick input panel
│   │   └── TransactionList/   # Transaction list
│   ├── pages/                 # Page components
│   │   ├── index/             # Home page
│   │   ├── add/               # Add transaction page
│   │   ├── category-add/      # Add category page
│   │   ├── stats/             # Statistics page
│   │   └── settings/          # Settings page
│   ├── services/              # Business logic services
│   │   ├── StorageService.ts  # Local storage service
│   │   ├── SyncEngine.ts      # Data sync engine
│   │   └── WebDAVService.ts   # WebDAV service
│   ├── types/                 # TypeScript type definitions
│   └── utils/                 # Utility functions
├── config/                    # Build configuration
├── babel.config.js
├── tsconfig.json
├── project.config.json        # Taro project config
└── package.json
```

### 🚀 Quick Start

#### Prerequisites

- Node.js 12.0 or higher
- npm or yarn package manager

#### Installation

```bash
npm install
# or
yarn install
```

#### Development

```bash
# WeChat Mini Program
npm run dev:weapp

# Alipay
npm run dev:alipay

# Douyin
npm run dev:tt

# H5 Web
npm run dev:h5
```

#### Production Build

```bash
npm run build:weapp
npm run build:alipay
# ... and more
```

### 📖 Usage Guide

#### Adding Records

1. Click the "+" button or navigate to the "Add Transaction" page
2. Enter the amount and description
3. Select a category
4. Confirm submission

#### Managing Categories

1. Go to Settings
2. Select "Category Management"
3. Create or edit categories
4. Choose a preset color or input a custom hex color code

#### Viewing Statistics

1. Navigate to the Statistics page
2. View income vs. expense comparisons
3. Filter by time period

#### Data Synchronization

1. Configure WebDAV account in Settings
2. Click "Sync Data"
3. Choose Upload or Download
4. Wait for sync completion

### 🎨 Custom Color Feature

**Preset Colors (20 varieties)**

- Wide selection of bright and dark colors
- One-click selection

**Custom Colors**

- Click "Custom" button to open input
- Enter valid hexadecimal color codes
- Supports: `#RRGGBB` or `#RGB`
- Real-time color preview
- Input validation

### 🔒 Data Security

- All data stored locally on your device
- Cloud sync uses your own WebDAV server
- Support for self-hosted private WebDAV
- Complete data ownership and control

### 🤝 Contributing

We welcome Issues and Pull Requests!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

### 🐛 Bug Reports

Please submit bug reports and feature requests in [GitHub Issues](https://github.com/yourusername/syncbook/issues).

### 📞 Contact

- 📧 Email: your-email@example.com
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/syncbook/discussions)

### 📚 Resources

- [Taro Documentation](https://taro.jd.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

### 📈 Roadmap

- [ ] Support data import/export (CSV, Excel)
- [ ] Budget management feature
- [ ] Recurring transactions
- [ ] Enhanced data analytics reports
- [ ] Multi-currency support
- [ ] Offline location tracking
- [ ] Voice input feature

---

**Made with ❤️ by the SyncBook community**
