import { ArrowRight, Check, KeyRound, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { ADMIN_TRANSLATIONS } from '../data/adminTranslations';

type AuthMode = 'signin' | 'register' | 'reset';

export function AuthPage() {
  const { locale } = useLocale();
  const at = ADMIN_TRANSLATIONS[locale];
  const { user, profile, isAdmin, signInWithGoogle, signInWithEmail, registerWithEmail, resetPassword } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from || '/profile';

  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code ?? '';
    if (code === 'auth/operation-not-allowed') {
      return at.auth.emailAuthNotEnabledHint;
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Sign-in popup was closed before completion.';
    }
    return err instanceof Error ? err.message : 'Authentication failed.';
  };

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await signInWithGoogle();
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);

    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        navigate(fromPath, { replace: true });
      } else if (mode === 'register') {
        await registerWithEmail(displayName, email, password);
        navigate(fromPath, { replace: true });
      } else {
        await resetPassword(email);
        setNotice(at.auth.resetSent);
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-lg px-4 sm:px-6">
          <div className="border border-white/[0.09] bg-[#131317] p-8 rounded-sm text-center">
            <ShieldCheck className="mx-auto h-8 w-8 text-[#C8A464]" />
            <p className="mt-4 text-xs text-[#9C978E]">{at.auth.alreadySignedIn}</p>
            <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#F4F1EA]">
              {profile?.displayName || user.displayName || user.email}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#6E6A63]">{user.email}</p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
              >
                <span>{at.auth.goToProfile}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#C8A464]/50 px-5 py-2.5 text-xs font-semibold text-[#C8A464] hover:bg-[#C8A464]/10 transition-colors"
                >
                  <span>{at.auth.goToAdmin}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-20">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="border border-white/[0.09] bg-[#131317] p-7 sm:p-9 rounded-sm">
          <p className="text-xs tracking-[0.14em] text-[#C8A464]">{at.auth.kicker}</p>
          <h1 className="mt-3 font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
            {mode === 'signin'
              ? at.auth.signInTitle
              : mode === 'register'
              ? at.auth.registerTitle
              : at.auth.resetTitle}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#9C978E]">{at.auth.subtitle}</p>

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-3 border-b border-white/[0.08]" role="tablist">
            {(
              [
                ['signin', at.auth.tabSignIn],
                ['register', at.auth.tabRegister],
                ['reset', at.auth.tabReset],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => {
                  setMode(key);
                  setError('');
                  setNotice('');
                }}
                className={`py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                  mode === key
                    ? 'border-[#C8A464] text-[#F4F1EA]'
                    : 'border-transparent text-[#9C978E] hover:text-[#F4F1EA]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Google Sign-In */}
          {mode !== 'reset' && (
            <div className="mt-6">
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2.5 rounded-sm border border-white/[0.14] bg-[#0B0B0D] px-4 py-3 text-xs font-semibold text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.92 2.29-1.96 2.99v2.48h3.17c1.86-1.71 2.93-4.23 2.93-7.23 0-.42-.04-.83-.23-1.22z"
                  />
                  <path
                    fill="currentColor"
                    d="M12.17 21c2.65 0 4.88-.88 6.51-2.38l-3.17-2.48c-.88.59-2 .94-3.34.94-2.57 0-4.74-1.73-5.52-4.06H3.38v2.56C5 18.8 8.33 21 12.17 21z"
                  />
                  <path
                    fill="currentColor"
                    d="M6.65 13.02a5.88 5.88 0 0 1 0-3.79V6.67H3.38a9.82 9.82 0 0 0 0 8.91l3.27-2.56z"
                  />
                  <path
                    fill="currentColor"
                    d="M12.17 5.17c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 2.22 14.81 1.25 12.17 1.25 8.33 1.25 5 3.45 3.38 6.67l3.27 2.56c.78-2.33 2.95-4.06 5.52-4.06z"
                  />
                </svg>
                <span>{at.auth.continueWithGoogle}</span>
              </button>

              <div className="my-5 flex items-center gap-3 text-[11px] text-[#6E6A63]">
                <div className="h-px flex-1 bg-white/[0.08]" />
                <span>{at.auth.orDivider}</span>
                <div className="h-px flex-1 bg-white/[0.08]" />
              </div>
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs text-[#9C978E]">
                  {at.auth.displayName}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs text-[#9C978E]">
                {at.auth.email}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="block text-xs text-[#9C978E]">
                    {at.auth.password}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError('');
                        setNotice('');
                      }}
                      className="text-[11px] text-[#C8A464] hover:underline cursor-pointer"
                    >
                      {at.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>
            )}

            {error && (
              <div className="rounded-sm border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                {error}
              </div>
            )}

            {notice && (
              <div className="flex items-center gap-2 rounded-sm border border-[#C8A464]/30 bg-[#C8A464]/10 px-3.5 py-2.5 text-xs text-[#C8A464]">
                <Check className="h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#C8A464] px-5 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {mode === 'signin' && <KeyRound className="h-3.5 w-3.5" />}
              {mode === 'register' && <UserPlus className="h-3.5 w-3.5" />}
              {mode === 'reset' && <Mail className="h-3.5 w-3.5" />}
              <span>
                {busy
                  ? at.auth.processing
                  : mode === 'signin'
                  ? at.auth.submitSignIn
                  : mode === 'register'
                  ? at.auth.submitRegister
                  : at.auth.submitReset}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
