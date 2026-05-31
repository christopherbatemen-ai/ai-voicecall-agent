import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { 
  MapPin, Clock, MessageSquare, Share2, 
  Send, Image as ImageIcon, Video as VideoIcon, Heart, Play, 
  ShieldCheck, Sparkles, Search, ChevronDown, X
} from 'lucide-react';

interface Comment {
  id: string;
  authorName: string;
  authorRole?: string;
  text: string;
  time: string;
}

interface FeedPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorRole: { en: string; kn: string; hi?: string };
  isVerifiedExpert: boolean;
  time: string;
  text: { en: string; kn: string; hi?: string };
  category: 'paddy' | 'ragi' | 'subsidy' | 'mandi' | 'weather' | 'pest' | 'horticulture';
  ward: string;
  likes: number;
  hasLiked: boolean;
  comments: Comment[];
  mediaType?: 'image' | 'video';
  mediaUrl?: string;
}

const CATEGORIES = [
  { value: 'All', label: 'All Topics', labelKn: 'ಎಲ್ಲಾ ವಿಷಯಗಳು', labelHi: 'सभी विषय' },
  { value: 'paddy', label: 'Paddy', labelKn: 'ಭತ್ತ', labelHi: 'धान', emoji: '🌾', color: '#22c55e' },
  { value: 'ragi', label: 'Ragi', labelKn: 'ರಾಗಿ', labelHi: 'रागी', emoji: '🌾', color: '#854d0e' },
  { value: 'subsidy', label: 'Subsidies', labelKn: 'ಯೋಜನೆಗಳು', labelHi: 'योजनाएं', emoji: '💰', color: '#d97706' },
  { value: 'mandi', label: 'Mandi Rates', labelKn: 'ಮಂಡಿ ದರಗಳು', labelHi: 'मंडी भाव', emoji: '⚖️', color: '#0284c7' },
  { value: 'weather', label: 'Weather', labelKn: 'ಹವಾಮಾನ', labelHi: 'मौसम', emoji: '🌦️', color: '#06b6d4' },
  { value: 'pest', label: 'Pests', labelKn: 'ಕೀಟಬಾಧೆ', labelHi: 'कीट/रोग', emoji: '🐛', color: '#dc2626' },
  { value: 'horticulture', label: 'Horticulture', labelKn: 'ತೋಟಗಾರಿಕೆ', labelHi: 'बागवानी', emoji: '🍎', color: '#e11d48' }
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

const WARD_HINDI: Record<string, string> = {
  'Mandya Taluk': 'मंड्या तालुक',
  'Maddur Taluk': 'मद्दूर तालुक',
  'Malavalli Taluk': 'मलवल्ली तालुक',
  'Srirangapatna Taluk': 'श्रीरंगपट्टन तालुक',
  'Pandavapura Taluk': 'पांडवपुरा तालुक',
  'KR Pet Taluk': 'के.आर. पेट तालुक',
  'Nagamangala Taluk': 'नागमंगला तालुक',
  'Koppa Hobli': 'कोप्पा होबली',
};

// Seed posts with rich mock data including high quality farm pictures and stock crop video streams
const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    authorName: 'Ningegowda P.',
    authorAvatar: '👨‍🌾',
    authorRole: { en: 'Paddy Specialist', kn: 'ಭತ್ತದ ಪ್ರಗತಿಪರ ಕೃಷಿಕ' },
    isVerifiedExpert: false,
    time: '2 hours ago',
    category: 'paddy',
    ward: 'Maddur Taluk',
    text: {
      en: 'Successfully completed direct seeding of Paddy (Jyothi variety) using the new mechanized seed drill in Maddur! Saves up to 40% water, cuts labor costs in half, and ensures uniform growth. Highly recommend this method to fellow farmers.',
      kn: 'ಮದ್ದೂರಿನಲ್ಲಿ ಹೊಸದಾಗಿ ಯಾಂತ್ರೀಕೃತ ಬೀಜ ಡ್ರಿಲ್ ಬಳಸಿ ಭತ್ತದ (ಜ್ಯೋತಿ ತಳಿ) ನೇರ ಬಿತ್ತನೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೇನೆ! ಇದು ಶೇ. ೪೦ ರಷ್ಟು ನೀರನ್ನು ಉಳಿಸುತ್ತದೆ, ಕಾರ್ಮಿಕರ ವೆಚ್ಚವನ್ನು ಅರ್ಧದಷ್ಟು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.'
    },
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
    likes: 42,
    hasLiked: false,
    comments: [
      { id: 'c1', authorName: 'Ramesh Gowda', text: 'Where did you buy the seed drill machine? Is there a subsidy?', time: '1h ago' },
      { id: 'c2', authorName: 'Ningegowda P.', text: 'Got it from Maddur RSK center under Yantra Dhare rental. ₹350/hour rental charge!', time: '45m ago' }
    ]
  },
  {
    id: 'post-2',
    authorName: 'Dr. Kumar Swamy',
    authorAvatar: '🎓',
    authorRole: { en: 'Joint Director of Agriculture', kn: 'ಕೃಷಿ ಇಲಾಖೆ ಜಂಟಿ ನಿರ್ದೇಶಕರು' },
    isVerifiedExpert: true,
    time: '4 hours ago',
    category: 'pest',
    ward: 'Pandavapura Taluk',
    text: {
      en: 'Alert: Early symptoms of Paddy Blast disease detected in localized plots around Koppa Hobli. Farmers are requested to maintain alternate wetting & drying in fields to reduce humidity. If blast spots appear, spray Tricyclazole 75 WP at 0.6 grams per liter of water. RSK distribution centers have stock pesticide coupons ready.',
      kn: 'ಎಚ್ಚರಿಕೆ: ಕೊಪ್ಪ ಹೋಬಳಿ ಸುತ್ತಮುತ್ತಲಿನ ಭತ್ತದ ಗದ್ದೆಗಳಲ್ಲಿ ಬ್ಲಾಸ್ಟ್ (ಎಲೆ ಕೊಳೆ) ರೋಗದ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ. ತೇವಾಂಶ ಕಡಿಮೆ ಮಾಡಲು ಗದ್ದೆಯಲ್ಲಿ ನೀರನ್ನು ಬತ್ತಿಸಿ ನಂತರ ನೀರು ಕೊಡಿ. ರೋಗ ಹರಡದಂತೆ ತಡೆಯಲು ಟ್ರೈಸೈಕ್ಲಾಜೋಲ್ ೭೫ ಡಬ್ಲ್ಯೂಪಿ ಕೀಟನಾಶಕವನ್ನು ಸಿಂಪಡಿಸಿ.'
    },
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
    likes: 118,
    hasLiked: false,
    comments: [
      { id: 'c3', authorName: 'Krishna Murthy', text: 'Thank you for the timely alert, Doctor! Checked my plot today, symptoms are starting. Will spray tomorrow.', time: '3h ago' }
    ]
  },
  {
    id: 'post-3',
    authorName: 'Lokesha Maddur',
    authorAvatar: '🚜',
    authorRole: { en: 'Sugarcane Harvester', kn: 'ಕಬ್ಬಿನ ಬೆಳೆಗಾರ' },
    isVerifiedExpert: false,
    time: '1 day ago',
    category: 'horticulture',
    ward: 'Pandavapura Taluk',
    text: {
      en: 'Harvesting sugarcane in full swing today! The yield is amazing this season thanks to early water release from the KRS canal. Delivering the fresh crop directly to the Mandya Mysore sugar factory.',
      kn: 'ಇಂದು ನಮ್ಮ ಜಮೀನಿನಲ್ಲಿ ಕಬ್ಬಿನ ಕಟಾವು ಭರದಿಂದ ಸಾಗುತ್ತಿದೆ! ಕೆಆರ್‌ಎಸ್ ಜಲಾಶಯದಿಂದ ಮುಂಚಿತವಾಗಿ ನೀರು ಬಿಟ್ಟಿರುವುದರಿಂದ ಈ ಬಾರಿ ಇಳುವರಿ ತುಂಬಾ ಚೆನ್ನಾಗಿ ಬಂದಿದೆ. ಮಂಡ್ಯ ಮೈಷುಗರ್ ಕಾರ್ಖಾನೆಗೆ ಕಬ್ಬು ಸಾಗಿಸುತ್ತಿದ್ದೇವೆ.'
    },
    mediaType: 'video',
    mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-organic-green-paddy-field-in-light-breeze-42217-large.mp4',
    likes: 89,
    hasLiked: false,
    comments: [
      { id: 'c4', authorName: 'Mahesh Gowda', text: 'Great yield! What was the sugar recovery percentage this time?', time: '1d ago' }
    ]
  },
  {
    id: 'post-4',
    authorName: 'Smt. Shailaja K.',
    authorAvatar: '👩‍🌾',
    authorRole: { en: 'Deputy Director of Horticulture', kn: 'ತೋಟಗಾರಿಕೆ ಇಲಾಖೆ ಉಪ ನಿರ್ದೇಶಕರು' },
    isVerifiedExpert: true,
    time: '2 days ago',
    category: 'subsidy',
    ward: 'Malavalli Taluk',
    text: {
      en: 'A horticultural success story: Tomato farmers in Malavalli who adopted drip irrigation subsidies have reported a 45% increase in yields while cutting down liquid fertilizer bills by half. Visit your nearest RSK office today to get your 90% micro-irrigation approval forms!',
      kn: 'ತೋಟಗಾರಿಕೆಯಲ್ಲಿ ಯಶಸ್ಸು: ಮಳವಳ್ಳಿಯಲ್ಲಿ ಸಬ್ಸಿಡಿ ಪಡೆದು ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಸಿದ ಟೊಮೆಟೊ ಬೆಳೆಗಾರರು ಶೇ. ೪೫ ರಷ್ಟು ಹೆಚ್ಚು ಇಳುವರಿ ಪಡೆದಿದ್ದಾರೆ. ಕೃಷಿ ರಸಗೊಬ್ಬರ ವೆಚ್ಚ ಅರ್ಧದಷ್ಟು ಕಡಿಮೆಯಾಗಿದೆ. ಶೇ. ೯೦ ರಷ್ಟು ಸಹಾಯಧನಕ್ಕೆ ಇಂದೇ ನೋಂದಾಯಿಸಿ.'
    },
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80',
    likes: 76,
    hasLiked: false,
    comments: []
  }
];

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

export default function CommunityFeed() {
  const { lang } = useApp();
  const isKannada = lang === 'kn';
  const isHindi = lang === 'hi';
  const t = (en: string, kn: string, hi: string) => isKannada ? kn : isHindi ? hi : en;
  const wardName = (ward: string) => isKannada ? (WARD_KANNADA[ward] || ward) : isHindi ? (WARD_HINDI[ward] || ward) : ward;
  const categoryName = (cat?: typeof CATEGORIES[number]) => isKannada ? cat?.labelKn : isHindi ? cat?.labelHi : cat?.label;
  const roleText = (role: { en: string; kn: string; hi?: string }) => isKannada ? role.kn : isHindi ? (role.hi || 'सत्यापित किसान') : role.en;
  const fallbackHindiPost = (en: string) => {
    if (en.includes('direct seeding')) return 'मद्दूर में नई मशीन से धान की सीधी बुआई सफल रही. इससे पानी की बचत, मजदूरी खर्च में कमी और समान बढ़वार मिलती है. यह तरीका किसानों के लिए उपयोगी है.';
    if (en.includes('Paddy Blast')) return 'चेतावनी: कोप्पा होबली के आसपास धान ब्लास्ट रोग के शुरुआती लक्षण मिले हैं. खेत में नमी कम रखें और दाग दिखने पर ट्राइसाइक्लाजोल 75 WP 0.6 ग्राम प्रति लीटर पानी में मिलाकर छिड़काव करें.';
    if (en.includes('Harvesting sugarcane')) return 'आज गन्ने की कटाई तेज़ी से चल रही है. KRS नहर से समय पर पानी मिलने के कारण इस मौसम में उपज अच्छी रही. ताज़ी फसल मंड्या चीनी कारखाने को भेजी जा रही है.';
    if (en.includes('Tomato farmers')) return 'मलवल्ली के टमाटर किसानों ने ड्रिप सिंचाई सब्सिडी अपनाकर उपज में 45% बढ़त और खाद खर्च में कमी देखी है. 90% माइक्रो-इरिगेशन सहायता के लिए नजदीकी RSK कार्यालय जाएं.';
    return en;
  };
  const postText = (text: { en: string; kn: string; hi?: string }) => isKannada ? text.kn : isHindi ? (text.hi || fallbackHindiPost(text.en)) : text.en;

  // Feed State
  const [posts, setPosts] = useState<FeedPost[]>(() => {
    const saved = localStorage.getItem('raitha_agritalk_feed_v1');
    return saved ? JSON.parse(saved) : INITIAL_POSTS;
  });

  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedWard, setSelectedWard] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Post Publisher State
  const [newPostText, setNewPostText] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('paddy');
  const [newPostWard, setNewPostWard] = useState('Mandya Taluk');
  
  // Media Upload Simulator State
  const [attachedMediaType, setAttachedMediaType] = useState<'image' | 'video' | undefined>(undefined);
  const [attachedMediaUrl, setAttachedMediaUrl] = useState<string | undefined>(undefined);
  const [mediaFilePreview, setMediaFilePreview] = useState<string | null>(null);

  // Comments Expand State
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [newCommentTexts, setNewCommentTexts] = useState<Record<string, string>>({});

  // Video Players playing State
  const [playingVideos, setPlayingVideos] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('raitha_agritalk_feed_v1', JSON.stringify(posts));
  }, [posts]);

  // Handle Video Playback toggling
  const togglePlayVideo = (postId: string) => {
    setPlayingVideos(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  // Handle posting tweet
  const handlePublishPost = () => {
    if (!newPostText.trim()) return;

    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      authorName: 'Ningegowda P.', // Current Demo user
      authorAvatar: '👨‍🌾',
      authorRole: { en: 'Verified Farmer', kn: 'ಪರಿಶೀಲಿಸಿದ ರೈತ', hi: 'सत्यापित किसान' },
      isVerifiedExpert: false,
      time: 'Just now',
      category: newPostCategory as any,
      ward: newPostWard,
      text: {
        en: newPostText,
        kn: newPostText // Store same text for both in mock
      },
      mediaType: attachedMediaType,
      mediaUrl: attachedMediaUrl,
      likes: 0,
      hasLiked: false,
      comments: []
    };

    setPosts(prev => [newPost, ...prev]);
    
    // Clear inputs
    setNewPostText('');
    setAttachedMediaType(undefined);
    setAttachedMediaUrl(undefined);
    setMediaFilePreview(null);
  };

  // Handle Simulated Image select
  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Mock upload
      setAttachedMediaType('image');
      const url = URL.createObjectURL(file);
      setMediaFilePreview(url);
      // Hardcode high resolution farm stock picture for mockup look
      setAttachedMediaUrl('https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80');
    }
  };

  // Handle Simulated Video select
  const triggerVideoUpload = () => {
    videoInputRef.current?.click();
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedMediaType('video');
      const url = URL.createObjectURL(file);
      setMediaFilePreview(url);
      // Hardcode high quality sugarcane loop video
      setAttachedMediaUrl('https://assets.mixkit.co/videos/preview/mixkit-organic-green-paddy-field-in-light-breeze-42217-large.mp4');
    }
  };

  // Remove attached media
  const clearAttachedMedia = () => {
    setAttachedMediaType(undefined);
    setAttachedMediaUrl(undefined);
    setMediaFilePreview(null);
  };

  // Handle Like trigger with heart scale animation
  const handleLike = (postId: string) => {
    setPosts(prev => 
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            likes: p.hasLiked ? p.likes - 1 : p.likes + 1,
            hasLiked: !p.hasLiked
          };
        }
        return p;
      })
    );
  };

  // Handle commenting
  const handleAddComment = (postId: string) => {
    const commentText = newCommentTexts[postId];
    if (!commentText || !commentText.trim()) return;

    const newComment: Comment = {
      id: `c-${Date.now()}`,
      authorName: 'Ningegowda P.',
      text: commentText,
      time: 'Just now'
    };

    setPosts(prev => 
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [...p.comments, newComment]
          };
        }
        return p;
      })
    );

    setNewCommentTexts(prev => ({ ...prev, [postId]: '' }));
    setExpandedComments(prev => ({ ...prev, [postId]: true }));
  };

  const toggleComments = (postId: string) => {
    setExpandedComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter(p => {
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchesWard = selectedWard === 'All' || p.ward === selectedWard;
      
      const enText = p.text.en.toLowerCase();
      const knText = p.text.kn.toLowerCase();
      const author = p.authorName.toLowerCase();
      const query = searchQuery.toLowerCase();
      
      const matchesSearch = enText.includes(query) || knText.includes(query) || author.includes(query);
      
      return matchesCategory && matchesWard && matchesSearch;
    });
  }, [posts, activeCategory, selectedWard, searchQuery]);

  return (
    <div className="min-h-screen bg-[#fafaf8] dark:bg-[#0c0c0e] text-[#2d2a26] dark:text-[#e4e4e7] pt-[72px] transition-colors duration-300 font-sans">
      
      {/* Editorial Header */}
      <div className="max-w-4xl mx-auto px-4 pt-10 pb-6 border-b border-stone-200/60 dark:border-stone-800/80">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 text-stone-500 uppercase tracking-widest text-[10px] font-bold">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <span>{t('Farmer Community Hub', 'ರೈತರ ಸಾಮಾಜಿಕ ವೇದಿಕೆ', 'किसान समुदाय मंच')}</span>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl tracking-tight text-stone-900 dark:text-white leading-none mb-3">
              {t('AgriTalk Hub', 'ಕೃಷಿಚರ್ಚೆ ವೇದಿಕೆ', 'एग्रीटॉक मंच')}
            </h1>
            <p className="text-stone-500 dark:text-stone-400 text-sm max-w-xl">
              {t(
                'Share crop updates, upload field videos, post crop disease pictures, and discuss real-time mandi operations with local Mandya farmers.',
                'ಮಂಡ್ಯದಾದ್ಯಂತ ಕೃಷಿ ಬೆಳೆಗಳ ವೀಡಿಯೋಗಳು, ಫೋಟೋಗಳು ಮತ್ತು ಮಂಡಿ ಅವಲೋಕನಗಳನ್ನು ರೈತರೊಂದಿಗೆ ಮುಕ್ತವಾಗಿ ಹಂಚಿಕೊಳ್ಳಿ.',
                'फसल अपडेट, खेत के वीडियो, रोग की तस्वीरें और रियल-टाइम मंडी चर्चा स्थानीय किसानों के साथ साझा करें.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 md:flex-initial">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Search AgriTalk...', 'ಚರ್ಚೆಗಳನ್ನು ಹುಡುಕಿ...', 'एग्रीटॉक खोजें...')}
                className="w-full text-xs pl-8 pr-4 py-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-full text-[#2d2a26] dark:text-white placeholder-stone-400 outline-none focus:border-stone-400 shadow-sm"
              />
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Taluk filter */}
            <div className="relative">
              <select
                value={selectedWard}
                onChange={e => setSelectedWard(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-full text-[#2d2a26] dark:text-white outline-none cursor-pointer font-semibold shadow-sm"
              >
                <option value="All">{t('All Taluks', 'ಎಲ್ಲಾ ತಾಲೂಕುಗಳು', 'सभी तालुक')}</option>
                {WARDS.map(w => (
                  <option key={w} value={w}>{wardName(w)}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-stone-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Category horizontal scrolling bar */}
        <div className="flex gap-2 overflow-x-auto pt-6 pb-2 scrollbar-none select-none">
          {CATEGORIES.map(c => {
            const isActive = activeCategory === c.value;
            return (
              <button
                key={c.value}
                onClick={() => setActiveCategory(c.value)}
                className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 ${
                  isActive
                    ? 'bg-[#1c1917] text-white border-[#1c1917] dark:bg-stone-200 dark:text-stone-950 dark:border-stone-200 shadow-md'
                    : 'bg-white text-stone-600 dark:bg-stone-900 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400'
                }`}
              >
                <span>{categoryName(c)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace */}
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        
        {/* === POST PUBLISHER (Twitter/Facebook hybrid style) === */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800/80 p-5 shadow-sm space-y-4">
          <div className="flex gap-3">
            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center font-bold text-lg select-none">
              👨‍🌾
            </div>
            
            {/* Publisher Area */}
            <div className="flex-1 space-y-2">
              <textarea
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                rows={3}
                placeholder={t("What's happening on your farm, Ningegowda?", 'ನಿಮ್ಮ ಜಮೀನಿನ ಬೆಳೆ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಚರ್ಚೆಯನ್ನು ಹಂಚಿಕೊಳ್ಳಿ...', 'आपके खेत या मंडी में क्या चल रहा है, निंगेगौड़ा?')}
                className="w-full text-sm placeholder-stone-400 border border-stone-100 dark:border-stone-800/60 rounded-xl p-3 outline-none resize-none bg-stone-50/50 dark:bg-stone-950/40 focus:border-stone-200 dark:focus:border-stone-700 focus:bg-white transition-all text-[#2d2a26] dark:text-white"
              />

              {/* Attached media preview */}
              {mediaFilePreview && (
                <div className="relative rounded-xl overflow-hidden max-h-48 border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-950">
                  {attachedMediaType === 'image' ? (
                    <img 
                      src={mediaFilePreview} 
                      alt="Upload preview" 
                      className="w-full h-full object-cover max-h-48"
                    />
                  ) : (
                    <div className="p-4 flex items-center gap-3">
                      <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950 rounded-xl flex items-center justify-center text-emerald-600">
                        <VideoIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-800 dark:text-white">{t('Video attached', 'ವೀಡಿಯೋ ಲಗತ್ತಿಸಲಾಗಿದೆ', 'वीडियो संलग्न')}</p>
                        <p className="text-[10px] text-stone-400">{t('Ready to upload (8.4 MB)', 'ಪ್ರಿವ್ಯೂ ವೀಕ್ಷಿಸಲು ಸಿದ್ಧ', 'अपलोड के लिए तैयार')}</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Remove attachment button */}
                  <button 
                    onClick={clearAttachedMedia}
                    className="absolute top-2 right-2 p-1.5 bg-black/55 text-white hover:bg-black/80 rounded-full transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100 dark:border-stone-800/80 select-none">
            <div className="flex gap-2">
              {/* Image attachment trigger */}
              <button 
                onClick={triggerImageUpload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-950 rounded-full text-xs font-medium text-stone-500 hover:text-stone-700 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t('Photo', 'ಫೋಟೋ', 'फोटो')}</span>
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                accept="image/*" 
                hidden 
                onChange={handleImageFileChange}
              />

              {/* Video attachment trigger */}
              <button 
                onClick={triggerVideoUpload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-950 rounded-full text-xs font-medium text-stone-500 hover:text-stone-700 transition-colors"
              >
                <VideoIcon className="w-3.5 h-3.5 text-blue-500" />
                <span>{t('Video', 'ವೀಡಿಯೋ', 'वीडियो')}</span>
              </button>
              <input 
                type="file" 
                ref={videoInputRef} 
                accept="video/*" 
                hidden 
                onChange={handleVideoFileChange}
              />
            </div>

            {/* Category and Taluk Selection */}
            <div className="flex gap-2">
              <select
                value={newPostCategory}
                onChange={(e) => setNewPostCategory(e.target.value)}
                className="text-[10px] font-bold border border-stone-200 dark:border-stone-800 rounded-full px-2.5 py-1 bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 outline-none"
              >
                {CATEGORIES.slice(1).map(c => (
                  <option key={c.value} value={c.value}>{categoryName(c)}</option>
                ))}
              </select>

              <select
                value={newPostWard}
                onChange={(e) => setNewPostWard(e.target.value)}
                className="text-[10px] font-bold border border-stone-200 dark:border-stone-800 rounded-full px-2.5 py-1 bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 outline-none"
              >
                {WARDS.map(w => (
                  <option key={w} value={w}>{wardName(w)}</option>
                ))}
              </select>

              <button
                onClick={handlePublishPost}
                disabled={!newPostText.trim()}
                className="px-4 py-1.5 bg-emerald-500 disabled:opacity-40 hover:bg-emerald-600 text-white text-xs font-bold rounded-full transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Send className="w-3 h-3" />
                <span>{t('Post', 'ಪ್ರಕಟಿಸು', 'पोस्ट करें')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* === COMMUNITY FEEDS / POSTS LIST === */}
        <div className="space-y-5">
          <AnimatePresence>
            {filteredPosts.map((post) => {
              const catObj = CATEGORIES.find(c => c.value === post.category);
              const isExpanded = expandedComments[post.id];
              const commentText = newCommentTexts[post.id] || '';
              const isPlaying = playingVideos[post.id];
              
              return (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', duration: 0.4 }}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800/80 p-5 shadow-sm space-y-4"
                >
                  {/* Post Author Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-stone-950 flex items-center justify-center font-bold text-lg select-none shadow-inner border border-stone-200/30">
                        {post.authorAvatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-stone-800 dark:text-white text-sm">{post.authorName}</span>
                          {post.isVerifiedExpert && (
                            <span className="inline-flex items-center text-[8.5px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200/40 select-none">
                              <ShieldCheck className="w-3 h-3 text-emerald-500 mr-0.5" />
                              {t('Govt Expert', 'ತಜ್ಞ ಅಧಿಕಾರಿ', 'सरकारी विशेषज्ञ')}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-stone-400 font-semibold uppercase">
                          {roleText(post.authorRole)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold border border-stone-200 dark:border-stone-800 text-stone-400 uppercase tracking-widest px-2.5 py-0.5 rounded-full select-none">
                        {catObj ? categoryName(catObj) : t('Paddy', 'ಭತ್ತ', 'धान')}
                      </span>
                    </div>
                  </div>

                  {/* Post Text Description */}
                  <p className="text-xs md:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                    {postText(post.text)}
                  </p>

                  {/* === ATTACHED MEDIA BLOCK (Image / Video player like Facebook) === */}
                  {post.mediaUrl && (
                    <div className="relative rounded-2xl overflow-hidden border border-stone-200/50 dark:border-stone-800 bg-stone-50 dark:bg-stone-950">
                      {post.mediaType === 'image' ? (
                        <img 
                          src={post.mediaUrl} 
                          alt="Feed attachments" 
                          className="w-full h-full object-cover max-h-[340px]"
                        />
                      ) : (
                        <div className="relative max-h-[340px] flex items-center justify-center">
                          <video 
                            src={post.mediaUrl}
                            controls={isPlaying}
                            className="w-full h-full object-cover max-h-[340px]"
                            loop
                            muted
                            playsInline
                          />
                          
                          {/* Premium Custom Glassmorphic Video Play Overlay */}
                          {!isPlaying && (
                            <div 
                              onClick={() => togglePlayVideo(post.id)}
                              className="absolute inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center cursor-pointer hover:bg-black/45 transition-colors"
                            >
                              <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-emerald-600 shadow-xl border border-white/40 hover:scale-110 active:scale-95 transition-all">
                                <Play className="w-7 h-7 fill-emerald-600 ml-1" />
                              </div>
                              <span className="absolute bottom-4 left-4 bg-black/60 text-white text-[9.5px] font-bold px-2.5 py-1 rounded-full uppercase select-none tracking-wider">
                                {t('Watch Farm Video', 'ವೀಡಿಯೋ ಪ್ಲೇ ಮಾಡಿ', 'खेत वीडियो देखें')}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Metadata Row (Taluk, Time) */}
                  <div className="flex items-center justify-between text-[10px] text-stone-400 font-semibold border-b border-stone-100 dark:border-stone-800/80 pb-3 select-none">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-500" />
                      {wardName(post.ward)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.time}
                    </span>
                  </div>

                  {/* Interaction Panel (Like, Comment, Share) */}
                  <div className="flex items-center justify-between pt-1 select-none">
                    {/* Like button with explosive micro-animation */}
                    <button 
                      onClick={() => handleLike(post.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                        post.hasLiked 
                          ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/60 dark:text-rose-400' 
                          : 'bg-white text-stone-500 dark:bg-stone-900 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:border-stone-400'
                      }`}
                    >
                      <Heart className={`w-4 h-4 transition-transform ${post.hasLiked ? 'fill-rose-600 scale-110 animate-bounce text-rose-600' : 'text-stone-400'}`} />
                      <span>{post.likes}</span>
                    </button>

                    {/* Comments Toggle */}
                    <button 
                      onClick={() => toggleComments(post.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all bg-white text-stone-500 dark:bg-stone-900 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:border-stone-400`}
                    >
                      <MessageSquare className="w-4 h-4 text-stone-400" />
                      <span>{post.comments.length}</span>
                    </button>

                    {/* Share action */}
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        alert(t('AgriTalk share link copied to clipboard!', 'ಚರ್ಚೆಯ ಲಿಂಕ್ ಕಾಪಿ ಮಾಡಲಾಗಿದೆ!', 'एग्रीटॉक लिंक कॉपी हो गया!'));
                      }}
                      className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-full text-stone-400 hover:text-stone-700 transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Expandable comments thread panel */}
                  {isExpanded && (
                    <div className="pt-4 border-t border-stone-100 dark:border-stone-800/80 space-y-4">
                      {/* Comments list */}
                      {post.comments.length > 0 && (
                        <div className="space-y-3 pl-2 border-l border-stone-200 dark:border-stone-800">
                          {post.comments.map(c => (
                            <div key={c.id} className="text-xs space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-stone-700 dark:text-stone-300">{c.authorName}</span>
                                <span className="text-[9px] text-stone-400">{c.time}</span>
                              </div>
                              <p className="text-stone-600 dark:text-stone-400 leading-normal">{c.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add comment input */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentText}
                          onChange={(e) => setNewCommentTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddComment(post.id);
                          }}
                          placeholder={t('Write an answer or comment...', 'ಕಾಮೆಂಟ್ ಬರೆಯಿರಿ...', 'उत्तर या टिप्पणी लिखें...')}
                          className="flex-1 text-xs px-3.5 py-2 border border-stone-200 dark:border-stone-800 rounded-xl outline-none text-stone-800 dark:text-white placeholder-stone-400 dark:bg-stone-950 focus:border-stone-400"
                        />
                        <button
                          onClick={() => handleAddComment(post.id)}
                          disabled={!commentText.trim()}
                          className="p-2 bg-emerald-500 disabled:opacity-40 text-white rounded-xl hover:bg-emerald-600 transition-colors"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
