import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap, Lock, Mail, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SEOHead } from '../../components/common/SEOHead';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function CrmLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  if (isAuthenticated) {
    return <Navigate to="/CRM/dashboard" replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name}`);
      const target = location.state?.from?.pathname || '/CRM/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <>
      <SEOHead title="CRM Sign In | KMC Edutech" noIndex canonicalPath="/CRM/login" />

      <div className="flex min-h-screen flex-col justify-center bg-navy px-4 py-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 text-center">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal shadow-md">
                <GraduationCap className="h-6 w-6 text-gold" />
              </div>
              <div className="text-left">
                <span className="block font-display text-xl font-extrabold leading-none">
                  KMC Edutech
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-widest text-gold">
                  Admissions CRM Portal
                </span>
              </div>
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl sm:p-8">
            <h1 className="font-display text-2xl font-extrabold text-navy">Staff Sign In</h1>
            <p className="mt-1 text-sm text-slate-500">
              Authorized access for Administrators, Managers, and Counsellors.
            </p>

            {serverError && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="name@kmcedutech.com"
                    className="input-field pl-10"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="input-field pl-10"
                    {...register('password')}
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
                )}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  'Sign In to CRM'
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-royal"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Return to Public Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
