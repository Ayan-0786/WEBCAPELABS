import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { OrderStatusLabel } from '../components/OrderStatusLabel';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG, VALIDATION_LIMITS } from '../lib/config';
import { db, handleFirestoreError } from '../lib/firebase';
import { formatINR } from '../lib/packages';
import { usePageSEO } from '../lib/seo';
import { formatPhoneDisplay, sanitizeText } from '../lib/validation';
import { OperationType, type OrderRecord, type OrderStatus } from '../types';

type FilterTab = 'ALL' | OrderStatus;

function formatDateTime(ts: OrderRecord['createdAt']): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(ts.toDate());
}

export function AdminPage() {
  usePageSEO({
    title: `Admin Order Console – ${APP_CONFIG.brandName}`,
    description: 'Authorized studio owner console for UPI payment verification and order management.',
    path: '/admin',
    noindex: true,
  });

  const { user, authReady, isAdmin, signInWithGoogle, signOut } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<FilterTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [adminNoteDraft, setAdminNoteDraft] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!authReady) return;
    if (!user || !isAdmin) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const adminQuery = query(collection(db, 'orders'), limit(100));

    const unsubscribe = onSnapshot(
      adminQuery,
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
        setFeedback({
          type: 'err',
          text: 'Permission denied by Firestore rules. Confirm your email is authorized in firestore.rules or /admins.',
        });
        try {
          handleFirestoreError(error, OperationType.LIST, 'orders');
        } catch {
          // Structured JSON logged
        }
      },
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId],
  );

  useEffect(() => {
    if (selectedOrder) {
      setAdminNoteDraft(selectedOrder.adminNotes || '');
      setFeedback(null);
    }
  }, [selectedOrder?.id]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.userName.toLowerCase().includes(q) ||
        order.userEmail.toLowerCase().includes(q) ||
        order.userPhone.toLowerCase().includes(q) ||
        order.websiteType.toLowerCase().includes(q) ||
        order.projectDetails.brandName.toLowerCase().includes(q) ||
        order.upiReference.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const metrics = useMemo(() => {
    let awaitingVerification = 0;
    let confirmedCount = 0;
    let confirmedRevenue = 0;
    for (const o of orders) {
      if (o.status === 'PAYMENT_IN_PROCESS') awaitingVerification += 1;
      if (o.status === 'CONFIRMED') {
        confirmedCount += 1;
        confirmedRevenue += o.amount;
      }
    }
    return {
      total: orders.length,
      awaitingVerification,
      confirmedCount,
      confirmedRevenue,
    };
  }, [orders]);

  const handleAdminUpdate = async (
    order: OrderRecord,
    nextStatus: OrderStatus,
    paymentVerified: boolean,
    successMessage: string,
  ) => {
    setActionBusy(true);
    setFeedback(null);
    const cleanNote = sanitizeText(adminNoteDraft, VALIDATION_LIMITS.adminNotesMax);

    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: nextStatus,
        paymentVerified,
        adminNotes: cleanNote,
        updatedAt: serverTimestamp(),
      });
      setFeedback({ type: 'ok', text: successMessage });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: 'Update blocked by Firestore security rules or network error.',
      });
      try {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
      } catch {
        // Logged
      }
    } finally {
      setActionBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-40 rounded-xl bg-zinc-100 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20">
        <div className="border border-zinc-200 rounded-xl bg-zinc-50 p-8">
          <Lock className="w-5 h-5 text-blue-700" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl font-bold text-zinc-950">
            Admin Authentication Required
          </h1>
          <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
            Sign in with an authorized studio admin Google account to access incoming website
            orders and UPI verification controls.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20">
        <div className="border border-red-200 rounded-xl bg-red-50/40 p-8">
          <ShieldAlert className="w-5 h-5 text-red-700" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl font-bold text-zinc-950">
            Restricted Admin Route
          </h1>
          <p className="mt-2 text-sm text-zinc-700 leading-relaxed">
            Signed in as <span className="font-mono">{user.email}</span>, which is not authorized
            for administrative order management. Database security rules enforce strict admin-only
            access to all client orders.
          </p>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              await signInWithGoogle();
            }}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            Switch Google Account
          </button>
        </div>
      </div>
    );
  }

  const filterTabs: { key: FilterTab; label: string }[] = [
    { key: 'ALL', label: 'All Orders' },
    { key: 'PAYMENT_IN_PROCESS', label: 'Awaiting Verification' },
    { key: 'PENDING_PAYMENT', label: 'Pending Payment' },
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'REJECTED', label: 'Rejected' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <p className="text-xs font-mono text-zinc-500">
            Admin / Order Verification Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-zinc-950">
            Incoming Website Orders
          </h1>
        </div>
        <p className="text-xs text-zinc-500">
          Authorized Admin: <span className="font-mono text-zinc-900">{user.email}</span>
        </p>
      </div>

      {/* KPI Metrics Row */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 border border-zinc-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 bg-white">
        <div className="p-5">
          <p className="text-xs text-zinc-500">Total Orders</p>
          <p className="mt-1 font-mono text-2xl font-bold text-zinc-950 tabular-nums">
            {metrics.total}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-zinc-500">Awaiting UPI Check</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {metrics.awaitingVerification}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-zinc-500">Confirmed Orders</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {metrics.confirmedCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-zinc-500">Confirmed Value</p>
          <p className="mt-1 font-mono text-2xl font-bold text-zinc-950 tabular-nums">
            {formatINR(metrics.confirmedRevenue)}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter orders by status"
          className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg self-start"
        >
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order ID, client, phone, UTR..."
            aria-label="Search orders"
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
          />
        </div>
      </div>

      {/* Main Workspace Grid: Table + Inspection Panel */}
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: High-Density Order Table */}
        <div className="xl:col-span-7 border border-zinc-200 rounded-xl overflow-hidden bg-white">
          {loading ? (
            <div className="p-6 space-y-3">
              <div className="h-10 bg-zinc-100 rounded animate-pulse" />
              <div className="h-10 bg-zinc-100 rounded animate-pulse" />
              <div className="h-10 bg-zinc-100 rounded animate-pulse" />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-zinc-900">No matching orders found</p>
              <p className="mt-1 text-sm text-zinc-500">
                Orders submitted through the storefront appear here in real time.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-xs font-medium text-zinc-500">
                    <th className="py-3 px-4">Order &amp; Date</th>
                    <th className="py-3 px-3">Client</th>
                    <th className="py-3 px-3">Package &amp; UTR</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  {filteredOrders.map((order) => {
                    const isSelected = order.id === selectedOrderId;
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/60' : 'hover:bg-zinc-50'
                        }`}
                      >
                        <td className="py-3 px-4 align-top">
                          <p className="font-mono text-xs font-semibold text-zinc-950">
                            {order.id}
                          </p>
                          <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                            {formatDateTime(order.createdAt)}
                          </p>
                        </td>
                        <td className="py-3 px-3 align-top">
                          <p className="font-medium text-zinc-950">{order.userName}</p>
                          <p className="text-xs text-zinc-500 truncate max-w-[160px]">
                            {order.userEmail}
                          </p>
                          <p className="text-xs font-mono text-zinc-700 mt-0.5">
                            {formatPhoneDisplay(order.userPhone)}
                          </p>
                        </td>
                        <td className="py-3 px-3 align-top">
                          <p className="text-zinc-900 font-medium">{order.websiteType}</p>
                          <p className="text-xs text-zinc-500">
                            {order.projectDetails.brandName}
                          </p>
                          {order.upiReference && (
                            <p className="text-xs font-mono text-blue-800 mt-0.5">
                              UTR: {order.upiReference}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-3 align-top">
                          <OrderStatusLabel status={order.status} compact />
                          {order.paymentVerified && (
                            <p className="text-xs text-emerald-700 mt-0.5">UPI Verified</p>
                          )}
                        </td>
                        <td className="py-3 px-4 align-top text-right font-mono font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                          {formatINR(order.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Order Inspection & Verification Controls */}
        <div className="xl:col-span-5 border border-zinc-200 rounded-xl bg-zinc-50 p-6">
          {!selectedOrder ? (
            <div className="py-12 text-center">
              <p className="font-medium text-zinc-900">Select an order to inspect</p>
              <p className="mt-1 text-sm text-zinc-500">
                Review client details, verify the UPI UTR against your bank statement, and confirm
                or request clarification.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="pb-4 border-b border-zinc-200 flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-zinc-500">{selectedOrder.id}</p>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-zinc-950">
                    {selectedOrder.projectDetails.brandName}
                  </h2>
                  <div className="mt-2">
                    <OrderStatusLabel status={selectedOrder.status} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xl font-bold text-zinc-950 tabular-nums">
                    {formatINR(selectedOrder.amount)}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {selectedOrder.paymentVerified ? 'Payment Verified' : 'Unverified'}
                  </p>
                </div>
              </div>

              {/* Client Contact & Payment Details */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500">Client Name</dt>
                  <dd className="font-medium text-zinc-950 mt-0.5">{selectedOrder.userName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Verified Mobile</dt>
                  <dd className="font-mono text-zinc-950 mt-0.5">
                    {formatPhoneDisplay(selectedOrder.userPhone)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-zinc-500">Google Email</dt>
                  <dd className="text-zinc-900 mt-0.5">{selectedOrder.userEmail}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-zinc-500">Submitted UPI UTR / Reference</dt>
                  <dd className="font-mono text-sm font-semibold text-zinc-950 mt-0.5">
                    {selectedOrder.upiReference || 'No UTR entered yet'}
                  </dd>
                </div>
              </dl>

              {/* Project Brief Specs */}
              <div className="pt-4 border-t border-zinc-200 space-y-3 text-sm">
                <div>
                  <p className="text-xs text-zinc-500">Package &amp; Industry</p>
                  <p className="mt-0.5 font-medium text-zinc-950">
                    {selectedOrder.websiteType} · {selectedOrder.projectDetails.industry}
                  </p>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    Timeline: {selectedOrder.projectDetails.targetTimeline} · Budget:{' '}
                    {selectedOrder.projectDetails.budgetRange}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-500">Requested Scope &amp; Add-Ons</p>
                  <ul className="mt-1 space-y-1 text-xs text-zinc-700 list-disc list-inside">
                    {selectedOrder.projectDetails.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                {selectedOrder.projectDetails.referenceNotes && (
                  <div>
                    <p className="text-xs text-zinc-500">Client Reference Notes</p>
                    <p className="mt-1 text-xs text-zinc-700 bg-white border border-zinc-200 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
                      {selectedOrder.projectDetails.referenceNotes}
                    </p>
                  </div>
                )}
              </div>

              {/* Admin Notes & Actions */}
              <div className="pt-4 border-t border-zinc-200 space-y-4">
                <div>
                  <label
                    htmlFor="admin-notes"
                    className="block text-xs font-semibold text-zinc-900 mb-1.5"
                  >
                    Owner Notes (visible to client in My Orders)
                  </label>
                  <textarea
                    id="admin-notes"
                    rows={3}
                    value={adminNoteDraft}
                    onChange={(e) => setAdminNoteDraft(e.target.value)}
                    maxLength={VALIDATION_LIMITS.adminNotesMax}
                    placeholder="e.g. UPI settlement verified. Kickoff call scheduled on WhatsApp for tomorrow at 11 AM."
                    className="w-full p-3 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700"
                  />
                </div>

                {feedback && (
                  <p
                    role="status"
                    className={`text-xs font-medium ${
                      feedback.type === 'ok' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() =>
                      void handleAdminUpdate(
                        selectedOrder,
                        'CONFIRMED',
                        true,
                        'Order confirmed and payment marked verified.',
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Confirm Order</span>
                  </button>

                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() =>
                      void handleAdminUpdate(
                        selectedOrder,
                        selectedOrder.status === 'PENDING_PAYMENT'
                          ? 'PAYMENT_IN_PROCESS'
                          : selectedOrder.status,
                        true,
                        'Payment marked verified in Firestore.',
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 hover:border-zinc-950 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-blue-700" aria-hidden="true" />
                    <span>Mark Payment Verified</span>
                  </button>

                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() =>
                      void handleAdminUpdate(
                        selectedOrder,
                        'REJECTED',
                        false,
                        'Order marked Rejected / Details Requested.',
                      )
                    }
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Reject / Request Payment Details</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
