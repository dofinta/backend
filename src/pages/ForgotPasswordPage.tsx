import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import logo from '@/assets/Logo.png';

const inputClass =
  'h-10 w-full rounded-md border border-line bg-surface pl-10 pr-3 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-accent/60 focus:ring-1 focus:ring-accent/30';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { busy, error, resetPassword, clearError } = useAuth();
  const state = location.state as { email?: string } | null;
  const [email, setEmail] = useState(state?.email ?? '');
  const [attempted, setAttempted] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    setSent(false);
    await resetPassword(email.trim());
    setSent(true);
  };

  const changeEmail = (value: string) => { setEmail(value); setSent(false); if (attempted) clearError(); };
  const goBack = () => { clearError(); navigate('/login'); };

  return (
    <div className="flex min-h-screen bg-base">
      <div className="hidden w-1/2 flex-col justify-between bg-sidebar p-12 lg:flex">
        <button type="button" onClick={goBack} className="flex items-center gap-3 text-left" aria-label="Back to sign in">
          <img src={logo} alt="Dofinta" className="h-10 max-w-[180px] object-contain" />
        </button>
        <div className="max-w-md">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink">Get back to your workspace.</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">Reset your password to continue managing employee skills, assessments, and talent insights.</p>
          <div className="mt-8 space-y-3">
            {['Secure email-based reset link', 'Role-based access after sign-in', 'Live workspace data'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-ink-muted">
                <ShieldCheck size={16} className="text-accent" />{item}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-ink-faint">© {new Date().getFullYear()} Dofinta. All rights reserved.</p>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="rounded-xl border border-line bg-card p-6 shadow-2xl shadow-black/20 sm:p-8">
            <button type="button" onClick={goBack} className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors hover:text-accent"><ArrowLeft size={14} />Back to sign in</button>
            <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/10"><Mail size={20} className="text-accent" /></div>
            <div className="mt-5">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Forgot your password?</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">Enter the email address associated with your account. We’ll send you a link to reset your password.</p>
            </div>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input className={inputClass} type="email" value={email} onChange={(event) => changeEmail(event.target.value)} placeholder="Enter your work email" autoComplete="email" required />
              </div>
              {attempted && error && <p className="rounded-md border border-bad/30 bg-bad-soft px-3 py-2 text-xs text-bad">{error}</p>}
              {sent && !error && <p className="rounded-md border border-info/30 bg-info-soft px-3 py-2 text-xs text-info">If that email is registered, a reset link has been sent.</p>}
              <button type="submit" disabled={busy} className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-accent text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}Send reset link
              </button>
            </form>
            <p className="mt-6 text-center text-xs text-ink-muted">Remembered your password? <Link to="/login" onClick={clearError} className="font-medium text-accent hover:underline">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
