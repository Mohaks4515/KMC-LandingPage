import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  Clock,
  BookOpen,
  CheckCircle2,
  FileText,
  Home,
  Search,
  ArrowRight,
  Info,
} from 'lucide-react';

export function DestinationModal({ country, universities = [], onClose, onEnquire }) {
  const [tab, setTab] = useState('universities');
  const [search, setSearch] = useState('');

  const filteredUnis = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return universities;
    return universities.filter(
      (u) => u.name.toLowerCase().includes(q) || (u.city || '').toLowerCase().includes(q)
    );
  }, [universities, search]);

  return (
    <AnimatePresence>
      {country && (
        <div className="fixed inset-0 z-50 flex justify-end bg-navy/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
          >
            {/* Header Banner */}
            <div className="relative h-44 shrink-0 overflow-hidden bg-navy">
              {country.heroImage && (
                <img
                  src={country.heroImage}
                  alt={`MBBS in ${country.name}`}
                  className="h-full w-full object-cover opacity-45"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close destination explorer"
                className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white backdrop-blur-xs transition hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="absolute bottom-4 left-4 right-4 text-white sm:left-6 sm:right-6">
                <span className="inline-block rounded-md bg-gold px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy">
                  {universities.length} Featured Universities
                </span>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Study MBBS in {country.name}
                </h2>
                <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-gold" /> {country.durationSummary}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-gold" /> {country.mediumSummary}
                  </span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-3 sm:px-6">
              {[
                ['universities', `Universities (${universities.length})`],
                ['eligibility', 'Eligibility & Documents'],
                ['living', 'Hostel & Lifestyle'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`shrink-0 whitespace-nowrap border-b-2 px-3.5 py-3 text-xs font-bold transition sm:px-4 sm:text-sm ${
                    tab === id
                      ? 'border-royal text-royal'
                      : 'border-transparent text-slate-500 hover:text-navy'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              {tab === 'universities' && (
                <>
                  <p className="text-sm leading-relaxed text-slate-600">{country.introduction}</p>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={`Filter universities in ${country.name} by name or city...`}
                      className="input-field pl-10"
                    />
                  </div>

                  <div className="space-y-3">
                    {filteredUnis.map((u) => (
                      <div
                        key={u.slug}
                        className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-royal/40 hover:shadow-soft"
                      >
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                          <div>
                            <h3 className="text-sm font-bold text-navy sm:text-base">{u.name}</h3>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-royal" />
                                {u.city}, {u.countryName}
                              </span>
                              {u.establishedYear && <span>Est. {u.establishedYear}</span>}
                              <span>{u.duration}</span>
                              <span>{u.medium}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onEnquire(country.name, u.name)}
                            className="shrink-0 rounded-lg bg-royal-50 px-3 py-1.5 text-xs font-semibold text-royal transition hover:bg-royal hover:text-white"
                          >
                            Enquire →
                          </button>
                        </div>
                        {u.overview && (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                            {u.overview}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {tab === 'eligibility' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 p-5">
                    <h3 className="text-base font-bold text-navy">Why Study in {country.name}</h3>
                    <ul className="mt-3 space-y-2">
                      {(country.whyStudy || []).map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-xs text-slate-700 sm:text-sm">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-5">
                      <h4 className="text-sm font-bold text-navy">Admission Eligibility</h4>
                      <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                        {(country.eligibility || []).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-5">
                      <div className="flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-royal" />
                        <h4 className="text-sm font-bold text-navy">Required Documents</h4>
                      </div>
                      <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                        {(country.requiredDocuments || []).map((doc) => (
                          <li key={doc} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-start gap-2.5 text-xs text-slate-700">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <p>{country.feeStructureNote}</p>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'living' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-2">
                      <Home className="h-5 w-5 text-royal" />
                      <h3 className="text-base font-bold text-navy">Hostel & Indian Food</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {country.hostelAccommodation}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-5">
                    <h3 className="text-base font-bold text-navy">Student Lifestyle & Safety</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {country.studentLifestyle}
                    </p>
                  </div>
                  {(country.faqs || []).length > 0 && (
                    <div className="rounded-xl border border-slate-200 p-5 space-y-3">
                      <h3 className="text-base font-bold text-navy">
                        Quick FAQs — {country.name}
                      </h3>
                      {country.faqs.map((f) => (
                        <div key={f.question}>
                          <p className="text-xs font-bold text-navy">{f.question}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{f.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sticky Footer Action */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-navy">Ready to shortlist in {country.name}?</p>
                <p className="text-[11px] text-slate-500">Zero donation · Transparent fee breakdown</p>
              </div>
              <button
                type="button"
                onClick={() => onEnquire(country.name)}
                className="btn-primary w-full sm:w-auto"
              >
                Book Free Counselling for {country.name}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
