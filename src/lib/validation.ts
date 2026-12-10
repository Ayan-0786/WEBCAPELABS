import { VALIDATION_LIMITS } from './config';

/**
 * Strips control characters, collapses excessive whitespace, and enforces maxLength
 * matching firebase-blueprint.json constraints.
 */
export function sanitizeText(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Formats and validates an Indian or international mobile number into strict E.164 format.
 * Examples:
 *  - "98765 43210" -> "+919876543210"
 *  - "+91 98765-43210" -> "+919876543210"
 *  - "+1 415 555 0199" -> "+14155550199"
 */
export function normalizePhoneNumber(raw: string): { valid: boolean; normalized: string; error?: string } {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  if (!cleaned) {
    return { valid: false, normalized: '', error: 'Enter your mobile number to continue.' };
  }

  let normalized = cleaned;
  if (/^[6-9][0-9]{9}$/.test(cleaned)) {
    // Standard 10-digit Indian mobile number
    normalized = `+91${cleaned}`;
  } else if (/^0[6-9][0-9]{9}$/.test(cleaned)) {
    normalized = `+91${cleaned.slice(1)}`;
  } else if (/^91[6-9][0-9]{9}$/.test(cleaned)) {
    normalized = `+${cleaned}`;
  } else if (!cleaned.startsWith('+')) {
    return {
      valid: false,
      normalized: '',
      error: 'Enter a valid 10-digit Indian mobile number or include your country code (e.g. +919876543210).',
    };
  }

  if (!VALIDATION_LIMITS.phonePattern.test(normalized)) {
    return {
      valid: false,
      normalized: '',
      error: 'Phone number must be 8 to 15 digits with country code (e.g. +919876543210).',
    };
  }

  return { valid: true, normalized };
}

export function formatPhoneDisplay(e164: string): string {
  if (!e164) return '';
  if (e164.startsWith('+91') && e164.length === 13) {
    return `+91 ${e164.slice(3, 8)} ${e164.slice(8)}`;
  }
  return e164;
}

export function sanitizeUpiReference(raw: string): { valid: boolean; sanitized: string; error?: string } {
  const trimmed = raw.trim().toUpperCase().slice(0, VALIDATION_LIMITS.upiReferenceMax);
  if (!VALIDATION_LIMITS.upiRefPattern.test(trimmed)) {
    return {
      valid: false,
      sanitized: trimmed,
      error: 'UTR / reference number may only contain letters, numbers, spaces, hyphens, or slashes.',
    };
  }
  if (trimmed.length > 0 && trimmed.length < 6) {
    return {
      valid: false,
      sanitized: trimmed,
      error: 'Enter a valid UPI UTR / transaction reference (at least 6 characters), or leave blank if paying directly.',
    };
  }
  return { valid: true, sanitized: trimmed };
}

export function generateOrderId(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `WCL-${y}${m}${d}-${rand}`;
}

export function buildUpiDeepLink(params: {
  upiId: string;
  merchantName: string;
  amount: number;
  orderId: string;
}): string {
  const query = new URLSearchParams({
    pa: params.upiId,
    pn: params.merchantName,
    am: String(params.amount),
    cu: 'INR',
    tn: `Webcapelabs Order ${params.orderId}`,
    tr: params.orderId,
  });
  return `upi://pay?${query.toString()}`;
}
