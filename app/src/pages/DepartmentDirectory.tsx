import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { 
  ExternalLink, Sparkles, BookOpen, Layers, CheckCircle2, 
  FileText, ArrowRight, ShieldCheck, ChevronRight, X, 
  Search, Award, Droplet, Tractor, GraduationCap, Milk, Trees
} from 'lucide-react';

interface Scheme {
  id: string;
  category: 'agri' | 'irrigation' | 'dairy' | 'equipment' | 'scholarship' | 'horti';
  emoji: string;
  title: { en: string; kn: string };
  tagline: { en: string; kn: string };
  desc: { en: string; kn: string };
  details: { en: string; kn: string };
  benefits: { en: string; kn: string };
  eligibility: { en: string; kn: string };
  documents: { en: string[]; kn: string[] };
  url: string;
  isFeatured?: boolean;
}

const SCHEMES_DATA: Scheme[] = [
  {
    id: 'sch-1',
    category: 'agri',
    emoji: '🌾',
    isFeatured: true,
    title: {
      en: 'PM Kisan Samman Nidhi + FRUITS Karnataka',
      kn: 'ಪಿಎಂ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ + ಕರ್ನಾಟಕ ಫ್ರೂಟ್ಸ್'
    },
    tagline: {
      en: 'Combined State and Central direct income support for farmers',
      kn: 'ರೈತರಿಗಾಗಿ ಜಂಟಿ ರಾಜ್ಯ ಮತ್ತು ಕೇಂದ್ರ ನೇರ ಆದಾಯ ಬೆಂಬಲ ಯೋಜನೆ'
    },
    desc: {
      en: 'Provides ₹6,000 annually from the Central Government combined with an additional ₹4,000 from the Karnataka State Government, credited directly to verified bank accounts through DBT.',
      kn: 'ಕೇಂದ್ರ ಸರ್ಕಾರದ ₹೬,೦೦೦ ನೊಂದಿಗೆ ಕರ್ನಾಟಕ ರಾಜ್ಯ ಸರ್ಕಾರದ ಹೆಚ್ಚುವರಿ ₹೪,೦೦೦ ಹಣವನ್ನು ರೈತರ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರವಾಗಿ ಡಿಬಿಟಿ ಮೂಲಕ ಜಮಾ ಮಾಡಲಾಗುತ್ತದೆ.'
    },
    details: {
      en: 'The Karnataka State Government integrated this scheme with the FRUITS (Farmer Registration and Unified Beneficiary Information System) portal. Registered landholder farmers receive direct cash assistance in three instalments. This ensures seamless identity validation and crop ownership linkage.',
      kn: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರವು ಈ ಯೋಜನೆಯನ್ನು ಫ್ರೂಟ್ಸ್ ಪೋರ್ಟಲ್‌ನೊಂದಿಗೆ ಸಂಯೋಜಿಸಿದೆ. ನೋಂದಾಯಿತ ಭೂಮಾಲೀಕ ರೈತರು ಮೂರು ಕಂತುಗಳಲ್ಲಿ ನೇರ ನಗದು ಸಹಾಯವನ್ನು ಪಡೆಯುತ್ತಾರೆ. ಇದು ರೈತರ ಗುರುತು ಮತ್ತು ಭೂ ಮಾಲೀಕತ್ವದ ದೃಢೀಕರಣವನ್ನು ಸುಲಭಗೊಳಿಸುತ್ತದೆ.'
    },
    benefits: {
      en: '₹10,000 total annual subsidy split into three instalments directly into Aadhaar-seeded bank accounts.',
      kn: 'ಆಧಾರ್ ಜೋಡಣೆಗೊಂಡ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳಿಗೆ ವಾರ್ಷಿಕ ಒಟ್ಟು ₹೧೦,೦೦೦ ನಗದು ಸಹಾಯವನ್ನು ಮೂರು ಕಂತುಗಳಲ್ಲಿ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    eligibility: {
      en: 'Small and marginal landholder families in Karnataka registered on the FRUITS portal with valid land records.',
      kn: 'ಕರ್ನಾಟಕದ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ಭೂಮಾಲೀಕ ರೈತ ಕುಟುಂಬಗಳು ಫ್ರೂಟ್ಸ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿತರಾಗಿರಬೇಕು.'
    },
    documents: {
      en: ['FRUITS FID Number', 'Aadhaar Card copy', 'Land RTC (Pahani)', 'Bank Passbook linked with Aadhaar'],
      kn: ['ಫ್ರೂಟ್ಸ್ FID ಸಂಖ್ಯೆ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್']
    },
    url: 'https://fruits.karnataka.gov.in/'
  },
  {
    id: 'sch-2',
    category: 'scholarship',
    emoji: '🎓',
    isFeatured: true,
    title: {
      en: 'KSRTC Raitha Vidya Nidhi Scholarship',
      kn: 'ಮುಖ್ಯಮಂತ್ರಿ ರೈತ ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ'
    },
    tagline: {
      en: 'Educational scholarships for the children of registered farmers',
      kn: 'ನೋಂದಾಯಿತ ರೈತರ ಮಕ್ಕಳಿಗೆ ಉನ್ನತ ಶಿಕ್ಷಣಕ್ಕಾಗಿ ಪ್ರೋತ್ಸಾಹಧನ'
    },
    desc: {
      en: 'A flagship scheme by the Chief Minister of Karnataka to provide annual scholarships ranging from ₹2,000 to ₹11,000 to children of farmers to pursue higher education.',
      kn: 'ರೈತರ ಮಕ್ಕಳು ಉನ್ನತ ಶಿಕ್ಷಣವನ್ನು ಮುಂದುವರಿಸಲು ಮುಖ್ಯಮಂತ್ರಿಗಳು ಘೋಷಿಸಿರುವ ಪ್ರಮುಖ ಯೋಜನೆಯಾಗಿದ್ದು, ವಾರ್ಷಿಕ ₹೨,೦೦೦ ರಿಂದ ₹೧೧,೦೦೦ ರವರೆಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    details: {
      en: 'Vidya Nidhi was introduced to prevent children of farming families from dropping out of colleges. The fund is directly transferred through State Scholarship Portal (SSP) to eligible students enrolled in Matriculation, ITI, Diploma, Graduation, and Post-Graduation degrees.',
      kn: 'ರೈತ ಕುಟುಂಬಗಳ ಮಕ್ಕಳು ಉನ್ನತ ಶಿಕ್ಷಣದಿಂದ ವಂಚಿತರಾಗಬಾರದೆಂಬ ಉದ್ದೇಶದಿಂದ ಈ ಯೋಜನೆ ತರಲಾಗಿದೆ. ಐಟಿಐ, ಡಿಪ್ಲೋಮಾ, ಪದವಿ ಹಾಗೂ ಸ್ನಾತಕೋತ್ತರ ಕೋರ್ಸ್ ವ್ಯಾಸಂಗ ಮಾಡುತ್ತಿರುವ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಎಸ್‌ಎಸ್‌ಪಿ ಪೋರ್ಟಲ್ ಮೂಲಕ ನೇರವಾಗಿ ಹಣ ವರ್ಗಾವಣೆಯಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Yearly direct bank transfer of ₹2,000 (girls matriculation) up to ₹11,000 (professional medical/engineering courses).',
      kn: 'ವಾರ್ಷಿಕವಾಗಿ ₹೨,೦೦೦ (ಮೆಟ್ರಿಕ್ ವಿದ್ಯಾರ್ಥಿನಿಯರು) ಇಂದ ಹಿಡಿದು ₹೧೧,೦೦೦ (ವೈದ್ಯಕೀಯ/ಎಂಜಿನಿಯರಿಂಗ್ ವಿದ್ಯಾರ್ಥಿಗಳು) ವರೆಗೆ ಖಾತೆಗೆ ಜಮೆ ಮಾಡಲಾಗುತ್ತದೆ.'
    },
    eligibility: {
      en: 'Children of farmers possessing valid FRUITS FID numbers studying in recognized colleges in Karnataka.',
      kn: 'ಮಾನ್ಯತೆ ಪಡೆದ ಕಾಲೇಜಿನಲ್ಲಿ ವ್ಯಾಸಂಗ ಮಾಡುತ್ತಿರುವ ಹಾಗೂ ಪೋಷಕರು ಫ್ರೂಟ್ಸ್ ಎಫ್ಐಡಿ ಹೊಂದಿರುವ ಕರ್ನಾಟಕದ ವಿದ್ಯಾರ್ಥಿಗಳು.'
    },
    documents: {
      en: ['State Scholarship Portal (SSP) ID', 'FRUITS Farmer FID', 'Aadhaar Card', 'College Admission Fee Receipt'],
      kn: ['ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ (SSP) ಐಡಿ', 'ಪೋಷಕರ ಫ್ರೂಟ್ಸ್ FID', 'ವಿದ್ಯಾರ್ಥಿಯ ಆಧಾರ್ ಕಾರ್ಡ್', 'ಕಾಲೇಜು ಪ್ರವೇಶ ಶುಲ್ಕ ರಶೀದಿ']
    },
    url: 'https://ssp.postmatric.karnataka.gov.in/'
  },
  {
    id: 'sch-3',
    category: 'irrigation',
    emoji: '💧',
    title: {
      en: 'Karnataka Micro-Irrigation Drip Subsidy',
      kn: 'ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಸಬ್ಸಿಡಿ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Up to 90% financial assistance for water conservation systems',
      kn: 'ನೀರಿನ ಸಂರಕ್ಷಣೆಗಾಗಿ ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಕೆಗೆ ಶೇ. ೯೦ ರವರೆಗೆ ಸಹಾಯಧನ'
    },
    desc: {
      en: 'Offers massive subsidies on drip and sprinkler irrigation installations to optimize water usage across agricultural and horticultural crops in Karnataka.',
      kn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಕೃಷಿ ಮತ್ತು ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳಿಗೆ ನೀರಿನ ಸದ್ಬಳಕೆ ಮಾಡಲು ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಅಳವಡಿಕೆಗೆ ಭಾರಿ ಸಬ್ಸಿಡಿ ಒದಗಿಸಲಾಗುತ್ತದೆ.'
    },
    details: {
      en: 'To tackle repeating droughts in dry zones of Mandya and other districts, the Horticulture and Agriculture departments offer 90% subsidy for SC/ST farmers and 75% subsidy for general category farmers on drip equipment, including piping, filters, and emitters.',
      kn: 'ಮಂಡ್ಯ ಸೇರಿದಂತೆ ರಾಜ್ಯದ ಒಣ ವಲಯಗಳಲ್ಲಿನ ಬರ ಪರಿಸ್ಥಿತಿಯನ್ನು ಎದುರಿಸಲು, ತೋಟಗಾರಿಕೆ ಹಾಗೂ ಕೃಷಿ ಇಲಾಖೆಯು ಪೈಪ್‌ಗಳು, ಫಿಲ್ಟರ್‌ಗಳು ಮತ್ತು ಡ್ರಿಪ್ಪರ್‌ಗಳು ಸೇರಿದಂತೆ ಇಡೀ ಹನಿ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆಯ ಮೇಲೆ ಪರಿಶಿಷ್ಟ ಜಾತಿ/ಪಂಗಡದ ರೈತರಿಗೆ ಶೇ. ೯೦ ಹಾಗೂ ಇತರ ರೈತರಿಗೆ ಶೇ. ೭೫ ರಷ್ಟು ಸಬ್ಸಿಡಿ ನೀಡುತ್ತದೆ.'
    },
    benefits: {
      en: 'Substantial cost reductions on premium drip equipment set up, saving water and improving fertilizer delivery.',
      kn: 'ಉನ್ನತ ದರ್ಜೆಯ ಹನಿ ನೀರಾವರಿ ಉಪಕರಣಗಳ ಖರೀದಿಯಲ್ಲಿ ಗರಿಷ್ಠ ವೆಚ್ಚ ಕಡಿತ, ನೀರಿನ ಉಳಿತಾಯ ಮತ್ತು ಇಳುವರಿ ವೃದ್ಧಿ.'
    },
    eligibility: {
      en: 'Farmers owning cultivable land with a certified source of water (borewell or canal connection).',
      kn: 'ನೀರಾವರಿ ಮೂಲ ಹೊಂದಿರುವ (ಬೋರ್‌ವೆಲ್ ಅಥವಾ ನಾಲೆ ಸಂಪರ್ಕ) ಕೃಷಿ ಭೂಮಿಯ ಮಾಲೀಕರಾದ ರೈತರು.'
    },
    documents: {
      en: ['Land RTC (Pahani)', 'Water Source Certificate', 'Soil and Water testing report', 'FRUITS ID'],
      kn: ['ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ನೀರಾವರಿ ಮೂಲ ದೃಢೀಕರಣ ಪತ್ರ', 'ಮಣ್ಣು ಮತ್ತು ನೀರು ಪರೀಕ್ಷಾ ವರದಿ', 'ಫ್ರೂಟ್ಸ್ FID ಸಂಖ್ಯೆ']
    },
    url: 'https://krishimaratavahini.karnataka.gov.in/'
  },
  {
    id: 'sch-4',
    category: 'agri',
    emoji: '🌾',
    title: {
      en: 'Krishi Bhagya Yojana',
      kn: 'ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Rainwater harvesting and dry-land farming support',
      kn: 'ಮಳೆನೀರು ಕೊಯ್ಲು ಮತ್ತು ಒಣಭೂಮಿ ಬೇಸಾಯಕ್ಕೆ ಕೃಷಿ ಹೊಂಡಗಳ ನಿರ್ಮಾಣ'
    },
    desc: {
      en: 'A special scheme promoting farm ponds, polythene lining, and diesel pumpsets in rain-fed areas of Karnataka to secure crop yields.',
      kn: 'ಕರ್ನಾಟಕದ ಮಳೆ ಆಶ್ರಿತ ಪ್ರದೇಶಗಳಲ್ಲಿ ಕೃಷಿ ಹೊಂಡ, ಪಾಲಿಥಿನ್ ಲೈನಿಂಗ್ ಮತ್ತು ಡೀಸೆಲ್ ಪಂಪ್ ಸೆಟ್ ಅಳವಡಿಕೆಯನ್ನು ಉತ್ತೇಜಿಸುವ ವಿಶೇಷ ಯೋಜನೆ.'
    },
    details: {
      en: 'Krishi Bhagya is designed for rain-dependent dry zones. It supports digging farm ponds (Krishi Honda) to collect rainwater, laying high-quality polythene sheets to avoid seepage, and provides diesel/solar pumpsets to irrigate crops during critical dry spells.',
      kn: 'ಮಳೆ ಆಶ್ರಿತ ಕೃಷಿಕರಿಗಾಗಿ ರೂಪಿಸಲಾದ ಯೋಜನೆ. ಮಳೆನೀರನ್ನು ಸಂಗ್ರಹಿಸಲು ಕೃಷಿ ಹೊಂಡಗಳ ನಿರ್ಮಾಣ, ಸೋರುವಿಕೆಯನ್ನು ತಡೆಯಲು ಪಾಲಿಥಿನ್ ಶೀಟ್‌ಗಳ ಅಳವಡಿಕೆ ಮತ್ತು ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ನೀರುಣಿಸಲು ಡೀಸೆಲ್/ಸೋಲಾರ್ ಪಂಪ್‌ಸೆಟ್‌ಗಳಿಗೆ ಸಹಾಯಧನ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: '80% up to 90% subsidy for constructing farm ponds, purchasing shading nets, and mobile sprinkler setups.',
      kn: 'ಕೃಷಿ ಹೊಂಡಗಳ ನಿರ್ಮಾಣ, ನೆರಳು ಪರದೆ ಮತ್ತು ಮೊಬೈಲ್ ಸ್ಪ್ರಿಂಕ್ಲರ್ ಉಪಕರಣಗಳ ಖರೀದಿಗೆ ಶೇ. ೮೦ ರಿಂದ ಶೇ. ೯೦ ರಷ್ಟು ಸಹಾಯಧನ.'
    },
    eligibility: {
      en: 'Dryland and rain-dependent farmers located in notified dry-zone taluks of Karnataka.',
      kn: 'ನೋಂದಾಯಿತ ಒಣಭೂಮಿ ತಾಲೂಕಿನ ಮಳೆ ಆಶ್ರಿತ ಕೃಷಿ ಮಾಡುತ್ತಿರುವ ರೈತರು.'
    },
    documents: {
      en: ['Pahani (RTC)', 'FRUITS ID', 'Bank account details', 'Aadhaar Card'],
      kn: ['ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಫ್ರೂಟ್ಸ್ FID', 'ಬ್ಯಾಂಕ್ ಖಾತೆಯ ವಿವರ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ']
    },
    url: 'https://kaebg.karnataka.gov.in/'
  },
  {
    id: 'sch-5',
    category: 'dairy',
    emoji: '🥛',
    title: {
      en: 'Ksheera Dhare Scheme (KMF Support)',
      kn: 'ಕ್ಷೀರೆ ಧಾರೆ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Cash incentive for milk producers pouring to cooperatives',
      kn: 'ಸಹಕಾರಿ ಸಂಸ್ಥೆಗಳಿಗೆ ಹಾಲು ಸರಬರಾಜು ಮಾಡುವ ಉತ್ಪಾದಕರಿಗೆ ಪ್ರೋತ್ಸಾಹಧನ'
    },
    desc: {
      en: 'Incentivizes dairy farmers by providing an additional government bonus of ₹5 per liter of milk supplied to KMF cooperative societies.',
      kn: 'ಕೆಎಂಎಫ್ ಸಹಕಾರಿ ಸಂಘಗಳಿಗೆ ಸರಬರಾಜು ಮಾಡುವ ಹಾಲಿನ ಮೇಲೆ ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ಹೆಚ್ಚುವರಿ ₹೫ ಪ್ರೋತ್ಸಾಹಧನ ನೀಡುವ ಮೂಲಕ ಡೈರಿ ರೈತರನ್ನು ಉತ್ತೇಜಿಸುತ್ತದೆ.'
    },
    details: {
      en: 'To make dairy farming lucrative and support rural livelihoods, the animal husbandry department tracks daily milk delivery logs from registered Mandya District Co-operative Milk Producers Societies Union (MANMUL) and transfers ₹5/liter bonus directly through DBT to dairy farmers.',
      kn: 'ಹೈನುಗಾರಿಕೆಯನ್ನು ಲಾಭದಾಯಕವಾಗಿಸಲು ಹಾಗೂ ಗ್ರಾಮೀಣ ಜನಜೀವನಕ್ಕೆ ನೆರವಾಗಲು, ನೋಂದಾಯಿತ ಮಂಡ್ಯ ಜಿಲ್ಲಾ ಹಾಲು ಒಕ್ಕೂಟಕ್ಕೆ (MANMUL) ಹಾಕುವ ಹಾಲಿನ ಪ್ರಮಾಣವನ್ನು ಆಧರಿಸಿ ನೇರವಾಗಿ ರೈತರ ಖಾತೆಗೆ ಲೀಟರ್‌ಗೆ ₹೫ ಹಣ ಜಮೆ ಮಾಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Direct bank transfer of ₹5 per liter poured, paid monthly based on cooperative society delivery slips.',
      kn: 'ಹಾಲು ಸರಬರಾಜು ರಶೀದಿಯನ್ನು ಆಧರಿಸಿ ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ₹೫ ನಂತೆ ಮಾಸಿಕವಾಗಿ ನೇರ ನಗದು ವರ್ಗಾವಣೆ.'
    },
    eligibility: {
      en: 'Active dairy farmers holding KMF/MANMUL member cards pouring milk regularly.',
      kn: 'ಹಾಲು ಒಕ್ಕೂಟದ ಸಕ್ರಿಯ ಸದಸ್ಯರಾಗಿದ್ದು ನಿರಂತರವಾಗಿ ಹಾಲು ಸರಬರಾಜು ಮಾಡುವ ಹೈನುಗಾರರು.'
    },
    documents: {
      en: ['Milk Cooperative Society Passbook', 'KMF Member Card', 'Bank Passbook copy', 'Aadhaar card'],
      kn: ['ಹಾಲು ಉತ್ಪಾದಕರ ಸಹಕಾರ ಸಂಘದ ಪಾಸ್‌ಬುಕ್', 'ಕೆಎಂಎಫ್ ಸದಸ್ಯತ್ವ ಕಾರ್ಡ್', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ']
    },
    url: 'https://www.manmul.coop/'
  },
  {
    id: 'sch-6',
    category: 'equipment',
    emoji: '🚜',
    title: {
      en: 'Krishi Yanthrikarana - Farm Machinery Subsidy',
      kn: 'ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ ಮತ್ತು ಯಂತ್ರಧಾರೆ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Up to 90% subsidy on purchase of advanced farm machinery',
      kn: 'ಸುಧಾರಿತ ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳ ಖರೀದಿಗೆ ಶೇ. ೯೦ ರವರೆಗೆ ಸಹಾಯಧನ'
    },
    desc: {
      en: 'Allows farmers to purchase tractors, power tillers, weeders, and harvesters at heavily subsidized rates, reducing dependency on manual labor.',
      kn: 'ರೈತರು ಹಸ್ತಚಾಲಿತ ಕೆಲಸಗಳ ಮೇಲಿನ ಅವಲಂಬನೆಯನ್ನು ತಗ್ಗಿಸಲು ಟ್ರ್ಯಾಕ್ಟರ್, ಟಿಲ್ಲರ್ ಮತ್ತು ಕಟಾವು ಯಂತ್ರಗಳನ್ನು ಭಾರಿ ರಿಯಾಯಿತಿ ದರದಲ್ಲಿ ಖರೀದಿಸಲು ಅನುವು ಮಾಡಿಕೊಡುತ್ತದೆ.'
    },
    details: {
      en: 'The Department of Agriculture offers up to 90% subsidy for SC/ST and 50% subsidy for general small farmers on agricultural implements. Farmers can also rent these machines at minimal hourly charges through "Yantra Dhare" custom hiring centers opened in Mandya hoblis.',
      kn: 'ಕೃಷಿ ಇಲಾಖೆಯು ಪರಿಶಿಷ್ಟ ಜಾತಿ/ಪಂಗಡಕ್ಕೆ ಶೇ. ೯೦ ಹಾಗೂ ಇತರ ಸಣ್ಣ ರೈತರಿಗೆ ಶೇ. ೫೦ ರಷ್ಟು ಸಬ್ಸಿಡಿ ನೀಡುತ್ತದೆ. ಮಂಡ್ಯದ ಪ್ರತಿ ಹೋಬಳಿಗಳಲ್ಲಿರುವ "ಯಂತ್ರಧಾರೆ" ಕೇಂದ್ರಗಳಿಂದ ಕನಿಷ್ಠ ಬಾಡಿಗೆ ದರದಲ್ಲಿ ಯಂತ್ರಗಳನ್ನು ಬಾಡಿಗೆಗೆ ಪಡೆಯಬಹುದು.'
    },
    benefits: {
      en: 'Heavily discounted purchase rates on high-tech machinery, and access to low-rent custom hiring pools.',
      kn: 'ಕೃಷಿ ಯಂತ್ರಗಳ ಖರೀದಿಯಲ್ಲಿ ಭಾರಿ ರಿಯಾಯಿತಿ ಹಾಗೂ ಹೋಬಳಿ ಮಟ್ಟದ ಯಂತ್ರಧಾರೆ ಕೇಂದ್ರಗಳಲ್ಲಿ ಕಡಿಮೆ ವೆಚ್ಚದಲ್ಲಿ ಬಾಡಿಗೆ ಸೇವೆ.'
    },
    eligibility: {
      en: 'Cultivating farmers registered under FRUITS with active farming status in Karnataka.',
      kn: 'ಫ್ರೂಟ್ಸ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಕೃಷಿಕರೆಂದು ನೋಂದಾಯಿತರಾಗಿರುವ ಕರ್ನಾಟಕದ ಎಲ್ಲಾ ಭೂಮಾಲೀಕರು.'
    },
    documents: {
      en: ['Pahani (RTC)', 'Small Farmer Certificate', 'FRUITS Farmer ID', 'Quotation from authorized dealer'],
      kn: ['ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಸಣ್ಣ ರೈತ ದೃಢೀಕರಣ ಪತ್ರ', 'ಫ್ರೂಟ್ಸ್ FID', 'ಅಧಿಕೃತ ವಿತರಕರಿಂದ ಪಡೆದ ಕೊಟೇಶನ್']
    },
    url: 'https://krishiyantra.karnataka.gov.in/'
  },
  {
    id: 'sch-7',
    category: 'agri',
    emoji: '🌾',
    title: {
      en: 'Raitha Siri - Millet Incentive Scheme',
      kn: 'ರೈತ ಸಿರಿ ಸಿರಿಧಾನ್ಯ ಪ್ರೋತ್ಸಾಹಕ ಯೋಜನೆ'
    },
    tagline: {
      en: '₹10,000 per hectare incentive to grow highly nutritional millets',
      kn: 'ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುವ ರೈತರಿಗೆ ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೧೦,೦೦೦ ಪ್ರೋತ್ಸಾಹಧನ'
    },
    desc: {
      en: 'Encourages the cultivation of minor millets like Ragi, Jowar, Foxtail millet, and Pearl millet in dry zones by compensating crop establishment costs.',
      kn: 'ಒಣ ವಲಯಗಳಲ್ಲಿ ರಾಗಿ, ಜೋಳ, ಸಜ್ಜೆ, ನವಣೆಯಂತಹ ಕಿರು ಸಿರಿಧಾನ್ಯಗಳನ್ನು ಬೆಳೆಯಲು ಉತ್ತೇಜಿಸಲು ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ಪ್ರೋತ್ಸಾಹಧನ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    details: {
      en: 'Recognizing millets as superfoods and highly drought-resistant, the Karnataka Government awards farmers ₹10,000 per hectare (limited to 2 hectares) for minor millets cultivation to increase soil health and rural dryland farm profits.',
      kn: 'ಸಿರಿಧಾನ್ಯಗಳು ಬರ ನಿರೋಧಕ ಮತ್ತು ಅತ್ಯಂತ ಪೌಷ್ಟಿಕ ಎಂದು ಗುರುತಿಸಿರುವ ಸರ್ಕಾರ, ಒಣಭೂಮಿ ರೈತರ ಲಾಭವನ್ನು ಹೆಚ್ಚಿಸಲು ಗರಿಷ್ಠ ೨ ಹೆಕ್ಟೇರ್‌ಗೆ ಸೀಮಿತವಾಗಿ ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೧೦,೦೦೦ ನೇರ ಸಹಾಯಧನ ನೀಡುತ್ತದೆ.'
    },
    benefits: {
      en: '₹10,000 cash incentive per hectare deposited directly in verified DBT bank accounts post-sowing verification.',
      kn: 'ಬಿತ್ತನೆ ದೃಢೀಕರಣದ ನಂತರ ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೧೦,೦೦೦ ನೇರ ನಗದು ಸಹಾಯಧನ ಖಾತೆಗೆ ವರ್ಗಾವಣೆಯಾಗುತ್ತದೆ.'
    },
    eligibility: {
      en: 'Farmers cultivating minor millets in recognized zones with active land ownership records.',
      kn: 'ಗುರುತಿಸಲ್ಪಟ್ಟ ಒಣ ವಲಯಗಳಲ್ಲಿ ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುತ್ತಿರುವ ಭೂಮಾಲೀಕ ರೈತರು.'
    },
    documents: {
      en: ['Crop Survey Report', 'RTC (Pahani)', 'Aadhaar Card', 'Farmer Registration FID'],
      kn: ['ಬೆಳೆ ಸಮೀಕ್ಷೆ (Crop Survey) ವರದಿ', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ', 'ಫ್ರೂಟ್ಸ್ FID']
    },
    url: 'https://raitamitra.karnataka.gov.in/'
  },
  {
    id: 'sch-8',
    category: 'agri',
    emoji: '🛡️',
    title: {
      en: 'Karnataka Samrakshane Crop Insurance',
      kn: 'ಕರ್ನಾಟಕ ಸಂರಕ್ಷಣೆ ಬೆಳೆ ವಿಮೆ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Online portal for state insurance claims and pest damages',
      kn: 'ಬೆಳೆ ಹಾನಿ ಮತ್ತು ಕೀಟಬಾಧೆ ನಷ್ಟಕ್ಕೆ ಆನ್‌ಲೈನ್ ವಿಮೆ ಪರಿಹಾರ ಪೋರ್ಟಲ್'
    },
    desc: {
      en: 'A state-specific localized implementation of Pradhan Mantri Fasal Bima Yojana (PMFBY) to secure payout against natural calamities, dry spells, and pest hazards.',
      kn: 'ನೈಸರ್ಗಿಕ ವಿಕೋಪ, ಬರಗಾಲ ಮತ್ತು ಕೀಟಬಾಧೆ ನಷ್ಟದ ವಿರುದ್ಧ ತ್ವರಿತ ವಿಮೆ ಪರಿಹಾರವನ್ನು ಒದಗಿಸುವ ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಅಧಿಕೃತ ಪೋರ್ಟಲ್.'
    },
    details: {
      en: 'Samrakshane provides an end-to-end digitised platform to register crops, calculate premium, and process compensation. It covers yield losses due to localized weather disturbances and crop diseases like paddy blasts in Mandya, monitored directly by state remote sensing cells.',
      kn: 'ಸಂರಕ್ಷಣೆ ಪೋರ್ಟಲ್ ಬೆಳೆ ನೋಂದಣಿ, ಕಂತು ಪಾವತಿ ಮತ್ತು ಬೆಳೆ ಹಾನಿ ಪರಿಹಾರ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಸಂಪೂರ್ಣ ಡಿಜಿಟಲೀಕರಣಗೊಳಿಸಿದೆ. ಮಂಡ್ಯದಲ್ಲಿ ಭತ್ತದ ಎಲೆ ಕೊಳೆ ರೋಗ ಮುಂತಾದ ಬೆಳೆ ರೋಗಗಳಿಗೆ ರಾಜ್ಯ ರಿಮೋಟ್ ಸೆನ್ಸಿಂಗ್ ಮೂಲಕ ಹಾನಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ ಪರಿಹಾರ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Substantial, timely payouts against verified crop damage losses with minimum farmer premium contribution.',
      kn: 'ರೈತರಿಂದ ಕನಿಷ್ಠ ವಿಮೆ ಕಂತು ಪಾವತಿಯೊಂದಿಗೆ ಅಧಿಕೃತ ಬೆಳೆ ಹಾನಿಗೆ ತ್ವರಿತ ವಿಮಾ ಪರಿಹಾರ ಹಣ ವರ್ಗಾವಣೆ.'
    },
    eligibility: {
      en: 'All farmers growing notified crops in notified areas of Karnataka.',
      kn: 'ಅಧಿಸೂಚಿತ ಪ್ರದೇಶಗಳಲ್ಲಿ ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಯುತ್ತಿರುವ ಎಲ್ಲಾ ರೈತರು.'
    },
    documents: {
      en: ['Land RTC (Pahani)', 'Bank Passbook copy', 'Sowing Certificate from Village Accountant', 'FRUITS Farmer FID'],
      kn: ['ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ', 'ಗ್ರಾಮ ಆಡಳಿತಾಧಿಕಾರಿಯಿಂದ ಪಡೆದ ಬಿತ್ತನೆ ದೃಢೀಕರಣ ಪತ್ರ', 'ಫ್ರೂಟ್ಸ್ FID']
    },
    url: 'https://samrakshane.karnataka.gov.in/'
  },
  {
    id: 'sch-9',
    category: 'horti',
    emoji: '🎋',
    title: {
      en: 'Karnataka Bivoltine Silk Cocoon Subsidy',
      kn: 'ರೇಷ್ಮೆ ಗೂಡು ಉತ್ಪಾದನೆ ಮತ್ತು ರೇಷ್ಮೆ ಕೃಷಿ ಪ್ರೋತ್ಸಾಹಧನ'
    },
    tagline: {
      en: 'Direct price incentives to boost quality silk cocoon output',
      kn: 'ಉತ್ತಮ ಗುಣಮಟ್ಟದ ರೇಷ್ಮೆ ಗೂಡು ಉತ್ಪಾದನೆಗೆ ಆರ್ಥಿಕ ಪ್ರೋತ್ಸಾಹಧನ'
    },
    desc: {
      en: 'Supports sericulturists in Mandya and Southern Karnataka by awarding direct cash incentives per kilogram of high-yield bivoltine cocoons traded at APMC cocoon markets.',
      kn: 'ಮಂಡ್ಯ ಮತ್ತು ದಕ್ಷಿಣ ಕರ್ನಾಟಕದ ರೇಷ್ಮೆ ಕೃಷಿಕರಿಗೆ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಮಾರಾಟವಾಗುವ ದ್ವಿತಳಿ (ಬಿವೋಲ್ಟೈನ್) ರೇಷ್ಮೆ ಗೂಡಿಗೆ ಪ್ರತಿ ಕೆಜಿಗೆ ನೇರ ಪ್ರೋತ್ಸಾಹಧನ ನೀಡುತ್ತದೆ.'
    },
    details: {
      en: 'Mandya is a primary hub for sericulture in Karnataka. To promote silk quality, the department of sericulture compensates cocoon rearers by offering ₹50/kg incentive on bivoltine cocoons traded in verified market floors like Mandya cocoon APMC, credited directly to Aadhaar seeded bank accounts.',
      kn: 'ಮಂಡ್ಯ ರೇಷ್ಮೆ ಕೃಷಿಯ ಪ್ರಮುಖ ಕೇಂದ್ರವಾಗಿದೆ. ರೇಷ್ಮೆ ಗುಣಮಟ್ಟವನ್ನು ಹೆಚ್ಚಿಸಲು, ಇಲಾಖೆಯು ಮಂಡ್ಯ ರೇಷ್ಮೆ ಗೂಡಿನ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಮಾರಾಟವಾಗುವ ದ್ವಿತಳಿ ರೇಷ್ಮೆ ಗೂಡಿಗೆ ಪ್ರತಿ ಕೆಜಿಗೆ ₹೫೦ ಹೆಚ್ಚುವರಿ ಪ್ರೋತ್ಸಾಹಧನ ನೀಡುತ್ತದೆ.'
    },
    benefits: {
      en: 'Additional bonus payment up to ₹50 per kg of cocoon produced, helping cover high rearing costs.',
      kn: 'ಉತ್ಪಾದಿಸಿದ ಪ್ರತಿ ಕೆಜಿ ರೇಷ್ಮೆ ಗೂಡಿಗೆ ಹೆಚ್ಚುವರಿ ₹೫೦ ವರೆಗೆ ಬೋನಸ್ ಹಣ ನೇರವಾಗಿ ಖಾತೆಗೆ ಜಮೆ.'
    },
    eligibility: {
      en: 'Registered sericulturists holding silk rearer licenses in Karnataka selling in designated markets.',
      kn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ರೇಷ್ಮೆ ಕೃಷಿ ಪರವಾನಗಿ ಹೊಂದಿರುವ ಹಾಗೂ ನಿಗದಿಪಡಿಸಿದ ಸರ್ಕಾರಿ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ರೇಷ್ಮೆ ಮಾರಾಟ ಮಾಡುವ ರೇಷ್ಮೆ ಕೃಷಿಕರು.'
    },
    documents: {
      en: ['Sericulture Rearer Card', 'APMC Cocoon Auction Bill', 'Aadhaar Card copy', 'Bank Passbook'],
      kn: ['ರೇಷ್ಮೆ ಕೃಷಿಕರ ಕಾರ್ಡ್/ಪರವಾನಗಿ', 'ಎಪಿಎಂಸಿ ರೇಷ್ಮೆ ಗೂಡು ಹರಾಜು ಪಟ್ಟಿ (Auction Bill)', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ']
    },
    url: 'http://www.sericulture.karnataka.gov.in/'
  },
  {
    id: 'sch-10',
    category: 'horti',
    emoji: '🍎',
    title: {
      en: 'Karnataka Polyhouse & Greenhouse Cultivation Support',
      kn: 'ಹೈಟೆಕ್ ತೋಟಗಾರಿಕೆ ಪಾಲಿಹೌಸ್ ಮತ್ತು ಗ್ರೀನ್‌ಹೌಸ್ ಯೋಜನೆ'
    },
    tagline: {
      en: '50% financial grant to establish protective polyhouse tunnels',
      kn: 'ರಕ್ಷಿತ ಹಸಿರುಮನೆ ಮತ್ತು ಪಾಲಿಹೌಸ್ ನಿರ್ಮಾಣಕ್ಕೆ ಶೇ. ೫೦ ರಷ್ಟು ಸಹಾಯಧನ'
    },
    desc: {
      en: 'Promotes off-season flower, vegetable, and exotic fruit cultivation by funding high-tech protective agricultural setups.',
      kn: 'ಹೈಟೆಕ್ ಕೃಷಿ ಮೂಲಸೌಕರ್ಯಗಳನ್ನು ಪ್ರೋತ್ಸಾಹಿಸುವ ಮೂಲಕ ಆಫ್-ಸೀಸನ್ ಹೂವು, ತರಕಾರಿ ಮತ್ತು ವಿಲಕ್ಷಣ ಹಣ್ಣುಗಳ ಬೆಳೆ ಬೆಳೆಯಲು ನೆರವಾಗುತ್ತದೆ.'
    },
    details: {
      en: 'The Horticulture Department offers a 50% subsidy on the cost of constructing naturally ventilated polyhouses and shade nets (up to 4000 sq meters per farmer) to shield delicate high-value crops from adverse temperatures, extreme rains, and flying insect vectors.',
      kn: 'ತೋಟಗಾರಿಕೆ ಇಲಾಖೆಯು ನೈಸರ್ಗಿಕ ಗಾಳಿ ಚಲನೆಯುಳ್ಳ ಪಾಲಿಹೌಸ್ ಹಾಗೂ ನೆರಳು ಪರದೆಗಳ ನಿರ್ಮಾಣಕ್ಕೆ ಶೇ. ೫೦ ರಷ್ಟು ಸಬ್ಸಿಡಿಯನ್ನು (ಗರಿಷ್ಠ ೪೦೦೦ ಚದರ ಮೀಟರ್‌ಗೆ ಸೀಮಿತವಾಗಿ) ನೀಡುತ್ತದೆ. ಇದು ಅತಿ ಮಳೆ, ತಾಪಮಾನ ಮತ್ತು ಕೀಟಗಳಿಂದ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸುತ್ತದೆ.'
    },
    benefits: {
      en: '50% capital subsidy on structure materials, high-quality seeds, and advanced micro-sprinkler setups.',
      kn: 'ಪಾಲಿಹೌಸ್ ನಿರ್ಮಾಣ ಸಾಮಗ್ರಿಗಳು, ಉತ್ತಮ ದರ್ಜೆಯ ಬಿತ್ತನೆ ಬೀಜ ಮತ್ತು ಸುಧಾರಿತ ಮೈಕ್ರೋ-ಸ್ಪ್ರಿಂಕ್ಲರ್ ಉಪಕರಣಗಳ ಖರೀದಿಗೆ ಶೇ. ೫೦ ಬಂಡವಾಳ ಸಬ್ಸಿಡಿ.'
    },
    eligibility: {
      en: 'Land-owning farmers with dedicated water source interested in high-tech horticultural agriculture.',
      kn: 'ಹೈಟೆಕ್ ತೋಟಗಾರಿಕೆ ಕೃಷಿ ಮಾಡಲು ಆಸಕ್ತಿ ಹೊಂದಿರುವ ಮತ್ತು ಸ್ವಂತ ನೀರಾವರಿ ಸೌಲಭ್ಯವಿರುವ ಭೂಮಾಲೀಕ ರೈತರು.'
    },
    documents: {
      en: ['Horticulture department estimate plan', 'RTC (Pahani)', 'Soil health certificate', 'FRUITS Farmer FID'],
      kn: ['ತೋಟಗಾರಿಕೆ ಇಲಾಖೆಯ ಅಂದಾಜು ಯೋಜನೆ ಮತ್ತು ನೀಲನಕ್ಷೆ', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ದೃಢೀಕರಣ ಪತ್ರ', 'ಫ್ರೂಟ್ಸ್ FID']
    },
    url: 'https://horticulture.karnataka.gov.in/'
  },
  {
    id: 'sch-11',
    category: 'agri',
    emoji: '⛽',
    title: {
      en: 'Raita Shakti Yojana (Diesel Subsidy)',
      kn: 'ರೈತ ಶಕ್ತಿ ಯೋಜನೆ (ಡೀಸೆಲ್ ಸಹಾಯಧನ)'
    },
    tagline: {
      en: 'Diesel subsidy of ₹250 per acre to reduce tractor operation costs',
      kn: 'ಟ್ರ್ಯಾಕ್ಟರ್ ಬಳಕೆಯನ್ನು ಉತ್ತೇಜಿಸಲು ಪ್ರತಿ ಎಕರೆಗೆ ₹೨೫೦ ರಂತೆ ಡೀಸೆಲ್ ಸಹಾಯಧನ'
    },
    desc: {
      en: 'Provides direct financial assistance to dryland and wetland farmers using machinery to reduce input cultivation costs.',
      kn: 'ಕೃಷಿ ವೆಚ್ಚವನ್ನು ತಗ್ಗಿಸಲು ಯಂತ್ರೋಪಕರಣಗಳನ್ನು ಬಳಸುವ ಒಣಭೂಮಿ ಮತ್ತು ನೀರಾವರಿ ರೈತರಿಗೆ ನೇರ ಡೀಸೆಲ್ ಸಹಾಯಧನ ಒದಗಿಸುತ್ತದೆ.'
    },
    details: {
      en: 'To offset the increasing cost of fuel for agricultural processing and tillage, the Karnataka Agriculture Department credits ₹250 per acre (up to a maximum of 5 acres or ₹1,250) directly to farmers verified on the DBT portal, encouraging mechanised land preparation.',
      kn: 'ಕೃಷಿ ಕೆಲಸಗಳಿಗಾಗಿ ಟ್ರ್ಯಾಕ್ಟರ್ ಮುಂತಾದ ಯಂತ್ರಗಳನ್ನು ಬಳಸಲು ತಗಲುವ ಇಂಧನ ವೆಚ್ಚವನ್ನು ಸರಿದೂಗಿಸಲು, ಸರ್ಕಾರವು ಪ್ರತಿ ಎಕರೆಗೆ ₹೨೫೦ ರಂತೆ ಗರಿಷ್ಠ ೫ ಎಕರೆಗೆ (ಒಟ್ಟು ₹೧,೨೫೦) ಡೀಸೆಲ್ ಸಹಾಯಧನವನ್ನು ನೇರವಾಗಿ ಖಾತೆಗೆ ಜಮೆ ಮಾಡುತ್ತದೆ.'
    },
    benefits: {
      en: 'Up to ₹1,250 direct cash payout per crop cycle deposited in verified Aadhaar-seeded accounts.',
      kn: 'ಪ್ರತಿ ಬೆಳೆ ಹಂಗಾಮಿಗೆ ಗರಿಷ್ಠ ₹೧,೨೫೦ ವರೆಗೆ ಆದಾಯ ಬೆಂಬಲ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆ.'
    },
    eligibility: {
      en: 'Farmers holding active agricultural land records in Karnataka registered under FRUITS database.',
      kn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಸಕ್ರಿಯ ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಹಾಗೂ ಫ್ರೂಟ್ಸ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ನೋಂದಾಯಿತರಾಗಿರುವ ರೈತರು.'
    },
    documents: {
      en: ['FRUITS Farmer ID', 'RTC (Pahani) copy', 'Bank Passbook copy', 'Aadhaar Card'],
      kn: ['ಫ್ರೂಟ್ಸ್ FID', 'ಭೂಮಿಯ ಪಹಣಿ (RTC) ಪ್ರತಿ', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ']
    },
    url: 'https://fruits.karnataka.gov.in/'
  },
  {
    id: 'sch-12',
    category: 'irrigation',
    emoji: '☀️',
    title: {
      en: 'Suryashakti Raitha Yojana (Solar Pumpset Subsidy)',
      kn: 'ಸೂರ್ಯಶಕ್ತಿ ರೈತ ಯೋಜನೆ (ಸೋಲಾರ್ ಪಂಪ್ ಸೆಟ್ ಸಬ್ಸಿಡಿ)'
    },
    tagline: {
      en: 'Solar powered grid-connected irrigation pump grants',
      kn: 'ಸೌರಶಕ್ತಿ ಚಾಲಿತ ನೀರಾವರಿ ಪಂಪ್‌ಸೆಟ್ ಅಳವಡಿಕೆಗೆ ಭಾರಿ ಸಹಾಯಧನ'
    },
    desc: {
      en: 'Promotes green energy by helping farmers install solar panels to run irrigation pumps, with options to sell surplus power back to BESCOM/CESCOM.',
      kn: 'ನೀರಾವರಿ ಪಂಪ್ ಚಲಾಯಿಸಲು ಸೌರ ಫಲಕ ಅಳವಡಿಕೆಗೆ ನೆರವು ನೀಡುವ ಹಾಗೂ ಹೆಚ್ಚುವರಿ ವಿದ್ಯುತ್ ಅನ್ನು ಹೆಸ್ಕಾಂ/ಚೆಸ್ಕಾಂಗೆ ಮಾರಾಟ ಮಾಡಲು ಅನುವು ಮಾಡಿಕೊಡುವ ಯೋಜನೆ.'
    },
    details: {
      en: 'Under SRY, the energy department combined with BESCOM/CESCOM provides up to 90% subsidy on high-yield solar water pump systems. This guarantees daytime irrigation water and builds an alternate source of income by selling unused clean energy back to the state grid.',
      kn: 'ಈ ಯೋಜನೆಯಡಿ ಚೆಸ್ಕಾಂ/ಬೆಸ್ಕಾಂ ಸಹಯೋಗದೊಂದಿಗೆ ಸರ್ಕಾರ ಸೋಲಾರ್ ಪಂಪ್ ಅಳವಡಿಕೆಗೆ ಶೇ. ೯೦ ರಷ್ಟು ಸಹಾಯಧನ ನೀಡುತ್ತದೆ. ಇದು ಹಗಲು ವೇಳೆಯ ನೀರಾವರಿಗೆ ಗ್ಯಾರಂಟಿ ನೀಡುತ್ತದೆ ಮತ್ತು ಉತ್ಪಾದನೆಯಾದ ಹೆಚ್ಚುವರಿ ವಿದ್ಯುತ್ ಅನ್ನು ಗ್ರಿಡ್‌ಗೆ ಮಾರಿ ಹಣ ಗಳಿಸಬಹುದು.'
    },
    benefits: {
      en: 'Free daytime power supply, up to 90% asset subsidy, and net metering income streams.',
      kn: 'ಹಗಲಿನಲ್ಲಿ ಉಚಿತ ವಿದ್ಯುತ್ ಪೂರೈಕೆ, ಶೇ. ೯೦ ರವರೆಗೆ ಬಂಡವಾಳ ಸಬ್ಸಿಡಿ ಮತ್ತು ಗ್ರಿಡ್‌ಗೆ ವಿದ್ಯುತ್ ಮಾರಾಟದಿಂದ ಹೆಚ್ಚುವರಿ ಆದಾಯ.'
    },
    eligibility: {
      en: 'Farmers with active grid connections, certified open wells or borewells looking to replace diesel setups.',
      kn: 'ಸಕ್ರಿಯ ಬಾವಿ/ಬೋರ್‌ವೆಲ್ ಹೊಂದಿರುವ ಹಾಗೂ ಡೀಸೆಲ್ ಪಂಪ್‌ಸೆಟ್‌ಗಳನ್ನು ಸೌರಶಕ್ತಿಗೆ ಬದಲಾಯಿಸಲು ಬಯಸುವ ರೈತರು.'
    },
    documents: {
      en: ['NOC from local electricity board (CESCOM)', 'RTC (Pahani)', 'Borewell yield certificate', 'Aadhaar Card'],
      kn: ['ಸ್ಥಳೀಯ ಚೆಸ್ಕಾಂ/ವಿದ್ಯುತ್ ಮಂಡಳಿಯಿಂದ ಎನ್‌ಒಸಿ (NOC)', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಬೋರ್‌ವೆಲ್ ಆಳ ಮತ್ತು ಇಳುವರಿ ದೃಢೀಕರಣ ಪತ್ರ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ']
    },
    url: 'https://cesc.karnataka.gov.in/'
  },
  {
    id: 'sch-13',
    category: 'dairy',
    emoji: '🐮',
    title: {
      en: 'Pashu Sanjeevini Mobile Veterinary Clinics',
      kn: 'ಪಶು ಸಂಜೀವಿನಿ ಉಚಿತ ಮೊಬೈಲ್ ಪಶುವೈದ್ಯಕೀಯ ಆಸ್ಪತ್ರೆಗಳು'
    },
    tagline: {
      en: 'Dial 1962 for instant emergency medical service for livestock',
      kn: 'ರೈತರ ಮನೆ ಬಾಗಿಲಿಗೆ ತುರ್ತು ಪಶುವೈದ್ಯಕೀಯ ಸೇವೆಗಾಗಿ ೧೯೬೨ ಸಹಾಯವಾಣಿ'
    },
    desc: {
      en: 'Operates highly equipped mobile veterinary rescue vans across taluks of Karnataka to provide on-farm diagnostic, surgical, and medicine aids.',
      kn: 'ರೈತರ ಮನೆ ಬಾಗಿಲಿಗೆ ಬಂದು ಜಾನುವಾರುಗಳಿಗೆ ರೋಗ ತಪಾಸಣೆ, ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ ಮತ್ತು ಔಷಧಿ ನೀಡುವ ಸುಸಜ್ಜಿತ ಉಚಿತ ಮೊಬೈಲ್ ಪಶುವೈದ್ಯಕೀಯ ವಾಹನ ಸೇವೆ.'
    },
    details: {
      en: 'Farmers can dial toll-free helpline 1962. A fully equipped custom ambulance with a veterinary surgeon, assistant, and essential drugs is dispatched to the farm. It supports emergency surgeries, artificial inseminations, and checks foot-and-mouth diseases locally.',
      kn: 'ರೈತರು ಉಚಿತ ಟೋಲ್-ಫ್ರೀ ಸಂಖ್ಯೆ ೧೯೬೨ ಗೆ ಕರೆ ಮಾಡಬಹುದು. ಪಶುವೈದ್ಯಾಧಿಕಾರಿ ಹಾಗೂ ಸಹಾಯಕರನ್ನು ಒಳಗೊಂಡ ಸುಸಜ್ಜಿತ ಅಂಬ್ಯುಲೆನ್ಸ್ ರೈತರ ಮನೆಬಾಗಿಲಿಗೆ ಬಂದು ಜಾನುವಾರುಗಳಿಗೆ ಚಿಕಿತ್ಸೆ ನೀಡುತ್ತದೆ. ಇದು ತುರ್ತು ಚಿಕಿತ್ಸೆ ಮತ್ತು ಕೃತಕ ಗರ್ಭಧಾರಣೆಗೆ ನೆರವಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Zero service fee emergency vet consultation and medication delivered directly to the farmers doorstep.',
      kn: 'ರೈತರ ಮನೆ ಬಾಗಿಲಿಗೆ ಯಾವುದೇ ಶುಲ್ಕವಿಲ್ಲದೆ ತುರ್ತು ಚಿಕಿತ್ಸೆ, ಜಾನುವಾರು ರಕ್ಷಣೆ ಮತ್ತು ಉಚಿತ ಔಷಧಿ ವಿತರಣೆ.'
    },
    eligibility: {
      en: 'Any dairy farmer or livestock keeper residing within recognized taluks of Karnataka.',
      kn: 'ಕರ್ನಾಟಕದ ಗ್ರಾಮೀಣ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ವಾಸವಿರುವ ಯಾವುದೇ ಜಾನುವಾರು ಸಾಕುಕರು/ಹೈನುಗಾರರು.'
    },
    documents: {
      en: ['No document required', 'Active mobile connection to call helpline 1962'],
      kn: ['ಯಾವುದೇ ದಾಖಲೆಗಳ ಅಗತ್ಯವಿಲ್ಲ', '೧೯೬೨ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಲು ಸಕ್ರಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ']
    },
    url: 'https://ahvs.karnataka.gov.in/'
  },
  {
    id: 'sch-14',
    category: 'agri',
    emoji: '🍂',
    title: {
      en: 'Krishi Aranya Protsaha Yojane (Agroforestry Support)',
      kn: 'ಕೃಷಿ ಅರಣ್ಯ ಪ್ರೋತ್ಸಾಹ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Get paid ₹100 per sapling to grow high-value timber trees',
      kn: 'ಕೃಷಿ ಭೂಮಿಯಲ್ಲಿ ಗಿಡಗಳನ್ನು ಬೆಳೆಸಲು ಪ್ರತಿ ಗಿಡಕ್ಕೆ ₹೧೦೦ ರಂತೆ ಪ್ರೋತ್ಸಾಹಧನ'
    },
    desc: {
      en: 'An agro-forestry program by the Karnataka Forest Department incentivizing farmers to plant forest saplings on their agricultural bunds.',
      kn: 'ಕೃಷಿ ಭೂಮಿಯ ಬದುಗಳ ಮೇಲೆ ಅರಣ್ಯ ಗಿಡಗಳನ್ನು ನೆಟ್ಟು ಬೆಳೆಸಲು ಪ್ರೋತ್ಸಾಹಿಸುವ ಕರ್ನಾಟಕ ಅರಣ್ಯ ಇಲಾಖೆಯ ವಿಶೇಷ ಯೋಜನೆ.'
    },
    details: {
      en: 'This program promotes environment protection and secondary farmer income. Farmers receive native saplings (sandalwood, teak, silver oak) at heavily subsidized rates. For every surviving tree at the end of Year 1, 2, and 3, the government credits ₹100 cash per sapling to their accounts.',
      kn: 'ಪರಿಸರ ಸಂರಕ್ಷಣೆ ಮತ್ತು ರೈತರ ಪರ್ಯಾಯ ಆದಾಯಕ್ಕಾಗಿ ಜಾರಿಗೆ ತಂದಿರುವ ಯೋಜನೆ. ತೇಗ, ಶ್ರೀಗಂಧದ ಗಿಡಗಳನ್ನು ಕನಿಷ್ಠ ದರದಲ್ಲಿ ಅರಣ್ಯ ಇಲಾಖೆ ನೀಡುತ್ತದೆ. ನೆಟ್ಟ ಗಿಡಗಳು ೧, ೨ ಹಾಗೂ ೩ ನೇ ವರ್ಷದಲ್ಲಿ ಜೀವಂತವಾಗಿರುವುದನ್ನು ಪರಿಶೀಲಿಸಿ ಪ್ರತಿ ಗಿಡಕ್ಕೆ ಒಟ್ಟು ₹೧೦೦ ಪ್ರೋತ್ಸಾಹಧನ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Yearly direct bank cash bonuses for tree survival (₹35 in Yr 1, ₹35 in Yr 2, and ₹30 in Yr 3 per tree).',
      kn: 'ಗಿಡಗಳು ಬದುಕುಳಿದಿರುವಿಕೆಯನ್ನು ಆಧರಿಸಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರ ಹಣ (೧ ನೇ ವರ್ಷ ₹೩೫, ೨ ನೇ ವರ್ಷ ₹೩೫, ಮತ್ತು ೩ ನೇ ವರ್ಷ ₹೩೦).'
    },
    eligibility: {
      en: 'All farmers possessing active landholder rights interested in planting timber trees on bunds.',
      kn: 'ಕೃಷಿ ಭೂಮಿಯ ಬದುಗಳ ಮೇಲೆ ಗಿಡಗಳನ್ನು ನೆಟ್ಟು ಬೆಳೆಸಲು ಆಸಕ್ತಿ ಮತ್ತು ಜಾಗ ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತರು.'
    },
    documents: {
      en: ['Land RTC (Pahani)', 'Sapling purchase receipt from Forest nursery', 'Bank Passbook copy', 'Aadhaar Card'],
      kn: ['ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಅರಣ್ಯ ಇಲಾಖೆ ನರ್ಸರಿಯಿಂದ ಗಿಡ ಖರೀದಿಸಿದ ರಶೀದಿ', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ']
    },
    url: 'https://aranya.gov.in/'
  },
  {
    id: 'sch-15',
    category: 'scholarship',
    emoji: '🚜',
    title: {
      en: 'Swavalambi Sarathi Cargo Vehicle Subsidy',
      kn: 'ಸ್ವಾವಲಂಬಿ ಸಾರಥಿ ಸರಕು ವಾಹನ ಸಹಾಯಧನ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Up to 50% subsidy to purchase mini transport cargo trucks',
      kn: 'ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಸಾಗಣೆಗೆ ಸರಕು ಸಾಗಣೆ ವಾಹನಗಳ ಖರೀದಿಗೆ ಶೇ. ೫೦ ಸಹಾಯಧನ'
    },
    desc: {
      en: 'Enables rural youths and farmer collectives to buy mini-freight cargo trucks to transport crops directly to city mandis, cutting middleman costs.',
      kn: 'ಗ್ರಾಮೀಣ ಯುವಕರು ಮತ್ತು ರೈತರು ತಮ್ಮ ಬೆಳೆಗಳನ್ನು ನಗರದ ಮಂಡಿಗಳಿಗೆ ನೇರವಾಗಿ ಸಾಗಿಸಲು ಮಿನಿ ಸರಕು ವಾಹನಗಳನ್ನು ಖರೀದಿಸಲು ಭಾರಿ ಸಬ್ಸಿಡಿ ನೀಡುತ್ತದೆ.'
    },
    details: {
      en: 'Administered under rural development and FPO frameworks, the scheme offers 50% subsidy (up to a limit of ₹3,00,000) on small commercial vehicles (like Tata Ace, Mahindra Bolero pik-up). This strengthens farm-to-mandi logistics and empowers farmers to bypass commission agents.',
      kn: 'ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಯೋಜನೆಗಳಡಿ ಸಣ್ಣ ವಾಣಿಜ್ಯ ವಾಹನಗಳ (ಟಾಟಾ ಏಸ್, ಬೊಲೆರೊ ಪಿಕ್-ಅಪ್ ಮುಂತಾದವು) ಖರೀದಿಗೆ ಶೇ. ೫೦ ಅಥವಾ ಗರಿಷ್ಠ ₹೩,೦೦,೦೦೦ ರಷ್ಟು ಸಬ್ಸಿಡಿ ನೀಡಲಾಗುತ್ತದೆ. ಇದು ದಲ್ಲಾಳಿಗಳ ಹಾವಳಿಯನ್ನು ತಪ್ಪಿಸಿ ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗೆ ನೇರ ಸಂಪರ್ಕ ಕಲ್ಪಿಸುತ್ತದೆ.'
    },
    benefits: {
      en: '₹3 Lakh capital subsidy on vehicle purchase, driving entrepreneurship and low-cost crop transport.',
      kn: 'ವಾಹನ ಖರೀದಿಯಲ್ಲಿ ಗರಿಷ್ಠ ₹೩ ಲಕ್ಷದವರೆಗೆ ಸಹಾಯಧನ, ಸಾರಿಗೆ ವೆಚ್ಚದಲ್ಲಿ ಭಾರಿ ಕಡಿತ ಮತ್ತು ಗ್ರಾಮೀಣ ಉದ್ಯೋಗಾವಕಾಶ.'
    },
    eligibility: {
      en: 'Unemployed rural youths, family members of farmers, or members of registered FPOs in Karnataka with valid commercial driving licenses.',
      kn: 'ವಾಣಿಜ್ಯ ಚಾಲನಾ ಪರವಾನಗಿ (Commercial DL) ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬದ ಯುವಕರು ಅಥವಾ ನೋಂದಾಯಿತ ಎಫ್‌ಪಿಒ (FPO) ಸದಸ್ಯರು.'
    },
    documents: {
      en: ['Valid Driving License (LMV/HMV commercial)', 'FRUITS FID or Farmer Identity card', 'Aadhaar Card copy', 'Income and Caste Certificate'],
      kn: ['ಮಾನ್ಯ ಚಾಲನಾ ಪರವಾನಗಿ (DL)', 'ಫ್ರೂಟ್ಸ್ FID ಅಥವಾ ರೈತ ಗುರುತಿನ ಚೀಟಿ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ', 'ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣ ಪತ್ರ']
    },
    url: 'https://sevasindhu.karnataka.gov.in/'
  },
  {
    id: 'sch-16',
    category: 'agri',
    emoji: '🧪',
    title: {
      en: 'Bhoo Siri Scheme (Soil Health Integration)',
      kn: 'ಭೂ ಸಿರಿ ಯೋಜನೆ'
    },
    tagline: {
      en: '₹2,500 additional subsidy for seed/fertilizer inputs to farmers using soil health cards',
      kn: 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಹೊಂದಿರುವ ರೈತರಿಗೆ ಬೀಜ/ಗೊಬ್ಬರ ಖರೀದಿಗೆ ₹೨,೫೦೦ ಸಹಾಯಧನ'
    },
    desc: {
      en: 'Encourages farmers to test soil nutrients and provides direct input financial aid to buy organic manure and micronutrient mixtures.',
      kn: 'ರೈತರು ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳನ್ನು ಪರೀಕ್ಷಿಸಲು ಉತ್ತೇಜಿಸುವ ಹಾಗೂ ಜೈವಿಕ ಗೊಬ್ಬರ ಮತ್ತು ಪೋಷಕಾಂಶಗಳ ಖರೀದಿಗೆ ನೇರ ಆರ್ಥಿಕ ನೆರವು ನೀಡುವ ಯೋಜನೆ.'
    },
    details: {
      en: 'To restore deteriorating soil health due to chemical over-fertilizer use, Bhoo Siri provides ₹2,500 cash incentive per crop cycle directly to farmers holding valid digital soil health cards to source green manures, bio-fertilizers, and zinc/boron micro-nutrients.',
      kn: 'ರಾಸಾಯನಿಕ ಗೊಬ್ಬರಗಳ ಅತಿಯಾದ ಬಳಕೆಯಿಂದ ಹಾಳಾಗುತ್ತಿರುವ ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ಸುಧಾರಿಸಲು, ಡಿಜಿಟಲ್ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಹೊಂದಿರುವ ರೈತರಿಗೆ ಸಾವಯವ ಗೊಬ್ಬರ ಹಾಗೂ ಇತರ ಲಘು ಪೋಷಕಾಂಶಗಳ ಖರೀದಿಗೆ ಪ್ರತಿ ಬೆಳೆ ಹಂಗಾಮಿಗೆ ₹೨,೫೦೦ ಸಹಾಯಧನ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Direct cash subsidy of ₹2,500 deposited in bank accounts through DBT for input purchase.',
      kn: 'ಬೀಜ ಮತ್ತು ಲಘು ಪೋಷಕಾಂಶಗಳ ಖರೀದಿಗೆ ₹೨,೫೦೦ ಸಹಾಯಧನ ಡಿಬಿಟಿ ಮೂಲಕ ರೈತರ ಖಾತೆಗೆ ಜಮೆ.'
    },
    eligibility: {
      en: 'Farmers holding valid Soil Health Cards issued by authorized state labs within Karnataka.',
      kn: 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಮಣ್ಣು ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯದಿಂದ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಪಡೆದ ರೈತರು.'
    },
    documents: {
      en: ['Soil Health Card', 'FRUITS FID', 'RTC (Pahani)', 'Aadhaar Card'],
      kn: ['ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ (Soil Health Card)', 'ಫ್ರೂಟ್ಸ್ FID', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ']
    },
    url: 'https://soilhealth.dac.gov.in/'
  },
  {
    id: 'sch-17',
    category: 'agri',
    emoji: '🍂',
    title: {
      en: 'Savayava Bhagya Yojana (Organic Farming Clusters)',
      kn: 'ಸಾವಯವ ಭಾಗ್ಯ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Financial grants to establish village level organic cluster farming',
      kn: 'ಗ್ರಾಮ ಮಟ್ಟದಲ್ಲಿ ಸಾವಯವ ಕೃಷಿ ಕೂಟಗಳ ಸ್ಥಾಪನೆಗೆ ಧನಸಹಾಯ'
    },
    desc: {
      en: 'Forms village level clusters to promote organic farming, offering financial aid for compost pit construction, seed banks, and organic certification.',
      kn: 'ಸಾವಯವ ಕೃಷಿಯನ್ನು ಉತ್ತೇಜಿಸಲು ಗ್ರಾಮ ಮಟ್ಟದಲ್ಲಿ ಕೃಷಿ ಕ್ಲಸ್ಟರ್‌ಗಳನ್ನು ರಚಿಸಿ, ಕಂಪೋಸ್ಟ್ ಹೊಂಡ ಮತ್ತು ಸಾವಯವ ಪ್ರಮಾಣೀಕರಣಕ್ಕೆ ಧನಸಹಾಯ ನೀಡುತ್ತದೆ.'
    },
    details: {
      en: 'Savayava Bhagya provides technical support and funds clusters (up to 100 hectares per village). Farmers receive financial grants to establish vermicompost units, bio-pesticide preparation units, and gets free third-party group organic certification to sell crops at premium prices.',
      kn: 'ಸಾವಯವ ಕೃಷಿ ಅಳವಡಿಕೆಗೆ ತಾಂತ್ರಿಕ ನೆರವು ಮತ್ತು ಪ್ರತಿ ಕ್ಲಸ್ಟರ್‌ಗೆ ಸಹಾಯಧನ ನೀಡುವ ಯೋಜನೆ. ವರ್ಮಿಕಂಪೋಸ್ಟ್ (ಎರೆಗೊಬ್ಬರ) ತಯಾರಿಕೆ, ಜೈವಿಕ ಕೀಟನಾಶಕ ಘಟಕ ಸ್ಥಾಪನೆ ಮತ್ತು ಉಚಿತ ಗುಂಪು ಸಾವಯವ ಪ್ರಮಾಣೀಕರಣ ಪಡೆಯಲು ನೆರವು ಒದಗಿಸಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Free organic input kits, compost pit construction subsidies, and accredited market linkage support.',
      kn: 'ಉಚಿತ ಸಾವಯವ ಕೃಷಿ ಕಿಟ್‌ಗಳು, ಕಂಪೋಸ್ಟ್ ಹೊಂಡ ನಿರ್ಮಾಣಕ್ಕೆ ಆರ್ಥಿಕ ನೆರವು ಮತ್ತು ಸಾವಯವ ಉತ್ಪನ್ನಗಳ ಮಾರಾಟಕ್ಕೆ ಮಾರುಕಟ್ಟೆ ಸಂಪರ್ಕ.'
    },
    eligibility: {
      en: 'Small and marginal farmers who are part of registered organic farmers cooperative societies in Karnataka.',
      kn: 'ನೋಂದಾಯಿತ ಸಾವಯವ ರೈತರ ಸಹಕಾರ ಸಂಘದಲ್ಲಿ ಸದಸ್ಯರಾಗಿರುವ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರು.'
    },
    documents: {
      en: ['Organic Cooperative Member Proof', 'Pahani RTC', 'FRUITS Farmer ID', 'Bank Passbook copy'],
      kn: ['ಸಾವಯವ ಸಹಕಾರ ಸಂಘದ ಸದಸ್ಯತ್ವ ಪತ್ರ', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಫ್ರೂಟ್ಸ್ FID', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ']
    },
    url: 'https://www.agri-organic.kar.nic.in/'
  },
  {
    id: 'sch-18',
    category: 'equipment',
    emoji: '⛲',
    title: {
      en: 'Karnataka Borewell Recharge Scheme',
      kn: 'ಅಂತರ್ಜಲ ಮರುಪೂರಣ ಮತ್ತು ಕೊಳವೆ ಬಾವಿ ರಿಚಾರ್ಜ್ ಯೋಜನೆ'
    },
    tagline: {
      en: '60% subsidy to construct localized rainwater harvesting pits around dry borewells',
      kn: 'ಒಣಗುತ್ತಿರುವ ಕೊಳವೆ ಬಾವಿಗಳ ಸುತ್ತ ಮಳೆನೀರು ಕೊಯ್ಲು ಹೊಂಡ ನಿರ್ಮಾಣಕ್ಕೆ ಶೇ. ೬೦ ಸಬ್ಸಿಡಿ'
    },
    desc: {
      en: 'Funds the construction of engineered rainwater recharge structures around failing open wells and borewells to raise regional water tables.',
      kn: 'ಅಂತರ್ಜಲ ಮಟ್ಟವನ್ನು ಹೆಚ್ಚಿಸಲು ಒಣಗುತ್ತಿರುವ ಕೊಳವೆ ಬಾವಿ ಹಾಗೂ ಬಾವಿಗಳ ಸುತ್ತ ವೈಜ್ಞಾನಿಕ ಮಳೆನೀರು ಕೊಯ್ಲು ರಚನೆ ನಿರ್ಮಾಣಕ್ಕೆ ಧನಸಹಾಯ ನೀಡುತ್ತದೆ.'
    },
    details: {
      en: 'To restore dying borewells in dry belts, the Minor Irrigation and Ground Water Department provides a 60% subsidy on building customized silt traps, filter beds, and recharge shafts around the borewells, securing sustainable crop irrigation water.',
      kn: 'ಒಣ ವಲಯಗಳ ಕೊಳವೆ ಬಾವಿಗಳಲ್ಲಿ ನೀರು ಹೆಚ್ಚಿಸಲು, ಸಣ್ಣ ನೀರಾವರಿ ಮತ್ತು ಅಂತರ್ಜಲ ಇಲಾಖೆಯು ಕೊಳವೆ ಬಾವಿಗಳ ಸುತ್ತ ಹೂಳು ಪತ್ತೆ ಹೊಂಡ, ಫಿಲ್ಟರ್ ಬೆಡ್ ಮತ್ತು ಅಂತರ್ಜಲ ಮರುಪೂರಣ ವ್ಯವಸ್ಥೆಯನ್ನು ನಿರ್ಮಿಸಲು ಶೇ. ೬೦ ರಷ್ಟು ಸಹಾಯಧನ ನೀಡುತ್ತದೆ.'
    },
    benefits: {
      en: 'Subsidized construction of heavy recharge pits, ensuring sustainable water supply for dry fields.',
      kn: 'ಮರುಪೂರಣ ಹೊಂಡಗಳ ನಿರ್ಮಾಣ ವೆಚ್ಚದಲ್ಲಿ ಭಾರಿ ಉಳಿತಾಯ ಹಾಗೂ ಕೊಳವೆ ಬಾವಿಗಳಲ್ಲಿ ನೀರಿನ ಜಲ ಮರುಸ್ಥಾಪನೆ.'
    },
    eligibility: {
      en: 'Farmers having functional or drying borewells with certified land titles in rain deficit areas.',
      kn: 'ಮಳೆ ಕೊರತೆಯಿರುವ ಪ್ರದೇಶಗಳಲ್ಲಿ ಒಣಗುತ್ತಿರುವ ಸ್ವಂತ ಕೊಳವೆ ಬಾವಿ ಹೊಂದಿರುವ ರೈತರು.'
    },
    documents: {
      en: ['Borewell ownership certificate', 'RTC (Pahani)', 'Estimated expenditure plan from approved engineer', 'FRUITS FID'],
      kn: ['ಕೊಳವೆ ಬಾವಿ ಒಡೆತನದ ದೃಢೀಕರಣ ಪತ್ರ', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಅನುಮೋದಿತ ಇಂಜಿನಿಯರ್‌ರಿಂದ ಪಡೆದ ಅಂದಾಜು ವೆಚ್ಚದ ಯೋಜನೆ', 'ಫ್ರೂಟ್ಸ್ FID']
    },
    url: 'https://mio.karnataka.gov.in/'
  },
  {
    id: 'sch-19',
    category: 'dairy',
    emoji: '🐐',
    title: {
      en: 'Karnataka Sheep and Goat Rearing Subsidy (FPO Support)',
      kn: 'ಕುರಿ ಮತ್ತು ಮೇಕೆ ಸಾಕಾಣಿಕೆ ಸಹಾಯಧನ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Financial grants to purchase livestock and construct rearing sheds',
      kn: 'ಕುರಿ-ಮೇಕೆ ಖರೀದಿ ಹಾಗೂ ಸುಸಜ್ಜಿತ ಕುರಿ ಕೊಟ್ಟಿಗೆ ನಿರ್ಮಾಣಕ್ಕೆ ಧನಸಹಾಯ'
    },
    desc: {
      en: 'Supports landless laborers and small farmers by providing 50% up to 90% subsidy on 20+1 sheep/goat units to boost dry-zone incomes.',
      kn: 'ಒಣ ವಲಯಗಳಲ್ಲಿ ಆದಾಯ ಹೆಚ್ಚಿಸಲು ಸಣ್ಣ ಕೃಷಿಕರು ಹಾಗೂ ಕೃಷಿ ಕಾರ್ಮಿಕರಿಗೆ ೨೦+೧ ಕುರಿ/ಮೇಕೆ ಘಟಕಗಳ ಖರೀದಿಗೆ ಶೇ. ೫೦ ರಿಂದ ಶೇ. ೯೦ ರಷ್ಟು ಸಹಾಯಧನ ನೀಡುತ್ತದೆ.'
    },
    details: {
      en: 'Managed by Sheep & Wool Development Corporation, this scheme builds secondary livelihood options. Small farmers receive high subsidy setups to buy high-yield breeds (like Bandur sheep in Mandya) and cash grants to build clean, elevated rearing sheds to prevent pest diseases.',
      kn: 'ಕುರಿ ಮತ್ತು ಉಣ್ಣೆ ಅಭಿವೃದ್ಧಿ ನಿಗಮದ ವತಿಯಿಂದ ಜಾನುವಾರು ಖರೀದಿಗೆ ನೆರವು. ಸಣ್ಣ ರೈತರಿಗೆ ಉತ್ತಮ ತಳಿಯ (ಮಂಡ್ಯದ ಬನ್ನೂರು ಕುರಿ ಮುಂತಾದವು) ಕುರಿಗಳ ಖರೀದಿಗೆ ಹಾಗೂ ವೈಜ್ಞಾನಿಕ ಕುರಿ ಕೊಟ್ಟಿಗೆ ನಿರ್ಮಾಣಕ್ಕೆ ಭಾರಿ ಸಹಾಯಧನ ಒದಗಿಸಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Direct capital subsidies on animal purchases, animal insurance, and state-backed veterinary care kits.',
      kn: 'ಕುರಿ-ಮೇಕೆಗಳ ಖರೀದಿ, ಉಚಿತ ವಿಮೆ ರಕ್ಷಣೆ ಹಾಗೂ ಪಶು ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸಾ ಕಿಟ್‌ಗಳ ಪೂರೈಕೆಯಲ್ಲಿ ಭಾರಿ ಸಹಾಯಧನ.'
    },
    eligibility: {
      en: 'Small landholders or landless rural residents in Karnataka registered with local animal husbandry bodies.',
      kn: 'ಸ್ಥಳೀಯ ಪಶುಸಂಗೋಪನೆ ಇಲಾಖೆಯಲ್ಲಿ ನೋಂದಾಯಿತರಾಗಿರುವ ಸಣ್ಣ ರೈತರು ಅಥವಾ ಕೃಷಿ ಕಾರ್ಮಿಕರು.'
    },
    documents: {
      en: ['Rural Resident Certificate', 'Caste and Income Certificate', 'Aadhaar Card copy', 'Bank Passbook copy'],
      kn: ['ಗ್ರಾಮೀಣ ವಾಸಸ್ಥಳ ದೃಢೀಕರಣ ಪತ್ರ', 'ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣ ಪತ್ರ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ']
    },
    url: 'https://karunadu.karnataka.gov.in/ksawdco/'
  },
  {
    id: 'sch-20',
    category: 'agri',
    emoji: '🌾',
    title: {
      en: 'Chief Minister Farmers Distress Relief Fund',
      kn: 'ಮುಖ್ಯಮಂತ್ರಿಗಳ ರೈತರ ಸಂಕಷ್ಟ ಪರಿಹಾರ ನಿಧಿ'
    },
    tagline: {
      en: 'Ex-gratia emergency relief for farm injuries and crop accidents',
      kn: 'ಕೃಷಿ ಅಪಘಾತ ಹಾಗೂ ಬೆಳೆ ನಷ್ಟದ ಆಕಸ್ಮಿಕಗಳಿಗೆ ತ್ವರಿತ ತುರ್ತು ಪರಿಹಾರ ನಿಧಿ'
    },
    desc: {
      en: 'Provides immediate financial compensation of up to ₹5 Lakhs to farming families during unforeseen critical accidents or crop burn disasters.',
      kn: 'ಕೃಷಿ ಕೆಲಸಗಳ ವೇಳೆ ಅಪಘಾತ ಅಥವಾ ಬೆಳೆ ಸುಟ್ಟು ಕರಕಲಾದಂತಹ ಅನಿರೀಕ್ಷಿತ ದುರಂತಗಳಿಗೆ ತುತ್ತಾದ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ₹೫ ಲಕ್ಷದವರೆಗೆ ತ್ವರಿತ ಆರ್ಥಿಕ ಪರಿಹಾರ.'
    },
    details: {
      en: 'This distress fund handles emergency relief. Under Mandya District FPO and revenue coordination, if a farmer suffers snake bites, agricultural machinery injuries, or sugarcane fire accidents on fields, the family is awarded direct emergency ex-gratia payouts directly to survive short term shocks.',
      kn: 'ಅನಿರೀಕ್ಷಿತ ಆಪತ್ತುಗಳ ಸಂದರ್ಭದಲ್ಲಿ ರೈತರ ಕುಟುಂಬಕ್ಕೆ ನೆರವಾಗಲು ಜಾರಿಗೆ ತಂದಿರುವ ತುರ್ತು ನಿಧಿ. ಕೃಷಿ ಕೆಲಸಗಳ ಸಂದರ್ಭದಲ್ಲಿ ಹಾವಿನ ಕಡಿತ, ಯಂತ್ರೋಪಕರಣಗಳಿಂದ ಗಾಯ ಅಥವಾ ಕಬ್ಬಿನ ಗದ್ದೆಗಳಿಗೆ ಆಕಸ್ಮಿಕ ಬೆಂಕಿ ಬಿದ್ದಂತಹ ಸಂದರ್ಭದಲ್ಲಿ ತ್ವರಿತ ಪರಿಹಾರ ಹಣ ಬಿಡುಗಡೆ ಮಾಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Quick emergency relief payouts up to ₹5 Lakhs directly deposited in distress bank accounts under 7 days.',
      kn: 'ಅಪಘಾತ ಅಥವಾ ದುರಂತ ಸಂಭವಿಸಿದ ೭ ದಿನಗಳ ಒಳಗೆ ಗರಿಷ್ಠ ₹೫ ಲಕ್ಷದವರೆಗೆ ತುರ್ತು ಆರ್ಥಿಕ ನೆರವು ಖಾತೆಗೆ ಜಮೆ.'
    },
    eligibility: {
      en: 'Farming families holding active land records or verified agricultural tenancy licenses in Karnataka.',
      kn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಅಥವಾ ದೃಢೀಕೃತ ಗೇಣಿ ಕೃಷಿ ಮಾಡುತ್ತಿರುವ ರೈತ ಕುಟುಂಬಗಳು.'
    },
    documents: {
      en: ['Police F.I.R or revenue inspector report', 'RTC Pahani of field', 'Aadhaar Card', 'Medical Injury or accident proof'],
      kn: ['ಪೊಲೀಸ್ ಎಫ್.ಐ.ಆರ್ ಅಥವಾ ಕಂದಾಯ ಅಧಿಕಾರಿ (RI) ವರದಿ', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಆಧಾರ್ ಕಾರ್ಡ್', 'ವೈದ್ಯಕೀಯ ಪ್ರಮಾಣ ಪತ್ರ ಅಥವಾ ದುರಂತದ ಪುರಾವೆ']
    },
    url: 'https://revenue.karnataka.gov.in/'
  },
  {
    id: 'sch-21',
    category: 'horti',
    emoji: '🐝',
    title: {
      en: 'Madhu Siri - Beekeeping Promotion Scheme',
      kn: 'ಮಧು ಸಿರಿ ಜೇನು ಸಾಕಾಣಿಕೆ ಉತ್ತೇಜಕ ಯೋಜನೆ'
    },
    tagline: {
      en: '75% subsidy on high-grade wooden beehives and colonies',
      kn: 'ಜೇನು ಸಾಕಾಣಿಕೆಗೆ ಪೆಟ್ಟಿಗೆ ಹಾಗೂ ಸಲಕರಣೆಗಳ ಖರೀದಿಗೆ ಶೇ. ೭೫ ಸಬ್ಸಿಡಿ'
    },
    desc: {
      en: 'Encourages cross-pollination and secondary farm profits by helping farmers set up premium honey-bee boxes on their land.',
      kn: 'ಬೆಳೆಗಳಲ್ಲಿ ಪರಾಗಸ್ಪರ್ಶ ಕ್ರಿಯೆಯನ್ನು ಹೆಚ್ಚಿಸಲು ಹಾಗೂ ಪರ್ಯಾಯ ಆದಾಯ ಗಳಿಸಲು ಜೇನು ಪೆಟ್ಟಿಗೆಗಳನ್ನು ಅಳವಡಿಸಲು ಸಹಾಯಧನ ನೀಡುತ್ತದೆ.'
    },
    details: {
      en: 'Administered by the Horticulture Department, Madhu Siri aids crop productivity through natural pollination. Farmers receive 75% subsidy on purchasing high-grade wooden beehives, bee colonies, honey extractors, and protection kits. Experts also provide free honey processing training.',
      kn: 'ತೋಟಗಾರಿಕೆ ಇಲಾಖೆಯ ವಿಶೇಷ ಯೋಜನೆ. ಜೇನು ಸಾಕಾಣಿಕೆ ಮೂಲಕ ಬೆಳೆಗಳ ಇಳುವರಿಯನ್ನು ನೈಸರ್ಗಿಕವಾಗಿ ಹೆಚ್ಚಿಸಲು ಜೇನು ಪೆಟ್ಟಿಗೆಗಳು, ಜೇನು ಕುಟುಂಬಗಳು ಹಾಗೂ ಜೇನು ತುಪ್ಪ ತೆಗೆಯುವ ಯಂತ್ರಗಳ ಖರೀದಿಗೆ ಶೇ. ೭೫ ರಷ್ಟು ಸಬ್ಸಿಡಿ ನೀಡಲಾಗುತ್ತದೆ. ಜೊತೆಗೆ ಉಚಿತ ತರಬೇತಿ ನೀಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: 'Up to 75% asset discount, free honey collection gear, and direct buyer connections for organic honey.',
      kn: 'ಸಲಕರಣೆಗಳ ಮೇಲೆ ಶೇ. ೭೫ ರವರೆಗೆ ರಿಯಾಯಿತಿ, ಉಚಿತ ತರಬೇತಿ ಕಿಟ್‌ಗಳು ಹಾಗೂ ಸಾವಯವ ಜೇನುತುಪ್ಪ ಮಾರಾಟಕ್ಕೆ ನೇರ ಮಾರುಕಟ್ಟೆ ಸಂಪರ್ಕ.'
    },
    eligibility: {
      en: 'Farmers owning organic or horticultural orchards with good plant diversity in Karnataka.',
      kn: 'ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳು ಅಥವಾ ಹಣ್ಣಿನ ತೋಟಗಳನ್ನು ಹೊಂದಿರುವ ಕರ್ನಾಟಕದ ಎಲ್ಲಾ ರೈತರು.'
    },
    documents: {
      en: ['Horticulture Farmer ID', 'Land RTC (Pahani)', 'Aadhaar Card copy', 'Bank Passbook'],
      kn: ['ತೋಟಗಾರಿಕೆ ಇಲಾಖೆಯ ರೈತ ಗುರುತಿನ ಚೀಟಿ', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ']
    },
    url: 'https://horticulture.karnataka.gov.in/'
  },
  {
    id: 'sch-22',
    category: 'agri',
    emoji: '📜',
    title: {
      en: 'Raitha Sanjeevini Farmers Personal Accident Insurance',
      kn: 'ರೈತ ಸಂಜೀವಿನಿ ವೈಯಕ್ತಿಕ ಅಪಘಾತ ವಿಮಾ ಯೋಜನೆ'
    },
    tagline: {
      en: 'Full premium state sponsored personal accident cover for registered farmers',
      kn: 'ನೋಂದಾಯಿತ ರೈತರಿಗೆ ಸಂಪೂರ್ಣ ಸರ್ಕಾರಿ ಪ್ರಾಯೋಜಿತ ಅಪಘಾತ ವಿಮಾ ರಕ್ಷಣೆ'
    },
    desc: {
      en: 'Fully state-funded accidental insurance cover providing up to ₹2 Lakhs in case of farm mishaps or fatal agricultural accidents in fields.',
      kn: 'ಕೃಷಿ ಕೆಲಸಗಳ ಸಮಯದಲ್ಲಿ ಸಂಭವಿಸಬಹುದಾದ ವೈಯಕ್ತಿಕ ಅಪಘಾತಗಳು ಅಥವಾ ಆಕಸ್ಮಿಕ ಮರಣಗಳಿಗೆ ₹೨ ಲಕ್ಷದವರೆಗೆ ವಿಮಾ ಪರಿಹಾರ ನೀಡುವ ಸಂಪೂರ್ಣ ಸರ್ಕಾರಿ ಪ್ರಾಯೋಜಿತ ಯೋಜನೆ.'
    },
    details: {
      en: 'Raitha Sanjeevini does not require any premium from farmers. The Agricultural Marketing Board pays 100% of the premium. If a registered farmer gets injured or meets with a fatal accident while operating machinery, digging borewells, or working on bunds, the claim is fast-tracked and paid in full.',
      kn: 'ಈ ಯೋಜನೆಗೆ ರೈತರು ಯಾವುದೇ ವಿಮಾ ಕಂತು (Premium) ಪಾವತಿಸುವ ಅಗತ್ಯವಿಲ್ಲ. ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಮಂಡಳಿಯೇ ಸಂಪೂರ್ಣ ಕಂತು ಪಾವತಿಸುತ್ತದೆ. ಹೊಲದಲ್ಲಿ ಕೆಲಸ ಮಾಡುವಾಗ ಜರುಗುವ ಅಪಘಾತಗಳಿಗೆ ತ್ವರಿತವಾಗಿ ವಿಮಾ ಪರಿಹಾರ ಹಣವನ್ನು ಮಂಜೂರು ಮಾಡಲಾಗುತ್ತದೆ.'
    },
    benefits: {
      en: '₹2 Lakh accidental death payout and ₹1 Lakh permanent disability payout, with zero premium cost to the farmer.',
      kn: 'ಅಪಘಾತ ಮರಣಕ್ಕೆ ₹೨ ಲಕ್ಷ ಹಾಗೂ ಶಾಶ್ವತ ಅಂಗವೈಕಲ್ಯಕ್ಕೆ ₹೧ ಲಕ್ಷದವರೆಗೆ ಪರಿಹಾರ, ಶೂನ್ಯ ಕಂತು ಪಾವತಿ ವೆಚ್ಚ.'
    },
    eligibility: {
      en: 'Registered active farmers in Karnataka aged between 15 to 70 years.',
      kn: 'ಕರ್ನಾಟಕದ ೧೫ ರಿಂದ ೭೦ ವರ್ಷ ವಯೋಮಿತಿಯೊಳಗಿನ ಎಲ್ಲಾ ನೋಂದಾಯಿತ ಸಕ್ರಿಯ ಕೃಷಿಕರು.'
    },
    documents: {
      en: ['Farmer FRUITS ID', 'RTC (Pahani) copy', 'Medical Autopsy or injury certificates', 'Aadhaar Card copy'],
      kn: ['ರೈತರ ಫ್ರೂಟ್ಸ್ FID', 'ಭೂಮಿಯ ಪಹಣಿ (RTC)', 'ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸೆ ಅಥವಾ ಮರಣೋತ್ತರ ಪರೀಕ್ಷೆ ವರದಿ', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ']
    },
    url: 'https://krishimaratavahini.karnataka.gov.in/'
  }
];

const CATEGORIES_MENU = [
  { value: 'All', label: 'All Schemes', labelKn: 'ಎಲ್ಲಾ ಯೋಜನೆಗಳು', labelHi: 'सभी योजनाएं', icon: <Layers className="w-4 h-4" /> },
  { value: 'agri', label: 'Agriculture', labelKn: 'ಕೃಷಿ ಯೋಜನೆಗಳು', labelHi: 'कृषि योजनाएं', icon: <Award className="w-4 h-4" /> },
  { value: 'irrigation', label: 'Micro-Irrigation', labelKn: 'ಹನಿ ನೀರಾವರಿ', labelHi: 'सूक्ष्म सिंचाई', icon: <Droplet className="w-4 h-4" /> },
  { value: 'dairy', label: 'Dairy & Livestock', labelKn: 'ಹೈನುಗಾರಿಕೆ/ಪಶುಸಂಗೋಪನೆ', labelHi: 'डेयरी और पशुपालन', icon: <Milk className="w-4 h-4" /> },
  { value: 'equipment', label: 'Farm Machinery', labelKn: 'ಕೃಷಿ ಯಂತ್ರೋಪಕರಣ', labelHi: 'कृषि मशीनरी', icon: <Tractor className="w-4 h-4" /> },
  { value: 'scholarship', label: 'SSP Scholarships', labelKn: 'ವಿದ್ಯಾರ್ಥಿವೇತನ', labelHi: 'छात्रवृत्ति', icon: <GraduationCap className="w-4 h-4" /> },
  { value: 'horti', label: 'Horticulture & Silk', labelKn: 'ತೋಟಗಾರಿಕೆ/ರೇಷ್ಮೆ', labelHi: 'बागवानी और रेशम', icon: <Trees className="w-4 h-4" /> }
];

const SCHEME_TITLE_HI: Record<string, string> = {
  'sch-1': 'पीएम किसान सम्मान निधि + कर्नाटक FRUITS',
  'sch-2': 'रैथा विद्या निधि छात्रवृत्ति',
  'sch-3': 'कर्नाटक ड्रिप सिंचाई सब्सिडी',
  'sch-4': 'कृषि भाग्य योजना',
  'sch-5': 'क्षीरे धारे डेयरी सहायता',
  'sch-6': 'कृषि यंत्रीकरण और यंत्रधारे योजना',
  'sch-7': 'रैथा सिरी मिलेट प्रोत्साहन योजना',
  'sch-8': 'कर्नाटक संरक्षण फसल बीमा',
  'sch-9': 'रेशम गूड़ा उत्पादन सब्सिडी',
  'sch-10': 'पॉलीहाउस और ग्रीनहाउस सहायता',
  'sch-11': 'रैता शक्ति डीजल सब्सिडी',
  'sch-12': 'सूर्यशक्ति किसान सोलर पंप योजना',
  'sch-13': 'पशु संजीविनी मोबाइल पशु चिकित्सा',
  'sch-14': 'कृषि अरण्य प्रोत्साहन योजना',
  'sch-15': 'स्वावलंबी सारथी वाहन सब्सिडी',
  'sch-16': 'भूमि सिरी मृदा स्वास्थ्य योजना',
  'sch-17': 'सावयव भाग्य जैविक खेती योजना',
  'sch-18': 'बोरवेल रिचार्ज योजना',
  'sch-19': 'भेड़ और बकरी पालन सब्सिडी',
  'sch-20': 'मुख्यमंत्री किसान संकट राहत निधि',
  'sch-21': 'मधु सिरी मधुमक्खी पालन योजना',
  'sch-22': 'रैथा संजीविनी व्यक्तिगत दुर्घटना बीमा',
};

const HINDI_DOCS = ['FRUITS/FID नंबर', 'आधार कार्ड', 'भूमि RTC/पहानी', 'बैंक पासबुक या विभागीय प्रमाणपत्र'];

export default function DepartmentDirectory() {
  const { lang } = useApp();
  const isKannada = lang === 'kn';
  const isHindi = lang === 'hi';
  const t = (en: string, kn: string, hi: string) => isKannada ? kn : isHindi ? hi : en;
  const categoryLabel = (cat?: typeof CATEGORIES_MENU[number]) => {
    if (!cat) return '';
    return isKannada ? cat.labelKn : isHindi ? cat.labelHi : cat.label;
  };
  const schemeText = (scheme: Scheme, field: 'title' | 'tagline' | 'desc' | 'details' | 'benefits' | 'eligibility') => {
    if (isKannada) return scheme[field].kn;
    if (!isHindi) return scheme[field].en;
    const title = SCHEME_TITLE_HI[scheme.id] || scheme.title.en;
    const category = categoryLabel(CATEGORIES_MENU.find(c => c.value === scheme.category));
    const copy = {
      title,
      tagline: `${category} के लिए सत्यापित सरकारी सहायता और आवेदन मार्गदर्शन`,
      desc: `${title} किसानों को सब्सिडी, वित्तीय सहायता और आधिकारिक पोर्टल के माध्यम से आवेदन सुविधा देता है। पात्र किसान दस्तावेज तैयार रखकर सीधे सरकारी पोर्टल पर आवेदन कर सकते हैं।`,
      details: `इस योजना में आवेदन से पहले FRUITS/FID, भूमि रिकॉर्ड, आधार और बैंक विवरण तैयार रखें। विभाग पात्रता जांच के बाद सहायता राशि, उपकरण सहायता, बीमा लाभ या प्रशिक्षण सुविधा उपलब्ध कराता है।`,
      benefits: `पात्र किसानों को लागत में कमी, नकद सहायता, उपकरण/सिंचाई सब्सिडी, बीमा सुरक्षा या शिक्षा/पशुपालन से जुड़े लाभ मिल सकते हैं।`,
      eligibility: `कर्नाटक के पात्र किसान, किसान परिवार या संबंधित लाभार्थी जिनके पास वैध दस्तावेज और विभागीय नियमों के अनुसार पात्रता हो।`,
    };
    return copy[field];
  };
  const schemeDocuments = (scheme: Scheme) => isKannada ? scheme.documents.kn : isHindi ? HINDI_DOCS : scheme.documents.en;

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

  // Filter schemes
  const filteredSchemes = useMemo(() => {
    return SCHEMES_DATA.filter(s => {
      const titleText = schemeText(s, 'title');
      const descText = schemeText(s, 'desc');
      const taglineText = schemeText(s, 'tagline');
      
      const matchesSearch = 
        titleText.toLowerCase().includes(searchTerm.toLowerCase()) ||
        descText.toLowerCase().includes(searchTerm.toLowerCase()) ||
        taglineText.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, isKannada, isHindi]);

  // Separate featured schemes
  const featuredSchemes = useMemo(() => {
    return SCHEMES_DATA.filter(s => s.isFeatured);
  }, []);

  return (
    <div className="min-h-screen bg-[#fcfbfa] dark:bg-[#0c0c0e] text-[#1c1917] dark:text-[#e7e5e4] pt-[72px] transition-colors duration-300 font-sans">
      
      {/* Editorial Header */}
      <div className="max-w-7xl mx-auto px-4 pt-10 pb-6 border-b border-stone-200/60 dark:border-stone-800/80">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-stone-500 uppercase tracking-widest text-[10px] font-bold">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{t('National & State Subsidies', 'ರಾಷ್ಟ್ರೀಯ ಮತ್ತು ರಾಜ್ಯ ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿಗಳು', 'राष्ट्रीय और राज्य सरकारी सब्सिडियां')}</span>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl tracking-tight text-stone-900 dark:text-white leading-none mb-3">
              {t('Karnataka Schemes', 'ಕರ್ನಾಟಕ ಕೃಷಿ ಯೋಜನೆಗಳು', 'कर्नाटक कृषि योजनाएं')}
            </h1>
            <p className="text-stone-500 dark:text-stone-400 text-sm md:text-base max-w-2xl leading-relaxed">
              {t(
                'Browse verified central and state agriculture subsidies, drip irrigation grants, dairy bonuses, and student scholarships. Direct apple-grade news layouts with secure outbound links.',
                'ಕರ್ನಾಟಕದ ರೈತರಿಗಾಗಿ ಸಬ್ಸಿಡಿಗಳು, ಪ್ರೋತ್ಸಾಹಧನಗಳು, ಡ್ರಿಪ್ ನೀರಾವರಿ ಯೋಜನೆಗಳು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನಗಳ ಸಮಗ್ರ ಮಾಹಿತಿ ಕೋಶ. ರೈತಮಿತ್ರ ನೇರ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳಿಗೆ ಸಂಪರ್ಕಿಸುತ್ತದೆ.',
                'कर्नाटक के किसानों के लिए सत्यापित केंद्र और राज्य कृषि सब्सिडी, ड्रिप सिंचाई अनुदान, डेयरी सहायता और छात्रवृत्ति की पूरी जानकारी। यहां से सीधे आधिकारिक पोर्टल पर आवेदन कर सकते हैं।'
              )}
            </p>
          </div>

          {/* Search Inputs inside Header */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('Search subsidies...', 'ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ...', 'योजनाएं खोजें...')}
              className="w-full text-xs pl-9 pr-4 py-2.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-[#2d2a26] dark:text-white placeholder-stone-400 outline-none focus:border-stone-400 dark:focus:border-stone-600 transition-colors shadow-sm"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Categories Apple News Horizontal Scrolling Bar */}
        <div className="flex gap-2.5 overflow-x-auto pt-6 pb-2 scrollbar-none select-none">
          {CATEGORIES_MENU.map(cat => {
            const isActive = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-4 py-2 text-xs font-semibold rounded-full border flex items-center gap-1.5 transition-all duration-200 ${
                  isActive
                    ? 'bg-[#1c1917] text-white border-[#1c1917] dark:bg-stone-200 dark:text-stone-950 dark:border-stone-200 shadow-md'
                    : 'bg-white text-stone-600 dark:bg-stone-900 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                }`}
              >
                {cat.icon}
                <span>{categoryLabel(cat)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* === FEATURED SCHEMES EDITORIAL COVER ROW (Only visible on 'All' category filter) === */}
        {selectedCategory === 'All' && !searchTerm && (
          <div className="mb-12">
            <h2 className="font-serif text-2xl text-stone-900 dark:text-white mb-6 flex items-center gap-2 select-none">
              <BookOpen className="w-5 h-5 text-emerald-500" />
              {t('Top Stories', 'ಇಂದಿನ ಮುಖ್ಯಾಂಶಗಳು', 'मुख्य योजनाएं')}
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              {featuredSchemes.map((scheme) => (
                <motion.div
                  key={scheme.id}
                  whileHover={{ y: -6 }}
                  onClick={() => setSelectedScheme(scheme)}
                  className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800/80 overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div className="p-6 md:p-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-4xl">{scheme.emoji}</span>
                      <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 px-3 py-1 rounded-full uppercase tracking-wider select-none">
                        {t('Featured Scheme', 'ಜನಪ್ರಿಯ ಯೋಜನೆ', 'विशेष योजना')}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-serif text-xl md:text-2xl font-bold text-stone-900 dark:text-white leading-tight group-hover:text-emerald-600 transition-colors">
                        {schemeText(scheme, 'title')}
                      </h3>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
                        {schemeText(scheme, 'tagline')}
                      </p>
                    </div>

                    <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed line-clamp-3">
                      {schemeText(scheme, 'desc')}
                    </p>
                  </div>

                  <div className="px-6 py-4 bg-stone-50 dark:bg-stone-950 border-t border-stone-200/40 dark:border-stone-800/60 flex items-center justify-between select-none">
                    <span className="text-[10px] font-bold text-stone-400 uppercase">
                      {t('Learn More & Apply', 'ಯೋಜನೆ ಮಾಹಿತಿ ಪಡೆಯಿರಿ', 'जानकारी लें और आवेदन करें')}
                    </span>
                    <span className="text-xs font-bold text-stone-800 dark:text-white inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      {t('Open Details', 'ವಿವರಗಳು', 'विवरण खोलें')} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* === ALL SCHEMES EDITORIAL GRID === */}
        <div className="space-y-6">
          <h2 className="font-serif text-2xl text-stone-900 dark:text-white mb-6 flex items-center gap-2 select-none">
            <Layers className="w-5 h-5 text-emerald-500" />
            {isKannada 
              ? `${selectedCategory === 'All' ? 'ಎಲ್ಲಾ ಸಬ್ಸಿಡಿಗಳು' : categoryLabel(CATEGORIES_MENU.find(c => c.value === selectedCategory))}`
              : isHindi
              ? `${selectedCategory === 'All' ? 'सभी सब्सिडियां' : categoryLabel(CATEGORIES_MENU.find(c => c.value === selectedCategory))}`
              : `${selectedCategory === 'All' ? 'All Subsidies' : categoryLabel(CATEGORIES_MENU.find(c => c.value === selectedCategory))}`
            }
            <span className="text-xs text-stone-400 font-normal">
              ({filteredSchemes.length} {t('schemes found', 'ಯೋಜನೆಗಳು ಲಭ್ಯ', 'योजनाएं मिलीं')})
            </span>
          </h2>

          {filteredSchemes.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl">
              <Search className="w-12 h-12 mx-auto text-stone-300 dark:text-stone-700 mb-3 animate-pulse" />
              <p className="text-stone-500 font-semibold">{t('No schemes match your search criteria.', 'ಯಾವುದೇ ಫಲಿತಾಂಶಗಳು ಸಿಗಲಿಲ್ಲ.', 'आपकी खोज से मेल खाती कोई योजना नहीं मिली.')}</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSchemes.map((scheme, idx) => (
                <motion.div
                  key={scheme.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.05, 0.3) }}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedScheme(scheme)}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/80 overflow-hidden hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div className="p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-stone-50 dark:bg-stone-950 flex items-center justify-center text-2xl shadow-inner select-none">
                        {scheme.emoji}
                      </div>
                      <span className="text-[8.5px] font-bold border border-stone-200 dark:border-stone-800 text-stone-400 uppercase tracking-widest px-2.5 py-0.5 rounded-full select-none">
                        {categoryLabel(CATEGORIES_MENU.find(c => c.value === scheme.category))}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-serif text-base font-bold text-stone-900 dark:text-white leading-snug line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        {schemeText(scheme, 'title')}
                      </h3>
                      <p className="text-[10px] text-stone-400 uppercase font-bold tracking-wider line-clamp-1">
                        {schemeText(scheme, 'tagline')}
                      </p>
                    </div>

                    <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed line-clamp-3">
                      {schemeText(scheme, 'desc')}
                    </p>
                  </div>

                  <div className="px-5 py-3.5 bg-stone-50 dark:bg-stone-950 border-t border-stone-200/40 dark:border-stone-800/60 flex items-center justify-between select-none">
                    <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      {t('View Requirements', 'ಮಾಹಿತಿ ವೀಕ್ಷಿಸಿ', 'आवश्यकताएं देखें')}
                    </span>
                    <ChevronRight className="w-4 h-4 text-stone-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* === APPLE NEWS STYLE EDITORIAL MODAL FOR SCHEME DETAILS === */}
      <AnimatePresence>
        {selectedScheme && (
          <div 
            className="fixed inset-0 bg-stone-900/60 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedScheme(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 30 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 30 }}
              transition={{ type: 'spring', duration: 0.4 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-stone-900 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-stone-200 dark:border-stone-800 relative select-none"
            >
              {/* Modal Cover Image Banner */}
              <div className="h-44 bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent relative p-8 flex flex-col justify-end border-b border-stone-200/60 dark:border-stone-800/80">
                <button 
                  onClick={() => setSelectedScheme(null)}
                  className="absolute top-4 right-4 bg-black/40 text-white hover:bg-black/60 rounded-full p-2 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{selectedScheme.emoji}</span>
                    <span className="text-[9px] font-bold bg-[#1c1917] text-white dark:bg-stone-200 dark:text-stone-950 px-3 py-1 rounded-full uppercase tracking-wider">
                      {categoryLabel(CATEGORIES_MENU.find(c => c.value === selectedScheme.category))}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl md:text-2xl font-bold text-stone-900 dark:text-white leading-tight">
                    {schemeText(selectedScheme, 'title')}
                  </h2>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 md:p-8 space-y-6">
                
                {/* Description */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">
                    {t('Scheme Scope', 'ಯೋಜನೆಯ ಉದ್ದೇಶ', 'योजना का उद्देश्य')}
                  </span>
                  <p className="text-xs md:text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-medium">
                    {schemeText(selectedScheme, 'desc')}
                  </p>
                </div>

                {/* Subsidies Details / Operational Details */}
                <div className="bg-[#fcfbfa] dark:bg-stone-950/40 border border-stone-200/60 dark:border-stone-800/80 rounded-2xl p-4 md:p-5 space-y-2.5">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
                    <span className="text-[10.5px] font-bold text-stone-800 dark:text-white uppercase tracking-wider">
                      {t('Financial Aid & Benefits', 'ಸಹಾಯಧನ ಮತ್ತು ಸೌಲಭ್ಯಗಳು', 'वित्तीय सहायता और लाभ')}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {schemeText(selectedScheme, 'benefits')}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed pt-2 border-t border-stone-200/50 dark:border-stone-800/50">
                    {schemeText(selectedScheme, 'details')}
                  </p>
                </div>

                {/* Grid for Eligibility & Requirements */}
                <div className="grid md:grid-cols-2 gap-4">
                  
                  {/* Eligibility */}
                  <div className="bg-stone-50 dark:bg-stone-950/20 border border-stone-200/40 dark:border-stone-800/40 p-4 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">
                      {t('Eligibility Criteria', 'ಅರ್ಹತೆಗಳು', 'पात्रता मानदंड')}
                    </span>
                    <p className="text-xs text-stone-700 dark:text-stone-300 font-semibold leading-relaxed">
                      {schemeText(selectedScheme, 'eligibility')}
                    </p>
                  </div>

                  {/* Documents Required */}
                  <div className="bg-stone-50 dark:bg-stone-950/20 border border-stone-200/40 dark:border-stone-800/40 p-4 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">
                      {t('Required Documents', 'ಅಗತ್ಯ ದಾಖಲೆಗಳು', 'आवश्यक दस्तावेज')}
                    </span>
                    <ul className="space-y-1.5">
                      {schemeDocuments(selectedScheme).map((doc, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-xs text-stone-600 dark:text-stone-400">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span className="truncate">{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* Outbound Link Actions */}
                <div className="space-y-3 pt-4 border-t border-stone-200/60 dark:border-stone-800/80">
                  <div className="flex items-center gap-2 text-[10px] text-stone-400 font-medium">
                    <FileText className="w-4 h-4 text-stone-300" />
                    <span>{t('Verified Direct Redirect to State Department', 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗೆ ಸುರಕ್ಷಿತ ಮರುನಿರ್ದೇಶನ', 'राज्य विभाग के आधिकारिक पोर्टल पर सुरक्षित लिंक')}</span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button 
                      onClick={() => setSelectedScheme(null)}
                      className="w-full sm:w-1/3 py-2.5 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-950 rounded-xl text-xs font-semibold text-stone-500 transition-colors"
                    >
                      {t('Dismiss', 'ಹಿಂದೆ', 'बंद करें')}
                    </button>
                    
                    <a
                      href={selectedScheme.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-emerald-500/10"
                    >
                      {t('Apply on Official Portal', 'ಅಧಿಕೃತ ಜಾಲತಾಣದಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ', 'आधिकारिक पोर्टल पर आवेदन करें')} 
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
