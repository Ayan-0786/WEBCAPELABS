import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { APP_CONFIG } from '../lib/config';
import { db, handleFirestoreError } from '../lib/firebase';
import { formatINR } from '../lib/packages';
import { buildUpiDeepLink, sanitizeUpiReference } from '../lib/validation';
import { OperationType, type OrderRecord } from '../types';

interface UpiPaymentPanelProps {
  order: OrderRecord;
  onPaymentSubmitted?: (updatedUtr: string) => void;
}

export function UpiPaymentPanel({ order, onPaymentSubmitted }: UpiPaymentPanelProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [upiReference, setUpiReference] = useState(order.upiReference || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(order.status === 'PAYMENT_IN_PROCESS');

  const upiLink = buildUpiDeepLink({
    upiId: APP_CONFIG.upiId,
    merchantName: APP_CONFIG.upiMerchantName,
    amount: order.amount,
    orderId: order.id,
  });

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(upiLink, {
      width: 260,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR generation failed:', err);
      });
    return () => {
      active = false;
    };
  }, [upiLink]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(APP_CONFIG.upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setError('Could not copy automatically. Please select the UPI ID text directly.');
    }
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { valid, sanitized, error: utrError } = sanitizeUpiReference(upiReference);
    if (!valid) {
      setError(utrError || 'Invalid UTR reference format.');
      return;
    }

    setSubmitting(true);
    try {
      const orderRef = doc(db, 'orders', order.id);
      await updateDoc(orderRef, {
        upiReference: sanitized,
        status: 'PAYMENT_IN_PROCESS',
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      onPaymentSubmitted?.(sanitized);
    } catch (err) {
      setError(
        'Could not submit payment confirmation. Please check your connection and try again.',
      );
      try {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
      } catch {
        // Structured error logged
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted || order.status === 'PAYMENT_IN_PROCESS') {
    return (
      <div className="border border-zinc-200 rounded-xl bg-white p-6 sm:p-10">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-700" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-mono text-amber-700 font-medium">
              PAYMENT_IN_PROCESS
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-950">
              Payment In Process — Redirected to Owner for Verification
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed max-w-2xl">
              Your UPI payment details for order{' '}
              <span className="font-mono font-semibold text-zinc-950">{order.id}</span> have been
              sent directly to the {APP_CONFIG.brandName} owner for bank verification. Orders are
              typically confirmed within{' '}
              <strong className="font-semibold text-zinc-950">
                {APP_CONFIG.confirmationWindow}
              </strong>
              .
            </p>
          </div>
        </div>

        <dl className="mt-8 pt-6 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <dt className="text-zinc-500">Order Reference</dt>
            <dd className="mt-1 font-mono font-medium text-zinc-950">{order.id}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Amount Submitted</dt>
            <dd className="mt-1 font-mono font-semibold text-zinc-950 tabular-nums">
              {formatINR(order.amount)}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">UTR / Reference Number</dt>
            <dd className="mt-1 font-mono text-zinc-950">
              {upiReference || order.upiReference || 'Not provided (matching via name/amount)'}
            </dd>
          </div>
        </dl>

        <div className="mt-8 pt-6 border-t border-zinc-200 flex flex-wrap items-center gap-4">
          <Link
            to="/my-orders"
            className="px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
          >
            Track Live Status in My Orders
          </Link>
          <Link
            to="/"
            className="px-4 py-2.5 text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-zinc-200 rounded-xl bg-white p-6 sm:p-8">
      <div className="pb-6 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-zinc-500">ORDER {order.id}</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-950">
            Complete Payment via UPI QR
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600">
            Scan with Google Pay, PhonePe, Paytm, BHIM, or any Indian bank UPI app.
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs text-zinc-500">Total Payable</p>
          <p className="font-mono text-3xl font-bold text-zinc-950 tabular-nums">
            {formatINR(order.amount)}
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Scannable QR & UPI ID */}
        <div className="lg:col-span-5 flex flex-col items-center border border-zinc-200 rounded-xl bg-zinc-50 p-6">
          <p className="text-sm font-semibold text-zinc-950">
            {APP_CONFIG.upiMerchantName}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">Direct Studio UPI Settlement</p>

          <div className="mt-5 p-3 bg-white border border-zinc-200 rounded-xl">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`UPI QR code to pay ${formatINR(order.amount)} to ${APP_CONFIG.upiMerchantName}`}
                className="w-56 h-56 block"
              />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center bg-zinc-100 text-xs text-zinc-500">
                Generating UPI QR...
              </div>
            )}
          </div>

          <div className="mt-5 w-full">
            <p className="text-xs text-zinc-500 text-center">Official UPI ID</p>
            <div className="mt-1.5 flex items-center justify-between gap-2 bg-white border border-zinc-300 rounded-lg px-3 py-2">
              <span className="font-mono text-sm font-medium text-zinc-950 truncate">
                {APP_CONFIG.upiId}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyUpi()}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedUpi ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <a
            href={upiLink}
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-zinc-700 hover:text-zinc-950 border border-zinc-300 bg-white rounded-lg transition-colors"
          >
            <span>Open directly in mobile UPI app</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Right: Instructions + UTR Form */}
        <div className="lg:col-span-7">
          <h3 className="text-sm font-semibold text-zinc-950">
            Payment &amp; Verification Steps
          </h3>
          <ol className="mt-3 space-y-2.5 text-sm text-zinc-600 list-decimal list-inside">
            <li>
              Scan the QR code or transfer exactly{' '}
              <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                {formatINR(order.amount)}
              </span>{' '}
              to <span className="font-mono text-zinc-950">{APP_CONFIG.upiId}</span>.
            </li>
            <li>
              Copy your 12-digit UPI UTR / Reference ID from your payment receipt screen (recommended
              for faster matching).
            </li>
            <li>
              Click <strong className="text-zinc-950">&ldquo;I Have Completed Payment&rdquo;</strong>{' '}
              below. Our owner reconciles transfers within {APP_CONFIG.confirmationWindow}.
            </li>
          </ol>

          <form onSubmit={handleConfirmPayment} className="mt-6 pt-6 border-t border-zinc-200 space-y-4">
            <div>
              <label
                htmlFor="upi-utr-input"
                className="block text-sm font-medium text-zinc-900 mb-1.5"
              >
                UPI UTR / Transaction Reference Number{' '}
                <span className="text-zinc-500 font-normal">(recommended)</span>
              </label>
              <input
                id="upi-utr-input"
                type="text"
                value={upiReference}
                onChange={(e) => {
                  setUpiReference(e.target.value);
                  if (error) setError(null);
                }}
                maxLength={64}
                placeholder="e.g. 421983746512"
                className="w-full h-11 px-3.5 text-sm font-mono uppercase bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
              />
              <p className="mt-1.5 text-xs text-zinc-500">
                Found in Google Pay under &ldquo;UPI transaction ID&rdquo; or PhonePe under
                &ldquo;UTR&rdquo;.
              </p>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {submitting ? 'Submitting for Verification...' : 'I Have Completed Payment'}
              </span>
            </button>

            <div className="pt-2 flex items-start gap-2 text-xs text-zinc-500">
              <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Submitting immediately updates your order status to Payment In Process and alerts
                the studio owner. Typical verification window: {APP_CONFIG.confirmationWindow}.
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
