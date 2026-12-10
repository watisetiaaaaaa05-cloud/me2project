import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import {
  PAKET_NORMAL_SERVICE,
  PROMO_BUNDLE_SERVICE,
} from '../data/sediaServices';
import { SediaServiceItem } from '../types/invitation';

interface ExamplesShowcaseSectionProps {
  sectionId?: string;
  onSelectService?: (service: SediaServiceItem) => void;
}

const PACKAGE_LIST: SediaServiceItem[] = [
  PAKET_NORMAL_SERVICE,
  PROMO_BUNDLE_SERVICE,
];

const TARGET_ORDER_EMAIL = 'undanganbymy@gmail.com';

export const ExamplesShowcaseSection: React.FC<
  ExamplesShowcaseSectionProps
> = ({ sectionId = 'sedia' }) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [selectedPackage, setSelectedPackage] =
    useState<SediaServiceItem | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [preparedGmailUrl, setPreparedGmailUrl] = useState<string | null>(null);

  const openOrderEmailModal = (pkg: SediaServiceItem) => {
    setSelectedPackage(pkg);
    setPreparedGmailUrl(null);
    setCopiedEmail(false);
  };

  const closeOrderModal = () => {
    setSelectedPackage(null);
    setPreparedGmailUrl(null);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(TARGET_ORDER_EMAIL);
    } catch {
      // Safe fallback
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const buildOrderEmailPayload = (pkg: SediaServiceItem) => {
    const title = isEn ? pkg.titleEn : pkg.titleId;
    const price = isEn ? pkg.priceAmountLabelEn : pkg.priceAmountLabelId;
    const items = (isEn ? pkg.listItemsEn : pkg.listItemsId) || [];
    const numberedList = items
      .map((item, idx) => `${idx + 1}. ${item}`)
      .join('\n');

    const subject = isEn
      ? `Package Order: ${title} (${price}) — me2project`
      : `Pemesanan ${title} (${price}) — me2project`;

    const body = isEn
      ? [
          `Hello me2project Team,`,
          ``,
          `I would like to order the following Value Bundle:`,
          `Package: ${title}`,
          `Price: ${price}`,
          ``,
          `Included Items:`,
          numberedList,
          ``,
          `Name: ${senderName.trim() || '-'}`,
          `Contact Email: ${senderEmail.trim() || '-'}`,
          `Custom Notes / Request: ${orderNotes.trim() || '-'}`,
          ``,
          `Thank you.`,
        ].join('\n')
      : [
          `Halo Tim me2project,`,
          ``,
          `Saya ingin memesan Paket Hemat berikut:`,
          `Paket: ${title}`,
          `Harga: ${price}`,
          ``,
          `Rincian Isi Paket:`,
          numberedList,
          ``,
          `Nama Pemesan: ${senderName.trim() || '-'}`,
          `Email Pengirim: ${senderEmail.trim() || '-'}`,
          `Catatan / Request Tambahan: ${orderNotes.trim() || '-'}`,
          ``,
          `Terima kasih.`,
        ].join('\n');

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      TARGET_ORDER_EMAIL
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const mailtoUrl = `mailto:${TARGET_ORDER_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    return { gmailUrl, mailtoUrl };
  };

  const handleSendPackageOrderEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage) return;
    const { gmailUrl } = buildOrderEmailPayload(selectedPackage);
    setPreparedGmailUrl(gmailUrl);

    const anchor = document.createElement('a');
    anchor.href = gmailUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <section
      id={sectionId}
      className="scroll-mt-20 border-b border-[#E6DEC8] bg-[#FAF6F0] py-12 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Clean Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl lg:text-4xl">
            {isEn ? 'Value Bundles' : 'Paket Hemat'}
          </h2>
        </div>

        {/* Two Persuasive Packages: 1. Paket Normal & 2. Paket Medium */}
        <div className="mt-9 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
          {PACKAGE_LIST.map((pkg) => {
            const isFeatured = pkg.id === 'sedia-paket-promo-lengkap';
            const title = isEn ? pkg.titleEn : pkg.titleId;
            const price = isEn
              ? pkg.priceAmountLabelEn
              : pkg.priceAmountLabelId;
            const items = (isEn ? pkg.listItemsEn : pkg.listItemsId) || [];

            return (
              <article
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl bg-[#F5EFE6] p-5 shadow-xs transition-colors duration-150 sm:p-7 ${
                  isFeatured
                    ? 'border-2 border-[#1B2A4A]'
                    : 'border border-[#D9CEBA] hover:border-[#B08D57]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD5C2] pb-4">
                    <div className="min-w-0 flex-1">
                      {isFeatured && (
                        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#1B2A4A]">
                          {isEn
                            ? 'Most Popular · All-In Ready'
                            : 'Paling Banyak Dipilih · Siap Hari H'}
                        </p>
                      )}
                      <h3
                        className={`${
                          isFeatured ? 'mt-1' : ''
                        } font-display text-xl font-semibold text-[#111827] sm:text-2xl`}
                      >
                        {title}
                      </h3>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <p className="font-display text-2xl font-bold text-[#1B2A4A] tabular-nums sm:text-3xl">
                        {price}
                      </p>
                    </div>
                  </div>

                  {/* Clean Vertical Numbered List (No Explanatory Paragraphs) */}
                  <ol className="mt-5 space-y-2.5">
                    {items.map((point, index) => (
                      <li
                        key={`${pkg.id}-item-${index + 1}`}
                        className="flex items-start gap-3 rounded-lg border border-[#E6DEC8] bg-[#FAF6F0] px-3.5 py-2.5 text-sm font-medium text-[#111827]"
                      >
                        <span className="min-w-[1.25rem] font-bold text-[#1B2A4A] tabular-nums">
                          {index + 1}.
                        </span>
                        <span className="leading-snug">{point}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-6 border-t border-[#DFD5C2] pt-5">
                  <button
                    type="button"
                    onClick={() => openOrderEmailModal(pkg)}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#243B63] sm:text-sm whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {isEn ? 'Order This Package' : 'Ambil Paket Ini'}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Email Order Form Modal -> undanganbymy@gmail.com */}
      {selectedPackage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="package-email-order-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4"
        >
          <div className="relative my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E6DEC8] bg-[#FAF6F0] p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E6DEC8] pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A3525]">
                  {isEn ? 'Order via Official Email' : 'Pemesanan Paket via Email'}
                </p>
                <h3
                  id="package-email-order-title"
                  className="mt-1 font-display text-xl font-semibold text-[#111827] sm:text-2xl"
                >
                  {isEn ? selectedPackage.titleEn : selectedPackage.titleId}
                </h3>
                <p className="mt-1 text-lg font-bold text-[#1B2A4A] tabular-nums">
                  {isEn
                    ? selectedPackage.priceAmountLabelEn
                    : selectedPackage.priceAmountLabelId}
                </p>
              </div>

              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={closeOrderModal}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E6DEC8] bg-[#F5EFE6] text-[#111827] hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Destination Email Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9CEBA] bg-[#F5EFE6] px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                  <Mail className="h-4 w-4 shrink-0 text-[#1B2A4A]" />
                  <div>
                    <p className="text-[11px] font-medium text-[#4A3525]">
                      {isEn ? 'Destination Email' : 'Email Tujuan Pemesanan'}
                    </p>
                    <p className="font-semibold text-[#111827]">
                      {TARGET_ORDER_EMAIL}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-white cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{isEn ? 'Copied' : 'Tersalin'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#1B2A4A]" />
                      <span>{isEn ? 'Copy Email' : 'Salin Email'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Package Summary Items */}
              <div className="rounded-xl border border-[#E6DEC8] bg-[#F5EFE6] p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A3525]">
                  {isEn ? 'Included Package Details' : 'Rincian Isi Paket'}
                </p>
                <ol className="mt-2 space-y-1.5">
                  {(
                    (isEn
                      ? selectedPackage.listItemsEn
                      : selectedPackage.listItemsId) || []
                  ).map((point, index) => (
                    <li
                      key={`email-modal-item-${index + 1}`}
                      className="flex items-start gap-2 text-xs font-medium text-[#111827]"
                    >
                      <span className="min-w-[1.15rem] font-bold text-[#1B2A4A] tabular-nums">
                        {index + 1}.
                      </span>
                      <span className="leading-snug">{point}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {preparedGmailUrl && (
                <div className="rounded-xl border border-[#1B2A4A]/30 bg-[#F5EFE6] p-3.5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B2A4A]" />
                    <div className="text-xs leading-relaxed text-[#111827]">
                      <p className="font-semibold">
                        {isEn
                          ? `Email draft prepared for ${TARGET_ORDER_EMAIL}`
                          : `Draf pemesanan siap dikirim ke ${TARGET_ORDER_EMAIL}`}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <a
                          href={preparedGmailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#1B2A4A] underline underline-offset-2"
                        >
                          <span>
                            {isEn ? 'Open Gmail Compose' : 'Buka Jendela Gmail'}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href={buildOrderEmailPayload(selectedPackage).mailtoUrl}
                          className="inline-flex items-center gap-1 font-semibold text-[#4A3525] underline underline-offset-2"
                        >
                          <span>
                            {isEn ? 'Open Email App' : 'Buka Aplikasi Email'}
                          </span>
                          <Mail className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Order Form */}
              <form onSubmit={handleSendPackageOrderEmail} className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="pkg-order-name"
                      className="block text-xs font-semibold text-[#111827]"
                    >
                      {isEn ? 'Your Name' : 'Nama Anda'}
                    </label>
                    <input
                      id="pkg-order-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder={
                        isEn ? 'e.g. Nadia Larasati' : 'Contoh: Nadia Larasati'
                      }
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[#D9CEBA] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#1B2A4A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="pkg-order-email"
                      className="block text-xs font-semibold text-[#111827]"
                    >
                      {isEn ? 'Your Email' : 'Email Anda'}
                    </label>
                    <input
                      id="pkg-order-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="nama@gmail.com"
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[#D9CEBA] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#1B2A4A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pkg-order-notes"
                    className="block text-xs font-semibold text-[#111827]"
                  >
                    {isEn
                      ? 'Additional Notes / Theme Request (Optional)'
                      : 'Catatan / Request Tema Tambahan (Opsional)'}
                  </label>
                  <textarea
                    id="pkg-order-notes"
                    rows={3}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Write your preferred theme, wedding date, or partner discount requests...'
                        : 'Tuliskan tanggal acara, pilihan tema, atau catatan pengisian paket...'
                    }
                    className="mt-1 w-full rounded-md border border-[#D9CEBA] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#1B2A4A]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E6DEC8] pt-4">
                  <button
                    type="button"
                    onClick={closeOrderModal}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#1B2A4A] bg-[#F7F2E9] px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#EFE8DA] sm:text-sm cursor-pointer"
                  >
                    {isEn ? 'Close' : 'Tutup'}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#243B63] sm:text-sm cursor-pointer"
                  >
                    <Send className="h-4 w-4 shrink-0" />
                    <span>
                      {isEn
                        ? `Send to ${TARGET_ORDER_EMAIL}`
                        : `Kirim ke ${TARGET_ORDER_EMAIL}`}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
