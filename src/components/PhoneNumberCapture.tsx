import React, { useState } from 'react';
import { Phone, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatPhoneDisplay, normalizePhoneNumber } from '../lib/validation';

interface PhoneNumberCaptureProps {
  title?: string;
  description?: string;
  onSaved?: () => void;
}

export function PhoneNumberCapture({
  title = 'Save your phone number to continue',
  description = 'We require a verified mobile number on your account before submitting an order so our studio lead can confirm your UPI transfer and coordinate kickoff.',
  onSaved,
}: PhoneNumberCaptureProps) {
  const { user, profile, savePhoneNumber } = useAuth();
  const [displayName, setDisplayName] = useState(
    profile?.displayName || user?.displayName || '',
  );
  const [phoneInput, setPhoneInput] = useState(profile?.phoneNumber || '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const preview = normalizePhoneNumber(phoneInput);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!displayName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!preview.valid) {
      setError(preview.error || 'Enter a valid mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      await savePhoneNumber(phoneInput, displayName.trim());
      onSaved?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save your phone number. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border border-zinc-200 rounded-xl bg-zinc-50 p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-white border border-zinc-200 flex items-center justify-center shrink-0">
          <Phone className="w-5 h-5 text-blue-700" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-950 tracking-tight">
            {title}
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed max-w-xl">
            {description}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 max-w-lg" noValidate>
        <div>
          <label
            htmlFor="profile-name"
            className="block text-sm font-medium text-zinc-900 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={100}
            required
            placeholder="Your full name"
            className="w-full h-11 px-3.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="block text-sm font-medium text-zinc-900 mb-1.5"
          >
            Mobile Number (WhatsApp / Call)
          </label>
          <input
            id="profile-phone"
            type="tel"
            inputMode="tel"
            value={phoneInput}
            onChange={(e) => {
              setPhoneInput(e.target.value);
              if (error) setError(null);
            }}
            maxLength={20}
            required
            placeholder="+91 98765 43210 or 9876543210"
            className="w-full h-11 px-3.5 text-sm font-mono tabular-nums bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-500">
            <span>10-digit Indian numbers default to +91 automatically.</span>
            {preview.valid && (
              <span className="font-mono text-emerald-700 font-medium">
                {formatPhoneDisplay(preview.normalized)}
              </span>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-700 font-medium">
            {error}
          </p>
        )}

        <div className="pt-2 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {submitting ? 'Saving Number...' : 'Save Phone Number & Continue'}
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
            Stored privately for order updates only
          </span>
        </div>
      </form>
    </div>
  );
}
