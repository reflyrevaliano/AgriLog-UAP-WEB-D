const WMO_WEATHER_LABELS = {
    0: { label: 'Cerah', badge: 'bg-amber-100 text-amber-800', icon: 'sun' },
    1: { label: 'Cerah Berawan', badge: 'bg-amber-100 text-amber-800', icon: 'sun' },
    2: { label: 'Berawan Sebagian', badge: 'bg-sky-100 text-sky-800', icon: 'cloud' },
    3: { label: 'Mendung', badge: 'bg-slate-200 text-slate-700', icon: 'cloud' },
    45: { label: 'Berkabut', badge: 'bg-slate-200 text-slate-700', icon: 'cloud' },
    48: { label: 'Kabut Tebal', badge: 'bg-slate-200 text-slate-700', icon: 'cloud' },
    51: { label: 'Gerimis Ringan', badge: 'bg-cyan-100 text-cyan-800', icon: 'rain' },
    53: { label: 'Gerimis Sedang', badge: 'bg-cyan-100 text-cyan-800', icon: 'rain' },
    55: { label: 'Gerimis Lebat', badge: 'bg-blue-100 text-blue-800', icon: 'rain' },
    61: { label: 'Hujan Ringan', badge: 'bg-blue-100 text-blue-800', icon: 'rain' },
    63: { label: 'Hujan Sedang', badge: 'bg-blue-100 text-blue-800', icon: 'rain' },
    65: { label: 'Hujan Lebat', badge: 'bg-indigo-100 text-indigo-800', icon: 'rain' },
    80: { label: 'Hujan Lokal', badge: 'bg-blue-100 text-blue-800', icon: 'rain' },
    81: { label: 'Hujan Lokal Sedang', badge: 'bg-blue-100 text-blue-800', icon: 'rain' },
    82: { label: 'Hujan Lokal Deras', badge: 'bg-indigo-100 text-indigo-800', icon: 'rain' },
    95: { label: 'Badai Petir', badge: 'bg-purple-100 text-purple-800', icon: 'storm' },
};

function buildIrrigationAdvice({ precipitation, rainProbability, waterNeed, soilType }) {
    if (precipitation >= 2 || rainProbability >= 70) {
        return 'Peluang hujan tinggi — tunda penyiraman manual dan periksa saluran drainase lahan.';
    }

    if (waterNeed === 'tinggi') {
        return soilType === 'hidroponik'
            ? 'Kebutuhan air tinggi — pastikan sirkulasi nutrisi tandon dan kadar ppm tetap stabil.'
            : 'Komoditas berkebutuhan air tinggi — jadwalkan penyiraman pagi atau sore hari secara teratur.';
    }

    if (waterNeed === 'rendah') {
        return 'Kebutuhan air rendah — cukup jaga kelembapan tanah permukaan agar akar tidak tergenang.';
    }

    return 'Kondisi cukup mendukung — lakukan penyiraman moderat serta pemupukan sesuai jadwal.';
}

function buildFallbackWeather(plot) {
    const waterNeed = plot?.commodity?.water_need || 'sedang';
    const soilType = plot?.soil_type || 'alluvial';

    return {
        source: 'fallback',
        conditionLabel: 'Mode Fallback Lokal',
        badgeClass: 'bg-amber-100 text-amber-800',
        temperatureC: null,
        humidityPct: null,
        windKmh: null,
        precipitationMm: null,
        rainProbabilityPct: null,
        advice: buildIrrigationAdvice({
            precipitation: 0,
            rainProbability: 25,
            waterNeed,
            soilType,
        }),
        reason: 'Layanan cuaca eksternal sedang tidak terjangkau. Menampilkan panduan agronomi lokal.',
    };
}

/**
 * Fetch live weather forecast from Open-Meteo API with safe offline fallback.
 *
 * @param {object} plot
 */
export async function fetchPlotWeather(plot) {
    const latitude = Number(plot?.latitude);
    const longitude = Number(plot?.longitude);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return buildFallbackWeather(plot);
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);

    try {
        const params = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
            current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
            daily: 'precipitation_probability_max',
            forecast_days: '1',
            timezone: 'auto',
        });

        const response = await window.fetch(
            `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
            {
                method: 'GET',
                signal: controller.signal,
            },
        );

        if (!response.ok) {
            return buildFallbackWeather(plot);
        }

        const json = await response.json();
        const current = json?.current;
        if (!current) {
            return buildFallbackWeather(plot);
        }

        const code = Number(current.weather_code ?? 0);
        const weatherMeta = WMO_WEATHER_LABELS[code] || {
            label: 'Kondisi Lapangan Normal',
            badge: 'bg-emerald-100 text-emerald-800',
            icon: 'cloud',
        };

        const precipitationMm = Number(current.precipitation ?? 0);
        const rainProbabilityPct = Number(json?.daily?.precipitation_probability_max?.[0] ?? 0);

        return {
            source: 'open-meteo',
            conditionLabel: weatherMeta.label,
            badgeClass: weatherMeta.badge,
            temperatureC: Number(current.temperature_2m ?? 0),
            humidityPct: Number(current.relative_humidity_2m ?? 0),
            windKmh: Number(current.wind_speed_10m ?? 0),
            precipitationMm,
            rainProbabilityPct,
            advice: buildIrrigationAdvice({
                precipitation: precipitationMm,
                rainProbability: rainProbabilityPct,
                waterNeed: plot?.commodity?.water_need || 'sedang',
                soilType: plot?.soil_type || 'alluvial',
            }),
            reason: null,
        };
    } catch {
        return buildFallbackWeather(plot);
    } finally {
        window.clearTimeout(timeoutId);
    }
}
