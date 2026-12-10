import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG } from '../lib/config';
import { BrandLogo } from './BrandLogo';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, signInWithGoogle, signOut, authReady } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
      active
        ? 'text-zinc-950 underline underline-offset-8 decoration-blue-700 decoration-2'
        : 'text-zinc-600 hover:text-zinc-950 hover:underline hover:underline-offset-8 hover:decoration-zinc-300'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand logo & wordmark */}
          <Link to="/" aria-label={APP_CONFIG.brandName} className="shrink-0">
            <BrandLogo />
          </Link>

          {/* Zone 2: 4-5 concise single-line nav links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7"
          >
            <a href="/#packages" className={navLinkClass(location.pathname.startsWith('/packages'))}>
              Packages
            </a>
            <a href="/#process" className={navLinkClass(false)}>
              Process
            </a>
            <Link to="/my-orders" className={navLinkClass(isActive('/my-orders'))}>
              My Orders
            </Link>
            {isAdmin && (
              <Link to="/admin" className={navLinkClass(isActive('/admin'))}>
                Admin
              </Link>
            )}
            {authReady && (
              user ? (
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="text-sm font-medium text-zinc-600 hover:text-zinc-950 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="text-sm font-medium text-zinc-600 hover:text-zinc-950 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              )
            )}
          </nav>

          {/* Zone 3: Single primary action + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/order"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Order Website
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-zinc-700 hover:text-zinc-950 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-1">
            <a
              href="/#packages"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-sm font-medium text-zinc-800 hover:text-blue-700"
            >
              Packages
            </a>
            <a
              href="/#process"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-sm font-medium text-zinc-800 hover:text-blue-700"
            >
              How UPI Verification Works
            </a>
            <Link
              to="/my-orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-sm font-medium text-zinc-800 hover:text-blue-700"
            >
              My Orders
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 text-sm font-medium text-zinc-800 hover:text-blue-700"
              >
                Admin Dashboard
              </Link>
            )}
            <div className="pt-2 border-t border-zinc-100">
              {user ? (
                <div className="flex items-center justify-between py-2">
                  <span className="text-xs text-zinc-500 truncate max-w-[200px]">
                    {user.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void signOut();
                    }}
                    className="text-sm font-medium text-zinc-800 hover:text-red-700"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signInWithGoogle();
                  }}
                  className="w-full py-2.5 text-left text-sm font-medium text-blue-700"
                >
                  Sign In with Google
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-zinc-200 bg-zinc-50 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-zinc-200">
            <div className="md:col-span-5">
              <Link to="/" aria-label={APP_CONFIG.brandName}>
                <BrandLogo />
              </Link>
              <p className="mt-3 text-sm text-zinc-600 leading-relaxed max-w-sm">
                Fixed-scope custom website engineering with transparent INR pricing,
                Google OAuth account tracking, and direct UPI QR manual verification.
              </p>
              <p className="mt-4 text-xs text-zinc-500 font-mono">
                UPI Verification Window: {APP_CONFIG.confirmationWindow} (09:00–22:00 IST)
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-semibold text-zinc-950">Website Packages</h3>
              <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                <li>
                  <Link to="/packages/business-agency" className="hover:text-zinc-950 transition-colors">
                    Business &amp; Agency Site
                  </Link>
                </li>
                <li>
                  <Link to="/packages/ecommerce-store" className="hover:text-zinc-950 transition-colors">
                    E-Commerce Storefront
                  </Link>
                </li>
                <li>
                  <Link to="/packages/booking-portal" className="hover:text-zinc-950 transition-colors">
                    Booking &amp; Client Portal
                  </Link>
                </li>
                <li>
                  <Link to="/packages/portfolio-creator" className="hover:text-zinc-950 transition-colors">
                    Portfolio &amp; Creator Site
                  </Link>
                </li>
                <li>
                  <Link to="/packages/custom-webapp" className="hover:text-zinc-950 transition-colors">
                    Custom Web Application
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold text-zinc-950">Client Access</h3>
              <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                <li>
                  <Link to="/order" className="hover:text-zinc-950 transition-colors">
                    Start an Order
                  </Link>
                </li>
                <li>
                  <Link to="/my-orders" className="hover:text-zinc-950 transition-colors">
                    Track My Orders
                  </Link>
                </li>
                <li>
                  <a href="/#faq" className="hover:text-zinc-950 transition-colors">
                    FAQ &amp; UPI Guide
                  </a>
                </li>
                {isAdmin && (
                  <li>
                    <Link to="/admin" className="hover:text-zinc-950 transition-colors">
                      Admin Console
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold text-zinc-950">Discovery</h3>
              <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                <li>
                  <a href="/sitemap.xml" className="hover:text-zinc-950 transition-colors">
                    XML Sitemap
                  </a>
                </li>
                <li>
                  <a href="/robots.txt" className="hover:text-zinc-950 transition-colors">
                    Robots Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
            <p>
              &copy; {new Date().getFullYear()} {APP_CONFIG.brandName} ·{' '}
              <a
                href={APP_CONFIG.siteUrl}
                className="hover:text-zinc-950 transition-colors"
              >
                webcapelabs.us.in
              </a>
            </p>
            <p className="font-mono">
              Merchant UPI: {APP_CONFIG.upiId}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
