import { createContext, useContext, useState } from 'react';

const CounsellingScrollContext = createContext(null);

/**
 * Centralizes all "Book Free Counselling" / "Get Free Counselling" CTAs
 * so clicking any CTA smoothly scrolls to the single #contact enquiry form,
 * passes attribution/pre-selected country, and focuses the Full Name input.
 */
export function CounsellingModalProvider({ children }) {
  const [enquiryContext, setEnquiryContext] = useState({
    sourceForm: 'Contact Section Enquiry Form',
    defaultCountry: '',
    defaultUniversity: '',
    triggerCount: 0,
  });

  const openCounsellingModal = (opts = {}) => {
    setEnquiryContext((prev) => ({
      sourceForm: opts.source || 'Book Free Counselling CTA',
      defaultCountry: opts.defaultCountry || '',
      defaultUniversity: opts.defaultUniversity || '',
      triggerCount: prev.triggerCount + 1,
    }));

    const el = document.querySelector('#contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        const input = el.querySelector('input[name="fullName"]');
        if (input) input.focus({ preventScroll: true });
      }, 550);
    }
  };

  return (
    <CounsellingScrollContext.Provider
      value={{
        openCounsellingModal,
        closeCounsellingModal: () => {},
        enquiryContext,
      }}
    >
      {children}
    </CounsellingScrollContext.Provider>
  );
}

export function useCounsellingModal() {
  const ctx = useContext(CounsellingScrollContext);
  if (!ctx) throw new Error('useCounsellingModal must be used inside CounsellingModalProvider');
  return ctx;
}
