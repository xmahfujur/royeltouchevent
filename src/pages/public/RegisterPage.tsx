import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Crown, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export function RegisterPage() {
  const { registerWithEmail, signInWithGoogle } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      const p = await signInWithGoogle();
      navigate(p.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err: unknown) {
      setError((err instanceof Error ? err.message : 'Google Sign-In failed.').replace('Firebase: ', ''));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await registerWithEmail({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      setInfo(
        'Account created! A verification email has been sent to your inbox. Please verify your email before submitting bookings, or sign in with Google for immediate verified access.'
      );
      setTimeout(() => navigate('/dashboard', { replace: true }), 1800);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password registration is not enabled in Firebase Console yet. Click "Continue with Google" for instant verified client access, or enable Email/Password in Firebase Console → Authentication.'
        );
      } else {
        setError(msg.replace('Firebase: ', ''));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#FFFFF0] flex items-center justify-center px-4 py-14">
      <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl p-8 shadow-sm">
        <div className="text-center mb-6">
          <Crown className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
          <h1 className="font-display text-3xl font-bold text-[#064E3B]">{t('registerTitle')}</h1>
          <p className="text-sm text-neutral-600 mt-1">{t('registerSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 leading-relaxed">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-5 p-3.5 rounded-lg bg-[#ECFDF5] border border-[#064E3B]/20 text-xs text-[#064E3B] leading-relaxed">
            {info}
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-[#1F2937] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z" />
            <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z" />
          </svg>
          {t('continueWithGoogle')}
        </button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-neutral-500">or register with email</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              {t('fullNameLabel')} *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
              placeholder="e.g. Mahfujur Rahman"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              {t('emailLabel')} *
            </label>
            <input
              type="email"
              required
              maxLength={160}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              {t('phoneLabel')} *
            </label>
            <input
              type="tel"
              required
              maxLength={30}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
              placeholder="+880 17XX-XXXXXX"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                {t('passwordLabel')} *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                placeholder="Min 6 chars"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                {t('confirmPasswordLabel')} *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                placeholder="Repeat password"
              />
            </div>
          </div>

          <p className="text-xs text-neutral-500">
            All public registrations create standard client accounts. Administrator accounts are
            provisioned securely via Firebase Console.
          </p>

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <UserPlus className="w-4 h-4" />
            {busy ? 'Creating Account...' : t('createAccountBtn')}
          </button>
        </form>

        <p className="text-center text-sm text-neutral-600 mt-6">
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className="font-semibold text-[#064E3B] hover:underline">
            {t('loginLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
