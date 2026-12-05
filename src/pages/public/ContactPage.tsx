import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../../data/sampleData';
import { submitContactMessage } from '../../services/firestoreService';

export function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!form.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.subject.trim().length < 2 || form.message.trim().length < 5) {
      setError('Please provide a subject and a short message.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFFFF0] min-h-[75vh]">
      <section className="bg-[#064E3B] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-3">Contact Us</h1>
          <p className="text-[#FFFFF0]/85 max-w-2xl">
            Have questions about packages, custom decorations, or venue availability in Dhaka? Reach
            out to our planning desk directly.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#064E3B]">Dhaka Office</h2>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1F2937]">Address</p>
                <p className="text-sm text-neutral-600">{DEFAULT_SITE_SETTINGS.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1F2937]">Phone</p>
                <p className="text-sm text-neutral-600 tabular-nums">{DEFAULT_SITE_SETTINGS.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1F2937]">Email</p>
                <p className="text-sm text-neutral-600">{DEFAULT_SITE_SETTINGS.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1F2937]">Office Hours (Asia/Dhaka)</p>
                <p className="text-sm text-neutral-600">Saturday – Thursday, 10:00 AM – 8:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white border border-neutral-200 rounded-xl p-8">
            <h2 className="font-display text-2xl font-bold text-[#064E3B] mb-2">
              Send Us a Message
            </h2>
            <p className="text-sm text-neutral-600 mb-6">
              Your inquiry is stored in Firestore for our administrators to review and follow up.
            </p>

            {submitted && (
              <div className="mb-6 p-4 rounded-lg bg-[#ECFDF5] border border-[#064E3B]/20 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#064E3B]">Message Received</p>
                  <p className="text-xs text-neutral-700 mt-0.5">
                    Thank you for contacting Royal Touch Event. Our coordination desk will respond
                    shortly.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                    placeholder="e.g. Tasnim Rahman"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    maxLength={30}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                    placeholder="+880 17XX-XXXXXX"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                    placeholder="Wedding package inquiry"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  maxLength={1500}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-[#064E3B]"
                  placeholder="Tell us about your event date, expected guest count, and preferred venue..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
