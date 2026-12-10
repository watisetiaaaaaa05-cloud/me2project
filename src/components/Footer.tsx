import React from 'react';
import { useSiteLanguage } from '../context/LanguageContext';
import { NavTab } from '../types/invitation';
import {
  CHECKOUT_DESTINATION_METHODS,
  INTERNATIONAL_PAYMENT_METHODS,
} from './PaymentBrandLogos';

interface FooterProps {
  onSelectTab: (tab: NavTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  return (
    <footer className="border-t border-[#E6DEC8] bg-[#F7F2E9] pb-20 md:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="inline-flex items-center gap-2.5 border-0 bg-transparent p-0 text-left cursor-pointer"
            >
              <img
                src="/assets/m2p_logo_transparent.png"
                alt="Logo M2P me2project"
                className="h-10 w-auto object-contain mix-blend-multiply"
              />
              <span className="font-display text-2xl font-semibold tracking-tight text-[#111827]">
                me2project
              </span>
            </button>
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-[#111827]">
              {isEn
                ? 'Create your own digital invitation in 5 minutes from phone or laptop. Clean templates included with a 1-year (360-day) active duration.'
                : 'Buat undangan digital sendiri dalam 5 menit dari HP atau laptop. Tersedia pilihan tema rapi dengan masa aktif 1 tahun (360 hari).'}
            </p>
          </div>

          {/* Payment Destinations Column: Clean Official Brand Logos (BRI, SeaBank, blu, GoPay) */}
          <div className="md:col-span-5">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#111827]">
              {isEn
                ? 'Supported Payment Methods'
                : 'Metode Pembayaran Resmi'}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#111827]">
              {isEn
                ? 'Supports USD ($) via Visa / Mastercard & PayPal, as well as Indonesian transfers via BRI, SeaBank, blu (BCA Digital), and GoPay during checkout.'
                : 'Mendukung pembayaran melalui transfer Bank BRI, SeaBank, blu (BCA Digital), serta dompet digital GoPay pada tahap pembayaran.'}
            </p>

            {isEn && (
              <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:gap-3">
                {INTERNATIONAL_PAYMENT_METHODS.map(({ id, shortName, Logo }) => (
                  <div
                    key={id}
                    title={shortName}
                    aria-label={shortName}
                    className="flex h-14 items-center justify-center rounded-2xl border border-[#D9CEBA] bg-white px-3 py-2 shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition-transform duration-200 ease-in-out hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(15,23,42,0.09)]"
                  >
                    <Logo />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3">
              {CHECKOUT_DESTINATION_METHODS.map(({ id, shortName, Logo }) => (
                <div
                  key={id}
                  title={shortName}
                  aria-label={shortName}
                  className="flex h-14 items-center justify-center rounded-2xl border border-[#EDE6D8] bg-white px-3 py-2 shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition-transform duration-200 ease-in-out hover:-translate-y-0.5 hover:border-[#1B2A4A]/35 hover:shadow-[0_10px_22px_rgba(15,23,42,0.09)]"
                >
                  <Logo />
                </div>
              ))}
            </div>
          </div>

          {/* Social Media Column (Threads, Instagram, YouTube) */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#111827]">
              {isEn ? 'Social Media' : 'Media Sosial'}
            </p>
            <p className="mt-2.5 text-sm text-[#111827]">
              {isEn
                ? 'Follow our latest themes & event design notes.'
                : 'Ikuti pembaruan tema & catatan terbaru kami.'}
            </p>

            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://www.threads.net/@me2project.id"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Threads me2project"
                title="Threads"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#111111] text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19.2 12.2A7.5 7.5 0 1 0 15.8 18" />
                  <path d="M15.4 11.4c0-2.1-1.3-3.5-3.4-3.5-2 0-3.5 1.5-3.5 3.6 0 2.1 1.5 3.5 3.5 3.5 2 0 3.4-1.3 3.4-3.4v2.3c0 1.4.8 2.2 1.9 2.2 1.2 0 1.9-1.1 1.9-3" />
                </svg>
              </a>

              <a
                href="https://www.instagram.com/me2project.id/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram me2project"
                title="Instagram"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#F58529_0%,#DD2A7B_50%,#8134AF_82%,#515BD4_100%)] shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
                </svg>
              </a>

              <a
                href="https://www.youtube.com/@me2project"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube me2project"
                title="YouTube"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF0000] text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M21.6 8.2a2.6 2.6 0 0 0-1.8-1.8C18.2 6 12 6 12 6s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 9.8 2 12 2 12s0 2.2.4 3.8a2.6 2.6 0 0 0 1.8 1.8C5.8 18 12 18 12 18s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8C22 14.2 22 12 22 12s0-2.2-.4-3.8zM10 14.8V9.2L15.2 12 10 14.8z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E6DEC8] pt-6 text-xs text-[#111827] sm:flex-row sm:items-center sm:pr-36 xl:pr-24 2xl:pr-0">
          <p>
            © {new Date().getFullYear()} me2project —{' '}
            {isEn
              ? 'Built to make every special celebration effortless.'
              : 'Dibuat untuk membantu persiapan setiap acara spesialmu.'}
          </p>
          <p className="font-medium text-[#111111]">
            {isEn
              ? '5-Minute Digital Invitations · undanganbymy@gmail.com'
              : 'Undangan Digital 5 Menit · undanganbymy@gmail.com'}
          </p>
        </div>
      </div>
    </footer>
  );
};
