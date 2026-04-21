const { listAlerts, markTriggered } = require('../store');
const { getPrices } = require('../coinGecko');
const { sendNotification } = require('../notifier');

let isRunning = true;

async function watchCommand(options) {
  const interval = parseInt(options.interval) * 1000;
  
  console.log('🚀 启动持续监控模式');
  console.log(`   检查间隔: ${options.interval} 秒`);
  console.log('   按 Ctrl+C 退出\n');

  // 优雅退出
  process.on('SIGINT', () => {
    console.log('\n\n👋 监控已停止');
    isRunning = false;
    process.exit(0);
  });

  while (isRunning) {
    await checkAllAlerts();
    if (isRunning) {
      await sleep(interval);
    }
  }
}

async function checkAllAlerts() {
  const alerts = listAlerts();
  
  if (alerts.length === 0) {
    console.log(`[${new Date().toLocaleTimeString()}] 📭 暂无告警`);
    return;
  }

  const coins = [...new Set(alerts.map(a => a.coin))];
  
  try {
    const prices = await getPrices(coins);
    let triggered = 0;

    for (const alert of alerts) {
      const currentPrice = prices[alert.coin];
      
      if (currentPrice === undefined) continue;

      const isTriggered = checkCondition(alert, currentPrice);
      
      if (isTriggered && !alert.triggered) {
        triggered++;
        markTriggered(alert.id);
        
        const direction = alert.condition === 'above' ? '📈↑' : '📉↓';
        const title = `${direction} ${alert.coin} $${currentPrice.toLocaleString()}`;
        const body = `目标: $${alert.targetPrice.toLocaleString()}`;
        
        console.log(`[${new Date().toLocaleTimeString()}] 🎉 触发! ${alert.coin} $${currentPrice.toLocaleString()}`);
        
        // 发送通知
        await sendNotification(title, body);
      }
    }

    // 显示当前状态
    const time = new Date().toLocaleTimeString();
    const alertStatuses = alerts.map(a => {
      const price = prices[a.coin];
      const status = price ? `$${price.toLocaleString()}` : 'N/A';
      return `${a.coin}:${status}`;
    }).join(' | ');
    
    if (triggered === 0) {
      console.log(`[${time}] ⏳ ${alertStatuses}`);
    }

  } catch (error) {
    console.log(`[${new Date().toLocaleTimeString()}] ❌ 错误: ${error.message}`);
  }
}

function checkCondition(alert, currentPrice) {
  if (alert.condition === 'above') return currentPrice >= alert.targetPrice;
  if (alert.condition === 'below') return currentPrice <= alert.targetPrice;
  return false;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = watchCommand;
