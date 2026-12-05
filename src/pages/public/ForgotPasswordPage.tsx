import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err: unknown) {
      setError((err instanceof Error ? err.message : 'Unable to send reset link.').replace('Firebase: ', ''));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#FFFFF0] flex items-center justify-center px-4 py-14">
      <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl p-8 shadow-sm">
        <KeyRound className="w-8 h-8 text-[#064E3B] mx-auto mb-3" />
        <h1 className="font-display text-3xl font-bold text-[#064E3B] text-center">
          {t('forgotTitle')}
        </h1>
        <p className="text-sm text-neutral-600 text-center mt-1 mb-6">{t('forgotSubtitle')}</p>

        {sent && (
          <div className="mb-5 p-4 rounded-lg bg-[#ECFDF5] border border-[#064E3B]/20 text-sm text-[#064E3B]">
            Password reset instructions have been sent to <strong>{email}</strong>. Please check
            your inbox or spam folder.
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <button
            type="submit"
            disabled={busy}
            className="w-full px-4 py-2.5 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Sending...' : t('sendResetBtn')}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#064E3B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
