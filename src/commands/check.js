const { listAlerts, markTriggered } = require('../store');
const { getPrices } = require('../coinGecko');
const { sendNotification } = require('../notifier');

async function checkCommand() {
  console.log('🔍 正在检查告警...\n');
  
  const alerts = listAlerts();
  
  if (alerts.length === 0) {
    console.log('📭 暂无告警');
    return;
  }

  // 获取所有币种价格
  const coins = [...new Set(alerts.map(a => a.coin))];
  
  let prices;
  try {
    prices = await getPrices(coins);
  } catch (error) {
    console.error(`❌ 获取价格失败: ${error.message}`);
    process.exit(1);
  }

  let triggeredCount = 0;

  for (const alert of alerts) {
    const currentPrice = prices[alert.coin];
    
    if (currentPrice === undefined) {
      console.log(`⚠️  无法获取 ${alert.coin} 价格，跳过`);
      continue;
    }

    const isTriggered = checkCondition(alert, currentPrice);
    
    if (isTriggered && !alert.triggered) {
      triggeredCount++;
      markTriggered(alert.id);
      
      const direction = alert.condition === 'above' ? '📈 突破' : '📉 跌破';
      const title = `${direction} ${alert.coin} $${currentPrice.toLocaleString()}`;
      const body = `目标: $${alert.targetPrice.toLocaleString()} | 当前: $${currentPrice.toLocaleString()}`;
      
      console.log(`\n🎉 告警触发!`);
      console.log(`   ${title}`);
      console.log(`   ${body}`);
      
      // 发送通知
      await sendNotification(title, body);
    } else if (isTriggered && alert.triggered) {
      console.log(`⏸  ${alert.coin}: $${currentPrice.toLocaleString()} (已触发，跳过)`);
    } else {
      const conditionStr = alert.condition === 'above' ? '>' : '<';
      console.log(`⏳ ${alert.coin}: $${currentPrice.toLocaleString()} (条件: ${conditionStr} $${alert.targetPrice.toLocaleString()})`);
    }
  }

  if (triggeredCount === 0) {
    console.log('\n✅ 所有告警正常，暂无触发');
  }
}

function checkCondition(alert, currentPrice) {
  if (alert.condition === 'above') return currentPrice >= alert.targetPrice;
  if (alert.condition === 'below') return currentPrice <= alert.targetPrice;
  return false;
}

module.exports = checkCommand;
