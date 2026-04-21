#!/usr/bin/env node

const { Command } = require('commander');
const addCommand = require('../src/commands/add');
const listCommand = require('../src/commands/list');
const removeCommand = require('../src/commands/remove');
const checkCommand = require('../src/commands/check');
const watchCommand = require('../src/commands/watch');
const configCommand = require('../src/commands/config');

const program = new Command();

program
  .name('cryptowatch')
  .description('加密货币价格监控 CLI')
  .version('1.0.0');

program
  .command('add')
  .description('添加价格告警')
  .argument('<coin>', '币种名称，如 BTC、ETH')
  .option('-a, --above <price>', '价格高于指定值时触发告警')
  .option('-b, --below <price>', '价格低于指定值时触发告警')
  .option('-n, --name <name>', '自定义告警名称')
  .action(addCommand);

program
  .command('list')
  .description('列出所有告警')
  .action(listCommand);

program
  .command('remove')
  .description('删除告警')
  .argument('<id>', '告警 ID')
  .action(removeCommand);

program
  .command('check')
  .description('立即检查所有告警')
  .action(checkCommand);

program
  .command('watch')
  .description('持续监控模式（Ctrl+C 退出）')
  .option('-i, --interval <seconds>', '检查间隔（秒）', '60')
  .action(watchCommand);

program
  .command('config')
  .description('配置通知渠道')
  .argument('<action>', '操作: add/list/remove')
  .option('-t, --type <type>', '通知类型: bark/ifttt/webhook/console')
  .option('-u, --url <url>', '通知 URL')
  .option('--index <index>', '要删除的索引')
  .action(configCommand);

program.parse();
