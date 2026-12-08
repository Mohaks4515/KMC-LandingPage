import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Phone, MessageCircle, GraduationCap } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { useCounsellingModal } from './CounsellingModal';

const NAV_ITEMS = [
  { href: '#home', id: 'home', label: 'Home' },
  { href: '#about', id: 'about', label: 'About' },
  { href: '#destinations', id: 'destinations', label: 'Destinations' },
  { href: '#admission-process', id: 'admission-process', label: 'Admission Process' },
  { href: '#services', id: 'services', label: 'Services' },
  { href: '#contact', id: 'contact', label: 'Contact' },
];

const KMC_LOGO_URL =
  'https://kmcedutech.com/wp-content/uploads/2026/05/cropped-kmc-logo-e1777637275920.png';

export function Navbar() {
  const { content } = useSiteContent();
  const { openCounsellingModal } = useCounsellingModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
      const offset = window.scrollY + 140;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el && el.offsetTop <= offset) {
          setActiveId(NAV_ITEMS[i].id);
          break;
        }
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const whatsappHref = `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(
    'Hello KMC Edutech, I would like free counselling for MBBS abroad admissions.'
  )}`;

  const scrollToSection = (e, href, id) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveId(id);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/90 bg-white/95 shadow-soft backdrop-blur-md'
          : 'border-b border-slate-200/70 bg-white/95 backdrop-blur-md'
      }`}
    >
      {content.announcementBanner?.isActive && (
        <div className="bg-[#05121B] px-3 py-2 text-center text-[11px] font-medium text-white sm:px-4 sm:text-xs">
          <div className="container-shell flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
              {content.announcementBanner.text}
            </span>
            <a
              href={`tel:${content.phone}`}
              className="inline-flex items-center gap-1 font-semibold text-gold hover:underline"
            >
              <Phone className="h-3 w-3" />
              {content.phone}
            </a>
          </div>
        </div>
      )}

      <div className="container-shell flex h-16 items-center justify-between gap-4 lg:h-[76px]">
        <a
          href="#home"
          onClick={(e) => scrollToSection(e, '#home', 'home')}
          className="flex items-center gap-2.5 shrink-0"
        >
          {!logoError ? (
            <img
              src={KMC_LOGO_URL}
              alt="KMC Edutech"
              onError={() => setLogoError(true)}
              className="h-10 w-auto object-contain sm:h-11"
            />
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white shadow-sm">
                <GraduationCap className="h-5 w-5 text-gold" />
              </div>
              <div>
                <span className="block font-display text-lg font-extrabold tracking-tight text-navy leading-none">
                  KMC Edutech
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-widest text-royal">
                  MBBS Abroad Guidance
                </span>
              </div>
            </div>
          )}
        </a>

        {/* Scroll-spy desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => scrollToSection(e, item.href, item.id)}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-navy font-semibold' : 'text-ink/80 hover:text-royal'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 rounded-full bg-royal"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          <button
            type="button"
            onClick={() => openCounsellingModal({ source: 'Header CTA' })}
            className="btn-primary btn-shimmer px-4 py-2.5 text-xs sm:text-sm"
          >
            Book Free Counselling
          </button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => openCounsellingModal({ source: 'Tablet Header CTA' })}
            className="hidden btn-primary px-3.5 py-2 text-xs sm:inline-flex"
          >
            Book Counselling
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-navy"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-6 pt-4 lg:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => scrollToSection(e, item.href, item.id)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  activeId === item.id
                    ? 'bg-royal-50 text-royal font-semibold'
                    : 'text-ink hover:bg-slate-50'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCounsellingModal({ source: 'Mobile Header CTA' });
              }}
              className="btn-primary btn-shimmer w-full"
            >
              Book Free Counselling
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp ({content.phone})
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
