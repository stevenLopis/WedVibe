export const KARNATAKA_CITIES = [
  'Bengaluru',
  'Hubballi',
  'Dharwad',
  'Sirsi',
  'Mysuru',
  'Mangaluru',
  'Udupi',
  'Belagavi',
  'Shivamogga',
  'Tumakuru',
  'Davanagere',
  'Kalaburagi',
  'Ballari',
  'Vijayapura',
  'Hassan',
  'Madikeri',
  'Karwar',
  'Chikkamagaluru',
];

export const INDIAN_STATES = [
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Kerala',
  'Telangana',
  'Andhra Pradesh',
  'Goa',
  'Delhi',
  'Gujarat',
  'Rajasthan',
  'West Bengal',
];

export const COMMUNITIES_BY_RELIGION = {
  Hindu: [
    'Lingayat',
    'Veerashaiva',
    'Vokkaliga',
    'Brahmin',
    'Havyaka Brahmin',
    'Saraswat Brahmin',
    'Madhwa',
    'Smartha',
    'Kuruba',
    'Gowda',
    'Bunt',
    'Billava',
    'Maratha',
    'Reddy',
    'Kamma',
    'Nair',
    'Ezhava',
    'Adi Karnataka',
    'Adi Dravida',
    'Scheduled Caste',
    'Valmiki',
    'Nayaka',
    'Scheduled Tribe',
    'Other',
  ],
  Muslim: ['Sunni', 'Shia', 'Deccani Muslim', 'Mapilla', 'Other'],
  Christian: ['Roman Catholic', 'Protestant', 'Syrian Christian', 'CSI', 'Other'],
  Jain: ['Digambara', 'Shwetambara', 'Other'],
  Sikh: ['Jat Sikh', 'Khatri Sikh', 'Ramgarhia', 'Other'],
  Buddhist: ['Buddhist', 'Scheduled Caste', 'Other'],
  Parsi: ['Parsi', 'Irani', 'Other'],
  Other: ['Other'],
};

export const RELIGIONS = Object.keys(COMMUNITIES_BY_RELIGION);

export const COMMUNITIES = Array.from(
  new Set(Object.values(COMMUNITIES_BY_RELIGION).flat())
);

export const MOTHER_TONGUES = [
  'Kannada',
  'Tulu',
  'Konkani',
  'Kodava',
  'Hindi',
  'Urdu',
  'English',
  'Tamil',
  'Telugu',
  'Malayalam',
  'Marathi',
  'Gujarati',
  'Punjabi',
  'Other',
];

export const HEIGHT_OPTIONS = Array.from({ length: 46 }, (_, i) => {
  const cm = 145 + i;
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { value: cm, label: `${feet}'${inches}" (${cm} cm)` };
});

export const MARITAL_STATUSES = ['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce'];
export const DIET_OPTIONS = ['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan', 'Jain'];
export const QUALIFICATIONS = [
  'B.E. / B.Tech',
  'M.Tech',
  'MBA',
  'MBBS, MD',
  'BDS, MDS',
  'B.Arch',
  'CA',
  'M.Sc.',
  'B.Sc.',
  'B.Com',
  'LL.B / LL.M',
  'Ph.D.',
  'Other',
];

export const FALLBACK_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" fill="none">
      <rect width="400" height="480" fill="#FDF2F5"/>
      <circle cx="200" cy="175" r="72" fill="#E8C6D1"/>
      <path d="M84 410c0-64 52-116 116-116s116 52 116 116v70H84v-70z" fill="#E8C6D1"/>
    </svg>`
  );

export const resolveImageUrl = (url) => {
  if (!url) return FALLBACK_AVATAR;
  if (url.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const backendOrigin = apiBase.replace(/\/api\/?$/, '');
    return `${backendOrigin}${url}`;
  }
  return url;
};

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85';

export const HOME_FAQS = [
  {
    q: 'Is creating a profile on WedVibe free?',
    a: 'Yes! Registering, creating your complete 8-step matrimonial profile, browsing profiles across Karnataka and India, shortlisting matches, and receiving interest requests are completely free.',
  },
  {
    q: 'How does private chat work on WedVibe?',
    a: 'For your safety and dignity, private chat unlocks strictly after an interest request is mutually accepted. Unmatched users can never message you or access your conversation.',
  },
  {
    q: 'Are profiles verified on WedVibe?',
    a: 'Every newly registered account supports email verification and goes through admin review. Fictional demonstration profiles are always clearly labelled as Demo Profiles and never misrepresented as verified real members.',
  },
  {
    q: 'Can parents or siblings manage a profile?',
    a: 'Yes. When registering or setting up a profile, you can select Self, Parent, Sibling, Relative, or Friend under Account Type / Profile Created By.',
  },
  {
    q: 'How can I protect my photo and income privacy?',
    a: 'Under Account Settings, you can restrict photo visibility to accepted matches only, hide annual income, or hide family details until you mutually match.',
  },
];
