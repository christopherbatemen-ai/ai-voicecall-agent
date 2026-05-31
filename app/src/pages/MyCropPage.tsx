import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  CloudRain,
  Droplets,
  Gauge,
  Leaf,
  MapPin,
  Radio,
  Sprout,
  Sun,
  Thermometer,
  Timer,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

type SensorState = {
  airTemp: number;
  soilTemp: number;
  humidity: number;
  soilMoisture: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  ec: number;
  wind: number;
  rainfallChance: number;
  light: number;
  battery: number;
};

type MetricKey = 'airTemp' | 'soilTemp' | 'soilMoisture' | 'humidity';
type SensorPoint = SensorState & { time: string; tick: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const wiggle = (value: number, amount: number, min: number, max: number) =>
  clamp(value + (Math.random() - 0.5) * amount, min, max);

const initialSensors: SensorState = {
  airTemp: 29.4,
  soilTemp: 25.7,
  humidity: 68,
  soilMoisture: 42,
  nitrogen: 61,
  phosphorus: 37,
  potassium: 54,
  ph: 6.7,
  ec: 1.3,
  wind: 8.4,
  rainfallChance: 38,
  light: 74,
  battery: 91,
};

const nextSensors = (prev: SensorState): SensorState => ({
  airTemp: wiggle(prev.airTemp, 0.7, 23, 36),
  soilTemp: wiggle(prev.soilTemp, 0.4, 21, 31),
  humidity: wiggle(prev.humidity, 2.2, 45, 88),
  soilMoisture: wiggle(prev.soilMoisture, 2.6, 22, 72),
  nitrogen: wiggle(prev.nitrogen, 2.4, 35, 90),
  phosphorus: wiggle(prev.phosphorus, 1.7, 20, 65),
  potassium: wiggle(prev.potassium, 2.1, 32, 85),
  ph: wiggle(prev.ph, 0.08, 5.8, 7.6),
  ec: wiggle(prev.ec, 0.07, 0.7, 2.2),
  wind: wiggle(prev.wind, 1.8, 2, 18),
  rainfallChance: wiggle(prev.rainfallChance, 3.5, 10, 82),
  light: wiggle(prev.light, 3.2, 35, 96),
  battery: wiggle(prev.battery, 0.2, 84, 100),
});

const makePoint = (sensors: SensorState, tick: number): SensorPoint => ({
  ...sensors,
  tick,
  time: new Date(Date.now() - (23 - tick) * 2600).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
});

const makeHistory = () => {
  const points: SensorPoint[] = [];
  let current = initialSensors;
  for (let tick = 0; tick < 24; tick += 1) {
    current = nextSensors(current);
    points.push(makePoint(current, tick));
  }
  return points;
};

export default function MyCropPage() {
  const { lang } = useApp();
  const [sensors, setSensors] = useState<SensorState>(initialSensors);
  const [history, setHistory] = useState<SensorPoint[]>(() => makeHistory());
  const [activeMetric, setActiveMetric] = useState<MetricKey>('soilMoisture');
  const [lastSync, setLastSync] = useState(new Date());

  const isKn = lang === 'kn';
  const isHi = lang === 'hi';
  const t = (en: string, kn: string, hi: string) => (isKn ? kn : isHi ? hi : en);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSensors(prev => {
        const next = nextSensors(prev);
        setHistory(old => [...old.slice(-23), makePoint(next, (old.at(-1)?.tick || 0) + 1)]);
        return next;
      });
      setLastSync(new Date());
    }, 2600);

    return () => window.clearInterval(timer);
  }, []);

  const cropScore = useMemo(() => {
    const moistureScore = 100 - Math.abs(sensors.soilMoisture - 48) * 1.7;
    const phScore = 100 - Math.abs(sensors.ph - 6.6) * 24;
    const nutrientScore = (sensors.nitrogen + sensors.phosphorus + sensors.potassium) / 3;
    return Math.round(clamp((moistureScore + phScore + nutrientScore) / 3, 0, 100));
  }, [sensors]);

  const irrigationNeed = sensors.soilMoisture < 36 && sensors.rainfallChance < 45;
  const npkStatus = sensors.nitrogen > 55 && sensors.phosphorus > 32 && sensors.potassium > 48;
  const phStatus = sensors.ph >= 6.2 && sensors.ph <= 7.1;
  const metricCopy: Record<MetricKey, { label: string; unit: string; color: string; soft: string }> = {
    airTemp: {
      label: t('Air Temperature', 'ಗಾಳಿಯ ತಾಪಮಾನ', 'हवा का तापमान'),
      unit: '°C',
      color: '#dc2626',
      soft: '#fee2e2',
    },
    soilTemp: {
      label: t('Soil Temperature', 'ಮಣ್ಣಿನ ತಾಪಮಾನ', 'मिट्टी तापमान'),
      unit: '°C',
      color: '#d97706',
      soft: '#fef3c7',
    },
    soilMoisture: {
      label: t('Soil Moisture', 'ಮಣ್ಣಿನ ತೇವಾಂಶ', 'मिट्टी नमी'),
      unit: '%',
      color: '#2563eb',
      soft: '#dbeafe',
    },
    humidity: {
      label: t('Humidity', 'ಆರ್ದ್ರತೆ', 'आर्द्रता'),
      unit: '%',
      color: '#0891b2',
      soft: '#cffafe',
    },
  };
  const activeMeta = metricCopy[activeMetric];
  const moistureArc = `${Math.round((sensors.soilMoisture / 100) * 283)} 283`;
  const npkRadar = [
    { metric: 'N', value: Math.round(sensors.nitrogen), full: 100 },
    { metric: 'P', value: Math.round(sensors.phosphorus), full: 100 },
    { metric: 'K', value: Math.round(sensors.potassium), full: 100 },
    { metric: 'pH', value: Math.round((sensors.ph / 8) * 100), full: 100 },
    { metric: 'EC', value: Math.round((1 - sensors.ec / 3) * 100), full: 100 },
  ];
  const forecast = [
    { time: '06', temp: 24, rain: 18, moisture: 48 },
    { time: '09', temp: 28, rain: 24, moisture: 45 },
    { time: '12', temp: 33, rain: 36, moisture: 41 },
    { time: '15', temp: 34, rain: 44, moisture: 39 },
    { time: '18', temp: 30, rain: 58, moisture: 43 },
    { time: '21', temp: 26, rain: 42, moisture: 47 },
  ];

  const sensorCards = [
    {
      label: t('Air Temperature', 'ಗಾಳಿಯ ತಾಪಮಾನ', 'हवा का तापमान'),
      key: 'airTemp' as MetricKey,
      value: `${sensors.airTemp.toFixed(1)}°C`,
      sub: t('Mandya field canopy', 'ಮಂಡ್ಯ ಹೊಲದ ಮೇಲ್ಭಾಗ', 'मंड्या खेत कैनोपी'),
      icon: Thermometer,
      tone: 'text-red-600 bg-red-50 border-red-100',
    },
    {
      label: t('Soil Temperature', 'ಮಣ್ಣಿನ ತಾಪಮಾನ', 'मिट्टी तापमान'),
      key: 'soilTemp' as MetricKey,
      value: `${sensors.soilTemp.toFixed(1)}°C`,
      sub: t('Root-zone reading', 'ಬೇರು ವಲಯದ ಓದು', 'जड़ क्षेत्र रीडिंग'),
      icon: Gauge,
      tone: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      label: t('Soil Moisture', 'ಮಣ್ಣಿನ ತೇವಾಂಶ', 'मिट्टी नमी'),
      key: 'soilMoisture' as MetricKey,
      value: `${Math.round(sensors.soilMoisture)}%`,
      sub: irrigationNeed ? t('Irrigation advised', 'ನೀರಾವರಿ ಸಲಹೆ', 'सिंचाई सलाह') : t('Moisture is stable', 'ತೇವಾಂಶ ಸ್ಥಿರವಾಗಿದೆ', 'नमी स्थिर है'),
      icon: Droplets,
      tone: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      label: t('Humidity', 'ಆರ್ದ್ರತೆ', 'आर्द्रता'),
      key: 'humidity' as MetricKey,
      value: `${Math.round(sensors.humidity)}%`,
      sub: t('Disease risk input', 'ರೋಗ ಅಪಾಯ ಸೂಚಕ', 'रोग जोखिम संकेतक'),
      icon: CloudRain,
      tone: 'text-cyan-600 bg-cyan-50 border-cyan-100',
    },
  ];

  const npk = [
    { label: t('Nitrogen', 'ನೈಟ್ರೋಜನ್', 'नाइट्रोजन'), short: 'N', value: sensors.nitrogen, color: 'bg-emerald-500' },
    { label: t('Phosphorus', 'ಫಾಸ್ಫರಸ್', 'फॉस्फोरस'), short: 'P', value: sensors.phosphorus, color: 'bg-sky-500' },
    { label: t('Potassium', 'ಪೊಟಾಶಿಯಂ', 'पोटैशियम'), short: 'K', value: sensors.potassium, color: 'bg-amber-500' },
  ];

  const recommendations = [
    irrigationNeed
      ? t('Run drip irrigation for 25-30 minutes in the evening if rainfall does not start.', 'ಮಳೆ ಬರದಿದ್ದರೆ ಸಂಜೆ ೨೫-೩೦ ನಿಮಿಷ ಡ್ರಿಪ್ ನೀರಾವರಿ ಚಾಲನೆ ಮಾಡಿ.', 'बारिश शुरू न हो तो शाम को 25-30 मिनट ड्रिप सिंचाई चलाएं.')
      : t('Do not irrigate immediately. Soil moisture is inside the safe band.', 'ತಕ್ಷಣ ನೀರಾವರಿ ಬೇಡ. ಮಣ್ಣಿನ ತೇವಾಂಶ ಸುರಕ್ಷಿತ ಮಟ್ಟದಲ್ಲಿದೆ.', 'अभी सिंचाई न करें. मिट्टी की नमी सुरक्षित स्तर में है.'),
    npkStatus
      ? t('NPK balance is healthy. Continue current fertilizer schedule.', 'NPK ಸಮತೋಲನ ಉತ್ತಮವಾಗಿದೆ. ಈಗಿನ ಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಮುಂದುವರಿಸಿ.', 'NPK संतुलन अच्छा है. मौजूदा खाद योजना जारी रखें.')
      : t('Nutrient balance needs attention. Schedule a soil test before the next fertilizer dose.', 'ಪೋಷಕಾಂಶ ಸಮತೋಲನಕ್ಕೆ ಗಮನ ಬೇಕು. ಮುಂದಿನ ಗೊಬ್ಬರದ ಮೊದಲು ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿ.', 'पोषक संतुलन पर ध्यान दें. अगली खाद से पहले मिट्टी जांच कराएं.'),
    phStatus
      ? t('Soil pH is suitable for ragi, paddy and sugarcane rotations.', 'ಮಣ್ಣಿನ pH ರಾಗಿ, ಭತ್ತ ಮತ್ತು ಕಬ್ಬಿನ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತವಾಗಿದೆ.', 'मिट्टी pH रागी, धान और गन्ना चक्र के लिए उपयुक्त है.')
      : t('pH is drifting. Avoid heavy chemical application until lab confirmation.', 'pH ಬದಲಾಗುತ್ತಿದೆ. ಪ್ರಯೋಗಾಲಯ ದೃಢೀಕರಣದವರೆಗೆ ಹೆಚ್ಚು ರಾಸಾಯನಿಕ ಬಳಕೆ ಬೇಡ.', 'pH बदल रहा है. लैब पुष्टि तक भारी रसायन उपयोग न करें.'),
  ];

  return (
    <div className="min-h-screen bg-[#fbfaf7] dark:bg-[#09090b] pt-[72px] text-charcoal dark:text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col gap-5 rounded-[28px] border border-border bg-white/80 p-6 shadow-sm backdrop-blur dark:border-stone-800 dark:bg-stone-950/70 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                <Radio className="h-3.5 w-3.5" />
                {t('Live demo sensors', 'ಲೈವ್ ಡೆಮೊ ಸೆನ್ಸರ್‌ಗಳು', 'लाइव डेमो सेंसर')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-cream px-3 py-1 text-[11px] font-semibold text-stone dark:bg-stone-900">
                <MapPin className="h-3.5 w-3.5" />
                {t('Mandya, Karnataka', 'ಮಂಡ್ಯ, ಕರ್ನಾಟಕ', 'मंड्या, कर्नाटक')}
              </span>
            </div>
            <h1 className="font-serif text-4xl leading-tight md:text-5xl">
              {t('My Crop', 'ನನ್ನ ಬೆಳೆ', 'मेरी फसल')}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone dark:text-stone-400">
              {t(
                'A field health console for your land. These values are simulated for now and can later be replaced with IoT sensor readings from soil probes and weather hardware.',
                'ನಿಮ್ಮ ಜಮೀನಿನ ಆರೋಗ್ಯ ನೋಡಲು ಕ್ಷೇತ್ರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್. ಈಗಿನ ಮೌಲ್ಯಗಳು ಡೆಮೊ ಆಗಿದ್ದು, ನಂತರ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಹಾರ್ಡ್‌ವೇರ್ ಸೆನ್ಸರ್‌ಗಳಿಂದ ಬರುವ ಡೇಟಾಗೆ ಬದಲಾಯಿಸಬಹುದು.',
                'आपकी जमीन की सेहत देखने के लिए फील्ड डैशबोर्ड. अभी ये मान डेमो हैं, बाद में इन्हें मिट्टी और मौसम हार्डवेयर सेंसर डेटा से जोड़ा जा सकता है.'
              )}
            </p>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
            <p className="text-[11px] font-bold uppercase tracking-wider">{t('Crop Health Score', 'ಬೆಳೆ ಆರೋಗ್ಯ ಅಂಕ', 'फसल स्वास्थ्य स्कोर')}</p>
            <div className="mt-1 flex items-end gap-2">
              <span className="text-4xl font-black">{cropScore}</span>
              <span className="pb-1 text-sm font-bold">/100</span>
            </div>
            <p className="mt-1 text-[11px] font-medium">
              {t('Last sync', 'ಕೊನೆಯ ಸಿಂಕ್', 'अंतिम सिंक')}: {lastSync.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
          </div>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {sensorCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.label}
                type="button"
                onClick={() => setActiveMetric(card.key)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={`rounded-3xl border bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl dark:border-stone-800 dark:bg-stone-950 ${
                  activeMetric === card.key ? 'border-charcoal ring-2 ring-charcoal/10 dark:border-white' : 'border-border'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-stone">{card.label}</p>
                    <p className="mt-3 text-3xl font-black text-charcoal dark:text-white">{card.value}</p>
                    <p className="mt-1 text-xs font-semibold text-stone dark:text-stone-400">{card.sub}</p>
                  </div>
                  <div className={`rounded-2xl border p-3 ${card.tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 h-12">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history.slice(-12)}>
                      <Area type="monotone" dataKey={card.key} stroke="currentColor" fill="currentColor" fillOpacity={0.08} strokeWidth={2} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          <section className="rounded-[28px] border border-border bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950 lg:col-span-3">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-serif text-2xl">{t('Live Sensor Trend', 'ಲೈವ್ ಸೆನ್ಸರ್ ಪ್ರವೃತ್ತಿ', 'लाइव सेंसर ट्रेंड')}</h2>
                <p className="text-xs text-stone">{activeMeta.label} · {t('last readings from demo node', 'ಡೆಮೊ ನೋಡ್‌ನ ಕೊನೆಯ ಓದುಗಳು', 'डेमो नोड की हाल की रीडिंग')}</p>
              </div>
              <div className="flex rounded-full border border-border bg-cream p-1 dark:bg-stone-900">
                {(Object.keys(metricCopy) as MetricKey[]).map(key => (
                  <button
                    key={key}
                    onClick={() => setActiveMetric(key)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      activeMetric === key ? 'bg-charcoal text-white shadow-sm dark:bg-white dark:text-stone-950' : 'text-stone hover:text-charcoal dark:hover:text-white'
                    }`}
                  >
                    {metricCopy[key].label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-72 rounded-3xl bg-gradient-to-b from-stone-50 to-white p-3 dark:from-stone-900 dark:to-stone-950">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="activeMetricFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={activeMeta.color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={activeMeta.color} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#78716c' }} tickLine={false} axisLine={false} minTickGap={18} />
                  <YAxis tick={{ fontSize: 10, fill: '#78716c' }} tickLine={false} axisLine={false} width={28} unit={activeMeta.unit} />
                  <Tooltip
                    contentStyle={{ borderRadius: 16, border: '1px solid #e7e5e4', boxShadow: '0 18px 45px rgba(0,0,0,0.12)' }}
                    formatter={(value: number) => [`${Number(value).toFixed(1)}${activeMeta.unit}`, activeMeta.label]}
                  />
                  <Area type="monotone" dataKey={activeMetric} stroke={activeMeta.color} fill="url(#activeMetricFill)" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-[28px] border border-border bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950 lg:col-span-2">
            <div className="mb-4">
              <h2 className="font-serif text-2xl">{t('Moisture Dial', 'ತೇವಾಂಶ ಡಯಲ್', 'नमी डायल')}</h2>
              <p className="text-xs text-stone">{t('Root-zone water availability', 'ಬೇರು ವಲಯದ ನೀರಿನ ಲಭ್ಯತೆ', 'जड़ क्षेत्र पानी उपलब्धता')}</p>
            </div>
            <div className="flex items-center justify-center py-4">
              <div className="relative h-56 w-56">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle cx="60" cy="60" r="45" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="45"
                    fill="none"
                    stroke="#2563eb"
                    strokeLinecap="round"
                    strokeWidth="12"
                    strokeDasharray={moistureArc}
                    animate={{ strokeDasharray: moistureArc }}
                    transition={{ duration: 0.45 }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black">{Math.round(sensors.soilMoisture)}%</span>
                  <span className="mt-1 text-xs font-bold uppercase tracking-wider text-stone">{t('Safe band 38-58%', 'ಸುರಕ್ಷಿತ ೩೮-೫೮%', 'सुरक्षित 38-58%')}</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <section className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl">{t('NPK Nutrients', 'NPK ಪೋಷಕಾಂಶಗಳು', 'NPK पोषक तत्व')}</h2>
                <p className="text-xs text-stone">{t('Sensor range estimate', 'ಸೆನ್ಸರ್ ಅಂದಾಜು ವ್ಯಾಪ್ತಿ', 'सेंसर अनुमान सीमा')}</p>
              </div>
              <Sprout className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="mb-4 h-44 rounded-3xl bg-stone-50 p-2 dark:bg-stone-900">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={npkRadar}>
                  <PolarGrid stroke="#e7e5e4" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#78716c', fontWeight: 700 }} />
                  <Radar name="NPK" dataKey="value" stroke="#16a34a" fill="#22c55e" fillOpacity={0.28} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              {npk.map(item => (
                <div key={item.short}>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                    <span>{item.short} - {item.label}</span>
                    <span>{Math.round(item.value)}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <motion.div
                      className={`h-full rounded-full ${item.color}`}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 0.45 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl">{t('Weather Window', 'ಹವಾಮಾನ ವಿಂಡೋ', 'मौसम स्थिति')}</h2>
                <p className="text-xs text-stone">{t('Mandya micro forecast', 'ಮಂಡ್ಯ ಸ್ಥಳೀಯ ಮುನ್ಸೂಚನೆ', 'मंड्या स्थानीय पूर्वानुमान')}</p>
              </div>
              <Sun className="h-6 w-6 text-amber-500" />
            </div>
            <div className="mb-4 h-36 rounded-3xl bg-stone-50 p-2 dark:bg-stone-900">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={forecast}>
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#78716c' }} tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ borderRadius: 14, border: '1px solid #e7e5e4' }}
                    formatter={(value: number, name: string) => [name === 'rain' ? `${value}%` : `${value}°C`, name === 'rain' ? t('Rain', 'ಮಳೆ', 'बारिश') : t('Temperature', 'ತಾಪಮಾನ', 'तापमान')]}
                    labelFormatter={(label) => `${label}:00`}
                  />
                  <Bar dataKey="rain" fill="#60a5fa" radius={[10, 10, 0, 0]} />
                  <Bar dataKey="temp" fill="#f59e0b" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Wind, label: t('Wind', 'ಗಾಳಿ', 'हवा'), value: `${sensors.wind.toFixed(1)} km/h` },
                { icon: CloudRain, label: t('Rain Chance', 'ಮಳೆ ಸಾಧ್ಯತೆ', 'बारिश संभावना'), value: `${Math.round(sensors.rainfallChance)}%` },
                { icon: Zap, label: t('Light', 'ಬೆಳಕು', 'प्रकाश'), value: `${Math.round(sensors.light)}%` },
                { icon: Waves, label: t('Humidity', 'ಆರ್ದ್ರತೆ', 'आर्द्रता'), value: `${Math.round(sensors.humidity)}%` },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-border bg-cream p-4 dark:bg-stone-900">
                    <Icon className="mb-3 h-4 w-4 text-stone" />
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone">{item.label}</p>
                    <p className="mt-1 text-lg font-black">{item.value}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl">{t('Action Notes', 'ಕ್ರಿಯೆ ಸೂಚನೆಗಳು', 'कार्य सुझाव')}</h2>
                <p className="text-xs text-stone">{t('Reliable field decisions', 'ವಿಶ್ವಾಸಾರ್ಹ ಹೊಲ ನಿರ್ಧಾರಗಳು', 'विश्वसनीय खेत निर्णय')}</p>
              </div>
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <div className="space-y-3">
              {recommendations.map((item, idx) => (
                <div key={item} className="flex gap-3 rounded-2xl border border-border bg-cream p-3 dark:bg-stone-900">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-black text-emerald-700 shadow-sm dark:bg-stone-950">
                    {idx + 1}
                  </div>
                  <p className="text-xs font-semibold leading-relaxed text-stone dark:text-stone-300">{item}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <section className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950 lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl">{t('Soil Reliability', 'ಮಣ್ಣು ವಿಶ್ವಾಸಾರ್ಹತೆ', 'मिट्टी विश्वसनीयता')}</h2>
                <p className="text-xs text-stone">{t('pH, salinity and irrigation indicators', 'pH, ಉಪ್ಪುತನ ಮತ್ತು ನೀರಾವರಿ ಸೂಚಕಗಳು', 'pH, लवणता और सिंचाई संकेतक')}</p>
              </div>
              <Leaf className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {[
                { label: 'pH', value: sensors.ph.toFixed(2), status: phStatus ? t('Ideal band', 'ಸೂಕ್ತ ಮಟ್ಟ', 'आदर्श स्तर') : t('Needs review', 'ಪರಿಶೀಲನೆ ಬೇಕು', 'जांच जरूरी') },
                { label: 'EC', value: `${sensors.ec.toFixed(2)} dS/m`, status: t('Low salinity risk', 'ಕಡಿಮೆ ಉಪ್ಪು ಅಪಾಯ', 'कम लवणता जोखिम') },
                { label: t('Battery', 'ಬ್ಯಾಟರಿ', 'बैटरी'), value: `${Math.round(sensors.battery)}%`, status: t('Node active', 'ನೋಡ್ ಸಕ್ರಿಯ', 'नोड सक्रिय') },
              ].map(item => (
                <div key={item.label} className="rounded-2xl border border-border bg-cream p-4 dark:bg-stone-900">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone">{item.label}</p>
                  <p className="mt-2 text-2xl font-black">{item.value}</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">{item.status}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-amber-950 shadow-sm dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <div className="mb-4 flex items-center gap-3">
              <AlertTriangle className="h-6 w-6" />
              <h2 className="font-serif text-2xl">{t('Hardware Ready', 'ಹಾರ್ಡ್‌ವೇರ್ ಸಿದ್ಧ', 'हार्डवेयर तैयार')}</h2>
            </div>
            <p className="text-sm font-semibold leading-relaxed">
              {t(
                'This dashboard is using simulated readings. Later we can connect soil NPK probes, DHT/BME weather sensors, rain gauge, and pump controller data to the same UI.',
                'ಈ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಡೆಮೊ ಓದುಗಳನ್ನು ಬಳಸುತ್ತಿದೆ. ನಂತರ ಮಣ್ಣು NPK ಪ್ರೋಬ್‌ಗಳು, DHT/BME ಹವಾಮಾನ ಸೆನ್ಸರ್‌ಗಳು, ಮಳೆ ಮಾಪಕ ಮತ್ತು ಪಂಪ್ ಕಂಟ್ರೋಲರ್ ಡೇಟಾವನ್ನು ಇದೇ UI ಗೆ ಜೋಡಿಸಬಹುದು.',
                'यह डैशबोर्ड अभी डेमो रीडिंग इस्तेमाल कर रहा है. बाद में मिट्टी NPK प्रोब, DHT/BME मौसम सेंसर, वर्षा गेज और पंप कंट्रोलर डेटा इसी UI से जोड़ा जा सकता है.'
              )}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-xs font-bold dark:bg-black/20">
              <Timer className="h-3.5 w-3.5" />
              {t('Refreshes every 2.6 seconds', 'ಪ್ರತಿ ೨.೬ ಸೆಕೆಂಡಿಗೆ ನವೀಕರಣ', 'हर 2.6 सेकंड में अपडेट')}
            </div>
          </section>
        </div>

        <section className="mt-5 rounded-[28px] border border-border bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950">
          <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-serif text-2xl">{t('Field Intelligence', 'ಕ್ಷೇತ್ರ ಬುದ್ಧಿಮತ್ತೆ', 'फील्ड इंटेलिजेंस')}</h2>
              <p className="text-xs text-stone">
                {t('Combined moisture, humidity and temperature risk signals', 'ತೇವಾಂಶ, ಆರ್ದ್ರತೆ ಮತ್ತು ತಾಪಮಾನ ಅಪಾಯ ಸೂಚನೆಗಳು', 'नमी, आर्द्रता और तापमान आधारित जोखिम संकेत')}
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-bold text-stone dark:bg-stone-900">
              <Radio className="h-3.5 w-3.5 text-emerald-600" />
              {t('Demo hardware stream', 'ಡೆಮೊ ಹಾರ್ಡ್‌ವೇರ್ ಸ್ಟ್ರೀಮ್', 'डेमो हार्डवेयर स्ट्रीम')}
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-4">
            <div className="rounded-3xl border border-border bg-cream p-4 dark:bg-stone-900">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone">{t('Disease Risk', 'ರೋಗ ಅಪಾಯ', 'रोग जोखिम')}</p>
              <p className="mt-2 text-3xl font-black">{sensors.humidity > 72 && sensors.soilTemp > 24 ? t('Medium', 'ಮಧ್ಯಮ', 'मध्यम') : t('Low', 'ಕಡಿಮೆ', 'कम')}</p>
              <p className="mt-1 text-xs font-semibold text-stone">{t('Humidity-driven leaf disease watch', 'ಆರ್ದ್ರತೆ ಆಧಾರಿತ ಎಲೆ ರೋಗ ಗಮನ', 'आर्द्रता आधारित पत्ती रोग निगरानी')}</p>
            </div>
            <div className="rounded-3xl border border-border bg-cream p-4 dark:bg-stone-900">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone">{t('Pump Window', 'ಪಂಪ್ ಸಮಯ', 'पंप समय')}</p>
              <p className="mt-2 text-3xl font-black">{irrigationNeed ? '18:30' : '--'}</p>
              <p className="mt-1 text-xs font-semibold text-stone">{irrigationNeed ? t('Short cycle advised', 'ಚಿಕ್ಕ ಚಕ್ರ ಸಲಹೆ', 'छोटा चक्र सलाह') : t('No cycle needed', 'ಚಕ್ರ ಅಗತ್ಯವಿಲ್ಲ', 'चक्र जरूरी नहीं')}</p>
            </div>
            <div className="rounded-3xl border border-border bg-cream p-4 dark:bg-stone-900">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone">{t('Crop Stage', 'ಬೆಳೆ ಹಂತ', 'फसल चरण')}</p>
              <p className="mt-2 text-3xl font-black">{t('Tillering', 'ಕವಲು ಹಂತ', 'टिलरिंग')}</p>
              <p className="mt-1 text-xs font-semibold text-stone">{t('Ragi demo profile', 'ರಾಗಿ ಡೆಮೊ ಪ್ರೊಫೈಲ್', 'रागी डेमो प्रोफाइल')}</p>
            </div>
            <div className="rounded-3xl border border-border bg-cream p-4 dark:bg-stone-900">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone">{t('Next Lab Check', 'ಮುಂದಿನ ಲ್ಯಾಬ್ ಪರೀಕ್ಷೆ', 'अगली लैब जांच')}</p>
              <p className="mt-2 text-3xl font-black">7 {t('days', 'ದಿನ', 'दिन')}</p>
              <p className="mt-1 text-xs font-semibold text-stone">{t('Soil NPK validation', 'ಮಣ್ಣು NPK ದೃಢೀಕರಣ', 'मिट्टी NPK सत्यापन')}</p>
            </div>
          </div>

          <div className="mt-5 h-52 rounded-3xl bg-gradient-to-b from-stone-50 to-white p-3 dark:from-stone-900 dark:to-stone-950">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history.map(point => ({
                ...point,
                diseaseRisk: Math.round(clamp((point.humidity * 0.45) + (point.soilMoisture * 0.35) + ((point.airTemp - 20) * 1.2), 0, 100)),
                waterStress: Math.round(clamp(85 - point.soilMoisture + point.airTemp * 0.4, 0, 100)),
              }))}>
                <defs>
                  <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#78716c' }} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis tick={{ fontSize: 10, fill: '#78716c' }} tickLine={false} axisLine={false} width={28} unit="%" />
                <Tooltip contentStyle={{ borderRadius: 16, border: '1px solid #e7e5e4' }} />
                <Area type="monotone" dataKey="diseaseRisk" name={t('Disease risk', 'ರೋಗ ಅಪಾಯ', 'रोग जोखिम')} stroke="#ef4444" fill="url(#riskFill)" strokeWidth={2.5} dot={false} />
                <Area type="monotone" dataKey="waterStress" name={t('Water stress', 'ನೀರಿನ ಒತ್ತಡ', 'जल तनाव')} stroke="#2563eb" fill="url(#waterFill)" strokeWidth={2.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
