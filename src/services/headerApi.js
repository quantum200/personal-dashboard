const WEATHER_URL =
    'https://api.open-meteo.com/v1/forecast?latitude=50.4501&longitude=30.5234&current=temperature_2m';
const AQI_URL =
    'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=50.4501&longitude=30.5234&current=us_aqi';
const RATES_URL =
    'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json';

export async function fetchHeaderData() {
    const [weatherRes, aqiRes, ratesRes] = await Promise.allSettled([
        fetch(WEATHER_URL).then((r) => r.json()),
        fetch(AQI_URL).then((r) => r.json()),
        fetch(RATES_URL).then((r) => r.json()),
    ]);

    let temp = null;
    if (
        weatherRes.status === 'fulfilled' &&
        typeof weatherRes.value?.current?.temperature_2m === 'number'
    ) {
        temp = Math.round(weatherRes.value.current.temperature_2m);
    }

    let aqi = null;
    if (
        aqiRes.status === 'fulfilled' &&
        typeof aqiRes.value?.current?.us_aqi === 'number'
    ) {
        aqi = Math.round(aqiRes.value.current.us_aqi);
    }

    let usd = null;
    let eur = null;
    if (ratesRes.status === 'fulfilled' && Array.isArray(ratesRes.value)) {
        const usdItem = ratesRes.value.find((item) => item.cc === 'USD');
        const eurItem = ratesRes.value.find((item) => item.cc === 'EUR');
        if (usdItem) usd = Number(usdItem.rate).toFixed(1);
        if (eurItem) eur = Number(eurItem.rate).toFixed(1);
    }

    return { temp, aqi, usd, eur };
}