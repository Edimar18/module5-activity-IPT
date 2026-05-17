class SensorSimulator {
  constructor() {
    this.baseTemp = 28;
    this.baseHumidity = 65;
    this.baseSoilMoisture = 50;
    this.tick = 0;
  }

  generateReading() {
    this.tick++;

    const tempVariation = Math.sin(this.tick * 0.3) * 4 + (Math.random() - 0.5) * 3;
    const humidityVariation = Math.cos(this.tick * 0.25) * 8 + (Math.random() - 0.5) * 5;
    const soilVariation = Math.sin(this.tick * 0.2) * 6 + (Math.random() - 0.5) * 4;

    const temperature = Math.round((this.baseTemp + tempVariation) * 10) / 10;
    const humidity = Math.round((this.baseHumidity + humidityVariation) * 10) / 10;
    const soilMoisture = Math.round((this.baseSoilMoisture + soilVariation) * 10) / 10;

    if (this.tick % 20 === 0) {
      return this._generateAnomaly();
    }

    return {
      timestamp: new Date().toISOString(),
      sensorId: 'SENSOR-001',
      location: 'Field A - Section 3',
      temperature,
      humidity,
      soilMoisture,
      batteryLevel: Math.round((95 - this.tick * 0.01) * 10) / 10,
      signalStrength: Math.round((85 + (Math.random() - 0.5) * 20) * 10) / 10
    };
  }

  _generateAnomaly() {
    const anomalyType = Math.floor(Math.random() * 3);
    let temperature = this.baseTemp;
    let humidity = this.baseHumidity;
    let soilMoisture = this.baseSoilMoisture;

    switch (anomalyType) {
      case 0:
        temperature = 37 + Math.random() * 3;
        humidity = 35 + Math.random() * 5;
        break;
      case 1:
        humidity = 92 + Math.random() * 4;
        soilMoisture = 15 + Math.random() * 5;
        break;
      case 2:
        temperature = 8 + Math.random() * 3;
        humidity = 42 + Math.random() * 3;
        break;
    }

    return {
      timestamp: new Date().toISOString(),
      sensorId: 'SENSOR-001',
      location: 'Field A - Section 3',
      temperature: Math.round(temperature * 10) / 10,
      humidity: Math.round(humidity * 10) / 10,
      soilMoisture: Math.round(soilMoisture * 10) / 10,
      batteryLevel: Math.round((95 - this.tick * 0.01) * 10) / 10,
      signalStrength: Math.round((85 + (Math.random() - 0.5) * 20) * 10) / 10,
      anomalyFlag: true
    };
  }
}

module.exports = SensorSimulator;
