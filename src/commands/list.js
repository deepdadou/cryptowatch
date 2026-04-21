const { listAlerts } = require('../store');
const { getPrices } = require('../coinGecko');

async function listCommand() {
  const alerts = listAlerts();

  if (alerts.length === 0) {
    console.log('📭 暂无告警，使用 cryptowatch add <coin> --above/--below <price> 添加');
    return;
  }

  // 获取所有币种价格
  const coins = [...new Set(alerts.map(a => a.coin))];
  let prices = {};
  
  try {
    prices = await getPrices(coins);
  } catch (error) {
    console.warn(`⚠️  获取价格失败: ${error.message}`);
  }

  console.log('\n📊 告警列表\n');
  console.log('─'.repeat(80));
  console.log('ID           | 币种 | 条件        | 目标价格      | 当前价格      | 状态');
  console.log('─'.repeat(80));

  for (const alert of alerts) {
    const currentPrice = prices[alert.coin];
    const priceStr = currentPrice ? `$${currentPrice.toLocaleString()}` : 'N/A';
    const targetStr = `$${alert.targetPrice.toLocaleString()}`;
    const conditionStr = alert.condition === 'above' ? '↑ 高于' : '↓ 低于';
    const statusStr = alert.triggered ? '✅ 已触发' : '⏳ 监控中';
    
    const triggered = alert.triggered ? '✅' : (isConditionMet(alert, currentPrice) ? '🎯' : '⏳');
    
    console.log(
      `${alert.id.padEnd(12)} | ${alert.coin.padEnd(4)} | ${conditionStr.padEnd(10)} | ${targetStr.padEnd(13)} | ${priceStr.padEnd(13)} | ${statusStr}`
    );
  }

  console.log('─'.repeat(80));
  console.log(`\n总计: ${alerts.length} 个告警\n`);
}

function isConditionMet(alert, currentPrice) {
  if (currentPrice === undefined) return false;
  if (alert.condition === 'above') return currentPrice >= alert.targetPrice;
  if (alert.condition === 'below') return currentPrice <= alert.targetPrice;
  return false;
}

module.exports = listCommand;
