const { addNotifier, listNotifiers, removeNotifier } = require('../notifier');

function configCommand(action, options) {
  const { type, url } = options;

  switch (action) {
    case 'add':
      if (!type || !url) {
        console.error('❌ 请指定 --type 和 --url');
        console.log('支持的类型: bark, ifttt, webhook, console');
        process.exit(1);
      }
      if (!['bark', 'ifttt', 'webhook', 'console'].includes(type)) {
        console.error(`❌ 不支持的类型: ${type}`);
        process.exit(1);
      }
      addNotifier(type, url);
      console.log(`✅ 已添加通知渠道: ${type}`);
      break;

    case 'list':
      const notifiers = listNotifiers();
      if (notifiers.length === 0) {
        console.log('📭 暂无配置的通知渠道');
        console.log('   使用 cryptowatch config add --type bark --url <url> 添加');
      } else {
        console.log('\n📨 通知渠道列表\n');
        notifiers.forEach((n, i) => {
          console.log(`${i + 1}. [${n.type}] ${n.url}`);
        });
        console.log('');
      }
      break;

    case 'remove':
      const idx = parseInt(options.index) - 1;
      if (isNaN(idx) || idx < 0) {
        console.error('❌ 请指定有效的索引');
        process.exit(1);
      }
      const removed = removeNotifier(idx);
      if (removed) {
        console.log(`✅ 已删除通知渠道 #${options.index}`);
      } else {
        console.error(`❌ 未找到索引 #${options.index}`);
        process.exit(1);
      }
      break;

    default:
      console.error('❌ 未知操作，请使用 add/list/remove');
      process.exit(1);
  }
}

module.exports = configCommand;
