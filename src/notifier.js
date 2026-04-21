const fs = require('fs');
const path = require('path');

const CONFIG_FILE = path.join(process.env.HOME, '.cryptowatch', 'config.json');

function loadConfig() {
  if (!fs.existsSync(CONFIG_FILE)) {
    return { notifications: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch (e) {
    return { notifications: [] };
  }
}

function saveConfig(config) {
  const dir = path.dirname(CONFIG_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

async function sendNotification(title, body) {
  const config = loadConfig();
  const results = [];

  for (const notifier of config.notifications || []) {
    try {
      if (notifier.type === 'bark') {
        await sendBark(notifier.url, title, body);
        results.push({ type: 'bark', success: true });
      } else if (notifier.type === 'ifttt') {
        await sendIFTTT(notifier.url, title, body);
        results.push({ type: 'ifttt', success: true });
      } else if (notifier.type === 'webhook') {
        await sendWebhook(notifier.url, title, body);
        results.push({ type: 'webhook', success: true });
      } else if (notifier.type === 'console') {
        console.log(`\n🔔 [通知] ${title}`);
        console.log(`   ${body}`);
        results.push({ type: 'console', success: true });
      }
    } catch (error) {
      results.push({ type: notifier.type, success: false, error: error.message });
    }
  }

  return results;
}

async function sendBark(url, title, body) {
  const fullUrl = url.endsWith('/') ? url + encodeURIComponent(title) : `${url}/${encodeURIComponent(title)}`;
  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: { 'Content-Type': 'text/plain' }
  });
  if (!response.ok) {
    throw new Error(`Bark 通知失败: ${response.status}`);
  }
}

async function sendIFTTT(url, title, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value1: title, value2: body })
  });
  if (!response.ok) {
    throw new Error(`IFTTT 通知失败: ${response.status}`);
  }
}

async function sendWebhook(url, title, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, body, timestamp: new Date().toISOString() })
  });
  if (!response.ok) {
    throw new Error(`Webhook 通知失败: ${response.status}`);
  }
}

function addNotifier(type, url) {
  const config = loadConfig();
  if (!config.notifications) config.notifications = [];
  config.notifications.push({ type, url });
  saveConfig(config);
}

function listNotifiers() {
  return loadConfig().notifications || [];
}

function removeNotifier(index) {
  const config = loadConfig();
  if (config.notifications && config.notifications[index]) {
    config.notifications.splice(index, 1);
    saveConfig(config);
    return true;
  }
  return false;
}

module.exports = { sendNotification, addNotifier, listNotifiers, removeNotifier };
