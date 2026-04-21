const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.env.HOME, '.cryptowatch');
const DATA_FILE = path.join(DATA_DIR, 'alerts.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadAlerts() {
  ensureDir();
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

function saveAlerts(alerts) {
  ensureDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(alerts, null, 2));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function addAlert(coin, condition, targetPrice) {
  const alerts = loadAlerts();
  const alert = {
    id: generateId(),
    coin: coin.toUpperCase(),
    condition, // 'above' | 'below'
    targetPrice: parseFloat(targetPrice),
    createdAt: new Date().toISOString(),
    triggered: false,
    triggeredAt: null
  };
  alerts.push(alert);
  saveAlerts(alerts);
  return alert;
}

function listAlerts() {
  return loadAlerts();
}

function removeAlert(id) {
  const alerts = loadAlerts();
  const index = alerts.findIndex(a => a.id === id);
  if (index === -1) {
    return false;
  }
  alerts.splice(index, 1);
  saveAlerts(alerts);
  return true;
}

function markTriggered(id) {
  const alerts = loadAlerts();
  const alert = alerts.find(a => a.id === id);
  if (alert) {
    alert.triggered = true;
    alert.triggeredAt = new Date().toISOString();
    saveAlerts(alerts);
  }
}

module.exports = { addAlert, listAlerts, removeAlert, markTriggered };
