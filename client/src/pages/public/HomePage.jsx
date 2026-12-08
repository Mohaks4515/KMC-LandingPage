import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Award,
  HeartHandshake,
  ChevronDown,
  Star,
  MapPin,
  Clock,
  BookOpen,
  Compass,
  Building2,
  FileCheck2,
  FolderCheck,
  PlaneTakeoff,
  Home as HomeIcon,
  Phone,
  Mail,
  MessageCircle,
  Globe2,
  Stethoscope,
  Sparkles,
  Quote,
  HelpCircle,
  Trophy,
  X,
  ZoomIn,
} from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { useCounsellingModal } from '../../components/public/CounsellingModal';
import { EnquiryForm } from '../../components/public/EnquiryForm';
import { DestinationModal } from '../../components/public/DestinationModal';
import { ScrollJourneyPath } from '../../components/public/ScrollJourneyPath';
import { SEOHead } from '../../components/common/SEOHead';
import { Skeleton } from '../../components/common/Skeleton';

const FLAG_URLS = {
  russia: 'https://kmcedutech.com/wp-content/themes/kmc/assets/images/flags/ru.svg',
  kyrgyzstan: 'https://kmcedutech.com/wp-content/themes/kmc/assets/images/flags/kg.svg',
  kazakhstan: 'https://kmcedutech.com/wp-content/themes/kmc/assets/images/flags/kz.svg',
  georgia: 'https://kmcedutech.com/wp-content/themes/kmc/assets/images/flags/ge.svg',
  uzbekistan: 'https://kmcedutech.com/wp-content/themes/kmc/assets/images/flags/uz.svg',
  nepal: 'https://kmcedutech.com/wp-content/themes/kmc/assets/images/flags/np.svg',
};

const SERVICE_ICONS = {
  Building2,
  FileCheck2,
  FolderCheck,
  ShieldCheck,
  PlaneTakeoff,
  Home: HomeIcon,
  Compass,
  HeartHandshake,
};

const WHY_CHOOSE_CARDS = [
  {
    icon: Compass,
    title: 'Expert Counselling',
    desc: 'Profile-based guidance for students and parents covering NEET rules, budgets, and realistic destination options without sales pressure.',
    badge: 'Parent-Inclusive',
    accent: 'border-t-royal',
  },
  {
    icon: Building2,
    title: 'University Selection',
    desc: 'Objective shortlisting across 35+ medical universities in 6 countries aligned with WDOMS listing, English medium, and clinical exposure.',
    badge: '35+ Universities',
    accent: 'border-t-gold',
  },
  {
    icon: FileCheck2,
    title: 'Admission Assistance',
    desc: 'Direct application submission, offer letter tracking, and official university invitation coordination with a strict zero-donation policy.',
    badge: 'Zero Donation',
    accent: 'border-t-emerald-500',
  },
  {
    icon: FolderCheck,
    title: 'Documentation Support',
    desc: 'Complete checklists, MEA apostille guidance, notarized translations, and pre-submission audits to prevent embassy delays.',
    badge: 'Verified Paperwork',
    accent: 'border-t-sky-500',
  },
  {
    icon: ShieldCheck,
    title: 'Visa Guidance',
    desc: 'End-to-end student visa filing, embassy or e-visa dossier review, medical fitness checks, and pre-departure orientation.',
    badge: 'Embassy & E-Visa',
    accent: 'border-t-teal-600',
  },
  {
    icon: HeartHandshake,
    title: 'Student Assistance',
    desc: '5+1 year post-arrival ecosystem including airport pickup, separate safe hostels, Indian mess coordination, and local coordinators.',
    badge: '5+1 Year Care',
    accent: 'border-t-amber-500',
  },
];

const CONCERNS = [
  {
    label: 'Budget & Country Fit',
    question: 'Which country is right for my budget & career?',
    answer:
      'We map your NEET qualification status, 12th PCB score, language comfort, and total 6-year budget to compare Russia, Georgia, Kyrgyzstan, Kazakhstan, Uzbekistan, and Nepal transparently.',
  },
  {
    label: 'NMC Recognition',
    question: 'Will my medical degree be valid to practise in India?',
    answer:
      'Every university shortlisted by KMC is evaluated against WDOMS listing, WHO directory recognition, English-medium continuity, and NMC FMGL eligibility norms for FMGE/NExT.',
  },
  {
    label: 'Hostel & Indian Food',
    question: 'Will my child be safe with proper Indian food abroad?',
    answer:
      'We prioritize campuses with separate boys’ and girls’ hostels, 24x7 security wardens, Indian mess facilities, airport pickup, and local student coordinators.',
  },
  {
    label: 'Visa & Documentation',
    question: 'How complex is the invitation, apostille & visa process?',
    answer:
      'KMC manages your complete document checklist, translation/apostille guidance, university invitation tracking, and embassy/e-visa filing with step-by-step parent updates.',
  },
  {
    label: 'FMGE / NExT Prep',
    question: 'How do students prepare for Indian licensing exams?',
    answer:
      'We emphasize academic discipline from Year 1, select institutions with strong clinical rotations, and guide students on early FMGE/NExT readiness planning.',
  },
];

const ADMISSION_TIMELINE = [
  {
    step: '01',
    title: 'Free Counselling',
    desc: 'Share your NEET status, 12th PCB marks, budget, and country preferences for an honest profile evaluation.',
    deliverables: [
      'NEET & PCB eligibility check as per NMC guidelines',
      'Country-by-country budget & climate comparison',
      'Transparent parent Q&A session (Online or Jaipur HQ)',
    ],
    timeline: 'Day 1 – 2',
  },
  {
    step: '02',
    title: 'University Selection',
    desc: 'Compare recognized public medical universities across Russia, Georgia, Kyrgyzstan, Kazakhstan, Uzbekistan, or Nepal.',
    deliverables: [
      'Shortlist 2–3 best-fit WDOMS-listed medical universities',
      'Review medium of instruction & hospital clinical base',
      'Compare hostel & Indian mess availability on campus',
    ],
    timeline: 'Day 3 – 5',
  },
  {
    step: '03',
    title: 'Application Submission',
    desc: 'We submit your verified application directly to the selected university and coordinate your admission offer.',
    deliverables: [
      'Direct university dossier filing (zero middlemen)',
      'Admission interview / eligibility clearance guidance',
      'Official Provisional Admission / Offer Letter tracking',
    ],
    timeline: 'Week 1 – 2',
  },
  {
    step: '04',
    title: 'Documentation',
    desc: 'Complete academic verification, passport checks, apostille/attestation, and certified translations.',
    deliverables: [
      '10th & 12th marksheet verification & MEA apostille',
      'Certified Russian/local language document translations',
      'Medical fitness & HIV clearance test guidance',
    ],
    timeline: 'Week 2 – 3',
  },
  {
    step: '05',
    title: 'Admission Confirmation',
    desc: 'Receive your official University Invitation / Admission Confirmation letter with transparent fee guidance.',
    deliverables: [
      'Official Ministry / University Invitation Letter issuance',
      'Transparent fee payment schedule directly per university norms',
      'Confirmed hostel wing & room allocation request',
    ],
    timeline: 'Week 3 – 5',
  },
  {
    step: '06',
    title: 'Visa and Travel Assistance',
    desc: 'Complete student visa processing, group travel planning, airport pickup, and hostel check-in abroad.',
    deliverables: [
      'Embassy visa stamping or official e-visa filing',
      'Pre-departure orientation, forex & packing briefing',
      'Guaranteed airport pickup & Indian mess setup on arrival',
    ],
    timeline: 'Pre-Departure',
  },
];

const CTA_PILLS = [
  'Zero Admission Fee',
  'NMC Guidelines Aware',
  'No Donation Policy',
  '35+ Partner Universities',
  '6 MBBS Destinations',
  '5+1 Year Student Support',
  '32+ FMGE Heroes Featured',
  'Free Counselling',
];

export default function HomePage() {
  const { content, countries, universities, testimonials, loading } = useSiteContent();
  const { openCounsellingModal, enquiryContext } = useCounsellingModal();

  const journeyRef = useRef(null);
  const [heroCountrySlug, setHeroCountrySlug] = useState('russia');
  const [destTab, setDestTab] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeConcernIdx, setActiveConcernIdx] = useState(0);
  const [activeTestiIdx, setActiveTestiIdx] = useState(0);
  const [showAllFmge, setShowAllFmge] = useState(false);
  const [zoomFmge, setZoomFmge] = useState(null);
  const [activeCountryModal, setActiveCountryModal] = useState(null);

  const universitiesByCountry = useMemo(() => {
    const map = {};
    for (const u of universities) {
      if (!map[u.countrySlug]) map[u.countrySlug] = [];
      map[u.countrySlug].push(u);
    }
    return map;
  }, [universities]);

  const heroCountry = useMemo(
    () => countries.find((c) => c.slug === heroCountrySlug) || countries[0] || null,
    [countries, heroCountrySlug]
  );

  const selectedDestCountry = useMemo(
    () => (destTab === 'all' ? null : countries.find((c) => c.slug === destTab) || null),
    [countries, destTab]
  );

  const fmgeList = useMemo(() => {
    if (content.fmgeHeroes?.length > 0) return content.fmgeHeroes;
    return Array.from({ length: 32 }, (_, idx) => ({
      title: `KMC FMGE Qualifier #${idx + 1}`,
      badge: 'FMGE Cleared',
      image: `https://kmcedutech.com/wp-content/uploads/2026/05/fmge-passed-student${idx + 1}.webp`,
    }));
  }, [content.fmgeHeroes]);

  const fmgeMarquee = useMemo(() => [...fmgeList.slice(0, 16), ...fmgeList.slice(0, 16)], [fmgeList]);

  const marqueeRow1 = useMemo(() => {
    const slice = universities.slice(0, 18);
    return [...slice, ...slice];
  }, [universities]);

  const marqueeRow2 = useMemo(() => {
    const slice = universities.slice(17);
    return [...slice, ...slice];
  }, [universities]);

  const scrollToContactWithSelection = (countryName = '', universityName = '', sourceLabel = '') => {
    setActiveCountryModal(null);
    openCounsellingModal({
      source: sourceLabel || (countryName ? `Destination: ${countryName}` : 'Landing Page CTA'),
      defaultCountry: countryName,
      defaultUniversity: universityName,
    });
  };

  const scrollToSection = (selector) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openCountryBySlug = (slug) => {
    const found = countries.find((c) => c.slug === slug);
    if (found) setActiveCountryModal(found);
  };

  const whatsappHref = `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(
    'Hello KMC Edutech, I would like free counselling for MBBS abroad admissions.'
  )}`;

  const activeStep = ADMISSION_TIMELINE[activeStepIdx];
  const activeConcern = CONCERNS[activeConcernIdx];
  const featuredTesti = testimonials[activeTestiIdx] || testimonials[0];

  return (
    <>
      <SEOHead
        title="KMC Edutech | MBBS Abroad Admission Guidance & Counselling"
        description="Your dream of becoming a doctor starts here. Explore global medical education opportunities across Russia, Georgia, Kyrgyzstan, Kazakhstan, Uzbekistan, and Nepal with KMC Edutech."
        canonicalPath="/"
      />

      {/* FULL-PAGE JOURNEY WRAPPER: Zig-zag SVG line + Paper Plane travels from #home to #contact */}
      <div ref={journeyRef} className="relative bg-canvas">
        <ScrollJourneyPath containerRef={journeyRef} />

        {/* SECTION 2: ORIGINAL LIGHT EDITORIAL & CAMPUS MOSAIC BENTO HERO */}
        <section
          id="home"
          className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#E5F7F4_0%,_#F6FAFA_52%,_#FFF9EE_100%)] pt-10 pb-16 lg:pt-14 lg:pb-20 scroll-mt-20"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(13,148,136,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(13,148,136,0.06) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(13,148,136,0.14)_0%,transparent_70%)]" />
            <div className="absolute -left-16 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(224,159,62,0.16)_0%,transparent_70%)]" />
          </div>

          <div className="container-shell relative z-10">
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Editorial Copy + Interactive Country Quick-Finder */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl border border-royal/25 bg-white px-3.5 py-1.5 text-[11px] font-bold text-royal shadow-xs sm:rounded-full sm:px-4 sm:text-xs">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                  <span>2026–27 Global Medical Admissions · {content.companyName}</span>
                </div>

                <h1 className="mt-5 font-display text-[32px] font-extrabold leading-[1.1] tracking-tight text-navy sm:text-5xl lg:text-[54px]">
                  Your Dream of Becoming a Doctor{' '}
                  <span className="relative inline-block text-royal">
                    Starts Here.
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 240 12"
                      className="mt-1 h-2.5 w-full text-gold"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M2 8 Q 120 1 238 8"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  {content.hero?.subheadline ||
                    'Explore global medical education opportunities with expert admission guidance, university selection and dedicated student support.'}
                </p>

                {/* Trust Indicators */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    'Zero Donation Policy',
                    'NMC Guidelines Aware',
                    'WDOMS / WHO Listed',
                    '5+1 Year Care',
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-navy shadow-2xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-royal" />
                      {tag}
                    </span>
                  ))}
                </div>

                {/* CTAs */}
                <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                  <button
                    type="button"
                    onClick={() => openCounsellingModal({ source: 'Hero Book Free Counselling' })}
                    className="btn-navy btn-shimmer w-full justify-center px-6 py-3.5 text-sm shadow-lg sm:w-auto sm:px-7 sm:py-4"
                  >
                    {content.hero?.primaryCta || 'Book Free Counselling'}
                    <ArrowRight className="h-4 w-4 text-gold" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('#destinations')}
                    className="btn-outline w-full justify-center px-6 py-3.5 text-sm sm:w-auto sm:py-4"
                  >
                    {content.hero?.secondaryCta || 'Explore Destinations'}
                  </button>
                </div>

                {/* Sleek Destination Quick-Finder Bar */}
                <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-card backdrop-blur-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-royal">
                      Quick Country & University Finder
                    </span>
                    <span className="text-[11px] text-slate-400">6 Verified Destinations</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(countries.length > 0
                      ? countries
                      : [
                          { slug: 'russia', name: 'Russia', universityCount: 10 },
                          { slug: 'georgia', name: 'Georgia', universityCount: 4 },
                          { slug: 'kyrgyzstan', name: 'Kyrgyzstan', universityCount: 5 },
                          { slug: 'kazakhstan', name: 'Kazakhstan', universityCount: 6 },
                          { slug: 'uzbekistan', name: 'Uzbekistan', universityCount: 5 },
                          { slug: 'nepal', name: 'Nepal', universityCount: 5 },
                        ]
                    ).map((c) => {
                      const active = heroCountrySlug === c.slug;
                      return (
                        <button
                          key={c.slug}
                          type="button"
                          onClick={() => setHeroCountrySlug(c.slug)}
                          className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'bg-navy text-white shadow-sm'
                              : 'border border-slate-200 bg-canvas text-ink hover:border-royal/40'
                          }`}
                        >
                          {FLAG_URLS[c.slug] && (
                            <img
                              src={FLAG_URLS[c.slug]}
                              alt=""
                              className="h-3.5 w-5 rounded-[2px] object-cover"
                            />
                          )}
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {heroCountry && (
                    <div className="mt-3.5 flex flex-col justify-between gap-3 rounded-xl bg-canvas p-3.5 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-navy">
                          MBBS in {heroCountry.name} ·{' '}
                          <span className="text-royal">
                            {heroCountry.universityCount ||
                              (universitiesByCountry[heroCountry.slug] || []).length}{' '}
                            Partner Universities
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-600 sm:truncate">
                          {heroCountry.durationSummary} · {heroCountry.mediumSummary}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveCountryModal(heroCountry)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:border-royal hover:text-royal"
                        >
                          View Unis
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            scrollToContactWithSelection(
                              heroCountry.name,
                              '',
                              `Hero Finder: ${heroCountry.name}`
                            )
                          }
                          className="rounded-lg bg-royal px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-600"
                        >
                          Apply →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Right Original "Global Medical Campus Mosaic" Bento Grid */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="grid grid-cols-12 gap-4">
                  {/* Tall Left Campus & Student Photo Tile */}
                  <div className="col-span-12 min-w-0 sm:col-span-7">
                    <div className="group relative h-80 overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-card sm:h-[420px]">
                      <img
                        src="https://kmcedutech.com/wp-content/uploads/2026/05/students-in-group.webp"
                        alt="Indian medical students supported by KMC Edutech"
                        className="h-full w-full rounded-2xl object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/25 bg-navy/85 p-4 text-white backdrop-blur-md">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gold">
                          Parent-Aware Guidance
                        </span>
                        <p className="mt-0.5 text-sm font-bold">
                          1,800+ Students Guided Across 6 Countries
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Stacked Bento Tiles */}
                  <div className="col-span-12 min-w-0 flex flex-col gap-4 sm:col-span-5">
                    {/* FMGE Heroes Mini-Stack Card */}
                    <button
                      type="button"
                      onClick={() => scrollToSection('#fmge-heroes')}
                      className="group flex flex-1 flex-col justify-between rounded-3xl bg-navy p-5 text-left text-white shadow-card transition hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold text-navy">
                          <Trophy className="h-4 w-4" />
                        </span>
                        <span className="text-[11px] font-semibold text-gold group-hover:underline">
                          View All →
                        </span>
                      </div>
                      <div className="mt-3 flex -space-x-2">
                        {[1, 2, 3, 4].map((n) => (
                          <img
                            key={n}
                            src={`https://kmcedutech.com/wp-content/uploads/2026/05/fmge-passed-student${n}.webp`}
                            alt={`FMGE Hero ${n}`}
                            className="h-10 w-10 rounded-full border-2 border-navy object-cover object-top"
                          />
                        ))}
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-navy bg-royal text-[10px] font-bold text-white">
                          +28
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="font-display text-lg font-extrabold text-white">
                          {fmgeList.length} FMGE Heroes
                        </p>
                        <p className="text-[11px] text-slate-300">
                          Alumni cleared screening exam
                        </p>
                      </div>
                    </button>

                    {/* Featured Campus Card */}
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-card">
                      <img
                        src="https://kmcedutech.com/wp-content/uploads/2026/04/Kazan-State-Medical-University.webp"
                        alt="Kazan State Medical University"
                        className="h-28 w-full rounded-2xl object-cover"
                      />
                      <div className="p-2.5">
                        <span className="inline-block rounded-md bg-royal-50 px-2 py-0.5 text-[10px] font-bold text-royal">
                          35+ Partner Universities
                        </span>
                        <p className="mt-1 text-xs font-bold text-navy">
                          Direct, Zero-Donation Admissions
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Full-Width Support Strip */}
                  <div className="col-span-12 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-soft sm:gap-3 sm:p-4">
                    <div>
                      <p className="font-display text-base font-extrabold text-royal sm:text-xl">
                        35+
                      </p>
                      <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                        Medical Universities
                      </p>
                    </div>
                    <div className="border-x border-slate-100 px-2 sm:px-3">
                      <p className="font-display text-base font-extrabold text-navy sm:text-xl">
                        5+1 Yrs
                      </p>
                      <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                        Student Support
                      </p>
                    </div>
                    <div className="pl-1">
                      <p className="font-display text-base font-extrabold text-gold-600 sm:text-xl">
                        0%
                      </p>
                      <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                        Zero Donation
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* SECTION 3: ABOUT KMC EDUTECH */}
        <section id="about" className="relative bg-white/80 py-16 lg:py-24 scroll-mt-20">
          <div className="container-shell relative z-10">
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45 }}
                className="min-w-0 lg:col-span-5"
              >
                <div className="relative">
                  <div className="overflow-hidden rounded-3xl border border-slate-200 bg-canvas p-2.5 shadow-card sm:p-3">
                    <img
                      src="https://kmcedutech.com/wp-content/uploads/2026/05/kmc-consultancy.webp"
                      alt="KMC Edutech international medical education consultancy"
                      loading="lazy"
                      className="h-64 w-full rounded-2xl object-cover sm:h-96 lg:h-[420px]"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-navy px-5 py-4 text-white shadow-xl sm:-mt-10 sm:mx-5 sm:relative sm:z-10">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                        CIN: {content.cinNumber}
                      </p>
                      <p className="text-sm font-bold">{content.companyName}</p>
                    </div>
                    <span className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                      Jaipur HQ
                    </span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45 }}
                className="min-w-0 lg:col-span-7"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-royal">
                  About KMC Edutech
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
                  {content.about?.headline || "We Don't Just Process Admissions. We Build Doctors."}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  {content.about?.overview}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {content.about?.counsellingApproach}
                </p>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs transition hover:border-royal/40">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal text-white">
                      <Stethoscope className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-navy">
                      University & Admission Guidance
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      Structured comparison of recognized medical universities, transparent
                      documentation, and direct admission processing without donation pressure.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs transition hover:border-royal/40">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-navy">
                      <PlaneTakeoff className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-navy">
                      Visa, Travel & 5+1 Year Support
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {content.about?.supportEcosystem}
                    </p>
                  </div>
                </div>

                {content.leadership?.length > 0 && (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {content.leadership.map((leader) => (
                      <div
                        key={leader.name}
                        className="rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xs"
                      >
                        <p className="text-[11px] font-bold uppercase tracking-wider text-royal">
                          {leader.role}
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-navy">{leader.name}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-3">
                          “{leader.message}”
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* SECTION 4: WHY CHOOSE US */}
        <section id="why-choose-us" className="relative bg-canvas/80 py-16 lg:py-24 scroll-mt-20">
          <div className="container-shell relative z-10">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex rounded-full bg-royal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-royal">
                Why Choose Us
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
                Everything You Need. Nothing Hidden.
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                Built for students and parents who want clarity, verified university choices, and a
                dependable support team from application to campus settlement.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_CHOOSE_CARDS.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: i * 0.05 }}
                    className={`card-surface group relative overflow-hidden border-t-4 ${card.accent} bg-white/95 p-6 transition hover:-translate-y-1 hover:shadow-card`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-royal transition group-hover:bg-royal group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-navy">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 5: INTERACTIVE STUDY DESTINATIONS + INLINE UNIVERSITY EXPLORER + MARQUEE */}
        <section
          id="destinations"
          className="relative overflow-hidden bg-[#091E2C]/95 py-16 text-white lg:py-24 scroll-mt-20"
        >
          <div className="container-shell relative z-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold">
                  Study Destinations
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
                  Explore Best MBBS Destinations
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                  Browse all 6 destinations or select a country tab below to explore its partner
                  universities right here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCounsellingModal({ source: 'Destinations Section CTA' })}
                className="btn-gold btn-shimmer shrink-0"
              >
                Book Free Counselling
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 flex flex-nowrap gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
              <button
                type="button"
                onClick={() => setDestTab('all')}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                  destTab === 'all'
                    ? 'bg-gold text-navy shadow-md'
                    : 'border border-white/15 bg-white/5 text-slate-200 hover:border-gold/50'
                }`}
              >
                All 6 Countries
              </button>
              {countries.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setDestTab(c.slug)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                    destTab === c.slug
                      ? 'bg-gold text-navy shadow-md'
                      : 'border border-white/15 bg-white/5 text-slate-200 hover:border-gold/50'
                  }`}
                >
                  {FLAG_URLS[c.slug] && (
                    <img
                      src={FLAG_URLS[c.slug]}
                      alt=""
                      className="h-3.5 w-5 rounded-[2px] object-cover"
                    />
                  )}
                  <span>
                    {c.name} ({c.universityCount})
                  </span>
                </button>
              ))}
            </div>

            {loading && countries.length === 0 ? (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-80 bg-white/10" />
                ))}
              </div>
            ) : destTab === 'all' ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {countries.map((country) => {
                  const countryUnis = universitiesByCountry[country.slug] || [];
                  const sampleUnis = countryUnis.slice(0, 3);
                  return (
                    <article
                      key={country.slug}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b2333]/90 backdrop-blur-xs transition hover:-translate-y-1 hover:border-gold/40"
                    >
                      <div className="relative h-48 overflow-hidden bg-navy">
                        {country.heroImage ? (
                          <img
                            src={country.heroImage}
                            alt={`MBBS in ${country.name}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-navy text-gold">
                            <Globe2 className="h-10 w-10" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#091E2C] via-navy/35 to-transparent" />
                        <div className="absolute left-4 top-3 flex items-center gap-2 rounded-full bg-navy/85 px-2.5 py-1 backdrop-blur-xs">
                          {FLAG_URLS[country.slug] && (
                            <img
                              src={FLAG_URLS[country.slug]}
                              alt=""
                              className="h-3.5 w-5 rounded-[2px] object-cover"
                            />
                          )}
                          <span className="text-[11px] font-bold text-white">{country.name}</span>
                        </div>
                        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                          <h3 className="font-display text-2xl font-extrabold text-white">
                            MBBS in {country.name}
                          </h3>
                          <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-navy">
                            {country.universityCount || countryUnis.length} Unis
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-sm leading-relaxed text-slate-300">{country.tagline}</p>

                        <div className="mt-3.5 flex flex-wrap gap-2 text-xs text-slate-300">
                          <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1">
                            <Clock className="h-3.5 w-3.5 text-gold" />
                            {country.durationSummary}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1">
                            <BookOpen className="h-3.5 w-3.5 text-gold" />
                            {country.mediumSummary}
                          </span>
                        </div>

                        {sampleUnis.length > 0 && (
                          <div className="mt-4 border-t border-white/10 pt-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              Featured Universities
                            </p>
                            <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                              {sampleUnis.map((u) => (
                                <li key={u.slug} className="truncate">
                                  • {u.name}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
                          <button
                            type="button"
                            onClick={() => setActiveCountryModal(country)}
                            className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:border-gold hover:text-gold"
                          >
                            View {countryUnis.length} Unis
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollToContactWithSelection(country.name)}
                            className="btn-gold py-2.5 px-3 text-xs"
                          >
                            Enquire
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              selectedDestCountry && (
                <div className="mt-8 space-y-6 rounded-3xl border border-white/15 bg-[#0b2333]/90 p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-display text-2xl font-extrabold text-white">
                        MBBS in {selectedDestCountry.name}
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm text-slate-300">
                        {selectedDestCountry.introduction}
                      </p>
                    </div>
                    <div className="flex flex-wrap shrink-0 gap-2 sm:flex-nowrap">
                      <button
                        type="button"
                        onClick={() => setActiveCountryModal(selectedDestCountry)}
                        className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:border-gold hover:text-gold"
                      >
                        Eligibility & Docs
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToContactWithSelection(selectedDestCountry.name)}
                        className="btn-gold py-2.5 text-xs"
                      >
                        Apply for {selectedDestCountry.name}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {(universitiesByCountry[selectedDestCountry.slug] || []).map((u) => (
                      <div
                        key={u.slug}
                        className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition hover:border-gold/40"
                      >
                        <div>
                          <div className="flex items-start gap-3">
                            {u.image && (
                              <img
                                src={u.image}
                                alt={u.name}
                                loading="lazy"
                                className="h-14 w-16 shrink-0 rounded-xl object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-white line-clamp-2">{u.name}</h4>
                              <p className="mt-0.5 text-xs text-slate-300">
                                {u.city} {u.establishedYear ? `· Est. ${u.establishedYear}` : ''}
                              </p>
                            </div>
                          </div>
                          <p className="mt-3 text-xs leading-relaxed text-slate-300 line-clamp-2">
                            {u.overview}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                          <span className="text-gold font-semibold">
                            {u.duration} · {u.medium}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              scrollToContactWithSelection(
                                u.countryName,
                                u.name,
                                `University: ${u.name}`
                              )
                            }
                            className="font-semibold text-white hover:text-gold"
                          >
                            Enquire →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Dual-Row Partner University Marquee */}
          {universities.length > 0 && (
            <div className="marquee-wrapper relative z-10 mt-16 border-t border-white/10 pt-12">
              <div className="container-shell mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-gold">
                    35+ Partner Universities
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-white sm:text-2xl">
                    Recognized Medical Institutions Across Our Network
                  </h3>
                </div>
                <span className="text-xs text-slate-400">
                  Click any university card to inspect details & apply
                </span>
              </div>

              <div className="space-y-4 overflow-hidden">
                <div className="marquee-track-left gap-4 px-2">
                  {marqueeRow1.map((u, idx) => (
                    <button
                      key={`r1-${u.slug}-${idx}`}
                      type="button"
                      onClick={() => openCountryBySlug(u.countrySlug)}
                      className="flex w-72 shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 text-left transition hover:border-gold/50 hover:bg-white/10"
                    >
                      {u.image && (
                        <img
                          src={u.image}
                          alt={u.name}
                          loading="lazy"
                          className="h-14 w-16 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{u.name}</p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-300">
                          {u.city}, {u.countryName}
                        </p>
                        <span className="mt-1 inline-block rounded bg-gold/15 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
                          {u.medium} {u.establishedYear ? `· Est. ${u.establishedYear}` : ''}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="marquee-track-right gap-4 px-2">
                  {marqueeRow2.map((u, idx) => (
                    <button
                      key={`r2-${u.slug}-${idx}`}
                      type="button"
                      onClick={() => openCountryBySlug(u.countrySlug)}
                      className="flex w-72 shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 text-left transition hover:border-gold/50 hover:bg-white/10"
                    >
                      {u.image && (
                        <img
                          src={u.image}
                          alt={u.name}
                          loading="lazy"
                          className="h-14 w-16 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{u.name}</p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-300">
                          {u.city}, {u.countryName}
                        </p>
                        <span className="mt-1 inline-block rounded bg-royal/40 px-1.5 py-0.5 text-[10px] font-semibold text-teal-200">
                          {u.duration} · {u.countryName}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 6: INTERACTIVE ADMISSION PROCESS TIMELINE */}
        <section
          id="admission-process"
          className="relative bg-gradient-to-b from-[#EFF9F7]/95 via-white/95 to-[#F6FAFA]/95 py-16 lg:py-24 scroll-mt-20"
        >
          <div className="container-shell relative z-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-royal/25 bg-royal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-royal">
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  Admission Process
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
                  6-Step Guided Admission Roadmap
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                  Select any milestone below to see exactly what KMC Edutech handles for you from
                  Day 1 to campus arrival.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCounsellingModal({ source: 'Admission Process' })}
                className="btn-primary btn-shimmer shrink-0"
              >
                Start Step 1 Free
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3 lg:grid-cols-6">
              {ADMISSION_TIMELINE.map((item, idx) => {
                const isSelected = activeStepIdx === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-gold/70 bg-gradient-to-br from-[#091E2C] to-[#0F4C5C] text-white shadow-card ring-2 ring-gold/30'
                        : 'border-teal-100 bg-white/95 text-navy hover:border-royal/40 hover:bg-royal-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isSelected
                            ? 'bg-gold text-navy shadow-xs'
                            : 'border border-teal-200 bg-royal-50 text-royal'
                        }`}
                      >
                        {item.step}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider ${
                          isSelected ? 'text-gold' : 'text-slate-400'
                        }`}
                      >
                        {item.timeline}
                      </span>
                    </div>
                    <h3
                      className={`mt-3 text-sm font-bold ${isSelected ? 'text-white' : 'text-navy'}`}
                    >
                      {item.title}
                    </h3>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-6 grid items-center gap-6 rounded-3xl border border-teal-100 bg-white p-6 shadow-card lg:grid-cols-12 lg:p-8"
              >
                <div className="min-w-0 lg:col-span-6">
                  <span className="inline-flex rounded-full bg-royal-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-royal">
                    Stage {activeStep.step} · {activeStep.timeline}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-extrabold text-navy">
                    {activeStep.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{activeStep.desc}</p>
                </div>
                <div className="min-w-0 space-y-2.5 lg:col-span-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-royal">
                    What KMC Handles at This Stage
                  </p>
                  {activeStep.deliverables.map((d) => (
                    <div
                      key={d}
                      className="flex items-start gap-2.5 rounded-xl border border-teal-100 bg-royal-50/40 px-4 py-2.5 text-xs font-medium text-navy sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-royal" />
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* SECTION 7: SERVICES + COMMON CONCERNS */}
        <section
          id="services"
          className="relative border-y border-slate-200/80 bg-canvas/80 py-16 lg:py-24 scroll-mt-20"
        >
          <div className="container-shell relative z-10 space-y-16">
            <div>
              <div className="mx-auto max-w-2xl text-center">
                <span className="inline-flex rounded-full bg-royal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-royal">
                  Our Services
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
                  End-to-End MBBS Abroad Support Services
                </h2>
                <p className="mt-3 text-sm text-slate-600 sm:text-base">
                  Every service is designed to remove confusion, verify paperwork, and support
                  students and parents at every milestone.
                </p>
              </div>

              <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {(content.services || []).map((svc, idx) => {
                  const Icon = SERVICE_ICONS[svc.icon] || Building2;
                  return (
                    <div
                      key={svc.slug}
                      className="card-surface group flex flex-col bg-white/95 p-6 transition hover:-translate-y-1 hover:border-royal/40 hover:shadow-card"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal transition group-hover:bg-royal group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-bold text-gold">0{idx + 1}</span>
                      </div>
                      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {svc.eyebrow}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-navy">{svc.title}</h3>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                        {svc.shortDescription}
                      </p>
                      <button
                        type="button"
                        onClick={() => openCounsellingModal({ source: `Service: ${svc.title}` })}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
                      >
                        Request Guidance <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Concerns Switcher */}
            <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-card sm:p-10 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700">
                  <HelpCircle className="h-3.5 w-3.5" /> Common Concerns
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold text-navy sm:text-3xl">
                  Confused About Studying MBBS Abroad?
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Select a topic to see how KMC Edutech guides students and parents transparently.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {CONCERNS.map((c, idx) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => setActiveConcernIdx(idx)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        activeConcernIdx === idx
                          ? 'bg-navy text-white shadow-sm'
                          : 'border border-slate-200 bg-canvas text-ink hover:border-royal/40'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeConcern.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl border border-slate-200 bg-canvas p-6 sm:p-7"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-royal">
                      {activeConcern.label}
                    </span>
                    <h4 className="mt-2 font-display text-xl font-extrabold text-navy">
                      “{activeConcern.question}”
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {activeConcern.answer}
                    </p>
                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => openCounsellingModal({ source: 'Concerns Section' })}
                        className="btn-primary py-2.5 text-xs"
                      >
                        Book Free Counselling <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* OUR FMGE HEROES SHOWCASE */}
        <section id="fmge-heroes" className="relative overflow-hidden bg-white/80 py-16 lg:py-24 scroll-mt-20">
          <div className="container-shell relative z-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gold-600">
                  <Trophy className="h-3.5 w-3.5" /> Academic Excellence
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
                  Our FMGE Heroes ({fmgeList.length} Qualifiers)
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                  Proud moments from KMC alumni who cleared the FMGE / NExT screening examination
                  and are practising medicine in India.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAllFmge((s) => !s)}
                className="btn-outline shrink-0 py-2.5 text-xs"
              >
                {showAllFmge ? 'Show Compact Carousel' : `View All ${fmgeList.length} FMGE Heroes`}
              </button>
            </div>
          </div>

          {!showAllFmge ? (
            <div className="marquee-wrapper relative z-10 mt-10 overflow-hidden">
              <div className="marquee-track-left gap-5 px-4">
                {fmgeMarquee.map((hero, idx) => (
                  <button
                    key={`fmge-m-${idx}`}
                    type="button"
                    onClick={() => setZoomFmge(hero)}
                    className="group relative w-48 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:-translate-y-1 hover:border-royal/40 hover:shadow-card sm:w-56 md:w-60"
                  >
                    <div className="relative h-60 overflow-hidden bg-slate-100 sm:h-68 md:h-72">
                      <img
                        src={hero.image}
                        alt={hero.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-navy/80 p-1.5 text-white opacity-0 transition group-hover:opacity-100">
                        <ZoomIn className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="flex items-center justify-between bg-white px-3.5 py-2.5">
                      <span className="text-xs font-bold text-navy">
                        {hero.badge || 'FMGE Cleared'}
                      </span>
                      <span className="text-[11px] font-semibold text-gold-600">🏆 Verified</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="container-shell relative z-10 mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {fmgeList.map((hero, idx) => (
                <button
                  key={`fmge-grid-${idx}`}
                  type="button"
                  onClick={() => setZoomFmge(hero)}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:border-royal/40 hover:shadow-card"
                >
                  <div className="relative h-48 overflow-hidden bg-slate-100 sm:h-56">
                    <img
                      src={hero.image}
                      alt={hero.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between bg-white px-3 py-2">
                    <span className="text-[11px] font-bold text-navy">
                      {hero.badge || 'FMGE Cleared'}
                    </span>
                    <span className="text-[10px]">🏆</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 8: DARK TEAL TESTIMONIALS SPOTLIGHT + CAMPUS MOMENTS */}
        <section
          id="testimonials"
          className="relative overflow-hidden bg-[linear-gradient(135deg,rgba(5,18,27,0.96)_0%,rgba(9,30,44,0.96)_55%,rgba(15,76,92,0.96)_100%)] py-16 text-white lg:py-24 scroll-mt-20"
        >
          <div className="container-shell relative z-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold">
                  Student Testimonials
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
                  What Our Students Say About KMC
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setActiveTestiIdx(
                      (i) => (i - 1 + testimonials.length) % Math.max(1, testimonials.length)
                    )
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-gold hover:text-gold"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() =>
                    setActiveTestiIdx((i) => (i + 1) % Math.max(1, testimonials.length))
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-gold hover:text-gold"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {featuredTesti && (
              <div className="mt-8 rounded-3xl border border-white/15 bg-white/[0.07] p-7 backdrop-blur-md sm:p-9">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="max-w-3xl">
                    <div className="flex items-center gap-1 text-gold">
                      {[...Array(featuredTesti.rating || 5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 font-display text-lg font-medium leading-relaxed text-white sm:text-2xl">
                      “{featuredTesti.quote}”
                    </p>
                  </div>
                  <div className="shrink-0 rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
                    <p className="text-base font-bold text-white">{featuredTesti.name}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gold">
                      <MapPin className="h-3.5 w-3.5" />
                      {featuredTesti.location}
                    </p>
                    {featuredTesti.country && (
                      <p className="mt-1 text-xs text-slate-300">
                        Destination: {featuredTesti.country}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {testimonials.map((t, idx) => (
                <button
                  key={t._id || t.name}
                  type="button"
                  onClick={() => setActiveTestiIdx(idx)}
                  className={`relative flex flex-col rounded-2xl border p-5 text-left transition ${
                    idx === activeTestiIdx
                      ? 'border-gold bg-white/15 shadow-xl'
                      : 'border-white/10 bg-white/5 opacity-75 hover:opacity-100'
                  }`}
                >
                  <Quote className="absolute right-4 top-4 h-5 w-5 text-gold/30" />
                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-200">“{t.quote}”</p>
                  <div className="mt-4 border-t border-white/10 pt-3">
                    <p className="text-xs font-bold text-white">{t.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {t.location} {t.country ? `· ${t.country}` : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {content.gallery?.length > 0 && (
              <div className="mt-12 border-t border-white/10 pt-10">
                <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold">
                  Campus Visits, Student Orientation & Seminars
                </p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {content.gallery.slice(0, 6).map((g) => (
                    <div
                      key={g.title}
                      className="group relative overflow-hidden rounded-xl border border-white/15 bg-white/5"
                    >
                      <img
                        src={g.image}
                        alt={g.title}
                        loading="lazy"
                        className="h-32 w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/90 to-transparent p-2">
                        <p className="truncate text-[10px] font-semibold text-white">{g.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 9: FAQ */}
        <section id="faq" className="relative bg-canvas/80 py-16 lg:py-24 scroll-mt-20">
          <div className="container-shell relative z-10 max-w-4xl">
            <div className="text-center">
              <span className="inline-flex rounded-full bg-royal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-royal">
                Frequently Asked Questions
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
                Everything You Need to Know About MBBS Abroad
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {(content.faqs || []).map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className={`card-surface overflow-hidden bg-white/95 transition ${
                      isOpen ? 'border-royal/40 shadow-card' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-bold text-navy sm:text-base"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-royal transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 10: FINAL CTA WITH SCROLLING TRUST PILL MARQUEE */}
        <section className="relative bg-white/80 py-14">
          <div className="container-shell relative z-10">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#05121B] via-navy to-royal-700 py-10 text-white shadow-2xl">
              <div className="px-6 text-center sm:px-10">
                <span className="text-xs font-bold uppercase tracking-widest text-gold">
                  Start Your MBBS Journey
                </span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-4xl">
                  Ready to Take the First Step Towards Your Medical Career?
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300">
                  Book a zero-obligation counselling session today. Our experts will guide you to
                  the right recognized medical university within your budget.
                </p>
              </div>

              <div className="mt-7 overflow-hidden border-y border-white/10 bg-white/5 py-3">
                <div className="cta-pill-marquee gap-4">
                  {[...CTA_PILLS, ...CTA_PILLS].map((pill, i) => (
                    <span
                      key={`${pill}-${i}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                      {pill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 px-4 sm:flex-row sm:flex-wrap sm:px-6">
                <button
                  type="button"
                  onClick={() => openCounsellingModal({ source: 'Final CTA Banner' })}
                  className="btn-gold btn-shimmer w-full justify-center px-6 py-3.5 text-sm shadow-lg sm:w-auto sm:px-8 sm:py-4"
                >
                  Get Free Counselling
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={`tel:${content.phone}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/15 sm:w-auto sm:py-4"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  {content.phone}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 11: SINGLE CENTRALIZED CONTACT & ENQUIRY FORM */}
        <section id="contact" className="relative bg-canvas/80 pb-14 pt-12 scroll-mt-24 sm:pt-14 lg:pb-20">
          <div className="container-shell relative z-10 grid gap-6 sm:gap-8 lg:grid-cols-12">
            <div className="min-w-0 space-y-6 lg:col-span-5">
              <div className="card-surface space-y-5 bg-white/95 p-5 sm:p-7">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-royal">
                    Get In Touch
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-navy">
                    Contact KMC Edutech
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Visit our Jaipur head office or connect online for transparent MBBS abroad
                    counselling.
                  </p>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-royal" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Head Office
                      </p>
                      <p className="mt-0.5 text-navy">{content.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-royal" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Call / WhatsApp
                      </p>
                      <a
                        href={`tel:${content.phone}`}
                        className="mt-0.5 block font-semibold text-navy hover:text-royal"
                      >
                        {content.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-royal" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Email
                      </p>
                      <a
                        href={`mailto:${content.email}`}
                        className="mt-0.5 block font-semibold text-navy hover:text-royal"
                      >
                        {content.email}
                      </a>
                    </div>
                  </div>
                </div>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp ({content.phone})
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="card-surface relative overflow-hidden bg-white/95 p-5 sm:p-8">
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-navy via-royal to-gold" />
                <EnquiryForm
                  source="Landing Page"
                  sourceForm={enquiryContext?.sourceForm || 'Contact Section Enquiry Form'}
                  defaultCountry={enquiryContext?.defaultCountry || ''}
                  defaultUniversity={enquiryContext?.defaultUniversity || ''}
                  resetTrigger={enquiryContext?.triggerCount || 0}
                  title="Request Your Free MBBS Counselling Call"
                  subtitle="Fill out your details below. Every enquiry goes directly to our admissions CRM for prompt follow-up."
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Mobile Conversion Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-slate-200 bg-white/95 p-2.5 shadow-lg backdrop-blur-md lg:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
        >
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
        <button
          type="button"
          onClick={() => openCounsellingModal({ source: 'Mobile Bottom Bar' })}
          className="btn-primary btn-shimmer flex-[1.5] py-2.5 text-xs"
        >
          Book Free Counselling
        </button>
      </div>

      {/* Interactive Destination & Universities Explorer Modal */}
      <DestinationModal
        country={activeCountryModal}
        universities={
          activeCountryModal ? universitiesByCountry[activeCountryModal.slug] || [] : []
        }
        onClose={() => setActiveCountryModal(null)}
        onEnquire={(countryName, uniName) => scrollToContactWithSelection(countryName, uniName)}
      />

      {/* FMGE Hero Lightbox Modal */}
      <AnimatePresence>
        {zoomFmge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setZoomFmge(null)}
                aria-label="Close FMGE hero preview"
                className="absolute right-4 top-4 z-10 rounded-full bg-navy/80 p-2 text-white hover:bg-navy"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={zoomFmge.image}
                alt={zoomFmge.title}
                className="w-full rounded-xl object-contain"
              />
              <div className="mt-3 flex items-center justify-between px-2 pb-1">
                <span className="text-sm font-bold text-navy">{zoomFmge.badge || 'FMGE Cleared'}</span>
                <button
                  type="button"
                  onClick={() => {
                    setZoomFmge(null);
                    openCounsellingModal({ source: 'FMGE Heroes Showcase' });
                  }}
                  className="text-xs font-semibold text-royal hover:underline"
                >
                  Book Free Counselling →
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
