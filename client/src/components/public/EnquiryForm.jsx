import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, AlertCircle, Loader2, ShieldCheck, ArrowRight } from 'lucide-react';
import { publicApi } from '../../api/publicApi';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import { usePrivacyModal } from './PrivacyModal';
import { NEET_STATUSES } from '../../utils/constants';

const enquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => {
        const d = v.replace(/\D/g, '');
        return d.length >= 10 && d.length <= 15;
      },
      'Enter a valid 10–15 digit phone number'
    ),
  email: z.string().trim().email('Enter a valid email address'),
  country: z.string().trim().min(2, 'Please select an interested country'),
  neetStatus: z.enum(NEET_STATUSES),
  neetScore: z.string().trim().max(20).optional().default(''),
  qualification: z.string().trim().min(2, 'Enter qualification (e.g., 12th PCB)'),
  passingYear: z.string().trim().min(4, 'Enter passing year (e.g., 2026)'),
  message: z.string().trim().max(1000).optional().default(''),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Consent is required to submit your enquiry' }),
  }),
  companyWebsite: z.string().max(0).optional().default(''),
});

/**
 * Centralized Landing Page Enquiry Form.
 * Every form instance submits to POST /api/leads.
 */
export function EnquiryForm({
  source = 'Landing Page',
  sourceForm = 'Enquiry Form',
  defaultCountry = '',
  defaultUniversity = '',
  resetTrigger = 0,
  compact = false,
  title = 'Book Your Free MBBS Counselling',
  subtitle = 'Get transparent guidance on eligibility, recognized universities, and total budget.',
  onSuccessCallback,
}) {
  const { countries } = useSiteContent();
  const privacyModal = usePrivacyModal();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      country: defaultCountry || '',
      neetStatus: 'Appearing',
      neetScore: '',
      qualification: '12th PCB',
      passingYear: '2026',
      message: '',
      consentGiven: true,
      companyWebsite: '',
    },
  });

  useEffect(() => {
    if (resetTrigger > 0) {
      setSubmittedResult(null);
      setServerError('');
    }
  }, [resetTrigger]);

  useEffect(() => {
    if (defaultCountry) setValue('country', defaultCountry);
  }, [defaultCountry, setValue]);

  useEffect(() => {
    if (defaultUniversity) {
      setValue('message', `Interested in ${defaultUniversity}`);
    }
  }, [defaultUniversity, setValue]);

  const getCampaignParams = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
      utmTerm: params.get('utm_term') || '',
      utmContent: params.get('utm_content') || '',
    };
  };

  const onSubmit = async (values) => {
    if (submitting) return;
    setSubmitting(true);
    setServerError('');

    try {
      const payload = {
        ...values,
        preferredUniversity: defaultUniversity || '',
        source,
        sourcePage: window.location.pathname + window.location.search,
        sourceForm,
        campaign: getCampaignParams(),
      };
      const res = await publicApi.submitLead(payload);
      setSubmittedResult(res);
      toast.success(res.message || 'Enquiry submitted successfully!');
      if (onSuccessCallback) onSuccessCallback(res);
    } catch (err) {
      const msg = err.message || 'Could not submit enquiry. Please retry.';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-navy">
          {submittedResult.data?.isDuplicate
            ? 'Enquiry Profile Updated'
            : 'Counselling Request Received'}
        </h3>
        <p className="mt-1.5 text-sm text-slate-700">{submittedResult.message}</p>
        {submittedResult.data?.leadId && (
          <p className="mt-3 inline-block rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-royal shadow-xs">
            Reference ID: {submittedResult.data.leadId}
          </p>
        )}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => {
              setSubmittedResult(null);
              reset({
                fullName: '',
                phone: '',
                email: '',
                country: defaultCountry || '',
                neetStatus: 'Appearing',
                neetScore: '',
                qualification: '12th PCB',
                passingYear: '2026',
                message: '',
                consentGiven: true,
                companyWebsite: '',
              });
            }}
            className="text-xs font-semibold text-royal underline-offset-2 hover:underline"
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
      {title && (
        <div className="mb-2">
          <h3 className="text-lg font-bold text-navy sm:text-xl">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
        </div>
      )}

      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label>
          Company Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register('companyWebsite')} />
        </label>
      </div>

      {serverError && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className={`grid gap-3 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Student Full Name"
            className="input-field"
            {...register('fullName')}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            type="tel"
            placeholder="+91 98XXXXXXXX"
            className="input-field"
            {...register('phone')}
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Email <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            placeholder="student@email.com"
            className="input-field"
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Interested Country <span className="text-rose-500">*</span>
          </label>
          <select className="input-field" {...register('country')}>
            <option value="">Select Destination</option>
            {(countries.length > 0
              ? countries.map((c) => c.name)
              : ['Russia', 'Georgia', 'Kyrgyzstan', 'Kazakhstan', 'Uzbekistan', 'Nepal']
            ).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          {errors.country && (
            <p className="mt-1 text-xs text-rose-600">{errors.country.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            NEET Qualification Status <span className="text-rose-500">*</span>
          </label>
          <select className="input-field" {...register('neetStatus')}>
            {NEET_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            NEET Score <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. 420 / 720"
            className="input-field"
            {...register('neetScore')}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Academic Qualification <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. 12th PCB"
            className="input-field"
            {...register('qualification')}
          />
          {errors.qualification && (
            <p className="mt-1 text-xs text-rose-600">{errors.qualification.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Passing Year <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. 2026"
            className="input-field"
            {...register('passingYear')}
          />
          {errors.passingYear && (
            <p className="mt-1 text-xs text-rose-600">{errors.passingYear.message}</p>
          )}
        </div>
      </div>

      {!compact && (
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Message <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <textarea
            rows={3}
            placeholder="Share your preferred university, budget preference, or questions..."
            className="input-field resize-none"
            {...register('message')}
          />
        </div>
      )}

      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-600">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-royal focus:ring-royal"
            {...register('consentGiven')}
          />
          <span>
            I authorize KMC Edutech to contact me via call, WhatsApp, or email regarding MBBS
            admissions and accept the{' '}
            {privacyModal ? (
              <button
                type="button"
                onClick={privacyModal.openPrivacyModal}
                className="font-semibold text-royal hover:underline"
              >
                Privacy Policy
              </button>
            ) : (
              'Privacy Policy'
            )}
            .
          </span>
        </label>
        {errors.consentGiven && (
          <p className="mt-1 text-xs text-rose-600">{errors.consentGiven.message}</p>
        )}
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Request...
          </>
        ) : (
          <>
            Book Free Counselling
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        <span>Zero donation guidance · Transparent admission process</span>
      </div>
    </form>
  );
}
