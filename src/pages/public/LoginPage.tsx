import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Crown, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { isBootstrappedAdminEmail } from '../../utils/formatters';

export function LoginPage() {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    loginWithEmail,
    resendVerificationEmail,
    refreshProfile,
  } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isUnverifiedAdmin = Boolean(
    user && !user.emailVerified && isBootstrappedAdminEmail(user.email)
  );

  useEffect(() => {
    if (user && !isUnverifiedAdmin) {
      navigate(isAdmin ? '/admin' : fromPath || '/dashboard', { replace: true });
    }
  }, [user, isAdmin, isUnverifiedAdmin, navigate, fromPath]);

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const p = await signInWithGoogle();
      navigate(p.role === 'admin' ? '/admin' : fromPath || '/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const p = await loginWithEmail(email, password);
      if (p?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (!isBootstrappedAdminEmail(email)) {
        navigate(fromPath || '/dashboard', { replace: true });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid email or password.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password sign-in is not yet enabled in your Firebase Console. Use "Continue with Google" below or enable Email/Password under Firebase Console → Authentication → Sign-in method.'
        );
      } else {
        setError(msg.replace('Firebase: ', ''));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await resendVerificationEmail();
      setNotice('Verification email sent. Check your inbox, verify your address, then click Refresh Status.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not send verification email.');
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setBusy(true);
    try {
      await refreshProfile();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#FFFFF0] flex items-center justify-center px-4 py-14">
      <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl p-8 shadow-sm">
        <div className="text-center mb-6">
          <Crown className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">{t('loginTitle')}</h1>
          <p className="text-sm text-neutral-600 mt-1">{t('loginSubtitle')}</p>
        </div>

        {isUnverifiedAdmin && (
          <div className="mb-5 p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2.5 leading-relaxed">
            <p className="font-semibold">Admin email verification required</p>
            <p>
              You signed in as <strong>{user?.email}</strong>, which has Super Admin privileges once
              your email address is verified in Firebase Authentication.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={handleResend}
                className="px-3 py-1.5 bg-[#064E3B] text-white font-semibold rounded-md cursor-pointer disabled:opacity-60"
              >
                Send Verification Email
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleRefreshVerification}
                className="px-3 py-1.5 border border-amber-300 bg-white text-amber-900 font-semibold rounded-md cursor-pointer disabled:opacity-60"
              >
                Refresh Status
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div className="mb-5 p-3.5 rounded-lg bg-[#ECFDF5] border border-[#064E3B]/20 text-xs text-[#064E3B] leading-relaxed">
            {notice}
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 leading-relaxed">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-[#1F2937] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
            />
            <path
              fill="#EA4335"
              d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
            />
          </svg>
          {t('continueWithGoogle')}
        </button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-neutral-500">or sign in with email</span>
          </div>
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              {t('emailLabel')}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-neutral-700">
                {t('passwordLabel')}
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#064E3B] hover:underline"
              >
                {t('forgotPasswordLink')}
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            {busy ? 'Signing in...' : t('signInBtn')}
          </button>
        </form>

        <p className="text-center text-sm text-neutral-600 mt-6">
          {t('noAccountYet')}{' '}
          <Link to="/register" className="font-semibold text-[#064E3B] hover:underline">
            {t('registerLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
