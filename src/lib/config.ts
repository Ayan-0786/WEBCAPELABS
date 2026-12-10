export const APP_CONFIG = {
  brandName: 'Webcapelabs',
  siteUrl: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') || 'https://webcapelabs.vercel.app',
  upiId: (import.meta.env.VITE_UPI_ID as string | undefined)?.trim() || 'webcapelabs@okaxis',
  upiMerchantName:
    (import.meta.env.VITE_UPI_MERCHANT_NAME as string | undefined)?.trim() ||
    'Webcapelabs',
  adminEmails: (
    (import.meta.env.VITE_ADMIN_EMAILS as string | undefined) ||
    'ayanmustafeez7@gmail.com,mdmustafeezahmad@gmail.com'
  )
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  confirmationWindow: '1 to 2 hours',
};

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules.
 */
export const VALIDATION_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  slugPattern: /^[a-z0-9-]+$/,
  phonePattern: /^\+[1-9][0-9]{7,14}$/,
  upiRefPattern: /^[a-zA-Z0-9\-/\s]*$/,
  displayNameMax: 100,
  brandNameMin: 2,
  brandNameMax: 120,
  industryMin: 2,
  industryMax: 100,
  referenceNotesMax: 2000,
  upiReferenceMax: 64,
  adminNotesMax: 1000,
  maxFeatures: 15,
  minAmount: 1000,
  maxAmount: 5000000,
};
