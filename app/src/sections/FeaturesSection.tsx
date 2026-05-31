import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sprout, IndianRupee, Store, TrendingUp } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut' as const,
    },
  },
};

const DATA: Record<string, Record<string, Record<string, {
  crops: { en: string; kn: string };
  scheme: { en: string; kn: string };
  vendors: { en: string; kn: string };
  forecast: { en: string; kn: string };
}>>> = {
  'Red Soil': {
    'Small': {
      'Low': {
        crops: {
          en: 'Ragi (Finger Millet) & Cowpea: High drought tolerance, completes yield in 110 days.',
          kn: 'ರಾಗಿ ಮತ್ತು ಅಲಸಂದಿ: ಹೆಚ್ಚಿನ ಬರ ನಿರೋಧಕ ಶಕ್ತಿ, ೧೧೦ ದಿನಗಳಲ್ಲಿ ಇಳುವರಿ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.'
        },
        scheme: {
          en: 'Pradhan Mantri Fasal Bima Yojana: Drought cover crop insurance up to ₹15,000/acre.',
          kn: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ: ಬರಗಾಲದ ಬೆಳೆ ವಿಮೆ ಎಕರೆಗೆ ₹೧೫,೦೦೦ ವರೆಗೆ.'
        },
        vendors: {
          en: 'Mandya FPO Procurement Hub: Direct ragi buyback at ₹3,200/qtl.',
          kn: 'ಮಂಡ್ಯ ಎಫ್‌ಪಿಒ ಸಂಗ್ರಹಣಾ ಕೇಂದ್ರ: ₹೩,೨೦೦/ಕ್ವಿಂಟಾಲ್‌ನಲ್ಲಿ ನೇರ ರಾಗಿ ಖರೀದಿ.'
        },
        forecast: {
          en: 'Ragi prices expected to rise 5% due to regional dry spells. Optimal harvest: Sept.',
          kn: 'ಪ್ರಾದೇಶಿಕ ಬರದಿಂದಾಗಿ ರಾಗಿ ಬೆಲೆ ಶೇ. ೫ ರಷ್ಟು ಹೆಚ್ಚಾಗುವ ನಿರೀಕ್ಷೆಯಿದೆ. ಸುಗ್ಗಿಯ ಕಾಲ: ಸೆಪ್ಟೆಂಬರ್.'
        }
      },
      'Medium': {
        crops: {
          en: 'Groundnut & Maize: Balanced nutrient requirements, optimal sowing spacing.',
          kn: 'ನೆಲಗಡಲೆ ಮತ್ತು ಜೋಳ: ಸಮತೋಲಿತ ಪೋಷಕಾಂಶಗಳ ಅವಶ್ಯಕತೆ, ಸೂಕ್ತ ಬಿತ್ತನೆ ಅಂತರ.'
        },
        scheme: {
          en: 'PM-KISAN Scheme: Direct benefit transfer of ₹6,000 yearly for small farm support.',
          kn: 'ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆ: ಸಣ್ಣ ರೈತರ ನೆರವಿಗಾಗಿ ವಾರ್ಷಿಕ ₹೬,೦೦೦ ನೇರ ನಗದು ವರ್ಗಾವಣೆ.'
        },
        vendors: {
          en: 'Koppa Taluk Cooperatives: Guaranteed seed distribution and procurement.',
          kn: 'ಕೊಪ್ಪ ತಾಲೂಕು ಸಹಕಾರ ಸಂಘಗಳು: ಖಾತರಿಪಡಿಸಿದ ಬೀಜ ವಿತರಣೆ ಮತ್ತು ಸಂಗ್ರಹಣೆ.'
        },
        forecast: {
          en: 'Groundnut demand steady. Recommended weeding at 21 days for 15% higher yield.',
          kn: 'ನೆಲಗಡಲೆ ಬೇಡಿಕೆ ಸ್ಥಿರವಾಗಿದೆ. ಶೇ. ೧೫ ರಷ್ಟು ಹೆಚ್ಚಿನ ಇಳುವರಿಗಾಗಿ ೨೧ ದಿನಗಳಲ್ಲಿ ಕಳೆ ತೆಗೆಯಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.'
        }
      },
      'High': {
        crops: {
          en: 'Pomegranate & Horticultural Crops: Premium value crops suited for drip setup.',
          kn: 'ದಾಳಿಂಬೆ ಮತ್ತು ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳು: ಹನಿ ನೀರಾವರಿ ಸ್ಥಾಪನೆಗೆ ಸೂಕ್ತವಾದ ಪ್ರೀಮಿಯಂ ಮೌಲ್ಯದ ಬೆಳೆಗಳು.'
        },
        scheme: {
          en: 'Krishi Bhagya Subsidy: 90% subsidy on farm ponds, polyhouses and micro-sprinklers.',
          kn: 'ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ: ಕೃಷಿ ಹೊಂಡಗಳು, ಪಾಲಿಹೌಸ್‌ಗಳು ಮತ್ತು ಸೂಕ್ಷ್ಮ ಸಿಂಪಡಕಗಳ ಮೇಲೆ ಶೇ. ೯೦ ರಷ್ಟು ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Mysore Export Agency: Premium grade pomegranate contract buyback.',
          kn: 'ಮೈಸೂರು ರಫ್ತು ಸಂಸ್ಥೆ: ಪ್ರೀಮಿಯಂ ದರ್ಜೆಯ ದಾಳಿಂಬೆ ಒಪ್ಪಂದದ ಖರೀದಿ.'
        },
        forecast: {
          en: 'High market demand. Spot prices currently up 12% in Bangalore APMC.',
          kn: 'ಹೆಚ್ಚಿನ ಮಾರುಕಟ್ಟೆ ಬೇಡಿಕೆ. ಬೆಂಗಳೂರು ಎಪಿಎಂಸಿಯಲ್ಲಿ ಪ್ರಸ್ತುತ ಬೆಲೆಗಳು ಶೇ. ೧೨ ರಷ್ಟು ಹೆಚ್ಚಾಗಿದೆ.'
        }
      }
    },
    'Medium': {
      'Low': {
        crops: {
          en: 'Sorghum & Green Gram: Dryland farming intercropping system, nitrogen fixing.',
          kn: 'ಜೋಳ ಮತ್ತು ಹೆಸರು ಬೇಳೆ: ಒಣಭೂಮಿ ಕೃಷಿ ಮಿಶ್ರ ಬೇಸಾಯ ಪದ್ಧತಿ, ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣ.'
        },
        scheme: {
          en: 'National Food Security Mission: 50% subsidy on hybrid seeds and bio-fertilizers.',
          kn: 'ರಾಷ್ಟ್ರೀಯ ಆಹಾರ ಭದ್ರತಾ ಮಿಷನ್: ಹೈಬ್ರಿಡ್ ಬೀಜಗಳು ಮತ್ತು ಜೈವಿಕ ಗೊಬ್ಬರಗಳ ಮೇಲೆ ಶೇ. ೫೦ ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Maddur APMC Commission Agent #14: Direct wholesale procurement.',
          kn: 'ಮದ್ದೂರು ಎಪಿಎಂಸಿ ಕಮಿಷನ್ ಏಜೆಂಟ್ #೧೪: ನೇರ ಸಗಟು ಸಂಗ್ರಹಣೆ.'
        },
        forecast: {
          en: 'Stable demand. Green gram harvest optimal under dry soil moisture levels.',
          kn: 'ಸ್ಥಿರ ಬೇಡಿಕೆ. ಒಣ ಮಣ್ಣಿನ ತೇವಾಂಶದಲ್ಲಿ ಹೆಸರು ಬೇಳೆ ಕೊಯ್ಲು ಸೂಕ್ತವಾಗಿದೆ.'
        }
      },
      'Medium': {
        crops: {
          en: 'Mulberry & Sericulture: Profitable silk cocoon farming, weekly harvesting cycle.',
          kn: 'ಹಿಪ್ಪುನೇರಳೆ ಮತ್ತು ರೇಷ್ಮೆ ಕೃಷಿ: ಲಾಭದಾಯಕ ರೇಷ್ಮೆ ಗೂಡು ಸಾಕಣೆ, ಸಾಪ್ತಾಹಿಕ ಕೊಯ್ಲು ಚಕ್ರ.'
        },
        scheme: {
          en: 'Silk Board Cocoon Subsidy: Direct cocoon incentive of ₹10,000 per crop batch.',
          kn: 'ರೇಷ್ಮೆ ಮಂಡಳಿ ಗೂಡು ಸಬ್ಸಿಡಿ: ಪ್ರತಿ ಬೆಳೆ ಬ್ಯಾಚ್‌ಗೆ ₹೧೦,೦೦೦ ರೇಷ್ಮೆ ಗೂಡು ಪ್ರೋತ್ಸಾಹಕ.'
        },
        vendors: {
          en: 'Ramanagara Silk Market: India\'s largest cocoon e-auction platform access.',
          kn: 'ರಾಮನಗರ ರೇಷ್ಮೆ ಮಾರುಕಟ್ಟೆ: ಭಾರತದ ಅತಿ ದೊಡ್ಡ ಇ-ಹರಾಜು ವೇದಿಕೆಯ ಪ್ರವೇಶ.'
        },
        forecast: {
          en: 'Cocoon prices currently trading at peak high ₹650/kg for bivoltine cocoons.',
          kn: 'ಬೈವೋಲ್ಟಿನ್ ರೇಷ್ಮೆ ಗೂಡುಗಳ ಬೆಲೆ ಪ್ರಸ್ತುತ ₹೬೫0/ಕೆಜಿ ತಲುಪಿದೆ.'
        }
      },
      'High': {
        crops: {
          en: 'Red Gram (Tur) & Sugarcane: High-yielding intercropping, optimized water scheduling.',
          kn: 'ತೊಗರಿ ಬೇಳೆ ಮತ್ತು ಕಬ್ಬು: ಹೆಚ್ಚಿನ ಇಳುವರಿ ನೀಡುವ ಮಿಶ್ರ ಬೆಳೆ, ಆಪ್ಟಿಮೈಸ್ಡ್ ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ.'
        },
        scheme: {
          en: 'Suvarna Krishi Yojana: 75% subsidy on customized agricultural farm machinery.',
          kn: 'ಸುವರ್ಣ ಕೃಷಿ ಯೋಜನೆ: ಕಸ್ಟಮೈಸ್ ಮಾಡಿದ ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳ ಮೇಲೆ ಶೇ. ೭೫ ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Mandya Sugar Factory (MySugar): Integrated sugarcane crushing contract.',
          kn: 'ಮಂಡ್ಯ ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆ (ಮೈಶುಗರ್): ಕಬ್ಬು ಅರೆಯುವ ಒಪ್ಪಂದ.'
        },
        forecast: {
          en: 'Sugarcane supply forecast tight. Factory payout rates raised to ₹3,150/ton.',
          kn: 'ಕಬ್ಬು ಪೂರೈಕೆ ಕೊರತೆಯಿದೆ. ಕಾರ್ಖಾನೆ ಪಾವತಿ ದರವನ್ನು ಪ್ರತಿ ಟನ್‌ಗೆ ₹೩,೧೫0 ಕ್ಕೆ ಏರಿಸಲಾಗಿದೆ.'
        }
      }
    },
    'Large': {
      'Low': {
        crops: {
          en: 'Fodder Crops & Castor: Low maintenance, soil conservation properties.',
          kn: 'ಮೇವು ಬೆಳೆಗಳು ಮತ್ತು ಹರಳು: ಕಡಿಮೆ ನಿರ್ವಹಣೆ, ಮಣ್ಣು ಸಂರಕ್ಷಣಾ ಗುಣಲಕ್ಷಣಗಳು.'
        },
        scheme: {
          en: 'Fodder Development Scheme: Free seed minikits distributed through veterinary offices.',
          kn: 'ಮೇವು ಅಭಿವೃದ್ಧಿ ಯೋಜನೆ: ಪಶುವೈದ್ಯಕೀಯ ಕಚೇರಿಗಳ ಮೂಲಕ ಉಚಿತ ಬೀಜದ ಮಿನಿಕಿಟ್‌ಗಳ ವಿತರಣೆ.'
        },
        vendors: {
          en: 'Mandya Milk Union (MANMUL): Regular fodder supply contracts.',
          kn: 'ಮಂಡ್ಯ ಹಾಲು ಒಕ್ಕೂಟ (ಮನ್ಮುಲ್): ನಿಯಮಿತ ಮೇವು ಪೂರೈಕೆ ಒಪ್ಪಂದಗಳು.'
        },
        forecast: {
          en: 'Constant local livestock demand. Harvest every 45 days for optimal feed quality.',
          kn: 'ಸ್ಥಳೀಯ ಜಾನುವಾರುಗಳಿಗೆ ನಿರಂತರ ಬೇಡಿಕೆ. ಸೂಕ್ತ ಮೇವಿನ ಗುಣಮಟ್ಟಕ್ಕಾಗಿ ಪ್ರತಿ ೪೫ ದಿನಗಳಿಗೊಮ್ಮೆ ಕೊಯ್ಲು ಮಾಡಿ.'
        }
      },
      'Medium': {
        crops: {
          en: 'Sunflower & Red Gram: Semi-arid oilseed cultivation, high drought resilience.',
          kn: 'ಸೂರ್ಯಕಾಂತಿ ಮತ್ತು ತೊಗರಿ ಬೇಳೆ: ಅರೆ-ಶುಷ್ಕ ಎಣ್ಣೆಬೀಜ ಕೃಷಿ, ಹೆಚ್ಚಿನ ಬರ ನಿರೋಧಕತೆ.'
        },
        scheme: {
          en: 'NFSM-Oilseeds Subsidy: Assistance of ₹2,500 per hectare for sunflower farming.',
          kn: 'ಎಣ್ಣೆಬೀಜ ಸಬ್ಸಿಡಿ: ಸೂರ್ಯಕಾಂತಿ ಕೃಷಿಗೆ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೨,೫೦೦ ಸಹಾಯಧನ.'
        },
        vendors: {
          en: 'Mysore Oil Mill Cooperatives: Direct sunflower seed oil extraction buyback.',
          kn: 'ಮೈಸೂರು ಎಣ್ಣೆ ಗಿರಣಿ ಸಹಕಾರ ಸಂಘಗಳು: ನೇರ ಸೂರ್ಯಕಾಂತಿ ಬೀಜ ಖರೀದಿ.'
        },
        forecast: {
          en: 'Sunflower seed global prices rising. Secure storage recommended for post-harvest sales.',
          kn: 'ಸೂರ್ಯಕಾಂತಿ ಜಾಗತಿಕ ಬೆಲೆಗಳು ಏರುತ್ತಿವೆ. ಕೊಯ್ಲಿನ ನಂತರ ಹೆಚ್ಚಿನ ಬೆಲೆಗೆ ಮಾರಾಟ ಮಾಡಲು ಸಂಗ್ರಹಣೆ ಸೂಕ್ತ.'
        }
      },
      'High': {
        crops: {
          en: 'Horticulture Orchard (Mango & Coconut): Long term high yield estate crop.',
          kn: 'ತೋಟಗಾರಿಕೆ ತೋಟ (ಮಾವಿನಹಣ್ಣು ಮತ್ತು ತೆಂಗಿನಕಾಯಿ): ದೀರ್ಘಾವಧಿಯ ಹೆಚ್ಚಿನ ಇಳುವರಿ ತೋಟದ ಬೆಳೆ.'
        },
        scheme: {
          en: 'National Horticulture Board (NHB): Up to 50% subsidy on large orchard setups.',
          kn: 'ರಾಷ್ಟ್ರೀಯ ತೋಟಗಾರಿಕೆ ಮಂಡಳಿ (NHB): ದೊಡ್ಡ ತೋಟಗಳ ಸ್ಥಾಪನೆಗೆ ಶೇ. ೫0 ರವರೆಗೆ ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Safal Bengaluru & e-NAM: Direct wholesale buyer auctions.',
          kn: 'ಸಫಲ್ ಬೆಂಗಳೂರು ಮತ್ತು ಇ-ನ್ಯಾಮ್: ನೇರ ಸಗಟು ಖರೀದಿದಾರರ ಹರಾಜು.'
        },
        forecast: {
          en: 'Mango exports forecast to grow 15% next season. Focus on organic pest management.',
          kn: 'ಮುಂದಿನ ಋತುವಿನಲ್ಲಿ ಮಾವು ರಫ್ತು ಶೇ. ೧೫ ರಷ್ಟು ಹೆಚ್ಚಾಗುವ ನಿರೀಕ್ಷೆಯಿದೆ. ಸಾವಯವ ಕೀಟ ನಿರ್ವಹಣೆಗೆ ಗಮನ ಕೊಡಿ.'
        }
      }
    }
  },
  'Black Soil': {
    'Small': {
      'Low': {
        crops: {
          en: 'BT Cotton (Short-staple): Excellent moisture retention, high resistance.',
          kn: 'ಬಿಟಿ ಹತ್ತಿ: ಅತ್ಯುತ್ತಮ ಮಣ್ಣಿನ ತೇವಾಂಶ ಧಾರಣ ಸಾಮರ್ಥ್ಯ, ರೋಗ ನಿರೋಧಕ ಶಕ್ತಿ.'
        },
        scheme: {
          en: 'Cotton Corporation MSP: Guaranteed procurement floor price of ₹7,020/quintal.',
          kn: 'ಹತ್ತಿ ನಿಗಮದ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ (MSP): ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹೭,೦೨೦ ಖಾತರಿ ಬೆಲೆ.'
        },
        vendors: {
          en: 'Pandavapura Cotton Traders: Spot cash payment on delivery.',
          kn: 'ಪಾಂಡವಪುರ ಹತ್ತಿ ವರ್ತಕರು: ತಲುಪಿಸಿದ ತಕ್ಷಣ ನಗದು ಪಾವತಿ.'
        },
        forecast: {
          en: 'Harvest peak: October. Keep cotton dry during storage to prevent staining.',
          kn: 'ಕೊಯ್ಲು ಗರಿಷ್ಠ ಸಮಯ: ಅಕ್ಟೋಬರ್. ಹತ್ತಿ ಕಲೆಯಾಗದಂತೆ ತಡೆಯಲು ಸಂಗ್ರಹಣೆಯ ಸಮಯದಲ್ಲಿ ಒಣದಾಗಿಡಿ.'
        }
      },
      'Medium': {
        crops: {
          en: 'Maize & Bengal Gram: Dual cropping, optimal nitrogen retention in black soil.',
          kn: 'ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಕಡಲೆ ಬೇಳೆ: ಕಪ್ಪು ಮಣ್ಣಿನಲ್ಲಿ ಅತ್ಯುತ್ತಮ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣಕ್ಕೆ ಸೂಕ್ತ ಮಿಶ್ರ ಬೆಳೆ.'
        },
        scheme: {
          en: 'Soil Health Card Scheme: Free micro-nutrients supplied for black soil balancing.',
          kn: 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಯೋಜನೆ: ಕಪ್ಪು ಮಣ್ಣಿನ ಸಮತೋಲನಕ್ಕಾಗಿ ಉಚಿತ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ ಪೂರೈಕೆ.'
        },
        vendors: {
          en: 'Maddur APMC Merchants: Direct bulk grain buying agents.',
          kn: 'ಮದ್ದೂರು ಎಪಿಎಂಸಿ ವರ್ತಕರು: ನೇರ ಸಗಟು ಧಾನ್ಯ ಖರೀದಿ ಏಜೆಂಟರು.'
        },
        forecast: {
          en: 'Bengal gram demand high in local markets. Spot prices up 6% this month.',
          kn: 'ಸ್ಥಳೀಯ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಕಡಲೆ ಬೇಳೆಗೆ ಹೆಚ್ಚಿನ ಬೇಡಿಕೆ. ಈ ತಿಂಗಳು ಬೆಲೆಯಲ್ಲಿ ಶೇ. ೬ ರಷ್ಟು ಏರಿಕೆ.'
        }
      },
      'High': {
        crops: {
          en: 'Sugarcane (Co 86032): High sugar recovery clone, drip-irrigated setup.',
          kn: 'ಕಬ್ಬು (ಕೋ ೮೬೦೩೨): ಹೆಚ್ಚಿನ ಸಕ್ಕರೆ ಇಳುವರಿ ನೀಡುವ ತಳಿ, ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಕೆ.'
        },
        scheme: {
          en: 'Central Drip Subsidy: 90% cost coverage on subsurface drip systems.',
          kn: 'ಕೇಂದ್ರ ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿ: ಹನಿ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆಗಳ ಮೇಲೆ ಶೇ. ೯೦ ವೆಚ್ಚ ಭರಿಸುವಿಕೆ.'
        },
        vendors: {
          en: 'Chamundeshwari Sugar Mills: Contract cane crushing & transport logistics.',
          kn: 'ಚಾಮುಂಡೇಶ್ವರಿ ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆ: ಒಪ್ಪಂದದ ಕಬ್ಬು ಅರೆಯುವಿಕೆ ಮತ್ತು ಸಾರಿಗೆ ವ್ಯವಸ್ಥೆ.'
        },
        forecast: {
          en: 'Sugar recovery rates are optimal this year. Crushing schedule begins next month.',
          kn: 'ಈ ವರ್ಷ ಸಕ್ಕರೆ ಇಳುವರಿ ಪ್ರಮಾಣ ಅತ್ಯುತ್ತಮವಾಗಿದೆ. ಮುಂದಿನ ತಿಂಗಳು ಕಬ್ಬು ಕಟಾವು ವೇಳಾಪಟ್ಟಿ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.'
        }
      }
    },
    'Medium': {
      'Low': {
        crops: {
          en: 'Maize (Single cross hybrid): High yield starch grain, low input requirement.',
          kn: 'ಮೆಕ್ಕೆಜೋಳ (ಹೈಬ್ರಿಡ್): ಹೆಚ್ಚಿನ ಇಳುವರಿ ನೀಡುವ ಪಿಷ್ಟ ಧಾನ್ಯ, ಕಡಿಮೆ ಬಂಡವಾಳದ ಅವಶ್ಯಕತೆ.'
        },
        scheme: {
          en: 'RKVY Subsidy: 50% price reduction on certified hybrid seed packets.',
          kn: 'ಆರ್‌ಕೆವಿವೈ ಸಬ್ಸಿಡಿ: ಪ್ರಮಾಣೀಕೃತ ಹೈಬ್ರಿಡ್ ಬೀಜ ಪ್ಯಾಕೆಟ್‌ಗಳ ಮೇಲೆ ಶೇ. ೫೦ ಬೆಲೆ ಕಡಿತ.'
        },
        vendors: {
          en: 'Mandya Feed Mills Association: Steady supply contracts for poultry feed.',
          kn: 'ಮಂಡ್ಯ ಫೀಡ್ ಮಿಲ್ಸ್ ಅಸೋಸಿಯೇಷನ್: ಕೋಳಿ ಆಹಾರಕ್ಕಾಗಿ ಸ್ಥಿರ ಪೂರೈಕೆ ಒಪ್ಪಂದಗಳು.'
        },
        forecast: {
          en: 'Maize prices steady at ₹2,100/qtl. Crop maturity reached at 115 days.',
          kn: 'ಮೆಕ್ಕೆಜೋಳದ ಬೆಲೆ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹೨,೧೦೦ ರಷ್ಟಿದೆ. ೧೧೫ ದಿನಗಳಲ್ಲಿ ಬೆಳೆ ಕೊಯ್ಲಿಗೆ ಬರುತ್ತದೆ.'
        }
      },
      'Medium': {
        crops: {
          en: 'Soya Bean & Maize: Protein-rich oilseed intercropping, nitrogen restoration.',
          kn: 'ಸೋಯಾಬೀನ್ ಮತ್ತು ಮೆಕ್ಕೆಜೋಳ: ಪ್ರೋಟೀನ್ ಭರಿತ ಎಣ್ಣೆಬೀಜ ಮಿಶ್ರ ಬೇಸಾಯ, ಮಣ್ಣಿನ ಸಾರಜನಕ ಮರುಸ್ಥಾಪನೆ.'
        },
        scheme: {
          en: 'PM Kisan Samman Nidhi: Standard capital assistance for mid-sized holdings.',
          kn: 'ಪಿಎಂ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ: ಮಧ್ಯಮ ಗಾತ್ರದ ಭೂಹಿಡುವಳಿಗಳಿಗೆ ಪ್ರಮಾಣಿತ ಬಂಡವಾಳ ನೆರವು.'
        },
        vendors: {
          en: 'Mysore Soya Processor Corp: Direct industrial crop buyback.',
          kn: 'ಮೈಸೂರು ಸೋಯಾ ಪ್ರೊಸೆಸರ್ ಕಾರ್ಪೊರೇಷನ್: ನೇರ ಕೈಗಾರಿಕಾ ಬೆಳೆ ಖರೀದಿ.'
        },
        forecast: {
          en: 'Soyabean market showing positive uptrend. Spot buyers active in regional APMCs.',
          kn: 'ಸೋಯಾಬೀನ್ ಮಾರುಕಟ್ಟೆಯು ಸಕಾರಾತ್ಮಕ ಪ್ರವೃತ್ತಿ ತೋರುತ್ತಿದೆ. ಪ್ರಾದೇಶಿಕ ಎಪಿಎಂಸಿಗಳಲ್ಲಿ ಖರೀದಿದಾರರು ಸಕ್ರಿಯರಾಗಿದ್ದಾರೆ.'
        }
      },
      'High': {
        crops: {
          en: 'Turmeric (Salem Variety): High curcumin content root crop, raised bed setup.',
          kn: 'ಅರಿಶಿನ (ಸೇಲಂ ತಳಿ): ಹೆಚ್ಚಿನ ಕರ್ಕ್ಯುಮಿನ್ ಅಂಶವಿರುವ ಬೇರು ಬೆಳೆ, ಎತ್ತರಿಸಿದ ಪಾತಿ ಬೇಸಾಯ.'
        },
        scheme: {
          en: 'Horticulture Subsidy: Turmeric boiling and polishing machine subsidy of 50%.',
          kn: 'ತೋಟಗಾರಿಕೆ ಸಬ್ಸಿಡಿ: ಅರಿಶಿನ ಕುದಿಸುವ ಮತ್ತು ಹೊಳಪು ಮಾಡುವ ಯಂತ್ರಗಳ ಮೇಲೆ ಶೇ. ೫೦ ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Erode Turmeric Market Board: Access to southern India Turmeric pricing.',
          kn: 'ಈರೋಡ್ ಅರಿಶಿನ ಮಾರುಕಟ್ಟೆ ಮಂಡಳಿ: ನೇರ ದಕ್ಷಿಣ ಭಾರತದ ಅರಿಶಿನ ಬೆಲೆಗಳ ಪ್ರವೇಶ.'
        },
        forecast: {
          en: 'Premium curcumin turmeric trading at high margins. Curing process completes in 9 months.',
          kn: 'ಪ್ರೀಮಿಯಂ ಅರಿಶಿನ ಹೆಚ್ಚಿನ ಲಾಭಕ್ಕೆ ಮಾರಾಟವಾಗುತ್ತಿದೆ. ಒಣಗಿಸುವ ಪ್ರಕ್ರಿಯೆಯು ೯ ತಿಂಗಳಲ್ಲಿ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.'
        }
      }
    },
    'Large': {
      'Low': {
        crops: {
          en: 'Sorghum & Horsegram: Extreme dryland tolerance, excellent green manure.',
          kn: 'ಜೋಳ ಮತ್ತು ಹುರುಳಿ: ಒಣಭೂಮಿ ತಡೆದುಕೊಳ್ಳುವ ತಳಿಗಳು, ಅತ್ಯುತ್ತಮ ಹಸಿರು ಗೊಬ್ಬರದ ಬೆಳೆ.'
        },
        scheme: {
          en: 'Rainfed Area Development (RAD): Capital assistance of ₹5,000/ha for intercropping.',
          kn: 'ಮಳೆಯಾಶ್ರಿತ ಪ್ರದೇಶ ಅಭಿವೃದ್ಧಿ (RAD): ಮಿಶ್ರ ಬೇಸಾಯಕ್ಕಾಗಿ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೫,೦೦೦ ಬಂಡವಾಳ ನೆರವು.'
        },
        vendors: {
          en: 'Local Mandya Feed Distributors: Direct farmgate bulk buying.',
          kn: 'ಸ್ಥಳೀಯ ಮಂಡ್ಯ ಆಹಾರ ವಿತರಕರು: ನೇರ ಬೃಹತ್ ಖರೀದಿ ವ್ಯವಸ್ಥೆ.'
        },
        forecast: {
          en: 'Sorghum prices stable. Dry fodder demand rising by 8% in summer months.',
          kn: 'ಜೋಳದ ಬೆಲೆ ಸ್ಥಿರವಾಗಿದೆ. ಬೇಸಿಗೆಯ ತಿಂಗಳುಗಳಲ್ಲಿ ಒಣ ಮೇವಿನ ಬೇಡಿಕೆ ಶೇ. ೮ ರಷ್ಟು ಹೆಚ್ಚಾಗುತ್ತದೆ.'
        }
      },
      'Medium': {
        crops: {
          en: 'BT Cotton (Long-staple) & Tur: High productivity duo, automated row planting.',
          kn: 'ಬಿಟಿ ಹತ್ತಿ ಮತ್ತು ತೊಗರಿ: ಹೆಚ್ಚಿನ ಉತ್ಪಾದಕತೆಯ ಜೋಡಿ ಬೆಳೆ, ಸ್ವಯಂಚಾಲಿತ ಸಾಲು ಬಿತ್ತನೆ.'
        },
        scheme: {
          en: 'Sub-Mission on Agri Mechanization: 50% subsidy on cotton picking rigs.',
          kn: 'ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ ಉಪ-ಮಿಷನ್: ಹತ್ತಿ ಬಿಡಿಸುವ ಯಂತ್ರಗಳ ಮೇಲೆ ಶೇ. ೫೦ ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Aditya Birla Textile Sourcing: High-grade cotton contract procurement.',
          kn: 'ಆದಿತ್ಯ ಬಿರ್ಲಾ ಟೆಕ್ಸ್ಟೈಲ್ ಸೋರ್ಸಿಂಗ್: ಉತ್ತಮ ದರ್ಜೆಯ ಹತ್ತಿ ಒಪ್ಪಂದ ಸಂಗ್ರಹಣೆ.'
        },
        forecast: {
          en: 'Long staple cotton trading premium. Pest scouting recommended at 45 days.',
          kn: 'ಹತ್ತಿಗೆ ಉತ್ತಮ ಬೆಲೆ ಸಿಗುತ್ತಿದೆ. ಬಿತ್ತನೆಯಾದ ೪೫ ದಿನಗಳಲ್ಲಿ ಕೀಟಗಳ ಪರಿಶೀಲನೆ ಮಾಡಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.'
        }
      },
      'High': {
        crops: {
          en: 'Commercial Sugarcane & Banana: Intercropped cash crop, high yield high return.',
          kn: 'ವಾಣಿಜ್ಯ ಕಬ್ಬು ಮತ್ತು ಬಾಳೆಹಣ್ಣು: ಮಿಶ್ರ ವಾಣಿಜ್ಯ ಬೆಳೆ, ಹೆಚ್ಚಿನ ಇಳುವರಿ ಮತ್ತು ಆದಾಯ.'
        },
        scheme: {
          en: 'NABARD Agricultural Loans: Subsidized 4% interest crop loans for large setups.',
          kn: 'ನಬಾರ್ಡ್ ಕೃಷಿ ಸಾಲಗಳು: ದೊಡ್ಡ ತೋಟಗಳಿಗೆ ಶೇ. ೪ ರಷ್ಟು ರಿಯಾಯಿತಿ ಬಡ್ಡಿದರದ ಬೆಳೆ ಸಾಲಗಳು.'
        },
        vendors: {
          en: 'Sugarcane Sugars Ltd & Bengaluru Exporters: Direct corporate buyback.',
          kn: 'ಕಬ್ಬು ಶುಗರ್ಸ್ ಲಿಮಿಟೆಡ್ ಮತ್ತು ಬೆಂಗಳೂರು ರಫ್ತುದಾರರು: ನೇರ ಕಾರ್ಪೊರೇಟ್ ಖರೀದಿ.'
        },
        forecast: {
          en: 'Sugarcane prices forecast strong due to global deficit. Target early harvest.',
          kn: 'ಜಾಗತಿಕ ಕೊರತೆಯಿಂದಾಗಿ ಕಬ್ಬಿನ ಬೆಲೆ ಪ್ರಬಲವಾಗಿದೆ. ಬೇಗ ಕೊಯ್ಲು ಮಾಡಲು ಯೋಜಿಸಿ.'
        }
      }
    }
  },
  'Clay Soil': {
    'Small': {
      'Low': {
        crops: {
          en: 'Paddy (Jyothi Variety): High moisture retention, ideal for waterlogged clay.',
          kn: 'ಭತ್ತ (ಜ್ಯೋತಿ ತಳಿ): ಹೆಚ್ಚಿನ ತೇವಾಂಶ ಧಾರಣ ಶಕ್ತಿ, ಜೇಡಿ ಮಣ್ಣಿಗೆ ಅತ್ಯಂತ ಸೂಕ್ತ.'
        },
        scheme: {
          en: 'Karnataka Ganga Kalyana: Subsidized tube-wells for irrigation in small holdings.',
          kn: 'ಕರ್ನಾಟಕ ಗಂಗಾ ಕಲ್ಯಾಣ: ಸಣ್ಣ ಹಿಡುವಳಿಗಳಿಗೆ ನೀರಾವರಿಗಾಗಿ ಸಬ್ಸಿಡಿ ದರದ ಕೊಳವೆಬಾವಿ.'
        },
        vendors: {
          en: 'Mandya Rice Millers Association: Local paddy milling & direct buying.',
          kn: 'ಮಂಡ್ಯ ರೈಸ್ ಮಿಲ್ಲರ್ಸ್ ಅಸೋಸಿಯೇಷನ್: ಸ್ಥಳೀಯ ಭತ್ತದ ಗಿರಣಿ ಮತ್ತು ನೇರ ಖರೀದಿ.'
        },
        forecast: {
          en: 'Paddy MSP guaranteed at ₹2,200/qtl. Harvesting peaks in Nov.',
          kn: 'ಭತ್ತದ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ ₹೨,೨೦೦/ಕ್ವಿಂಟಾಲ್ ಖಾತರಿಯಾಗಿದೆ. ಕೊಯ್ಲು ನವೆಂಬರ್‌ನಲ್ಲಿ ಗರಿಷ್ಠ ಮಟ್ಟದಲ್ಲಿದೆ.'
        }
      },
      'Medium': {
        crops: {
          en: 'Paddy (Basmati/Jaya): High moisture tolerant paddy varieties.',
          kn: 'ಭತ್ತ (ಬಾಸ್ಮತಿ/ಜಯ): ಹೆಚ್ಚಿನ ನೀರು ನಿಲ್ಲುವ ಜೇಡಿ ಮಣ್ಣಿಗೆ ತಕ್ಕ ತಳಿಗಳು.'
        },
        scheme: {
          en: 'Seed Subsidy RSK: 50% off on certified high-yield paddy seed bags.',
          kn: 'ಬೀಜ ಸಬ್ಸಿಡಿ ಆರ್ಎಸ್ಕೆ: ಪ್ರಮಾಣೀಕೃತ ಹೆಚ್ಚಿನ ಇಳುವರಿ ಭತ್ತದ ಬೀಜಗಳ ಮೇಲೆ ಶೇ. ೫೦ ರಿಯಾಯಿತಿ.'
        },
        vendors: {
          en: 'e-NAM Mandya Portal: Digital auctioning directly from farm yard.',
          kn: 'ಇ-ನ್ಯಾಮ್ ಮಂಡ್ಯ ಪೋರ್ಟಲ್: ಕೃಷಿ ಅಂಗಳದಿಂದಲೇ ನೇರ ಡಿಜಿಟಲ್ ಹರಾಜು.'
        },
        forecast: {
          en: 'Basmati prices up 8% due to exports demand. Keep moisture below 14% post-harvest.',
          kn: 'ರಫ್ತು ಬೇಡಿಕೆಯಿಂದಾಗಿ ಬಾಸ್ಮತಿ ಬೆಲೆ ಶೇ. ೮ ಹೆಚ್ಚಾಗಿದೆ. ಕೊಯ್ಲಿನ ನಂತರ ತೇವಾಂಶ ಶೇ. ೧೪ ಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಲಿ.'
        }
      },
      'High': {
        crops: {
          en: 'Drip Irrigated Flowers (Jasmine/Marigold): High density commercial crop.',
          kn: 'ಹನಿ ನೀರಾವರಿ ಹೂವುಗಳು (ಮಲ್ಲಿಗೆ/ಕನಕಾಂಬರ): ಹೆಚ್ಚಿನ ಸಾಂದ್ರತೆಯ ವಾಣಿಜ್ಯ ಹೂವಿನ ಬೆಳೆ.'
        },
        scheme: {
          en: 'NHM Floriculture Scheme: 50% subsidy on tissue culture and shade nets.',
          kn: 'ರಾಷ್ಟ್ರೀಯ ತೋಟಗಾರಿಕೆ ಮಿಷನ್: ಅಂಗಾಂಶ ಕೃಷಿ ಮತ್ತು ನೆರಳು ಬಲೆಗಳ ಮೇಲೆ ಶೇ. ೫೦ ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'K R Flower Market (Bangalore): Daily fresh flower auctions.',
          kn: 'ಕೆ ಆರ್ ಹೂವಿನ ಮಾರುಕಟ್ಟೆ (ಬೆಂಗಳೂರು): ಪ್ರತಿದಿನ ತಾಜಾ ಹೂವುಗಳ ಹರಾಜು.'
        },
        forecast: {
          en: 'Festival season starting next month will double marigold prices. Harvest daily.',
          kn: 'ಮುಂದಿನ ತಿಂಗಳು ಪ್ರಾರಂಭವಾಗುವ ಹಬ್ಬದ ಸೀಸನ್ ಹೂವಿನ ಬೆಲೆಯನ್ನು ದ್ವಿಗುಣಗೊಳಿಸುತ್ತದೆ. ಪ್ರತಿದಿನ ಕೊಯ್ಲು ಮಾಡಿ.'
        }
      }
    },
    'Medium': {
      'Low': {
        crops: {
          en: 'Paddy (Jaya Variety): Robust yield, water-loving, high clay tolerance.',
          kn: 'ಭತ್ತ (ಜಯ ತಳಿ): ಬಲವಾದ ಇಳುವರಿ, ಜೇಡಿ ಮಣ್ಣಿನ ಸಹಿಷ್ಣುತೆ.'
        },
        scheme: {
          en: 'Paddy Mechanization Scheme: Subsidized power tillers and transplanters.',
          kn: 'ಭತ್ತ ಯಾಂತ್ರೀಕರಣ ಯೋಜನೆ: ಸಬ್ಸಿಡಿ ದರದ ಪವರ್ ಟಿಲ್ಲರ್‌ಗಳು ಮತ್ತು ನಾಟಿ ಯಂತ್ರಗಳು.'
        },
        vendors: {
          en: 'Maddur APMC Rice Yards: Direct wholesale commission agent network.',
          kn: 'ಮದ್ದೂರು ಎಪಿಎಂಸಿ ಅಕ್ಕಿ ಅಂಗಳ: ನೇರ ಸಗಟು ಕಮಿಷನ್ ಏಜೆಂಟ್ ನೆಟ್‌ವರ್ಕ್.'
        },
        forecast: {
          en: 'Jaya paddy prices steady. Regular irrigation recommended during panicle stage.',
          kn: 'ಜಯ ಭತ್ತದ ಬೆಲೆ ಸ್ಥಿರವಾಗಿದೆ. ಗರ್ಭಾವಸ್ಥೆಯಲ್ಲಿ ನಿಯಮಿತ ನೀರಾವರಿ ನೀಡಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.'
        }
      },
      'Medium': {
        crops: {
          en: 'Sugarcane (Mid-season clone): Tall crop suited for heavy clay retention.',
          kn: 'ಕಬ್ಬು (ಮಧ್ಯಮ ಅವಧಿಯ ತಳಿ): ಹೆವಿ ಜೇಡಿ ಮಣ್ಣಿಗೆ ಸೂಕ್ತವಾದ ದಪ್ಪ ಕಬ್ಬಿನ ತಳಿ.'
        },
        scheme: {
          en: 'PM Krishi Sinchayee Yojana: 90% water saving drip line incentives.',
          kn: 'ಪಿಎಂ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆ: ಶೇ. ೯೦ ರಷ್ಟು ನೀರು ಉಳಿಸುವ ಹನಿ ನೀರಾವರಿ ಪ್ರೋತ್ಸಾಹಕಗಳು.'
        },
        vendors: {
          en: 'Pandavapura Sahakari Sakkare Karkhane: Cooperative crushing unit.',
          kn: 'ಪಾಂಡವಪುರ ಸಹಕಾರಿ ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆ: ಸಹಕಾರಿ ಅರೆಯುವ ಘಟಕ.'
        },
        forecast: {
          en: 'Cane yield estimated at 45 tons/acre. Coordinate harvest dates with factory.',
          kn: 'ಎಕರೆಗೆ ೪೫ ಟನ್ ಕಬ್ಬಿನ ಇಳುವರಿ ಅಂದಾಜಿಸಲಾಗಿದೆ. ಕಾರ್ಖಾನೆಯೊಂದಿಗೆ ಕೊಯ್ಲು ದಿನಾಂಕಗಳನ್ನು ಸಂಯೋಜಿಸಿ.'
        }
      },
      'High': {
        crops: {
          en: 'Commercial Fish Farming / Aquaculture: Clay soil ponds have zero water leakage.',
          kn: 'ವಾಣಿಜ್ಯ ಮೀನು ಸಾಕಣೆ: ಜೇಡಿ ಮಣ್ಣಿನಲ್ಲಿ ನೀರಿನ ಸೋರಿಕೆ ಇಲ್ಲದ ಕಾರಣ ಹೊಂಡಗಳಿಗೆ ಅತ್ಯಂತ ಸೂಕ್ತ.'
        },
        scheme: {
          en: 'Pradhan Mantri Matsya Sampada: 60% subsidy on pond construction & fingerlings.',
          kn: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಮತ್ಸ್ಯ ಸಂಪದ: ಮೀನು ಹೊಂಡ ನಿರ್ಮಾಣ ಮತ್ತು ಮರಿಗಳಿಗೆ ಶೇ. ೬೦ ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Mysore Fish Buyers & Hotel Chains: Premium wholesale contract buyback.',
          kn: 'ಮೈಸೂರು ಮೀನು ಖರೀದಿದಾರರು: ಪ್ರೀಮಿಯಂ ಸಗಟು ಒಪ್ಪಂದದ ಖರೀದಿ.'
        },
        forecast: {
          en: 'Local fish demand high. Tilapia and Catla harvest cycles ready in 6 months.',
          kn: 'ಸ್ಥಳೀಯ ಮೀನುಗಳಿಗೆ ಹೆಚ್ಚಿನ ಬೇಡಿಕೆ. ತಿಲಾಪಿಯಾ ಮತ್ತು ಕಟ್ಲಾ ಕೊಯ್ಲು ಚಕ್ರಗಳು ೬ ತಿಂಗಳಲ್ಲಿ ಸಿದ್ಧವಾಗುತ್ತವೆ.'
        }
      }
    },
    'Large': {
      'Low': {
        crops: {
          en: 'Deep-water Paddy & Sesbania: High water tolerance, organic manure crop.',
          kn: 'ಆಳ ನೀರು ಭತ್ತ ಮತ್ತು ಹೆಸರು ಬೇಳೆ: ಹೆಚ್ಚಿನ ನೀರು ನಿರೋಧಕತೆ, ಅತ್ಯುತ್ತಮ ಹಸಿರು ಗೊಬ್ಬರದ ಬೆಳೆ.'
        },
        scheme: {
          en: 'Paramparagat Krishi Vikas Yojana (PKVY): Organic farming cluster incentive scheme.',
          kn: 'ಪರಂಪರಾಗತ್ ಕೃಷಿ ವಿಕಾಸ ಯೋಜನೆ (PKVY): ಸಾವಯವ ಕೃಷಿ ಕ್ಲಸ್ಟರ್ ಪ್ರೋತ್ಸಾಹಕ ಯೋಜನೆ.'
        },
        vendors: {
          en: 'Karnataka Organic Farmer Federation: Direct premium organic crop sales.',
          kn: 'ಕರ್ನಾಟಕ ಸಾವಯವ ರೈತರ ಒಕ್ಕೂಟ: ನೇರ ಪ್ರೀಮಿಯಂ ಸಾವಯವ ಬೆಳೆ ಮಾರಾಟ.'
        },
        forecast: {
          en: 'Organic red rice prices fetching 20% premium. Weed control at 30 days is critical.',
          kn: 'ಸಾವಯವ ಕೆಂಪು ಅಕ್ಕಿ ಶೇ. ೨೦ ರಷ್ಟು ಹೆಚ್ಚಿನ ಬೆಲೆ ಪಡೆಯುತ್ತಿದೆ. ೩೦ ದಿನಗಳಲ್ಲಿ ಕಳೆ ನಿಯಂತ್ರಣ ಅತ್ಯಗತ್ಯ.'
        }
      },
      'Medium': {
        crops: {
          en: 'Integrated Paddy & Duck Farming: Dual revenue model, natural pest control.',
          kn: 'ಸಂಯೋಜಿತ ಭತ್ತ ಮತ್ತು ಬಾತುಕೋಳಿ ಸಾಕಣೆ: ದ್ವಿಮುಖ ಆದಾಯ ಮಾದರಿ, ನೈಸರ್ಗಿಕ ಕೀಟ ನಿಯಂತ್ರಣ.'
        },
        scheme: {
          en: 'Integrated Farming System Subsidy: Capital grant of ₹25,000 for IFS model setup.',
          kn: 'ಸಂಯೋಜಿತ ಬೇಸಾಯ ಪದ್ಧತಿ ಸಬ್ಸಿಡಿ: ಐಎಫ್ಎಸ್ ಮಾದರಿ ಸ್ಥಾಪನೆಗೆ ₹೨೫,೦೦೦ ಬಂಡವಾಳ ಸಹಾಯಧನ.'
        },
        vendors: {
          en: 'Organic Rice Mills & Poultry Outlets: Direct wholesale collection.',
          kn: 'ಸಾವಯವ ಅಕ್ಕಿ ಗಿರಣಿಗಳು ಮತ್ತು ಡ್ರೈ ಫ್ರೂಟ್ಸ್ ಔಟ್‌ಲೆಟ್‌ಗಳು: ನೇರ ಸಗಟು ಸಂಗ್ರಹಣೆ.'
        },
        forecast: {
          en: 'Zero chemical rice commands higher export premium. Sowing peak: June.',
          kn: 'ರಾಸಾಯನಿಕ ಮುಕ್ತ ಅಕ್ಕಿ ಹೆಚ್ಚಿನ ರಫ್ತು ಪ್ರೀಮಿಯಂ ಪಡೆಯುತ್ತದೆ. ಬಿತ್ತನೆ ಅವಧಿ: ಜೂನ್.'
        }
      },
      'High': {
        crops: {
          en: 'Large Commercial Sugarcane Yard: Fully mechanized drip-irrigated plantation.',
          kn: 'ದೊಡ್ಡ ವಾಣಿಜ್ಯ ಕಬ್ಬು ತೋಟ: ಸಂಪೂರ್ಣ ಯಾಂತ್ರೀಕೃತ ಹನಿ ನೀರಾವರಿ ತೋಟ.'
        },
        scheme: {
          en: 'Sugarcane Mechanization Grant: Up to 50% subsidy on mechanical sugarcane harvesters.',
          kn: 'ಕಬ್ಬು ಯಾಂತ್ರೀಕರಣ ಅನುದಾನ: ಕಬ್ಬು ಕತ್ತರಿಸುವ ಯಂತ್ರಗಳ ಖರೀದಿಗೆ ಶೇ. ೫೦ ರಷ್ಟು ಸಬ್ಸಿಡಿ.'
        },
        vendors: {
          en: 'Coromandel Sugars & e-NAM: Corporate sugar refinery direct purchase.',
          kn: 'ಕೋರಮಂಡಲ್ ಶುಗರ್ಸ್ ಮತ್ತು ಇ-ನ್ಯಾಮ್: ನೇರ ಕಾರ್ಪೊರೇಟ್ ಸಕ್ಕರೆ ಶುದ್ಧೀಕರಣ ಘಟಕದ ಖರೀದಿ.'
        },
        forecast: {
          en: 'Sugarcane prices forecast at ₹3,200/ton. High leaf area index ensures max tonnage.',
          kn: 'ಕಬ್ಬಿನ ಬೆಲೆ ಪ್ರತಿ ಟನ್‌ಗೆ ₹೩,೨೦೦ ತಲುಪುವ ನಿರೀಕ್ಷೆಯಿದೆ. ಗರಿಷ್ಠ ತೂಕಕ್ಕಾಗಿ ಸರಿಯಾದ ರಸಗೊಬ್ಬರ ನೀಡಿ.'
        }
      }
    }
  }
};

function getCalculatorOutput(soil: string, land: string, capital: string, lang: 'en' | 'kn' | 'hi') {
  const currentSoil = soil.includes('Red') ? 'Red Soil' : soil.includes('Black') ? 'Black Soil' : 'Clay Soil';
  const currentLand = land.includes('Small') ? 'Small' : land.includes('Medium') ? 'Medium' : 'Large';
  const currentCapital = capital.includes('Low') ? 'Low' : capital.includes('Medium') ? 'Medium' : 'High';

  const match = DATA[currentSoil][currentLand][currentCapital];

  if (lang === 'hi') {
    return {
      crops: 'रागी, धान, मक्का और दलहन जैसे स्थानीय जलवायु-अनुकूल विकल्प चुनें. मिट्टी परीक्षण के आधार पर बीज और खाद योजना तय करें.',
      scheme: 'FRUITS FID, PM-KISAN, फसल बीमा, ड्रिप सिंचाई और कृषि उपकरण सब्सिडी की पात्रता नजदीकी रैथा संपर्क केंद्र से जांचें.',
      vendors: 'मंड्या APMC, स्थानीय FPO और e-NAM पोर्टल के जरिए बेहतर भाव और सीधी खरीद के अवसर मिल सकते हैं.',
      forecast: 'सूखे क्षेत्रों में रागी और दलहन की मांग स्थिर है. सही बुआई समय, निराई और सिंचाई से उपज बेहतर हो सकती है.',
    };
  }
  
  return {
    crops: lang === 'kn' ? match.crops.kn : match.crops.en,
    scheme: lang === 'kn' ? match.scheme.kn : match.scheme.en,
    vendors: lang === 'kn' ? match.vendors.kn : match.vendors.en,
    forecast: lang === 'kn' ? match.forecast.kn : match.forecast.en,
  };
}

export function FeaturesSection() {
  const { lang } = useApp();

  const [soil, setSoil] = useState('Red Soil');
  const [land, setLand] = useState('Small');
  const [capital, setCapital] = useState('Low');

  const output = getCalculatorOutput(soil, land, capital, lang);

  const features = [
    { 
      icon: Sprout, 
      title: lang === 'kn' ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳು' : lang === 'hi' ? 'अनुशंसित फसलें' : 'Recommended Crops',
      description: output.crops 
    },
    { 
      icon: IndianRupee, 
      title: lang === 'kn' ? 'ಲಭ್ಯವಿರುವ ಯೋಜನೆಗಳು' : lang === 'hi' ? 'उपलब्ध योजनाएं' : 'Available Schemes',
      description: output.scheme 
    },
    { 
      icon: Store, 
      title: lang === 'kn' ? 'ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣಾ ಏಜೆಂಟರು' : lang === 'hi' ? 'स्थानीय APMC विक्रेता' : 'Local APMC Vendors',
      description: output.vendors 
    },
    { 
      icon: TrendingUp, 
      title: lang === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಮುನ್ಸೂಚನೆ' : lang === 'hi' ? 'बाजार पूर्वानुमान' : 'Market Forecast',
      description: output.forecast 
    },
  ];

  return (
    <section id="calculator" className="py-20 lg:py-28 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: 0.6 }} className="text-center mb-10">
          <h2 id="feed" className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-charcoal mb-4 tracking-[-0.01em]">
            {lang === 'kn' ? 'ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ಮತ್ತು ಸಬ್ಸಿಡಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್' : lang === 'hi' ? 'स्मार्ट फसल और सब्सिडी कैलकुलेटर' : 'Smart Crop & Subsidy Calculator'}
          </h2>
          <p className="text-lg text-stone max-w-xl mx-auto">
            {lang === 'kn' 
              ? 'ಶಿಫಾರಸು ಮಾಡಲಾದ ಬೆಳೆಗಳು, ಅರ್ಹ ಸಬ್ಸಿಡಿಗಳನ್ನು ಲೆಕ್ಕಹಾಕಲು ಮತ್ತು ಪ್ರಾದೇಶಿಕ ಖರೀದಿದಾರರನ್ನು ಸಂಪರ್ಕಿಸಲು ನಿಮ್ಮ ಕೃಷಿ ನಿಯತಾಂಕಗಳನ್ನು ಕೆಳಗೆ ನಮೂದಿಸಿ.'
              : lang === 'hi'
              ? 'अनुशंसित फसलें, पात्र सब्सिडी और क्षेत्रीय खरीदारों से जुड़ने के लिए अपने खेत की जानकारी दर्ज करें.'
              : 'Enter your farm parameters below to calculate recommended crops, eligible subsidies, and connect with regional buyers.'}
          </p>
        </motion.div>

        {/* Horizontal Pill Filters */}
        <div className="flex flex-col gap-4 mb-12 p-5 bg-white/70 dark:bg-[#1a1a1a]/70 backdrop-blur-md border border-border rounded-2xl max-w-3xl mx-auto shadow-sm">
          {/* Soil Type Pills */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-stone uppercase tracking-wider min-w-[100px]">
              {lang === 'kn' ? 'ಮಣ್ಣಿನ ಪ್ರಕಾರ:' : lang === 'hi' ? 'मिट्टी प्रकार:' : 'Soil Type:'}
            </span>
            <div className="flex flex-wrap gap-2">
              {['Red Soil', 'Black Soil', 'Clay Soil'].map((s) => {
                const sKn = s === 'Red Soil' ? 'ಕೆಂಪು ಮಣ್ಣು' : s === 'Black Soil' ? 'ಕಪ್ಪು ಮಣ್ಣು' : 'ಜೇಡಿ ಮಣ್ಣು';
                const sHi = s === 'Red Soil' ? 'लाल मिट्टी' : s === 'Black Soil' ? 'काली मिट्टी' : 'चिकनी मिट्टी';
                const isSelected = soil === s;
                return (
                  <button
                    key={s}
                    onClick={() => setSoil(s)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all ${
                      isSelected 
                        ? 'bg-charcoal text-white border-charcoal' 
                        : 'bg-white text-stone border-border hover:bg-cream dark:bg-[#2a2a2a] dark:text-gray-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {lang === 'kn' ? sKn : lang === 'hi' ? sHi : s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Land Size Pills */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-stone uppercase tracking-wider min-w-[100px]">
              {lang === 'kn' ? 'ಭೂಮಿಯ ಗಾತ್ರ:' : lang === 'hi' ? 'भूमि आकार:' : 'Land Size:'}
            </span>
            <div className="flex flex-wrap gap-2">
              {['Small (< 2 acres)', 'Medium (2-5 acres)', 'Large (> 5 acres)'].map((l) => {
                const lVal = l.includes('Small') ? 'Small' : l.includes('Medium') ? 'Medium' : 'Large';
                const lKn = l.includes('Small') ? 'ಸಣ್ಣ (< ೨ ಎಕರೆ)' : l.includes('Medium') ? 'ಮಧ್ಯಮ (೨-೫ ಎಕರೆ)' : 'ದೊಡ್ಡ (> ೫ ಎಕರೆ)';
                const lHi = l.includes('Small') ? 'छोटा (< 2 एकड़)' : l.includes('Medium') ? 'मध्यम (2-5 एकड़)' : 'बड़ा (> 5 एकड़)';
                const isSelected = land === lVal;
                return (
                  <button
                    key={lVal}
                    onClick={() => setLand(lVal)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all ${
                      isSelected 
                        ? 'bg-charcoal text-white border-charcoal' 
                        : 'bg-white text-stone border-border hover:bg-cream dark:bg-[#2a2a2a] dark:text-gray-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {lang === 'kn' ? lKn : lang === 'hi' ? lHi : l}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capital Pills */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-stone uppercase tracking-wider min-w-[100px]">
              {lang === 'kn' ? 'ಬಂಡವಾಳ:' : lang === 'hi' ? 'पूंजी:' : 'Capital:'}
            </span>
            <div className="flex flex-wrap gap-2">
              {['Low Capital', 'Medium Capital', 'High Capital'].map((c) => {
                const cVal = c.includes('Low') ? 'Low' : c.includes('Medium') ? 'Medium' : 'High';
                const cKn = c.includes('Low') ? 'ಕಡಿಮೆ ಬಂಡವಾಳ' : c.includes('Medium') ? 'ಮಧ್ಯಮ ಬಂಡವಾಳ' : 'ಹೆಚ್ಚಿನ ಬಂಡವಾಳ';
                const cHi = c.includes('Low') ? 'कम पूंजी' : c.includes('Medium') ? 'मध्यम पूंजी' : 'अधिक पूंजी';
                const isSelected = capital === cVal;
                return (
                  <button
                    key={cVal}
                    onClick={() => setCapital(cVal)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all ${
                      isSelected 
                        ? 'bg-charcoal text-white border-charcoal' 
                        : 'bg-white text-stone border-border hover:bg-cream dark:bg-[#2a2a2a] dark:text-gray-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {lang === 'kn' ? cKn : lang === 'hi' ? cHi : c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid md:grid-cols-2 gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="group p-8 bg-white rounded-2xl border border-border hover:border-charcoal/20 transition-colors shadow-sm"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-transparent mb-6 group-hover:bg-teal/10 transition-colors">
                <feature.icon className="w-6 h-6 text-charcoal" strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-medium text-charcoal mb-3">
                {feature.title}
              </h3>
              <p className="text-stone leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
