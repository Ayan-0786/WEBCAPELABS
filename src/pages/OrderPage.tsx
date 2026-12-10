import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Lock, Phone } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { PhoneNumberCapture } from '../components/PhoneNumberCapture';
import { UpiPaymentPanel } from '../components/UpiPaymentPanel';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG, VALIDATION_LIMITS } from '../lib/config';
import { db, handleFirestoreError } from '../lib/firebase';
import { FEATURE_ADDONS, WEBSITE_PACKAGES, formatINR } from '../lib/packages';
import { usePageSEO } from '../lib/seo';
import { formatPhoneDisplay, generateOrderId, sanitizeText } from '../lib/validation';
import { OperationType, type OrderRecord } from '../types';

const TIMELINE_OPTIONS = [
  'Standard Package Schedule',
  'Within 10 Business Days',
  'Within 3–4 Weeks',
  'Flexible / Next Month',
];

const BUDGET_OPTIONS = [
  '₹15,000 – ₹30,000',
  '₹30,000 – ₹50,000',
  '₹50,000 – ₹85,000',
  '₹85,000+',
];

export function OrderPage() {
  usePageSEO({
    title: `Order a Custom Website – ${APP_CONFIG.brandName}`,
    description:
      'Configure your custom website package, submit your project requirements, and complete direct UPI QR checkout with manual owner verification.',
    path: '/order',
  });

  const [searchParams] = useSearchParams();
  const initialSlug = searchParams.get('package');
  const defaultPkg =
    WEBSITE_PACKAGES.find((p) => p.slug === initialSlug) || WEBSITE_PACKAGES[0];

  const {
    user,
    profile,
    authReady,
    profileLoading,
    hasPhoneNumber,
    authError,
    signInWithGoogle,
  } = useAuth();

  const [selectedSlug, setSelectedSlug] = useState(defaultPkg.slug);
  const [brandName, setBrandName] = useState('');
  const [industry, setIndustry] = useState('');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [targetTimeline, setTargetTimeline] = useState(TIMELINE_OPTIONS[0]);
  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[1]);
  const [referenceNotes, setReferenceNotes] = useState('');
  const [editingPhone, setEditingPhone] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);

  const selectedPackage = useMemo(
    () => WEBSITE_PACKAGES.find((p) => p.slug === selectedSlug) || WEBSITE_PACKAGES[0],
    [selectedSlug],
  );

  const addonsTotal = useMemo(
    () =>
      selectedAddons.reduce((sum, id) => {
        const addon = FEATURE_ADDONS.find((a) => a.id === id);
        return sum + (addon ? addon.price : 0);
      }, 0),
    [selectedAddons],
  );

  const totalAmount = selectedPackage.startingPrice + addonsTotal;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user || !profile || !hasPhoneNumber) {
      setFormError('Please sign in with Google and save your mobile number first.');
      return;
    }

    const cleanBrand = sanitizeText(brandName, VALIDATION_LIMITS.brandNameMax);
    const cleanIndustry = sanitizeText(industry, VALIDATION_LIMITS.industryMax);
    const cleanNotes = sanitizeText(referenceNotes, VALIDATION_LIMITS.referenceNotesMax);

    if (cleanBrand.length < VALIDATION_LIMITS.brandNameMin) {
      setFormError('Please enter your business or brand name (at least 2 characters).');
      return;
    }
    if (cleanIndustry.length < VALIDATION_LIMITS.industryMin) {
      setFormError('Please specify your industry or niche.');
      return;
    }

    const featureLabels = [
      `Core: ${selectedPackage.title}`,
      ...selectedAddons
        .map((id) => FEATURE_ADDONS.find((a) => a.id === id)?.label)
        .filter((label): label is string => Boolean(label)),
    ].slice(0, VALIDATION_LIMITS.maxFeatures);

    const orderId = generateOrderId();

    const newOrderPayload = {
      id: orderId,
      userId: user.uid,
      userName: sanitizeText(
        profile.displayName || user.displayName || 'Client',
        VALIDATION_LIMITS.displayNameMax,
      ),
      userEmail: user.email || profile.email,
      userPhone: profile.phoneNumber,
      websiteType: selectedPackage.title,
      packageSlug: selectedPackage.slug,
      projectDetails: {
        brandName: cleanBrand,
        industry: cleanIndustry,
        features: featureLabels,
        referenceNotes: cleanNotes,
        targetTimeline,
        budgetRange,
      },
      amount: Math.min(
        Math.max(totalAmount, VALIDATION_LIMITS.minAmount),
        VALIDATION_LIMITS.maxAmount,
      ),
      upiReference: '',
      paymentVerified: false,
      status: 'PENDING_PAYMENT' as const,
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'orders', orderId), newOrderPayload);
      setCreatedOrder({
        ...newOrderPayload,
        createdAt: null,
        updatedAt: null,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(
        'Could not create your order. Please verify your profile phone number and try again.',
      );
      try {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
      } catch {
        // Logged in structured format
      }
    } finally {
      setSubmitting(false);
    }
  };

  const currentStep = !user || !hasPhoneNumber ? 1 : createdOrder ? 3 : 2;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
          Order your custom website
        </h1>
        <p className="mt-3 text-base text-zinc-600 leading-relaxed">
          Select your package, share your project scope, and complete payment via our direct UPI QR
          panel. Manual verification completes in {APP_CONFIG.confirmationWindow}.
        </p>

        {/* Clean editorial 3-step indicator */}
        <ol className="mt-8 grid grid-cols-3 gap-4 border-t border-b border-zinc-200 py-4 text-xs sm:text-sm">
          <li className={currentStep >= 1 ? 'text-zinc-950 font-medium' : 'text-zinc-400'}>
            <span className="font-mono mr-1.5">01.</span>Account &amp; Phone
          </li>
          <li className={currentStep >= 2 ? 'text-zinc-950 font-medium' : 'text-zinc-400'}>
            <span className="font-mono mr-1.5">02.</span>Project Brief
          </li>
          <li className={currentStep >= 3 ? 'text-blue-700 font-semibold' : 'text-zinc-400'}>
            <span className="font-mono mr-1.5">03.</span>UPI QR Payment
          </li>
        </ol>
      </div>

      <div className="mt-10">
        {!authReady || profileLoading ? (
          <div className="border border-zinc-200 rounded-xl p-8 bg-zinc-50 animate-pulse space-y-4 max-w-2xl">
            <div className="h-5 w-1/3 bg-zinc-200 rounded" />
            <div className="h-4 w-2/3 bg-zinc-200 rounded" />
            <div className="h-10 w-44 bg-zinc-200 rounded-lg" />
          </div>
        ) : !user ? (
          /* Step 1A: Google OAuth 2.0 Sign-In Gate */
          <div className="max-w-2xl border border-zinc-200 rounded-xl bg-zinc-50 p-8">
            <div className="w-10 h-10 rounded-lg bg-white border border-zinc-200 flex items-center justify-center">
              <Lock className="w-5 h-5 text-blue-700" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-zinc-950">
              Sign in with Google to start your order
            </h2>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Your order brief, UPI payment reference, and real-time confirmation status are linked
              privately to your Google account.
            </p>
            {authError && (
              <p role="alert" className="mt-3 text-sm text-red-700 font-medium">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="mt-6 inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-zinc-950 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
            >
              <span>Continue with Google</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : !hasPhoneNumber || editingPhone ? (
          /* Step 1B: Mandatory Phone Number Gate */
          <div className="max-w-2xl">
            <PhoneNumberCapture
              title={
                editingPhone
                  ? 'Update your contact mobile number'
                  : 'Complete your profile: mobile number required'
              }
              onSaved={() => setEditingPhone(false)}
            />
            {editingPhone && hasPhoneNumber && (
              <button
                type="button"
                onClick={() => setEditingPhone(false)}
                className="mt-3 text-sm text-zinc-600 hover:text-zinc-950 cursor-pointer"
              >
                Cancel phone edit
              </button>
            )}
          </div>
        ) : createdOrder ? (
          /* Step 3: UPI QR Checkout Panel */
          <div className="max-w-4xl">
            <UpiPaymentPanel
              order={createdOrder}
              onPaymentSubmitted={(utr) =>
                setCreatedOrder((prev) =>
                  prev
                    ? { ...prev, upiReference: utr, status: 'PAYMENT_IN_PROCESS' }
                    : null,
                )
              }
            />
          </div>
        ) : (
          /* Step 2: Interactive Project Brief & Configuration Form */
          <form
            onSubmit={handleSubmitOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
            noValidate
          >
            <div className="lg:col-span-8 space-y-10">
              {/* Verified Account Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border border-zinc-200 rounded-xl bg-zinc-50 px-5 py-4 text-sm">
                <div className="space-y-0.5">
                  <p className="font-medium text-zinc-950">
                    Ordering as {profile?.displayName || user.displayName}
                  </p>
                  <p className="text-xs text-zinc-600">
                    {user.email} ·{' '}
                    <span className="font-mono text-zinc-800">
                      {formatPhoneDisplay(profile?.phoneNumber || '')}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPhone(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Update Phone</span>
                </button>
              </div>

              {/* 1. Website Package Selection */}
              <fieldset>
                <legend className="font-display text-xl font-semibold text-zinc-950">
                  1. Choose Website Package
                </legend>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {WEBSITE_PACKAGES.map((pkg) => {
                    const selected = pkg.slug === selectedSlug;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedSlug(pkg.slug)}
                        className={`text-left p-4 rounded-xl border transition-colors duration-150 cursor-pointer ${
                          selected
                            ? 'border-blue-700 bg-blue-50/40 ring-1 ring-blue-700'
                            : 'border-zinc-200 bg-white hover:border-zinc-400'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-medium text-sm text-zinc-950">
                            {pkg.title}
                          </span>
                          <span className="font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                            {formatINR(pkg.startingPrice)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-500">
                          {pkg.category} · {pkg.deliveryEstimate}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* 2. Brand & Business Details */}
              <div className="pt-8 border-t border-zinc-200 space-y-5">
                <h2 className="font-display text-xl font-semibold text-zinc-950">
                  2. Business &amp; Project Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="brand-name"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Business / Brand Name *
                    </label>
                    <input
                      id="brand-name"
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      maxLength={VALIDATION_LIMITS.brandNameMax}
                      required
                      placeholder="e.g. Verve Architecture Studio"
                      className="w-full h-11 px-3.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="industry"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Industry / Niche *
                    </label>
                    <input
                      id="industry"
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      maxLength={VALIDATION_LIMITS.industryMax}
                      required
                      placeholder="e.g. Specialty Coffee D2C, Dental Clinic, SaaS"
                      className="w-full h-11 px-3.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="target-timeline"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Target Launch Timeline
                    </label>
                    <select
                      id="target-timeline"
                      value={targetTimeline}
                      onChange={(e) => setTargetTimeline(e.target.value)}
                      className="w-full h-11 px-3.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                    >
                      {TIMELINE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="budget-range"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Planned Budget Band
                    </label>
                    <select
                      id="budget-range"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full h-11 px-3.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                    >
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Optional Feature Add-Ons */}
              <div className="pt-8 border-t border-zinc-200">
                <h2 className="font-display text-xl font-semibold text-zinc-950">
                  3. Optional Add-On Modules
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Select any extra capabilities you want bundled into your fixed order total.
                </p>

                <div className="mt-4 divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white">
                  {FEATURE_ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex items-start justify-between gap-4 p-4 cursor-pointer hover:bg-zinc-50 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="mt-1 h-4 w-4 rounded border-zinc-300 text-blue-700 focus:ring-blue-700"
                          />
                          <div>
                            <span className="block text-sm font-medium text-zinc-950">
                              {addon.label}
                            </span>
                            <span className="block text-xs text-zinc-500 mt-0.5">
                              {addon.description}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-medium text-zinc-950 tabular-nums whitespace-nowrap">
                          +{formatINR(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 4. Reference Links & Requirements Notes */}
              <div className="pt-8 border-t border-zinc-200">
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="reference-notes"
                    className="font-display text-xl font-semibold text-zinc-950"
                  >
                    4. Reference Sites &amp; Scope Notes
                  </label>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    {referenceNotes.length}/{VALIDATION_LIMITS.referenceNotesMax}
                  </span>
                </div>
                <textarea
                  id="reference-notes"
                  rows={5}
                  value={referenceNotes}
                  onChange={(e) => setReferenceNotes(e.target.value)}
                  maxLength={VALIDATION_LIMITS.referenceNotesMax}
                  placeholder="Share existing website URL (if redesigning), visual inspiration links, required pages, payment/booking flows, or special integrations..."
                  className="mt-3 w-full p-3.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm text-red-700 font-medium">
                  {formError}
                </p>
              )}
            </div>

            {/* Right Sidebar: Live Order Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 border border-zinc-200 rounded-xl bg-zinc-50 p-6">
              <h2 className="font-display text-lg font-semibold text-zinc-950">
                Order Summary
              </h2>

              <div className="mt-4 pt-4 border-t border-zinc-200 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-zinc-950">{selectedPackage.title}</p>
                    <p className="text-xs text-zinc-500">{selectedPackage.deliveryEstimate}</p>
                  </div>
                  <span className="font-mono font-medium text-zinc-950 tabular-nums">
                    {formatINR(selectedPackage.startingPrice)}
                  </span>
                </div>

                {selectedAddons.map((id) => {
                  const addon = FEATURE_ADDONS.find((a) => a.id === id);
                  if (!addon) return null;
                  return (
                    <div key={id} className="flex items-start justify-between gap-3 text-zinc-700">
                      <span className="text-xs">{addon.label}</span>
                      <span className="font-mono text-xs tabular-nums whitespace-nowrap">
                        +{formatINR(addon.price)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 pt-5 border-t border-zinc-200 flex items-baseline justify-between">
                <span className="text-sm font-medium text-zinc-900">Total Payable (UPI)</span>
                <span className="font-mono text-2xl font-bold text-zinc-950 tabular-nums">
                  {formatINR(totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <span>{submitting ? 'Creating Order...' : 'Proceed to UPI QR Payment'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <ul className="mt-5 pt-5 border-t border-zinc-200 space-y-2 text-xs text-zinc-600">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>Direct UPI QR with zero gateway surcharge</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>Manual owner confirmation in {APP_CONFIG.confirmationWindow}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>Real-time updates inside My Orders</span>
                </li>
              </ul>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
