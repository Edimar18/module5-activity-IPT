# Smart Agriculture Monitoring System

Real-time IoT monitoring system using WebSocket for live crop data visualization.

## Architecture

```
IoT Sensor/Drone  →  Edge Device  →  WebSocket Server  →  Web Dashboard
                                         |
                                    AI Model (Health Classifier)
```

## Setup

```bash
npm install
npm start
```

Open http://localhost:3002 in browser.

## Data Flow

1. **Sensor generates** temperature, humidity, and crop image data every 3 seconds
2. **WebSocket handshake** upgrades HTTP to persistent connection
3. **Server pushes** sensor readings to all connected dashboard clients
4. **AI Model** classifies crop health as Healthy / Warning / Critical
5. **Dashboard updates** in real time with charts and alerts

## Why WebSocket over REST Polling

- **Persistent connection** — No repeated handshake overhead
- **Server push** — Data arrives instantly, no polling delay
- **Lower bandwidth** — No HTTP headers on every message
- **Full-duplex** — Both sides can send at any time
- **Lower latency** — Ideal for real-time monitoring scenarios

## Model Classification

The crop health classifier uses sensor thresholds:
- **Healthy**: Temp 18-32°C, Humidity 50-85%
- **Warning**: Temp 32-35°C or Humidity 40-50% or 85-95%
- **Critical**: Temp >35°C or <10°C, Humidity <40% or >95%

## Files

| File | Purpose |
|------|---------|
| `server.js` | WebSocket + HTTP server |
| `sensor/simulator.js` | IoT sensor data generator |
| `model/classifier.js` | Crop health AI model |
| `public/index.html` | Real-time monitoring dashboard |
| `public/dashboard.js` | WebSocket client + chart rendering |
| `public/styles.css` | Dashboard styling |
