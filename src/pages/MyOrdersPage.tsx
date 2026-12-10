import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Lock, Phone, QrCode } from 'lucide-react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { OrderStatusLabel } from '../components/OrderStatusLabel';
import { PhoneNumberCapture } from '../components/PhoneNumberCapture';
import { UpiPaymentPanel } from '../components/UpiPaymentPanel';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG } from '../lib/config';
import { db, handleFirestoreError } from '../lib/firebase';
import { formatINR } from '../lib/packages';
import { usePageSEO } from '../lib/seo';
import { formatPhoneDisplay } from '../lib/validation';
import { OperationType, type OrderRecord } from '../types';

function formatTimestamp(ts: OrderRecord['createdAt']): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(ts.toDate());
}

export function MyOrdersPage() {
  usePageSEO({
    title: `My Orders – ${APP_CONFIG.brandName}`,
    description: 'Track your custom website orders, UPI verification progress, and owner notes.',
    path: '/my-orders',
    noindex: true,
  });

  const { user, profile, authReady, hasPhoneNumber, signInWithGoogle } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePaymentOrderId, setActivePaymentOrderId] = useState<string | null>(null);
  const [editingPhone, setEditingPhone] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ordersQuery = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => d.data() as OrderRecord)
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? 0;
            const tb = b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
        setOrders(list);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'orders');
        } catch {
          // Structured JSON logged
        }
      },
    );

    return unsubscribe;
  }, [authReady, uid]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-zinc-200">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
            My Orders
          </h1>
          <p className="mt-2 text-sm sm:text-base text-zinc-600">
            Real-time status for your website briefs, UPI payment verification, and owner updates.
          </p>
        </div>
        <Link
          to="/order"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>New Website Order</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {!authReady ? (
        <div className="mt-8 space-y-4">
          <div className="h-28 rounded-xl bg-zinc-100 animate-pulse" />
          <div className="h-28 rounded-xl bg-zinc-100 animate-pulse" />
        </div>
      ) : !user ? (
        <div className="mt-10 max-w-xl border border-zinc-200 rounded-xl bg-zinc-50 p-8">
          <Lock className="w-5 h-5 text-blue-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-semibold text-zinc-950">
            Sign in to view your orders
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Use the same Google account you ordered with to check live payment confirmation status.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Account & Phone Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border border-zinc-200 rounded-xl bg-zinc-50 px-5 py-4 text-sm">
            <div>
              <span className="font-medium text-zinc-950">
                {profile?.displayName || user.displayName}
              </span>
              <span className="mx-2 text-zinc-400">·</span>
              <span className="text-zinc-600">{user.email}</span>
              <span className="mx-2 text-zinc-400">·</span>
              <span className="font-mono text-zinc-800">
                {hasPhoneNumber
                  ? formatPhoneDisplay(profile?.phoneNumber || '')
                  : 'No phone number saved yet'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setEditingPhone((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{hasPhoneNumber ? 'Update Phone' : 'Add Phone Number'}</span>
            </button>
          </div>

          {editingPhone && (
            <PhoneNumberCapture
              title={hasPhoneNumber ? 'Update your saved mobile number' : 'Save your mobile number'}
              onSaved={() => setEditingPhone(false)}
            />
          )}

          {loading ? (
            <div className="space-y-4">
              <div className="h-36 rounded-xl bg-zinc-100 animate-pulse" />
              <div className="h-36 rounded-xl bg-zinc-100 animate-pulse" />
            </div>
          ) : orders.length === 0 ? (
            <div className="border border-zinc-200 rounded-xl p-10 text-center bg-zinc-50">
              <h2 className="font-display text-xl font-semibold text-zinc-950">
                No website orders yet
              </h2>
              <p className="mt-2 text-sm text-zinc-600 max-w-md mx-auto">
                Compare our fixed-scope packages and submit your project brief to generate your
                UPI checkout and track confirmation live here.
              </p>
              <Link
                to="/order"
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <span>Start Your First Order</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const showPaymentPanel =
                  order.status === 'PENDING_PAYMENT' && activePaymentOrderId === order.id;

                return (
                  <article
                    key={order.id}
                    className="border border-zinc-200 rounded-xl bg-white p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-zinc-100">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                          <span className="font-mono font-medium text-zinc-800">{order.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatTimestamp(order.createdAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.projectDetails.brandName}</span>
                        </div>
                        <h2 className="mt-1.5 font-display text-xl font-semibold text-zinc-950">
                          {order.websiteType}
                        </h2>
                        <div className="mt-2">
                          <OrderStatusLabel status={order.status} />
                        </div>
                      </div>

                      <div className="md:text-right shrink-0">
                        <p className="font-mono text-2xl font-bold text-zinc-950 tabular-nums">
                          {formatINR(order.amount)}
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {order.paymentVerified
                            ? 'Payment Verified by Owner'
                            : order.upiReference
                              ? `UTR: ${order.upiReference}`
                              : 'Direct UPI Settlement'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                      <div>
                        <p className="text-xs text-zinc-500">Industry &amp; Timeline</p>
                        <p className="mt-1 text-zinc-900 font-medium">
                          {order.projectDetails.industry}
                        </p>
                        <p className="text-xs text-zinc-600 mt-0.5">
                          {order.projectDetails.targetTimeline}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">Selected Scope</p>
                        <ul className="mt-1 space-y-0.5 text-xs text-zinc-700">
                          {order.projectDetails.features.map((feat) => (
                            <li key={feat}>{feat}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">Contact Phone</p>
                        <p className="mt-1 font-mono text-zinc-900">
                          {formatPhoneDisplay(order.userPhone)}
                        </p>
                        {order.upiReference && (
                          <p className="text-xs font-mono text-zinc-600 mt-1">
                            UTR: {order.upiReference}
                          </p>
                        )}
                      </div>
                    </div>

                    {order.status === 'PAYMENT_IN_PROCESS' && (
                      <div className="mt-5 pt-4 border-t border-zinc-100 flex items-start gap-2.5 text-sm text-amber-800 bg-amber-50/70 rounded-lg p-4">
                        <Clock className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                        <p>
                          Payment details have been sent to the owner for manual bank verification.
                          Typical confirmation window is{' '}
                          <strong>{APP_CONFIG.confirmationWindow}</strong>. This page updates
                          automatically as soon as your order is confirmed.
                        </p>
                      </div>
                    )}

                    {order.adminNotes && (
                      <div className="mt-5 pt-4 border-t border-zinc-100 bg-zinc-50 rounded-lg p-4">
                        <p className="text-xs font-semibold text-zinc-900">Studio Owner Note</p>
                        <p className="mt-1 text-sm text-zinc-700 leading-relaxed">
                          {order.adminNotes}
                        </p>
                      </div>
                    )}

                    {order.status === 'PENDING_PAYMENT' && (
                      <div className="mt-5 pt-4 border-t border-zinc-100">
                        <button
                          type="button"
                          onClick={() =>
                            setActivePaymentOrderId(showPaymentPanel ? null : order.id)
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <QrCode className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {showPaymentPanel ? 'Hide UPI QR Panel' : 'Complete UPI Payment'}
                          </span>
                        </button>

                        {showPaymentPanel && (
                          <div className="mt-5">
                            <UpiPaymentPanel
                              order={order}
                              onPaymentSubmitted={() => setActivePaymentOrderId(null)}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
