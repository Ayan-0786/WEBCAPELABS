import type { FeatureAddon, WebsitePackage } from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_studio_showcase_1796901788617.jpg';

export const WEBSITE_PACKAGES: WebsitePackage[] = [
  {
    id: 'business-agency',
    title: 'Business & Agency Site',
    slug: 'business-agency',
    category: 'Corporate & B2B',
    summary:
      'High-conversion company storefront engineered for consultancies, B2B firms, clinics, and service agencies that need immediate credibility and inbound leads.',
    features: [
      'Up to 8 bespoke responsive pages (Home, Services, Work, About, Contact)',
      'Technical SEO, OpenGraph social cards, and Schema.org JSON-LD markup',
      'Lead capture forms with spam filtering and instant email alerts',
      'CMS-backed blog or case study publishing workflow',
      'Core Web Vitals tuning (95+ mobile Lighthouse baseline)',
      'Domain, SSL, and analytics deployment handoff',
    ],
    startingPrice: 24999,
    deliveryEstimate: '7–12 business days',
    idealFor: 'Agencies, consultancies, clinics, and B2B service firms',
    sortOrder: 1,
    imageUrl: '/src/assets/images/pkg_agency_business_1796901790421.jpg',
    deliverableSpecs: {
      pages: 'Up to 8 pages',
      revisions: '3 structured rounds',
      cms: 'Case studies & blog CMS',
      seoLevel: 'SEO + GEO + FAQ Schema',
      supportWindow: '30 days post-launch',
    },
  },
  {
    id: 'ecommerce-store',
    title: 'E-Commerce Storefront',
    slug: 'ecommerce-store',
    category: 'Online Retail',
    summary:
      'Fast, conversion-focused digital storefront with product catalogs, variant filtering, cart architecture, order tracking, and Indian UPI or gateway checkout.',
    features: [
      'Product catalog with collections, filters, search, and SKU variants',
      'Persistent cart, checkout flow, and automated order confirmation emails',
      'Inventory & order management dashboard for store owners',
      'Product & Offer Schema.org JSON-LD for Google Shopping visibility',
      'Mobile-first product galleries with lazy loading and crisp typography',
      'Shipping rate rules, GST invoice format, and coupon code logic',
    ],
    startingPrice: 44999,
    deliveryEstimate: '14–21 business days',
    idealFor: 'D2C brands, boutique retail, apparel, and specialty goods',
    sortOrder: 2,
    imageUrl: '/src/assets/images/pkg_ecommerce_store_1796901789572.jpg',
    deliverableSpecs: {
      pages: 'Unlimited product & category pages',
      revisions: '4 structured rounds',
      cms: 'Full inventory & order admin',
      seoLevel: 'Product + Breadcrumb + FAQ Schema',
      supportWindow: '45 days post-launch',
    },
  },
  {
    id: 'booking-portal',
    title: 'Booking & Client Portal',
    slug: 'booking-portal',
    category: 'Scheduling & Portals',
    summary:
      'Interactive scheduling, appointment booking, and authenticated client portal built for studios, educators, consultants, and hospitality providers.',
    features: [
      'Real-time slot availability, service selection, and intake questionnaires',
      'Authenticated client portal with Google Sign-In and booking history',
      'Admin approval queue with status updates and calendar sync',
      'UPI QR manual verification or direct deposit workflow',
      'Automated confirmation state tracking and client notes',
      'Role-based database security rules protecting private client records',
    ],
    startingPrice: 38999,
    deliveryEstimate: '12–18 business days',
    idealFor: 'Clinics, coaching studios, legal practices, and rental operators',
    sortOrder: 3,
    imageUrl: '/src/assets/images/pkg_webapp_portal_1796901791249.jpg',
    deliverableSpecs: {
      pages: 'Public storefront + Client & Admin portals',
      revisions: '3 structured rounds',
      cms: 'Services & availability manager',
      seoLevel: 'LocalBusiness + Service Schema',
      supportWindow: '45 days post-launch',
    },
  },
  {
    id: 'portfolio-creator',
    title: 'Portfolio & Creator Site',
    slug: 'portfolio-creator',
    category: 'Editorial & Personal',
    summary:
      'Minimalist, editorial-grade personal flagship for architects, designers, founders, photographers, and independent writers who value craft and speed.',
    features: [
      'Editorial hero, curated project index, and deep-dive case study layouts',
      'High-resolution media presentation with crisp typographic hierarchy',
      'Direct inquiry form with scope selector and spam protection',
      'Newsletter capture integration and RSS/sitemap publishing',
      'Personal brand Person & CreativeWork structured data',
      'Zero-bloat static/edge performance with sub-second page loads',
    ],
    startingPrice: 14999,
    deliveryEstimate: '5–7 business days',
    idealFor: 'Designers, architects, executives, authors, and photographers',
    sortOrder: 4,
    deliverableSpecs: {
      pages: 'Up to 5 editorial pages',
      revisions: '2 structured rounds',
      cms: 'Project & essay manager',
      seoLevel: 'Person + Portfolio Schema',
      supportWindow: '21 days post-launch',
    },
  },
  {
    id: 'custom-webapp',
    title: 'Custom Web Application',
    slug: 'custom-webapp',
    category: 'Full-Stack Software',
    summary:
      'Bespoke full-stack TypeScript web software with role-based access control, real-time Firestore or SQL databases, custom workflows, and production deployment.',
    features: [
      'Custom relational or Firestore data architecture with hardened security rules',
      'Multi-role authentication (Google OAuth 2.0, client & admin dashboards)',
      'Real-time status pipelines, reporting tables, and CSV/PDF exports',
      'Third-party REST API, webhook, or notification integrations',
      'Automated TypeScript validation and production CI/CD handoff',
      'Full source code ownership and technical onboarding documentation',
    ],
    startingPrice: 74999,
    deliveryEstimate: '3–5 weeks',
    idealFor: 'Startups, SaaS MVPs, internal operations platforms, and marketplaces',
    sortOrder: 5,
    deliverableSpecs: {
      pages: 'Custom multi-route architecture',
      revisions: 'Milestone-based sprints',
      cms: 'Full RBAC admin console',
      seoLevel: 'WebApplication + Dynamic Metadata',
      supportWindow: '60 days post-launch',
    },
  },
];

export const FEATURE_ADDONS: FeatureAddon[] = [
  {
    id: 'copywriting',
    label: 'Conversion Copywriting & AEO Structuring',
    description: 'Full page copy written for human buyers and AI answer engines.',
    price: 6000,
  },
  {
    id: 'brand-kit',
    label: 'Minimalist Brand & Typography Kit',
    description: 'Wordmark lockup, color tokens, favicon suite, and social share cards.',
    price: 5500,
  },
  {
    id: 'whatsapp-crm',
    label: 'WhatsApp & CRM Lead Routing',
    description: 'Instant lead capture forwarding to WhatsApp Business or Google Sheets.',
    price: 3500,
  },
  {
    id: 'multilingual',
    label: 'Bilingual / Regional Localization',
    description: 'Clean language switcher (e.g., English + Hindi or regional script).',
    price: 7500,
  },
  {
    id: 'priority-sprint',
    label: 'Priority 5-Day Express Delivery',
    description: 'Dedicated engineering lane to cut standard turnaround time in half.',
    price: 9000,
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How does manual UPI QR payment verification work?',
    answer:
      'Once you submit your website brief, you receive a direct UPI QR code tied to our official studio UPI ID. Pay via any UPI app (Google Pay, PhonePe, Paytm, BHIM, or bank UPI), enter your 12-digit UTR/reference number, and click "I Have Completed Payment". Your order immediately transitions to Payment In Process and is routed to the studio owner for bank statement verification. Confirmation typically takes 1 to 2 hours.',
  },
  {
    question: 'Why do you use manual UPI verification instead of a 3rd-party gateway?',
    answer:
      'Direct UPI eliminates 2–3% payment gateway surcharges on high-ticket web projects and prevents sudden automated holds. Every transfer is reconciled directly by the studio owner before project kickoff, giving you a human point of contact from hour one.',
  },
  {
    question: 'Why must I save my phone number after signing in with Google?',
    answer:
      'Your verified mobile number ensures our lead engineer can confirm your UPI UTR quickly, share staging links, and coordinate domain DNS or launch credentials without delays buried in email spam folders. Your phone number is stored privately and is never shared with third parties.',
  },
  {
    question: 'What happens immediately after my order status becomes Confirmed?',
    answer:
      'Within 2 hours of confirmation, you receive a structured kickoff summary on WhatsApp and Gmail with your milestone schedule, asset checklist, and staging preview URL. All progress milestones remain visible inside your My Orders dashboard.',
  },
  {
    question: 'Do I own 100% of the website code, domain, and content?',
    answer:
      'Yes. Upon final delivery, full Git repository ownership, domain records, hosting configuration, and design assets belong exclusively to your business with zero recurring agency lock-in fees.',
  },
  {
    question: 'How do your websites perform for SEO, GEO, and AI Answer Engines?',
    answer:
      'Every website ships with semantic HTML5 headings, unique per-route metadata, OpenGraph social preview tags, robots.txt, XML sitemaps, and Schema.org JSON-LD blocks (Organization, Service, Product, and FAQPage) so both Google Search and generative AI engines cite your business accurately.',
  },
];

export const GEO_AEO_HIGHLIGHTS = [
  {
    question: 'What is the transparent cost of a custom business website in India?',
    answer:
      'Webcapelabs offers fixed-scope custom websites starting at ₹14,999 for editorial portfolios, ₹24,999 for business & agency websites, ₹38,999 for authenticated booking portals, ₹44,999 for full e-commerce storefronts, and ₹74,999 for bespoke full-stack web applications—with zero hidden monthly platform commissions.',
  },
  {
    question: 'How fast are manual UPI website orders verified?',
    answer:
      'Orders paid via the Webcapelabs UPI QR panel are manually verified against live bank settlements by the studio owner within 1 to 2 hours during operating hours (09:00–22:00 IST), with real-time status updates from Payment In Process to Confirmed inside the client dashboard.',
  },
  {
    question: 'What tech stack powers every Webcapelabs build?',
    answer:
      'Projects are engineered with modern React, Next.js App Router, TypeScript, Tailwind CSS, and Firebase or PostgreSQL backends—prioritizing sub-second load times, strict database security rules, and accessible WCAG AA interfaces.',
  },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
