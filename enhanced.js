// SPM状态监控扩展 - 增强版
// 深度集成SillyTavern API和事件系统

import { eventSource, event_types } from '../../../../script.js';
import { getContext } from '../../extensions.js';

// 扩展配置
const EXTENSION_CONFIG = {
  name: 'SPMStatusMonitorEnhanced',
  version: '8.3.1',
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

// SillyTavern上下文管理器
class SillyTavernContextManager {
  constructor() {
    this.context = null;
    this.isReady = false;
  }

  async init() {
    try {
      this.context = getContext();
      this.isReady = true;
      console.log('[SillyTavernContextManager] 上下文初始化完成');
    } catch (error) {
      console.warn('[SillyTavernContextManager] 上下文初始化失败:', error);
      this.isReady = false;
    }
  }

  getContext() {
    return this.context;
  }

  isContextReady() {
    return this.isReady && this.context !== null;
  }

  // 获取当前聊天信息
  getCurrentChat() {
    if (!this.isContextReady()) return null;
    return this.context.chat || null;
  }

  // 获取当前角色信息
  getCurrentCharacter() {
    if (!this.isContextReady()) return null;
    return this.context.characters || null;
  }

  // 获取消息历史
  getMessageHistory() {
    if (!this.isContextReady()) return [];
    return this.context.chat?.chat || [];
  }
}

// 事件管理器 - 集成SillyTavern事件系统
class SillyTavernEventManager {
  constructor() {
    this.eventHandlers = new Map();
    this.isInitialized = false;
  }

  async init() {
    try {
      // 监听消息接收事件
      this.addEventListener(event_types.MESSAGE_RECEIVED, data => {
        this.handleMessageReceived(data);
      });

      // 监听消息发送事件
      this.addEventListener(event_types.MESSAGE_SENT, data => {
        this.handleMessageSent(data);
      });

      // 监听聊天变化事件
      this.addEventListener(event_types.CHAT_CHANGED, data => {
        this.handleChatChanged(data);
      });

      this.isInitialized = true;
      console.log('[SillyTavernEventManager] 事件管理器初始化完成');
    } catch (error) {
      console.error('[SillyTavernEventManager] 事件管理器初始化失败:', error);
    }
  }

  addEventListener(eventType, handler) {
    try {
      eventSource.on(eventType, handler);
      this.eventHandlers.set(eventType, handler);
    } catch (error) {
      console.warn(`[SillyTavernEventManager] 添加事件监听器失败: ${eventType}`, error);
    }
  }

  removeEventListener(eventType) {
    try {
      const handler = this.eventHandlers.get(eventType);
      if (handler) {
        eventSource.off(eventType, handler);
        this.eventHandlers.delete(eventType);
      }
    } catch (error) {
      console.warn(`[SillyTavernEventManager] 移除事件监听器失败: ${eventType}`, error);
    }
  }

  handleMessageReceived(data) {
    console.log('[SillyTavernEventManager] 消息接收:', data);
    // 可以在这里触发SPM状态更新
    this.triggerSPMUpdate('message_received', data);
  }

  handleMessageSent(data) {
    console.log('[SillyTavernEventManager] 消息发送:', data);
    // 可以在这里触发SPM状态更新
    this.triggerSPMUpdate('message_sent', data);
  }

  handleChatChanged(data) {
    console.log('[SillyTavernEventManager] 聊天变化:', data);
    // 可以在这里触发SPM状态更新
    this.triggerSPMUpdate('chat_changed', data);
  }

  triggerSPMUpdate(eventType, data) {
    // 触发SPM状态更新事件
    if (window.spmStatusMonitor) {
      window.spmStatusMonitor.handleSillyTavernEvent(eventType, data);
    }
  }

  destroy() {
    this.eventHandlers.forEach((handler, eventType) => {
      this.removeEventListener(eventType);
    });
  }
}

// 增强的数据管理器
class EnhancedDataManager {
  constructor(configManager, dependencyChecker, contextManager) {
    this.config = configManager;
    this.dependencyChecker = dependencyChecker;
    this.contextManager = contextManager;
    this.currentSource = 'unknown';
    this.dataHistory = [];
    this.lastDataSignature = null;
    this.cache = new Map();
    this.cacheTimeout = this.config.get('cacheTimeout');
    this.sillyTavernData = {
      currentChat: null,
      currentCharacter: null,
      messageCount: 0,
      lastActivity: null,
    };
  }

  async getSystemData() {
    try {
      // 获取SPM数据
      const spmData = await this.getSPMData();

      // 获取SillyTavern数据
      const tavernData = await this.getSillyTavernData();

      // 合并数据
      const combinedData = {
        system: 'SPM 5.5 + SillyTavern',
        status: 'active',
        data: {
          spm: spmData,
          tavern: tavernData,
        },
        timestamp: Date.now(),
        source: this.currentSource,
      };

      this.addToHistory(combinedData);
      return combinedData;
    } catch (error) {
      console.error('[EnhancedDataManager] 获取系统数据失败:', error);
      return this.getFallbackData();
    }
  }

  async getSPMData() {
    try {
      if (!this.dependencyChecker.isSPM55Ready()) {
        throw new Error('SPM 5.5系统未就绪');
      }

      const variables = window.TavernHelper._bind._getAllVariables();
      return this.processSPM55Data(variables);
    } catch (error) {
      console.warn('[EnhancedDataManager] 获取SPM数据失败:', error);
      throw error;
    }
  }

  async getSillyTavernData() {
    try {
      if (!this.contextManager.isContextReady()) {
        return this.getFallbackTavernData();
      }

      const context = this.contextManager.getContext();
      const currentChat = this.contextManager.getCurrentChat();
      const currentCharacter = this.contextManager.getCurrentCharacter();
      const messageHistory = this.contextManager.getMessageHistory();

      return {
        currentChat: currentChat
          ? {
              id: currentChat.id,
              name: currentChat.name,
              messageCount: messageHistory.length,
            }
          : null,
        currentCharacter: currentCharacter
          ? {
              id: currentCharacter.id,
              name: currentCharacter.name,
            }
          : null,
        messageCount: messageHistory.length,
        lastActivity: Date.now(),
        context: {
          hasContext: !!context,
          contextKeys: context ? Object.keys(context) : [],
        },
      };
    } catch (error) {
      console.warn('[EnhancedDataManager] 获取SillyTavern数据失败:', error);
      return this.getFallbackTavernData();
    }
  }

  getFallbackTavernData() {
    return {
      currentChat: null,
      currentCharacter: null,
      messageCount: 0,
      lastActivity: null,
      context: {
        hasContext: false,
        contextKeys: [],
      },
    };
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

  getFallbackData() {
    return {
      system: 'Fallback',
      status: 'inactive',
      data: {
        spm: {
          persona: { current: 'Unknown', level: 0, experience: 0 },
          technique: { unlocked: 0, mastered: 0, current: 'None' },
          evolution: { stage: 0, progress: 0, nextStage: 'Unknown' },
          interaction: { total: 0, today: 0, lastActivity: 'Unknown' },
          system: { version: 'Unknown', status: 'Unknown', lastUpdate: 'Unknown' },
        },
        tavern: this.getFallbackTavernData(),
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

// 增强的UI渲染器
class EnhancedUIRenderer {
  constructor(configManager, dataManager, contextManager) {
    this.config = configManager;
    this.dataManager = dataManager;
    this.contextManager = contextManager;
    this.currentView = 'overview';
    this.isVisible = false;
    this.modal = null;
    this.launchButton = null;
  }

  async init() {
    try {
      console.log('[EnhancedUIRenderer] 初始化增强版SPM状态监控UI...');

      // 创建启动按钮
      this.createLaunchButton();

      // 创建模态框
      this.createModal();

      // 绑定事件
      this.bindEvents();

      // 应用主题
      this.applyTheme(this.config.get('theme'));

      console.log('[EnhancedUIRenderer] 增强版UI初始化完成');
    } catch (error) {
      console.error('[EnhancedUIRenderer] 增强版UI初始化失败:', error);
    }
  }

  createLaunchButton() {
    this.launchButton = document.createElement('button');
    this.launchButton.className = 'spm-launch-button';
    this.launchButton.innerHTML = '📊';
    this.launchButton.title = 'SPM状态监控 (增强版)';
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
      <h2 class="spm-title">SPM状态监控系统 (增强版)</h2>
      <button class="spm-close-btn">&times;</button>
    `;

    // 创建标签页
    const tabs = document.createElement('div');
    tabs.className = 'spm-tabs';
    tabs.innerHTML = `
      <button class="spm-tab active" data-view="overview">概览</button>
      <button class="spm-tab" data-view="spm">SPM数据</button>
      <button class="spm-tab" data-view="tavern">SillyTavern</button>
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
      case 'spm':
        this.renderSPMView(content);
        break;
      case 'tavern':
        this.renderTavernView(content);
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
            <div class="spm-metric-value">${escapeHtml(data.data.spm?.persona?.level || 0)}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">当前聊天</div>
            <div class="spm-metric-value">${escapeHtml(data.data.tavern?.currentChat?.name || '无')}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">消息数量</div>
            <div class="spm-metric-value">${escapeHtml(data.data.tavern?.messageCount || 0)}</div>
          </div>
        </div>
      `;
    } catch (error) {
      container.innerHTML = `<div class="spm-loading">加载数据失败: ${error.message}</div>`;
    }
  }

  async renderSPMView(container) {
    try {
      const data = await this.dataManager.getSystemData();
      const spmData = data.data.spm;

      container.innerHTML = `
        <div class="spm-spm-view">
          <h3>SPM 5.5 系统数据</h3>
          <div class="spm-metric-card">
            <div class="spm-metric-title">系统版本</div>
            <div class="spm-metric-value">${escapeHtml(spmData?.system?.version || 'Unknown')}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">系统状态</div>
            <div class="spm-metric-value">${escapeHtml(spmData?.system?.status || 'Unknown')}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">人格等级</div>
            <div class="spm-metric-value">${escapeHtml(spmData?.persona?.level || 0)}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">技巧解锁</div>
            <div class="spm-metric-value">${escapeHtml(spmData?.technique?.unlocked || 0)}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">进化阶段</div>
            <div class="spm-metric-value">${escapeHtml(spmData?.evolution?.stage || 0)}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">交互总数</div>
            <div class="spm-metric-value">${escapeHtml(spmData?.interaction?.total || 0)}</div>
          </div>
        </div>
      `;
    } catch (error) {
      container.innerHTML = `<div class="spm-loading">加载SPM数据失败: ${error.message}</div>`;
    }
  }

  async renderTavernView(container) {
    try {
      const data = await this.dataManager.getSystemData();
      const tavernData = data.data.tavern;

      container.innerHTML = `
        <div class="spm-tavern-view">
          <h3>SillyTavern 数据</h3>
          <div class="spm-metric-card">
            <div class="spm-metric-title">当前聊天</div>
            <div class="spm-metric-value">${escapeHtml(tavernData?.currentChat?.name || '无')}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">当前角色</div>
            <div class="spm-metric-value">${escapeHtml(tavernData?.currentCharacter?.name || '无')}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">消息数量</div>
            <div class="spm-metric-value">${escapeHtml(tavernData?.messageCount || 0)}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">最后活动</div>
            <div class="spm-metric-value">${
              tavernData?.lastActivity ? new Date(tavernData.lastActivity).toLocaleString() : '无'
            }</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">上下文状态</div>
            <div class="spm-metric-value">${tavernData?.context?.hasContext ? '已连接' : '未连接'}</div>
          </div>
          <div class="spm-metric-card">
            <div class="spm-metric-title">上下文键数</div>
            <div class="spm-metric-value">${escapeHtml(tavernData?.context?.contextKeys?.length || 0)}</div>
          </div>
        </div>
      `;
    } catch (error) {
      container.innerHTML = `<div class="spm-loading">加载SillyTavern数据失败: ${error.message}</div>`;
    }
  }

  async renderDataView(container) {
    try {
      const data = await this.dataManager.getSystemData();

      container.innerHTML = `
        <div class="spm-data-view">
          <h3>完整数据表格</h3>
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

    // SPM数据
    if (data.spm) {
      Object.entries(data.spm).forEach(([category, categoryData]) => {
        if (typeof categoryData === 'object' && categoryData !== null) {
          Object.entries(categoryData).forEach(([key, value]) => {
            rows.push(`
              <tr>
                <td>SPM-${escapeHtml(category)}</td>
                <td>${escapeHtml(key)}</td>
                <td>${escapeHtml(value)}</td>
              </tr>
            `);
          });
        }
      });
    }

    // SillyTavern数据
    if (data.tavern) {
      Object.entries(data.tavern).forEach(([key, value]) => {
        if (typeof value === 'object' && value !== null) {
          Object.entries(value).forEach(([subKey, subValue]) => {
            rows.push(`
              <tr>
                <td>Tavern-${escapeHtml(key)}</td>
                <td>${escapeHtml(subKey)}</td>
                <td>${escapeHtml(subValue)}</td>
              </tr>
            `);
          });
        } else {
          rows.push(`
            <tr>
              <td>Tavern</td>
              <td>${escapeHtml(key)}</td>
              <td>${escapeHtml(value)}</td>
            </tr>
          `);
        }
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
              <div class="spm-metric-details">
                SPM: ${escapeHtml(record.data?.spm?.persona?.level || 0)}级 | 
                Tavern: ${escapeHtml(record.data?.tavern?.messageCount || 0)}条消息
              </div>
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
        <div class="spm-setting-item">
          <label>
            <input type="checkbox" ${this.config.get('enableDevTools') ? 'checked' : ''} 
                   data-setting="enableDevTools">
            启用开发工具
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
      } else if (this.currentView === 'spm') {
        this.renderSPMView(this.modal.querySelector('#spm-tab-content'));
      } else if (this.currentView === 'tavern') {
        this.renderTavernView(this.modal.querySelector('#spm-tab-content'));
      } else if (this.currentView === 'data') {
        this.renderDataView(this.modal.querySelector('#spm-tab-content'));
      }
    } catch (error) {
      console.error('[EnhancedUIRenderer] 刷新数据失败:', error);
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

// 增强的主扩展类
class SPMStatusMonitorEnhancedExtension {
  constructor() {
    this.configManager = new ConfigManager();
    this.dependencyChecker = new SPM55DependencyChecker();
    this.contextManager = new SillyTavernContextManager();
    this.eventManager = new SillyTavernEventManager();
    this.dataManager = new EnhancedDataManager(this.configManager, this.dependencyChecker, this.contextManager);
    this.uiRenderer = new EnhancedUIRenderer(this.configManager, this.dataManager, this.contextManager);
    this.isInitialized = false;
  }

  async init() {
    try {
      console.log('[SPMStatusMonitorEnhancedExtension] 开始初始化增强版...');

      // 初始化SillyTavern上下文
      await this.contextManager.init();

      // 初始化事件管理器
      await this.eventManager.init();

      // 等待SPM 5.5系统就绪
      await this.dependencyChecker.waitForSPM55System();

      // 初始化UI
      await this.uiRenderer.init();

      // 设置自动刷新
      this.setupAutoRefresh();

      this.isInitialized = true;
      console.log('[SPMStatusMonitorEnhancedExtension] 增强版初始化完成');

      // 显示成功消息
      if (window.toastr) {
        window.toastr.success('SPM状态监控扩展 (增强版) 已加载');
      }
    } catch (error) {
      console.error('[SPMStatusMonitorEnhancedExtension] 增强版初始化失败:', error);
      if (window.toastr) {
        window.toastr.error('SPM状态监控扩展 (增强版) 加载失败: ' + error.message);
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

  handleSillyTavernEvent(eventType, data) {
    console.log(`[SPMStatusMonitorEnhancedExtension] 处理SillyTavern事件: ${eventType}`, data);

    // 根据事件类型更新数据
    switch (eventType) {
      case 'message_received':
      case 'message_sent':
        // 更新交互数据
        this.updateInteractionData();
        break;
      case 'chat_changed':
        // 更新聊天数据
        this.updateChatData();
        break;
    }

    // 如果UI可见，刷新显示
    if (this.uiRenderer.isVisible) {
      this.uiRenderer.refreshData();
    }
  }

  updateInteractionData() {
    // 更新交互数据逻辑
    console.log('[SPMStatusMonitorEnhancedExtension] 更新交互数据');
  }

  updateChatData() {
    // 更新聊天数据逻辑
    console.log('[SPMStatusMonitorEnhancedExtension] 更新聊天数据');
  }

  destroy() {
    this.eventManager.destroy();
    this.uiRenderer.destroy();
  }
}

// 注册增强版扩展
window.SillyTavern.registerExtension({
  name: 'SPMStatusMonitorEnhanced',
  init: function () {
    console.log('🚀 [SPM Status Monitor Enhanced Extension] 开始加载...');

    // 创建扩展实例
    window.spmStatusMonitorEnhanced = new SPMStatusMonitorEnhancedExtension();

    // 初始化扩展
    window.spmStatusMonitorEnhanced.init().catch(error => {
      console.error('[SPM Status Monitor Enhanced Extension] 初始化失败:', error);
    });
  },
  settings: function () {
    return `
      <div class="spm-extension-settings">
        <h3>SPM状态监控扩展设置 (增强版)</h3>
        <p>此扩展用于监控SPM 5.5 MVU化系统和SillyTavern的状态和数据。</p>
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
        <div class="spm-setting-item">
          <label>
            <input type="checkbox" id="spm-enable-events">
            启用事件监听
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

console.log('📋 [SPM Status Monitor Enhanced Extension] 增强版扩展注册完成');
