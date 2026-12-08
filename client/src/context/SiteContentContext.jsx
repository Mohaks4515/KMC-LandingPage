import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { publicApi } from '../api/publicApi';

const SiteContentContext = createContext(null);

const DEFAULT_CONTENT = {
  companyName: 'KMC Edutech Pvt. Ltd.',
  brandShortName: 'KMC Edutech',
  cinNumber: 'U85303RJ2026PTC111059',
  phone: '+91-7597303597',
  whatsappNumber: '917597303597',
  email: 'egmsedu@gmail.com',
  address: '10, Sukh Vihar, 2nd Floor, Main Gurjar Ki Thadi Chouraha, Jaipur - 302019, Rajasthan, India',
  announcementBanner: {
    text: 'MBBS Abroad Admissions Open — Study in Recognized Medical Universities Across 6 Countries | Zero Donation Guidance',
    isActive: true,
  },
  hero: {
    headline: 'Your Dream of Becoming a Doctor Starts Here.',
    subheadline:
      'Explore global medical education opportunities with expert admission guidance, university selection and dedicated student support.',
    primaryCta: 'Book Free Counselling',
    secondaryCta: 'Explore Destinations',
  },
  stats: [],
  leadership: [],
  about: {},
  services: [],
  faqs: [],
  blogs: [],
  gallery: [],
  fmgeHeroes: Array.from({ length: 32 }, (_, idx) => ({
    title: `KMC FMGE Qualifier #${idx + 1}`,
    badge: 'FMGE Cleared',
    image: `https://kmcedutech.com/wp-content/uploads/2026/05/fmge-passed-student${idx + 1}.webp`,
  })),
};

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [countries, setCountries] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSiteData = useCallback(async () => {
    try {
      const [cfg, ctry, unis, tests] = await Promise.all([
        publicApi.getContent(),
        publicApi.getCountries(),
        publicApi.getUniversities(),
        publicApi.getTestimonials(),
      ]);
      if (cfg) setContent((prev) => ({ ...prev, ...cfg }));
      if (Array.isArray(ctry)) setCountries(ctry);
      if (Array.isArray(unis)) setUniversities(unis);
      if (Array.isArray(tests)) setTestimonials(tests);
    } catch (err) {
      console.warn('[SiteContent] Using fallback shell until API responds:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSiteData();
  }, [loadSiteData]);

  return (
    <SiteContentContext.Provider
      value={{
        content,
        countries,
        universities,
        testimonials,
        loading,
        reloadSiteData: loadSiteData,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
}
