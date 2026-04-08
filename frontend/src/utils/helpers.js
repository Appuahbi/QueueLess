export const formatWaitTime = (minutes) => {
  if (!minutes || minutes <= 0) return 'Almost your turn!';
  if (minutes < 60) return `~${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `~${h}h ${m}m` : `~${h}h`;
};

export const placeTypeIcon = (type) => {
  const icons = { hospital: '🏥', bank: '🏦', government: '🏛️', other: '🏢' };
  return icons[type] || '🏢';
};

export const placeTypeLabel = (type) => {
  const labels = { hospital: 'Hospital', bank: 'Bank', government: 'Govt. Office', other: 'Office' };
  return labels[type] || 'Place';
};

export const statusColor = (status) => {
  const map = {
    waiting: 'amber', called: 'blue', serving: 'brand',
    completed: 'green', cancelled: 'gray', noshow: 'red',
  };
  return map[status] || 'gray';
};

export const today = () => new Date().toISOString().split('T')[0];

export const translations = {
  en: {
    welcome: 'Welcome back',
    findPlaces: 'Find Nearby Places',
    myTokens: 'My Tokens',
    bookToken: 'Book Token',
    currentToken: 'Now Serving',
    yourToken: 'Your Token',
    waitTime: 'Est. Wait',
    queueStatus: 'Queue Status',
    cancel: 'Cancel Token',
    checkIn: 'Check In',
  },
  hi: {
    welcome: 'स्वागत है',
    findPlaces: 'नज़दीकी स्थान खोजें',
    myTokens: 'मेरे टोकन',
    bookToken: 'टोकन बुक करें',
    currentToken: 'अभी सेवा में',
    yourToken: 'आपका टोकन',
    waitTime: 'अनुमानित प्रतीक्षा',
    queueStatus: 'कतार की स्थिति',
    cancel: 'टोकन रद्द करें',
    checkIn: 'चेक इन',
  },
  pa: {
    welcome: 'ਜੀ ਆਇਆਂ ਨੂੰ',
    findPlaces: 'ਨੇੜੇ ਦੀਆਂ ਥਾਵਾਂ ਲੱਭੋ',
    myTokens: 'ਮੇਰੇ ਟੋਕਨ',
    bookToken: 'ਟੋਕਨ ਬੁੱਕ ਕਰੋ',
    currentToken: 'ਹੁਣ ਸੇਵਾ ਵਿੱਚ',
    yourToken: 'ਤੁਹਾਡਾ ਟੋਕਨ',
    waitTime: 'ਅਨੁਮਾਨਿਤ ਉਡੀਕ',
    queueStatus: 'ਕਤਾਰ ਦੀ ਸਥਿਤੀ',
    cancel: 'ਟੋਕਨ ਰੱਦ ਕਰੋ',
    checkIn: 'ਚੈੱਕ ਇਨ',
  },
};

export const t = (lang, key) => translations[lang]?.[key] || translations.en[key] || key;
