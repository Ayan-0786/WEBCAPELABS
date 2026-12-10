import { CheckCircle2, Clock, CreditCard, XCircle } from 'lucide-react';
import type { OrderStatus } from '../types';

interface OrderStatusLabelProps {
  status: OrderStatus;
  compact?: boolean;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; shortLabel: string; colorClass: string; Icon: typeof Clock }
> = {
  PENDING_PAYMENT: {
    label: 'Pending UPI Payment',
    shortLabel: 'Pending Payment',
    colorClass: 'text-zinc-700',
    Icon: CreditCard,
  },
  PAYMENT_IN_PROCESS: {
    label: 'Payment In Process — Verifying with Owner',
    shortLabel: 'Payment In Process',
    colorClass: 'text-amber-700',
    Icon: Clock,
  },
  CONFIRMED: {
    label: 'Order Confirmed',
    shortLabel: 'Confirmed',
    colorClass: 'text-emerald-700',
    Icon: CheckCircle2,
  },
  REJECTED: {
    label: 'Action Required / Rejected',
    shortLabel: 'Rejected',
    colorClass: 'text-red-700',
    Icon: XCircle,
  },
};

export function OrderStatusLabel({ status, compact = false }: OrderStatusLabelProps) {
  const { label, shortLabel, colorClass, Icon } = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${colorClass}`}>
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{compact ? shortLabel : label}</span>
    </span>
  );
}
