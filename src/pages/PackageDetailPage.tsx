import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { APP_CONFIG } from '../lib/config';
import { FEATURE_ADDONS, WEBSITE_PACKAGES, formatINR } from '../lib/packages';
import { usePageSEO } from '../lib/seo';

export function PackageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const pkg = WEBSITE_PACKAGES.find((p) => p.slug === slug);

  usePageSEO({
    title: pkg
      ? `${pkg.title} (${formatINR(pkg.startingPrice)}) – ${APP_CONFIG.brandName}`
      : `Package Not Found – ${APP_CONFIG.brandName}`,
    description: pkg
      ? pkg.summary
      : 'Explore fixed-scope custom website packages from Webcapelabs.',
    path: slug ? `/packages/${slug}` : '/',
  });

  if (!pkg) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-zinc-950">
          Package not found
        </h1>
        <p className="mt-3 text-zinc-600">
          The requested website package does not exist or has been updated.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Packages</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <Link
        to="/#packages"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>All Website Packages</span>
      </Link>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <p className="text-sm text-zinc-500">
            {pkg.category} · {pkg.deliveryEstimate}
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
            {pkg.title}
          </h1>
          <p className="mt-4 text-base text-zinc-600 leading-relaxed">
            {pkg.summary}
          </p>

          {pkg.imageUrl && (
            <div className="mt-8 aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
              <img
                src={pkg.imageUrl}
                alt={`${pkg.title} visual preview`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="mt-10 pt-8 border-t border-zinc-200">
            <h2 className="font-display text-xl font-semibold text-zinc-950">
              Included Deliverables
            </h2>
            <ul className="mt-4 space-y-3">
              {pkg.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm sm:text-base text-zinc-700">
                  <Check className="w-4 h-4 text-blue-700 mt-1 shrink-0" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 pt-8 border-t border-zinc-200">
            <h2 className="font-display text-xl font-semibold text-zinc-950">
              Available Optional Add-Ons
            </h2>
            <div className="mt-4 divide-y divide-zinc-200 border-t border-b border-zinc-200">
              {FEATURE_ADDONS.map((addon) => (
                <div key={addon.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-zinc-950">{addon.label}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{addon.description}</p>
                  </div>
                  <span className="font-mono text-sm font-medium text-zinc-950 tabular-nums whitespace-nowrap">
                    +{formatINR(addon.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Summary Specification Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 border border-zinc-200 rounded-xl bg-zinc-50 p-6 sm:p-8">
          <p className="text-xs font-medium text-zinc-500">Starting Investment</p>
          <p className="mt-1 font-mono text-3xl font-bold text-zinc-950 tabular-nums">
            {formatINR(pkg.startingPrice)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Direct UPI payment · Verified manually in {APP_CONFIG.confirmationWindow}
          </p>

          <dl className="mt-6 pt-6 border-t border-zinc-200 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Ideal For</dt>
              <dd className="text-right font-medium text-zinc-900 max-w-[200px]">
                {pkg.idealFor}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Delivery Estimate</dt>
              <dd className="text-right font-mono text-zinc-900 tabular-nums">
                {pkg.deliveryEstimate}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Architecture</dt>
              <dd className="text-right text-zinc-900">{pkg.deliverableSpecs?.pages}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Revision Rounds</dt>
              <dd className="text-right text-zinc-900">{pkg.deliverableSpecs?.revisions}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">SEO &amp; Structured Data</dt>
              <dd className="text-right text-zinc-900">{pkg.deliverableSpecs?.seoLevel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Post-Launch Support</dt>
              <dd className="text-right text-zinc-900">{pkg.deliverableSpecs?.supportWindow}</dd>
            </div>
          </dl>

          <Link
            to={`/order?package=${pkg.slug}`}
            className="mt-8 w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors duration-150 whitespace-nowrap"
          >
            <span>Order {pkg.title}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
