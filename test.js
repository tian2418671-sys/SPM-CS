// SPM状态监控扩展测试脚本
// 用于验证扩展功能和兼容性

console.log('🧪 [SPM Status Monitor Extension Test] 开始测试...');

// 测试配置
const TEST_CONFIG = {
  testTimeout: 5000,
  retryCount: 3,
  testCases: ['dependencyCheck', 'configManager', 'dataManager', 'uiRenderer', 'eventManager', 'integration'],
};

// 测试结果收集器
class TestResultCollector {
  constructor() {
    this.results = [];
    this.startTime = Date.now();
  }

  addResult(testName, success, message, data = null) {
    this.results.push({
      testName,
      success,
      message,
      data,
      timestamp: Date.now(),
    });
  }

  getResults() {
    return this.results;
  }

  getSummary() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.success).length;
    const failed = total - passed;
    const duration = Date.now() - this.startTime;

    return {
      total,
      passed,
      failed,
      duration,
      successRate: total > 0 ? ((passed / total) * 100).toFixed(2) : 0,
    };
  }

  printResults() {
    console.log('📊 [Test Results] 测试结果汇总:');
    console.log('='.repeat(50));

    this.results.forEach(result => {
      const status = result.success ? '✅' : '❌';
      console.log(`${status} ${result.testName}: ${result.message}`);
      if (result.data && !result.success) {
        console.log(`   详情: ${JSON.stringify(result.data)}`);
      }
    });

    const summary = this.getSummary();
    console.log('='.repeat(50));
    console.log(`总计: ${summary.total} | 通过: ${summary.passed} | 失败: ${summary.failed}`);
    console.log(`成功率: ${summary.successRate}% | 耗时: ${summary.duration}ms`);
  }
}

// 测试运行器
class TestRunner {
  constructor() {
    this.collector = new TestResultCollector();
  }

  async runAllTests() {
    console.log('🚀 [TestRunner] 开始运行所有测试...');

    for (const testCase of TEST_CONFIG.testCases) {
      await this.runTest(testCase);
    }

    this.collector.printResults();
    return this.collector.getResults();
  }

  async runTest(testName) {
    console.log(`🧪 [TestRunner] 运行测试: ${testName}`);

    try {
      switch (testCase) {
        case 'dependencyCheck':
          await this.testDependencyCheck();
          break;
        case 'configManager':
          await this.testConfigManager();
          break;
        case 'dataManager':
          await this.testDataManager();
          break;
        case 'uiRenderer':
          await this.testUIRenderer();
          break;
        case 'eventManager':
          await this.testEventManager();
          break;
        case 'integration':
          await this.testIntegration();
          break;
        default:
          throw new Error(`未知测试用例: ${testName}`);
      }
    } catch (error) {
      this.collector.addResult(testName, false, `测试失败: ${error.message}`, error);
    }
  }

  async testDependencyCheck() {
    const testName = 'dependencyCheck';

    try {
      // 测试SPM 5.5系统依赖
      const hasTavernHelper = !!(window.TavernHelper && window.TavernHelper._bind);
      if (!hasTavernHelper) {
        throw new Error('TavernHelper不可用');
      }

      const hasGetAllVariables = typeof window.TavernHelper._bind._getAllVariables === 'function';
      if (!hasGetAllVariables) {
        throw new Error('_getAllVariables方法不可用');
      }

      // 测试SillyTavern扩展系统
      const hasSillyTavern = !!(window.SillyTavern && window.SillyTavern.registerExtension);
      if (!hasSillyTavern) {
        throw new Error('SillyTavern扩展系统不可用');
      }

      this.collector.addResult(testName, true, '依赖检查通过');
    } catch (error) {
      this.collector.addResult(testName, false, `依赖检查失败: ${error.message}`, error);
    }
  }

  async testConfigManager() {
    const testName = 'configManager';

    try {
      // 测试配置管理器
      const configManager = new ConfigManager();

      // 测试默认配置
      const defaultConfig = configManager.getDefaultConfig();
      if (!defaultConfig || typeof defaultConfig !== 'object') {
        throw new Error('默认配置无效');
      }

      // 测试配置读写
      const testKey = 'testKey';
      const testValue = 'testValue';
      configManager.set(testKey, testValue);
      const retrievedValue = configManager.get(testKey);

      if (retrievedValue !== testValue) {
        throw new Error('配置读写失败');
      }

      // 测试观察者模式
      let observerCalled = false;
      configManager.addObserver((event, data) => {
        if (event === 'configChanged' && data.key === testKey) {
          observerCalled = true;
        }
      });

      configManager.set(testKey, 'newValue');
      if (!observerCalled) {
        throw new Error('观察者模式失败');
      }

      this.collector.addResult(testName, true, '配置管理器测试通过');
    } catch (error) {
      this.collector.addResult(testName, false, `配置管理器测试失败: ${error.message}`, error);
    }
  }

  async testDataManager() {
    const testName = 'dataManager';

    try {
      // 测试数据管理器
      const configManager = new ConfigManager();
      const dependencyChecker = new SPM55DependencyChecker();
      const dataManager = new DataManager(configManager, dependencyChecker);

      // 测试数据获取
      const data = await dataManager.getSystemData();
      if (!data || !data.system || !data.status) {
        throw new Error('数据获取失败');
      }

      // 测试数据验证
      const isValid = dataManager.validateData(data);
      if (!isValid) {
        throw new Error('数据验证失败');
      }

      // 测试历史记录
      dataManager.addToHistory(data);
      const history = dataManager.getHistory();
      if (history.length === 0) {
        throw new Error('历史记录功能失败');
      }

      // 测试缓存
      const cacheKey = 'testCache';
      const cacheData = { test: 'data' };
      dataManager.setCachedData(cacheKey, cacheData);
      const retrievedCache = dataManager.getCachedData(cacheKey);

      if (!retrievedCache || retrievedCache.test !== 'data') {
        throw new Error('缓存功能失败');
      }

      this.collector.addResult(testName, true, '数据管理器测试通过');
    } catch (error) {
      this.collector.addResult(testName, false, `数据管理器测试失败: ${error.message}`, error);
    }
  }

  async testUIRenderer() {
    const testName = 'uiRenderer';

    try {
      // 测试UI渲染器
      const configManager = new ConfigManager();
      const dataManager = new DataManager(configManager, new SPM55DependencyChecker());
      const uiRenderer = new UIRenderer(configManager, dataManager);

      // 测试UI初始化
      await uiRenderer.init();

      // 检查启动按钮
      const launchButton = document.querySelector('.spm-launch-button');
      if (!launchButton) {
        throw new Error('启动按钮未创建');
      }

      // 检查模态框
      const modal = document.querySelector('#spm-modal-backdrop');
      if (!modal) {
        throw new Error('模态框未创建');
      }

      // 测试主题应用
      uiRenderer.applyTheme('cyberpunk');
      const hasThemeClass = document.body.classList.contains('spm-theme-cyberpunk');
      if (!hasThemeClass) {
        throw new Error('主题应用失败');
      }

      // 清理测试元素
      uiRenderer.destroy();

      this.collector.addResult(testName, true, 'UI渲染器测试通过');
    } catch (error) {
      this.collector.addResult(testName, false, `UI渲染器测试失败: ${error.message}`, error);
    }
  }

  async testEventManager() {
    const testName = 'eventManager';

    try {
      // 测试事件管理器
      const eventManager = new SillyTavernEventManager();

      // 测试事件管理器初始化
      await eventManager.init();

      if (!eventManager.isInitialized) {
        throw new Error('事件管理器初始化失败');
      }

      // 测试事件监听器添加
      let eventHandled = false;
      const testHandler = data => {
        eventHandled = true;
      };

      eventManager.addEventListener('testEvent', testHandler);

      // 检查事件监听器是否添加
      if (!eventManager.eventHandlers.has('testEvent')) {
        throw new Error('事件监听器添加失败');
      }

      // 测试事件监听器移除
      eventManager.removeEventListener('testEvent');

      if (eventManager.eventHandlers.has('testEvent')) {
        throw new Error('事件监听器移除失败');
      }

      // 清理
      eventManager.destroy();

      this.collector.addResult(testName, true, '事件管理器测试通过');
    } catch (error) {
      this.collector.addResult(testName, false, `事件管理器测试失败: ${error.message}`, error);
    }
  }

  async testIntegration() {
    const testName = 'integration';

    try {
      // 测试扩展集成
      const extension = new SPMStatusMonitorExtension();

      // 测试扩展初始化
      await extension.init();

      if (!extension.isInitialized) {
        throw new Error('扩展初始化失败');
      }

      // 测试组件集成
      if (!extension.configManager) {
        throw new Error('配置管理器未集成');
      }

      if (!extension.dataManager) {
        throw new Error('数据管理器未集成');
      }

      if (!extension.uiRenderer) {
        throw new Error('UI渲染器未集成');
      }

      // 测试自动刷新设置
      extension.setupAutoRefresh();

      // 清理
      extension.destroy();

      this.collector.addResult(testName, true, '集成测试通过');
    } catch (error) {
      this.collector.addResult(testName, false, `集成测试失败: ${error.message}`, error);
    }
  }
}

// 性能测试
class PerformanceTest {
  constructor() {
    this.results = [];
  }

  async runPerformanceTests() {
    console.log('⚡ [PerformanceTest] 开始性能测试...');

    // 测试数据获取性能
    await this.testDataFetchPerformance();

    // 测试UI渲染性能
    await this.testUIRenderPerformance();

    // 测试内存使用
    await this.testMemoryUsage();

    this.printResults();
  }

  async testDataFetchPerformance() {
    const iterations = 10;
    const times = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();

      try {
        const configManager = new ConfigManager();
        const dependencyChecker = new SPM55DependencyChecker();
        const dataManager = new DataManager(configManager, dependencyChecker);
        await dataManager.getSystemData();
      } catch (error) {
        console.warn('数据获取性能测试出错:', error);
      }

      const end = performance.now();
      times.push(end - start);
    }

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const maxTime = Math.max(...times);
    const minTime = Math.min(...times);

    this.results.push({
      test: '数据获取性能',
      avgTime: avgTime.toFixed(2),
      maxTime: maxTime.toFixed(2),
      minTime: minTime.toFixed(2),
      iterations,
    });
  }

  async testUIRenderPerformance() {
    const iterations = 5;
    const times = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();

      try {
        const configManager = new ConfigManager();
        const dataManager = new DataManager(configManager, new SPM55DependencyChecker());
        const uiRenderer = new UIRenderer(configManager, dataManager);

        await uiRenderer.init();
        uiRenderer.destroy();
      } catch (error) {
        console.warn('UI渲染性能测试出错:', error);
      }

      const end = performance.now();
      times.push(end - start);
    }

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const maxTime = Math.max(...times);
    const minTime = Math.min(...times);

    this.results.push({
      test: 'UI渲染性能',
      avgTime: avgTime.toFixed(2),
      maxTime: maxTime.toFixed(2),
      minTime: minTime.toFixed(2),
      iterations,
    });
  }

  async testMemoryUsage() {
    const beforeMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;

    try {
      // 创建多个实例测试内存使用
      const instances = [];
      for (let i = 0; i < 10; i++) {
        const configManager = new ConfigManager();
        const dependencyChecker = new SPM55DependencyChecker();
        const dataManager = new DataManager(configManager, dependencyChecker);
        const uiRenderer = new UIRenderer(configManager, dataManager);

        instances.push({ configManager, dataManager, uiRenderer });
      }

      // 清理实例
      instances.forEach(instance => {
        instance.uiRenderer.destroy();
      });
    } catch (error) {
      console.warn('内存使用测试出错:', error);
    }

    const afterMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
    const memoryDiff = afterMemory - beforeMemory;

    this.results.push({
      test: '内存使用',
      beforeMemory: (beforeMemory / 1024 / 1024).toFixed(2) + 'MB',
      afterMemory: (afterMemory / 1024 / 1024).toFixed(2) + 'MB',
      memoryDiff: (memoryDiff / 1024 / 1024).toFixed(2) + 'MB',
    });
  }

  printResults() {
    console.log('⚡ [Performance Results] 性能测试结果:');
    console.log('='.repeat(50));

    this.results.forEach(result => {
      console.log(`📊 ${result.test}:`);
      Object.entries(result).forEach(([key, value]) => {
        if (key !== 'test') {
          console.log(`   ${key}: ${value}`);
        }
      });
    });
  }
}

// 兼容性测试
class CompatibilityTest {
  constructor() {
    this.results = [];
  }

  async runCompatibilityTests() {
    console.log('🔧 [CompatibilityTest] 开始兼容性测试...');

    // 测试浏览器兼容性
    this.testBrowserCompatibility();

    // 测试SillyTavern版本兼容性
    this.testSillyTavernCompatibility();

    // 测试SPM系统兼容性
    this.testSPMCompatibility();

    this.printResults();
  }

  testBrowserCompatibility() {
    const features = {
      'ES6 Classes': typeof class {} === 'function',
      'Arrow Functions': (() => true)(),
      'Template Literals': `test` === 'test',
      Destructuring: (() => {
        const { a } = { a: 1 };
        return a === 1;
      })(),
      'Async/Await': (async () => true)().then ? true : false,
      'Fetch API': typeof fetch === 'function',
      'Local Storage': typeof localStorage !== 'undefined',
      'Performance API': typeof performance !== 'undefined',
    };

    const unsupported = Object.entries(features).filter(([name, supported]) => !supported);

    this.results.push({
      test: '浏览器兼容性',
      supported: Object.values(features).filter(Boolean).length,
      total: Object.keys(features).length,
      unsupported: unsupported.map(([name]) => name),
    });
  }

  testSillyTavernCompatibility() {
    const features = {
      'SillyTavern Object': typeof window.SillyTavern !== 'undefined',
      'Register Extension': typeof window.SillyTavern?.registerExtension === 'function',
      'Load Settings': typeof window.SillyTavern?.loadSettings === 'function',
      'Save Settings': typeof window.SillyTavern?.saveSettings === 'function',
      'Event Source': typeof eventSource !== 'undefined',
      'Event Types': typeof event_types !== 'undefined',
      'Get Context': typeof getContext === 'function',
    };

    const unsupported = Object.entries(features).filter(([name, supported]) => !supported);

    this.results.push({
      test: 'SillyTavern兼容性',
      supported: Object.values(features).filter(Boolean).length,
      total: Object.keys(features).length,
      unsupported: unsupported.map(([name]) => name),
    });
  }

  testSPMCompatibility() {
    const features = {
      TavernHelper: typeof window.TavernHelper !== 'undefined',
      'TavernHelper._bind': typeof window.TavernHelper?._bind !== 'undefined',
      _getAllVariables: typeof window.TavernHelper?._bind?._getAllVariables === 'function',
      'SPM Variables': (() => {
        try {
          const vars = window.TavernHelper?._bind?._getAllVariables?.();
          return typeof vars === 'object' && vars !== null;
        } catch {
          return false;
        }
      })(),
    };

    const unsupported = Object.entries(features).filter(([name, supported]) => !supported);

    this.results.push({
      test: 'SPM系统兼容性',
      supported: Object.values(features).filter(Boolean).length,
      total: Object.keys(features).length,
      unsupported: unsupported.map(([name]) => name),
    });
  }

  printResults() {
    console.log('🔧 [Compatibility Results] 兼容性测试结果:');
    console.log('='.repeat(50));

    this.results.forEach(result => {
      console.log(`📊 ${result.test}:`);
      console.log(`   支持: ${result.supported}/${result.total}`);
      if (result.unsupported.length > 0) {
        console.log(`   不支持: ${result.unsupported.join(', ')}`);
      }
    });
  }
}

// 主测试函数
async function runAllTests() {
  console.log('🧪 [SPM Status Monitor Extension] 开始完整测试套件...');

  try {
    // 运行功能测试
    const testRunner = new TestRunner();
    const testResults = await testRunner.runAllTests();

    // 运行性能测试
    const performanceTest = new PerformanceTest();
    await performanceTest.runPerformanceTests();

    // 运行兼容性测试
    const compatibilityTest = new CompatibilityTest();
    await compatibilityTest.runCompatibilityTests();

    console.log('✅ [SPM Status Monitor Extension] 所有测试完成！');

    return {
      functional: testResults,
      performance: performanceTest.results,
      compatibility: compatibilityTest.results,
    };
  } catch (error) {
    console.error('❌ [SPM Status Monitor Extension] 测试失败:', error);
    throw error;
  }
}

// 导出测试函数
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runAllTests,
    TestRunner,
    PerformanceTest,
    CompatibilityTest,
  };
} else {
  window.SPMStatusMonitorTest = {
    runAllTests,
    TestRunner,
    PerformanceTest,
    CompatibilityTest,
  };
}

// 自动运行测试（如果在浏览器环境中）
if (typeof window !== 'undefined') {
  // 等待页面加载完成
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(runAllTests, 1000);
    });
  } else {
    setTimeout(runAllTests, 1000);
  }
}

console.log('🧪 [SPM Status Monitor Extension Test] 测试脚本加载完成');
