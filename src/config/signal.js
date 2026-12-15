export const signal = Object.freeze({ id: 'daegu-temperature', name: '대구 현재 기온', latitude: 35.8714, longitude: 128.6014, timezone: 'Asia/Seoul', source: 'Open-Meteo' });
export const sourceUrl = `https://api.open-meteo.com/v1/forecast?latitude=${signal.latitude}&longitude=${signal.longitude}&current=temperature_2m&timezone=Asia%2FSeoul`;
