const { removeAlert } = require('../store');

function removeCommand(id) {
  const success = removeAlert(id);
  
  if (success) {
    console.log(`✅ 告警 ${id} 已删除`);
  } else {
    console.error(`❌ 未找到告警 ID: ${id}`);
    process.exit(1);
  }
}

module.exports = removeCommand;
