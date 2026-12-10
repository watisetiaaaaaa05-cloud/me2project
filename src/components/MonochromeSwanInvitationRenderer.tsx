import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  MapPin,
  Music,
  Pause,
  Play,
  Send,
  UserCheck,
} from 'lucide-react';
import {
  InvitationFormData,
  InvitationTemplate,
  RsvpEntry,
} from '../types/invitation';
import {
  DEFAULT_YOUTUBE_MUSIC_URL,
  extractYouTubeVideoId,
  GentleInvitationMusicPlayer,
  getMusicDisplayTitle,
  isDirectAudioUrl,
} from '../utils/ambientMusic';
import { YouTubeBackgroundAudio } from './YouTubeBackgroundAudio';
import { useLiveCountdown } from '../utils/countdown';

interface MonochromeSwanInvitationRendererProps {
  template: InvitationTemplate;
  formData: InvitationFormData;
  compact?: boolean;
  wideView?: boolean;
  fullPage?: boolean;
  rsvpEntries?: RsvpEntry[];
  onSubmitRsvp?: (entry: RsvpEntry) => void;
}

const ScrollRevealBlock: React.FC<{
  scrollRootRef: React.RefObject<HTMLDivElement | null>;
  isFullPage?: boolean;
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}> = ({ scrollRootRef, isFullPage = false, children, delayMs = 0, className = '' }) => {
  const blockRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = blockRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setVisible(true);
        });
      },
      { root: isFullPage ? null : scrollRootRef.current, threshold: 0.08 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [scrollRootRef, isFullPage]);

  return (
    <div
      ref={blockRef}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
};

/* Classic Pocket Watch Line-Art Motif */
const PocketWatchSvg: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="h-14 w-14 text-[#27272A]"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="32" cy="34" r="20" fill="#FAF9F6" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="32" cy="34" r="16" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
    <rect x="28" y="8" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="32" cy="6" r="3" stroke="currentColor" strokeWidth="1.3" />
    <path d="M32 34 V24 M32 34 L39 39" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const MonochromeSwanInvitationRenderer: React.FC<
  MonochromeSwanInvitationRendererProps
> = ({
  template,
  formData,
  compact = false,
  wideView = false,
  fullPage = false,
  rsvpEntries,
  onSubmitRsvp,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const musicPlayerRef = useRef<GentleInvitationMusicPlayer | null>(null);

  const [scrollY, setScrollY] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [showMapDrawer, setShowMapDrawer] = useState(false);
  const [showGiftDrawer, setShowGiftDrawer] = useState(false);
  const [showCoordinatorDrawer, setShowCoordinatorDrawer] = useState(false);
  const [showRsvpDrawer, setShowRsvpDrawer] = useState(() => fullPage);
  const [copiedMap, setCopiedMap] = useState(false);

  const { days, hours, minutes: mins, seconds: secs } = useLiveCountdown(
    formData.akadDate || formData.eventDate,
    formData.akadTime || formData.eventTime,
    formData.eventStartDate
  );

  // RSVP State
  const [guestName, setGuestName] = useState(formData.guestName || '');
  const [guestStatus, setGuestStatus] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [guestMessage, setGuestMessage] = useState('');
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>([
    {
      id: 'swan-1',
      guestName: 'Anisa & Rekan',
      status: 'Hadir',
      guestCount: 2,
      message: 'Tema yang sangat elegan! InsyaAllah kami hadir merayakan bersama.',
      submittedAt: 'Baru saja',
    },
  ]);
  const displayedRsvps = rsvpEntries !== undefined ? rsvpEntries : rsvpList;

  useEffect(() => {
    if (formData.guestName?.trim()) {
      setGuestName(formData.guestName.trim());
    }
  }, [formData.guestName]);

  useEffect(() => {
    if (!fullPage) return;
    const onWinScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onWinScroll, { passive: true });
    return () => window.removeEventListener('scroll', onWinScroll);
  }, [fullPage]);

  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const effectiveMusicUrl =
    formData.customMusicUrl !== undefined
      ? formData.customMusicUrl.trim()
      : DEFAULT_YOUTUBE_MUSIC_URL;
  const ytVideoId = extractYouTubeVideoId(effectiveMusicUrl);
  const activeTrackTitle = getMusicDisplayTitle(
    effectiveMusicUrl,
    formData.musicTrackIndex ?? 0
  );

  useEffect(() => {
    musicPlayerRef.current = new GentleInvitationMusicPlayer();
    musicPlayerRef.current.setTrackIndex(formData.musicTrackIndex ?? 0);
    return () => {
      musicPlayerRef.current?.dispose();
      customAudioRef.current?.pause();
    };
  }, [formData.musicTrackIndex]);

  const toggleMusic = () => {
    if (isMusicPlaying) {
      musicPlayerRef.current?.stop();
      customAudioRef.current?.pause();
      setIsMusicPlaying(false);
      return;
    }
    if (ytVideoId) {
      musicPlayerRef.current?.stop();
      customAudioRef.current?.pause();
      setIsMusicPlaying(true);
      return;
    }
    if (isDirectAudioUrl(effectiveMusicUrl)) {
      try {
        if (!customAudioRef.current || customAudioRef.current.src !== effectiveMusicUrl) {
          customAudioRef.current?.pause();
          const audio = new Audio(effectiveMusicUrl);
          audio.loop = true;
          customAudioRef.current = audio;
        }
        void customAudioRef.current.play().catch(() => {
          musicPlayerRef.current?.start();
        });
        setIsMusicPlaying(true);
        return;
      } catch {
        // Fallback below
      }
    }
    if (!musicPlayerRef.current) return;
    setIsMusicPlaying(musicPlayerRef.current.start());
  };

  const handleCopyMap = async () => {
    const target = formData.mapsLink || formData.venueAddress;
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target);
      setCopiedMap(true);
      setTimeout(() => setCopiedMap(false), 2000);
    } catch {
      setCopiedMap(true);
      setTimeout(() => setCopiedMap(false), 2000);
    }
  };

  const handleYouTubeFallback = () => {
    if (!musicPlayerRef.current) {
      musicPlayerRef.current = new GentleInvitationMusicPlayer();
    }
    musicPlayerRef.current.setTrackIndex(formData.musicTrackIndex ?? 0);
    musicPlayerRef.current.start();
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const nextEntry: RsvpEntry = {
      id: `swan-rsvp-${Date.now()}`,
      guestName: guestName.trim(),
      status: guestStatus,
      guestCount: guestStatus === 'Hadir' ? guestCount : 0,
      message: guestMessage.trim() || 'Selamat berbahagia untuk kedua mempelai.',
      submittedAt: 'Baru saja',
    };
    if (onSubmitRsvp) {
      onSubmitRsvp(nextEntry);
    } else {
      setRsvpList((prev) => [nextEntry, ...prev]);
    }
    setGuestName('');
    setGuestMessage('');
  };

  const pad2 = (n: number) => String(n).padStart(2, '0');

  const groomFirst = (formData.groomName || 'Dimas').split(',')[0].trim();
  const brideFirst = (formData.brideName || 'Alina').split(',')[0].trim();

  // Scroll animations: polaroids gently level on scroll, lace envelope flap opens on scroll
  const polaroidProgress = Math.min(1, Math.max(0, (scrollY - 120) / 240));
  const leftTilt = -4 + polaroidProgress * 2.5;
  const rightTilt = 4 - polaroidProgress * 2.5;
  const envelopeOpenProgress = Math.min(1, Math.max(0, (scrollY - 950) / 260));

  const waveHeights = [6, 12, 8, 16, 10, 18, 12, 7, 15, 11, 17, 9, 13, 7, 10];

  const outerFrameWidth = wideView ? 'max-w-[540px]' : 'max-w-[390px]';
  const viewportHeight = wideView
    ? 'h-[620px]'
    : compact
    ? 'max-h-[540px]'
    : 'h-[650px]';

  return (
    <div
      className={
        fullPage
          ? 'w-full min-h-screen bg-[#0B0B0B]'
          : `mx-auto w-full ${outerFrameWidth} transition-all duration-200`
      }
    >
      <div
        className={
          fullPage
            ? 'mx-auto w-full max-w-[680px] min-h-screen shadow-none sm:shadow-[0_12px_48px_rgba(0,0,0,0.45)]'
            : 'rounded-[34px] border-[8px] border-[#1E293B] bg-[#1E293B] shadow-2xl'
        }
      >
        {!fullPage && (
          <div className="flex items-center justify-center py-2">
            <div className="h-1.5 w-16 rounded-full bg-[#334155]" />
          </div>
        )}

        <div
          className={
            fullPage
              ? 'relative bg-[#0B0B0B]'
              : 'relative overflow-hidden rounded-[26px] bg-[#0B0B0B]'
          }
        >
          {/* Scrollable Content */}
          <div
            ref={scrollContainerRef}
            onScroll={(e) => {
              if (!fullPage) setScrollY(e.currentTarget.scrollTop);
            }}
            className={`relative bg-[#0B0B0B] text-white ${
              fullPage
                ? 'min-h-screen'
                : `overflow-y-auto scroll-smooth ${viewportHeight}`
            }`}
          >
            {/* 1. HERO: TWIN WHITE SWANS & HEART WAVEFORM MUSIC PLAYER */}
            <div className="px-5 pt-7 pb-6 text-center">
              <p className="text-xs font-medium tracking-[0.25em] text-[#D4D4D8] tabular-nums">
                {formData.eventDate || '08 / 08 / 2026'}
              </p>

              <div className="mt-4">
                <h3 className="font-display text-3xl font-normal italic tracking-wide text-white">
                  {groomFirst}
                </h3>
                <span className="font-display text-lg text-[#71717A]">&amp;</span>
                <h3 className="font-display text-3xl font-normal italic tracking-wide text-white">
                  {brideFirst}
                </h3>
              </div>

              {/* Symmetrical White Swans Photo */}
              <div className="mt-5 overflow-hidden rounded-lg">
                <img
                  src="/assets/aistudio/monochrome_swans_lake_1795278766429.jpg"
                  alt="Sepasang angsa putih simetris di atas air hitam"
                  referrerPolicy="no-referrer"
                  style={{
                    transform: `scale(${1 + Math.min(0.06, scrollY / 4000)})`,
                  }}
                  className="h-44 w-full object-cover transition-transform duration-150"
                />
              </div>

              {/* Heart Play/Pause + Audio Waveform Bar */}
              <YouTubeBackgroundAudio
                url={effectiveMusicUrl}
                isPlaying={isMusicPlaying}
                title={activeTrackTitle}
                onFallbackAudio={handleYouTubeFallback}
              />
              <div className="mt-4 flex flex-col items-center">
                <button
                  type="button"
                  onClick={toggleMusic}
                  aria-label={isMusicPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
                  className="group inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-transform hover:scale-105 cursor-pointer"
                >
                  {isMusicPlaying ? (
                    <Pause className="h-4 w-4 text-white" />
                  ) : (
                    <Heart className="h-4 w-4 fill-white/85 text-white" />
                  )}
                </button>

                <div
                  aria-hidden="true"
                  className="mt-2.5 flex h-5 items-center justify-center gap-1"
                >
                  {waveHeights.map((h, idx) => (
                    <span
                      key={idx}
                      style={{
                        height: `${isMusicPlaying ? ((idx % 3) + 1) * 5 + 4 : h}px`,
                      }}
                      className={`w-0.5 rounded-full bg-[#D4D4D8] transition-all duration-300 ${
                        isMusicPlaying ? 'animate-pulse opacity-95' : 'opacity-60'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[10px] tracking-wider uppercase text-[#A1A1AA]">
                  {isMusicPlaying ? 'Musik Sedang Diputar' : 'Ketuk Hati untuk Musik'}
                </p>
              </div>
            </div>

            {/* 2. ARCHED WHITE CARD: SAPAAN KELUARGA + DUAL POLAROID PHOTOS */}
            <div className="px-3 pt-2">
              <div className="rounded-t-[170px] rounded-b-xl bg-white px-5 pt-12 pb-8 text-center text-[#18181B]">
                <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                  <h4 className="font-display text-2xl font-medium italic leading-snug text-[#18181B]">
                    {formData.guestName?.trim()
                      ? `Kepada Yth. ${formData.guestName.trim()}`
                      : 'Keluarga & Sahabat Tercinta!'}
                  </h4>
                  <p className="mx-auto mt-3 max-w-[260px] text-xs leading-relaxed text-[#52525B]">
                    {formData.openingQuote ||
                      'Dengan penuh kebahagiaan, kami mengundang Anda merayakan momen paling istimewa dalam hidup kami — HARI PERNIKAHAN KAMI.'}
                  </p>

                  <div className="mx-auto my-4 h-7 w-px bg-[#D4D4D8]" />

                  <p className="text-sm font-semibold tracking-[0.2em] text-[#18181B] tabular-nums">
                    {formData.eventDate || '08 / 08 / 2026'}
                  </p>

                  {/* Two Tilted Polaroid Photo Frames */}
                  <div className="mt-6 grid grid-cols-2 gap-3 px-1">
                    <div
                      style={{ transform: `rotate(${leftTilt}deg)` }}
                      className="border border-[#E4E4E7] bg-white p-1.5 pb-4 shadow-md transition-transform duration-300"
                    >
                      <img
                        src={
                          formData.photoUrl ||
                          '/assets/aistudio/wedding_ivory_editorial_1794875054663.jpg'
                        }
                        alt="Momen mempelai satu"
                        referrerPolicy="no-referrer"
                        className="h-28 w-full object-cover grayscale-[20%]"
                      />
                    </div>
                    <div
                      style={{ transform: `rotate(${rightTilt}deg)` }}
                      className="border border-[#E4E4E7] bg-white p-1.5 pb-4 shadow-md transition-transform duration-300"
                    >
                      <img
                        src="/assets/aistudio/espresso_couple_sunset_1795278767969.jpg"
                        alt="Momen mempelai dua"
                        referrerPolicy="no-referrer"
                        className="h-28 w-full object-cover grayscale-[20%]"
                      />
                    </div>
                  </div>
                </ScrollRevealBlock>
              </div>
            </div>

            {/* 3. LOKASI ACARA + BANQUET CANDLES PHOTO + CIRCULAR BUTTON */}
            <div className="bg-[#0B0B0B] px-5 py-9 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h4 className="font-display text-2xl italic text-white">
                  Lokasi Acara
                </h4>
                <p className="mt-2 text-xs font-semibold text-[#F4F4F5]">
                  {formData.venueName || 'Grand Ballroom Serambi Asri'}
                </p>
                <p className="mx-auto mt-1 max-w-[260px] text-[11px] leading-relaxed text-[#A1A1AA]">
                  {formData.venueAddress || 'Jl. Senopati Raya No. 88, Jakarta Selatan'}
                </p>

                <div className="relative mt-5 overflow-hidden rounded-xl border border-white/15">
                  <img
                    src="/assets/aistudio/monochrome_banquet_candles_1795278766455.jpg"
                    alt="Suasana jamuan malam pernikahan"
                    referrerPolicy="no-referrer"
                    className="h-44 w-full object-cover opacity-90"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMapDrawer((prev) => !prev)}
                    className="absolute right-3 bottom-3 flex h-16 w-16 items-center justify-center rounded-full bg-white p-2 text-center text-[10px] font-bold tracking-wide uppercase text-[#18181B] shadow-xl transition-transform hover:scale-105 cursor-pointer"
                  >
                    Lihat Peta
                  </button>
                </div>

                {showMapDrawer && (
                  <div className="mt-4 rounded-xl border border-white/20 bg-[#18181B] p-3.5 text-left text-xs">
                    <p className="font-semibold text-white">{formData.venueName}</p>
                    <p className="mt-1 text-[11px] text-[#D4D4D8]">
                      {formData.venueAddress}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={handleCopyMap}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-white/30 px-2.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedMap ? 'Tersalin' : 'Salin Link'}</span>
                      </button>
                      {formData.mapsLink && (
                        <a
                          href={formData.mapsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#18181B]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Buka Maps</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </ScrollRevealBlock>
            </div>

            {/* 4. SUSUNAN ACARA (OVAL WHITE PILL CARD + POCKET WATCH) */}
            <div className="px-4 py-2">
              <div className="relative rounded-[140px] bg-white px-6 py-10 text-center text-[#18181B]">
                <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                  <h4 className="font-display text-2xl italic text-[#18181B]">
                    Susunan Acara
                  </h4>

                  <div className="mt-6 space-y-4">
                    {[
                      { time: formData.akadTime || '15.00', label: 'Penyambutan Tamu' },
                      { time: '16.00', label: 'Prosesi Akad Nikah' },
                      { time: formData.receptionTime || '16.30', label: 'Jamuan Resepsi' },
                      { time: '22.00', label: 'Penutupan Acara' },
                    ].map((row, idx, arr) => (
                      <div key={row.label} className="space-y-1">
                        <p className="font-display text-lg font-semibold text-[#18181B] tabular-nums">
                          {row.time} WIB
                        </p>
                        <p className="text-xs text-[#52525B]">{row.label}</p>
                        {idx < arr.length - 1 && (
                          <div className="mx-auto mt-2 h-4 w-px bg-[#D4D4D8]" />
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollRevealBlock>

                {/* Pocket watch decorative corner */}
                <div className="pointer-events-none absolute right-2 bottom-5 opacity-90">
                  <PocketWatchSvg />
                </div>
              </div>
            </div>

            {/* 5. KODE BUSANA + INSPIRASI BUSANA */}
            <div className="bg-[#0B0B0B] px-5 py-9 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h4 className="font-display text-2xl italic text-white">
                  Kode Busana
                </h4>
                <p className="mx-auto mt-2 max-w-[260px] text-[11px] leading-relaxed text-[#A1A1AA]">
                  Kami akan sangat senang apabila Anda mengenakan busana bernuansa
                  monokrom atau earth-tone sesuai pilihan warna berikut.
                </p>

                {/* Vertical Capsule Swatches (Matches Reference!) */}
                <div className="mx-auto mt-5 flex w-12 flex-col items-center -space-y-2">
                  {['#7B6B5E', '#9C8E7E', '#DED5C8', '#231915'].map((hex) => (
                    <span
                      key={hex}
                      aria-hidden="true"
                      style={{ backgroundColor: hex }}
                      className="h-9 w-11 rounded-full border border-white/25 shadow"
                    />
                  ))}
                </div>

                <h4 className="mt-8 font-display text-2xl italic text-white">
                  Inspirasi Busana
                </h4>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <img
                    src="/assets/aistudio/wedding_ivory_editorial_1794875054663.jpg"
                    alt="Inspirasi busana elegan satu"
                    referrerPolicy="no-referrer"
                    className="h-24 w-full rounded object-cover grayscale-[35%]"
                  />
                  <img
                    src="/assets/aistudio/espresso_couple_sunset_1795278767969.jpg"
                    alt="Inspirasi busana elegan dua"
                    referrerPolicy="no-referrer"
                    className="h-24 w-full rounded object-cover"
                  />
                  <img
                    src="/assets/aistudio/monochrome_banquet_candles_1795278766455.jpg"
                    alt="Inspirasi busana malam"
                    referrerPolicy="no-referrer"
                    className="h-24 w-full rounded object-cover grayscale-[45%]"
                  />
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 6. DETAIL & TANDA KASIH (WHITE ARCH CARD) */}
            <div className="px-4 py-2">
              <div className="rounded-[120px] bg-white px-6 py-9 text-center text-[#18181B]">
                <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                  <h4 className="font-display text-2xl italic text-[#18181B]">
                    Detail &amp; Tanda Kasih
                  </h4>
                  <p className="mt-3 text-[11px] font-bold tracking-wider uppercase text-[#18181B]">
                    Kehadiran Anda Adalah Hadiah Terindah
                  </p>
                  <p className="mx-auto mt-2 max-w-[245px] text-xs leading-relaxed text-[#52525B]">
                    Namun bila berkenan mengirimkan ucapan kasih atau tanda mata,
                    dukungan Anda akan membantu mewujudkan langkah awal impian kami.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowGiftDrawer((prev) => !prev)}
                    className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#18181B] px-4 py-1.5 text-[11px] font-semibold text-[#18181B] hover:bg-[#F4F4F5] cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    <span>Kirim Tanda Kasih</span>
                  </button>

                  {showGiftDrawer && (
                    <div className="mx-auto mt-3 max-w-[240px] rounded-lg border border-[#E4E4E7] bg-[#FAF9F6] p-3 text-left text-xs">
                      <p className="font-semibold">BCA · 7750-3344-2100</p>
                      <p className="mt-0.5 text-[11px] text-[#52525B]">
                        a.n. {groomFirst} &amp; {brideFirst}
                      </p>
                    </div>
                  )}
                </ScrollRevealBlock>
              </div>
            </div>

            {/* 7. AMPLOP RENDA TERBUKA & KONTAK KOORDINATOR */}
            <div className="bg-[#0B0B0B] px-5 py-8 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                {/* Open White Lace Envelope Visual */}
                <div className="relative mx-auto max-w-[270px] overflow-hidden rounded-xl border border-white/15 bg-gradient-to-b from-[#F4F4F5] to-[#E4E4E7] px-5 py-7 text-[#18181B] shadow-xl">
                  <div
                    style={{
                      transform: `translateY(${Math.round(
                        (1 - envelopeOpenProgress) * 8
                      )}px)`,
                    }}
                    className="transition-transform duration-300"
                  >
                    <p className="text-[11px] leading-relaxed text-[#27272A]">
                      Apabila Anda merencanakan persembahan atau kejutan khusus pada
                      hari acara, mohon hubungi koordinator kami terlebih dahulu.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCoordinatorDrawer((prev) => !prev)}
                      className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 border border-[#18181B] bg-white px-4 py-1.5 text-[10px] font-bold tracking-wider uppercase text-[#18181B] hover:bg-[#F4F4F5] cursor-pointer"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Hubungi Koordinator</span>
                    </button>

                    {showCoordinatorDrawer && (
                      <div className="mt-3 rounded border border-[#D4D4D8] bg-white p-2.5 text-[11px] text-[#27272A]">
                        Koordinator Acara: Tim WO Serambi (Meja Resepsionis Utama
                        mulai 14.30 WIB).
                      </div>
                    )}
                  </div>
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 8. CLOSING, LIVE COUNTDOWN TIMER & INTERACTIVE RSVP */}
            <div className="bg-[#0B0B0B] px-5 pt-2 pb-9 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h4 className="font-display text-2xl italic text-white">
                  Sangat Menantikan Anda
                </h4>
                <p className="mt-1 text-xs text-[#D4D4D8]">
                  Dengan cinta, {groomFirst} dan {brideFirst}
                </p>

                {/* Live Countdown Timer */}
                <div className="mx-auto mt-5 max-w-[280px] rounded-xl border border-white/15 bg-white/5 px-3 py-4">
                  <div className="grid grid-cols-4 gap-2 font-display text-xl font-semibold text-white tabular-nums">
                    <div>
                      <p>{pad2(days)}</p>
                      <p className="mt-0.5 font-sans text-[9px] tracking-wider uppercase text-[#A1A1AA]">
                        Hari
                      </p>
                    </div>
                    <div>
                      <p>{pad2(hours)}</p>
                      <p className="mt-0.5 font-sans text-[9px] tracking-wider uppercase text-[#A1A1AA]">
                        Jam
                      </p>
                    </div>
                    <div>
                      <p>{pad2(mins)}</p>
                      <p className="mt-0.5 font-sans text-[9px] tracking-wider uppercase text-[#A1A1AA]">
                        Menit
                      </p>
                    </div>
                    <div>
                      <p>{pad2(secs)}</p>
                      <p className="mt-0.5 font-sans text-[9px] tracking-wider uppercase text-[#A1A1AA]">
                        Detik
                      </p>
                    </div>
                  </div>
                </div>

                {/* RSVP Toggle & Form */}
                <button
                  type="button"
                  onClick={() => setShowRsvpDrawer((prev) => !prev)}
                  className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-full bg-white px-6 py-2 text-xs font-bold tracking-wider uppercase text-[#18181B] transition-colors hover:bg-[#E4E4E7] cursor-pointer"
                >
                  Konfirmasi Kehadiran (RSVP)
                </button>

                {showRsvpDrawer && (
                  <div className="mx-auto mt-4 max-w-[280px] rounded-xl border border-white/20 bg-[#18181B] p-4 text-left text-xs">
                    <form onSubmit={handleRsvpSubmit} className="space-y-2.5">
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Nama Lengkap Tamu"
                        className="w-full rounded border border-white/25 bg-[#0B0B0B] px-3 py-2 text-xs text-white outline-none focus:border-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={guestStatus}
                          onChange={(e) =>
                            setGuestStatus(e.target.value as 'Hadir' | 'Berhalangan')
                          }
                          className="rounded border border-white/25 bg-[#0B0B0B] px-2 py-2 text-xs text-white outline-none"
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
                          className="rounded border border-white/25 bg-[#0B0B0B] px-3 py-2 text-xs text-white tabular-nums outline-none"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={guestMessage}
                        onChange={(e) => setGuestMessage(e.target.value)}
                        placeholder="Ucapan hangat..."
                        className="w-full rounded border border-white/25 bg-[#0B0B0B] px-3 py-2 text-xs text-white outline-none"
                      />
                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-1.5 rounded bg-white px-3 py-2 text-xs font-semibold text-[#18181B] cursor-pointer"
                      >
                        <Send className="h-3 w-3" />
                        <span>Kirim RSVP</span>
                      </button>
                    </form>

                    <div className="mt-3 space-y-2 border-t border-white/15 pt-2.5">
                      {displayedRsvps.slice(0, fullPage ? 12 : 2).map((entry) => (
                        <div key={entry.id} className="text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-white">
                              {entry.guestName}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] text-[#D4D4D8]">
                              <CheckCircle2 className="h-3 w-3" />
                              {entry.status}
                            </span>
                          </div>
                          <p className="text-[#A1A1AA]">{entry.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </ScrollRevealBlock>
            </div>
          </div>
        </div>

        {/* Bottom Home Bar */}
        {!fullPage && (
          <div className="flex items-center justify-between px-6 py-2">
            <span className="inline-flex items-center gap-1 text-[10px] text-[#94A3B8]">
              <Music className="h-3 w-3" />
              <span>{isMusicPlaying ? 'Musik Aktif' : 'Audio Siap'}</span>
            </span>
            <div className="h-1 w-20 rounded-full bg-[#334155]" />
            <span className="text-[10px] text-[#94A3B8]">
              {template.name.split(' ')[0]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
