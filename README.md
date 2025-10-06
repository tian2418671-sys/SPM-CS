# SPM状态监控扩展

## 概述

SPM状态监控扩展是一个专为SillyTavern设计的扩展，用于监控和可视化SPM 5.5 MVU化系统的状态数据。该扩展提供了现代化的用户界面，支持多种主题，并深度集成SillyTavern的事件系统。

## 功能特性

### 核心功能

- **实时监控**: 实时监控SPM 5.5系统的状态和数据
- **数据可视化**: 提供直观的数据表格和图表展示
- **多主题支持**: 内置赛博朋克、深空蓝、极光绿三种主题
- **历史记录**: 保存和查看历史数据记录
- **自动刷新**: 可配置的自动数据刷新机制

### 增强功能

- **SillyTavern集成**: 深度集成SillyTavern的上下文和事件系统
- **事件监听**: 监听消息接收、发送和聊天变化事件
- **多数据源**: 支持从监督层、MVU系统和备用数据源获取数据
- **性能优化**: 内置缓存管理和性能监控
- **响应式设计**: 支持桌面和移动设备

## 安装方法

### 方法一：直接安装

1. 将整个 `SPM状态监控扩展` 文件夹复制到 SillyTavern 的 `data/<user-handle>/extensions` 目录
2. 重启 SillyTavern
3. 在扩展管理页面启用 "SPM状态监控系统"

### 方法二：从GitHub安装

1. 在SillyTavern的扩展管理页面点击 "从GitHub安装"
2. 输入仓库地址：`https://github.com/spm-team/spm-status-monitor`
3. 点击安装并启用

## 使用方法

### 基本使用

1. 安装并启用扩展后，会在右下角出现一个📊按钮
2. 点击按钮打开SPM状态监控面板
3. 在面板中可以查看：
   - **概览**: 系统状态概览
   - **SPM数据**: SPM 5.5系统的详细数据
   - **SillyTavern**: SillyTavern的上下文数据
   - **数据表格**: 完整的数据表格视图
   - **历史记录**: 历史数据记录
   - **设置**: 扩展配置选项

### 高级功能

- **主题切换**: 在设置页面选择不同的主题
- **自动刷新**: 配置自动刷新间隔
- **事件监听**: 启用/禁用SillyTavern事件监听
- **调试模式**: 启用调试模式查看详细日志

## 配置选项

### 基本配置

- `theme`: 界面主题 (cyberpunk/deepspace/aurora)
- `updateInterval`: 自动刷新间隔 (秒)
- `autoRefresh`: 是否启用自动刷新
- `pauseOnOpen`: 打开面板时是否暂停自动刷新
- `uiOpacity`: 界面透明度
- `showSourceIndicator`: 是否显示数据源指示器

### 高级配置

- `enableDevTools`: 是否启用开发工具
- `maxHistoryRecords`: 最大历史记录数量
- `cacheTimeout`: 缓存超时时间
- `debug`: 是否启用调试模式

## 数据源

### SPM 5.5数据

- **人格数据**: 当前人格、等级、经验值
- **技巧数据**: 解锁技巧、掌握技巧、当前技巧
- **进化数据**: 进化阶段、进度、下一阶段
- **交互数据**: 总交互数、今日交互数、最后活动时间
- **系统数据**: 系统版本、状态、最后更新时间

### SillyTavern数据

- **聊天数据**: 当前聊天、消息数量
- **角色数据**: 当前角色信息
- **上下文数据**: 上下文状态、可用键值
- **活动数据**: 最后活动时间

## 事件系统

### 监听的事件

- `MESSAGE_RECEIVED`: 消息接收事件
- `MESSAGE_SENT`: 消息发送事件
- `CHAT_CHANGED`: 聊天变化事件

### 事件处理

- 自动更新交互数据
- 刷新聊天信息
- 触发数据重新获取

## 主题系统

### 内置主题

1. **赛博朋克**: 紫蓝渐变，科技感十足
2. **深空蓝**: 深蓝配色，沉稳专业
3. **极光绿**: 绿蓝渐变，清新自然

### 自定义主题

可以通过修改CSS变量来自定义主题：

```css
:root {
  --spm-primary: your-primary-color;
  --spm-secondary: your-secondary-color;
  --spm-accent: your-accent-color;
  --spm-bg: your-background-color;
  --spm-text: your-text-color;
  --spm-card: your-card-color;
  --spm-border: your-border-color;
}
```

## 故障排除

### 常见问题

#### 1. 扩展无法加载

- 检查SPM 5.5系统是否已安装并运行
- 确认扩展文件完整性
- 查看浏览器控制台错误信息

#### 2. 数据无法显示

- 确认SPM 5.5系统状态正常
- 检查数据源配置
- 尝试手动刷新数据

#### 3. 界面显示异常

- 检查CSS文件是否加载
- 尝试切换主题
- 清除浏览器缓存

#### 4. 性能问题

- 调整自动刷新间隔
- 减少历史记录数量
- 启用缓存优化

### 调试模式

启用调试模式可以查看详细的日志信息：

1. 在设置页面启用"调试模式"
2. 打开浏览器开发者工具
3. 查看控制台输出

## 开发指南

### 扩展结构

```
SPM状态监控扩展/
├── manifest.json          # 扩展清单文件
├── index.js              # 基础版本
├── enhanced.js           # 增强版本
├── style.css             # 样式文件
└── README.md             # 说明文档
```

### 主要类

- `SPM55DependencyChecker`: SPM系统依赖检查
- `ConfigManager`: 配置管理
- `DataManager`: 数据管理
- `UIRenderer`: UI渲染
- `SillyTavernContextManager`: SillyTavern上下文管理
- `SillyTavernEventManager`: 事件管理

### 扩展开发

1. 继承基础类
2. 实现自定义功能
3. 注册扩展
4. 测试功能

## 版本历史

### v8.3.1 (增强版)

- 深度集成SillyTavern事件系统
- 新增SillyTavern数据监控
- 优化UI界面和用户体验
- 增强错误处理和性能优化

### v8.3.0 (基础版)

- 基础SPM状态监控功能
- 多主题支持
- 数据表格和图表展示
- 历史记录功能

## 贡献指南

欢迎贡献代码和建议！请遵循以下步骤：

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 创建 Pull Request

## 许可证

MIT License

## 联系方式

- GitHub: <https://github.com/spm-team/spm-status-monitor>
- 问题反馈: <https://github.com/spm-team/spm-status-monitor/issues>

## 致谢

感谢SillyTavern团队提供的优秀平台和扩展系统！
