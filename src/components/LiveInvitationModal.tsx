import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Gift,
  Globe,
  Lock,
  MapPin,
  Monitor,
  Music,
  Pause,
  Play,
  Send,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import { INVITATION_TEMPLATES } from '../data/templates';
import { InvitationProject, RsvpEntry } from '../types/invitation';
import {
  DEFAULT_YOUTUBE_MUSIC_URL,
  extractYouTubeVideoId,
  GentleInvitationMusicPlayer,
  isDirectAudioUrl,
} from '../utils/ambientMusic';
import { YouTubeBackgroundAudio } from './YouTubeBackgroundAudio';
import { normalizeExternalUrl } from '../utils/countdown';
import {
  buildActiveInvitationUrl,
  buildWhatsAppInvitationMessage,
  buildWhatsAppShareHref,
  downloadInvitationHtml,
  parseBracketCopyTokens,
  projectToFormData,
} from '../utils/invitationProjects';
import {
  CHECKOUT_DESTINATION_METHODS,
  getPaymentMethodById,
} from './PaymentBrandLogos';
import { MobileInvitationPreview } from './MobileInvitationPreview';
import { isSafeProofImageSrc } from './PaymentAndShareSlideFlow';

interface LiveInvitationModalProps {
  project: InvitationProject | null;
  onClose: () => void;
  onAddRsvp?: (projectId: string, entry: RsvpEntry) => void;
  onOpenCheckout?: (project: InvitationProject) => void;
}

export const LiveInvitationModal: React.FC<LiveInvitationModalProps> = ({
  project,
  onClose,
  onAddRsvp,
  onOpenCheckout,
}) => {
  const { lang } = useSiteLanguage();
  const uiIsEn = lang === 'en';
  const [wideView, setWideView] = useState(false);
  const [previewDraftAsOwner, setPreviewDraftAsOwner] = useState(false);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [targetGuestName, setTargetGuestName] = useState('Rere');
  const [guestName, setGuestName] = useState('');
  const [guestStatus, setGuestStatus] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [guestMessage, setGuestMessage] = useState('');

  const synthRef = useRef<GentleInvitationMusicPlayer | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    synthRef.current = new GentleInvitationMusicPlayer();
    return () => {
      synthRef.current?.dispose();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    setMusicPlaying(false);
    setPreviewDraftAsOwner(false);
    synthRef.current?.stop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [project?.id]);

  if (!project) return null;

  const hasValidProof =
    isSafeProofImageSrc(project.paymentProofImage) ||
    Boolean(project.paymentProofVerified && project.paymentProofFileName);
  const isPaid =
    project.paymentStatus === 'Lunas' && !project.isPrivate && hasValidProof;
  const template =
    INVITATION_TEMPLATES.find((t) => t.id === project.templateId) ||
    INVITATION_TEMPLATES[0];
  const formData = projectToFormData(project, targetGuestName);
  const isEn = project.settings.language === 'English';
  const selectedPayMethod = getPaymentMethodById(project.paymentMethod);
  const activeInvitationUrl = buildActiveInvitationUrl(
    project.slug,
    targetGuestName
  );
  const waShareMessage = buildWhatsAppInvitationMessage({
    title: project.title,
    eventDate: project.content.mainEvent.dayDate,
    url: activeInvitationUrl,
    guestName: targetGuestName,
    isEn,
  });

  const handleCopyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Safe fallback
    }
    setCopiedValue(value);
    setTimeout(() => setCopiedValue(null), 2000);
  };

  const effectiveMusicUrl =
    project.settings.backsoundUrl !== undefined
      ? project.settings.backsoundUrl.trim()
      : DEFAULT_YOUTUBE_MUSIC_URL;
  const ytVideoId = extractYouTubeVideoId(effectiveMusicUrl);

  const handleToggleMusic = () => {
    if (musicPlaying) {
      synthRef.current?.stop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setMusicPlaying(false);
      return;
    }

    if (ytVideoId) {
      synthRef.current?.stop();
      audioRef.current?.pause();
      setMusicPlaying(true);
      return;
    }

    if (isDirectAudioUrl(effectiveMusicUrl)) {
      try {
        const audio = new Audio(effectiveMusicUrl);
        audio.loop = true;
        audioRef.current = audio;
        void audio.play().catch(() => {
          synthRef.current?.start();
        });
        setMusicPlaying(true);
        return;
      } catch {
        // Fallback below
      }
    }

    if (synthRef.current) {
      const targetPreset = project.settings.backsoundPresetIndex || 0;
      synthRef.current.setTrackIndex(targetPreset);
      setMusicPlaying(synthRef.current.start());
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const entry: RsvpEntry = {
      id: `live-rsvp-${Date.now()}`,
      guestName: guestName.trim(),
      status: guestStatus,
      guestCount: guestStatus === 'Hadir' ? guestCount : 0,
      message:
        guestMessage.trim() ||
        (isEn
          ? 'Wishing you a wonderful and blessed celebration!'
          : 'Turut berbahagia dan mendoakan kelancaran acara.'),
      submittedAt: 'Baru saja',
    };
    onAddRsvp?.(project.id, entry);
    setGuestName('');
    setGuestMessage('');
  };

  const firstPerson = project.content.swapCouplePosition
    ? project.content.bride
    : project.content.groom;
  const secondPerson = project.content.swapCouplePosition
    ? project.content.groom
    : project.content.bride;

  const renderBracketContent = (raw: string) => {
    const lines = raw.split('\n').filter((l) => l.trim().length > 0);
    return (
      <div className="space-y-2">
        {lines.map((line, lineIdx) => {
          const tokens = parseBracketCopyTokens(line);
          return (
            <div
              key={lineIdx}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1E293B]"
            >
              <div className="leading-relaxed">
                {tokens.map((tok, idx) =>
                  tok.type === 'copy' ? (
                    <span
                      key={idx}
                      className="mx-0.5 font-mono font-semibold text-[#1B2A4A]"
                    >
                      {tok.value}
                    </span>
                  ) : (
                    <span key={idx}>{tok.value}</span>
                  )
                )}
              </div>
              {tokens
                .filter((t) => t.type === 'copy')
                .map((copyTok, cIdx) => (
                  <button
                    key={cIdx}
                    type="button"
                    onClick={() => handleCopyText(copyTok.value)}
                    className="inline-flex items-center gap-1 rounded border border-[#1B2A4A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                  >
                    {copiedValue === copyTok.value ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-700" />
                        <span>{isEn ? 'Copied' : 'Tersalin'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>{isEn ? 'Copy' : 'Salin'}</span>
                      </>
                    )}
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-invitation-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4"
    >
      <div
        className={`relative my-auto w-full rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6] p-5 shadow-2xl transition-all duration-200 sm:p-6 ${
          wideView ? 'max-w-5xl' : 'max-w-4xl'
        }`}
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#8E6E3D]">
                {isEn ? 'Live Invitation' : 'Undangan Live'} · {project.wizardCategory} ·{' '}
                {project.code}
              </p>
              {isPaid && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <Check className="h-3 w-3" />
                  <span>
                    {uiIsEn
                      ? `Paid / Settled · via ${selectedPayMethod.shortName}`
                      : `Lunas / Masuk · via ${selectedPayMethod.shortName}`}
                  </span>
                </span>
              )}
            </div>
            <h3
              id="live-invitation-modal-title"
              className="mt-0.5 truncate font-display text-xl font-semibold text-[#1B2A4A] sm:text-2xl"
            >
              {project.title}
            </h3>
            <p className="truncate font-mono text-xs text-[#475569]">
              {activeInvitationUrl}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isPaid}
              title={
                isPaid
                  ? uiIsEn
                    ? 'Download invitation file'
                    : 'Unduh berkas undangan'
                  : uiIsEn
                  ? 'Locked — upload payment screenshot & complete $2.59 payment first'
                  : 'Terkunci — unggah screenshot bukti pembayaran & selesaikan Rp 25.999 terlebih dahulu'
              }
              onClick={() => void downloadInvitationHtml(project, template.name)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                isPaid
                  ? 'border border-[#1B2A4A] bg-white text-[#111111] hover:bg-[#EFF4FA] cursor-pointer'
                  : 'border border-[#D1D5DB] bg-[#F3F4F6] text-[#6B7280] cursor-not-allowed'
              }`}
            >
              {isPaid ? (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Download' : 'Unduh'}</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Private (Locked)' : 'Private (Terkunci)'}</span>
                </>
              )}
            </button>

            <YouTubeBackgroundAudio
              url={effectiveMusicUrl}
              isPlaying={musicPlaying}
            />
            {project.settings.backsoundEnabled && (
              <button
                type="button"
                onClick={handleToggleMusic}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#4A3525] bg-[#4A3525] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3A291C] cursor-pointer"
              >
                {musicPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Pause Music' : 'Jeda Musik'}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Play Music' : 'Putar Musik'}</span>
                  </>
                )}
              </button>
            )}

            <div
              role="group"
              aria-label="Ukuran layar pratinjau"
              className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-white p-0.5"
            >
              <button
                type="button"
                onClick={() => setWideView(false)}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  !wideView
                    ? 'bg-[#1B2A4A] text-white'
                    : 'text-[#475569] hover:text-[#1B2A4A]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>HP</span>
              </button>
              <button
                type="button"
                onClick={() => setWideView(true)}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  wideView
                    ? 'bg-[#1B2A4A] text-white'
                    : 'text-[#475569] hover:text-[#1B2A4A]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Desktop</span>
              </button>
            </div>

            <button
              type="button"
              aria-label="Tutup undangan"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#1E293B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Conditional Content: Private Lock Screen vs Unlocked Public Invitation */}
        {!isPaid && !previewDraftAsOwner ? (
          <div className="mt-6 rounded-2xl border border-amber-300 bg-white p-6 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-900">
              <Lock className="h-7 w-7" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#4A3525]">
              {uiIsEn ? '🔒 Private (Inactive)' : '🔒 Private (Belum Aktif)'}
            </p>
            <h4 className="mt-1.5 font-display text-2xl font-semibold text-[#111827]">
              {uiIsEn
                ? 'This Invitation Is Currently Private'
                : 'Undangan Ini Masih Berstatus Private'}
            </h4>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#0F172A]">
              {uiIsEn ? 'Link ' : 'Tautan '}
              <span className="font-mono font-semibold text-[#111827] break-all">
                {activeInvitationUrl}
              </span>{' '}
              {uiIsEn ? 'is awaiting payment of ' : 'sedang menunggu penyelesaian pembayaran '}
              <span className="inline-flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                <span className="text-xs font-normal text-[#64748B] line-through">
                  {uiIsEn ? '$5.99' : 'Rp 59.000'}
                </span>
                <strong className="font-bold text-[#111827]">
                  {uiIsEn ? '$2.59 (All-In)' : 'Rp 25.999 (All-In)'}
                </strong>
              </span>
              {uiIsEn
                ? '. Upload your transfer screenshot and complete payment to unlock public access for 1 year (360 days) and activate the invitation download button.'
                : '. Unggah gambar screenshot bukti transfer dan selesaikan pembayaran untuk membuka akses publik selama 1 tahun (360 hari) serta mengaktifkan tombol unduh undangan.'}
            </p>

            <div className="mx-auto mt-5 max-w-md rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-left">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#111827]">
                  {uiIsEn
                    ? selectedPayMethod.labelEn || selectedPayMethod.label
                    : selectedPayMethod.label}
                </p>
                <span className="inline-flex items-baseline gap-x-1.5 font-mono text-xs tabular-nums">
                  <span className="text-[#64748B] line-through">
                    {uiIsEn ? '$5.99' : 'Rp 59.000'}
                  </span>
                  <span className="font-bold text-[#1B2A4A]">
                    {uiIsEn ? '$2.59' : 'Rp 25.999'}
                  </span>
                </span>
              </div>
              <p className="mt-1 text-xs text-[#475569]">
                {uiIsEn
                  ? selectedPayMethod.helperTextEn || selectedPayMethod.helperText
                  : selectedPayMethod.helperText}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
                <div>
                  <p className="text-[11px] text-[#64748B]">
                    {uiIsEn
                      ? selectedPayMethod.accountLabelEn || selectedPayMethod.accountLabel
                      : selectedPayMethod.accountLabel}
                  </p>
                  <p className="font-mono text-sm font-bold text-[#111827]">
                    {selectedPayMethod.accountNumber}
                  </p>
                  <p className="text-[11px] text-[#475569]">
                    {selectedPayMethod.isInternational
                      ? selectedPayMethod.accountHolder
                      : `a.n. ${selectedPayMethod.accountHolder}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyText(selectedPayMethod.accountNumber)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#1B2A4A] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#EFF4FA] cursor-pointer"
                >
                  {copiedValue === selectedPayMethod.accountNumber ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{uiIsEn ? 'Copied' : 'Tersalin'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{uiIsEn ? 'Copy Number' : 'Salin Nomor'}</span>
                    </>
                  )}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px]">
                {CHECKOUT_DESTINATION_METHODS.map((dest) => (
                  <div
                    key={dest.id}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5"
                  >
                    <span className="font-bold text-[#111827]">
                      {dest.shortName}:{' '}
                    </span>
                    <span className="font-mono font-semibold text-[#1B2A4A]">
                      {dest.accountNumber}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {onOpenCheckout && (
                <button
                  type="button"
                  onClick={() => onOpenCheckout(project)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                >
                  <span>
                    {uiIsEn
                      ? 'Complete Payment ($2.59)'
                      : 'Selesaikan Pembayaran Rp 25.999'}
                  </span>
                </button>
              )}

              <button
                type="button"
                disabled
                title={
                  uiIsEn
                    ? 'Complete $2.59 payment to unlock public access & downloads'
                    : 'Selesaikan pembayaran Rp 25.999 untuk membuka akses publik & unduh undangan'
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#D1D5DB] bg-[#F3F4F6] px-4 py-2.5 text-sm font-semibold text-[#6B7280] cursor-not-allowed"
              >
                <Lock className="h-4 w-4" />
                <span>
                  {uiIsEn
                    ? 'Download Invitation (Locked)'
                    : 'Unduh Undangan (Terkunci)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewDraftAsOwner(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#111827] hover:bg-[#FAF9F6] cursor-pointer"
              >
                {uiIsEn ? 'Preview Owner Draft' : 'Lihat Pratinjau Draf Pemilik'}
              </button>
            </div>
          </div>
        ) : (
          <>
            {!isPaid && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-[#111827]">
                <span>
                  {uiIsEn ? (
                    <>
                      <strong>Owner Draft Mode:</strong> Public guests will see
                      the <strong>Private (Inactive)</strong> screen until the
                      $2.59 payment is completed.
                    </>
                  ) : (
                    <>
                      <strong>Mode Draf Pemilik:</strong> Tamu umum tetap
                      melihat layar <strong>Private (Belum Aktif)</strong>{' '}
                      sebelum pembayaran Rp 25.999 diselesaikan.
                    </>
                  )}
                </span>
                {onOpenCheckout && (
                  <button
                    type="button"
                    onClick={() => onOpenCheckout(project)}
                    className="rounded bg-[#1B2A4A] px-3 py-1 font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                  >
                    {uiIsEn ? 'Pay Now' : 'Bayar Sekarang'}
                  </button>
                )}
              </div>
            )}

            {/* Interactive Guest Name Customizer & WhatsApp Share Bar */}
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                  {uiIsEn
                    ? 'Edit Guest Name on Cover (e.g. Rere)'
                    : 'Ubah Nama Tamu di Undangan (cth: Rere)'}
                </label>
                <input
                  type="text"
                  value={targetGuestName}
                  onChange={(e) => setTargetGuestName(e.target.value)}
                  placeholder="Contoh: Rere"
                  className="mt-1 min-h-[38px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#111827] outline-none focus:border-[#1B2A4A]"
                />
              </div>
              {isPaid && (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={activeInvitationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{uiIsEn ? 'Open Link' : 'Buka Link'}</span>
                  </a>
                  <a
                    href={buildWhatsAppShareHref(waShareMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {uiIsEn ? 'Send to WhatsApp' : 'Kirim ke WhatsApp'}
                    </span>
                  </a>
                </div>
              )}
            </div>

            {/* Two-Column Live Content: Left Interactive Theme Preview, Right Complete Saved Details */}
            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className={wideView ? 'lg:col-span-7' : 'lg:col-span-6'}>
                <MobileInvitationPreview
                  template={template}
                  formData={formData}
                  compact
                  wideView={wideView}
                />
              </div>

          <div
            className={`max-h-[600px] space-y-4 overflow-y-auto pr-1 ${
              wideView ? 'lg:col-span-5' : 'lg:col-span-6'
            }`}
          >
            {/* Greeting & Couple Summary (Honors Swap Position) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8E6E3D]">
                <span>{project.content.greetingTitle}</span>
                <span className="inline-flex items-center gap-1 text-[#475569]">
                  <Globe className="h-3 w-3" />
                  {project.settings.language}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                {project.content.openingText}
              </p>

              {project.wizardCategory === 'Khitanan' ? (
                <div className="mt-3 border-t border-[#E2E8F0] pt-3">
                  <div className="rounded-lg bg-[#FAF9F6] p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6E3D]">
                      Putra yang Dikhitan
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#1B2A4A]">
                      {project.content.bride.fullName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#475569]">
                      {project.content.bride.parentsInfo}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#E2E8F0] pt-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-[#FAF9F6] p-2.5">
                    <p className="text-[11px] font-semibold text-[#1B2A4A]">
                      {firstPerson.fullName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#475569]">
                      {firstPerson.parentsInfo}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#FAF9F6] p-2.5">
                    <p className="text-[11px] font-semibold text-[#1B2A4A]">
                      {secondPerson.fullName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#475569]">
                      {secondPerson.parentsInfo}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Acara Utama, Acara Perayaan & Peta Koordinat */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1B2A4A]">
                <Calendar className="h-4 w-4 text-[#8E6E3D]" />
                <span>
                  {isEn ? 'Event Schedule & Location' : 'Jadwal Acara & Lokasi'}
                </span>
              </div>

              <div className="mt-3 space-y-2.5 text-xs">
                <div className="rounded-lg bg-[#FAF9F6] p-3">
                  <p className="font-semibold text-[#1E293B]">
                    {project.content.mainEvent.title}
                  </p>
                  <p className="mt-0.5 text-[#475569] tabular-nums">
                    {project.content.mainEvent.dayDate} ·{' '}
                    {project.content.mainEvent.time}
                  </p>
                  <p className="mt-0.5 font-medium text-[#1B2A4A]">
                    {project.content.mainEvent.venueName}
                  </p>
                  <p className="text-[11px] text-[#475569]">
                    {project.content.mainEvent.fullAddress}
                  </p>
                </div>

                {Boolean(project.content.celebrationEvent.title.trim()) && (
                    <div className="rounded-lg bg-[#FAF9F6] p-3">
                      <p className="font-semibold text-[#1E293B]">
                        {project.content.celebrationEvent.title}
                      </p>
                      <p className="mt-0.5 text-[#475569] tabular-nums">
                        {project.content.celebrationEvent.dayDate} ·{' '}
                        {project.content.celebrationEvent.time}
                      </p>
                      <p className="mt-0.5 font-medium text-[#1B2A4A]">
                        {project.content.celebrationEvent.venueName}
                      </p>
                      {project.content.celebrationEvent.fullAddress && (
                        <p className="text-[11px] text-[#475569]">
                          {project.content.celebrationEvent.fullAddress}
                        </p>
                      )}
                    </div>
                  )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#475569]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <MapPin className="h-3.5 w-3.5 text-[#1B2A4A]" />
                    Koordinat: {project.content.latitude || '-6.2615'},{' '}
                    {project.content.longitude || '106.8106'}
                  </span>
                  {normalizeExternalUrl(formData.mapsLink) && (
                    <a
                      href={normalizeExternalUrl(formData.mapsLink)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#1B2A4A] hover:underline"
                    >
                      <span>{isEn ? 'Open Maps' : 'Buka Google Maps'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Kirim Angpao / Gifts */}
            {(project.content.angpaoNote || project.content.angpaoAccounts) && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1B2A4A]">
                  <Wallet className="h-4 w-4 text-[#8E6E3D]" />
                  <span>{isEn ? 'Digital Gift / Angpao' : 'Kirim Angpao / Gifts'}</span>
                </div>
                {project.content.angpaoNote && (
                  <p className="mt-1.5 text-xs text-[#475569]">
                    {project.content.angpaoNote}
                  </p>
                )}
                {project.content.angpaoAccounts && (
                  <div className="mt-2.5">
                    {renderBracketContent(project.content.angpaoAccounts)}
                  </div>
                )}
              </div>
            )}

            {/* Teks Penutup & Waktu Acara */}
            {project.content.closingText && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1B2A4A]">
                  <Gift className="h-4 w-4 text-[#8E6E3D]" />
                  <span>{isEn ? 'Closing Message' : 'Teks Penutup'}</span>
                </div>
                <p className="mt-2.5 text-xs italic text-[#1E293B]">
                  &ldquo;{project.content.closingText}&rdquo;
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#64748B] tabular-nums">
                  <Music className="h-3 w-3" />
                  <span>
                    Waktu Acara: {project.settings.eventStartDate}{' '}
                    {project.settings.eventStartTime} –{' '}
                    {project.settings.eventEndDate}{' '}
                    {project.settings.eventEndTime}
                  </span>
                </p>
              </div>
            )}

            {/* Live RSVP Submission directly saved to Project */}
            {onAddRsvp && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                <p className="text-xs font-semibold text-[#1B2A4A]">
                  {isEn
                    ? 'Confirm Attendance & Wishes'
                    : 'Konfirmasi Kehadiran & Ucapan Tamu'}
                </p>
                <form onSubmit={handleRsvpSubmit} className="mt-2.5 space-y-2">
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isEn ? 'Your Name' : 'Nama Lengkap Tamu'}
                    className="min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-xs outline-none focus:border-[#1B2A4A]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={guestStatus}
                      onChange={(e) =>
                        setGuestStatus(e.target.value as 'Hadir' | 'Berhalangan')
                      }
                      className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1.5 text-xs outline-none"
                    >
                      <option value="Hadir">Hadir</option>
                      <option value="Berhalangan">Berhalangan</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      disabled={guestStatus === 'Berhalangan'}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value) || 1)}
                      className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-xs tabular-nums outline-none"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={guestMessage}
                    onChange={(e) => setGuestMessage(e.target.value)}
                    placeholder={
                      isEn ? 'Write a wish...' : 'Tulis doa atau ucapan...'
                    }
                    className="w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-xs outline-none focus:border-[#1B2A4A]"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-md bg-[#1B2A4A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Submit RSVP' : 'Kirim Ucapan & RSVP'}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
};
