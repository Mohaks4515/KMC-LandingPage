import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  Facebook,
  Instagram,
  Youtube,
} from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { usePrivacyModal } from './PrivacyModal';

const KMC_LOGO_URL =
  'https://kmcedutech.com/wp-content/uploads/2026/05/cropped-kmc-logo-e1777637275920.png';

export function Footer() {
  const { content, countries } = useSiteContent();
  const privacyModal = usePrivacyModal();
  const [logoError, setLogoError] = useState(false);

  const whatsappHref = `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(
    'Hello KMC Edutech, I would like information about MBBS abroad admissions.'
  )}`;

  const scrollTo = (e, id) => {
    e.preventDefault();
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-slate-800 bg-[#070b1a] text-slate-300">
      <div className="container-shell pt-14 pb-24 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <a
              href="#home"
              onClick={(e) => scrollTo(e, '#home')}
              className="inline-flex items-center gap-2.5"
            >
              {!logoError ? (
                <div className="rounded-xl bg-white px-3 py-1.5">
                  <img
                    src={KMC_LOGO_URL}
                    alt="KMC Edutech"
                    onError={() => setLogoError(true)}
                    className="h-9 w-auto object-contain"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-gold">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block font-display text-lg font-extrabold text-white">
                      {content.brandShortName}
                    </span>
                    <span className="block text-[11px] uppercase tracking-wider text-gold">
                      {content.companyName}
                    </span>
                  </div>
                </div>
              )}
            </a>

            <p className="text-sm leading-relaxed text-slate-400">
              Transparent MBBS abroad admission guidance, university shortlisting, documentation,
              visa support, and 5+1 year student care for Indian medical aspirants.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" />
              <span>CIN: {content.cinNumber}</span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.facebook.com/profile.php?id=61576473247437"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="KMC Edutech Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-gold/50 hover:text-gold"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="KMC Edutech Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-gold/50 hover:text-gold"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="KMC Edutech YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-gold/50 hover:text-gold"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                ['#home', 'Home'],
                ['#about', 'About KMC Edutech'],
                ['#why-choose-us', 'Why Choose Us'],
                ['#destinations', 'Study Destinations'],
                ['#admission-process', 'Admission Process'],
                ['#services', 'Our Services'],
                ['#testimonials', 'Student Testimonials'],
                ['#faq', 'FAQs'],
                ['#contact', 'Contact & Enquiry'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={(e) => scrollTo(e, href)}
                    className="transition hover:text-gold"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Study Destinations
            </h4>
            <ul className="space-y-2.5 text-sm">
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
              ).map((c) => (
                <li key={c.slug}>
                  <a
                    href="#destinations"
                    onClick={(e) => scrollTo(e, '#destinations')}
                    className="flex items-center justify-between transition hover:text-gold"
                  >
                    <span>MBBS in {c.name}</span>
                    <span className="text-xs text-slate-500">
                      {c.universityCount ? `${c.universityCount} Unis` : ''}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Head Office
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="text-slate-400">{content.address}</span>
              </li>
              <li>
                <a
                  href={`tel:${content.phone}`}
                  className="flex items-center gap-2.5 hover:text-gold"
                >
                  <Phone className="h-4 w-4 shrink-0 text-gold" />
                  <span>{content.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${content.email}`}
                  className="flex items-center gap-2.5 hover:text-gold"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold" />
                  <span>{content.email}</span>
                </a>
              </li>
            </ul>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Counselling Desk
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {content.companyName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => privacyModal?.openPrivacyModal()}
              className="hover:text-slate-300"
            >
              Privacy Policy
            </button>
            <Link to="/CRM/login" className="hover:text-slate-300">
              Staff CRM Portal
            </Link>
          </div>
        </div>
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with KMC Edutech on WhatsApp"
        className="fixed bottom-5 right-5 z-30 hidden h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-105 hover:bg-emerald-500 lg:flex"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </footer>
  );
}
