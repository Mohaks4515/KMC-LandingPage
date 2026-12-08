import { createContext, useContext, useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';

const PrivacyModalContext = createContext(null);

export function PrivacyModalProvider({ children }) {
  const { content } = useSiteContent();
  const [open, setOpen] = useState(false);

  return (
    <PrivacyModalContext.Provider value={{ openPrivacyModal: () => setOpen(true) }}>
      {children}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy/60 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            className="relative my-8 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close privacy policy"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-royal" />
              <h3 className="font-display text-xl font-extrabold text-navy">Privacy Policy</h3>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {content.companyName} · CIN: {content.cinNumber}
            </p>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <p>
                {content.companyName} respects the privacy of students and parents. Information
                submitted through our enquiry forms—including full name, mobile number, email
                address, academic qualification, NEET status, and country preferences—is used strictly
                for MBBS abroad counselling, university shortlisting, and admission support.
              </p>
              <p>
                Records are stored securely in our centralized admissions CRM and accessed only by
                authorized KMC Edutech counsellors and administrators. We never sell student contact
                data to third-party marketers.
              </p>
              <p>
                For updates or data removal requests, email{' '}
                <a href={`mailto:${content.email}`} className="font-semibold text-royal underline">
                  {content.email}
                </a>{' '}
                or call {content.phone}.
              </p>
            </div>

            <div className="mt-6 text-right">
              <button type="button" onClick={() => setOpen(false)} className="btn-primary py-2">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PrivacyModalContext.Provider>
  );
}

export function usePrivacyModal() {
  return useContext(PrivacyModalContext);
}
