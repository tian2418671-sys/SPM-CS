# SPM状态监控扩展部署指南

## 部署概述

本指南将帮助您将SPM状态监控扩展部署到SillyTavern环境中。扩展提供了两个版本：基础版和增强版，您可以根据需要选择合适的版本。

## 系统要求

### 必需组件

- **SillyTavern**: 版本 1.10.0 或更高
- **SPM 5.5 MVU化系统**: 已安装并运行
- **现代浏览器**: 支持ES6+的浏览器（Chrome 60+, Firefox 55+, Safari 12+）

### 推荐配置

- **内存**: 至少 4GB RAM
- **存储**: 至少 100MB 可用空间
- **网络**: 稳定的网络连接（用于自动更新）

## 部署步骤

### 步骤1：准备环境

1. **确认SillyTavern运行状态**

   ```bash
   # 检查SillyTavern是否正在运行
   curl -f http://localhost:8000/health || echo "SillyTavern未运行"
   ```

2. **验证SPM 5.5系统**
   - 打开SillyTavern
   - 检查是否有SPM相关的世界书条目
   - 确认TavernHelper脚本已加载

### 步骤2：安装扩展

#### 方法A：手动安装（推荐）

1. **下载扩展文件**

   ```bash
   # 创建扩展目录
   mkdir -p "data/$(whoami)/extensions/SPM状态监控扩展"
   
   # 复制扩展文件
   cp manifest.json "data/$(whoami)/extensions/SPM状态监控扩展/"
   cp index.js "data/$(whoami)/extensions/SPM状态监控扩展/"
   cp enhanced.js "data/$(whoami)/extensions/SPM状态监控扩展/"
   cp style.css "data/$(whoami)/extensions/SPM状态监控扩展/"
   cp README.md "data/$(whoami)/extensions/SPM状态监控扩展/"
   ```

2. **设置文件权限**

   ```bash
   chmod 644 "data/$(whoami)/extensions/SPM状态监控扩展"/*
   ```

#### 方法B：从GitHub安装

1. **在SillyTavern中打开扩展管理**
   - 点击设置 → 扩展管理

2. **添加GitHub仓库**
   - 点击"从GitHub安装"
   - 输入仓库地址：`https://github.com/spm-team/spm-status-monitor`
   - 点击安装

### 步骤3：配置扩展

1. **启用扩展**
   - 在扩展管理页面找到"SPM状态监控系统"
   - 点击启用开关

2. **选择版本**
   - **基础版** (`index.js`): 适合基础监控需求
   - **增强版** (`enhanced.js`): 适合高级用户，包含SillyTavern深度集成

3. **配置设置**

   ```javascript
   // 在扩展设置中配置
   {
     "theme": "cyberpunk",           // 界面主题
     "updateInterval": 30000,        // 更新间隔(毫秒)
     "autoRefresh": true,            // 自动刷新
     "pauseOnOpen": false,           // 打开时暂停刷新
     "uiOpacity": 0.95,              // 界面透明度
     "enableDevTools": false         // 开发工具
   }
   ```

### 步骤4：验证安装

1. **检查扩展状态**
   - 刷新SillyTavern页面
   - 查看右下角是否出现📊按钮

2. **运行测试**

   ```javascript
   // 在浏览器控制台中运行
   if (window.SPMStatusMonitorTest) {
     window.SPMStatusMonitorTest.runAllTests();
   }
   ```

3. **功能验证**
   - 点击📊按钮打开监控面板
   - 检查各个标签页是否正常显示
   - 验证数据是否正常加载

## 版本选择指南

### 基础版 (index.js)

**适用场景：**

- 只需要基本的SPM状态监控
- 系统资源有限
- 不需要SillyTavern深度集成

**功能特点：**

- SPM 5.5数据监控
- 基础UI界面
- 多主题支持
- 历史记录功能

### 增强版 (enhanced.js)

**适用场景：**

- 需要完整的监控功能
- 希望与SillyTavern深度集成
- 需要事件监听功能
- 系统资源充足

**功能特点：**

- 包含基础版所有功能
- SillyTavern上下文集成
- 事件系统监听
- 增强的数据管理
- 更丰富的UI界面

## 配置优化

### 性能优化

1. **调整更新间隔**

   ```javascript
   // 根据系统负载调整
   "updateInterval": 60000,  // 1分钟更新一次
   ```

2. **启用缓存**

   ```javascript
   "cacheTimeout": 30000,    // 30秒缓存
   "maxHistoryRecords": 500  // 限制历史记录数量
   ```

3. **禁用自动刷新**

   ```javascript
   "autoRefresh": false,     // 手动刷新
   "pauseOnOpen": true       // 打开时暂停
   ```

### 界面优化

1. **主题选择**
   - `cyberpunk`: 科技感，适合长时间使用
   - `deepspace`: 沉稳，适合专业环境
   - `aurora`: 清新，适合创意工作

2. **透明度调整**

   ```javascript
   "uiOpacity": 0.9,  // 降低透明度减少视觉干扰
   ```

## 故障排除

### 常见问题

#### 1. 扩展无法加载

**症状：** 右下角没有📊按钮
**解决方案：**

```bash
# 检查文件权限
ls -la "data/$(whoami)/extensions/SPM状态监控扩展/"

# 检查SillyTavern日志
tail -f logs/sillytavern.log
```

#### 2. 数据无法显示

**症状：** 面板打开但显示"加载数据失败"
**解决方案：**

1. 确认SPM 5.5系统正在运行
2. 检查TavernHelper脚本状态
3. 查看浏览器控制台错误信息

#### 3. 界面显示异常

**症状：** 界面样式错乱或无法正常显示
**解决方案：**

1. 清除浏览器缓存
2. 检查CSS文件是否正确加载
3. 尝试切换主题

#### 4. 性能问题

**症状：** 界面卡顿或响应缓慢
**解决方案：**

1. 增加更新间隔
2. 减少历史记录数量
3. 禁用自动刷新

### 调试模式

启用调试模式获取详细日志：

```javascript
// 在扩展设置中启用
"debug": true,
"enableDevTools": true
```

查看调试信息：

```javascript
// 在浏览器控制台中
console.log(window.spmStatusMonitor?.configManager?.config);
console.log(window.spmStatusMonitor?.dataManager?.getHistory());
```

## 更新和维护

### 自动更新

扩展支持自动更新功能：

```json
{
  "auto_update": true
}
```

### 手动更新

1. 下载新版本文件
2. 替换现有文件
3. 重启SillyTavern
4. 验证功能正常

### 备份配置

定期备份扩展配置：

```bash
# 备份配置文件
cp "data/$(whoami)/extensions/SPM状态监控扩展/config.json" backup/
```

## 安全考虑

### 权限管理

- 扩展只读取SPM系统数据，不修改系统文件
- 所有数据存储在本地，不会上传到外部服务器
- 支持完全离线使用

### 数据隐私

- 监控数据仅用于显示，不会记录敏感信息
- 历史记录可随时清除
- 支持禁用数据收集功能

## 性能监控

### 资源使用

监控扩展的资源使用情况：

```javascript
// 查看内存使用
console.log(performance.memory);

// 查看性能指标
console.log(window.spmStatusMonitor?.performanceManager?.getPerformanceMetrics());
```

### 优化建议

1. 定期清理历史记录
2. 调整更新频率
3. 监控内存使用情况
4. 及时更新到最新版本

## 支持和反馈

### 获取帮助

- 查看README.md获取详细文档
- 运行test.js进行功能测试
- 检查浏览器控制台错误信息

### 报告问题

- 提供详细的错误信息
- 包含系统环境信息
- 描述复现步骤

### 贡献代码

- Fork项目仓库
- 创建功能分支
- 提交Pull Request

---

**注意：** 本部署指南基于当前版本，随着扩展更新可能需要调整。请定期查看最新文档。
