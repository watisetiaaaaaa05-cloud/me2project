import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Send,
  Trash2,
  Unlock,
  Upload,
  User,
} from 'lucide-react';
import { InvitationProject, PaymentMethodId } from '../types/invitation';
import {
  buildActiveInvitationUrl,
  buildWhatsAppInvitationMessage,
  buildWhatsAppShareHref,
} from '../utils/invitationProjects';
import {
  CHECKOUT_DESTINATION_METHODS,
  getCheckoutPaymentMethods,
  getPaymentMethodById,
} from './PaymentBrandLogos';

export type PaymentSlideNumber = 1 | 2 | 3;

const ALLOWED_PROOF_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_PROOF_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const isSafeProofImageSrc = (src?: string): boolean => {
  if (!src || !src.trim()) return false;
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(
    src.trim()
  );
};

const readAndOptimizeProofImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!isSafeProofImageSrc(dataUrl)) {
        reject(new Error('Format gambar tidak valid.'));
        return;
      }

      // Downscale oversized screenshots gently so localStorage stays healthy
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 960;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          if (scale >= 1 && dataUrl.length < 350_000) {
            resolve(dataUrl);
            return;
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const outputMime =
            file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          resolve(canvas.toDataURL(outputMime, 0.82));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
};

interface PaymentAndShareSlideFlowProps {
  project: InvitationProject;
  templateName: string;
  isEn: boolean;
  guestName: string;
  initialSlide?: PaymentSlideNumber;
  onGuestNameChange: (name: string) => void;
  onSelectPaymentMethod: (method: PaymentMethodId) => void;
  onUploadPaymentProof: (imageDataUrl: string, fileName: string) => void;
  onRemovePaymentProof: () => void;
  onConfirmPayment: () => void;
  onDownloadHtml: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const PaymentAndShareSlideFlow: React.FC<
  PaymentAndShareSlideFlowProps
> = ({
  project,
  templateName: _templateName,
  isEn,
  guestName,
  initialSlide,
  onGuestNameChange,
  onSelectPaymentMethod,
  onUploadPaymentProof,
  onRemovePaymentProof,
  onConfirmPayment,
  onDownloadHtml,
  secondaryActionLabel,
  onSecondaryAction,
}) => {
  const isPaid = project.paymentStatus === 'Lunas' && !project.isPrivate;
  const hasLocalProofImage = isSafeProofImageSrc(project.paymentProofImage);
  const hasValidProof =
    hasLocalProofImage ||
    Boolean(project.paymentProofVerified && project.paymentProofFileName);
  const isUnlockedForShare = isPaid && hasValidProof;

  const [activeSlide, setActiveSlide] = useState<PaymentSlideNumber>(() =>
    isUnlockedForShare ? (initialSlide ?? 2) : 1
  );
  const [proofError, setProofError] = useState('');
  const [isReadingProof, setIsReadingProof] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  // If payment gets locked (e.g., proof removed), force back to Slide 1
  useEffect(() => {
    if (!isUnlockedForShare && activeSlide !== 1) {
      setActiveSlide(1);
    }
  }, [isUnlockedForShare, activeSlide]);

  const selectedMethod = getPaymentMethodById(project.paymentMethod);
  const activeGuestUrl = buildActiveInvitationUrl(
    project.slug || 'undangan-me2project',
    guestName
  );
  const waMessage = buildWhatsAppInvitationMessage({
    title: project.title,
    eventDate: project.content.mainEvent.dayDate,
    url: activeGuestUrl,
    guestName,
    isEn,
  });

  const handleCopy = async (
    value: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Safe fallback
    }
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  const handleProofFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const extValid = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!ALLOWED_PROOF_MIME_TYPES.has(file.type) && !extValid) {
      setProofError(
        isEn
          ? 'Please upload a valid screenshot image (JPG, PNG, or WEBP).'
          : 'Harap unggah gambar screenshot berformat JPG, PNG, atau WEBP.'
      );
      return;
    }

    if (file.size > MAX_PROOF_FILE_BYTES) {
      setProofError(
        isEn
          ? 'Image file size exceeds 5 MB. Please select a smaller screenshot.'
          : 'Ukuran gambar maksimal 5 MB. Pilih file screenshot yang lebih kecil.'
      );
      return;
    }

    setProofError('');
    setIsReadingProof(true);
    try {
      const optimized = await readAndOptimizeProofImage(file);
      onUploadPaymentProof(optimized, file.name);
    } catch {
      setProofError(
        isEn
          ? 'Could not process the screenshot image. Please try another file.'
          : 'Gagal memproses gambar screenshot. Silakan pilih file gambar lain.'
      );
    } finally {
      setIsReadingProof(false);
    }
  };

  const handleAttemptGoToSlide = (targetSlide: PaymentSlideNumber) => {
    if (targetSlide === 1) {
      setProofError('');
      setActiveSlide(1);
      return;
    }

    if (!hasValidProof) {
      setProofError(
        isEn
          ? 'Upload your payment screenshot first before continuing to guest name, invitation link, and WhatsApp.'
          : 'Wajib unggah gambar screenshot bukti pembayaran terlebih dahulu sebelum lanjut ke Pengaturan Nama Tamu, Link Undangan, & Kirim WhatsApp.'
      );
      setActiveSlide(1);
      return;
    }

    if (!isPaid) {
      setProofError(
        isEn
          ? 'Click "Confirm Payment & Continue" after uploading your screenshot to unlock public invitation access.'
          : 'Klik tombol "Konfirmasi Pembayaran & Lanjut" terlebih dahulu untuk mengaktifkan link undangan publik.'
      );
      setActiveSlide(1);
      return;
    }

    setProofError('');
    setActiveSlide(targetSlide);
  };

  const handleConfirmAndContinue = () => {
    if (!hasValidProof) {
      setProofError(
        isEn
          ? 'Required: Please upload a screenshot of your transfer receipt (JPG/PNG/WEBP) before confirming.'
          : 'Wajib diisi: Unggah gambar screenshot bukti transfer (JPG/PNG/WEBP) terlebih dahulu sebelum konfirmasi pembayaran.'
      );
      return;
    }
    setProofError('');
    onConfirmPayment();
    setActiveSlide(2);
  };

  const slides: {
    num: PaymentSlideNumber;
    shortTitle: string;
    fullTitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      num: 1,
      shortTitle: isEn ? '1. Payment & Proof' : '1. Pembayaran & Bukti',
      fullTitle: isEn
        ? 'Step 1 — Payment & Transfer Screenshot'
        : 'Langkah 1 — Pembayaran & Bukti Screenshot',
      icon: CreditCard,
    },
    {
      num: 2,
      shortTitle: isEn ? '2. Guest & Message' : '2. Nama Tamu & Ucapan',
      fullTitle: isEn
        ? 'Step 2 — Guest Name & Greeting Text'
        : 'Langkah 2 — Atur Nama Tamu & Ucapan',
      icon: User,
    },
    {
      num: 3,
      shortTitle: isEn ? '3. Active Link & WA' : '3. Link & Kirim WA',
      fullTitle: isEn
        ? 'Step 3 — Active Link & Send to WhatsApp'
        : 'Langkah 3 — Link Undangan Aktif & Kirim ke WA',
      icon: Send,
    },
  ];

  return (
    <div className="rounded-xl border border-[#1B2A4A]/25 bg-white p-5 sm:p-6">
      {/* Header Billing + Public Status */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-[#1B2A4A]" />
            <p className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
              {isEn
                ? 'Invitation Billing & Sending Flow'
                : 'Tagihan & Alur Kirim Undangan'}
            </p>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 font-display tabular-nums">
            <span className="text-base font-medium text-[#64748B] line-through">
              {isEn ? '$5.99' : 'Rp 59.000'}
            </span>
            <span className="text-2xl font-bold text-[#111111]">
              {isEn ? '$2.59' : 'Rp 25.999'}
            </span>
            <span className="text-sm font-medium text-[#1A1A1A]">
              {isEn
                ? '(All-In · Active 1 Year / 360 Days)'
                : '(All-In · Aktif 1 Tahun / 360 Hari)'}
            </span>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold ${
            isUnlockedForShare
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-amber-300 bg-amber-50 text-amber-900'
          }`}
        >
          {isUnlockedForShare ? (
            <>
              <Unlock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isEn
                  ? '🌐 Public (No Private) — Active 1 Year (360 Days)'
                  : '🌐 Publik (No Private) — Aktif 1 Tahun (360 Hari)'}
              </span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isEn
                  ? '🔒 Private (Inactive)'
                  : '🔒 Private (Belum Aktif)'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 3-Slide Stepper Header */}
      <div
        role="tablist"
        aria-label={isEn ? 'Checkout & sharing steps' : 'Tahapan pembayaran dan kirim undangan'}
        className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {slides.map((s) => {
          const Icon = s.icon;
          const isCurrent = activeSlide === s.num;
          const isLocked = s.num > 1 && !isUnlockedForShare;
          const isCompleted =
            (s.num === 1 && isUnlockedForShare) ||
            (s.num === 2 && isUnlockedForShare && activeSlide === 3);

          return (
            <button
              key={s.num}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => handleAttemptGoToSlide(s.num)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                isCurrent
                  ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white shadow-xs cursor-pointer'
                  : isLocked
                  ? 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed'
                  : isCompleted
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100/70 cursor-pointer'
                  : 'border-[#E2E8F0] bg-[#FAF9F6] text-[#1E293B] hover:border-[#1B2A4A]/50 cursor-pointer'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{s.shortTitle}</span>
              </span>
              {isLocked ? (
                <Lock className="h-3 w-3 shrink-0" />
              ) : isCompleted ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* SLIDE 1: PEMBAYARAN & WAJIB UPLOAD GAMBAR SCREENSHOT */}
      {activeSlide === 1 && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
            <h4 className="font-display text-base font-semibold text-[#111827] sm:text-lg">
              {slides[0].fullTitle}
            </h4>
            <span className="text-[11px] font-semibold text-[#64748B]">
              {isEn ? 'Slide 1 of 3' : 'Tahap 1 dari 3'}
            </span>
          </div>

          {isUnlockedForShare ? (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs leading-relaxed text-[#111827] sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  <span>
                    {isEn
                      ? 'Payment Completed (Selesai Terbayarkan)'
                      : 'Selesai Terbayarkan · Status Publik Aktif'}
                  </span>
                </p>
                <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                  {isEn
                    ? `Settled via ${selectedMethod.shortName}`
                    : `Lunas · via ${selectedMethod.shortName}`}
                </span>
              </div>
              <p className="mt-1.5 text-[#0F172A]">
                {isEn
                  ? `Your $2.59 payment via ${selectedMethod.shortName} and transfer screenshot have been verified. Proceed to Slide 2 to set the guest name and message.`
                  : `Pembayaran Rp 25.999 via ${selectedMethod.shortName} dan bukti screenshot telah terverifikasi. Lanjut ke Langkah 2 untuk mengatur nama tamu & ucapan.`}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50/75 p-3.5 text-xs leading-relaxed text-[#111827]">
              <p className="font-semibold">
                {isPaid && !hasValidProof
                  ? isEn
                    ? 'Screenshot Proof Required Before Sharing'
                    : 'Bukti Screenshot Pembayaran Diperlukan'
                  : isEn
                  ? 'Invitation defaults to 🔒 Private (Inactive).'
                  : 'Undangan saat ini berstatus 🔒 Private (Belum Aktif).'}
              </p>
              <p className="mt-1 text-[#0F172A]">
                {isEn
                  ? 'Select a destination account below, transfer $2.59, and upload your transfer receipt screenshot (JPG/PNG/WEBP) before unlocking Link & WhatsApp.'
                  : 'Pilih rekening/e-wallet tujuan di bawah, lakukan transfer Rp 25.999, lalu wajib unggah gambar screenshot bukti transfer sebelum membuka tahap Link & WhatsApp.'}
              </p>
            </div>
          )}

          {/* Pilihan Logo & Nomor Rekening Resmi */}
          <div>
            <p className="text-xs font-semibold text-[#111827]">
              {isEn
                ? '1. Select Payment Destination (BRI, SeaBank, blu, GoPay & USD):'
                : '1. Pilih Tujuan Pembayaran Masuk (BRI, SeaBank, blu, GoPay):'}
            </p>
            <div
              className={`mt-2 grid grid-cols-2 gap-2.5 ${
                isEn ? 'sm:grid-cols-3' : 'sm:grid-cols-4'
              }`}
            >
              {getCheckoutPaymentMethods(isEn).map((method) => {
                const active = selectedMethod.id === method.id;
                const LogoComp = method.Logo;
                const methodLabel = isEn
                  ? method.labelEn || method.label
                  : method.label;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() =>
                      onSelectPaymentMethod(method.id as PaymentMethodId)
                    }
                    title={methodLabel}
                    className={`flex h-14 items-center justify-center rounded-2xl px-2.5 py-2 transition-all duration-150 cursor-pointer ${
                      active
                        ? 'border-2 border-[#1B2A4A] bg-white shadow-[0_6px_18px_rgba(27,42,74,0.14)] ring-2 ring-[#1B2A4A]/15'
                        : 'border border-[#EDE6D8] bg-white shadow-[0_4px_12px_rgba(15,23,42,0.05)] hover:-translate-y-0.5 hover:border-[#1B2A4A]/50'
                    }`}
                  >
                    <LogoComp />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ringkasan 4 Tujuan Resmi + Salin Nomor Terpilih */}
          <div className="rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] p-4 space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CHECKOUT_DESTINATION_METHODS.map((dest) => {
                const isActiveDest = selectedMethod.id === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => onSelectPaymentMethod(dest.id)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      isActiveDest
                        ? 'border-2 border-[#1B2A4A] bg-white'
                        : 'border-[#D9CEBA] bg-white/85 hover:border-[#1B2A4A]/50'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-[#111827]">{dest.shortName}</p>
                      <p className="font-mono text-xs font-semibold text-[#1B2A4A]">
                        {dest.accountNumber}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#475569]">
                      {isActiveDest
                        ? isEn
                          ? 'Selected'
                          : 'Dipilih'
                        : isEn
                        ? 'Select'
                        : 'Pilih'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#D9CEBA] bg-white p-3.5 sm:flex-row sm:items-center">
              <div className="space-y-0.5 text-xs text-[#111827]">
                <p className="font-semibold">
                  {isEn
                    ? selectedMethod.labelEn || selectedMethod.label
                    : selectedMethod.label}
                </p>
                <p>
                  {isEn
                    ? selectedMethod.accountLabelEn ||
                      selectedMethod.accountLabel
                    : selectedMethod.accountLabel}
                  :{' '}
                  <span className="font-mono font-bold text-[#1B2A4A]">
                    {selectedMethod.accountNumber}
                  </span>{' '}
                  {selectedMethod.isInternational
                    ? `· ${selectedMethod.accountHolder}`
                    : `· a.n. ${selectedMethod.accountHolder}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    selectedMethod.accountNumber,
                    setCopiedAccount
                  )
                }
                className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#1B2A4A] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#EFF4FA] cursor-pointer"
              >
                {copiedAccount ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    <span>{isEn ? 'Copied' : 'Tersalin'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#1B2A4A]" />
                    <span>{isEn ? 'Copy Number' : 'Salin Nomor'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* WAJIB UPLOAD GAMBAR SCREENSHOT BUKTI PEMBAYARAN */}
          <div
            className={`rounded-xl border-2 p-4 transition-colors ${
              proofError
                ? 'border-rose-400 bg-rose-50/70'
                : hasValidProof
                ? 'border-emerald-300 bg-emerald-50/50'
                : 'border-dashed border-[#1B2A4A]/45 bg-[#FAF9F6]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#111827]">
                {isEn
                  ? '2. Upload Payment Screenshot (Required · JPG/PNG/WEBP)'
                  : '2. Upload Bukti Pembayaran — Gambar Screenshot (Wajib)'}
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  hasValidProof
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {hasValidProof
                  ? isEn
                    ? 'Screenshot Attached'
                    : 'Screenshot Terlampir'
                  : isEn
                  ? 'Required to Unlock Next Step'
                  : 'Wajib Diunggah Sebelum Lanjut'}
              </span>
            </div>

            {hasValidProof ? (
              <div className="mt-3 flex flex-col gap-3 rounded-lg border border-emerald-200 bg-white p-3 sm:flex-row sm:items-center">
                {hasLocalProofImage ? (
                  <a
                    href={project.paymentProofImage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#CBD5E1] bg-[#FAF9F6]"
                    title={isEn ? 'View screenshot' : 'Lihat gambar screenshot'}
                  >
                    <img
                      src={project.paymentProofImage}
                      alt={
                        isEn
                          ? 'Uploaded payment proof screenshot'
                          : 'Thumbnail bukti screenshot pembayaran'
                      }
                      className="h-full w-full object-cover"
                    />
                  </a>
                ) : (
                  <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800">
                    <CheckCircle2 className="h-7 w-7" />
                    <span className="mt-1 text-[10px] font-semibold">
                      {isEn ? 'Verified' : 'Terverifikasi'}
                    </span>
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1 text-xs">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {isEn
                        ? 'Payment screenshot verified & attached'
                        : 'Gambar screenshot bukti transfer sudah dilampirkan'}
                    </span>
                  </p>
                  <p className="truncate font-mono text-[11px] text-[#475569]">
                    {project.paymentProofFileName || 'bukti-transfer.png'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <label className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3 py-1 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Replace Image' : 'Ganti Screenshot'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleProofFileSelected(e)}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={onRemovePaymentProof}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Remove' : 'Hapus'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-white px-4 py-5 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF4FA] text-[#1B2A4A]">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <p className="mt-2 text-xs font-medium text-[#111827]">
                  {isEn
                    ? 'Attach your transfer screenshot (BRI / SeaBank / blu / GoPay / USD) in JPG, PNG, or WEBP format.'
                    : 'Unggah foto/gambar screenshot bukti transfer Anda (format JPG, PNG, atau WEBP, maks. 5 MB).'}
                </p>
                <label className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#243B63] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {isReadingProof
                      ? isEn
                        ? 'Processing image...'
                        : 'Memproses gambar...'
                      : isEn
                      ? 'Choose Screenshot Image'
                      : 'Pilih Gambar Screenshot Bukti Bayar'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleProofFileSelected(e)}
                    className="sr-only"
                  />
                </label>
              </div>
            )}

            {proofError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-100/80 px-3 py-2 text-xs font-semibold text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                <span>{proofError}</span>
              </div>
            )}
          </div>

          {/* Slide 1 Action Footer */}
          <div className="flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:items-center sm:justify-between">
            {onSecondaryAction && secondaryActionLabel ? (
              <button
                type="button"
                onClick={onSecondaryAction}
                className="min-h-[42px] rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#FAF9F6] cursor-pointer"
              >
                {secondaryActionLabel}
              </button>
            ) : (
              <span className="text-xs text-[#475569]">
                {hasValidProof
                  ? isEn
                    ? 'Screenshot ready. Proceed to next step.'
                    : 'Bukti screenshot siap. Lanjutkan ke langkah berikutnya.'
                  : isEn
                  ? 'Upload screenshot first to unlock Step 2 & 3.'
                  : 'Unggah screenshot terlebih dahulu untuk membuka Tahap 2 & 3.'}
              </span>
            )}

            {isUnlockedForShare ? (
              <button
                type="button"
                onClick={() => handleAttemptGoToSlide(2)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#243B63] sm:text-sm cursor-pointer"
              >
                <span>
                  {isEn
                    ? 'Next: Set Guest Name & Greeting'
                    : 'Selanjutnya: Atur Nama Tamu & Ucapan'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirmAndContinue}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  hasValidProof
                    ? 'bg-[#4A3525] text-white hover:bg-[#3A291C] cursor-pointer'
                    : 'border border-[#CBD5E1] bg-[#E2E8F0] text-[#475569] hover:bg-[#CBD5E1] cursor-pointer'
                }`}
              >
                {hasValidProof ? (
                  <Unlock className="h-4 w-4 shrink-0" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {hasValidProof
                    ? isEn
                      ? 'Confirm Payment & Continue'
                      : 'Konfirmasi Pembayaran & Lanjut'
                    : isEn
                    ? 'Upload Screenshot First to Continue'
                    : 'Unggah Screenshot Dulu untuk Lanjut'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* SLIDE 2: ATUR NAMA TAMU & UCAPAN */}
      {activeSlide === 2 && isUnlockedForShare && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
            <h4 className="font-display text-base font-semibold text-[#111827] sm:text-lg">
              {slides[1].fullTitle}
            </h4>
            <span className="text-[11px] font-semibold text-[#64748B]">
              {isEn ? 'Slide 2 of 3' : 'Tahap 2 dari 3'}
            </span>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {isEn
                  ? 'Guest Name (example: Rere or Gina)'
                  : 'Ubah Nama Tamu Tujuan (contoh: Rere atau Gina)'}
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => onGuestNameChange(e.target.value)}
                placeholder="Contoh: Rere"
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-semibold text-[#111827] outline-none focus:border-[#1B2A4A]"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#64748B]">
                  {isEn ? 'Quick example:' : 'Contoh cepat:'}
                </span>
                {['Rere', 'Gina', 'Nadia & Partner'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => onGuestNameChange(sample)}
                    className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      guestName.trim() === sample
                        ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#1B2A4A]'
                    }`}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                  <MessageSquare className="h-3.5 w-3.5 text-[#1B2A4A]" />
                  <span>
                    {isEn
                      ? 'Greeting Message Preview (Text First, Link at Bottom)'
                      : 'Susunan Teks Ucapan Undangan (Ucapan di Atas, Link di Bawah)'}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => void handleCopy(waMessage, setCopiedWa)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B2A4A] hover:underline cursor-pointer"
                >
                  {copiedWa ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{isEn ? 'Copied' : 'Tersalin'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Copy Text' : 'Salin Teks'}</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={7}
                readOnly
                value={waMessage}
                className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white p-3 text-xs leading-relaxed text-[#111827] outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={() => setActiveSlide(1)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] sm:text-sm cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isEn ? 'Previous: Payment' : 'Sebelumnya'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAttemptGoToSlide(3)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#243B63] sm:text-sm cursor-pointer"
            >
              <span>
                {isEn
                  ? 'Next: Active Link & Send WA'
                  : 'Selanjutnya: Link Aktif & Kirim WA'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* SLIDE 3: LINK UNDANGAN AKTIF & KIRIM KE WHATSAPP */}
      {activeSlide === 3 && isUnlockedForShare && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
            <h4 className="font-display text-base font-semibold text-[#111827] sm:text-lg">
              {slides[2].fullTitle}
            </h4>
            <span className="text-[11px] font-semibold text-[#64748B]">
              {isEn ? 'Slide 3 of 3' : 'Tahap 3 dari 3'}
            </span>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-[#FAF9F6] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs">
              <span>
                {isEn ? 'Guest name on cover:' : 'Nama tamu pada undangan:'}{' '}
                <strong className="text-[#1B2A4A]">
                  {guestName.trim() || (isEn ? 'Valued Guest' : 'Rere')}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveSlide(2)}
                className="font-semibold text-[#1B2A4A] underline hover:opacity-80 cursor-pointer"
              >
                {isEn ? 'Edit Guest Name' : 'Ubah Nama Tamu'}
              </button>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                {isEn ? 'Active Full-Design Invitation Link' : 'Link Undangan Aktif'}
              </p>
              <p className="mt-1 break-all font-mono text-xs font-semibold text-[#1B2A4A]">
                {activeGuestUrl}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy(activeGuestUrl, setCopiedLink)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{isEn ? 'Link Copied' : 'Link Tersalin'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Copy Link' : 'Salin Link'}</span>
                    </>
                  )}
                </button>
                <a
                  href={activeGuestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-[#EFF4FA] px-3.5 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#E2EAF5]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>
                    {isEn
                      ? 'Open Invitation (Full Design)'
                      : 'Buka Undangan (Desain Lengkap)'}
                  </span>
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={buildWhatsAppShareHref(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 sm:text-sm"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>
                  {isEn ? 'Send to WhatsApp' : 'Kirim ke WhatsApp'}
                </span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopy(waMessage, setCopiedWa)}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-4 py-2.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] sm:text-sm cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>
                  {copiedWa
                    ? isEn
                      ? 'Message Copied!'
                      : 'Pesan Tersalin!'
                    : isEn
                    ? 'Copy Message'
                    : 'Salin Pesan'}
                </span>
              </button>
              <button
                type="button"
                onClick={onDownloadHtml}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-md bg-[#1B2A4A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#243B63] sm:text-sm cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isEn ? 'Download (.HTML)' : 'Unduh (.HTML)'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={() => setActiveSlide(2)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] sm:text-sm cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isEn ? 'Previous: Guest & Greeting' : 'Sebelumnya'}</span>
            </button>
            {onSecondaryAction && secondaryActionLabel && (
              <button
                type="button"
                onClick={onSecondaryAction}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-[#4A3525] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3A291C] sm:text-sm cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{secondaryActionLabel}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
