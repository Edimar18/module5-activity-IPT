const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');
const SensorSimulator = require('./sensor/simulator');
const CropHealthClassifier = require('./model/classifier');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const simulator = new SensorSimulator();
const classifier = new CropHealthClassifier();

const PORT = process.env.PORT || 3002;

app.use(express.static(path.join(__dirname, 'public')));

wss.on('connection', (ws) => {
  console.log('Dashboard client connected');

  ws.on('close', () => {
    console.log('Dashboard client disconnected');
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err.message);
  });
});

function broadcast(data) {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

function runSensorLoop() {
  const reading = simulator.generateReading();
  const healthStatus = classifier.classify(
    reading.temperature,
    reading.humidity,
    reading.soilMoisture
  );
  const recommendation = classifier.getRecommendation(healthStatus, reading);

  const payload = {
    type: 'sensor_reading',
    ...reading,
    healthStatus,
    recommendation
  };

  broadcast(payload);

  if (healthStatus === 'Critical' || reading.anomalyFlag) {
    const alert = {
      type: 'alert',
      level: healthStatus === 'Critical' ? 'critical' : 'warning',
      message: healthStatus === 'Critical'
        ? `CRITICAL: Crop health at risk! Temp: ${reading.temperature}°C, Humidity: ${reading.humidity}%`
        : `WARNING: Anomalous readings detected at ${reading.location}`,
      timestamp: new Date().toISOString()
    };
    broadcast(alert);
  }
}

setInterval(runSensorLoop, 3000);

server.listen(PORT, () => {
  console.log(`AgriMonitor running on http://localhost:${PORT}`);
  console.log(`WebSocket server ready`);
});
