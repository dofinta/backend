import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import logo from '@/assets/Logo.png';
import googleLogo from '@/assets/google.svg';

const inputClass = 'h-10 w-full rounded-md border border-line bg-surface pl-10 pr-3 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-accent/60 focus:ring-1 focus:ring-accent/30';

const passwordRules = [
  { label: 'At least 10 characters', message: 'at least 10 characters', test: (v: string) => v.length >= 10 },
  { label: 'Uppercase letter', message: 'an uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Lowercase letter', message: 'a lowercase letter', test: (v: string) => /[a-z]/.test(v) },
  { label: 'Number', message: 'a number', test: (v: string) => /\d/.test(v) },
  { label: 'Special character', message: 'a special character', test: (v: string) => /[^A-Za-z0-9\s]/.test(v) },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, busy, error, signInEmail, signUpEmail, signInGoogle, clearError } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');

  const state = location.state as { from?: { pathname?: string } } | null;
  const destination = state?.from?.pathname?.startsWith('/dashboard') ? state.from.pathname : '/dashboard';

  useEffect(() => { if (!loading && user) navigate(destination, { replace: true }); }, [user, loading, navigate, destination]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setNotice('');
    if (mode === 'signup') {
      const failedRule = passwordRules.find((rule) => !rule.test(password));
      if (failedRule) { setNotice(`Password must contain ${failedRule.message}.`); return; }
      void signUpEmail(name, email, password);
      return;
    }
    void signInEmail(email, password);
  };

  const switchMode = (next: 'signin' | 'signup') => { setMode(next); setNotice(''); clearError(); };
  const goToForgotPassword = () => { clearError(); navigate('/forgot-password', { state: { email } }); };

  return (
    <div className="flex min-h-screen bg-base">
      <div className="hidden w-1/2 flex-col justify-between bg-sidebar p-12 lg:flex">
        <div className="flex items-center gap-3">
          <a href="https://dofinta.net" target="_blank" rel="noopener noreferrer" aria-label="Visit Dofinta">
            <img src={logo} alt="Dofinta" className="h-10 max-w-[180px] object-contain" />
          </a>
        </div>
        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Workforce Skills & Talent Intelligence</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-ink">
            Know your workforce. Build what’s next.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            Centralize employee skills, assess capabilities, uncover gaps, and plan talent development in one secure workspace.
          </p>
          <div className="mt-8 space-y-3">
            {['Employee skills profiles & role requirements', 'Skill assessments and gap tracking', 'Workforce analytics and role-based access'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-ink-muted">
                <ShieldCheck size={16} className="text-accent" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-ink-faint">© {new Date().getFullYear()} Dofinta. All rights reserved.</p>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="rounded-xl border border-line bg-card p-6 shadow-2xl shadow-black/20 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
              <p className="mt-1 text-sm text-ink-muted">{mode === 'signin' ? 'Sign in to access your talent workspace.' : 'Join your organization’s Dofinta workspace.'}</p>
            </div>

            <button type="button" onClick={() => void signInGoogle()} disabled={busy} className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-line bg-elevated text-sm font-medium text-ink transition-colors hover:bg-line disabled:opacity-50">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <img src={googleLogo} alt="Google" className="h-4 w-4" />}
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[11px] uppercase tracking-wider text-ink-faint">or use email</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={submit} className="space-y-4">
              {mode === 'signup' && (
                <div className="relative">
                  <UserPlus size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" autoComplete="name" required />
                </div>
              )}
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your work email" autoComplete="email" required />
              </div>
              <div>
                <div className="relative">
                  <Lock size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === 'signin' ? 'Enter your password' : 'Create a strong password'} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={mode === 'signup' ? 10 : 6} required />
                </div>
                {mode === 'signup' && (
                  <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {passwordRules.map((rule) => {
                      const passed = rule.test(password);
                      return <p key={rule.label} className={`flex items-center gap-1.5 text-[11px] ${passed ? 'text-ok' : 'text-ink-faint'}`}><span className={`h-1.5 w-1.5 rounded-full ${passed ? 'bg-ok' : 'bg-ink-faint'}`} />{rule.label}</p>;
                    })}
                  </div>
                )}
              </div>

              {error && <p className="rounded-md border border-bad/30 bg-bad-soft px-3 py-2 text-xs text-bad">{error}</p>}
              {notice && <p className="rounded-md border border-info/30 bg-info-soft px-3 py-2 text-xs text-info">{notice}</p>}

              <button type="submit" disabled={busy} className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-accent text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-between text-xs">
              <button type="button" onClick={goToForgotPassword} className="text-ink-muted transition-colors hover:text-accent">Forgot password?</button>
              <button type="button" onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')} className="font-medium text-accent hover:underline">
                {mode === 'signin' ? 'Need an account? Sign up' : 'Have an account? Sign in'}
              </button>
            </div>
          </div>
          <p className="mt-5 text-center text-[11px] leading-relaxed text-ink-faint">New accounts start with the Employee role. An administrator can update access from Users & Access.</p>
        </div>
      </div>
    </div>
  );
}
