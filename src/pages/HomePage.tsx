import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { APP_CONFIG } from '../lib/config';
import {
  FAQ_ITEMS,
  GEO_AEO_HIGHLIGHTS,
  HERO_IMAGE_PATH,
  WEBSITE_PACKAGES,
  formatINR,
} from '../lib/packages';
import { usePageSEO } from '../lib/seo';
import type { WebsitePackage } from '../types';

function PackageVisual({ pkg }: { pkg: WebsitePackage }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (pkg.imageUrl && !imgFailed) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-zinc-100 border border-zinc-200/80">
        <img
          src={pkg.imageUrl}
          alt={`${pkg.title} interface showcase`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Purposeful architectural wireframe graphic for packages without photo slots
  return (
    <div className="aspect-[4/3] w-full rounded-lg bg-zinc-50 border border-zinc-200 p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
        <span>{pkg.category}</span>
        <span>{pkg.deliverableSpecs?.pages}</span>
      </div>
      <div className="my-4 space-y-2.5">
        <div className="h-2.5 w-2/5 bg-zinc-900 rounded-xs" />
        <div className="h-2 w-4/5 bg-zinc-300 rounded-xs" />
        <div className="grid grid-cols-3 gap-2 pt-3">
          <div className="h-14 border border-zinc-200 bg-white rounded-md p-2 flex flex-col justify-end">
            <div className="h-1.5 w-2/3 bg-zinc-200 rounded-xs" />
          </div>
          <div className="h-14 border border-zinc-200 bg-white rounded-md p-2 flex flex-col justify-end">
            <div className="h-1.5 w-3/4 bg-blue-700/30 rounded-xs" />
          </div>
          <div className="h-14 border border-zinc-200 bg-white rounded-md p-2 flex flex-col justify-end">
            <div className="h-1.5 w-1/2 bg-zinc-200 rounded-xs" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-zinc-200 text-xs text-zinc-600">
        <span>{pkg.deliverableSpecs?.seoLevel}</span>
        <span className="font-mono font-medium text-zinc-950 tabular-nums">
          {formatINR(pkg.startingPrice)}
        </span>
      </div>
    </div>
  );
}

export function HomePage() {
  usePageSEO({
    title: 'Webcapelabs – Custom Websites & Digital Storefront Packages',
    description:
      'Compare fixed-price custom website packages from Webcapelabs, submit your requirements, and pay via direct UPI QR with manual owner confirmation in 1–2 hours.',
    path: '/',
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(WEBSITE_PACKAGES.map((p) => p.category)))],
    [],
  );

  const filteredPackages = useMemo(
    () =>
      selectedCategory === 'All'
        ? WEBSITE_PACKAGES
        : WEBSITE_PACKAGES.filter((p) => p.category === selectedCategory),
    [selectedCategory],
  );

  return (
    <div>
      {/* Hero Section: Balanced 2-column architectural split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-zinc-500">
                Custom Web Engineering · Fixed INR Pricing · Direct UPI Verification
              </p>
              <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-zinc-950 leading-[1.06]">
                Production websites ordered like studio craft, delivered on schedule.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                Compare fixed-scope business sites, e-commerce storefronts, booking portals, and
                custom web apps. Submit your brief, pay directly via UPI QR, and receive manual
                owner confirmation within {APP_CONFIG.confirmationWindow}.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  to="/order"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Order a Website</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#packages"
                  className="inline-flex items-center px-5 py-3 text-sm font-medium text-zinc-900 border border-zinc-300 hover:border-zinc-950 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  Compare Packages
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-zinc-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-500">
              <span>Google OAuth 2.0 Client Portal</span>
              <span aria-hidden="true">·</span>
              <span>Zero Payment Gateway Surcharges</span>
              <span aria-hidden="true">·</span>
              <span>SEO, GEO &amp; AEO Structured Schema</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            {!heroImgFailed ? (
              <div className="w-full h-full min-h-[300px] lg:min-h-[460px] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100">
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Webcapelabs architectural studio workstation displaying a responsive Swiss grid website"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-full h-full min-h-[300px] lg:min-h-[460px] rounded-xl border border-zinc-200 bg-zinc-50 p-8 flex flex-col justify-between">
                <span className="text-xs font-mono text-zinc-500">WEBCAPELABS STUDIO ARCHITECTURE</span>
                <p className="font-display text-2xl font-semibold text-zinc-900 max-w-md">
                  TypeScript, React, Tailwind CSS, and hardened Firestore security rules built for
                  real business workflows.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full-width 4-column studio guarantees strip below hero split */}
        <div className="mt-12 pt-8 border-t border-b border-zinc-200 pb-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">₹14,999+</p>
            <p className="mt-1 text-sm text-zinc-600">Fixed package pricing with itemized add-ons</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">1–2 Hours</p>
            <p className="mt-1 text-sm text-zinc-600">Manual owner UPI payment reconciliation</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">5–21 Days</p>
            <p className="mt-1 text-sm text-zinc-600">Predictable sprint turnaround by package</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">100%</p>
            <p className="mt-1 text-sm text-zinc-600">Full code, domain, and data ownership</p>
          </div>
        </div>
      </section>

      {/* Website Category / Package Catalog */}
      <section id="packages" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
              Website packages built for concrete business outcomes
            </h2>
            <p className="mt-3 text-base text-zinc-600 leading-relaxed">
              Every package includes responsive mobile-first design, technical SEO, OpenGraph cards,
              Schema.org JSON-LD markup, and direct studio engineering support.
            </p>
          </div>

          {/* Functional Segmented Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter website packages by category"
            className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg self-start lg:self-auto"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPackages.map((pkg, idx) => {
            const isFeatured = selectedCategory === 'All' && idx === 0;
            return (
              <article
                key={pkg.id}
                className={`group border border-zinc-200 rounded-xl bg-white p-6 flex flex-col justify-between transition-colors duration-150 hover:border-zinc-400 ${
                  isFeatured ? 'lg:col-span-2' : ''
                }`}
              >
                <div>
                  <PackageVisual pkg={pkg} />

                  <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
                    <span>{pkg.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.deliveryEstimate}</span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold text-zinc-950 tracking-tight">
                      {pkg.title}
                    </h3>
                    <span className="font-mono text-lg font-semibold text-zinc-950 tabular-nums whitespace-nowrap shrink-0">
                      {formatINR(pkg.startingPrice)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                    {pkg.summary}
                  </p>

                  <p className="mt-3 text-xs text-zinc-500">
                    Best for: <span className="text-zinc-800 font-medium">{pkg.idealFor}</span>
                  </p>

                  <ul
                    className={`mt-5 pt-5 border-t border-zinc-100 grid gap-2.5 ${
                      isFeatured ? 'sm:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {pkg.features.slice(0, isFeatured ? 6 : 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-sm text-zinc-700">
                        <Check
                          className="w-4 h-4 text-blue-700 mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-zinc-100 flex items-center justify-between gap-4">
                  <Link
                    to={`/packages/${pkg.slug}`}
                    className="text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                  >
                    Full Specifications
                  </Link>
                  <Link
                    to={`/order?package=${pkg.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-zinc-950 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>Configure &amp; Order</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Deliverable Comparison Matrix */}
        <div className="mt-16 pt-12 border-t border-zinc-200">
          <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-950">
            Package deliverables at a glance
          </h3>
          <p className="mt-2 text-sm text-zinc-600">
            Concrete scope limits and turnaround windows across all five website architectures.
          </p>

          <div className="mt-6 overflow-x-auto border border-zinc-200 rounded-xl">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-200 text-xs font-medium text-zinc-500">
                  <th className="py-3.5 px-5">Package</th>
                  <th className="py-3.5 px-4 text-right">Starting Price</th>
                  <th className="py-3.5 px-4">Delivery Window</th>
                  <th className="py-3.5 px-4">Architecture Scope</th>
                  <th className="py-3.5 px-4">SEO &amp; Schema</th>
                  <th className="py-3.5 px-4">Post-Launch Support</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-sm">
                {WEBSITE_PACKAGES.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-medium text-zinc-950">{pkg.title}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-zinc-950 tabular-nums">
                      {formatINR(pkg.startingPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-700 font-mono text-xs tabular-nums">
                      {pkg.deliveryEstimate}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600">{pkg.deliverableSpecs?.pages}</td>
                    <td className="py-3.5 px-4 text-zinc-600">{pkg.deliverableSpecs?.seoLevel}</td>
                    <td className="py-3.5 px-4 text-zinc-600">
                      {pkg.deliverableSpecs?.supportWindow}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        to={`/order?package=${pkg.slug}`}
                        className="text-sm font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
                      >
                        Select
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* How Manual UPI Verification Works + Security Highlights */}
      <section id="process" className="border-t border-b border-zinc-200 bg-zinc-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
              How direct UPI QR ordering and manual verification work
            </h2>
            <p className="mt-3 text-base text-zinc-600 leading-relaxed">
              No opaque gateway markups or anonymous support tickets. Every payment is reconciled
              personally by the studio owner within {APP_CONFIG.confirmationWindow}.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="pt-5 border-t border-zinc-300">
              <span className="font-mono text-xs text-zinc-500">01</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-zinc-950">
                Sign In &amp; Save Phone
              </h3>
              <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                Authenticate securely with Google OAuth 2.0 and save your verified mobile number so
                we can coordinate payment checks and project milestones directly.
              </p>
            </div>

            <div className="pt-5 border-t border-zinc-300">
              <span className="font-mono text-xs text-zinc-500">02</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-zinc-950">
                Submit Project Brief
              </h3>
              <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                Pick your website package, select optional add-ons, share your brand details,
                target timeline, and reference notes in our guided order form.
              </p>
            </div>

            <div className="pt-5 border-t border-zinc-300">
              <span className="font-mono text-xs text-zinc-500">03</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-zinc-950">
                Scan UPI QR &amp; Submit UTR
              </h3>
              <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                Pay via GPay, PhonePe, Paytm, or BHIM using the generated UPI QR code or copyable
                UPI ID, enter your UTR reference, and click &ldquo;I Have Completed Payment&rdquo;.
              </p>
            </div>

            <div className="pt-5 border-t border-zinc-300">
              <span className="font-mono text-xs text-zinc-500">04</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-zinc-950">
                Confirmed in 1–2 Hours
              </h3>
              <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                Your order immediately shows Payment In Process. Once our owner verifies the
                settlement, your My Orders tracker updates to Confirmed in real time.
              </p>
            </div>
          </div>

          {/* Trust & Security Highlights */}
          <div className="mt-14 pt-10 border-t border-zinc-200 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-3.5">
              <Lock className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-zinc-950">
                  Private Account &amp; Order Isolation
                </h3>
                <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                  Database security rules enforce strict owner-only reads for your phone number,
                  brief notes, and UTR receipts.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <QrCode className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-zinc-950">
                  Zero Gateway Fee Markup
                </h3>
                <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                  Paying directly to <span className="font-mono text-zinc-900">{APP_CONFIG.upiId}</span>{' '}
                  avoids 2–3% card gateway fees and keeps project pricing transparent.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-zinc-950">
                  Real-Time Owner Verification
                </h3>
                <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                  Track status changes live from Pending Payment to Payment In Process and
                  Confirmed without refreshing or chasing emails.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GEO & AEO Structured Knowledge Block + Detailed FAQ */}
      <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left column: Structured GEO/AEO Direct Answers */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-950">
              Clear answers before you commit
            </h2>
            <p className="mt-3 text-base text-zinc-600 leading-relaxed">
              Structured technical and commercial facts on pricing, manual UPI reconciliation,
              timelines, and full source ownership.
            </p>

            <div className="mt-8 space-y-6">
              {GEO_AEO_HIGHLIGHTS.map((item) => (
                <article
                  key={item.question}
                  className="pt-5 border-t border-zinc-200"
                >
                  <h3 className="text-sm font-semibold text-zinc-950">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                    {item.answer}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Right column: Interactive FAQ Accordion */}
          <div className="lg:col-span-7">
            <div className="border-t border-zinc-200 divide-y divide-zinc-200">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.question} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="font-display text-base sm:text-lg font-semibold text-zinc-950 group-hover:text-blue-700 transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-zinc-500 shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-blue-700' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 pr-8 text-sm sm:text-base text-zinc-600 leading-relaxed">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-zinc-200 rounded-2xl bg-zinc-950 text-white p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-sm text-zinc-400">
              Ready to launch your next website?
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Configure your package and lock your build slot today.
            </h2>
            <p className="mt-3 text-base text-zinc-300 leading-relaxed">
              Sign in with Google, save your contact number, submit your requirements, and pay
              securely via UPI QR. Confirmation completes in {APP_CONFIG.confirmationWindow}.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/order"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span>Start Your Order</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/my-orders"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-zinc-200 border border-zinc-700 hover:border-zinc-400 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Smartphone className="w-4 h-4" aria-hidden="true" />
              <span>View My Orders</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
