// SPM状态监控扩展 - SillyTavern扩展版本
// 基于原版SPM状态监控V8.3重构，适配SillyTavern扩展系统

// 扩展配置
const EXTENSION_CONFIG = {
  name: 'SPMStatusMonitor',
  version: '8.3.0',
  debug: true,
  updateInterval: 30000,
  maxRetries: 5,
  cacheTimeout: 15000,
  dataSources: ['supervisor', 'mvu', 'fallback'],
  themes: {
    cyberpunk: {
      name: '赛博朋克',
      primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      secondary: 'linear-gradient(135deg, #00d4ff 0%, #00ff88 100%)',
      accent: '#ff6b6b',
      background: 'rgba(0, 0, 0, 0.95)',
      text: '#ffffff',
      card: 'rgba(102, 126, 234, 0.1)',
      border: 'rgba(0, 212, 255, 0.3)',
    },
    deepspace: {
      name: '深空蓝',
      primary: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
      secondary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      accent: '#f39c12',
      background: 'rgba(5, 5, 15, 0.98)',
      text: '#ffffff',
      card: 'rgba(30, 60, 114, 0.15)',
      border: 'rgba(243, 156, 18, 0.3)',
    },
    aurora: {
      name: '极光绿',
      primary: 'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
      secondary: 'linear-gradient(135deg, #9c27b0 0%, #673ab7 100%)',
      accent: '#ff6b6b',
      background: 'rgba(0, 0, 0, 0.96)',
      text: '#ffffff',
      card: 'rgba(0, 255, 136, 0.08)',
      border: 'rgba(0, 255, 136, 0.3)',
    },
  },
  layout: {
    panelWidth: 900,
    panelHeight: 650,
  },
};

// HTML转义函数
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// SPM 5.5系统依赖检查器
class SPM55DependencyChecker {
  constructor() {
    this.maxWaitTime = 30000;
    this.checkInterval = 1000;
    this.waitStartTime = Date.now();
  }

  isSPM55Ready() {
    try {
      const supervisorAvailable =
        window.TavernHelper &&
        window.TavernHelper._bind &&
        typeof window.TavernHelper._bind._getAllVariables === 'function';

      if (!supervisorAvailable) {
        if (EXTENSION_CONFIG.debug) console.log('[SPM55DependencyChecker] 监督层API不可用');
        return false;
      }

      if (EXTENSION_CONFIG.debug) console.log('[SPM55DependencyChecker] 监督层API可用');
      return true;
    } catch (error) {
      console.warn('[SPM55DependencyChecker] 检查SPM 5.5系统状态时出错:', error);
      return false;
    }
  }

  getSPM55Variable(variableName) {
    try {
      if (!this.isSPM55Ready()) return null;
      return window.TavernHelper._bind._getAllVariables()[variableName];
    } catch (error) {
      console.warn(`[SPM55DependencyChecker] 获取变量 ${variableName} 时出错:`, error);
      return null;
    }
  }

  async waitForSPM55System() {
    return new Promise((resolve, reject) => {
      const checkReady = () => {
        if (this.isSPM55Ready()) {
          resolve(true);
          return;
        }

        if (Date.now() - this.waitStartTime > this.maxWaitTime) {
          reject(new Error('等待SPM 5.5系统超时'));
          return;
        }

        setTimeout(checkReady, this.checkInterval);
      };

      checkReady();
    });
  }

  getSPM55SystemInfo() {
    try {
      if (!this.isSPM55Ready()) return null;
      const variables = window.TavernHelper._bind._getAllVariables();
      return {
        version: variables['SPM55_SystemVersion'] || 'Unknown',
        status: variables['SPM55_SystemStatus'] || 'Unknown',
        lastUpdate: variables['SPM55_LastUpdate'] || 'Unknown',
      };
    } catch (error) {
      console.warn('[SPM55DependencyChecker] 获取系统信息时出错:', error);
      return null;
    }
  }
}

// 配置管理器
class ConfigManager {
  constructor() {
    this.config = this.getDefaultConfig();
    this.observers = [];
    this.loadConfig();
  }

  getDefaultConfig() {
    return {
      theme: 'cyberpunk',
      updateInterval: 30000,
      autoRefresh: true,
      pauseOnOpen: false,
      uiOpacity: 0.95,
      showSourceIndicator: true,
      enableDevTools: false,
      maxHistoryRecords: 1000,
      cacheTimeout: 15000,
    };
  }

  loadConfig() {
    try {
      const saved = window.SillyTavern?.loadSettings?.('spm-status-monitor');
      if (saved) {
        this.config = { ...this.getDefaultConfig(), ...saved };
      }
    } catch (error) {
      console.warn('[ConfigManager] 加载配置失败:', error);
    }
  }

  saveConfig() {
    try {
      window.SillyTavern?.saveSettings?.('spm-status-monitor', this.config);
    } catch (error) {
      console.warn('[ConfigManager] 保存配置失败:', error);
    }
  }

  get(key) {
    return this.config[key];
  }

  set(key, value) {
    this.config[key] = value;
    this.saveConfig();
    this.notifyObservers('configChanged', { key, value });
  }

  addObserver(cb) {
    this.observers.push(cb);
  }

  notifyObservers(event, data) {
    this.observers.forEach(cb => {
      try {
        cb(event, data);
      } catch (error) {
        console.warn('[ConfigManager] 观察者回调错误:', error);
      }
    });
  }
}

// 数据管理器
class DataManager {
  constructor(configManager, dependencyChecker) {
    this.config = configManager;
    this.dependencyChecker = dependencyChecker;
    this.currentSource = 'unknown';
    this.dataHistory = [];
    this.lastDataSignature = null;
    this.cache = new Map();
    this.cacheTimeout = this.config.get('cacheTimeout');
  }

  async getSystemData() {
    try {
      // 尝试从缓存获取
      const cacheKey = 'systemData';
      const cached = this.getCachedData(cacheKey);
      if (cached) {
        return cached;
      }

      // 按优先级尝试不同数据源
      const sources = this.config.get('dataSources') || EXTENSION_CONFIG.dataSources;

      for (const source of sources) {
        try {
          const data = await this.getDataFromSource(source);
          if (data && this.validateData(data)) {
            this.currentSource = source;
            this.setCachedData(cacheKey, data);
            this.addToHistory(data);
            return data;
          }
        } catch (error) {
          console.warn(`[DataManager] 数据源 ${source} 获取失败:`, error);
        }
      }

      // 所有数据源都失败，返回备用数据
      return this.getFallbackData();
    } catch (error) {
      console.error('[DataManager] 获取系统数据失败:', error);
      return this.getFallbackData();
    }
  }

  async getDataFromSource(source) {
    switch (source) {
      case 'supervisor':
        return await this.getSPM55Data();
      case 'mvu':
        return await this.getMVUData();
      case 'fallback':
        return this.getFallbackData();
      default:
        throw new Error(`未知数据源: ${source}`);
    }
  }

  async getSPM55Data() {
    try {
      if (!this.dependencyChecker.isSPM55Ready()) {
        throw new Error('SPM 5.5系统未就绪');
      }

      const variables = window.TavernHelper._bind._getAllVariables();
      const processedData = this.processSPM55Data(variables);

      return {
        system: 'SPM 5.5',
        status: 'active',
        data: processedData,
        timestamp: Date.now(),
        source: 'supervisor',
      };
    } catch (error) {
      console.warn('[DataManager] 获取SPM 5.5数据失败:', error);
      throw error;
    }
  }

  processSPM55Data(variables) {
    return {
      persona: this.extractPersonaData(variables),
      technique: this.extractTechniqueData(variables),
      evolution: this.extractEvolutionData(variables),
      interaction: this.extractInteractionData(variables),
      system: {
        version: variables['SPM55_SystemVersion'] || 'Unknown',
        status: variables['SPM55_SystemStatus'] || 'Unknown',
        lastUpdate: variables['SPM55_LastUpdate'] || 'Unknown',
      },
    };
  }

  extractPersonaData(variables) {
    return {
      current: variables['SPM55_Persona_Current'] || 'Unknown',
      level: variables['SPM55_Persona_Level'] || 0,
      experience: variables['SPM55_Persona_Experience'] || 0,
    };
  }

  extractTechniqueData(variables) {
    return {
      unlocked: variables['SPM55_Technique_Unlocked'] || 0,
      mastered: variables['SPM55_Technique_Mastered'] || 0,
      current: variables['SPM55_Technique_Current'] || 'None',
    };
  }

  extractEvolutionData(variables) {
    return {
      stage: variables['SPM55_Evolution_Stage'] || 0,
      progress: variables['SPM55_Evolution_Progress'] || 0,
      nextStage: variables['SPM55_Evolution_NextStage'] || 'Unknown',
    };
  }

  extractInteractionData(variables) {
    return {
      total: variables['SPM55_Interaction_Total'] || 0,
      today: variables['SPM55_Interaction_Today'] || 0,
      lastActivity: variables['SPM55_Interaction_LastActivity'] || 'Unknown',
    };
  }

  async getMVUData() {
    try {
      // 这里可以集成MVU数据获取逻辑
      // 暂时返回空数据
      return {
        system: 'MVU',
        status: 'inactive',
        data: {},
        timestamp: Date.now(),
        source: 'mvu',
      };
    } catch (error) {
      console.warn('[DataManager] 获取MVU数据失败:', error);
      throw error;
    }
  }

  getFallbackData() {
    return {
      system: 'Fallback',
      status: 'inactive',
      data: {
        persona: { current: 'Unknown', level: 0, experience: 0 },
        technique: { unlocked: 0, mastered: 0, current: 'None' },
        evolution: { stage: 0, progress: 0, nextStage: 'Unknown' },
        interaction: { total: 0, today: 0, lastActivity: 'Unknown' },
        system: { version: 'Unknown', status: 'Unknown', lastUpdate: 'Unknown' },
      },
      timestamp: Date.now(),
      source: 'fallback',
    };
  }

  validateData(data) {
    return data && data.system && data.status && data.data;
  }

  addToHistory(data) {
    this.dataHistory.unshift(data);
    const maxRecords = this.config.get('maxHistoryRecords');
    if (this.dataHistory.length > maxRecords) {
      this.dataHistory = this.dataHistory.slice(0, maxRecords);
    }
  }

  getHistory() {
    return [...this.dataHistory];
  }

  // 缓存管理
  getCachedData(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  setCachedData(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  clearCache() {
    this.cache.clear();
  }
}

// UI渲染器
class UIRenderer {
  constructor(configManager, dataManager) {
    this.config = configManager;
    this.dataManager = dataManager;
    this.currentView = 'overview';
    this.isVisible = false;
    this.modal = null;
    this.launchButton = null;
  }

  async init() {
    try {
      console.log('[UIRenderer] 初始化SPM状态监控UI...');

      // 创建启动按钮
      this.createLaunchButton();

      // 创建模态框
      this.createModal();

      // 绑定事件
      this.bindEvents();

      // 应用主题
      this.applyTheme(this.config.get('theme'));

      console.log('[UIRenderer] UI初始化完成');
    } catch (error) {
      console.error('[UIRenderer] UI初始化失败:', error);
    }
  }

  createLaunchButton() {
    this.launchButton = document.createElement('button');
    this.launchButton.className = 'spm-launch-button';
    this.launchButton.innerHTML = '📊';
    this.launchButton.title = 'SPM状态监控';
    document.body.appendChild(this.launchButton);
  }

  createModal() {
    // 创建模态框背景
    const backdrop = document.createElement('div');
    backdrop.id = 'spm-modal-backdrop';
    backdrop.className = 'spm-modal-backdrop';

    // 创建模态框内容
    const content = document.createElement('div');
    content.className = 'spm-modal-content';

    // 创建头部
    const header = document.createElement('div');
    header.className = 'spm-header';
    header.innerHTML = `
      <h2 class="spm-title">SPM状态监控系统</h2>
      <button class="spm-close-btn">&times;</button>
    `;

    // 创建标签页
    const tabs = document.createElement('div');
    tabs.className = 'spm-tabs';
    tabs.innerHTML = `
      <button class="spm-tab active" data-view="overview">概览</button>
      <button class="spm-tab" data-view="data">数据表格</button>
      <button class="spm-tab" data-view="history">历史记录</button>
      <button class="spm-tab" data-view="settings">设置</button>
    `;

    // 创建内容区域
    const body = document.createElement('div');
    body.className = 'spm-body';
    body.innerHTML = `
      <div class="spm-tab-content" id="spm-tab-content">
        <div class="spm-loading">正在加载数据...</div>
      </div>
    `;

    // 组装模态框
    content.appendChild(header);
    content.appendChild(tabs);
    content.appendChild(body);
    backdrop.appendChild(content);

    document.body.appendChild(backdrop);
    this.modal = backdrop;
  }

  bindEvents() {
    // 启动按钮点击事件
    this.launchButton.addEventListener('click', () => {
      this.togglePanel();
    });

    // 关闭按钮点击事件
    this.modal.addEventListener('click', e => {
      if (e.target.classList.contains('spm-close-btn') || e.target.classList.contains('spm-modal-backdrop')) {
        this.hidePanel();
      }
    });

    // 标签页切换事件
    this.modal.addEventListener('click', e => {
      if (e.target.classList.contains('spm-tab')) {
        const view = e.target.dataset.view;
        this.switchView(view);
      }
    });

    // 配置变化监听
    this.config.addObserver((event, data) => {
      if (event === 'configChanged' && data.key === 'theme') {
        this.applyTheme(data.value);
      }
    });
  }

  togglePanel() {
    if (this.isVisible) {
      this.hidePanel();
    } else {
      this.showPanel();
    }
  }

  showPanel() {
    this.modal.style.display = 'block';
    this.isVisible = true;
    this.currentView = this.currentView || 'overview';
    this.switchView(this.currentView);
    this.refreshData();
  }

  hidePanel() {
    this.modal.style.display = 'none';
    this.isVisible = false;
  }

  switchView(view) {
    this.currentView = view;

    // 更新标签页状态
    this.modal.querySelectorAll('.spm-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.view === view);
    });

    // 渲染对应视图
    const content = this.modal.querySelector('#spm-tab-content');
    switch (view) {
      case 'overview':
        this.renderOverviewView(content);
        break;
      case 'data':
        this.renderDataView(content);
        break;
      case 'history':
        this.renderHistoryView(content);
        break;
      case 'settings':
        this.renderSettingsView(content);
        break;
    }
  }

  async renderOverviewView(container) {
    try {
      const data = await this.dataManager.getSystemData();

      container.innerHTML = `
        <div class="spm-overview">
          <div class="spm-metric-card">
            <div class="spm-metric-title">系统状态</div>
            <div class="spm-metric-value">${escapeHtml(data.status)}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">数据源</div>
            <div class="spm-metric-value">${escapeHtml(data.source)}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">最后更新</div>
            <div class="spm-metric-value">${new Date(data.timestamp).toLocaleTimeString()}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">人格等级</div>
            <div class="spm-metric-value">${escapeHtml(data.data.persona?.level || 0)}</div>
          </div>
        </div>
      `;
    } catch (error) {
      container.innerHTML = `<div class="spm-loading">加载数据失败: ${error.message}</div>`;
    }
  }

  async renderDataView(container) {
    try {
      const data = await this.dataManager.getSystemData();

      container.innerHTML = `
        <div class="spm-data-view">
          <h3>系统数据详情</h3>
          <table class="spm-data-table">
            <thead>
              <tr>
                <th>类别</th>
                <th>项目</th>
                <th>值</th>
              </tr>
            </thead>
            <tbody>
              ${this.generateDataTableRows(data.data)}
            </tbody>
          </table>
        </div>
      `;
    } catch (error) {
      container.innerHTML = `<div class="spm-loading">加载数据失败: ${error.message}</div>`;
    }
  }

  generateDataTableRows(data) {
    const rows = [];

    // 人格数据
    if (data.persona) {
      Object.entries(data.persona).forEach(([key, value]) => {
        rows.push(`
          <tr>
            <td>人格</td>
            <td>${escapeHtml(key)}</td>
            <td>${escapeHtml(value)}</td>
          </tr>
        `);
      });
    }

    // 技巧数据
    if (data.technique) {
      Object.entries(data.technique).forEach(([key, value]) => {
        rows.push(`
          <tr>
            <td>技巧</td>
            <td>${escapeHtml(key)}</td>
            <td>${escapeHtml(value)}</td>
          </tr>
        `);
      });
    }

    // 进化数据
    if (data.evolution) {
      Object.entries(data.evolution).forEach(([key, value]) => {
        rows.push(`
          <tr>
            <td>进化</td>
            <td>${escapeHtml(key)}</td>
            <td>${escapeHtml(value)}</td>
          </tr>
        `);
      });
    }

    // 交互数据
    if (data.interaction) {
      Object.entries(data.interaction).forEach(([key, value]) => {
        rows.push(`
          <tr>
            <td>交互</td>
            <td>${escapeHtml(key)}</td>
            <td>${escapeHtml(value)}</td>
          </tr>
        `);
      });
    }

    return rows.join('');
  }

  renderHistoryView(container) {
    const history = this.dataManager.getHistory();

    container.innerHTML = `
      <div class="spm-history-view">
        <h3>历史记录 (${history.length} 条)</h3>
        <div class="spm-history-list">
          ${history
            .map(
              record => `
            <div class="spm-metric-card">
              <div class="spm-metric-title">
                ${new Date(record.timestamp).toLocaleString()} - ${escapeHtml(record.source)}
              </div>
              <div class="spm-metric-value">${escapeHtml(record.status)}</div>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  renderSettingsView(container) {
    container.innerHTML = `
      <div class="spm-settings-view">
        <h3>设置</h3>
        <div class="spm-theme-selector">
          <label>主题:</label>
          ${Object.entries(EXTENSION_CONFIG.themes)
            .map(
              ([key, theme]) => `
            <button class="spm-theme-option ${this.config.get('theme') === key ? 'active' : ''}" 
                    data-theme="${key}">
              ${escapeHtml(theme.name)}
            </button>
          `,
            )
            .join('')}
        </div>
        <div class="spm-setting-item">
          <label>
            <input type="checkbox" ${this.config.get('autoRefresh') ? 'checked' : ''} 
                   data-setting="autoRefresh">
            自动刷新
          </label>
        </div>
        <div class="spm-setting-item">
          <label>
            <input type="checkbox" ${this.config.get('pauseOnOpen') ? 'checked' : ''} 
                   data-setting="pauseOnOpen">
            打开时暂停自动刷新
          </label>
        </div>
        <div class="spm-setting-item">
          <label>
            更新间隔: 
            <input type="number" value="${this.config.get('updateInterval') / 1000}" 
                   data-setting="updateInterval" min="5" max="300">
            秒
          </label>
        </div>
      </div>
    `;

    // 绑定设置事件
    container.addEventListener('click', e => {
      if (e.target.classList.contains('spm-theme-option')) {
        const theme = e.target.dataset.theme;
        this.config.set('theme', theme);
        this.applyTheme(theme);

        // 更新按钮状态
        container.querySelectorAll('.spm-theme-option').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.theme === theme);
        });
      }
    });

    container.addEventListener('change', e => {
      const setting = e.target.dataset.setting;
      if (setting) {
        let value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        if (setting === 'updateInterval') {
          value = parseInt(value) * 1000;
        }
        this.config.set(setting, value);
      }
    });
  }

  applyTheme(themeKey) {
    const theme = EXTENSION_CONFIG.themes[themeKey];
    if (!theme) return;

    // 移除旧主题类
    document.body.classList.remove(...Object.keys(EXTENSION_CONFIG.themes).map(key => `spm-theme-${key}`));

    // 添加新主题类
    document.body.classList.add(`spm-theme-${themeKey}`);

    // 应用CSS变量
    const root = document.documentElement;
    Object.entries(theme).forEach(([key, value]) => {
      if (key !== 'name') {
        root.style.setProperty(`--spm-${key}`, value);
      }
    });
  }

  async refreshData() {
    try {
      const data = await this.dataManager.getSystemData();
      if (this.currentView === 'overview') {
        this.renderOverviewView(this.modal.querySelector('#spm-tab-content'));
      } else if (this.currentView === 'data') {
        this.renderDataView(this.modal.querySelector('#spm-tab-content'));
      }
    } catch (error) {
      console.error('[UIRenderer] 刷新数据失败:', error);
    }
  }

  destroy() {
    if (this.launchButton) {
      this.launchButton.remove();
    }
    if (this.modal) {
      this.modal.remove();
    }
  }
}

// 主扩展类
class SPMStatusMonitorExtension {
  constructor() {
    this.configManager = new ConfigManager();
    this.dependencyChecker = new SPM55DependencyChecker();
    this.dataManager = new DataManager(this.configManager, this.dependencyChecker);
    this.uiRenderer = new UIRenderer(this.configManager, this.dataManager);
    this.isInitialized = false;
  }

  async init() {
    try {
      console.log('[SPMStatusMonitorExtension] 开始初始化...');

      // 等待SPM 5.5系统就绪
      await this.dependencyChecker.waitForSPM55System();

      // 初始化UI
      await this.uiRenderer.init();

      // 设置自动刷新
      this.setupAutoRefresh();

      this.isInitialized = true;
      console.log('[SPMStatusMonitorExtension] 初始化完成');

      // 显示成功消息
      if (window.toastr) {
        window.toastr.success('SPM状态监控扩展已加载');
      }
    } catch (error) {
      console.error('[SPMStatusMonitorExtension] 初始化失败:', error);
      if (window.toastr) {
        window.toastr.error('SPM状态监控扩展加载失败: ' + error.message);
      }
    }
  }

  setupAutoRefresh() {
    if (!this.configManager.get('autoRefresh')) return;

    const interval = this.configManager.get('updateInterval');
    setInterval(() => {
      if (this.uiRenderer.isVisible) {
        this.uiRenderer.refreshData();
      }
    }, interval);
  }

  destroy() {
    this.uiRenderer.destroy();
  }
}

// 注册扩展
window.SillyTavern.registerExtension({
  name: 'SPMStatusMonitor',
  init: function () {
    console.log('🚀 [SPM Status Monitor Extension] 开始加载...');

    // 创建扩展实例
    window.spmStatusMonitor = new SPMStatusMonitorExtension();

    // 初始化扩展
    window.spmStatusMonitor.init().catch(error => {
      console.error('[SPM Status Monitor Extension] 初始化失败:', error);
    });
  },
  settings: function () {
    return `
      <div class="spm-extension-settings">
        <h3>SPM状态监控扩展设置</h3>
        <p>此扩展用于监控SPM 5.5 MVU化系统的状态和数据。</p>
        <div class="spm-setting-item">
          <label>
            <input type="checkbox" id="spm-debug-mode">
            启用调试模式
          </label>
        </div>
        <div class="spm-setting-item">
          <label>
            更新间隔: 
            <input type="number" id="spm-update-interval" value="30" min="5" max="300">
            秒
          </label>
        </div>
      </div>
    `;
  },
  metadata: {
    messages: [],
    characters: [],
  },
});

console.log('📋 [SPM Status Monitor Extension] 扩展注册完成');
