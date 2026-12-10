import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Globe,
  Link2,
  MessageCircle,
  Music,
  QrCode,
  Send,
  Share2,
  Sliders,
  User,
  Users,
} from 'lucide-react';
import coupleEditorPhoto from '../assets/images/espresso_couple_sunset_1795278767969.jpg';
import userPhoneEditPhoto from '../assets/images/user_phone_edit_1795319971681.jpg';
import userPhoneSharePhoto from '../assets/images/user_phone_share_1795319971511.jpg';
import zaitunSagePhoto from '../assets/images/zaitun_sage_cover_1795275620843.jpg';
import { useSiteLanguage } from '../context/LanguageContext';
import {
  buildActiveInvitationUrl,
  buildWhatsAppInvitationMessage,
} from '../utils/invitationProjects';

interface ToolsSectionProps {
  sectionId?: string;
  onStartCreate: () => void;
  onOpenShareFlow?: (targetSlide?: 2 | 3) => void;
  onOpenStep4Flow?: () => void;
}

const SAMPLE_GUESTS = ['Rere', 'Gina', 'Nadia & Partner'] as const;

export const ToolsSection: React.FC<ToolsSectionProps> = ({
  sectionId = 'tools',
  onStartCreate,
  onOpenShareFlow,
  onOpenStep4Flow,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  // Interactive previews synchronized between Block 1 and Block 3
  const [previewGuest, setPreviewGuest] = useState<string>('Rere');
  const [copiedPreviewText, setCopiedPreviewText] = useState(false);
  const [copiedPreviewLink, setCopiedPreviewLink] = useState(false);

  // Interactive Step 4 schedule controls (Block 2)
  const [previewStartDate, setPreviewStartDate] = useState('2026-12-31');
  const [previewStartTime, setPreviewStartTime] = useState('08:00');
  const [previewEndDate, setPreviewEndDate] = useState('2026-12-31');
  const [previewEndTime, setPreviewEndTime] = useState('14:00');

  const handleOpenShare = (targetSlide: 2 | 3 = 2) => {
    if (onOpenShareFlow) {
      onOpenShareFlow(targetSlide);
    } else {
      onStartCreate();
    }
  };

  const handleOpenStep4 = () => {
    if (onOpenStep4Flow) {
      onOpenStep4Flow();
    } else {
      onStartCreate();
    }
  };

  const samplePersonalUrl = buildActiveInvitationUrl(
    'pernikahan-cantika-akbar',
    previewGuest
  );
  const previewWaMessage = buildWhatsAppInvitationMessage({
    title: isEn ? 'Wedding of Cantika & Akbar' : 'Pernikahan Cantika & Akbar',
    eventDate: isEn ? 'Thursday, December 31, 2026' : 'Kamis, 31 Desember 2026',
    url: samplePersonalUrl,
    guestName: previewGuest,
    isEn,
  });

  const handleCopyPreviewMessage = async () => {
    try {
      await navigator.clipboard.writeText(previewWaMessage);
    } catch {
      // Safe fallback
    }
    setCopiedPreviewText(true);
    window.setTimeout(() => setCopiedPreviewText(false), 1800);
  };

  const handleCopyPreviewLink = async () => {
    try {
      await navigator.clipboard.writeText(samplePersonalUrl);
    } catch {
      // Safe fallback
    }
    setCopiedPreviewLink(true);
    window.setTimeout(() => setCopiedPreviewLink(false), 1800);
  };

  return (
    <section
      id={sectionId}
      className="scroll-mt-20 border-b border-[#E6DEC8] bg-[#FAF6F0] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl lg:text-4xl">
            {isEn
              ? 'Practical Invitation Tools Ready on Mobile or Desktop'
              : 'Fitur Praktis Pengelola Undangan dari HP maupun Laptop'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#111827] sm:text-base">
            {isEn
              ? 'Everything you need—from unlimited guest lists, anytime schedule editing for 1 full year, to ready-to-share links and downloads—is right here.'
              : 'Semua alat bantu mulai dari daftar nama tamu, penyuntingan jadwal kapan saja selama 1 tahun, hingga unduh dan bagikan undangan siap sebar tersedia langsung di sini.'}
          </p>
        </div>

        {/* 3 ZIG-ZAG FEATURE SHOWCASE ROWS */}
        <div className="mt-12 space-y-14 lg:space-y-18">
          {/* BAGIAN 1: Foto Perempuan Pegang HP + Kartu Langkah 2 Ringkas & Sejajar Ukurannya */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="relative mx-auto flex max-w-xl flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:justify-center">
                {/* Realistic Person Holding Phone Card */}
                <div className="relative w-full max-w-[235px] shrink-0 overflow-hidden rounded-2xl border border-[#D9CEBA] bg-[#EFE8DA] shadow-md">
                  <img
                    src={userPhoneSharePhoto}
                    alt="Pengguna memegang ponsel saat menyebarkan link undangan me2project"
                    referrerPolicy="no-referrer"
                    className="aspect-square h-full w-full object-cover object-top"
                  />
                  <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center gap-2 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0]/95 px-2.5 py-2 shadow-sm">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1B2A4A] text-white">
                      <Share2 className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-bold text-[#111827]">
                        {isEn ? 'Unlimited Share &' : 'Unlimited Sebar &'}
                      </p>
                      <p className="truncate text-[10px] font-semibold text-[#111827]">
                        {isEn ? 'Edit Guest Names' : 'Ubah Nama Tamu'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Compact Step 2 Card — Height & Proportion Matched to Left Photo Card */}
                <div className="flex w-full max-w-[295px] flex-col justify-between rounded-2xl border border-[#D9CEBA] bg-white p-3.5 shadow-[0_10px_24px_rgba(15,23,42,0.07)] sm:-ml-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-[#1B2A4A]">
                        <Users className="h-3 w-3" />
                        <span>
                          {isEn
                            ? 'Step 2 · Guest & Greeting'
                            : 'Langkah 2 · Nama Tamu'}
                        </span>
                      </span>
                      <span className="font-display text-xs font-bold text-[#111827] tabular-nums">
                        {isEn ? '$2.59' : 'Rp 25.999'}
                      </span>
                    </div>

                    <input
                      id="tools-preview-guest-input"
                      type="text"
                      value={previewGuest}
                      onChange={(e) => setPreviewGuest(e.target.value)}
                      placeholder={
                        isEn ? 'Enter guest name...' : 'Ketik nama tamu...'
                      }
                      aria-label={
                        isEn
                          ? 'Edit guest name'
                          : 'Ubah nama tamu tujuan'
                      }
                      className="mt-2 min-h-[32px] w-full rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-white"
                    />

                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {SAMPLE_GUESTS.map((name) => {
                        const active = previewGuest === name;
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setPreviewGuest(name)}
                            className={`rounded border px-2 py-0.5 text-[9.5px] font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                                : 'border-[#CBD5E1] bg-[#FAF6F0] text-[#111827] hover:border-[#1B2A4A]'
                            }`}
                          >
                            {name}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/75 p-2 text-[9.5px] leading-snug text-[#111827]">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate font-semibold">
                          Kepada Yth. <strong>*{previewGuest || 'Rere'}*</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyPreviewMessage()}
                          className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#1B2A4A] hover:underline cursor-pointer"
                        >
                          {copiedPreviewText ? (
                            <Check className="h-2.5 w-2.5 text-emerald-700" />
                          ) : (
                            <Copy className="h-2.5 w-2.5" />
                          )}
                          <span>
                            {copiedPreviewText
                              ? isEn
                                ? 'Copied'
                                : 'Tersalin'
                              : isEn
                              ? 'Copy'
                              : 'Salin'}
                          </span>
                        </button>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[9px] text-[#334155]">
                        {samplePersonalUrl}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenShare(2)}
                      className="flex min-h-[32px] items-center justify-center gap-1 rounded-md border border-[#1B2A4A] bg-white px-2 py-1 text-[10px] font-semibold text-[#1B2A4A] transition-colors hover:bg-[#EFF4FA] cursor-pointer"
                    >
                      <Share2 className="h-3 w-3" />
                      <span>{isEn ? 'Share Flow' : 'Sebar Nama'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenShare(3)}
                      className="flex min-h-[32px] items-center justify-center gap-1 rounded-md bg-[#1B2A4A] px-2 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
                    >
                      <Send className="h-3 w-3" />
                      <span>{isEn ? 'Link & WA' : 'Link & WA'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Text */}
            <div className="lg:col-span-5">
              <h3 className="font-display text-2xl font-semibold leading-snug text-[#111827] sm:text-3xl">
                {isEn
                  ? 'Share & Edit Guest Names Without Limits'
                  : 'Sebar & Ubah Nama Tamu Tanpa Batas'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#111827] sm:text-base">
                {isEn
                  ? 'Manage your guest names right inside the sharing workflow. Customize any guest name, copy their personal invitation link, and send formatted greetings directly to WhatsApp without quota limits.'
                  : 'Kelola nama tamu langsung di alur pengiriman undangan. Anda bebas mengganti nama tamu tujuan, menyalin link undangan personal, serta mengirim ucapan langsung ke WhatsApp tanpa batas kuota.'}
              </p>
              <button
                type="button"
                onClick={() => handleOpenShare(2)}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#1B2A4A] bg-[#F7F2E9] px-4 py-2 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#EFE8DA] cursor-pointer"
              >
                <Link2 className="h-4 w-4 text-[#1B2A4A]" />
                <span>
                  {isEn
                    ? 'Open Guest Sharing Flow'
                    : 'Buka Alur Sebar Nama Tamu'}
                </span>
              </button>
            </div>
          </div>

          {/* BAGIAN 2: Kiri Teks, Kanan Visual (Foto Laki-Laki Pegang HP + Panel Langkah 4 Pengaturan Waktu, Musik & Bahasa) */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Text */}
            <div className="order-2 lg:order-1 lg:col-span-5">
              <h3 className="font-display text-2xl font-semibold leading-snug text-[#111827] sm:text-3xl">
                {isEn
                  ? 'Active for 1 Year (360 Days) & Free to Edit Anytime'
                  : 'Aktif 1 Tahun (360 Hari) & Bebas Edit Kapan Saja'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#111827] sm:text-base">
                {isEn ? (
                  <>
                    Your invitation stays live for{' '}
                    <strong className="font-semibold text-[#111827]">
                      1 full year (360 days)
                    </strong>{' '}
                    after payment. Need to adjust dates, reception hours,
                    background music, couple photos, or switch themes? Simply
                    reopen Step 4 anytime.
                  </>
                ) : (
                  <>
                    Undangan tetap aktif selama{' '}
                    <strong className="font-semibold text-[#111827]">
                      1 tahun (360 hari)
                    </strong>{' '}
                    penuh sejak pembayaran selesai. Jika ada perubahan tanggal,
                    jam mulai-selesai acara, musik YouTube, atau bahasa, Anda
                    tinggal buka Langkah 4 dan ubah kapan saja.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={onStartCreate}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                <span>
                  {isEn ? 'Start Creating Now' : 'Mulai Buat Sekarang'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Right Visual: Man Holding Phone + Langkah 4 · Pengaturan Waktu, Musik & Bahasa */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="relative mx-auto flex max-w-xl flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:justify-center">
                {/* Realistic Man Holding Phone Card */}
                <div className="relative w-full max-w-[235px] shrink-0 overflow-hidden rounded-2xl border border-[#D9CEBA] bg-[#EFE8DA] shadow-md">
                  <img
                    src={userPhoneEditPhoto}
                    alt="Pengguna tersenyum memegang ponsel saat mengedit jadwal undangan"
                    referrerPolicy="no-referrer"
                    className="aspect-square h-full w-full object-cover object-top"
                  />
                  <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center gap-2 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0]/95 px-2.5 py-2 shadow-sm">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A3525] text-white">
                      <Calendar className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-bold text-[#111827]">
                        {isEn ? 'Active 1 Year' : 'Aktif 1 Tahun'}
                      </p>
                      <p className="truncate text-[10px] font-semibold text-[#111827] tabular-nums">
                        {isEn ? '360 Full Days' : '360 Hari Penuh'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Langkah 4 · Pengaturan Waktu, Musik & Bahasa Card (Matching Gambar 3 / Step 4) */}
                <div className="flex w-full max-w-[330px] flex-col justify-between rounded-2xl border border-[#D9CEBA] bg-white p-3.5 shadow-[0_10px_24px_rgba(15,23,42,0.07)] sm:-ml-4">
                  <div>
                    <div className="flex items-start justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                      <div className="min-w-0">
                        <p className="truncate text-[8.5px] font-bold uppercase tracking-wider text-[#8E6E3D]">
                          {isEn
                            ? 'STEP 4 · TIME, MUSIC & LANGUAGE'
                            : 'LANGKAH 4 · PENGATURAN WAKTU, MUSIK & BAHASA'}
                        </p>
                        <p className="mt-0.5 truncate font-display text-xs font-semibold text-[#1B2A4A]">
                          {isEn
                            ? 'Wedding of Cantika & Akbar'
                            : 'Pernikahan Cantika & Akbar'}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#D9CEBA] bg-[#FAF6F0] px-2 py-0.5 text-[8.5px] font-semibold text-[#1B2A4A]">
                        {isEn ? '360 Days' : '360 Hari'}
                      </span>
                    </div>

                    {/* Waktu Dimulainya Acara (Hitung Mundur Real-Time) */}
                    <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-2">
                      <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#1B2A4A]">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {isEn
                            ? 'Event Start (Real-Time Countdown)'
                            : 'Waktu Dimulainya Acara (Hitung Mundur)'}
                        </span>
                      </div>
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                        <input
                          type="date"
                          aria-label={
                            isEn ? 'Start date' : 'Tanggal mulai acara'
                          }
                          value={previewStartDate}
                          onChange={(e) => setPreviewStartDate(e.target.value)}
                          className="min-h-[28px] w-full rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] text-[#111827] tabular-nums outline-none focus:border-[#1B2A4A]"
                        />
                        <input
                          type="time"
                          aria-label={isEn ? 'Start time' : 'Jam mulai acara'}
                          value={previewStartTime}
                          onChange={(e) => setPreviewStartTime(e.target.value)}
                          className="min-h-[28px] w-full rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] text-[#111827] tabular-nums outline-none focus:border-[#1B2A4A]"
                        />
                      </div>
                    </div>

                    {/* Waktu Selesainya Acara */}
                    <div className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-2">
                      <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#4A3525]">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {isEn ? 'Event End Time' : 'Waktu Selesainya Acara'}
                        </span>
                      </div>
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                        <input
                          type="date"
                          aria-label={
                            isEn ? 'End date' : 'Tanggal selesai acara'
                          }
                          value={previewEndDate}
                          onChange={(e) => setPreviewEndDate(e.target.value)}
                          className="min-h-[28px] w-full rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] text-[#111827] tabular-nums outline-none focus:border-[#1B2A4A]"
                        />
                        <input
                          type="time"
                          aria-label={isEn ? 'End time' : 'Jam selesai acara'}
                          value={previewEndTime}
                          onChange={(e) => setPreviewEndTime(e.target.value)}
                          className="min-h-[28px] w-full rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] text-[#111827] tabular-nums outline-none focus:border-[#1B2A4A]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Music & Language + Quick Action */}
                  <div className="mt-2 flex items-center justify-between gap-2 pt-1">
                    <div className="flex min-w-0 items-center gap-2 text-[9.5px] font-medium text-[#111827]">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Music className="h-3 w-3 shrink-0 text-[#1B2A4A]" />
                        <span>YouTube</span>
                      </span>
                      <span className="text-[#CBD5E1]">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-3 w-3 shrink-0 text-[#1B2A4A]" />
                        <span>ID / EN</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenStep4}
                      className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-md bg-[#1B2A4A] px-2.5 py-1 text-[9.5px] font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
                    >
                      <Sliders className="h-2.5 w-2.5" />
                      <span>{isEn ? 'Edit Step 4' : 'Atur Langkah 4'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BAGIAN 3: Kiri Teks, Kanan Visual (Kartu Format + Panel Langkah 3 Link Aktif & Kirim WA persis Gambar 4/5) */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Text */}
            <div className="order-2 lg:order-1 lg:col-span-5">
              <h3 className="font-display text-2xl font-semibold leading-snug text-[#111827] sm:text-3xl">
                {isEn
                  ? 'Download & Share in Complete Formats'
                  : 'Unduh & Bagikan Format Lengkap'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#111827] sm:text-base">
                {isEn
                  ? 'Once activated, immediately download your standalone HTML invitation file, copy active personal guest links, and send formatted greetings directly via WhatsApp.'
                  : 'Begitu undangan diaktifkan, Anda dapat langsung menyalin tautan undangan aktif, membuka undangan desain lengkap, mengirim ucapan rapi ke WhatsApp, serta mengunduh file (.HTML).'}
              </p>
              <button
                type="button"
                onClick={() => handleOpenShare(3)}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#1B2A4A] bg-[#F7F2E9] px-4 py-2 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#EFE8DA] cursor-pointer"
              >
                <Share2 className="h-4 w-4 text-[#1B2A4A]" />
                <span>
                  {isEn
                    ? 'Open Share & WhatsApp Flow'
                    : 'Buka Alur Bagikan & WA'}
                </span>
              </button>
            </div>

            {/* Right Visual: Interactive Preview Collage + Langkah 3 Link Undangan Aktif & Kirim ke WA */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-center">
                {/* Left Mini Collage of Exportable Formats */}
                <div className="grid shrink-0 grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenShare(3)}
                    className="w-[104px] overflow-hidden rounded-xl border border-[#D9CEBA] bg-[#1B2A4A] p-1.5 text-center text-white shadow-sm transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <p className="text-[7.5px] font-bold tracking-wider uppercase text-[#F6E7BE]">
                      {isEn ? 'Web HTML File' : 'File Web HTML'}
                    </p>
                    <div className="mt-1 aspect-[3/4] overflow-hidden rounded-lg border border-white/20">
                      <img
                        src={zaitunSagePhoto}
                        alt="Pratinjau undangan format HTML siap unduh"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenShare(3)}
                    className="w-[104px] overflow-hidden rounded-xl border border-[#D9CEBA] bg-[#4A3525] p-1.5 text-center text-white shadow-sm transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <p className="text-[7.5px] font-bold tracking-wider uppercase text-[#F6E7BE]">
                      {isEn ? 'Card & QR PNG' : 'Kartu & QR PNG'}
                    </p>
                    <div className="mt-1 flex aspect-[3/4] flex-col items-center justify-center rounded-lg bg-[#FAF6F0] p-1.5 text-[#111827]">
                      <img
                        src={coupleEditorPhoto}
                        alt="Pratinjau kartu pasangan dan QR"
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded-full border border-[#B08D57] object-cover object-top"
                      />
                      <p className="mt-1 font-display text-[8.5px] font-bold">
                        Cantika &amp; Akbar
                      </p>
                      <span className="mt-0.5 inline-flex items-center gap-0.5 text-[7px] font-semibold text-[#1B2A4A]">
                        <QrCode className="h-2.5 w-2.5" />
                        <span>{isEn ? 'Venue QR' : 'QR Lokasi'}</span>
                      </span>
                    </div>
                  </button>
                </div>

                {/* Right Langkah 3 Card — Aligned Directly to Gambar 4 & Gambar 5 */}
                <div className="w-full max-w-[370px] rounded-2xl border border-[#D9CEBA] bg-white p-3.5 shadow-[0_10px_24px_rgba(15,23,42,0.07)]">
                  {/* 3-Step Tab Row */}
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenShare(2)}
                      className="flex items-center justify-between gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-1.5 py-1 text-[8.5px] font-semibold text-emerald-900 cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-0.5">
                        <CreditCard className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">
                          {isEn ? '1. Pay...' : '1. Pembayaran...'}
                        </span>
                      </span>
                      <CheckCircle2 className="h-2.5 w-2.5 shrink-0 text-emerald-700" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenShare(2)}
                      className="flex items-center justify-between gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-1.5 py-1 text-[8.5px] font-semibold text-emerald-900 cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-0.5">
                        <User className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">
                          {isEn ? '2. Guest...' : '2. Nama Tamu...'}
                        </span>
                      </span>
                      <CheckCircle2 className="h-2.5 w-2.5 shrink-0 text-emerald-700" />
                    </button>
                    <div className="flex items-center gap-1 rounded-md bg-[#1B2A4A] px-1.5 py-1 text-[8.5px] font-semibold text-white">
                      <Send className="h-2.5 w-2.5 shrink-0" />
                      <span className="truncate">
                        {isEn ? '3. Link & WA' : '3. Link & Kirim WA'}
                      </span>
                    </div>
                  </div>

                  {/* Step 3 Header */}
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-1.5">
                    <h4 className="font-display text-xs font-semibold text-[#111827] truncate">
                      {isEn
                        ? 'Step 3 — Active Link & Send to WA'
                        : 'Langkah 3 — Link Undangan Aktif & Kirim ke WA'}
                    </h4>
                    <span className="shrink-0 text-[9px] font-semibold text-[#64748B]">
                      {isEn ? 'Step 3 of 3' : 'Tahap 3 dari 3'}
                    </span>
                  </div>

                  <div className="mt-2.5 rounded-xl border border-emerald-200 bg-[#FAF9F6] p-2.5 space-y-2">
                    {/* Guest name bar */}
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[10px]">
                      <span className="truncate text-[#111827]">
                        {isEn ? 'Guest:' : 'Nama tamu pada undangan:'}{' '}
                        <strong className="text-[#1B2A4A]">
                          {previewGuest || 'Rere'}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenShare(2)}
                        className="shrink-0 font-semibold text-[#1B2A4A] underline hover:opacity-80 cursor-pointer"
                      >
                        {isEn ? 'Edit Name' : 'Ubah Nama Tamu'}
                      </button>
                    </div>

                    {/* Active link box */}
                    <div className="rounded-lg border border-[#E2E8F0] bg-white p-2">
                      <p className="text-[8.5px] font-semibold uppercase tracking-wider text-[#475569]">
                        {isEn ? 'ACTIVE INVITATION LINK' : 'LINK UNDANGAN AKTIF'}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[9.5px] font-semibold text-[#1B2A4A]">
                        {samplePersonalUrl}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopyPreviewLink()}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded border border-[#1B2A4A] bg-white px-2 py-0.5 text-[9.5px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                        >
                          {copiedPreviewLink ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-700" />
                              <span>
                                {isEn ? 'Copied' : 'Link Tersalin'}
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>{isEn ? 'Copy Link' : 'Salin Link'}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenShare(3)}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded border border-[#1B2A4A] bg-[#EFF4FA] px-2 py-0.5 text-[9.5px] font-semibold text-[#1B2A4A] hover:bg-[#E2EAF5] cursor-pointer"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>
                            {isEn
                              ? 'Open Invitation (Full)'
                              : 'Buka Undangan (Desain Lengkap)'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Bottom 3 Action Buttons */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenShare(3)}
                        className="flex min-h-[32px] items-center justify-center gap-1 rounded-md bg-emerald-700 px-1.5 py-1 text-[9.5px] font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        <MessageCircle className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {isEn ? 'WhatsApp' : 'Kirim ke WhatsApp'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyPreviewMessage()}
                        className="flex min-h-[32px] items-center justify-center gap-1 rounded-md border border-[#1B2A4A] bg-white px-1.5 py-1 text-[9.5px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                      >
                        {copiedPreviewText ? (
                          <>
                            <Check className="h-3 w-3 shrink-0 text-emerald-700" />
                            <span className="truncate">
                              {isEn ? 'Copied' : 'Tersalin'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3 shrink-0" />
                            <span className="truncate">
                              {isEn ? 'Copy Text' : 'Salin Pesan'}
                            </span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenShare(3)}
                        className="flex min-h-[32px] items-center justify-center gap-1 rounded-md bg-[#1B2A4A] px-1.5 py-1 text-[9.5px] font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                      >
                        <Download className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {isEn ? '(.HTML)' : 'Unduh (.HTML)'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
