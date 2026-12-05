import profileImage from '../../Profile.jpg';
import resumePdf from '../../resume.pdf';

export const PROFILE = {
  name: 'Balaji A',
  monogram: 'BALAJI A',
  title: 'Machine Learning Enthusiast',
  location: 'Coimbatore, Tamilnadu',
  email: 'official.balajiworks@gmail.com',
  phone: '9566992211',
  linkedinUrl: 'https://www.linkedin.com/in/balaji-portfolio',
  linkedinLabel: 'linkedin.com/in/balaji-portfolio',
  githubUrl: 'https://github.com/official-balajiworks',
  githubLabel: 'github.com/official-balajiworks',
  profileImage,
  resumePdf,
  summary:
    'Detail-oriented Machine Learning Enthusiast with internship and project experience developing predictive models and data-driven solutions. Skilled in Python, SQL, Machine Learning, Data Analysis, TensorFlow, Scikit-learn, and Data Visualization. Demonstrates strong analytical abilities and effective collaboration while delivering accurate, scalable, and impactful AI solutions.',
};

export const EDUCATION = [
  {
    degree: 'Bachelor of Technology – AI & DS',
    institution: 'KPR Institute of Engineering & Technology',
    period: 'Sep 2024 – May 2028',
    highlight: 'Current CGPA: 7.96',
  },
];

export const EXPERIENCE = [
  {
    id: 'bookmywenue',
    role: 'Data Analyst Intern',
    company: 'BookmyWenue',
    period: 'Mar 2026 – May 2026',
    points: [
      'Collected, validated, and organized large datasets from multiple sources.',
      'Performed data cleaning and preprocessing.',
      'Supported research and product development using structured datasets.',
    ],
  },
  {
    id: 'yaane-tech',
    role: 'Full Stack Developer Intern',
    company: 'Yaane Technologies',
    period: 'Dec 2025 – Jan 2026',
    points: [
      'Developed a full-stack Reddit web scraping application.',
      'Built automated data pipelines and notification rule builder.',
      'Integrated REST APIs, MongoDB, and React.',
      'Improved application performance and scalability.',
    ],
  },
];

export const SKILL_GROUPS = [
  {
    id: 'languages',
    title: 'Programming Languages',
    items: ['Python', 'SQL', 'JavaScript', 'HTML'],
  },
  {
    id: 'ml',
    title: 'Machine Learning',
    items: ['Supervised Learning', 'Unsupervised Learning', 'Feature Engineering'],
  },
  {
    id: 'dl',
    title: 'Deep Learning',
    items: ['CNN', 'NLP', 'Transformers'],
  },
  {
    id: 'frameworks',
    title: 'Frameworks & Libraries',
    items: [
      'Scikit-learn',
      'TensorFlow',
      'TensorFlow / Keras',
      'PyTorch',
      'React.js',
      'NumPy',
      'Pandas',
      'Matplotlib',
      'Gradio',
    ],
  },
  {
    id: 'data-web',
    title: 'Data, APIs & Databases',
    items: ['Data Analysis', 'Data Visualization', 'REST APIs', 'MongoDB'],
  },
  {
    id: 'soft',
    title: 'Soft Skills',
    items: ['Problem-Solving', 'Communication', 'Team Collaboration'],
  },
];

export const PROJECTS = [
  {
    id: 'rapid-100',
    index: '01',
    title: 'Rapid-100',
    subtitle: 'AI Emergency Intelligence Platform',
    tag: '1st Prize Winner • Real-Time AI',
    gradient: 'linear-gradient(135deg, #302820 0%, #523035 55%, #713D45 100%)',
    summary:
      'AI-powered emergency intelligence platform providing real-time call analysis, risk prediction, and decision support for emergency dispatchers.',
    details:
      'Built a real-time AI system that transcribes emergency calls, predicts incident severity, and provides explainable recommendations for dispatchers.',
    highlights: [
      'Real-time emergency call transcription & analysis',
      'Incident severity & risk prediction',
      'Explainable decision support for dispatchers',
    ],
    stack: ['Python', 'NLP', 'TensorFlow', 'Scikit-learn', 'REST API'],
  },
  {
    id: 'idea-to-startup',
    index: '02',
    title: 'Idea-to-Startup Feasibility Predictor',
    subtitle: 'AI Startup Viability Platform',
    tag: 'Predictive Analytics',
    gradient: 'linear-gradient(135deg, #3b3025 0%, #735a41 55%, #B89B7A 100%)',
    summary:
      'AI-powered platform predicting startup feasibility from ideas using market, technical, and financial analysis.',
    details:
      'Evaluates early-stage startup concepts across structured market, technical, and financial dimensions to output predictive viability insights.',
    highlights: [
      'Market feasibility modeling',
      'Technical & financial evaluation signals',
      'Interactive web experience',
    ],
    stack: ['Python', 'Machine Learning', 'React.js', 'JavaScript', 'MongoDB'],
  },
  {
    id: 'apple-fnn',
    index: '03',
    title: 'Apple Next-Day Stock Predictor',
    subtitle: 'Feedforward Neural Network (FNN)',
    tag: 'Deep Learning • Time Series',
    gradient: 'linear-gradient(135deg, #2b241d 0%, #574e45 55%, #82786D 100%)',
    summary:
      "Built a Feedforward Neural Network (FNN) using Python and TensorFlow to predict Apple's next-day stock closing prices.",
    details:
      'Engineered historical price features and trained a TensorFlow/Keras feedforward neural network pipeline for next-day closing price forecasting.',
    highlights: [
      'Feedforward Neural Network architecture',
      'Feature preprocessing with NumPy & Pandas',
      'Prediction visualization via Matplotlib',
    ],
    stack: ['Python', 'TensorFlow / Keras', 'NumPy', 'Pandas', 'Matplotlib'],
  },
  {
    id: 'aes-steganography',
    index: '04',
    title: 'Secure File & Steganography App',
    subtitle: 'AES-256 Encryption + QR + Image Hiding',
    tag: 'Applied Security • Gradio',
    gradient: 'linear-gradient(135deg, #4b282e 0%, #713D45 54%, #9c7d5e 100%)',
    summary:
      'Developed a Python-based security application integrating AES-256 encryption, QR code generation, and image steganography for secure file handling and data hiding using Gradio.',
    details:
      'Combines cryptographic confidentiality with covert image steganography and QR key/payload workflows inside an intuitive Gradio interface.',
    highlights: [
      'AES-256 file & payload encryption',
      'QR code generation workflow',
      'Image steganography via Gradio UI',
    ],
    stack: ['Python', 'AES-256', 'Gradio', 'QR Code', 'Steganography'],
  },
];

export const CERTIFICATIONS = [
  {
    title: 'Supervised Machine Learning: Regression and Classification',
    issuer: 'DeepLearning.AI & Stanford University (Coursera)',
  },
];

export const ACHIEVEMENTS = [
  {
    badge: '1st Prize Winner',
    title: 'Infinitium Thooral Hackathon 2026',
    subtitle: 'RAPID-100: AI Emergency Intelligence Platform',
    description:
      'Built a real-time AI system that transcribes emergency calls, predicts incident severity, and provides explainable recommendations for dispatchers.',
  },
  {
    badge: 'Special Prize • Top 7 / 50+ Teams',
    title: 'TECHKATHON 2K26',
    subtitle: 'National-Level Inter-Collegiate Hackathon — PSG College of Arts & Science, Coimbatore',
    description:
      'Secured a Special Prize (Top 7 out of 50+ teams) and awarded a ₹2,500 cash prize for innovative problem-solving and teamwork.',
  },
];

export const LEADERSHIP = [
  {
    role: 'Student Placement Representative',
    period: 'Jul 2026 – Present',
    points: [
      'Coordinated technical workshops and industry interaction sessions for students.',
      'Collaborated with faculty, speakers, and student teams to ensure successful event execution.',
    ],
  },
  {
    role: 'Class Representative',
    period: 'Jul 2026 – Dec 2026',
    points: [
      'Represent student concerns and coordinate communication between faculty and classmates.',
      'Organize academic activities and promote collaborative learning.',
    ],
  },
  {
    role: 'Documentation & Outreach Chair – ACM KPRIET Student Chapter',
    period: 'Aug 2025 – Jun 2026',
    points: [
      "Led documentation and outreach for technical events, including the national-level CICADA'25 hackathon.",
      'Managed event content, communication, and promotional activities.',
    ],
  },
  {
    role: 'IEEE Information Theory Society (ITSoc) – Member',
    period: 'Apr 2026 – Present',
    points: [
      'Participated in technical events and contributed to professional development initiatives.',
    ],
  },
];
