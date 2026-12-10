import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  FileSpreadsheet,
  Lock,
  Save,
  Sparkles,
  Unlock,
  Upload,
} from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import {
  ALL_SEDIA_AND_PROMO_SERVICES,
  downloadSediaStarterFile,
  PAKET_KOMPLIT_PARTNER_DISCOUNT_SUMMARY_EN,
  PAKET_KOMPLIT_PARTNER_DISCOUNT_SUMMARY_ID,
} from '../data/sediaServices';
import {
  PaymentMethodId,
  SediaOrder,
  SediaServiceItem,
  UserSession,
} from '../types/invitation';
import {
  getCheckoutPaymentMethods,
  getPaymentMethodById,
} from './PaymentBrandLogos';

interface SediaOrderWizardViewProps {
  currentUser: UserSession;
  preselectedService: SediaServiceItem;
  editingOrder?: SediaOrder | null;
  onSaveOrder: (order: SediaOrder) => void;
  onCancelToDashboard: () => void;
}

export const SediaOrderWizardView: React.FC<SediaOrderWizardViewProps> = ({
  currentUser,
  preselectedService,
  editingOrder = null,
  onSaveOrder,
  onCancelToDashboard,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  const [step, setStep] = useState<1 | 2 | 3>(editingOrder ? 2 : 1);
  const [selectedServiceId, setSelectedServiceId] = useState(
    editingOrder?.serviceId || preselectedService.id
  );
  const selectedService =
    ALL_SEDIA_AND_PROMO_SERVICES.find((s) => s.id === selectedServiceId) ||
    preselectedService;

  const [selectedVariant, setSelectedVariant] = useState<string>(() => {
    if (editingOrder?.selectedVariant) return editingOrder.selectedVariant;
    const firstOpt = preselectedService.variantOptions[0];
    return firstOpt ? (isEn ? firstOpt.labelEn : firstOpt.labelId) : '';
  });

  const [customerTitle, setCustomerTitle] = useState<string>(
    editingOrder?.customerTitle ||
      `${isEn ? 'Order' : 'Pesanan'} ${currentUser.fullName}`
  );
  const [notes, setNotes] = useState<string>(editingOrder?.notes || '');
  const [deliveryEmail, setDeliveryEmail] = useState<string>(
    editingOrder?.deliveryEmail || currentUser.email
  );
  const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState<string>(
    editingOrder?.uploadedPhotoPreview || ''
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    editingOrder?.paymentMethod || 'bri'
  );
  const [paymentStatus, setPaymentStatus] = useState<'Belum Dibayar' | 'Lunas'>(
    editingOrder?.paymentStatus || 'Belum Dibayar'
  );
  const [paidAt, setPaidAt] = useState<string | undefined>(editingOrder?.paidAt);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [showSavedModal, setShowSavedModal] = useState(false);

  const [orderId] = useState<string>(
    () => editingOrder?.id || `sedia-${Date.now()}`
  );
  const [orderCode] = useState<string>(
    () =>
      editingOrder?.code ||
      `SD-${Math.floor(100000 + Math.random() * 900000)}`
  );
  const [createdAt] = useState<string>(
    () =>
      editingOrder?.createdAt ||
      new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
  );

  useEffect(() => {
    const opts = selectedService.variantOptions;
    const matching = opts.find(
      (opt) => opt.labelId === selectedVariant || opt.labelEn === selectedVariant
    );
    if (!matching && opts.length > 0) {
      setSelectedVariant(isEn ? opts[0].labelEn : opts[0].labelId);
    } else if (matching) {
      const targetLabel = isEn ? matching.labelEn : matching.labelId;
      if (selectedVariant !== targetLabel) {
        setSelectedVariant(targetLabel);
      }
    }
  }, [selectedService, isEn, selectedVariant]);

  const activeVariantOption =
    selectedService.variantOptions.find(
      (opt) => opt.labelId === selectedVariant || opt.labelEn === selectedVariant
    ) || selectedService.variantOptions[0];

  const activePriceLabel = activeVariantOption
    ? isEn
      ? activeVariantOption.priceAmountEn
      : activeVariantOption.priceAmountId
    : isEn
    ? selectedService.priceAmountLabelEn
    : selectedService.priceAmountLabelId;

  const buildCurrentOrder = (
    overridePaid?: {
      status: 'Belum Dibayar' | 'Lunas';
      paidDate?: string;
    }
  ): SediaOrder => {
    const nextPayStatus = overridePaid?.status ?? paymentStatus;
    const isPaidNow = nextPayStatus === 'Lunas';
    const isPaketKomplit = selectedService.id === 'sedia-paket-promo-lengkap';
    return {
      id: orderId,
      code: orderCode,
      serviceId: selectedService.id,
      serviceTitle: isEn ? selectedService.titleEn : selectedService.titleId,
      selectedVariant,
      customerTitle:
        customerTitle.trim() ||
        (isEn ? selectedService.titleEn : selectedService.titleId),
      notes: notes.trim(),
      partnerBenefitsNote: isPaketKomplit
        ? isEn
          ? PAKET_KOMPLIT_PARTNER_DISCOUNT_SUMMARY_EN
          : PAKET_KOMPLIT_PARTNER_DISCOUNT_SUMMARY_ID
        : undefined,
      deliveryEmail: deliveryEmail.trim() || currentUser.email,
      uploadedPhotoPreview: uploadedPhotoPreview || undefined,
      priceLabel: activePriceLabel,
      status: isPaidNow ? 'Lunas & Diproses' : 'Menunggu Pembayaran',
      paymentStatus: nextPayStatus,
      paymentMethod,
      paidAt: overridePaid?.paidDate ?? paidAt,
      createdAt,
    };
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPhotoPreview(url);
  };

  const handleCopyAccount = async (accountNum: string) => {
    try {
      await navigator.clipboard.writeText(accountNum);
    } catch {
      // Safe fallback
    }
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleConfirmPay = () => {
    const paidDate = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    setPaymentStatus('Lunas');
    setPaidAt(paidDate);
    onSaveOrder(
      buildCurrentOrder({ status: 'Lunas', paidDate })
    );
  };

  const handleSaveAndFinish = () => {
    onSaveOrder(buildCurrentOrder());
    setShowSavedModal(true);
  };

  const selectedMethodObj = getPaymentMethodById(paymentMethod);
  const isPaid = paymentStatus === 'Lunas';
  const currentVariantOptions = selectedService.variantOptions;

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-8 sm:py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top Back & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancelToDashboard}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D9CEBA] bg-[#F7F2E9] px-4 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EFE8DA] sm:text-sm cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {isEn ? 'Back to Dashboard' : 'Kembali ke Dashboard'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSaveAndFinish}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#4A3525] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3A291C] sm:text-sm cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{isEn ? 'Save Order' : 'Simpan Pesanan'}</span>
          </button>
        </div>

        {/* Wizard Title & Stepper */}
        <div className="mt-6 rounded-2xl border border-[#E6DEC8] bg-[#F7F2E9] p-5 sm:p-6">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#4A3525]">
            {isEn ? 'me2project Value Bundles' : 'Paket Hemat Sedia me2project'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#111827] sm:text-3xl">
            {isEn ? selectedService.titleEn : selectedService.titleId}
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#111827] tabular-nums">
            {isEn ? 'Selected package total: ' : 'Nominal tagihan paket terpilih: '}
            <span className="font-bold text-[#1B2A4A]">{activePriceLabel}</span>
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              {
                num: 1 as const,
                label: isEn ? '1. Select Style' : '1. Pilih Layanan & Gaya',
              },
              {
                num: 2 as const,
                label: isEn ? '2. Details & Upload' : '2. Detail & Request',
              },
              {
                num: 3 as const,
                label: isEn ? '3. Checkout & Pay' : '3. Pembayaran & Unduh',
              },
            ].map((s) => {
              const active = step === s.num;
              const passed = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`flex min-h-[44px] items-center justify-center rounded-xl border px-2.5 py-2 text-center text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
                    active
                      ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                      : passed
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-[#D9CEBA] bg-[#FAF6F0] text-[#111827] hover:bg-white'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 1: SELECT SERVICE & VARIANT */}
        {step === 1 && (
          <div className="mt-6 space-y-6 rounded-2xl border border-[#E6DEC8] bg-[#F7F2E9] p-5 sm:p-7">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111827]">
                {isEn
                  ? 'Select Value Bundle & Option'
                  : 'Pilih Paket Hemat & Variasi Pilihan'}
              </h2>
              <p className="mt-1 text-sm text-[#111827]">
                {isEn
                  ? 'Confirm your chosen value bundle below and pick the format or option that fits your event.'
                  : 'Pastikan Paket Hemat yang dipilih lalu tentukan variasi tema atau format berkas yang sesuai dengan acara Anda.'}
              </p>
            </div>

            <div
              className={`grid grid-cols-1 gap-4 ${
                ALL_SEDIA_AND_PROMO_SERVICES.length > 1 ? 'sm:grid-cols-2' : ''
              }`}
            >
              {ALL_SEDIA_AND_PROMO_SERVICES.map((svc) => {
                const active = svc.id === selectedService.id;
                const title = isEn ? svc.titleEn : svc.titleId;
                const priceNote = isEn ? svc.priceNoteEn : svc.priceNoteId;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      setSelectedServiceId(svc.id);
                      const firstOpt = svc.variantOptions[0];
                      setSelectedVariant(
                        firstOpt
                          ? isEn
                            ? firstOpt.labelEn
                            : firstOpt.labelId
                          : ''
                      );
                    }}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-2 border-[#1B2A4A] bg-white shadow-sm'
                        : 'border-[#E6DEC8] bg-[#FAF6F0] hover:border-[#1B2A4A]/50'
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1B2A4A] text-white">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-semibold text-[#111827] sm:text-base">
                        {title}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#4A3525] tabular-nums">
                        {priceNote}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#E6DEC8] pt-5">
              <p className="text-sm font-semibold text-[#111827]">
                {isEn
                  ? 'Choose Package / Style Option:'
                  : 'Pilih Paket / Gaya Pilihan:'}
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5">
                {currentVariantOptions.map((opt) => {
                  const optLabel = isEn ? opt.labelEn : opt.labelId;
                  const optPrice = isEn ? opt.priceAmountEn : opt.priceAmountId;
                  const chosen =
                    selectedVariant === opt.labelId ||
                    selectedVariant === opt.labelEn;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedVariant(optLabel)}
                      className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                        chosen
                          ? 'border-2 border-[#1B2A4A] bg-white font-semibold text-[#111827]'
                          : 'border-[#D9CEBA] bg-[#FAF6F0] text-[#111827] hover:bg-white'
                      }`}
                    >
                      <span>{optLabel}</span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="rounded-md bg-[#EFE8DA] px-2.5 py-1 text-xs font-bold text-[#111827] tabular-nums">
                          {optPrice}
                        </span>
                        {chosen && (
                          <Check className="h-4 w-4 shrink-0 text-[#1B2A4A]" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {(isEn
              ? selectedService.listItemsEn
              : selectedService.listItemsId) && (
              <div className="rounded-xl border border-[#D9CEBA] bg-[#FAF6F0] p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A3525]">
                  {isEn
                    ? `${selectedService.titleEn} (${activePriceLabel}):`
                    : `Rincian Isi ${selectedService.titleId} (${activePriceLabel}):`}
                </p>
                <ol className="mt-3 space-y-2">
                  {(
                    (isEn
                      ? selectedService.listItemsEn
                      : selectedService.listItemsId) || []
                  ).map((point, index) => (
                    <li
                      key={`wizard-step1-item-${index + 1}`}
                      className="flex items-start gap-2.5 rounded-lg border border-[#E6DEC8] bg-[#F5EFE6] px-3.5 py-2 text-xs font-medium text-[#111827] sm:text-sm"
                    >
                      <span className="min-w-[1.25rem] font-bold text-[#1B2A4A] tabular-nums">
                        {index + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B2A4A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                <span>
                  {isEn ? 'Next: Fill Details' : 'Lanjut: Isi Detail & Request'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: FILL DETAILS, PHOTO UPLOAD & REQUEST */}
        {step === 2 && (
          <div className="mt-6 space-y-5 rounded-2xl border border-[#E6DEC8] bg-[#F7F2E9] p-5 sm:p-7">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111827]">
                {isEn
                  ? 'Order Details & Custom Request'
                  : 'Pengisian Detail & Catatan Request'}
              </h2>
              <p className="mt-1 text-sm text-[#111827]">
                {isEn
                  ? 'Fill in your name, upload reference photo if applicable, and include any unlimited revision requests.'
                  : 'Lengkapi nama pesanan, unggah foto bila diperlukan, dan tuliskan detail permintaan khusus Anda.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sedia-order-title"
                  className="block text-xs font-semibold tracking-wider uppercase text-[#111827]"
                >
                  {isEn ? 'Order Title / Client Name' : 'Judul Pesanan / Nama Acara'}
                </label>
                <input
                  id="sedia-order-title"
                  type="text"
                  value={customerTitle}
                  onChange={(e) => setCustomerTitle(e.target.value)}
                  placeholder={
                    isEn ? 'e.g. Rendra & Ratna' : 'Misal: Rendra & Ratna'
                  }
                  className="mt-2 min-h-[44px] w-full rounded-lg border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="sedia-delivery-email"
                  className="block text-xs font-semibold tracking-wider uppercase text-[#111827]"
                >
                  {isEn ? 'Delivery Email' : 'Email Pengiriman Hasil'}
                </label>
                <input
                  id="sedia-delivery-email"
                  type="email"
                  value={deliveryEmail}
                  onChange={(e) => setDeliveryEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-2 min-h-[44px] w-full rounded-lg border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-white"
                />
              </div>
            </div>

            {selectedService.requiresPhotoUpload && (
              <div className="rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] p-4 sm:p-5">
                <p className="text-sm font-semibold text-[#111827]">
                  {isEn
                    ? 'Upload Photo to Process (AI Retouch)'
                    : 'Unggah Foto Biasa untuk Diolah'}
                </p>
                <p className="mt-1 text-xs text-[#111827]">
                  {isEn
                    ? 'Choose a clear casual photo from your phone or computer. Faces remain natural and clear.'
                    : 'Pilih foto biasa dari HP atau laptop. Pastikan wajah terlihat cukup jelas agar hasil olahan maksimal.'}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <label className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1B2A4A] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#EFE8DA] cursor-pointer sm:text-sm">
                    <Upload className="h-4 w-4 text-[#1B2A4A]" />
                    <span>{isEn ? 'Choose Photo File' : 'Pilih Foto dari Perangkat'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>

                  {uploadedPhotoPreview && (
                    <div className="flex items-center gap-3">
                      <img
                        src={uploadedPhotoPreview}
                        alt="Pratinjau foto unggahan"
                        referrerPolicy="no-referrer"
                        className="h-16 w-14 rounded-lg border border-[#D9CEBA] object-cover object-top"
                      />
                      <span className="text-xs font-semibold text-emerald-800">
                        {isEn ? 'Photo attached cleanly' : 'Foto siap diproses'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="sedia-order-notes"
                className="block text-xs font-semibold tracking-wider uppercase text-[#111827]"
              >
                {isEn
                  ? 'Custom Notes / Invitation Theme & Photo Preferences'
                  : 'Detail Request, Tema Undangan & Catatan Foto'}
              </label>
              <textarea
                id="sedia-order-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  selectedService.id === 'sedia-paket-promo-lengkap'
                    ? isEn
                      ? 'Example: Theme preference for the 360-day digital invite, prewedding & blue background photo style, plus Planning Spreadsheets Excel preference.'
                      : 'Misal: Pilih tema undangan digital (aktif 1 tahun / 360 hari), gaya foto prewedding & background biru, serta kebutuhan Planning Spreadsheets Excel.'
                    : isEn
                    ? 'Write your custom request or revision notes here.'
                    : 'Tuliskan detail request atau catatan penyesuaian di sini.'
                }
                className="mt-2 w-full rounded-lg border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1B2A4A] bg-[#FAF6F0] px-4 py-2 text-sm font-semibold text-[#111827] hover:bg-[#EFE8DA] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{isEn ? 'Back' : 'Kembali'}</span>
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B2A4A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                <span>
                  {isEn ? 'Next: Payment & Confirmation' : 'Lanjut: Pembayaran'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CHECKOUT & PAYMENT */}
        {step === 3 && (
          <div className="mt-6 space-y-6 rounded-2xl border border-[#E6DEC8] bg-[#F7F2E9] p-5 sm:p-7">
            <div className="rounded-xl border border-[#1B2A4A]/25 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#1B2A4A]" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
                      {isEn ? 'Order Invoice & Payment' : 'Tagihan & Pembayaran Layanan'}
                    </p>
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-[#111827] tabular-nums">
                    {activePriceLabel}
                  </p>
                  <p className="mt-1 text-xs text-[#111827]">
                    {selectedService.id === 'sedia-spreadsheet-pernikahan' ||
                    selectedService.id === 'sedia-paket-promo-lengkap' ||
                    selectedService.id === 'sedia-paket-normal'
                      ? isEn
                        ? 'Format: Microsoft Excel (.xlsx) · Code: '
                        : 'Format: Microsoft Excel (.xlsx) · Kode: '
                      : isEn
                      ? 'Order Code: '
                      : 'Kode Pesanan: '}
                    <span className="font-mono font-semibold">{orderCode}</span> ·{' '}
                    {selectedVariant}
                  </p>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                    isPaid
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-amber-300 bg-amber-50 text-amber-900'
                  }`}
                >
                  {isPaid ? (
                    <>
                      <Unlock className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isEn
                          ? 'Paid · Active & Processing'
                          : 'Lunas · Aktif & Diproses'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isEn
                          ? 'Waiting for Payment'
                          : 'Menunggu Pembayaran'}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {(isEn
                ? selectedService.listItemsEn
                : selectedService.listItemsId) && (
                <div className="mt-4 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] p-4 text-xs text-[#111827]">
                  <p className="font-bold uppercase tracking-wider text-[#4A3525]">
                    {isEn
                      ? `Order Summary — ${selectedService.titleEn}`
                      : `Ringkasan Isi ${selectedService.titleId}`}
                  </p>
                  <ol className="mt-2 space-y-1.5">
                    {(
                      (isEn
                        ? selectedService.listItemsEn
                        : selectedService.listItemsId) || []
                    ).map((point, index) => (
                      <li
                        key={`wizard-step3-item-${index + 1}`}
                        className="flex items-start gap-2 font-medium"
                      >
                        <span className="min-w-[1.25rem] font-bold text-[#1B2A4A] tabular-nums">
                          {index + 1}.
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ol>
                  {notes.trim() && (
                    <p className="mt-2.5 border-t border-[#D9CEBA] pt-2 text-[#111827]">
                      <strong>
                        {isEn ? 'Your Request Notes:' : 'Catatan Request Anda:'}
                      </strong>{' '}
                      {notes.trim()}
                    </p>
                  )}
                </div>
              )}

              {!isPaid ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-[#111827] sm:text-sm">
                    <p className="font-semibold">
                      {isEn
                        ? 'Complete payment to process and download your order.'
                        : 'Selesaikan pembayaran untuk memproses pesanan dan mengaktifkan unduhan.'}
                    </p>
                    <p className="mt-1">
                      {isEn
                        ? 'Includes unlimited free revisions directly via your dashboard or email.'
                        : 'Sudah termasuk garansi revisi unlimited langsung sesuai request Anda.'}
                    </p>
                  </div>

                  {/* Payment Methods (BRI, blu, GoPay, SeaBank + USD in EN mode) */}
                  <div>
                    <p className="text-xs font-semibold text-[#111827]">
                      {isEn
                        ? 'Choose Destination Account / Payment Method (BRI, blu, GoPay, SeaBank & USD):'
                        : 'Pilih Tujuan Pembayaran Masuk (BRI, blu, GoPay, atau SeaBank):'}
                    </p>
                    <div
                      className={`mt-2.5 grid grid-cols-2 gap-2.5 ${
                        isEn ? 'sm:grid-cols-3' : 'sm:grid-cols-4'
                      }`}
                    >
                      {getCheckoutPaymentMethods(isEn).map((method) => {
                        const active = selectedMethodObj.id === method.id;
                        const LogoComp = method.Logo;
                        const methodLabel = isEn
                          ? method.labelEn || method.label
                          : method.label;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() =>
                              setPaymentMethod(method.id as PaymentMethodId)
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

                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] p-4 sm:flex-row sm:items-center">
                    <div className="space-y-1 text-xs text-[#111827]">
                      <p className="font-semibold">
                        {isEn
                          ? selectedMethodObj.labelEn || selectedMethodObj.label
                          : selectedMethodObj.label}{' '}
                        ·{' '}
                        <span className="font-bold text-[#1B2A4A]">
                          {activePriceLabel}
                        </span>
                      </p>
                      <p>
                        {isEn
                          ? selectedMethodObj.helperTextEn ||
                            selectedMethodObj.helperText
                          : selectedMethodObj.helperText}
                      </p>
                      <p>
                        {isEn
                          ? selectedMethodObj.accountLabelEn ||
                            selectedMethodObj.accountLabel
                          : selectedMethodObj.accountLabel}
                        :{' '}
                        <span className="font-mono font-bold">
                          {selectedMethodObj.accountNumber}
                        </span>{' '}
                        {selectedMethodObj.isInternational
                          ? `· ${selectedMethodObj.accountHolder}`
                          : `· a.n. ${selectedMethodObj.accountHolder}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyAccount(selectedMethodObj.accountNumber)
                      }
                      className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#1B2A4A] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#EFF4FA] cursor-pointer"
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

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={handleConfirmPay}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#4A3525] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3A291C] cursor-pointer"
                    >
                      <Unlock className="h-4 w-4 shrink-0" />
                      <span>
                        {isEn
                          ? 'Confirm Payment Settled'
                          : 'Konfirmasi Pembayaran Masuk (Lunas)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-[#F3F4F6] px-4 py-2.5 text-xs font-semibold text-[#6B7280] cursor-not-allowed sm:text-sm"
                    >
                      <Lock className="h-4 w-4 shrink-0" />
                      <span>
                        {isEn ? 'Download Locked' : 'Unduh Berkas (Terkunci)'}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-[#111827] sm:text-sm">
                    <p className="font-semibold text-emerald-900">
                      {isEn
                        ? `Paid / Settled via ${selectedMethodObj.shortName} — Your order is active!`
                        : `Pembayaran Lunas / Masuk (via ${selectedMethodObj.shortName}) — Pesanan Anda aktif dan diproses!`}
                    </p>
                    <p className="mt-1">
                      {selectedService.id === 'sedia-spreadsheet-pernikahan'
                        ? isEn
                          ? 'Your Microsoft Excel planner file is unlocked for instant download.'
                          : 'Berkas Template Planning Pernikahan format Excel siap diunduh dan dibuka langsung.'
                        : isEn
                        ? `Our team will also send final high-res files to ${deliveryEmail} with unlimited free revisions.`
                        : `Hasil resolusi penuh juga akan dikirim ke ${deliveryEmail} dengan garansi revisi unlimited.`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadSediaStarterFile(buildCurrentOrder())}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
                    >
                      {selectedService.id === 'sedia-spreadsheet-pernikahan' ||
                      selectedService.id === 'sedia-paket-promo-lengkap' ||
                      selectedService.id === 'sedia-paket-normal' ? (
                        <FileSpreadsheet className="h-4 w-4 shrink-0" />
                      ) : (
                        <Download className="h-4 w-4 shrink-0" />
                      )}
                      <span>
                        {selectedService.id === 'sedia-spreadsheet-pernikahan'
                          ? isEn
                            ? 'Download Excel File'
                            : 'Unduh File Excel'
                          : selectedService.id === 'sedia-paket-promo-lengkap' ||
                            selectedService.id === 'sedia-paket-normal'
                          ? isEn
                            ? 'Download Excel & Bundle Summary'
                            : 'Unduh File Excel & Ringkasan Paket'
                          : isEn
                          ? 'Download Order Summary'
                          : 'Unduh Ringkasan Pesanan'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveAndFinish}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#1B2A4A] bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4 text-[#1B2A4A]" />
                      <span>
                        {isEn
                          ? 'Save & View in Dashboard'
                          : 'Simpan & Lihat di Dashboard'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1B2A4A] bg-[#FAF6F0] px-4 py-2 text-sm font-semibold text-[#111827] hover:bg-[#EFE8DA] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{isEn ? 'Back to Details' : 'Kembali ke Detail'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Saved Confirmation Modal */}
      {showSavedModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E6DEC8] bg-[#FAF6F0] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-[#111827]">
              {isEn ? 'Order Saved!' : 'Pesanan Berhasil Disimpan!'}
            </h3>
            <p className="mt-2 text-sm text-[#111827]">
              {isEn
                ? 'Your Value Bundle order has been saved to your me2project Dashboard.'
                : 'Pesanan Paket Hemat Anda sudah tersimpan di Dashboard Pengelola me2project.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setShowSavedModal(false);
                onCancelToDashboard();
              }}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
            >
              {isEn ? 'Open Dashboard' : 'Buka Dashboard'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
