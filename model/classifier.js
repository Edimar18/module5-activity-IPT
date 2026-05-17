class CropHealthClassifier {
  classify(temp, humidity, soilMoisture) {
    const checks = [];

    const tempStatus = this._tempCheck(temp);
    const humidityStatus = this._humidityCheck(humidity);
    const soilStatus = this._soilCheck(soilMoisture);

    checks.push(tempStatus, humidityStatus, soilStatus);

    if (checks.includes('critical')) return 'Critical';
    if (checks.includes('warning')) return 'Warning';
    return 'Healthy';
  }

  _tempCheck(temp) {
    if (temp > 35 || temp < 10) return 'critical';
    if (temp > 32 || temp < 15) return 'warning';
    return 'healthy';
  }

  _humidityCheck(humidity) {
    if (humidity > 95 || humidity < 40) return 'critical';
    if (humidity > 85 || humidity < 50) return 'warning';
    return 'healthy';
  }

  _soilCheck(moisture) {
    if (moisture < 20) return 'critical';
    if (moisture < 35) return 'warning';
    return 'healthy';
  }

  getRecommendation(status, data) {
    const recs = {
      Healthy: 'No action needed. Maintain current irrigation schedule.',
      Warning: `Monitor closely. Temp: ${data.temperature}°C, Humidity: ${data.humidity}%. Adjust irrigation timing.`,
      Critical: `Immediate action required! Check irrigation system. Consider shade covers if temp exceeds 35°C.`
    };
    return recs[status] || 'Status unknown';
  }
}

module.exports = CropHealthClassifier;
