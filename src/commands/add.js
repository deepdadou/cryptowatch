const { addAlert } = require('../store');
const { getPrice } = require('../coinGecko');

async function addCommand(coin, options) {
  const { above, below, name } = options;

  if (!above && !below) {
    console.error('❌ 请指定 --above 或 --below 价格条件');
    process.exit(1);
  }

  if (above && below) {
    console.error('❌ 不能同时指定 --above 和 --below');
    process.exit(1);
  }

  const condition = above ? 'above' : 'below';
  const targetPrice = above || below;

  // 验证价格格式
  if (isNaN(parseFloat(targetPrice)) || parseFloat(targetPrice) <= 0) {
    console.error('❌ 请输入有效的价格数值');
    process.exit(1);
  }

  // 验证币种是否存在
  try {
    console.log(`🔍 正在验证币种 ${coin.toUpperCase()}...`);
    const result = await getPrice(coin);
    console.log(`✅ 币种验证成功，当前价格: $${result.price.toLocaleString()}`);
  } catch (error) {
    console.error(`❌ 币种验证失败: ${error.message}`);
    process.exit(1);
  }

  const alert = addAlert(coin, condition, targetPrice);

  console.log(`\n✅ 告警已创建!`);
  console.log(`   ID: ${alert.id}`);
  console.log(`   币种: ${alert.coin}`);
  console.log(`   条件: 价格 ${condition === 'above' ? '高于' : '低于'} $${parseFloat(targetPrice).toLocaleString()}`);
  console.log(`   创建时间: ${new Date(alert.createdAt).toLocaleString('zh-CN')}`);
}

module.exports = addCommand;
