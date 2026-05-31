// ─────────────────────────────────────────────────────────
//  api.ts  —  Raithamithra client-side mock database
// ─────────────────────────────────────────────────────────

export interface Complaint {
  id: string;
  title: string;
  description?: string;
  summary?: string;
  category: string;
  ward: string;
  photoPath?: string;
  lat: number;
  lng: number;
  address: string;
  status: string;
  severity: string;
  upvoteCount: number;
  priorityScore: number;
  createdAt: string;
  resolved_at?: string | null;
  department_id?: string;
  dept_short?: string;
  dept_name?: string;
  problem_id?: string;
  citizen_name?: string;
  aadhaar_last4?: string;
}

export interface Department {
  id: string;
  name: string;
  short: string;
  scope: string;
  officer_name: string;
  officer_phone: string;
  office_address: string;
  lat: number;
  lng: number;
  active_complaints: number;
}

// ── Default Mock Database Seeds ───────────────────────────
const DEFAULT_DEPARTMENTS: Department[] = [
  {
    id: 'dept-1',
    name: 'Agriculture Department Mandya',
    short: 'AGRI',
    scope: 'Crop support, seed distribution, soil health, and fertilizer licensing',
    officer_name: 'Dr. Kumar Swamy (Joint Director)',
    officer_phone: '08232-224101',
    office_address: 'Subhash Nagar, Mandya, Karnataka 571401',
    lat: 12.5218,
    lng: 76.8951,
    active_complaints: 2
  },
  {
    id: 'dept-2',
    name: 'Horticulture Department Mandya',
    short: 'HORTI',
    scope: 'Fruits, vegetables, drip irrigation subsidies, and polyhouse approvals',
    officer_name: 'Smt. Shailaja K. (Deputy Director)',
    officer_phone: '08232-224102',
    office_address: 'Gooty Road, Mandya, Karnataka 571401',
    lat: 12.5230,
    lng: 76.8980,
    active_complaints: 1
  },
  {
    id: 'dept-3',
    name: 'APMC Market Board Mandya',
    short: 'APMC',
    scope: 'Mandi crop price regulation, weighing scale audits, and e-NAM auctions',
    officer_name: 'Shri. Mahesh Gowda (Secretary)',
    officer_phone: '08232-224103',
    office_address: 'Bandigowda Layout, Mandya, Karnataka 571401',
    lat: 12.5180,
    lng: 76.8910,
    active_complaints: 1
  },
  {
    id: 'dept-4',
    name: 'Sericulture Department Mandya',
    short: 'SERI',
    scope: 'Silk cocoon subsidies, mulberry planting support, and rearing unit grants',
    officer_name: 'Shri. Ramesh Naik (Assistant Director)',
    officer_phone: '08232-224104',
    office_address: 'Koppa Hobli Main Road, Mandya, Karnataka 571401',
    lat: 12.5270,
    lng: 76.8850,
    active_complaints: 0
  },
  {
    id: 'dept-5',
    name: 'Veterinary Services & Animal Husbandry',
    short: 'VET',
    scope: 'Livestock vaccination, dairy development subsidies, and artificial insemination',
    officer_name: 'Dr. Chandrashekar (Chief Vet Officer)',
    officer_phone: '08232-224105',
    office_address: 'Guthalu Road, Mandya, Karnataka 571401',
    lat: 12.5310,
    lng: 76.9020,
    active_complaints: 1
  }
];

const DEFAULT_PROBLEMS: Complaint[] = [
  {
    id: 'prob-1',
    title: 'Paddy Blast Disease Infestation in Maddur Taluk',
    description: 'Severe blast disease observed in Paddy (Jyothi variety) fields. Over 15 acres affected, leaves showing spindle-shaped spots with gray centers.',
    summary: 'Spindle-shaped spots with gray centers on Paddy leaves in Maddur.',
    category: 'paddy',
    ward: 'Maddur Taluk',
    photoPath: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80',
    lat: 12.5843,
    lng: 77.0450,
    address: 'Somanahalli Village, Maddur Taluk, Mandya District',
    status: 'InProgress',
    severity: 'High',
    upvoteCount: 15,
    priorityScore: 75,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    department_id: 'dept-1',
    dept_short: 'AGRI',
    dept_name: 'Agriculture Department Mandya',
    citizen_name: 'Ramaiah Gowda',
    aadhaar_last4: '4589'
  },
  {
    id: 'prob-2',
    title: 'Drip Irrigation Subsidy Approval Delay in Malavalli',
    description: 'Submitted application for 90% horticulture drip irrigation subsidy 3 months ago. Inspection completed but approval status is still pending in the portal.',
    summary: 'Horticulture drip irrigation subsidy approval delayed for 3 months.',
    category: 'subsidy',
    ward: 'Malavalli Taluk',
    photoPath: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=400&q=80',
    lat: 12.3855,
    lng: 77.0544,
    address: 'Halaguru Hobli, Malavalli Taluk, Mandya District',
    status: 'Pending',
    severity: 'Medium',
    upvoteCount: 8,
    priorityScore: 40,
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    department_id: 'dept-2',
    dept_short: 'HORTI',
    dept_name: 'Horticulture Department Mandya',
    citizen_name: 'Devanna B.',
    aadhaar_last4: '7102'
  },
  {
    id: 'prob-3',
    title: 'Mandi Weighing Scale Discrepancies at Mandya APMC Yard',
    description: 'Weighing scales used for Jaggery/Sugarcane auctions at Gate 2 show 1.5kg lower weight per bag. Requesting immediate inspection by APMC authorities.',
    summary: 'Inaccurate weighing scales at Gate 2 in Mandya APMC.',
    category: 'mandi',
    ward: 'Mandya Taluk',
    photoPath: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=400&q=80',
    lat: 12.5205,
    lng: 76.8932,
    address: 'APMC Market Yard, M C Road, Mandya',
    status: 'Resolved',
    severity: 'High',
    upvoteCount: 22,
    priorityScore: 90,
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    department_id: 'dept-3',
    dept_short: 'APMC',
    dept_name: 'APMC Market Board Mandya',
    citizen_name: 'Krishna Murthy',
    aadhaar_last4: '3944'
  },
  {
    id: 'prob-4',
    title: 'Bivoltine Cocoon Market Floor Price Drop',
    description: 'Silk cocoon prices at auction floor dropped below ₹350/kg. Requesting government intervention or direct silk board cocoon incentive disbursement.',
    summary: 'Silk cocoon market floor prices dropped below baseline MSP.',
    category: 'ragi',
    ward: 'Pandavapura Taluk',
    photoPath: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=400&q=80',
    lat: 12.6341,
    lng: 76.7820,
    address: 'Keny Village, Pandavapura Taluk, Mandya District',
    status: 'InProgress',
    severity: 'Medium',
    upvoteCount: 11,
    priorityScore: 55,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    department_id: 'dept-4',
    dept_short: 'SERI',
    dept_name: 'Sericulture Department Mandya',
    citizen_name: 'Ningegowda P.',
    aadhaar_last4: '8831'
  },
  {
    id: 'prob-5',
    title: 'Foot and Mouth Disease (FMD) Vaccination Drive Request',
    description: 'Several cows in Nagamangala showing symptoms of Foot and Mouth Disease. Requesting a localized mobile vet clinic and vaccination camp.',
    summary: 'Foot and Mouth Disease vaccination camp needed in Nagamangala.',
    category: 'weather',
    ward: 'Nagamangala Taluk',
    photoPath: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=400&q=80',
    lat: 12.8220,
    lng: 76.7560,
    address: 'Bindiganavile Village, Nagamangala Taluk, Mandya District',
    status: 'Pending',
    severity: 'High',
    upvoteCount: 14,
    priorityScore: 70,
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    department_id: 'dept-5',
    dept_short: 'VET',
    dept_name: 'Veterinary Services & Animal Husbandry',
    citizen_name: 'Shankar Gowda',
    aadhaar_last4: '1256'
  }
];

const DEFAULT_USER = {
  id: 'user-seed',
  name: 'Demo Farmer',
  phone: '9999900000',
  email: 'demo@raithamithra.in',
  lang: 'en',
  points: 120,
  badge: 'Raitha Ratna'
};

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-1',
    message: 'Welcome to Raithamithra! Your farmer profile has been initialized.',
    read: 1,
    created_at: new Date(Date.now() - 10 * 86400000).toISOString()
  },
  {
    id: 'notif-2',
    message: 'Update: Your advisory request "Leaf curl disease in Tomato" has been answered by Horti Expert.',
    read: 0,
    created_at: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

interface DB {
  departments: Department[];
  problems: Complaint[];
  complaints: Complaint[];
  user: typeof DEFAULT_USER;
  notifications: typeof DEFAULT_NOTIFICATIONS;
}

function getDB(): DB {
  const data = localStorage.getItem('raitha_database_v1');
  if (!data) {
    const db: DB = {
      departments: DEFAULT_DEPARTMENTS,
      problems: DEFAULT_PROBLEMS,
      complaints: [...DEFAULT_PROBLEMS], // Seed complaints list same as problems initially
      user: DEFAULT_USER,
      notifications: DEFAULT_NOTIFICATIONS
    };
    saveDB(db);
    return db;
  }
  return JSON.parse(data);
}

function saveDB(db: DB) {
  localStorage.setItem('raitha_database_v1', JSON.stringify(db));
}

// ── API MOCKS ──────────────────────────────────────────────

export async function getStats() {
  const db = getDB();
  const total = db.problems.length;
  const resolved = db.problems.filter(p => p.status.toLowerCase() === 'resolved').length;

  return {
    success: true,
    data: {
      total_complaints: total,
      resolution_pct: total ? Math.round((resolved / total) * 100) : 0,
      avg_resolution_hours: 36 // Static mock hours
    }
  };
}

export async function getFeed(params?: {
  category?: string;
  status?: string;
  ward?: string;
}) {
  const db = getDB();
  let list = [...db.problems];

  if (params?.category && params.category !== 'All') {
    list = list.filter(p => p.category === params.category);
  }
  if (params?.status && params.status !== 'All') {
    const statusParam = params.status.toLowerCase();
    list = list.filter(p => p.status.toLowerCase() === statusParam);
  }
  if (params?.ward && params.ward !== 'All') {
    list = list.filter(p => p.ward === params.ward);
  }

  // Sort by priorityScore desc, then createdAt desc
  list.sort((a, b) => b.priorityScore - a.priorityScore || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    success: true,
    total: list.length,
    data: list
  };
}

export async function getComplaint(id: string) {
  const db = getDB();
  const problem = db.problems.find(p => p.id === id);
  if (problem) {
    const linkedComplaints = db.complaints.filter(c => c.problem_id === problem.id || c.id === problem.id);
    return {
      success: true,
      problem,
      complaints: linkedComplaints,
      data: problem // support double formats
    };
  }
  return {
    success: false,
    message: 'Request not found'
  };
}

export async function upvoteComplaint(id: string) {
  const db = getDB();
  const problem = db.problems.find(p => p.id === id);
  if (problem) {
    problem.upvoteCount += 1;
    problem.priorityScore += 10;
    saveDB(db);
    return {
      success: true,
      upvoteCount: problem.upvoteCount,
      priorityScore: problem.priorityScore
    };
  }
  return {
    success: false,
    upvoteCount: 0,
    priorityScore: 0
  };
}

export async function updateStatus(id: string, status: string) {
  const db = getDB();
  const problem = db.problems.find(p => p.id === id);
  if (problem) {
    problem.status = status;
    if (status.toLowerCase() === 'resolved') {
      problem.resolved_at = new Date().toISOString();
    }
    // Update all child complaints
    db.complaints.forEach(c => {
      if (c.problem_id === problem.id) {
        c.status = status;
      }
    });
    // Add notification
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      message: `Status Update: The advisory request "${problem.title}" status is now ${status.toUpperCase()}.`,
      read: 0,
      created_at: new Date().toISOString()
    });
    saveDB(db);
    return {
      success: true,
      status,
      data: problem
    };
  }
  throw new Error('Problem not found');
}

export async function raiseComplaint(data: FormData) {
  const title = data.get('title') as string;
  const description = data.get('description') as string;
  const category = data.get('category') as string;
  const ward = data.get('ward') as string;
  const severity = data.get('severity') as string;
  const citizenName = data.get('citizenName') as string || 'Demo Farmer';
  const aadhaarRaw = data.get('aadhaarRaw') as string || '000000000000';
  const photo = data.get('photo') as File | null;

  let photoPath = 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80';
  if (photo && photo instanceof File && photo.size > 0) {
    photoPath = 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=400&q=80';
  }

  const db = getDB();

  const dept = db.departments.find(d => {
    if (category === 'paddy' || category === 'ragi') return d.short === 'AGRI';
    if (category === 'subsidy' || category === 'horticulture') return d.short === 'HORTI';
    if (category === 'mandi') return d.short === 'APMC';
    if (category === 'weather') return d.short === 'VET' || d.short === 'AGRI';
    if (category === 'pest') return d.short === 'HORTI' || d.short === 'AGRI';
    return d.short === 'AGRI';
  }) || db.departments[0];

  // Simple title similarity matching: if matching category & ward & not resolved
  const duplicate = db.problems.find(p => p.category === category && p.ward === ward && p.status.toLowerCase() !== 'resolved');

  let problemId = '';
  let merged = false;

  if (duplicate) {
    duplicate.upvoteCount += 1;
    duplicate.priorityScore += 15;
    problemId = duplicate.id;
    merged = true;
  } else {
    problemId = `prob-${Date.now()}`;
    const newProblem: Complaint = {
      id: problemId,
      title,
      description,
      summary: title,
      category,
      ward,
      photoPath,
      lat: 12.52 + (Math.random() - 0.5) * 0.1,
      lng: 76.89 + (Math.random() - 0.5) * 0.1,
      address: `${ward}, Mandya, Karnataka`,
      status: 'Pending',
      severity,
      upvoteCount: 1,
      priorityScore: severity === 'Critical' ? 80 : severity === 'High' ? 60 : severity === 'Medium' ? 40 : 20,
      createdAt: new Date().toISOString(),
      department_id: dept.id,
      dept_short: dept.short,
      dept_name: dept.name,
      citizen_name: citizenName,
      aadhaar_last4: aadhaarRaw.slice(-4)
    };
    db.problems.unshift(newProblem);
  }

  const newComplaint: Complaint = {
    id: `comp-${Date.now()}`,
    title,
    description,
    summary: title,
    category,
    ward,
    photoPath,
    lat: 12.52 + (Math.random() - 0.5) * 0.1,
    lng: 76.89 + (Math.random() - 0.5) * 0.1,
    address: `${ward}, Mandya, Karnataka`,
    status: 'Pending',
    severity,
    upvoteCount: 1,
    priorityScore: severity === 'Critical' ? 80 : severity === 'High' ? 60 : severity === 'Medium' ? 40 : 20,
    createdAt: new Date().toISOString(),
    department_id: dept.id,
    dept_short: dept.short,
    dept_name: dept.name,
    problem_id: problemId,
    citizen_name: citizenName,
    aadhaar_last4: aadhaarRaw.slice(-4)
  };
  db.complaints.unshift(newComplaint);

  dept.active_complaints += 1;
  saveDB(db);

  return {
    success: true,
    merged,
    complaint: newComplaint,
    message: merged ? 'Merged into an existing regional issue.' : 'New crop advisory request registered.'
  };
}

export async function getDepartments() {
  const db = getDB();
  return {
    success: true,
    data: db.departments
  };
}

export async function getDepartment(id: string) {
  const db = getDB();
  const dept = db.departments.find(d => d.id === id || d.short === id);
  if (dept) {
    return {
      success: true,
      data: dept
    };
  }
  return {
    success: false,
    message: 'Department not found'
  };
}

export async function registerUser(data: {
  name: string;
  phone?: string;
  email?: string;
}) {
  const db = getDB();
  db.user = {
    id: 'user-seed',
    name: data.name,
    phone: data.phone || '9999900000',
    email: data.email || 'demo@raithamithra.in',
    lang: 'en',
    points: 120,
    badge: 'Raitha Ratna'
  };
  saveDB(db);

  return {
    success: true,
    user: db.user,
    message: 'Welcome to Raithamithra!'
  };
}

export async function getDashboard(_userId: string) {
  const db = getDB();
  const myComplaints = db.complaints.filter(c => c.citizen_name === db.user.name);

  const statusBreakdown = {
    Pending: myComplaints.filter(c => c.status.toLowerCase() === 'pending').length,
    InProgress: myComplaints.filter(c => c.status.toLowerCase() === 'inprogress').length,
    Resolved: myComplaints.filter(c => c.status.toLowerCase() === 'resolved').length
  };

  return {
    success: true,
    data: {
      profile: db.user,
      my_complaints: myComplaints,
      status_breakdown: statusBreakdown,
      contributions: myComplaints.length + db.user.points / 10
    }
  };
}

export async function getNotifications(_userId: string) {
  const db = getDB();
  return {
    success: true,
    data: db.notifications
  };
}

// ── AI Q&A Mocks ──────────────────────────────────────────

const AI_ANSWERS: Record<string, { en: string; kn: string; hi: string }> = {
  paddy: {
    en: "For Paddy (Rice) cultivation in Mandya, I can guide you through seed treatments, fertilizer schedules, or blast disease controls. What details do you want to learn about? [[Options: Seed Selection, Fertilizer Schedule, Disease Control, Subsidy Info, Other]]",
    kn: "ಮಂಡ್ಯದಲ್ಲಿ ಭತ್ತದ ಕೃಷಿಯ ಬಗ್ಗೆ ಯಾವ ಮಾಹಿತಿ ಬೇಕು? ಬೀಜ ಆಯ್ಕೆ, ರಸಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿ, ರೋಗ ನಿಯಂತ್ರಣ ಅಥವಾ ಸಬ್ಸಿಡಿ ವಿವರಗಳನ್ನು ಪಡೆಯಲು ಕ್ಲಿಕ್ ಮಾಡಿ. [[Options: ಬೀಜ ಆಯ್ಕೆ, ರಸಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿ, ರೋಗ ನಿಯಂತ್ರಣ, ಸಬ್ಸಿಡಿ ವಿವರಗಳು, ಇತರ]]",
    hi: "मंड्या में धान की खेती के लिए मैं बीज उपचार, खाद अनुसूची, रोग नियंत्रण और सब्सिडी में मदद कर सकता हूं। किस विषय पर जानकारी चाहिए? [[Options: बीज चयन, खाद अनुसूची, रोग नियंत्रण, सब्सिडी जानकारी, अन्य]]"
  },
  ragi: {
    en: "Ragi is highly suited for Mandya's dry zones. Select an option to check sowing times, local RSK packages, or yield optimization techniques: [[Options: Sowing Period, Fertilizer Guide, RSK Packages, Other]]",
    kn: "ರಾಗಿ ಕೃಷಿಯ ಯಾವ ಹಂತದ ಮಾಹಿತಿ ಬೇಕು? ಕೆಳಗಿನ ಆಯ್ಕೆಗಳನ್ನು ಬಳಸಿ: [[Options: ಬಿತ್ತನೆ ಕಾಲ, ಗೊಬ್ಬರ ಮಾರ್ಗದರ್ಶಿ, ಆರ್.ಎಸ್.ಕೆ ಪ್ಯಾಕೇಜ್, ಇತರ]]",
    hi: "रागी मंड्या के सूखे क्षेत्रों के लिए अच्छी फसल है। बुआई समय, खाद मार्गदर्शिका या स्थानीय RSK पैकेज देखें: [[Options: बुआई समय, खाद मार्गदर्शिका, RSK पैकेज, अन्य]]"
  },
  subsidy: {
    en: "Agriculture & Horticulture departments offer up to 90% subsidies on drip systems and solar pump sets. Select a subsidy area: [[Options: Drip Irrigation, Solar Pump sets, Farm Equipment, Seeds Subsidy, Other]]",
    kn: "ಹನಿ ನೀರಾವರಿ ಮತ್ತು ಸೋಲಾರ್ ಪಂಪ್ ಸೆಟ್ ಸಬ್ಸಿಡಿಗಳ ಬಗ್ಗೆ ತಿಳಿಯಲು ಆಯ್ಕೆಮಾಡಿ: [[Options: ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿ, ಸೋಲಾರ್ ಪಂಪ್ ಸೆಟ್, ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳು, ಇತರ]]",
    hi: "कृषि और उद्यान विभाग ड्रिप सिस्टम और सोलर पंप सेट पर सब्सिडी देते हैं। किस सब्सिडी क्षेत्र की जानकारी चाहिए? [[Options: ड्रिप सिंचाई, सोलर पंप सेट, कृषि उपकरण, बीज सब्सिडी, अन्य]]"
  },
  mandi: {
    en: "Mandi prices for Paddy, Ragi, and Maize are updated daily. Select a commodity to view live prices: [[Options: Paddy Price, Ragi Price, Maize Price, Sugarcane Price, Other]]",
    kn: "ಲೈವ್ ಮಾರುಕಟ್ಟೆ ದರ ತಿಳಿಯಲು ಸರಕನ್ನು ಆಯ್ಕೆಮಾಡಿ: [[Options: ಭತ್ತದ ಬೆಲೆ, ರಾಗಿ ಬೆಲೆ, ಜೋಳದ ಬೆಲೆ, ಇತರ]]",
    hi: "धान, रागी और मक्का के मंडी भाव रोज अपडेट होते हैं। लाइव भाव देखने के लिए फसल चुनें: [[Options: धान भाव, रागी भाव, मक्का भाव, गन्ना भाव, अन्य]]"
  },
  weather: {
    en: "Severe weather alerts and crop advising details are available. Select your Taluk to check details: [[Options: Maddur Taluk, Mandya Taluk, Malavalli Taluk, Other]]",
    kn: "ನಿಮ್ಮ ತಾಲೂಕಿನ ಹವಾಮಾನ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳನ್ನು ಪಡೆಯಲು ಆಯ್ಕೆಮಾಡಿ: [[Options: ಮದ್ದೂರು ತಾಲೂಕು, ಮಂಡ್ಯ ತಾಲೂಕು, ಮಳವಳ್ಳಿ ತಾಲೂಕು, ಇತರ]]",
    hi: "मौसम चेतावनी और फसल सलाह उपलब्ध है। विवरण देखने के लिए अपना तालुक चुनें: [[Options: मद्दूर तालुक, मंड्या तालुक, मलवल्ली तालुक, अन्य]]"
  },
  pest: {
    en: "Pest outbreaks can be controlled using biological or chemical measures. Select your affected crop to diagnose: [[Options: Paddy Blast, Tomato Leaf Curl, Sugarcane Borer, Other]]",
    kn: "ಬಾಧಿತ ಬೆಳೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ: [[Options: ಭತ್ತದ ಬೆಂಕಿ ರೋಗ, ಟೊಮೆಟೊ ಎಲೆ ಮುರುಟು, ಕಬ್ಬು ಕೊರಕ ಹುಳು, ಇತರ]]",
    hi: "कीट और रोग को जैविक या रासायनिक उपायों से नियंत्रित किया जा सकता है। प्रभावित फसल चुनें: [[Options: धान ब्लास्ट, टमाटर लीफ कर्ल, गन्ना बोरर, अन्य]]"
  },
  default: {
    en: "Welcome to Raithamithra KisaanVani AI Help Desk! I am your senior consultant. What topic would you like to discuss today? [[Options: Mandi Price Check, Subsidy Schemes, Crop Diseases, Soil Quality, Other]]",
    kn: "ರೈತಮಿತ್ರ ಕಿಸಾನ್‌ವಾಣಿ AI ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಸ್ವಾಗತ! ನಾನು ನಿಮ್ಮ ಹಿರಿಯ ಕೃಷಿ ಸಲಹೆಗಾರ. ಇಂದು ಯಾವ ವಿಷಯದ ಬಗ್ಗೆ ಚರ್ಚಿಸೋಣ? [[Options: ಮಂಡಿ ಬೆಲೆಗಳು, ಸಬ್ಸಿಡಿ ಯೋಜನೆಗಳು, ಬೆಳೆ ರೋಗಗಳು, ಮಣ್ಣಿನ ಗುಣಮಟ್ಟ, ಇತರ]]",
    hi: "रैथमित्र किसानवाणी AI सहायता केंद्र में आपका स्वागत है! मैं आपका वरिष्ठ कृषि सलाहकार हूं। आज आप किस विषय पर बात करना चाहेंगे? [[Options: मंडी भाव, सब्सिडी योजनाएं, फसल रोग, मिट्टी की गुणवत्ता, अन्य]]"
  }
};

export async function askAI(query: string, lang = "en") {
  // 1. Try to connect to local Ollama gemma2:2b via proxy
  try {
    const response = await fetch('/api/ollama/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemma2:2b',
        messages: [
          {
            role: 'system',
            content: `You are KisaanVani, a senior agricultural consultant for Raithamithra in Mandya, Karnataka.
Your job is to assist farmers with detailed, professional, and practical advice on crop diseases, mandi prices, subsidies, and cultivation techniques.
Do NOT ask follow-up questions. Provide your best direct and concise answer based on the information provided.
You must respond in the same language as the user query. The supported languages are English, Kannada (ಕನ್ನಡ), and Hindi (हिंदी).
Keep your answers clear, professional, structured, and easy to read.
${lang === 'kn' ? 'IMPORTANT: When responding in Kannada, you must use PURE and NATIVE Kannada script only. Do not mix English words, do not use foreign scripts, and ensure high-quality local Kannada phrasing.' : ''}
${lang === 'hi' ? 'IMPORTANT: Respond in clear Hindi using Devanagari script. Do not answer in English unless the user explicitly asks for English.' : ''}`
          },
          {
            role: 'user',
            content: query
          }
        ],
        stream: false
      })
    });

    if (response.ok) {
      const data = await response.json();
      const botReply = data.message?.content || '';
      if (botReply.trim()) {
        return {
          success: true,
          query,
          answer: botReply,
          lang
        };
      }
    }
  } catch (err) {
    console.warn('Ollama gemma2:2b connection failed, falling back to local database:', err);
  }

  // 2. Fallback to mock database
  const q = query.toLowerCase();
  let answerObj = AI_ANSWERS.default;

  if (q.includes("paddy") || q.includes("rice") || q.includes("ಭತ್ತ") || q.includes("ಅಕ್ಕಿ") || q.includes("धान") || q.includes("चावल")) {
    answerObj = AI_ANSWERS.paddy;
  } else if (q.includes("ragi") || q.includes("millet") || q.includes("ರಾಗಿ") || q.includes("ಸಿರಿಧಾನ್ಯ") || q.includes("बाजरा") || q.includes("रागी")) {
    answerObj = AI_ANSWERS.ragi;
  } else if (q.includes("subsidy") || q.includes("scheme") || q.includes("loan") || q.includes("ಸಬ್ಸಿಡಿ") || q.includes("ಯೋಜನೆ") || q.includes("सब्सिडी") || q.includes("योजना")) {
    answerObj = AI_ANSWERS.subsidy;
  } else if (q.includes("mandi") || q.includes("price") || q.includes("market") || q.includes("ಮಂಡಿ") || q.includes("ಬೆಲೆ") || q.includes("मंडी") || q.includes("दाम") || q.includes("मूल्य")) {
    answerObj = AI_ANSWERS.mandi;
  } else if (q.includes("weather") || q.includes("rain") || q.includes("ಹವಾಮಾನ") || q.includes("ಮಳೆ") || q.includes("मौसम") || q.includes("बारिश")) {
    answerObj = AI_ANSWERS.weather;
  } else if (q.includes("pest") || q.includes("disease") || q.includes("leaf") || q.includes("ರೋಗ") || q.includes("ಕೀಟ") || q.includes("बीमारी") || q.includes("कीड़ा")) {
    answerObj = AI_ANSWERS.pest;
  }

  const selectedLang = (lang === 'kn' ? 'kn' : lang === 'hi' ? 'hi' : 'en') as 'en' | 'kn' | 'hi';

  return {
    success: true,
    query,
    answer: answerObj[selectedLang],
    lang
  };
}

export async function getFAQ() {
  return {
    success: true,
    data: [
      { q: 'Who is my FPO representative?', a: 'Contact the FPO Office at 1800-309-8472.' },
      { q: 'Mandi pricing updates?',          a: 'Daily at 11:00 AM on e-NAM and Raithamithra.' },
      { q: 'Government subsidy eligibility?',  a: 'Check crop schemes in the Schemes tab, or call RSK at 1912.' },
      { q: 'Pest disease advisory?',           a: 'Upload photo in Crop Advisor, or call Agriculture dept helpline.' },
    ]
  };
}

export async function translateText(text: string) {
  const translated = text
    .replace(/paddy/gi, "ಭತ್ತ")
    .replace(/ragi/gi, "ರಾಗಿ")
    .replace(/mandi/gi, "ಮಂಡಿ")
    .replace(/price/gi, "ಬೆಲೆ")
    .replace(/scheme/gi, "ಯೋಜನೆ")
    .replace(/subsidy/gi, "ಸಬ್ಸಿಡಿ")
    .replace(/pest/gi, "ಕೀಟ");

  return {
    success: true,
    original: text,
    translated: translated === text ? `ಕನ್ನಡ ಅನುವಾದ: ${text}` : translated
  };
}
