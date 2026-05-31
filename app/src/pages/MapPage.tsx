import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState, useMemo } from 'react';
import { MapPin, TrendingUp, TrendingDown, BarChart3, ArrowUpRight, ArrowDownRight, Minus, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';

// Fix default leaflet icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ─── Types ──────────────────────────────────────────────────
interface CommodityDef {
  id: string;
  name: string;
  nameKn: string;
  nameHi: string;
  emoji: string;
  color: string;
}

interface MandiEntry {
  id: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  type: 'major' | 'regional';
  arrivals: number;
  p: Record<string, [number, number]>; // commodityId → [price ₹/qtl, change%]
}

// ─── Commodity Definitions ──────────────────────────────────
const COMMODITIES: CommodityDef[] = [
  { id: 'paddy',     name: 'Paddy',     nameKn: 'ಭತ್ತ',     nameHi: 'धान',      emoji: '🌾', color: '#22c55e' },
  { id: 'wheat',     name: 'Wheat',     nameKn: 'ಗೋಧಿ',     nameHi: 'गेहूं',     emoji: '🌾', color: '#eab308' },
  { id: 'maize',     name: 'Maize',     nameKn: 'ಮೆಕ್ಕೆಜೋಳ', nameHi: 'मक्का',     emoji: '🌽', color: '#f59e0b' },
  { id: 'ragi',      name: 'Ragi',      nameKn: 'ರಾಗಿ',      nameHi: 'रागी',      emoji: '🫘', color: '#854d0e' },
  { id: 'soybean',   name: 'Soybean',   nameKn: 'ಸೋಯಾಬೀನ್',  nameHi: 'सोयाबीन',   emoji: '🫘', color: '#65a30d' },
  { id: 'cotton',    name: 'Cotton',    nameKn: 'ಹತ್ತಿ',     nameHi: 'कपास',      emoji: '☁️', color: '#64748b' },
  { id: 'onion',     name: 'Onion',     nameKn: 'ಈರುಳ್ಳಿ',    nameHi: 'प्याज',      emoji: '🧅', color: '#dc2626' },
  { id: 'tomato',    name: 'Tomato',    nameKn: 'ಟೊಮೆಟೊ',    nameHi: 'टमाटर',     emoji: '🍅', color: '#ef4444' },
  { id: 'potato',    name: 'Potato',    nameKn: 'ಆಲೂಗಡ್ಡೆ',   nameHi: 'आलू',       emoji: '🥔', color: '#a16207' },
  { id: 'chilli',    name: 'Chilli',    nameKn: 'ಮೆಣಸಿನಕಾಯಿ', nameHi: 'मिर्च',      emoji: '🌶️', color: '#b91c1c' },
  { id: 'turmeric',  name: 'Turmeric',  nameKn: 'ಅರಿಶಿನ',    nameHi: 'हल्दी',      emoji: '🟡', color: '#ca8a04' },
  { id: 'sugarcane', name: 'Sugarcane', nameKn: 'ಕಬ್ಬು',     nameHi: 'गन्ना',      emoji: '🎋', color: '#16a34a' },
];

const STATE_TRANSLATIONS: Record<string, string> = {
  'All': 'ಭಾರತದಾದ್ಯಂತ',
  'Delhi NCR': 'ದೆಹಲಿ ಎನ್‌ಸಿಆರ್',
  'Maharashtra': 'ಮಹಾರಾಷ್ಟ್ರ',
  'Gujarat': 'ಗುಜರಾತ್',
  'Madhya Pradesh': 'ಮಧ್ಯ ಪ್ರದೇಶ',
  'Andhra Pradesh': 'ಆಂಧ್ರ ಪ್ರದೇಶ',
  'Karnataka': 'ಕರ್ನಾಟಕ',
  'Tamil Nadu': 'ತಮಿಳುನಾಡು',
  'Telangana': 'ತೆಲಂಗಾಣ',
  'Punjab': 'ಪಂಜಾಬ್',
  'Rajasthan': 'ರಾಜಸ್ಥಾನ',
  'West Bengal': 'ಪಶ್ಚಿಮ ಬಂಗಾಳ',
  'Bihar': 'ಬಿಹಾರ',
  'Chhattisgarh': 'ಛತ್ತೀಸ್‌ಗಢ',
};

const MANDI_TRANSLATIONS: Record<string, string> = {
  'Azadpur Mandi': 'ಆಜಾದ್‌ಪುರ ಮಂಡಿ',
  'Vashi APMC': 'ವಾಶಿ ಎಪಿಎಂಸಿ',
  'Lasalgaon APMC': 'ಲಾಸಲಗಾಂವ್ ಎಪಿಎಂಸಿ',
  'Rajkot APMC': 'ರಾಜಕೋಟ್ ಎಪಿಎಂಸಿ',
  'Indore APMC': 'ಇಂದೋರ್ ಎಪಿಎಂಸಿ',
  'Guntur APMC': 'ಗುಂಟೂರು ಎಪಿಎಂಸಿ',
  'Mandya APMC': 'ಮಂಡ್ಯ ಎಪಿಎಂಸಿ',
  'Hubli APMC': 'ಹುಬ್ಬಳ್ಳಿ ಎಪಿಎಂಸಿ',
  'Bangalore APMC': 'ಬೆಂಗಳೂರು ಎಪಿಎಂಸಿ',
  'Erode APMC': 'ಈರೋಡ್ ಎಪಿಎಂಸಿ',
  'Hyderabad APMC': 'ಹೈದರಾಬಾದ್ ಎಪಿಎಂಸಿ',
  'Ludhiana APMC': 'ಲುಧಿಯಾನ ಎಪಿಎಂಸಿ',
  'Jaipur APMC': 'ಜೈಪುರ ಎಪಿಎಂಸಿ',
  'Kolkata APMC': 'ಕೋಲ್ಕತಾ ಎಪಿಎಂಸಿ',
  'Patna APMC': 'ಪಟ್ನಾ ಎಪಿಎಂಸಿ',
  'Raipur APMC': 'ರಾಯ್‌ಪುರ ಎಪಿಎಂಸಿ',
};

const STATE_TRANSLATIONS_HI: Record<string, string> = {
  'All': 'पूरे भारत',
  'Delhi NCR': 'दिल्ली NCR',
  'Maharashtra': 'महाराष्ट्र',
  'Gujarat': 'गुजरात',
  'Madhya Pradesh': 'मध्य प्रदेश',
  'Andhra Pradesh': 'आंध्र प्रदेश',
  'Karnataka': 'कर्नाटक',
  'Tamil Nadu': 'तमिलनाडु',
  'Telangana': 'तेलंगाना',
  'Punjab': 'पंजाब',
  'Rajasthan': 'राजस्थान',
  'West Bengal': 'पश्चिम बंगाल',
  'Bihar': 'बिहार',
  'Chhattisgarh': 'छत्तीसगढ़',
};

const MANDI_TRANSLATIONS_HI: Record<string, string> = {
  'Azadpur Mandi': 'आजादपुर मंडी',
  'Vashi APMC': 'वाशी APMC',
  'Lasalgaon APMC': 'लासलगांव APMC',
  'Rajkot APMC': 'राजकोट APMC',
  'Indore APMC': 'इंदौर APMC',
  'Guntur APMC': 'गुंटूर APMC',
  'Mandya APMC': 'मंड्या APMC',
  'Hubli APMC': 'हुबली APMC',
  'Bangalore APMC': 'बेंगलुरु APMC',
  'Erode APMC': 'ईरोड APMC',
  'Hyderabad APMC': 'हैदराबाद APMC',
  'Ludhiana APMC': 'लुधियाना APMC',
  'Jaipur APMC': 'जयपुर APMC',
  'Kolkata APMC': 'कोलकाता APMC',
  'Patna APMC': 'पटना APMC',
  'Raipur APMC': 'रायपुर APMC',
};

// ─── All-India Mandi Data ───────────────────────────────────
const MANDI_DATA: MandiEntry[] = [
  {
    id: 'm01', name: 'Azadpur Mandi', state: 'Delhi NCR',
    lat: 28.72, lng: 77.17, type: 'major', arrivals: 45200,
    p: { wheat: [2520, 2.1], paddy: [2680, 3.2], onion: [1850, -4.5], potato: [1120, 1.2], tomato: [2200, 8.5], maize: [2100, -0.8] },
  },
  {
    id: 'm02', name: 'Vashi APMC', state: 'Maharashtra',
    lat: 19.08, lng: 73.00, type: 'major', arrivals: 38500,
    p: { onion: [1680, -3.2], potato: [980, 0.8], tomato: [1950, 6.2], cotton: [7020, 2.5], soybean: [4650, 1.8] },
  },
  {
    id: 'm03', name: 'Lasalgaon APMC', state: 'Maharashtra',
    lat: 20.14, lng: 74.23, type: 'regional', arrivals: 22100,
    p: { onion: [1420, -6.8], tomato: [1800, 5.1], potato: [920, -0.5] },
  },
  {
    id: 'm04', name: 'Rajkot APMC', state: 'Gujarat',
    lat: 22.30, lng: 70.80, type: 'major', arrivals: 28900,
    p: { cotton: [7200, 3.8], wheat: [2380, 1.5], maize: [1880, -1.2], onion: [1750, -2.8] },
  },
  {
    id: 'm05', name: 'Indore APMC', state: 'Madhya Pradesh',
    lat: 22.72, lng: 75.86, type: 'major', arrivals: 35600,
    p: { soybean: [4800, 4.2], wheat: [2450, 1.8], maize: [1920, 0.5], chilli: [12500, 2.8] },
  },
  {
    id: 'm06', name: 'Guntur APMC', state: 'Andhra Pradesh',
    lat: 16.31, lng: 80.44, type: 'major', arrivals: 31200,
    p: { chilli: [13500, 5.2], cotton: [6850, -1.5], paddy: [2350, 2.8], turmeric: [8200, 3.5] },
  },
  {
    id: 'm07', name: 'Mandya APMC', state: 'Karnataka',
    lat: 12.52, lng: 76.90, type: 'regional', arrivals: 18400,
    p: { paddy: [2450, 4.2], ragi: [3200, 6.5], sugarcane: [310, 1.8], maize: [1950, 0.8] },
  },
  {
    id: 'm08', name: 'Hubli APMC', state: 'Karnataka',
    lat: 15.36, lng: 75.12, type: 'major', arrivals: 26800,
    p: { cotton: [6950, 2.2], maize: [1980, 1.5], chilli: [11800, -2.1], onion: [1620, -3.5] },
  },
  {
    id: 'm09', name: 'Bangalore APMC', state: 'Karnataka',
    lat: 12.97, lng: 77.59, type: 'major', arrivals: 42000,
    p: { ragi: [3350, 5.8], paddy: [2520, 3.5], tomato: [2100, 7.2], onion: [1780, -2.5], potato: [1050, 0.5] },
  },
  {
    id: 'm10', name: 'Erode APMC', state: 'Tamil Nadu',
    lat: 11.34, lng: 77.72, type: 'major', arrivals: 21500,
    p: { turmeric: [9200, 7.8], cotton: [6780, -0.8], maize: [1850, -1.5] },
  },
  {
    id: 'm11', name: 'Hyderabad APMC', state: 'Telangana',
    lat: 17.39, lng: 78.49, type: 'major', arrivals: 33400,
    p: { paddy: [2380, 2.5], chilli: [12800, 3.8], cotton: [6920, 1.2], maize: [2020, 0.8] },
  },
  {
    id: 'm12', name: 'Ludhiana APMC', state: 'Punjab',
    lat: 30.90, lng: 75.86, type: 'major', arrivals: 41200,
    p: { wheat: [2580, 2.8], paddy: [2720, 3.5], maize: [2050, 1.2], potato: [1080, -0.5] },
  },
  {
    id: 'm13', name: 'Jaipur APMC', state: 'Rajasthan',
    lat: 26.91, lng: 75.79, type: 'major', arrivals: 29800,
    p: { wheat: [2480, 1.5], onion: [1920, -5.2], chilli: [11500, -1.8], maize: [1900, 0.2] },
  },
  {
    id: 'm14', name: 'Kolkata APMC', state: 'West Bengal',
    lat: 22.57, lng: 88.36, type: 'major', arrivals: 36700,
    p: { paddy: [2550, 2.8], potato: [850, -2.5], onion: [1720, -3.8], wheat: [2420, 1.5] },
  },
  {
    id: 'm15', name: 'Patna APMC', state: 'Bihar',
    lat: 25.62, lng: 85.12, type: 'regional', arrivals: 19800,
    p: { paddy: [2280, 1.8], wheat: [2350, 1.2], potato: [780, -3.2], maize: [1820, -0.8] },
  },
  {
    id: 'm16', name: 'Raipur APMC', state: 'Chhattisgarh',
    lat: 21.25, lng: 81.63, type: 'regional', arrivals: 16500,
    p: { paddy: [2320, 2.2], soybean: [4550, 3.5], maize: [1880, 0.5] },
  },
];

const ALL_STATES = ['All', ...Array.from(new Set(MANDI_DATA.map(m => m.state))).sort()];

// ─── Helpers ────────────────────────────────────────────────
function generateHistory(base: number, pct: number, seed: number): number[] {
  const start = Math.round(base / (1 + pct / 100));
  return Array.from({ length: 7 }, (_, i) => {
    const progress = i / 6;
    const noise = Math.sin(seed + i * 2.3) * base * 0.008;
    return Math.round(start + (base - start) * progress + noise);
  });
}

function formatPrice(n: number): string {
  return '₹' + n.toLocaleString('en-IN');
}

function formatVolume(n: number): string {
  if (n >= 100000) return (n / 100000).toFixed(1) + 'L';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}

// ─── Sparkline SVG Component ────────────────────────────────
function Sparkline({ data, positive = true, w = 64, h = 24 }: {
  data: number[]; positive?: boolean; w?: number; h?: number;
}) {
  const mn = Math.min(...data), mx = Math.max(...data), rng = mx - mn || 1;
  const pts = data.map((v, i) =>
    `${(i / (data.length - 1)) * w},${h - 2 - ((v - mn) / rng) * (h - 4)}`
  ).join(' ');
  const color = positive ? '#10b981' : '#ef4444';
  return (
    <svg width={w} height={h} className="flex-shrink-0">
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={color} opacity={0.12} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Glassmorphic Price Marker ──────────────────────────────
function createPriceMarker(price: number, change: number) {
  const isUp = change > 0;
  const isDown = change < 0;
  const changeColor = isUp ? '#10b981' : isDown ? '#ef4444' : '#f59e0b';
  const arrow = isUp ? '▲' : isDown ? '▼' : '•';
  const glow = isUp ? 'rgba(16,185,129,0.15)' : isDown ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)';

  return L.divIcon({
    className: '',
    html: `<div style="
      position:relative;
      background:rgba(255,255,255,0.93);
      backdrop-filter:blur(16px);
      -webkit-backdrop-filter:blur(16px);
      border-radius:14px;
      padding:7px 14px;
      box-shadow:0 8px 32px rgba(0,0,0,0.12),0 0 0 1px rgba(0,0,0,0.04),0 0 20px ${glow};
      white-space:nowrap;
      min-width:72px;
      text-align:center;
      cursor:pointer;
      transition:transform 0.2s;
    ">
      <div style="font-size:14px;font-weight:800;color:#1c1917;letter-spacing:-0.5px;line-height:1.2;">
        ₹${price.toLocaleString('en-IN')}
      </div>
      <div style="font-size:10px;font-weight:700;color:${changeColor};margin-top:2px;letter-spacing:0.3px;">
        ${arrow} ${Math.abs(change).toFixed(1)}%
      </div>
      <div style="
        position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);
        width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;
        border-top:6px solid rgba(255,255,255,0.93);
      "></div>
      <div style="
        position:absolute;top:-3px;right:-3px;
        width:8px;height:8px;background:${changeColor};
        border-radius:50%;border:2px solid white;
        box-shadow:0 0 8px ${changeColor};
      "></div>
    </div>`,
    iconAnchor: [45, 62],
    popupAnchor: [0, -62],
  });
}

// ─── Map Auto-Bounds ────────────────────────────────────────
function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [50, 50], maxZoom: 12 });
    } else if (points.length === 1) {
      map.setView(points[0], 10);
    }
  }, [points, map]);
  return null;
}

// ─── Main Page Component ────────────────────────────────────
export default function MapPage() {
  const { lang } = useApp();
  const translateState = (name: string) => lang === 'kn' ? (STATE_TRANSLATIONS[name] || name) : lang === 'hi' ? (STATE_TRANSLATIONS_HI[name] || name) : name;
  const translateMandi = (name: string) => lang === 'kn' ? (MANDI_TRANSLATIONS[name] || name) : lang === 'hi' ? (MANDI_TRANSLATIONS_HI[name] || name) : name;
  const translateCommodity = (commodity?: CommodityDef) => lang === 'kn' ? commodity?.nameKn : lang === 'hi' ? commodity?.nameHi : commodity?.name;

  const [activeCommodity, setActiveCommodity] = useState('paddy');
  const [activeState, setActiveState] = useState('All');
  const [selectedMandi, setSelectedMandi] = useState<MandiEntry | null>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMapReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  // Filtered mandis: must have the selected commodity & match state filter
  const filtered = useMemo(() => {
    let list = MANDI_DATA.filter(m => m.p[activeCommodity]);
    if (activeState !== 'All') list = list.filter(m => m.state === activeState);
    return list;
  }, [activeCommodity, activeState]);

  const activeCom = COMMODITIES.find(c => c.id === activeCommodity)!;

  // Stats for the selected commodity
  const stats = useMemo(() => {
    if (!filtered.length) return null;
    const items = filtered.map(m => ({
      mandi: m,
      price: m.p[activeCommodity][0],
      change: m.p[activeCommodity][1],
    }));
    items.sort((a, b) => b.price - a.price);
    const highest = items[0];
    const lowest = items[items.length - 1];
    const topGainer = [...items].sort((a, b) => b.change - a.change)[0];
    const totalVol = filtered.reduce((s, m) => s + m.arrivals, 0);
    const avgPrice = Math.round(items.reduce((s, p) => s + p.price, 0) / items.length);
    return { highest, lowest, topGainer, totalVol, avgPrice };
  }, [filtered, activeCommodity]);

  // Top gainers & losers across ALL commodities
  const { gainers, losers } = useMemo(() => {
    const all = MANDI_DATA.flatMap(m =>
      Object.entries(m.p).map(([cid, [price, change]]) => ({
        mandiName: m.name, state: m.state,
        commodity: COMMODITIES.find(c => c.id === cid)!,
        price, change,
      }))
    );
    const sorted = [...all].sort((a, b) => b.change - a.change);
    return { gainers: sorted.slice(0, 5), losers: sorted.slice(-5).reverse() };
  }, []);

  // Ticker items: first 2 commodities from each mandi
  const tickerItems = useMemo(() =>
    MANDI_DATA.flatMap(m =>
      Object.entries(m.p).slice(0, 2).map(([cid, [price, change]]) => ({
        mandiName: m.name,
        commodity: COMMODITIES.find(c => c.id === cid)!,
        price, change,
      }))
    ), []);

  return (
    <div className="min-h-screen bg-[#fafaf8] pt-[72px]">

      {/* ════════════════ LIVE PRICE TICKER ════════════════ */}
      <div className="bg-[#0f0f0f] text-white overflow-hidden py-2.5 relative z-10">
        <div className="flex items-center gap-1.5 absolute left-0 top-0 bottom-0 z-10 pl-4 pr-6"
          style={{ background: 'linear-gradient(90deg, #0f0f0f 85%, transparent)' }}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <span className="text-[10px] font-bold tracking-[0.2em] text-red-400 uppercase">
            {lang === 'kn' ? 'ಲೈವ್' : lang === 'hi' ? 'लाइव' : 'Live'}
          </span>
        </div>
        <div className="animate-ticker flex whitespace-nowrap pl-24" style={{ width: 'max-content' }}>
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div key={i} className="inline-flex items-center gap-2 mx-5 text-xs">
              <span className="text-white/35 font-medium">{translateMandi(item.mandiName)}</span>
              <span className="text-white/70 font-semibold">{item.commodity?.emoji} {translateCommodity(item.commodity)}</span>
              <span className="font-bold text-white">₹{item.price.toLocaleString('en-IN')}</span>
              <span className={`font-bold ${item.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {item.change >= 0 ? '↑' : '↓'}{Math.abs(item.change).toFixed(1)}%
              </span>
              <span className="text-white/10 mx-2">│</span>
            </div>
          ))}
        </div>
      </div>

      {/* ════════════════ HEADER + FILTERS ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pt-8 pb-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-serif text-3xl md:text-4xl text-charcoal tracking-tight">
                {lang === 'kn' ? 'ಲೈವ್ ಮಂಡಿ ಬೆಲೆಗಳು' : lang === 'hi' ? 'लाइव मंडी भाव' : 'Live Mandi Prices'}
              </h1>
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-full">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                  {lang === 'kn' ? 'ಲೈವ್' : lang === 'hi' ? 'लाइव' : 'Live'}
                </span>
              </span>
            </div>
            <p className="text-stone text-sm">
              {lang === 'kn' ? (
                <>ಭಾರತದ <strong className="text-charcoal">{MANDI_DATA.length} ಮಂಡಿಗಳಲ್ಲಿ</strong> ನೈಜ-ಸಮಯದ ಎಪಿಎಂಸಿ ಸರಕು ಬೆಲೆಗಳು</>
              ) : lang === 'hi' ? (
                <>भारत की <strong className="text-charcoal">{MANDI_DATA.length} मंडियों</strong> में रियल-टाइम APMC फसल भाव</>
              ) : (
                <>Real-time APMC commodity prices across <strong className="text-charcoal">{MANDI_DATA.length} mandis</strong> in India</>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <select
                value={activeState}
                onChange={e => { setActiveState(e.target.value); setSelectedMandi(null); }}
                className="appearance-none pl-4 pr-9 py-2 text-sm bg-white border border-border rounded-xl text-charcoal outline-none focus:border-charcoal transition-colors cursor-pointer font-medium"
              >
                {ALL_STATES.map(s => (
                  <option key={s} value={s}>{s === 'All' ? (lang === 'kn' ? '🇮🇳  ಭಾರತದಾದ್ಯಂತ' : lang === 'hi' ? '🇮🇳  पूरा भारत' : '🇮🇳  All India') : translateState(s)}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-stone absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <span className="text-xs text-stone/60 hidden sm:inline">
              {lang === 'kn' ? 'ನವೀಕರಿಸಲಾಗಿದೆ' : lang === 'hi' ? 'अपडेट' : 'Updated'} {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST
            </span>
          </div>
        </div>

        {/* Commodity Pills */}
        <div className="flex flex-wrap gap-2">
          {COMMODITIES.map(c => {
            const isActive = activeCommodity === c.id;
            const hasData = MANDI_DATA.some(m => m.p[c.id]);
            return (
              <button
                key={c.id}
                onClick={() => { setActiveCommodity(c.id); setSelectedMandi(null); }}
                disabled={!hasData}
                className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 ${
                  isActive
                    ? 'bg-charcoal text-white border-charcoal shadow-lg shadow-charcoal/20 scale-[1.04]'
                    : hasData
                      ? 'bg-white text-charcoal border-border hover:border-charcoal/40 hover:shadow-sm hover:scale-[1.02]'
                      : 'bg-stone-50 text-stone/30 border-border/40 cursor-not-allowed'
                }`}
              >
                <span className="mr-1">{c.emoji}</span>{translateCommodity(c)}
              </button>
            );
          })}
        </div>
      </div>

      {/* ════════════════ MAP + SIDEBAR ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2 rounded-2xl overflow-hidden shadow-xl border border-border/50 bg-stone-100 relative" style={{ height: 560 }}>
            {/* Floating badge */}
            <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur-md border border-border rounded-xl px-4 py-2.5 shadow-lg">
              <div className="flex items-center gap-2">
                <span className="text-lg">{activeCom.emoji}</span>
                <div>
                  <p className="text-xs font-bold text-charcoal">
                    {lang === 'kn' ? `${activeCom.nameKn} ಬೆಲೆಗಳು` : lang === 'hi' ? `${activeCom.nameHi} भाव` : `${activeCom.name} Prices`}
                  </p>
                  <p className="text-[10px] text-stone">
                    {lang === 'kn' ? `${filtered.length} ಮಂಡಿಗಳಲ್ಲಿ ವ್ಯಾಪಾರ` : lang === 'hi' ? `${filtered.length} मंडियों में कारोबार` : `${filtered.length} mandis trading`}
                  </p>
                </div>
              </div>
            </div>

            {!mapReady ? (
              <div className="flex items-center justify-center h-full bg-cream">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin w-8 h-8 border-2 border-charcoal border-t-transparent rounded-full" />
                  <span className="text-xs text-stone">
                    {lang === 'kn' ? 'ನಕ್ಷೆಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : lang === 'hi' ? 'मैप लोड हो रहा है...' : 'Loading map...'}
                  </span>
                </div>
              </div>
            ) : (
              <MapContainer center={[22.5, 82.0]} zoom={5} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://openstreetmap.org">OSM</a> &copy; <a href="https://carto.com">CARTO</a>'
                />
                <FitBounds points={filtered.map(m => [m.lat, m.lng] as [number, number])} />
                {filtered.map(m => {
                  const [price, change] = m.p[activeCommodity];
                  return (
                    <Marker
                      key={m.id}
                      position={[m.lat, m.lng]}
                      icon={createPriceMarker(price, change)}
                      eventHandlers={{ click: () => setSelectedMandi(m) }}
                    >
                      <Popup>
                        <div className="min-w-[220px] p-1">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-bold text-sm text-gray-900">{translateMandi(m.name)}</p>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                              m.type === 'major' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {m.type === 'major' 
                                ? (lang === 'kn' ? 'ಮುಖ್ಯ ಮಂಡಿ' : lang === 'hi' ? 'मुख्य मंडी' : 'major')
                                : (lang === 'kn' ? 'ಪ್ರಾದೇಶಿಕ' : lang === 'hi' ? 'क्षेत्रीय' : 'regional')}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 mb-2">
                            {translateState(m.state)} · {formatVolume(m.arrivals)} {lang === 'kn' ? 'ಕ್ವಿಂಟಾಲ್ ಆವಕಗಳು' : lang === 'hi' ? 'क्विंटल आवक' : 'qtl arrivals'}
                          </p>
                          <div className="space-y-1">
                            {Object.entries(m.p).map(([cid, [p, ch]]) => {
                              const com = COMMODITIES.find(c => c.id === cid);
                              return (
                                <div key={cid} className="flex items-center justify-between py-1 border-t border-gray-100">
                                  <span className="text-[11px] text-gray-600">{com?.emoji} {translateCommodity(com)}</span>
                                  <span className="text-[11px] font-bold text-gray-900">
                                    ₹{p.toLocaleString('en-IN')}
                                    <span className={`ml-1.5 text-[10px] ${ch >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                      {ch >= 0 ? '↑' : '↓'}{Math.abs(ch).toFixed(1)}%
                                    </span>
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            )}
          </div>

          {/* Sidebar */}
          <div className="overflow-y-auto" style={{ maxHeight: 560 }}>
            {!selectedMandi ? (
              <div className="bg-white rounded-2xl border border-border p-8 h-full min-h-[300px] flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-stone-50 flex items-center justify-center mb-4">
                  <MapPin className="w-7 h-7 text-stone/30" />
                </div>
                <p className="font-serif text-lg text-charcoal mb-1">
                  {lang === 'kn' ? 'ಮಂಡಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ' : lang === 'hi' ? 'मंडी चुनें' : 'Select a Mandi'}
                </p>
                <p className="text-xs text-stone max-w-[220px] leading-relaxed">
                  {lang === 'kn'
                    ? 'ವಿವರವಾದ ಸರಕು ಬೆಲೆಗಳು, ಪ್ರವೃತ್ತಿಗಳು ಮತ್ತು ಪ್ರಮಾಣದ ಡೇಟಾವನ್ನು ವೀಕ್ಷಿಸಲು ನಕ್ಷೆಯಲ್ಲಿ ಯಾವುದೇ ಬೆಲೆ ಗುರುತು ಕ್ಲಿಕ್ ಮಾಡಿ'
                    : lang === 'hi'
                    ? 'विस्तृत फसल भाव, रुझान और आवक डेटा देखने के लिए मैप पर किसी भी भाव मार्कर पर क्लिक करें'
                    : 'Click any price marker on the map to view detailed commodity prices, trends, and volume data'}
                </p>
                {/* Quick list */}
                <div className="mt-6 w-full space-y-2">
                  <p className="text-[10px] font-bold text-stone uppercase tracking-wider text-left">
                    {lang === 'kn' ? 'ತ್ವರಿತ ಆಯ್ಕೆ' : lang === 'hi' ? 'त्वरित चयन' : 'Quick Select'}
                  </p>
                  {filtered.slice(0, 4).map((m, i) => {
                    const [price, change] = m.p[activeCommodity];
                    return (
                      <motion.button
                        key={m.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => setSelectedMandi(m)}
                        className="w-full flex items-center justify-between p-3 rounded-xl border border-border bg-stone-50/50 hover:bg-white hover:shadow-sm transition-all text-left"
                      >
                        <div>
                          <p className="text-xs font-semibold text-charcoal">{translateMandi(m.name)}</p>
                          <p className="text-[10px] text-stone">{translateState(m.state)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-charcoal">{formatPrice(price)}</p>
                          <p className={`text-[10px] font-bold ${change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {change >= 0 ? '↑' : '↓'}{Math.abs(change).toFixed(1)}%
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <motion.div
                key={selectedMandi.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm"
              >
                {/* Mandi Header */}
                <div className="p-5 bg-gradient-to-br from-charcoal via-charcoal to-charcoal/85 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                  <div className="relative">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-serif text-lg text-white font-bold leading-tight">{translateMandi(selectedMandi.name)}</h3>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        selectedMandi.type === 'major'
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                          : 'bg-white/10 text-white/60 border border-white/10'
                      }`}>
                        {selectedMandi.type === 'major' 
                          ? (lang === 'kn' ? 'ಮುಖ್ಯ ಮಂಡಿ' : lang === 'hi' ? 'मुख्य मंडी' : 'major')
                          : (lang === 'kn' ? 'ಪ್ರಾದೇಶಿಕ' : lang === 'hi' ? 'क्षेत्रीय' : 'regional')}
                      </span>
                    </div>
                    <p className="text-white/50 text-xs mb-3">{translateState(selectedMandi.state)}</p>
                    <div className="flex gap-6">
                      <div>
                        <p className="text-white/35 text-[10px] uppercase tracking-wider font-medium">
                          {lang === 'kn' ? 'ಆವಕಗಳು' : lang === 'hi' ? 'आवक' : 'Arrivals'}
                        </p>
                        <p className="text-white font-bold text-sm mt-0.5">
                          {formatVolume(selectedMandi.arrivals)} {lang === 'kn' ? 'ಕ್ವಿಂಟಾಲ್' : lang === 'hi' ? 'क्विंटल' : 'qtl'}
                        </p>
                      </div>
                      <div>
                        <p className="text-white/35 text-[10px] uppercase tracking-wider font-medium">
                          {lang === 'kn' ? 'ಸರಕುಗಳು' : lang === 'hi' ? 'फसलें' : 'Commodities'}
                        </p>
                        <p className="text-white font-bold text-sm mt-0.5">
                          {Object.keys(selectedMandi.p).length} {lang === 'kn' ? 'ಸಕ್ರಿಯ' : lang === 'hi' ? 'सक्रिय' : 'active'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Commodity Prices List */}
                <div className="divide-y divide-border">
                  {Object.entries(selectedMandi.p).map(([cid, [price, change]], idx) => {
                    const com = COMMODITIES.find(c => c.id === cid)!;
                    const history = generateHistory(price, change, idx * 17 + price);
                    const isUp = change > 0;
                    return (
                      <motion.div
                        key={cid}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.06 }}
                        className={`p-4 flex items-center gap-3 hover:bg-stone-50/80 transition-colors cursor-default ${
                          cid === activeCommodity ? 'bg-emerald-50/40 border-l-2 border-l-emerald-500' : ''
                        }`}
                      >
                        <span className="text-xl flex-shrink-0">{com.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-charcoal">{translateCommodity(com)}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-lg font-extrabold text-charcoal tracking-tight">{formatPrice(price)}</span>
                            <span className={`text-xs font-bold flex items-center gap-0.5 px-1.5 py-0.5 rounded-md ${
                              isUp ? 'text-emerald-700 bg-emerald-50' : change < 0 ? 'text-rose-700 bg-rose-50' : 'text-amber-700 bg-amber-50'
                            }`}>
                              {isUp ? <ArrowUpRight className="w-3 h-3" /> : change < 0 ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                              {Math.abs(change).toFixed(1)}%
                            </span>
                          </div>
                          <p className="text-[10px] text-stone mt-1">
                            {lang === 'kn' ? 'ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ' : lang === 'hi' ? 'प्रति क्विंटल' : 'per quintal'}
                          </p>
                        </div>
                        <Sparkline data={history} positive={isUp} w={56} h={24} />
                      </motion.div>
                    );
                  })}
                </div>

                {/* Back button */}
                <div className="p-3 border-t border-border">
                  <button
                    onClick={() => setSelectedMandi(null)}
                    className="w-full text-xs text-stone hover:text-charcoal font-medium py-2 rounded-xl hover:bg-stone-50 transition-colors"
                  >
                    {lang === 'kn' ? '← ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಿ' : lang === 'hi' ? '← सूची पर वापस' : '← Back to list'}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════ STATS CARDS ════════════════ */}
      {stats && (
        <div className="max-w-7xl mx-auto px-4 pb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                label: lang === 'kn' ? 'ಗರಿಷ್ಠ ಬೆಲೆ' : lang === 'hi' ? 'सबसे अधिक भाव' : 'Highest Price',
                value: formatPrice(stats.highest.price),
                sub: translateMandi(stats.highest.mandi.name), icon: TrendingUp,
                gradient: 'from-emerald-500/10 via-emerald-500/5 to-transparent',
                iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', border: 'border-emerald-100',
              },
              {
                label: lang === 'kn' ? 'ಕನಿಷ್ಠ ಬೆಲೆ' : lang === 'hi' ? 'सबसे कम भाव' : 'Lowest Price',
                value: formatPrice(stats.lowest.price),
                sub: translateMandi(stats.lowest.mandi.name), icon: TrendingDown,
                gradient: 'from-rose-500/10 via-rose-500/5 to-transparent',
                iconBg: 'bg-rose-100', iconColor: 'text-rose-600', border: 'border-rose-100',
              },
              {
                label: lang === 'kn' ? 'ಹೆಚ್ಚು ಲಾಭದಾಯಕ' : lang === 'hi' ? 'सबसे अधिक बढ़त' : 'Top Gainer',
                value: `+${stats.topGainer.change.toFixed(1)}%`,
                sub: translateMandi(stats.topGainer.mandi.name), icon: ArrowUpRight,
                gradient: 'from-blue-500/10 via-blue-500/5 to-transparent',
                iconBg: 'bg-blue-100', iconColor: 'text-blue-600', border: 'border-blue-100',
              },
              {
                label: lang === 'kn' ? 'ಒಟ್ಟು ಪ್ರಮಾಣ' : lang === 'hi' ? 'कुल मात्रा' : 'Total Volume',
                value: formatVolume(stats.totalVol) + (lang === 'kn' ? ' ಕ್ವಿಂ' : lang === 'hi' ? ' क्विं' : ' qtl'),
                sub: `${lang === 'kn' ? 'ಸರಾಸರಿ' : lang === 'hi' ? 'औसत' : 'Avg'}: ${formatPrice(stats.avgPrice)}/${lang === 'kn' ? 'ಕ್ವಿಂ' : lang === 'hi' ? 'क्विं' : 'qtl'}`, icon: BarChart3,
                gradient: 'from-amber-500/10 via-amber-500/5 to-transparent',
                iconBg: 'bg-amber-100', iconColor: 'text-amber-600', border: 'border-amber-100',
              },
            ].map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, type: 'spring', stiffness: 200 }}
                className={`bg-gradient-to-br ${card.gradient} rounded-2xl border ${card.border} p-5 relative overflow-hidden group hover:shadow-md transition-shadow`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-stone uppercase tracking-wider">{card.label}</span>
                  <div className={`w-8 h-8 rounded-xl ${card.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <card.icon className={`w-4 h-4 ${card.iconColor}`} />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-charcoal tracking-tight">{card.value}</p>
                <p className="text-xs text-stone mt-1">{card.sub}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════ PRICE COMPARISON TABLE ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm">
          <div className="p-5 border-b border-border">
            <h2 className="font-serif text-xl text-charcoal flex items-center gap-2">
              <span className="text-lg">{activeCom.emoji}</span>
              {lang === 'kn' ? (
                <>{activeCom.nameKn} — ಅಖಿಲ ಭಾರತ ಬೆಲೆ ಹೋಲಿಕೆ</>
              ) : (
                <>{lang === 'hi' ? `${activeCom.nameHi} — अखिल भारतीय भाव तुलना` : `${activeCom.name} — All-India Price Comparison`}</>
              )}
            </h2>
            <p className="text-xs text-stone mt-1">
              {lang === 'kn' ? (
                <>{filtered.length} ಮಂಡಿಗಳಲ್ಲಿ ವ್ಯಾಪಾರ · ಗರಿಷ್ಠ ಬೆಲೆಯಿಂದ ವಿಂಗಡಿಸಲಾಗಿದೆ</>
              ) : (
                <>{lang === 'hi' ? `${filtered.length} मंडियों में कारोबार · सबसे अधिक भाव के अनुसार क्रमबद्ध` : `${filtered.length} mandis trading · Sorted by highest price`}</>
              )}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50/80">
                  {(lang === 'kn'
                    ? ['#', 'ಮಂಡಿ', 'ರಾಜ್ಯ', 'ಬೆಲೆ (₹/ಕ್ವಿಂಟಾಲ್)', 'ಬದಲಾವಣೆ', '೭-ದಿನಗಳ ಪ್ರವೃತ್ತಿ', 'ಆವಕಗಳು']
                    : lang === 'hi'
                    ? ['#', 'मंडी', 'राज्य', 'भाव (₹/क्विंटल)', 'बदलाव', '7-दिन रुझान', 'आवक']
                    : ['#', 'Mandi', 'State', 'Price (₹/qtl)', 'Change', '7-Day Trend', 'Arrivals']
                  ).map((h, i) => (
                    <th key={h} className={`px-5 py-3.5 text-[10px] font-bold text-stone uppercase tracking-wider ${
                      i >= 3 ? 'text-right' : 'text-left'
                    } ${i === 5 ? '!text-center' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filtered
                  .sort((a, b) => b.p[activeCommodity][0] - a.p[activeCommodity][0])
                  .map((m, i) => {
                    const [price, change] = m.p[activeCommodity];
                    const history = generateHistory(price, change, i * 13 + price);
                    const isUp = change > 0;
                    const isSelected = selectedMandi?.id === m.id;
                    return (
                      <tr
                        key={m.id}
                        onClick={() => setSelectedMandi(m)}
                        className={`hover:bg-stone-50/80 cursor-pointer transition-colors ${
                          isSelected ? 'bg-emerald-50/40' : ''
                        }`}
                      >
                        <td className="px-5 py-3.5 text-xs text-stone font-medium w-10">{i + 1}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                              m.type === 'major' ? 'bg-amber-400' : 'bg-stone-300'
                            }`} />
                            <span className="text-sm font-semibold text-charcoal">{translateMandi(m.name)}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-stone font-medium">{translateState(m.state)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="text-sm font-extrabold text-charcoal tracking-tight">{formatPrice(price)}</span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-md ${
                            isUp ? 'text-emerald-700 bg-emerald-50' : change < 0 ? 'text-rose-700 bg-rose-50' : 'text-amber-700 bg-amber-50'
                          }`}>
                            {isUp ? '▲' : change < 0 ? '▼' : '•'} {Math.abs(change).toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-center">
                            <Sparkline data={history} positive={isUp} w={56} h={20} />
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right text-xs text-stone font-medium">{formatVolume(m.arrivals)}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ════════════════ TOP GAINERS & LOSERS ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Gainers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm"
          >
            <div className="p-4 border-b border-border flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-serif text-base text-charcoal font-bold">
                  {lang === 'kn' ? 'ಗರಿಷ್ಠ ಬೆಲೆ ಏರಿಕೆ' : lang === 'hi' ? 'शीर्ष बढ़त' : 'Top Gainers'}
                </h3>
                <p className="text-[10px] text-stone">
                  {lang === 'kn' ? 'ಇಂದು ಎಲ್ಲಾ ಸರಕುಗಳಾದ್ಯಂತ' : lang === 'hi' ? 'आज सभी फसलों में' : 'Across all commodities today'}
                </p>
              </div>
            </div>
            <div className="divide-y divide-border/60">
              {gainers.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -15 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center justify-between p-4 hover:bg-emerald-50/30 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                      {item.commodity?.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-charcoal">{translateCommodity(item.commodity)}</p>
                      <p className="text-[11px] text-stone">{translateMandi(item.mandiName)}, {translateState(item.state)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-charcoal">{formatPrice(item.price)}</p>
                    <p className="text-xs font-bold text-emerald-600 flex items-center justify-end gap-0.5">
                      <ArrowUpRight className="w-3 h-3" /> +{item.change.toFixed(1)}%
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Losers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm"
          >
            <div className="p-4 border-b border-border flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-rose-600" />
              </div>
              <div>
                <h3 className="font-serif text-base text-charcoal font-bold">
                  {lang === 'kn' ? 'ಗರಿಷ್ಠ ಬೆಲೆ ಇಳಿಕೆ' : lang === 'hi' ? 'शीर्ष गिरावट' : 'Top Losers'}
                </h3>
                <p className="text-[10px] text-stone">
                  {lang === 'kn' ? 'ಇಂದು ಎಲ್ಲಾ ಸರಕುಗಳಾದ್ಯಂತ' : lang === 'hi' ? 'आज सभी फसलों में' : 'Across all commodities today'}
                </p>
              </div>
            </div>
            <div className="divide-y divide-border/60">
              {losers.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 15 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center justify-between p-4 hover:bg-rose-50/30 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                      {item.commodity?.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-charcoal">{translateCommodity(item.commodity)}</p>
                      <p className="text-[11px] text-stone">{translateMandi(item.mandiName)}, {translateState(item.state)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-charcoal">{formatPrice(item.price)}</p>
                    <p className="text-xs font-bold text-rose-600 flex items-center justify-end gap-0.5">
                      <ArrowDownRight className="w-3 h-3" /> {item.change.toFixed(1)}%
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

    </div>
  );
}
