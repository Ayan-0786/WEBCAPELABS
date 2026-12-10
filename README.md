# Webcapelabs — Custom Website Ordering & UPI Verification Storefront

Live domain: `https://webcapelabs.vercel.app/`

A production-ready custom website storefront and order management platform built with React, TypeScript, Tailwind CSS, and Firebase (Google OAuth 2.0 + Cloud Firestore).

## Features

- **Storefront & Package Catalog (`/`, `/packages/:slug`)**: Fixed-scope packages (Business & Agency Site, E-Commerce Storefront, Booking & Client Portal, Portfolio & Creator Site, Custom Web Application) with interactive filtering, side-by-side deliverable matrix, and FAQ/GEO/AEO content.
- **Google OAuth 2.0 + Mandatory Phone Gate (`/order`)**: Users authenticate with Google and must save a validated E.164 mobile number to their Firestore profile before creating an order (enforced both in UI and inside `firestore.rules`).
- **Scannable UPI QR Checkout & Manual Verification**: Generates a standard `upi://pay` QR code, copyable UPI ID, and mobile UPI intent link. Submitting payment transitions the order to `PAYMENT_IN_PROCESS` with a 1–2 hour manual owner verification notice.
- **Real-Time Client Order Tracker (`/my-orders`)**: Live Firestore listener displaying order status updates, owner notes, and inline UPI checkout completion for pending orders.
- **Authorized Admin Dashboard (`/admin`)**: Real-time order queue restricted to authorized admin accounts via Firebase Auth + Firestore Security Rules, allowing admins to inspect project briefs/UTRs and mark orders `CONFIRMED`, `paymentVerified`, or `REJECTED`.
- **SEO, GEO & AEO**: Dynamic per-route `<title>`, `<meta name="description">`, OpenGraph, Twitter Cards, canonical URLs, `public/robots.txt`, `public/sitemap.xml`, and Schema.org JSON-LD (`Organization`, `Service`, `FAQPage`).

## Project Structure

```
/
├── public/
│   ├── robots.txt                 # Search crawler directives
│   └── sitemap.xml                # Public catalog & package URLs
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.tsx      # Graceful Firestore & runtime error boundary
│   │   ├── Layout.tsx             # 3-zone Top Bar navigation & footer
│   │   ├── OrderStatusLabel.tsx   # Accessible icon + text status indicators
│   │   ├── PhoneNumberCapture.tsx # Mandatory E.164 phone capture form
│   │   └── UpiPaymentPanel.tsx    # Scannable UPI QR generator & UTR submission
│   ├── context/
│   │   └── AuthContext.tsx        # Firebase Auth + user profile & role state
│   ├── lib/
│   │   ├── config.ts              # UPI merchant settings, admin list, validation limits
│   │   ├── firebase.ts            # Firebase SDK init, connection test, error handler
│   │   ├── packages.ts            # Website package catalog, add-ons, FAQs, GEO/AEO data
│   │   ├── seo.ts                 # Dynamic per-route metadata hook
│   │   └── validation.ts          # Sanitization, E.164 phone & UTR validators
│   ├── pages/
│   │   ├── HomePage.tsx           # Landing storefront, catalog, process, FAQ
│   │   ├── PackageDetailPage.tsx  # Per-package SEO specification page
│   │   ├── OrderPage.tsx          # Multi-step brief configurator + UPI checkout
│   │   ├── MyOrdersPage.tsx       # Client real-time order status tracker
│   │   └── AdminPage.tsx          # Owner verification & confirmation console
│   └── types/
│       └── index.ts               # Shared TypeScript interfaces
├── firebase-blueprint.json        # Firestore entity & collection schema blueprint
├── firestore.rules                # Hardened Zero-Trust Firestore security rules
├── security_spec.md               # Security invariants & Dirty Dozen threat matrix
└── .env.example                   # Environment configuration template
```

## Environment Configuration

Copy `.env.example` to `.env.local` (or configure in AI Studio Secrets/Environment):

```env
APP_URL="https://webcapelabs.vercel.app"
VITE_SITE_URL="https://webcapelabs.vercel.app"
VITE_UPI_ID="webcapelabs@okaxis"
VITE_UPI_MERCHANT_NAME="Webcapelabs"
VITE_ADMIN_EMAILS="owner@example.com"
```

## Firebase & Security Rules Setup

1. **Firebase Project & Config**: Firebase web credentials are loaded from `firebase-applet-config.json` (provisioned automatically in AI Studio) with explicit `firestoreDatabaseId`.
2. **Google OAuth 2.0**: Enabled in Firebase Console under **Authentication → Sign-in method → Google**. Ensure your deployed domain is added to **Authorized domains**.
3. **Admin Authorization**:
   - Update the bootstrapped verified owner email in `firestore.rules` (`isAdmin()`) or add trusted admin UIDs into the `/admins/{uid}` collection.
   - Re-deploy `firestore.rules` after any edit.
   - Always review and audit `firestore.rules` before sharing your deployment broadly.
