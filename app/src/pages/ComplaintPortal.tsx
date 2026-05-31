import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  MapPin, Camera, CheckCircle, Loader2, Upload, X, ThumbsUp, 
  Link as LinkIcon, AlertTriangle, HelpCircle, User,
  ShieldAlert, Check, Plus, Search, ChevronRight, ChevronDown, 
  AlertCircle, Phone, Send, Sparkles, Paperclip, Mic
} from 'lucide-react';
import { raiseComplaint, getFeed, upvoteComplaint, askAI } from '../lib/api';
import { useApp } from '../context/AppContext';

// Fix default leaflet icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Ward options for Mandya
const WARDS = [
  'Mandya Taluk',
  'Maddur Taluk',
  'Malavalli Taluk',
  'Srirangapatna Taluk',
  'Pandavapura Taluk',
  'KR Pet Taluk',
  'Nagamangala Taluk',
  'Koppa Hobli',
];

const WARD_KANNADA: Record<string, string> = {
  'Mandya Taluk': 'ಮಂಡ್ಯ ತಾಲೂಕು',
  'Maddur Taluk': 'ಮದ್ದೂರು ತಾಲೂಕು',
  'Malavalli Taluk': 'ಮಳವಳ್ಳಿ ತಾಲೂಕು',
  'Srirangapatna Taluk': 'ಶ್ರೀರಂಗಪಟ್ಟಣ ತಾಲೂಕು',
  'Pandavapura Taluk': 'ಪಾಂಡವಪುರ ತಾಲೂಕು',
  'KR Pet Taluk': 'ಕೆ.ಆರ್. ಪೇಟೆ ತಾಲೂಕು',
  'Nagamangala Taluk': 'ನಾಗಮಂಗಲ ತಾಲೂಕು',
  'Koppa Hobli': 'ಕೊಪ್ಪ ಹೋಬಳಿ',
};

// Categories with emojis
const CATEGORIES = [
  { value: 'paddy', emoji: '🌾', label: 'Paddy', labelKn: 'ಭತ್ತ' },
  { value: 'ragi', emoji: '🌾', label: 'Ragi', labelKn: 'ರಾಗಿ' },
  { value: 'subsidy', emoji: '💰', label: 'Subsidy Scheme', labelKn: 'ಸಬ್ಸಿಡಿ ಯೋಜನೆ' },
  { value: 'mandi', emoji: '⚖️', label: 'Mandi Rates', labelKn: 'ಮಂಡಿ ದರಗಳು' },
  { value: 'weather', emoji: '🌦️', label: 'Weather/Irrigation', labelKn: 'ಹವಾಮಾನ/ನೀರಾವರಿ' },
  { value: 'pest', emoji: '🐛', label: 'Pest/Disease', labelKn: 'ಕೀಟ/ರೋಗ' },
  { value: 'horticulture', emoji: '🍎', label: 'Horticulture', labelKn: 'ತೋಟಗಾರಿಕೆ' },
];

// Severity options
const SEVERITIES = [
  { value: 'Low', label: 'Low', labelKn: 'ಕಡಿಮೆ', desc: 'Minor inconvenience', descKn: 'ಸಣ್ಣ ತೊಂದರೆ' },
  { value: 'Medium', label: 'Medium', labelKn: 'ಮಧ್ಯಮ', desc: 'Affects daily routine', descKn: 'ದೈನಂದಿನ ಕೆಲಸಕ್ಕೆ ತೊಂದರೆ' },
  { value: 'High', label: 'High', labelKn: 'ಹೆಚ್ಚು', desc: 'Safety risk / major issue', descKn: 'ಸುರಕ್ಷತಾ ಅಪಾಯ / ದೊಡ್ಡ ಸಮಸ್ಯೆ' },
  { value: 'Critical', label: 'Critical', labelKn: 'ಗಂಭೀರ', desc: 'Emergency / risk to life', descKn: 'ತುರ್ತು / ಜೀವನಕ್ಕೆ ಅಪಾಯ' },
];

// Mock Warnings for live ticker
const TICKER_WARNINGS = [
  { en: '🌾 Paddy blast disease outbreak reported in Maddur Taluk • Action Advised', kn: '🌾 ಮದ್ದೂರು ತಾಲೂಕಿನಲ್ಲಿ ಭತ್ತದ ಎಲೆ ಕೊಳೆ ರೋಗ ಪತ್ತೆ • ತುರ್ತು ಕ್ರಮ ಅಗತ್ಯ' },
  { en: '🐛 Fall Armyworm warning in Malavalli Taluk • High Urgency', kn: '🐛 ಮಳವಳ್ಳಿ ತಾಲೂಕಿನಲ್ಲಿ ಮುಸುಕಿನ ಜೋಳದ ಕೀಟಬಾಧೆ ಎಚ್ಚರಿಕೆ • ಹೆಚ್ಚು ತುರ್ತು' },
  { en: '🍎 Horti root rot spread in KR Pet Taluk • Resolved by Agri expert', kn: '🍎 ಕೆ.ಆರ್. ಪೇಟೆ ತಾಲೂಕಿನಲ್ಲಿ ತೋಟಗಾರಿಕೆ ಬೆಳೆ ಕೊಳೆ ರೋಗ • ತಜ್ಞರಿಂದ ಪರಿಹಾರ ಪಡೆದಿದೆ' },
  { en: '🌦️ Weather Advisory: Rain expected next 48h in Srirangapatna • Adjust irrigation', kn: '🌦️ ಹವಾಮಾನ ಸೂಚನೆ: ಶ್ರೀರಂಗಪಟ್ಟಣದಲ್ಲಿ ಮುಂದಿನ ೪೮ ಗಂಟೆ ಮಳೆ ಸಾಧ್ಯತೆ • ನೀರಾವರಿ ಹೊಂದಿಸಿ' },
  { en: '💰 Drip irrigation 90% subsidy window closes in Nagamangala on June 15', kn: '💰 ನಾಗಮಂಗಲದಲ್ಲಿ ಹನಿ ನೀರಾವರಿ ಶೇ. ೯೦ ಸಬ್ಸಿಡಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಜೂನ್ ೧೫ ಕೊನೆಯ ದಿನ' },
];

// Map bounds and center for Mandya
const mandyaBounds = L.latLngBounds([12.20, 76.32], [13.06, 77.33]);
const MANDYA_CENTER: [number, number] = [12.5218, 76.8951];

// Helper to style custom circular crop markers
function createCropMarker(category: string, severity: string, upvotes: number) {
  const catObj = CATEGORIES.find(c => c.value === category);
  const emoji = catObj ? catObj.emoji : '🌾';
  
  const sevColors: Record<string, string> = {
    Critical: '#ef4444',
    High: '#f97316',
    Medium: '#eab308',
    Low: '#22c55e',
  };
  const color = sevColors[severity] || '#78716c';
  const glow = severity === 'Critical' ? 'rgba(239,68,68,0.25)' : 'rgba(0,0,0,0.12)';

  return L.divIcon({
    className: '',
    html: `<div style="
      position:relative;
      background:rgba(255,255,255,0.92);
      backdrop-filter:blur(12px);
      -webkit-backdrop-filter:blur(12px);
      border-radius:50%;
      width:42px;
      height:42px;
      display:flex;
      align-items:center;
      justify-content:center;
      box-shadow:0 8px 24px ${glow}, 0 0 0 1px rgba(0,0,0,0.04);
      border:2.5px solid ${color};
      cursor:pointer;
      transition:all 0.2s ease-in-out;
    ">
      <div style="font-size:20px;line-height:1;">${emoji}</div>
      <div style="
        position:absolute;
        top:-5px;
        right:-5px;
        background:${color};
        color:white;
        font-size:9px;
        font-weight:800;
        border-radius:8px;
        padding:1px 4.5px;
        border:1.5px solid white;
        box-shadow:0 2px 5px rgba(0,0,0,0.2);
      ">${upvotes}</div>
    </div>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -22],
  });
}

// Fit bounds wrapper for Leaflet map
function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [50, 50], maxZoom: 12 });
    } else if (points.length === 1) {
      map.setView(points[0], 11);
    }
  }, [points, map]);
  return null;
}

export default function ComplaintPortal() {
  const { lang, darkMode } = useApp();
  const isKannada = lang === 'kn';
  const isHindi = lang === 'hi';
  const chatCopy = {
    welcome: isKannada
      ? 'ರೈತಮಿತ್ರ ಕಿಸಾನ್‌ವಾಣಿ AI ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಸ್ವಾಗತ! ನಾನು ನಿಮಗೆ ಬೆಳೆ ಬೆಲೆಗಳು, ಸಬ್ಸಿಡಿಗಳು ಮತ್ತು ಬೆಳೆ ರೋಗಗಳಿಗೆ ಪರಿಹಾರ ಸೂಚಿಸಬಲ್ಲೆ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ? [[Options: ಮಂಡಿ ಬೆಲೆಗಳು, ಸಬ್ಸಿಡಿ ಯೋಜನೆಗಳು, ಬೆಳೆ ರೋಗಗಳು, ಇತರ]]'
      : isHindi
      ? 'रैथमित्र किसानवाणी AI सहायता केंद्र में आपका स्वागत है! मैं मंडी भाव, सब्सिडी योजनाओं और फसल रोगों में आपकी मदद कर सकता हूं। आज मैं आपकी कैसे सहायता करूं? [[Options: मंडी भाव, सब्सिडी योजनाएं, फसल रोग, अन्य]]'
      : 'Welcome to Raithamithra KisaanVani AI Help Desk! I can help you check Mandi prices, match subsidy schemes, and diagnose crop diseases. How can I assist you today? [[Options: Mandi Price Check, Subsidy Schemes, Crop Diseases, Other]]',
    title: isKannada ? 'ಕಿಸಾನ್‌ವಾಣಿ AI ಚಾಟ್ ಸಹಾಯಕಿ' : isHindi ? 'किसानवाणी AI चैट सलाहकार' : 'KisaanVani AI Chat Advisor',
    subtitle: isKannada ? 'ಬೆಳೆಗಳು, ಸಬ್ಸಿಡಿಗಳು ಮತ್ತು ಮಂಡಿ ಬೆಲೆಗಳ ಬಗ್ಗೆ ತಕ್ಷಣದ ಉತ್ತರಗಳು' : isHindi ? 'फसल, रोग, सब्सिडी और मंडी भाव पर तुरंत सलाह' : 'Instant crop, disease, and price consultation',
    online: isKannada ? 'ಆನ್‌ಲೈನ್' : isHindi ? 'AI ऑनलाइन' : 'AI Online',
    error: isKannada ? 'ಕ್ಷಮಿಸಿ, ಪ್ರತಿಕ್ರಿಯಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ.' : isHindi ? 'क्षमा करें, अभी जवाब देने में समस्या हो रही है।' : 'Sorry, I am unable to connect right now.',
    placeholder: isKannada ? 'ಕಿಸಾನ್‌ವಾಣಿ ಜೊತೆ ಚರ್ಚಿಸಿ...' : isHindi ? 'किसानवाणी से कुछ भी पूछें...' : 'Ask KisaanVani anything...',
    prompts: isKannada
      ? [
          { label: '🌾 ಭತ್ತದ ರೋಗಗಳು', query: 'ಭತ್ತದ ರೋಗಗಳ ಬಗ್ಗೆ ಮಾಹಿತಿ ಕೊಡಿ' },
          { label: '🐛 ಕೀಟ ನಿಯಂತ್ರಣ', query: 'ಕೀಟ ನಿಯಂತ್ರಣಕ್ಕೆ ಕೀಟನಾಶಕಗಳೇನು?' },
          { label: '💰 ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿ', query: 'ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿಗೆ ಹೇಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬೇಕು?' },
          { label: '⚖️ ಮಂಡಿ ಬೆಲೆಗಳು', query: 'ಇಂದಿನ ಮಂಡಿ ಬೆಲೆಗಳೇನು?' },
        ]
      : isHindi
      ? [
          { label: '🌾 धान रोग जानकारी', query: 'धान ब्लास्ट रोग के बारे में बताएं' },
          { label: '🐛 कीट नियंत्रण', query: 'लीफ कर्ल कीट के लिए कौन सा कीटनाशक उपयोग करें?' },
          { label: '💰 ड्रिप सिंचाई सब्सिडी', query: 'ड्रिप सिंचाई सब्सिडी के लिए कैसे आवेदन करें?' },
          { label: '⚖️ लाइव मंडी भाव', query: 'आज के मंडी भाव क्या हैं?' },
        ]
      : [
          { label: '🌾 Paddy Blasts info', query: 'Tell me about Paddy blast diseases' },
          { label: '🐛 Pest control guides', query: 'What pesticides should I use for leaf curl pests?' },
          { label: '💰 Drip Irrigation subsidies', query: 'How to apply for drip irrigation subsidy?' },
          { label: '⚖️ Live Mandi Prices', query: 'What are the current mandi crop rates?' },
        ],
  };

  // State Management
  const [problems, setProblems] = useState<any[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'form'>('list');
  const [selectedProblem, setSelectedProblem] = useState<any | null>(null);
  
  // Form State
  const [step, setStep] = useState(0);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    ward: '',
    severity: 'Medium',
  });
  const [citizenName, setCitizenName] = useState('');
  const [aadhaarRaw, setAadhaarRaw] = useState('');
  
  // Submission result / feedback states
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  
  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [selectedWard, setSelectedWard] = useState('All');
  
  // Map initialization delay
  const [mapReady, setMapReady] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // AI Chat Bot State
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      sender: 'bot',
      text: chatCopy.welcome,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [botTyping, setBotTyping] = useState(false);

  // Parse custom interactive choices from LLM answers
  const parseOptionsMessage = (text: string) => {
    const optionsRegex = /\[\[Options:\s*(.*?)\]\]/;
    const match = text.match(optionsRegex);
    if (match) {
      const cleanText = text.replace(optionsRegex, '').trim();
      const optionsString = match[1];
      const options = optionsString.split(',').map(o => o.trim()).filter(Boolean);
      return { text: cleanText, options };
    }
    return { text, options: [] };
  };

  const handleOptionClick = (opt: string) => {
    const isOther = opt.toLowerCase() === 'other' || opt === 'ಇತರ' || opt === 'अन्य';
    if (isOther) {
      if (chatInputRef.current) {
        chatInputRef.current.focus();
      }
    } else {
      handleSendMessage(opt);
    }
  };

  // Update initial message when language toggled
  useEffect(() => {
    setChatMessages([
      {
        sender: 'bot',
        text: chatCopy.welcome,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [lang]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim() || botTyping) return;

    // Add user message
    const userMsg = {
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, userMsg]);
    if (!customText) setChatInput('');

    // Trigger bot response
    setBotTyping(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const res = await askAI(textToSend, lang);
      if (res.success) {
        const botMsg = {
          sender: 'bot',
          text: res.answer,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, botMsg]);
      }
    } catch (err) {
      console.error(err);
      const errorMsg = {
        sender: 'bot',
        text: chatCopy.error,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setBotTyping(false);
    }
  };

  // Load crop advisor feed
  const loadAdvisories = async () => {
    try {
      setLoadingFeed(true);
      const res = await getFeed();
      if (res.success) {
        setProblems(res.data);
      }
    } catch (err) {
      console.error('Error fetching advisory list:', err);
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    loadAdvisories();
    const t = setTimeout(() => setMapReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (window.location.hash !== '#kisaanvani-chat') return;

    const t = window.setTimeout(() => {
      document.getElementById('kisaanvani-chat')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      window.setTimeout(() => chatInputRef.current?.focus(), 550);
    }, 180);

    return () => window.clearTimeout(t);
  }, []);

  // Filter reported issues dynamically
  const filteredProblems = useMemo(() => {
    return problems.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSeverity = selectedSeverity === 'All' || p.severity === selectedSeverity;
      const matchesWard = selectedWard === 'All' || p.ward === selectedWard;
      return matchesSearch && matchesCategory && matchesSeverity && matchesWard;
    });
  }, [problems, searchTerm, selectedCategory, selectedSeverity, selectedWard]);

  // Compute live crop statistics based on currently filtered subset
  const stats = useMemo(() => {
    const total = filteredProblems.length;
    const resolved = filteredProblems.filter(p => p.status.toLowerCase() === 'resolved').length;
    const pending = filteredProblems.filter(p => p.status.toLowerCase() === 'pending').length;
    const rate = total ? Math.round((resolved / total) * 100) : 0;

    // Most Affected Taluk
    const wardCounts: Record<string, number> = {};
    filteredProblems.forEach(p => {
      wardCounts[p.ward] = (wardCounts[p.ward] || 0) + 1;
    });
    let mostAffectedWard = 'None';
    let maxWardCount = 0;
    Object.entries(wardCounts).forEach(([w, count]) => {
      if (count > maxWardCount) {
        maxWardCount = count;
        mostAffectedWard = w;
      }
    });

    // Top crop threat
    const catCounts: Record<string, number> = {};
    filteredProblems.forEach(p => {
      catCounts[p.category] = (catCounts[p.category] || 0) + 1;
    });
    let topCat = 'None';
    let maxCatCount = 0;
    Object.entries(catCounts).forEach(([c, count]) => {
      if (count > maxCatCount) {
        maxCatCount = count;
        topCat = c;
      }
    });
    const topCatObj = CATEGORIES.find(cat => cat.value === topCat);
    const primaryThreat = topCatObj 
      ? (isKannada ? `${topCatObj.emoji} ${topCatObj.labelKn}` : `${topCatObj.emoji} ${topCatObj.label}`)
      : 'None';

    return { total, rate, pending, mostAffectedWard, primaryThreat };
  }, [filteredProblems, isKannada]);

  // Handle GPS location extraction
  const handleGPS = () => {
    setGpsLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLat(p.coords.latitude);
        setLng(p.coords.longitude);
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setError(isKannada ? 'ಸ್ಥಳ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ' : 'Could not retrieve coordinates');
      }
    );
  };

  // Handle image upload
  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError(isKannada ? 'ಚಿತ್ರದ ಗಾತ್ರ 5MB ಗಿಂತ ಹೆಚ್ಚಿರಬಾರದು' : 'Photo must be under 5MB');
        return;
      }
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  // Upvote reported issue with state refresh
  const handleUpvote = async (id: string) => {
    try {
      const res = await upvoteComplaint(id);
      if (res.success) {
        setProblems((prev: any[]) => 
          prev.map(p => p.id === id 
            ? { ...p, upvoteCount: res.upvoteCount, priorityScore: res.priorityScore } 
            : p
          )
        );
        if (selectedProblem && selectedProblem.id === id) {
          setSelectedProblem((prev: any) => prev 
            ? { ...prev, upvoteCount: res.upvoteCount, priorityScore: res.priorityScore } 
            : null
          );
        }
      }
    } catch (err) {
      console.error('Failed to upvote problem:', err);
    }
  };

  // Submit new advisory/complaint
  const submit = async () => {
    if (!form.title || !form.description || !form.category || !form.ward) {
      setError(isKannada ? 'ದಯವಿಟ್ಟು ಎಲ್ಲ ಕಡ್ಡಾಯ ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ' : 'Please fill all required fields');
      return;
    }

    if (!citizenName.trim()) {
      setError(isKannada ? 'ಹೆಸರು ಕಡ್ಡಾಯವಾಗಿದೆ' : 'Name is required');
      return;
    }

    if (!aadhaarRaw || !/^[0-9]{12}$/.test(aadhaarRaw)) {
      setError(isKannada ? '12 ಅಂಕಿಗಳ ಆಧಾರ್ ಸಂಖ್ಯೆ ಅಗತ್ಯ' : '12-digit Aadhaar number required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('ward', form.ward);
      fd.append('severity', form.severity);
      if (lat) fd.append('lat', String(lat));
      if (lng) fd.append('lng', String(lng));
      if (photo) fd.append('photo', photo);
      fd.append('citizenName', citizenName);
      fd.append('aadhaarRaw', aadhaarRaw);

      const res = await raiseComplaint(fd);
      if (res.success) {
        setResult(res);
        setStep(2); // Go to success confirmation screen
        await loadAdvisories(); // Reload background database
      } else {
        setError(res.message || 'Failed to submit advisory');
      }
    } catch (err: any) {
      setError(err.message || (isKannada ? 'ಸಲ್ಲಿಸಲು ವಿಫಲವಾಗಿದೆ' : 'Failed to submit'));
    } finally {
      setLoading(false);
    }
  };

  // Reset advisory form
  const resetForm = () => {
    setStep(0);
    setLat(null);
    setLng(null);
    setPhoto(null);
    setPhotoPreview(null);
    setForm({ title: '', description: '', category: '', ward: '', severity: 'Medium' });
    setCitizenName('');
    setAadhaarRaw('');
    setResult(null);
    setError('');
  };

  // Custom colors for severity tags
  const getSeverityBadgeClass = (severity: string) => {
    const badges: Record<string, string> = {
      Critical: 'text-red-700 bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-400',
      High: 'text-orange-700 bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:border-orange-900/60 dark:text-orange-400',
      Medium: 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-400',
      Low: 'text-green-700 bg-green-50 border-green-200 dark:bg-green-950/40 dark:border-green-900/60 dark:text-green-400',
    };
    return badges[severity] || 'text-stone bg-stone-50 border-stone-200';
  };

  return (
    <div className="min-h-screen bg-[#fafaf8] dark:bg-[#09090b] text-[#2d2a26] dark:text-[#e4e4e7] pt-[72px] transition-colors duration-300 font-sans">
      
      {/* ════════════════ LIVE ADVISORY TICKER ════════════════ */}
      <div className="bg-[#0f0f0f] text-white overflow-hidden py-2.5 relative z-10 select-none">
        <div className="flex items-center gap-1.5 absolute left-0 top-0 bottom-0 z-10 pl-4 pr-6"
          style={{ background: 'linear-gradient(90deg, #0f0f0f 85%, transparent)' }}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          <span className="text-[10px] font-bold tracking-[0.2em] text-emerald-400 uppercase">
            {isKannada ? 'ನೇರ ಸಲಹೆಗಳು' : 'Live Alerts'}
          </span>
        </div>
        <div className="animate-ticker flex whitespace-nowrap pl-32" style={{ width: 'max-content' }}>
          {[...TICKER_WARNINGS, ...TICKER_WARNINGS].map((item, i) => (
            <div key={i} className="inline-flex items-center gap-2 mx-6 text-xs">
              <span className="text-white/35 font-medium">{isKannada ? 'ರೈತಮಿತ್ರ ಸಹಾಯವಾಣಿ' : 'Raithamithra Helpline'}</span>
              <span className="text-white/10">│</span>
              <span className="text-emerald-400 font-semibold">{isKannada ? item.kn : item.en}</span>
              <span className="text-white/10 mx-2">│</span>
            </div>
          ))}
        </div>
      </div>

      {/* ════════════════ HEADER & QUICK FILTERS ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pt-8 pb-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-serif text-3xl md:text-4xl tracking-tight text-[#2d2a26] dark:text-white">
                {isKannada ? 'ಕೃಷಿ ಸಲಹಾ ಪೋರ್ಟಲ್' : 'Crop Advisory Portal'}
              </h1>
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-full">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  {isKannada ? 'ಸಕ್ರಿಯ' : 'Active'}
                </span>
              </span>
            </div>
            <p className="text-stone-500 dark:text-stone-400 text-sm max-w-xl">
              {isKannada 
                ? 'ಮಂಡ್ಯದಾದ್ಯಂತ ಬೆಳೆ ರೋಗಗಳು ಮತ್ತು ಕೃಷಿ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಿ. ನಮ್ಮ ಇಲಾಖಾ ತಜ್ಞರು ೨ ಗಂಟೆಗಳ ಒಳಗೆ ಸೂಕ್ತ ಪರಿಹಾರ ನೀಡುತ್ತಾರೆ.' 
                : 'Report crop pests, diseases, and farming issues across Mandya. Get certified resolutions and chemical guides from agri-officers under 2 hours.'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <select
                value={selectedWard}
                onChange={e => { setSelectedWard(e.target.value); setSelectedProblem(null); }}
                className="appearance-none pl-4 pr-9 py-2 text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-[#2d2a26] dark:text-[#e4e4e7] outline-none focus:border-stone-400 dark:focus:border-stone-700 transition-colors cursor-pointer font-medium"
              >
                <option value="All">{isKannada ? '🇮🇳 ಮಂಡ್ಯ ಎಲ್ಲಾ ತಾಲೂಕುಗಳು' : '🇮🇳 All Mandya Taluks'}</option>
                {WARDS.map(w => (
                  <option key={w} value={w}>{isKannada ? WARD_KANNADA[w] : w}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-stone-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <span className="text-xs text-stone-400">
              {isKannada ? 'ನವೀಕರಿಸಲಾಗಿದೆ' : 'Updated'} {new Date().toLocaleTimeString(lang === 'kn' ? 'kn-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setSelectedCategory('All'); setSelectedProblem(null); }}
            className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 ${
              selectedCategory === 'All'
                ? 'bg-[#2d2a26] text-white border-[#2d2a26] dark:bg-stone-200 dark:text-stone-950 dark:border-stone-200 shadow-md scale-[1.04]'
                : 'bg-white text-stone-600 dark:bg-stone-900 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 hover:scale-[1.02]'
            }`}
          >
            🌾 {isKannada ? 'ಎಲ್ಲಾ ಬೆಳೆಗಳು' : 'All Crops'}
          </button>
          {CATEGORIES.map(c => {
            const isActive = selectedCategory === c.value;
            return (
              <button
                key={c.value}
                onClick={() => { setSelectedCategory(c.value); setSelectedProblem(null); }}
                className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 ${
                  isActive
                    ? 'bg-[#2d2a26] text-white border-[#2d2a26] dark:bg-stone-200 dark:text-stone-950 dark:border-stone-200 shadow-md scale-[1.04]'
                    : 'bg-white text-stone-600 dark:bg-stone-900 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 hover:scale-[1.02]'
                }`}
              >
                <span className="mr-1">{c.emoji}</span>{isKannada ? c.labelKn : c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ════════════════ MAP + SIDEBAR WORKSPACE ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Left: Leaflet Interactive Map */}
          <div className="lg:col-span-2 rounded-2xl overflow-hidden shadow-xl border border-stone-200/60 dark:border-stone-800/80 bg-stone-100 dark:bg-stone-950 relative" style={{ height: 560 }}>
            {/* Floating Info Badge */}
            <div className="absolute top-4 left-4 z-[1000] bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-200 dark:border-stone-800 rounded-xl px-4 py-2.5 shadow-lg select-none">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-emerald-500 animate-pulse" />
                <div>
                  <p className="text-xs font-bold text-stone-800 dark:text-white">
                    {isKannada ? 'ಬೆಳೆ ಕೀಟಗಳ ಲೈವ್ ನಕ್ಷೆ' : 'Pest Outbreak Map'}
                  </p>
                  <p className="text-[10px] text-stone-500">
                    {filteredProblems.length} {isKannada ? 'ಸಕ್ರಿಯ ಪ್ರಕರಣಗಳು' : 'active cases in view'}
                  </p>
                </div>
              </div>
            </div>

            {!mapReady ? (
              <div className="flex items-center justify-center h-full bg-[#f8f6f2] dark:bg-stone-950">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin w-8 h-8 border-2 border-stone-600 border-t-transparent rounded-full" />
                  <span className="text-xs text-stone-500">{isKannada ? 'ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Loading map...'}</span>
                </div>
              </div>
            ) : (
              <MapContainer 
                center={MANDYA_CENTER} 
                zoom={11} 
                minZoom={10} 
                maxZoom={13} 
                maxBounds={mandyaBounds}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  url={darkMode 
                    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
                    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  }
                  attribution='&copy; <a href="https://openstreetmap.org">OSM</a> &copy; <a href="https://carto.com">CARTO</a>'
                />
                <FitBounds points={filteredProblems.map(p => [p.lat || 12.52, p.lng || 76.89] as [number, number])} />
                {filteredProblems.map(p => {
                  return (
                    <Marker
                      key={p.id}
                      position={[p.lat || 12.52, p.lng || 76.89]}
                      icon={createCropMarker(p.category, p.severity, p.upvoteCount)}
                      eventHandlers={{
                        click: () => {
                          setSelectedProblem(p);
                          setViewMode('detail');
                        }
                      }}
                    >
                      <Popup>
                        <div className="min-w-[200px] p-0.5">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${getSeverityBadgeClass(p.severity)}`}>
                              {isKannada ? p.severity : p.severity}
                            </span>
                            <span className="text-[10px] text-stone-400 font-mono">
                              #{p.id.slice(-5).toUpperCase()}
                            </span>
                          </div>
                          <p className="font-bold text-xs text-gray-900 dark:text-white leading-snug mb-1">{p.title}</p>
                          <p className="text-[10px] text-gray-400 font-medium mb-2">
                            📍 {isKannada ? WARD_KANNADA[p.ward] || p.ward : p.ward}
                          </p>
                          <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-stone-800">
                            <span className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                              <ThumbsUp className="w-3 h-3 text-emerald-500" />
                              {p.upvoteCount} {isKannada ? 'ಬಾಧಿತ ರೈತರು' : 'farmers'}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpvote(p.id);
                              }}
                              className="text-[9px] px-2 py-1 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 font-bold transition-colors"
                            >
                              +1 Upvote
                            </button>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            )}
          </div>

          {/* Right: Dynamic Interactive Sidebar */}
          <div className="overflow-y-auto" style={{ maxHeight: 560 }}>
            <AnimatePresence mode="wait">
              
              {/* MODE 1: LIST / OVERVIEW MODE */}
              {viewMode === 'list' && (
                <motion.div
                  key="list-mode"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 h-full flex flex-col justify-between"
                  style={{ minHeight: 560 }}
                >
                  <div>
                    {/* Header Action Row */}
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-serif text-lg font-bold text-[#2d2a26] dark:text-white">
                        {isKannada ? 'ಬೆಳೆ ಸಲಹಾ ವರದಿಗಳು' : 'Advisory Directory'}
                      </h3>
                      <button
                        onClick={() => {
                          resetForm();
                          setViewMode('form');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2d2a26] text-white hover:bg-stone-800 dark:bg-stone-200 dark:text-stone-950 dark:hover:bg-stone-100 text-xs font-bold rounded-full transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {isKannada ? 'ವರದಿ ಮಾಡಿ' : 'Get Advisory'}
                      </button>
                    </div>

                    {/* Search Bar */}
                    <div className="relative mb-4">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder={isKannada ? 'ಹುಡುಕಿ (ಉದಾ: ಭತ್ತ)...' : 'Search advisories...'}
                        className="w-full text-xs pl-8 pr-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-[#2d2a26] dark:text-white placeholder-stone-400 outline-none focus:border-stone-400 transition-colors"
                      />
                      <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    </div>

                    {/* Quick list of items */}
                    {loadingFeed ? (
                      <div className="flex flex-col items-center justify-center py-16 gap-3">
                        <Loader2 className="w-6 h-6 animate-spin text-stone-400" />
                        <span className="text-xs text-stone-400">{isKannada ? 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Loading advisories...'}</span>
                      </div>
                    ) : filteredProblems.length === 0 ? (
                      <div className="text-center py-16">
                        <AlertCircle className="w-8 h-8 mx-auto text-stone-300 dark:text-stone-700 mb-2" />
                        <p className="text-xs font-semibold text-stone-400">{isKannada ? 'ಯಾವುದೇ ಪ್ರಕರಣಗಳಿಲ್ಲ' : 'No reported cases match filters'}</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5 overflow-y-auto pr-1" style={{ maxHeight: 380 }}>
                        {filteredProblems.map((p, idx) => {
                          const catObj = CATEGORIES.find(c => c.value === p.category);
                          return (
                            <motion.button
                              key={p.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: Math.min(idx * 0.05, 0.4) }}
                              onClick={() => {
                                setSelectedProblem(p);
                                setViewMode('detail');
                              }}
                              className="w-full flex items-center justify-between p-3 rounded-xl border border-stone-200 dark:border-stone-800/80 bg-stone-50/50 dark:bg-stone-950/40 hover:bg-white dark:hover:bg-stone-950 hover:shadow-md transition-all text-left group"
                            >
                              <div className="flex-1 min-w-0 mr-2">
                                <div className="flex items-center gap-1.5 mb-1.5">
                                  <span className="text-base flex-shrink-0">{catObj ? catObj.emoji : '🌾'}</span>
                                  <span className={`text-[8.5px] px-1.5 py-0.5 font-bold rounded-md uppercase border ${getSeverityBadgeClass(p.severity)}`}>
                                    {isKannada ? p.severity : p.severity}
                                  </span>
                                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                                    p.status.toLowerCase() === 'resolved' 
                                      ? 'bg-green-100 text-green-700 border border-green-200 dark:bg-green-950/40 dark:border-green-900 dark:text-green-400' 
                                      : p.status.toLowerCase() === 'inprogress'
                                      ? 'bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:border-blue-900 dark:text-blue-400 animate-pulse'
                                      : 'bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-400'
                                  }`}>
                                    {isKannada 
                                      ? (p.status === 'Pending' ? 'ಬಾಕಿ' : p.status === 'InProgress' ? 'ಪ್ರಗತಿಯಲ್ಲಿದೆ' : 'ಪರಿಹರಿಸಲಾಗಿದೆ') 
                                      : p.status}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-stone-800 dark:text-white leading-tight truncate">
                                  {p.title}
                                </h4>
                                <p className="text-[9.5px] text-stone-400 mt-1 font-medium">
                                  📍 {isKannada ? WARD_KANNADA[p.ward] || p.ward : p.ward}
                                </p>
                              </div>
                              <div className="text-right flex flex-col items-end gap-1.5 flex-shrink-0">
                                <span className="text-[10px] font-bold text-stone-500 flex items-center gap-1">
                                  <ThumbsUp className="w-3 h-3 text-emerald-500" />
                                  {p.upvoteCount}
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:translate-x-0.5 transition-transform" />
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  
                  {/* Banner Info */}
                  <div className="mt-4 p-3 bg-[#f8f6f2] dark:bg-stone-950 border border-stone-200/50 dark:border-stone-800 rounded-xl flex items-start gap-2.5 select-none">
                    <HelpCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10.5px] font-bold text-stone-800 dark:text-white">
                        {isKannada ? 'ಗಮನಿಸಿ ರೈತ ಬಾಂಧವರೇ' : 'Duplicate Alert Protection'}
                      </p>
                      <p className="text-[9.5px] text-stone-500 leading-normal">
                        {isKannada 
                          ? 'ನಿಮ್ಮದೇ ತಾಲೂಕಿನಲ್ಲಿ ಅದೇ ಬೆಳೆ ಸಮಸ್ಯೆ ಈಗಾಗಲೇ ವರದಿಯಾಗಿದ್ದರೆ, ಹೊಸದಾಗಿ ವರದಿ ಮಾಡುವ ಬದಲು ಅದಕ್ಕೇ ಮತ ನೀಡಿ!' 
                          : 'If a similar pest outbreak exists in your Taluk, click Upvote to increase its priority for instant government intervention.'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* MODE 2: DETAIL MODE */}
              {viewMode === 'detail' && selectedProblem && (
                <motion.div
                  key="detail-mode"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-sm flex flex-col justify-between"
                  style={{ minHeight: 560 }}
                >
                  <div>
                    {/* Header Photo or Image Preview */}
                    <div className="relative h-36 bg-stone-100 dark:bg-stone-950 overflow-hidden">
                      {selectedProblem.photoPath ? (
                        <img
                          src={selectedProblem.photoPath}
                          alt="Crop infestation"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
                          <Camera className="w-8 h-8 text-stone-300 dark:text-stone-700 mb-1" />
                          <span className="text-[10px]">{isKannada ? 'ಫೋಟೋ ಲಭ್ಯವಿಲ್ಲ' : 'No photo uploaded'}</span>
                        </div>
                      )}
                      {/* Close detail mode */}
                      <button
                        onClick={() => setViewMode('list')}
                        className="absolute top-2.5 left-2.5 bg-black/40 text-white rounded-full p-1.5 hover:bg-black/60 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <span className="absolute top-2.5 right-2.5 font-mono text-[9px] bg-black/50 text-white px-2 py-0.5 rounded-full select-none">
                        #{selectedProblem.id.slice(-8).toUpperCase()}
                      </span>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 space-y-3.5">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{CATEGORIES.find(c => c.value === selectedProblem.category)?.emoji}</span>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border uppercase ${getSeverityBadgeClass(selectedProblem.severity)}`}>
                            {isKannada ? selectedProblem.severity : selectedProblem.severity} Severity
                          </span>
                          <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border ${
                            selectedProblem.status.toLowerCase() === 'resolved' 
                              ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:border-green-900 dark:text-green-400' 
                              : selectedProblem.status.toLowerCase() === 'inprogress'
                              ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900 dark:text-blue-400 animate-pulse'
                              : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-400'
                          }`}>
                            {isKannada 
                              ? (selectedProblem.status === 'Pending' ? 'ಬಾಕಿ ಇರುವ ಸಲಹೆ' : selectedProblem.status === 'InProgress' ? 'ತಜ್ಞರಿಂದ ತನಿಖೆ' : 'ಪರಿಹರಿಸಲಾಗಿದೆ') 
                              : selectedProblem.status}
                          </span>
                        </div>
                        <h4 className="font-serif text-sm font-bold text-stone-800 dark:text-white leading-snug">
                          {selectedProblem.title}
                        </h4>
                      </div>

                      {/* Descriptive metadata list */}
                      <div className="grid grid-cols-2 gap-2 text-[10px] bg-stone-50 dark:bg-stone-950 p-2.5 rounded-xl border border-stone-200/40 dark:border-stone-800/60 select-none">
                        <div>
                          <span className="text-stone-400 block">{isKannada ? 'ವರದಿಗಾರರು' : 'Reporter Name'}</span>
                          <span className="font-semibold text-stone-700 dark:text-stone-300">{selectedProblem.citizen_name || 'Demo Farmer'}</span>
                        </div>
                        <div>
                          <span className="text-stone-400 block">{isKannada ? 'ತಾಲೂಕು' : 'Taluk/Ward'}</span>
                          <span className="font-semibold text-stone-700 dark:text-stone-300">
                            {isKannada ? WARD_KANNADA[selectedProblem.ward] || selectedProblem.ward : selectedProblem.ward}
                          </span>
                        </div>
                        <div>
                          <span className="text-stone-400 block">{isKannada ? 'ಆಧಾರ್ ಸಂಖ್ಯೆ' : 'Aadhaar (Last 4)'}</span>
                          <span className="font-mono text-stone-700 dark:text-stone-300">xxxx-xxxx-{selectedProblem.aadhaar_last4 || '0000'}</span>
                        </div>
                        <div>
                          <span className="text-stone-400 block">{isKannada ? 'ವರದಿ ದಿನಾಂಕ' : 'Reported Date'}</span>
                          <span className="font-semibold text-stone-700 dark:text-stone-300">
                            {new Date(selectedProblem.createdAt).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-US')}
                          </span>
                        </div>
                      </div>

                      {/* Description Content */}
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                          {isKannada ? 'ಸಮಸ್ಯೆ ವಿವರಣೆ' : 'Infestation Details'}
                        </span>
                        <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed max-h-[100px] overflow-y-auto">
                          {selectedProblem.description || (isKannada ? 'ಯಾವುದೇ ವಿವರಣೆ ಒದಗಿಸಿಲ್ಲ.' : 'No description provided.')}
                        </p>
                      </div>

                      {/* Resolution details panel */}
                      {(selectedProblem.status.toLowerCase() === 'inprogress' || selectedProblem.status.toLowerCase() === 'resolved') && (
                        <div className="p-2.5 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-950 rounded-xl space-y-1 select-none">
                          <div className="flex items-center gap-1.5">
                            <ShieldAlert className="w-4 h-4 text-emerald-600" />
                            <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400">
                              {isKannada ? 'ನಿಯೋಜಿತ ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ' : 'Assigned Government Expert'}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-stone-700 dark:text-stone-300">
                            {selectedProblem.dept_name || 'Agriculture Department Mandya'}
                          </p>
                          <div className="flex justify-between items-center text-[10px] text-stone-500 pt-1">
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-stone-400" />
                              08232-224101
                            </span>
                            <span className="bg-emerald-100/60 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">
                              {selectedProblem.dept_short || 'AGRI'} DEPT
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="p-4 border-t border-stone-200 dark:border-stone-800 flex gap-2">
                    <button
                      onClick={() => setViewMode('list')}
                      className="w-1/3 py-2 text-xs border border-stone-200 dark:border-stone-800 rounded-full font-medium hover:bg-stone-50 dark:hover:bg-stone-950 text-stone-500 hover:text-[#2d2a26] transition-colors"
                    >
                      {isKannada ? 'ಹಿಂದೆ' : 'Back'}
                    </button>
                    <button
                      onClick={() => handleUpvote(selectedProblem.id)}
                      className="flex-1 py-2 bg-emerald-500 text-white hover:bg-emerald-600 rounded-full text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {isKannada ? 'ನನಗೂ ಈ ಸಮಸ್ಯೆ ಇದೆ' : 'I Have This Too'}
                      <span className="bg-emerald-600 px-2 py-0.5 rounded-full text-[9px] font-extrabold ml-1">
                        {selectedProblem.upvoteCount}
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* MODE 3: RAISE ADVISORY / FORM MODE */}
              {viewMode === 'form' && (
                <motion.div
                  key="form-mode"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 h-full flex flex-col justify-between select-none"
                  style={{ minHeight: 560 }}
                >
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="font-serif text-base font-bold text-stone-800 dark:text-white">
                          {isKannada ? 'ಹೊಸ ಸಲಹಾ ವಿನಂತಿ ಸಲ್ಲಿಸಿ' : 'Get Crop Advisory'}
                        </h3>
                        <p className="text-[10px] text-stone-400">
                          {isKannada ? 'ಹಂತ' : 'Step'} {step + 1} {isKannada ? 'ಒಟ್ಟು' : 'of'} 3: {
                            step === 0 ? (isKannada ? 'ವಿವರಣೆ ನಮೂದಿಸಿ' : 'Basic details') :
                            step === 1 ? (isKannada ? 'ಸ್ಥಳ ಮತ್ತು ಚಿತ್ರ' : 'Coordinates & Photo') :
                            (isKannada ? 'ಸಲ್ಲಿಸಲಾಗಿದೆ' : 'Confirmation')
                          }
                        </p>
                      </div>
                      {step < 2 && (
                        <button
                          onClick={() => setViewMode('list')}
                          className="text-stone-400 hover:text-stone-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Progress Indicator */}
                    <div className="w-full bg-stone-100 dark:bg-stone-950 h-1 rounded-full overflow-hidden mb-5">
                      <div 
                        className="bg-emerald-500 h-full transition-all duration-300"
                        style={{ width: `${((step + 1) / 3) * 100}%` }}
                      />
                    </div>

                    {/* FORM STEP 0: DETAILS FORM */}
                    {step === 0 && (
                      <div className="space-y-3 overflow-y-auto pr-1" style={{ maxHeight: 380 }}>
                        {/* Title */}
                        <div>
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">
                            {isKannada ? 'ಶೀರ್ಷಿಕೆ' : 'Inquiry / Issue Title'} <span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            value={form.title}
                            onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                            placeholder={isKannada ? 'ಉದಾ: ಭತ್ತದ ಬೆಳೆಯಲ್ಲಿ ಬೆಂಕಿ ರೋಗ' : 'e.g. Stem borer attack in maize'}
                            className="w-full border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-white outline-none focus:border-stone-400 dark:bg-stone-950"
                          />
                        </div>

                        {/* Category selectors */}
                        <div>
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1.5">
                            {isKannada ? 'ಬೆಳೆ ವರ್ಗ' : 'Crop Category'} <span className="text-red-400">*</span>
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {CATEGORIES.map(c => (
                              <button
                                key={c.value}
                                onClick={() => setForm(f => ({ ...f, category: c.value }))}
                                className={`px-2.5 py-1 text-xs rounded-full border transition-all ${
                                  form.category === c.value
                                    ? 'bg-[#2d2a26] text-white border-[#2d2a26] dark:bg-stone-200 dark:text-stone-950'
                                    : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-stone-400'
                                }`}
                              >
                                {c.emoji} {isKannada ? c.labelKn : c.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Ward dropdown */}
                        <div>
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">
                            {isKannada ? 'ತಾಲೂಕು' : 'Taluk/Ward'} <span className="text-red-400">*</span>
                          </label>
                          <select
                            value={form.ward}
                            onChange={(e) => setForm(f => ({ ...f, ward: e.target.value }))}
                            className="w-full border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-white outline-none focus:border-stone-400 dark:bg-stone-950"
                          >
                            <option value="">{isKannada ? 'ತಾಲೂಕು ಆಯ್ಕೆ ಮಾಡಿ' : 'Select your Taluk'}</option>
                            {WARDS.map(w => (
                              <option key={w} value={w}>{isKannada ? WARD_KANNADA[w] : w}</option>
                            ))}
                          </select>
                        </div>

                        {/* Description */}
                        <div>
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">
                            {isKannada ? 'ಸಮಸ್ಯೆಯ ವಿವರ' : 'Description'} <span className="text-red-400">*</span>
                          </label>
                          <textarea
                            value={form.description}
                            onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                            rows={3}
                            placeholder={isKannada ? 'ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು ಚುಕ್ಕೆಗಳು ಕಾಣಿಸುತ್ತಿವೆ...' : 'Describe symptoms, land area affected...'}
                            className="w-full border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-white outline-none focus:border-stone-400 resize-none dark:bg-stone-950"
                          />
                        </div>

                        {/* Citizen Name */}
                        <div>
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">
                            {isKannada ? 'ನಿಮ್ಮ ಹೆಸರು' : 'Farmer Full Name'} <span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            value={citizenName}
                            onChange={(e) => setCitizenName(e.target.value)}
                            placeholder={isKannada ? 'ಹೆಸರನ್ನು ನಮೂದಿಸಿ' : 'Enter your full name'}
                            className="w-full border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-white outline-none focus:border-stone-400 dark:bg-stone-950"
                          />
                        </div>

                        {/* Aadhaar */}
                        <div>
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">
                            {isKannada ? 'ಆಧಾರ್ ಸಂಖ್ಯೆ' : 'Aadhaar Number'} <span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            value={aadhaarRaw}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, '').slice(0, 12);
                              setAadhaarRaw(digits);
                            }}
                            placeholder="12-digit Aadhaar number"
                            className="w-full border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-white outline-none focus:border-stone-400 dark:bg-stone-950"
                          />
                        </div>

                        {/* Severity Grid */}
                        <div>
                          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1.5">
                            {isKannada ? 'ತುರ್ತುಸ್ಥಿತಿ / ತೀವ್ರತೆ' : 'Severity Level'} <span className="text-stone-400">({isKannada ? 'ಐಚ್ಛಿಕ' : 'optional'})</span>
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {SEVERITIES.map(s => (
                              <button
                                key={s.value}
                                onClick={() => setForm(f => ({ ...f, severity: s.value }))}
                                className={`p-2 rounded-xl border text-left transition-all ${
                                  form.severity === s.value
                                    ? 'border-[#2d2a26] bg-stone-50/50 dark:border-stone-200 dark:bg-stone-950'
                                    : 'border-stone-200 dark:border-stone-800'
                                }`}
                              >
                                <span className={`text-[10px] font-bold block ${
                                  s.value === 'Critical' ? 'text-red-600' :
                                  s.value === 'High' ? 'text-orange-600' :
                                  s.value === 'Medium' ? 'text-amber-600' : 'text-green-600'
                                }`}>
                                  {isKannada ? s.labelKn : s.label}
                                </span>
                                <span className="text-[8.5px] text-stone-400 block mt-0.5">
                                  {isKannada ? s.descKn : s.desc}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* FORM STEP 1: GPS & PHOTO UPLOAD */}
                    {step === 1 && (
                      <div className="space-y-4">
                        {/* GPS Location */}
                        <div className="p-3.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl space-y-2">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-emerald-600" />
                            <span className="text-[10.5px] font-bold text-stone-700 dark:text-white">
                              {isKannada ? 'ಮಾರ್ಕ್ ಸ್ಥಳ ಗುರುತಿಸಿ' : 'Extract Crop Coordinates'}
                            </span>
                          </div>
                          
                          <button
                            onClick={handleGPS}
                            disabled={gpsLoading}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg text-xs hover:border-stone-400 dark:text-white transition-colors"
                          >
                            {gpsLoading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-stone-400" />
                            ) : (
                              <MapPin className="w-3.5 h-3.5 text-stone-500" />
                            )}
                            {isKannada ? 'GPS ಇಂದ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಪಡೆದುಕೊಳ್ಳಿ' : 'Acquire GPS Coordinates'}
                          </button>
                          
                          {lat && lng && (
                            <div className="text-[9.5px] text-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 px-2.5 py-1.5 rounded-lg border border-emerald-100/40 font-mono">
                              📍 Lat: {lat.toFixed(6)}, Lng: {lng.toFixed(6)}
                            </div>
                          )}
                        </div>

                        {/* Photo Infestation Upload */}
                        <div className="p-3.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl space-y-2">
                          <div className="flex items-center gap-1.5">
                            <Camera className="w-4 h-4 text-emerald-600" />
                            <span className="text-[10.5px] font-bold text-stone-700 dark:text-white">
                              {isKannada ? 'ಬೆಳೆ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ' : 'Infestation Photo'}
                            </span>
                            <span className="text-[8.5px] text-stone-400">({isKannada ? 'ಐಚ್ಛಿಕ' : 'optional, <5MB'})</span>
                          </div>

                          {photoPreview ? (
                            <div className="relative">
                              <img
                                src={photoPreview}
                                alt="Preview"
                                className="w-full h-32 object-cover rounded-lg"
                              />
                              <button
                                onClick={removePhoto}
                                className="absolute top-2 right-2 bg-white rounded-full p-1 shadow hover:shadow-md transition-shadow"
                              >
                                <X className="w-3.5 h-3.5 text-stone-800" />
                              </button>
                            </div>
                          ) : (
                            <div
                              onClick={() => fileRef.current?.click()}
                              className="border-2 border-dashed border-stone-200 dark:border-stone-800 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-stone-400 bg-white dark:bg-stone-900 transition-colors"
                            >
                              <Upload className="w-6 h-6 text-stone-300 dark:text-stone-700 mb-1" />
                              <span className="text-[10px] text-stone-500 font-semibold">
                                {isKannada ? 'ಚಿತ್ರ ಆಯ್ಕೆ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ' : 'Tap to Upload Infected Leaf Photo'}
                              </span>
                            </div>
                          )}
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handlePhoto}
                          />
                        </div>
                      </div>
                    )}

                    {/* FORM STEP 2: CONFIRMATION SUCCESS */}
                    {step === 2 && result && (
                      <div className="space-y-4 text-center py-6">
                        {result.merged ? (
                          <div className="space-y-3">
                            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950 rounded-full flex items-center justify-center mx-auto border border-amber-200">
                              <LinkIcon className="w-6 h-6 text-amber-600" />
                            </div>
                            <h4 className="font-serif text-sm font-bold text-stone-800 dark:text-white leading-snug">
                              {isKannada ? 'ದೂರನ್ನು ಬೇರೆ ಸಮಸ್ಯೆಯೊಂದಿಗೆ ಒಗ್ಗೂಡಿಸಲಾಗಿದೆ!' : 'Advisory Merged!'}
                            </h4>
                            <p className="text-[10px] text-stone-500 leading-normal max-w-xs mx-auto">
                              {isKannada 
                                ? `ಈ ಸಮಸ್ಯೆಯನ್ನು ಈಗಾಗಲೇ ನಿಮ್ಮ ತಾಲೂಕಿನ ಇತರ ಕೃಷಿಕರು ವರದಿ ಮಾಡಿದ್ದರಿಂದ, ಪ್ರತ್ಯೇಕಿಸುವ ಬದಲು ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಒಗ್ಗೂಡಿಸಲಾಗಿದೆ.` 
                                : `This pest problem was already reported in your ward. We grouped your request to fast-track FPO intervention.`}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                              <Check className="w-6 h-6 text-emerald-600" />
                            </div>
                            <h4 className="font-serif text-sm font-bold text-stone-800 dark:text-white leading-snug">
                              {isKannada ? 'ಸಲಹಾ ವಿನಂತಿಯನ್ನು ನೋಂದಾಯಿಸಲಾಗಿದೆ!' : 'Advisory Registered Successfully!'}
                            </h4>
                            <p className="text-[10px] text-stone-500 leading-normal max-w-xs mx-auto">
                              {isKannada 
                                ? 'ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ನಿಮ್ಮ ಪ್ರಕರಣವನ್ನು ಹಸ್ತಾಂತರಿಸಲಾಗಿದೆ. ಶೀಘ್ರದಲ್ಲಿಯೇ ಪರಿಹಾರ ಕಳುಹಿಸಲಾಗುವುದು.' 
                                : 'Assigned to agricultural expert officer. Prescriptions and pesticide guidance sheet will be sent shortly.'}
                            </p>
                          </div>
                        )}

                        {/* Details summary card */}
                        <div className="bg-stone-50 dark:bg-stone-950 border border-stone-200/50 dark:border-stone-800 p-3 rounded-xl text-left text-[10px] space-y-1.5 font-medium select-none">
                          <div className="flex justify-between">
                            <span className="text-stone-400">{isKannada ? 'ದೂರು ಐಡಿ' : 'Advisory ID'}</span>
                            <span className="font-mono text-stone-800 dark:text-white">#{result.complaint?.id.slice(-8).toUpperCase()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-stone-400">{isKannada ? 'ವಿಷಯ' : 'Issue Category'}</span>
                            <span className="text-stone-800 dark:text-white capitalize">{result.complaint?.category}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-stone-400">{isKannada ? 'ಸ್ಥಿತಿ' : 'Assigned Status'}</span>
                            <span className="text-emerald-600 font-bold capitalize">{result.complaint?.status}</span>
                          </div>
                          <div className="flex justify-between border-t border-stone-200/50 dark:border-stone-800/80 pt-1.5 mt-1.5">
                            <span className="text-stone-400">{isKannada ? 'ಸಲಹೆ ನೀಡುವ ಇಲಾಖೆ' : 'Linked Department'}</span>
                            <span className="text-stone-800 dark:text-white">{result.complaint?.dept_name || 'AGRI Dept Mandya'}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {error && <p className="text-xs text-red-500 mt-2 text-center select-none font-semibold">{error}</p>}
                  </div>

                  {/* Actions Footer */}
                  <div className="p-1 border-t border-stone-200 dark:border-stone-800 pt-3 flex gap-2">
                    {step === 0 && (
                      <>
                        <button
                          onClick={() => setViewMode('list')}
                          className="w-1/3 py-2 text-xs border border-stone-200 dark:border-stone-800 rounded-full font-medium hover:bg-stone-50 text-stone-500 transition-colors"
                        >
                          {isKannada ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                        </button>
                        <button
                          onClick={() => setStep(1)}
                          disabled={!form.title || !form.description || !form.category || !form.ward || !citizenName || !aadhaarRaw}
                          className="flex-1 py-2 bg-stone-900 text-white dark:bg-stone-200 dark:text-stone-950 rounded-full text-xs font-bold transition-colors disabled:opacity-40"
                        >
                          {isKannada ? 'ಮುಂದುವರಿಸಿ' : 'Next Step'}
                        </button>
                      </>
                    )}

                    {step === 1 && (
                      <>
                        <button
                          onClick={() => setStep(0)}
                          className="w-1/3 py-2 text-xs border border-stone-200 dark:border-stone-800 rounded-full font-medium hover:bg-stone-50 text-stone-500 transition-colors"
                        >
                          {isKannada ? 'ಹಿಂದೆ' : 'Back'}
                        </button>
                        <button
                          onClick={submit}
                          disabled={loading}
                          className="flex-1 py-2 bg-emerald-500 text-white hover:bg-emerald-600 rounded-full text-xs font-bold transition-colors disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {isKannada ? 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Submitting...'}
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              {isKannada ? 'ಸಲಹೆ ಸಲ್ಲಿಸಿ' : 'Raise Advisory'}
                            </>
                          )}
                        </button>
                      </>
                    )}

                    {step === 2 && (
                      <button
                        onClick={() => {
                          setSelectedProblem(result.complaint);
                          setViewMode('list');
                        }}
                        className="w-full py-2 bg-stone-900 text-white dark:bg-stone-200 dark:text-stone-950 rounded-full text-xs font-bold transition-colors"
                      >
                        {isKannada ? 'ನಕ್ಷೆಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Dashboard'}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ════════════════ DYNAMIC STATS CARDS ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pb-8 select-none">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: isKannada ? 'ಸಕ್ರಿಯ ವಿನಂತಿಗಳು' : 'Active Advisories',
              value: stats.total.toString(),
              sub: isKannada ? `${stats.pending} ಬಾಕಿ ಇವೆ` : `${stats.pending} pending experts`,
              icon: AlertCircle,
              gradient: 'from-emerald-500/10 via-emerald-500/5 to-transparent',
              iconBg: 'bg-emerald-100 dark:bg-emerald-950/40',
              iconColor: 'text-emerald-600',
              border: 'border-emerald-100 dark:border-emerald-950',
            },
            {
              label: isKannada ? 'ಪರಿಹಾರ ಪ್ರಮಾಣ' : 'Advisory Resolved Rate',
              value: `${stats.rate}%`,
              sub: isKannada ? 'ತೃಪ್ತಿದಾಯಕ ಪರಿಹಾರ' : 'Expert resolution rate',
              icon: CheckCircle,
              gradient: 'from-blue-500/10 via-blue-500/5 to-transparent',
              iconBg: 'bg-blue-100 dark:bg-blue-950/40',
              iconColor: 'text-blue-600',
              border: 'border-blue-100 dark:border-blue-950',
            },
            {
              label: isKannada ? 'ಹೆಚ್ಚು ಬಾಧಿತ ತಾಲೂಕು' : 'Most Affected Taluk',
              value: isKannada ? (WARD_KANNADA[stats.mostAffectedWard] || stats.mostAffectedWard) : stats.mostAffectedWard,
              sub: isKannada ? 'ಹೆಚ್ಚಿನ ಪ್ರಕರಣಗಳು ವರದಿ' : 'Concentration of infestation',
              icon: MapPin,
              gradient: 'from-amber-500/10 via-amber-500/5 to-transparent',
              iconBg: 'bg-amber-100 dark:bg-amber-950/40',
              iconColor: 'text-amber-600',
              border: 'border-amber-100 dark:border-amber-950',
            },
            {
              label: isKannada ? 'ಪ್ರಮುಖ ಬೆಳೆ ಕೀಟಬಾಧೆ' : 'Primary Crop Threat',
              value: stats.primaryThreat,
              sub: isKannada ? 'ಹೆಚ್ಚು ವರದಿಯಾದ ವರ್ಗ' : 'Top reported crop category',
              icon: ShieldAlert,
              gradient: 'from-rose-500/10 via-rose-500/5 to-transparent',
              iconBg: 'bg-rose-100 dark:bg-rose-950/40',
              iconColor: 'text-rose-600',
              border: 'border-rose-100 dark:border-rose-950',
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
                <span className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">{card.label}</span>
                <div className={`w-8 h-8 rounded-xl ${card.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <card.icon className={`w-4 h-4 ${card.iconColor}`} />
                </div>
              </div>
              <p className="text-xl md:text-2xl font-extrabold text-[#2d2a26] dark:text-white tracking-tight">{card.value}</p>
              <p className="text-xs text-stone-400 mt-1 font-medium">{card.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ════════════════ ADVISORY COMPARISON TABLE / LEDGER ════════════════ */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/80 overflow-hidden shadow-sm">
          <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4 select-none">
            <div>
              <h2 className="font-serif text-xl font-bold text-stone-800 dark:text-white flex items-center gap-2">
                📂 {isKannada ? 'ಬೆಳೆ ಸಲಹಾ ಸಮಗ್ರ ಲೆಡ್ಜರ್' : 'Crop Advisory Registry'}
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                {isKannada ? `${filteredProblems.length} ಸಕ್ರಿಯ ಪ್ರಕರಣಗಳು` : `${filteredProblems.length} advisories registered in Mandya taluks`}
              </p>
            </div>
            
            {/* Action buttons inside ledger */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setSelectedSeverity('All');
                  setSelectedCategory('All');
                  setSelectedWard('All');
                  setSearchTerm('');
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-white rounded-lg transition-colors"
              >
                {isKannada ? 'ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ' : 'Reset Filters'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50/80 dark:bg-stone-950/40 select-none">
                  {['#', isKannada ? 'ಬೆಳೆ ಸಮಸ್ಯೆ' : 'Crop Infestation', isKannada ? 'ತಾಲೂಕು' : 'Taluk/Ward', isKannada ? 'ವರ್ಗ' : 'Category', isKannada ? 'ತೀವ್ರತೆ' : 'Severity', isKannada ? 'ಬಾಧಿತ ರೈತರು' : 'Upvotes/Affected', isKannada ? 'ಸ್ಥಿತಿ' : 'Expert Status'].map(h => (
                    <th 
                      key={h} 
                      className={`px-5 py-3.5 text-[10px] font-bold text-stone-400 uppercase tracking-wider text-left`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/60 dark:divide-stone-800/60">
                {filteredProblems
                  .sort((a, b) => b.priorityScore - a.priorityScore)
                  .map((p, i) => {
                    const isSelected = selectedProblem?.id === p.id;
                    const catObj = CATEGORIES.find(c => c.value === p.category);
                    return (
                      <tr
                        key={p.id}
                        onClick={() => {
                          setSelectedProblem(p);
                          setViewMode('detail');
                          window.scrollTo({ top: 120, behavior: 'smooth' });
                        }}
                        className={`hover:bg-stone-50/50 dark:hover:bg-stone-950/30 cursor-pointer transition-colors ${
                          isSelected ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''
                        }`}
                      >
                        {/* Index */}
                        <td className="px-5 py-4 text-xs text-stone-400 font-semibold w-10">{i + 1}</td>
                        
                        {/* Issue Title */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 max-w-sm">
                            <span className="text-lg flex-shrink-0">{catObj ? catObj.emoji : '🌾'}</span>
                            <span className="text-sm font-semibold text-stone-800 dark:text-white leading-tight hover:underline truncate">
                              {p.title}
                            </span>
                          </div>
                        </td>

                        {/* Taluk */}
                        <td className="px-5 py-4 text-xs text-stone-600 dark:text-stone-300 font-medium">
                          {isKannada ? WARD_KANNADA[p.ward] || p.ward : p.ward}
                        </td>

                        {/* Category */}
                        <td className="px-5 py-4 text-xs text-stone-600 dark:text-stone-300 capitalize font-medium">
                          {p.category}
                        </td>

                        {/* Severity Pill */}
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center text-[9px] font-bold px-2 py-0.5 rounded-md border ${getSeverityBadgeClass(p.severity)}`}>
                            {isKannada ? p.severity : p.severity}
                          </span>
                        </td>

                        {/* Upvote score */}
                        <td className="px-5 py-4 text-xs text-stone-600 dark:text-stone-300 font-bold">
                          <span className="inline-flex items-center gap-1">
                            <ThumbsUp className="w-3 h-3 text-emerald-500" />
                            {p.upvoteCount} {isKannada ? 'ರೈತರು' : 'farmers'}
                          </span>
                        </td>

                        {/* Status Badge */}
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-0.5 rounded-full border ${
                            p.status.toLowerCase() === 'resolved' 
                              ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:border-green-900 dark:text-green-400' 
                              : p.status.toLowerCase() === 'inprogress'
                              ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900 dark:text-blue-400'
                              : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-400'
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${
                              p.status.toLowerCase() === 'resolved' ? 'bg-green-500' :
                              p.status.toLowerCase() === 'inprogress' ? 'bg-blue-500 animate-pulse' :
                              'bg-amber-500'
                            }`} />
                            {isKannada 
                              ? (p.status === 'Pending' ? 'ಬಾಕಿ ಇರುವ ಸಲಹೆ' : p.status === 'InProgress' ? 'ಪ್ರಗತಿಯಲ್ಲಿದೆ' : 'ಪರಿಹರಿಸಲಾಗಿದೆ') 
                              : p.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ════════════════ KISAANVANI AI CHAT BOT ════════════════ */}
      <div id="kisaanvani-chat" className="max-w-7xl mx-auto px-4 pb-16 select-none scroll-mt-24">
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/80 overflow-hidden shadow-lg">
          {/* Chat Header */}
          <div className="p-5 border-b border-stone-200 dark:border-stone-800 bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-serif text-base md:text-lg font-bold text-stone-800 dark:text-white flex items-center gap-2">
                  {chatCopy.title}
                </h3>
                <p className="text-xs text-stone-400 font-medium">
                  {chatCopy.subtitle}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                {chatCopy.online}
              </span>
            </div>
          </div>

          {/* Chat History Panel */}
          <div className="p-5 bg-stone-50/50 dark:bg-stone-950/20 h-[360px] overflow-y-auto flex flex-col gap-4">
            {chatMessages.map((msg, idx) => {
              const parsed = parseOptionsMessage(msg.text);
              return (
                <div 
                  key={idx}
                  className={`flex gap-3 max-w-[80%] ${msg.sender === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}
                >
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold shadow-sm ${
                    msg.sender === 'user' 
                      ? 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300' 
                      : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600'
                  }`}>
                    {msg.sender === 'user' ? <User className="w-4 h-4" /> : '🍀'}
                  </div>

                  {/* Message Bubble */}
                  <div className="space-y-1">
                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed border ${
                      msg.sender === 'user' 
                        ? 'bg-[#2d2a26] text-white border-[#2d2a26] dark:bg-stone-200 dark:text-stone-950 dark:border-stone-200 rounded-tr-none' 
                        : 'bg-white text-stone-800 dark:bg-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800/80 rounded-tl-none shadow-sm'
                    }`}>
                      {parsed.text}
                    </div>

                    {/* Quick reply choices */}
                    {msg.sender === 'bot' && parsed.options.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2 select-none">
                        {parsed.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => handleOptionClick(opt)}
                            className="px-3 py-1.5 bg-white hover:bg-stone-50 dark:bg-stone-900 dark:hover:bg-stone-800 text-[#2d2a26] dark:text-stone-200 text-[10px] font-semibold rounded-full border border-stone-200 dark:border-stone-800 transition-colors shadow-sm active:scale-95 duration-100"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    <span className={`text-[9px] text-stone-400 block ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.time}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Thinking indicator bubble */}
            {botTyping && (
              <div className="flex gap-3 self-start max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center flex-shrink-0 text-sm font-bold shadow-sm">
                  🍀
                </div>
                <div className="bg-white text-stone-800 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Quick Action Suggestion Prompts */}
          <div className="p-4 bg-stone-50 dark:bg-stone-950/60 border-t border-stone-200/50 dark:border-stone-800/60 flex flex-wrap gap-2 justify-center select-none">
            {chatCopy.prompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p.query)}
                className="px-3 py-1.5 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800 rounded-xl text-[10.5px] font-semibold text-stone-600 dark:text-stone-300 transition-colors shadow-sm"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Chat Input Bar */}
          <div className="p-4 border-t border-stone-200 dark:border-stone-800 flex gap-2 items-center bg-white dark:bg-stone-900">
            <button className="p-2.5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 border border-stone-200 dark:border-stone-800 rounded-xl transition-colors">
              <Paperclip className="w-4 h-4" />
            </button>
            <button className="p-2.5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 border border-stone-200 dark:border-stone-800 rounded-xl transition-colors">
              <Mic className="w-4 h-4" />
            </button>
            
            <div className="flex-1 relative">
              <input
                ref={chatInputRef}
                id="kisaanvani-chat-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
                placeholder={chatCopy.placeholder}
                className="w-full text-xs pl-4 pr-10 py-2.5 border border-stone-200 dark:border-stone-800 rounded-xl text-[#2d2a26] dark:text-white placeholder-stone-400 outline-none focus:border-stone-400 dark:bg-stone-950"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!chatInput.trim() || botTyping}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-emerald-500 text-white disabled:opacity-40 disabled:hover:bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
