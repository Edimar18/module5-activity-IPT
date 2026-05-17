const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');

const tempEl = document.getElementById('tempValue');
const humidityEl = document.getElementById('humidityValue');
const soilEl = document.getElementById('soilValue');
const healthBadge = document.getElementById('healthBadge');
const recommendationBox = document.getElementById('recommendationBox');
const batteryEl = document.getElementById('batteryValue');
const signalEl = document.getElementById('signalValue');
const sensorIdEl = document.getElementById('sensorId');
const locationEl = document.getElementById('location');
const alertLog = document.getElementById('alertLog');

const historyData = {
  labels: [],
  temp: [],
  humidity: []
};

const MAX_HISTORY = 20;

function connectWebSocket() {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${protocol}//${location.host}`);

  ws.onopen = () => {
    statusDot.classList.add('connected');
    statusText.textContent = 'Connected';
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === 'sensor_reading') {
      handleSensorReading(data);
    } else if (data.type === 'alert') {
      handleAlert(data);
    }
  };

  ws.onclose = () => {
    statusDot.classList.remove('connected');
    statusText.textContent = 'Disconnected — reconnecting...';
    setTimeout(connectWebSocket, 3000);
  };

  ws.onerror = () => {
    statusText.textContent = 'Connection error';
  };
}

function handleSensorReading(data) {
  tempEl.textContent = data.temperature;
  humidityEl.textContent = data.humidity;
  soilEl.textContent = data.soilMoisture;
  batteryEl.textContent = data.batteryLevel + '%';
  signalEl.textContent = data.signalStrength + ' dBm';
  sensorIdEl.textContent = data.sensorId;
  locationEl.textContent = data.location;

  const status = data.healthStatus;
  healthBadge.textContent = status;
  healthBadge.className = `health-badge ${status.toLowerCase()}`;

  recommendationBox.textContent = data.recommendation;
  recommendationBox.className = `recommendation-box ${status.toLowerCase()}`;

  updateHistory(data);
}

function handleAlert(data) {
  const alertItem = document.createElement('div');
  alertItem.className = `alert-item ${data.level}`;

  const icon = data.level === 'critical' ? '&#9888;' : '&#9881;';
  const time = new Date(data.timestamp).toLocaleTimeString();

  alertItem.innerHTML = `
    <span class="alert-icon">${icon}</span>
    <div class="alert-content">
      <div class="alert-message">${data.message}</div>
      <div class="alert-time">${time}</div>
    </div>
  `;

  if (alertLog.children.length === 1 && alertLog.children[0].tagName === 'DIV' && !alertLog.children[0].className) {
    alertLog.innerHTML = '';
  }

  alertLog.insertBefore(alertItem, alertLog.firstChild);

  while (alertLog.children.length > 50) {
    alertLog.removeChild(alertLog.lastChild);
  }
}

function updateHistory(data) {
  const time = new Date(data.timestamp).toLocaleTimeString();
  historyData.labels.push(time);
  historyData.temp.push(data.temperature);
  historyData.humidity.push(data.humidity);

  if (historyData.labels.length > MAX_HISTORY) {
    historyData.labels.shift();
    historyData.temp.shift();
    historyData.humidity.shift();
  }

  drawChart();
}

function drawChart() {
  const canvas = document.getElementById('historyChart');
  const ctx = canvas.getContext('2d');

  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;

  const w = canvas.width;
  const h = canvas.height;
  const padding = { top: 20, right: 40, bottom: 30, left: 40 };
  const plotW = w - padding.left - padding.right;
  const plotH = h - padding.top - padding.bottom;

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const y = padding.top + (plotH / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
  }

  if (historyData.labels.length < 2) return;

  const minVal = 0;
  const maxVal = 100;
  const xStep = plotW / Math.max(historyData.labels.length - 1, 1);

  function drawLine(values, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    values.forEach((val, i) => {
      const x = padding.left + xStep * i;
      const y = padding.top + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  drawLine(historyData.temp, '#f87171');
  drawLine(historyData.humidity, '#60a5fa');

  ctx.fillStyle = '#64748b';
  ctx.font = '10px system-ui';
  historyData.labels.forEach((label, i) => {
    if (i % Math.ceil(historyData.labels.length / 6) === 0 || i === historyData.labels.length - 1) {
      const x = padding.left + xStep * i;
      ctx.fillText(label, x - 12, h - 5);
    }
  });

  ctx.fillStyle = '#f87171';
  ctx.fillText('Temp', w - padding.right + 5, padding.top + 8);
  ctx.fillStyle = '#60a5fa';
  ctx.fillText('Humidity', w - padding.right + 5, padding.top + 22);
}

connectWebSocket();
