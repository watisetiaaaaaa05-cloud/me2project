import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Gift,
  MapPin,
  Music,
  Pause,
  Play,
  Send,
  SkipBack,
  SkipForward,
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

interface PorcelainBlueInvitationRendererProps {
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

/* Reception Table Setting Line-Art SVG */
const ReceptionTableLineArtSvg: React.FC = () => (
  <svg
    viewBox="0 0 96 64"
    className="mx-auto h-14 w-20 text-[#1D3B6E]"
    fill="none"
    aria-hidden="true"
  >
    <ellipse cx="48" cy="28" rx="30" ry="11" stroke="currentColor" strokeWidth="1.2" />
    <path d="M18 28 V48 M78 28 V48 M48 39 V52" stroke="currentColor" strokeWidth="1.1" />
    <path d="M22 44 Q48 54 74 44" stroke="currentColor" strokeWidth="1" />
    {/* Center Floral Vase */}
    <path d="M44 26 L46 18 H50 L52 26 Z" stroke="currentColor" strokeWidth="1" />
    <circle cx="48" cy="14" r="3" stroke="currentColor" strokeWidth="0.9" />
    <circle cx="44" cy="15" r="2.2" stroke="currentColor" strokeWidth="0.9" />
    <circle cx="52" cy="15" r="2.2" stroke="currentColor" strokeWidth="0.9" />
    {/* Flanking Chairs */}
    <path d="M12 22 V46 M12 34 H22 V46" stroke="currentColor" strokeWidth="1.1" />
    <path d="M84 22 V46 M84 34 H74 V46" stroke="currentColor" strokeWidth="1.1" />
  </svg>
);

export const PorcelainBlueInvitationRenderer: React.FC<
  PorcelainBlueInvitationRendererProps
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
  const [trackTitle, setTrackTitle] = useState(
    'Masa Ini, Nanti, dan Masa Indah Lainnya'
  );
  const [showMapDrawer, setShowMapDrawer] = useState(false);
  const [showGiftDrawer, setShowGiftDrawer] = useState(false);
  const [showRsvpDrawer, setShowRsvpDrawer] = useState(() => fullPage);
  const [copiedMap, setCopiedMap] = useState(false);

  const { days, hours, minutes: mins, seconds: secs } = useLiveCountdown(
    formData.eventDate,
    formData.eventTime || formData.akadTime,
    formData.eventStartDate
  );

  // RSVP State
  const [guestName, setGuestName] = useState(formData.guestName || '');
  const [guestStatus, setGuestStatus] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [guestMessage, setGuestMessage] = useState('');
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>([
    {
      id: 'blue-1',
      guestName: 'Rina & Sahabat SMA',
      status: 'Hadir',
      guestCount: 2,
      message: 'Selamat merayakan hari spesial! Tidak sabar menghadiri pestanya.',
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
  const resolvedTrackTitle = getMusicDisplayTitle(
    effectiveMusicUrl,
    formData.musicTrackIndex ?? 0
  );

  useEffect(() => {
    musicPlayerRef.current = new GentleInvitationMusicPlayer();
    musicPlayerRef.current.setTrackIndex(formData.musicTrackIndex ?? 0);
    setTrackTitle(resolvedTrackTitle);
    return () => {
      musicPlayerRef.current?.dispose();
      customAudioRef.current?.pause();
    };
  }, [formData.musicTrackIndex, resolvedTrackTitle]);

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

  const handlePrevTrack = () => {
    if (ytVideoId || isDirectAudioUrl(effectiveMusicUrl) || !musicPlayerRef.current) return;
    setTrackTitle(musicPlayerRef.current.prevTrack());
  };

  const handleNextTrack = () => {
    if (ytVideoId || isDirectAudioUrl(effectiveMusicUrl) || !musicPlayerRef.current) return;
    setTrackTitle(musicPlayerRef.current.nextTrack());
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
      id: `blue-rsvp-${Date.now()}`,
      guestName: guestName.trim(),
      status: guestStatus,
      guestCount: guestStatus === 'Hadir' ? guestCount : 0,
      message:
        guestMessage.trim() || 'Turut berbahagia dan mendoakan hari spesial Anda.',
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

  const envelopeSlide = Math.min(18, Math.round(scrollY * 0.08));
  const waveHeights = [7, 13, 9, 17, 11, 18, 13, 8, 15, 10, 16, 9, 12];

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
          ? 'w-full min-h-screen bg-[#DCE5F4]'
          : `mx-auto w-full ${outerFrameWidth} transition-all duration-200`
      }
    >
      <div
        className={
          fullPage
            ? 'mx-auto w-full max-w-[680px] min-h-screen shadow-none sm:shadow-[0_12px_48px_rgba(15,23,42,0.08)]'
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
              ? 'relative bg-[#E8EEF7]'
              : 'relative overflow-hidden rounded-[26px] bg-[#E8EEF7]'
          }
        >
          <div
            ref={scrollContainerRef}
            onScroll={(e) => {
              if (!fullPage) setScrollY(e.currentTarget.scrollTop);
            }}
            className={`relative bg-gradient-to-b from-[#EDF2FA] via-[#E5ECF7] to-[#DCE5F4] text-[#1D3B6E] ${
              fullPage
                ? 'min-h-screen'
                : `overflow-y-auto scroll-smooth ${viewportHeight}`
            }`}
          >
            {/* 1. HERO: DEEP PORCELAIN BLUE CELEBRATION RIBBON, SPARKLE STARS & FRAME */}
            <div className="relative overflow-hidden px-5 pt-3 pb-7 text-center">
              {/* Festive Porcelain Sparkle Header (Birthday Celebration Ornament, non-wedding) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[84px] overflow-hidden opacity-85"
              >
                <svg viewBox="0 0 360 84" className="h-full w-full" fill="none">
                  <path
                    d="M12 14 Q95 44 180 22 Q265 44 348 14"
                    stroke="#7D94BD"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <circle cx="48" cy="24" r="3" fill="#B59D6C" fillOpacity="0.65" />
                  <circle cx="312" cy="24" r="3" fill="#B59D6C" fillOpacity="0.65" />
                  <circle cx="90" cy="40" r="2" fill="#1D3B6E" fillOpacity="0.45" />
                  <circle cx="270" cy="40" r="2" fill="#1D3B6E" fillOpacity="0.45" />
                </svg>
              </div>

              {/* Top Open Navy Blue Envelope */}
              <div className="relative z-10 mx-auto -mt-3 h-28 w-56 overflow-hidden rounded-b-3xl bg-[#1D3B6E] shadow-lg">
                <div
                  style={{ transform: `translateY(-${envelopeSlide}px)` }}
                  className="mx-3 mt-2 h-24 rounded-t-xl bg-gradient-to-b from-[#D7E3F5] to-white p-2 transition-transform duration-150"
                >
                  <div className="h-full w-full rounded-lg border border-dashed border-[#7D94BD]/60 bg-[#EDF2FA]" />
                </div>
              </div>

              {/* Celebratory Bow & Starlight Card */}
              <div className="relative z-10 mx-auto -mt-12 max-w-[235px] rounded-2xl border-2 border-[#1D3B6E]/35 bg-white px-4 py-5 shadow-md outline outline-2 outline-offset-4 outline-white">
                <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#5671A1]">
                  {formData.eventTitle || 'Perayaan Istimewa ke-17'}
                </p>
                <h3 className="mt-1.5 font-display text-3xl italic text-[#1D3B6E]">
                  {formData.hostOrHonoree || 'Melani Putri'}
                </h3>
                <p className="mt-1.5 text-[11px] font-semibold tracking-widest text-[#3D5A8E] tabular-nums">
                  {formData.eventDate || '23 April 2026'}
                </p>
                {formData.guestName?.trim() && (
                  <p className="mt-2 inline-block rounded-full border border-[#7D94BD]/50 bg-[#EDF2FA] px-2.5 py-0.5 text-[10px] font-semibold text-[#1D3B6E]">
                    Kepada Yth: {formData.guestName.trim()}
                  </p>
                )}
              </div>

              {/* Circular Celebratory Portrait Frame */}
              <div className="relative z-20 mx-auto -mt-4 h-44 w-44 rounded-full border-4 border-dashed border-white bg-white p-2 shadow-xl ring-2 ring-[#7D94BD]/45">
                <img
                  src={
                    formData.photoUrl ||
                    '/assets/aistudio/birthday_milestone_table.jpg'
                  }
                  alt={formData.hostOrHonoree || 'Potret perayaan'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-full object-cover object-top"
                />
              </div>
            </div>

            {/* 2. PORCELAIN BLUE MUSIC PLAYER (PREV / PLAY / NEXT + WAVEFORM) */}
            <div className="px-5 pb-8 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <div className="mx-auto max-w-[250px] rounded-2xl border-2 border-[#8FA3C7]/60 bg-[#1D3B6E] px-5 py-3.5 text-white shadow-lg">
                  {/* Waveform */}
                  <div
                    aria-hidden="true"
                    className="mb-2.5 flex h-5 items-center justify-center gap-1"
                  >
                    {waveHeights.map((h, idx) => (
                      <span
                        key={idx}
                        style={{
                          height: `${isMusicPlaying ? ((idx % 3) + 1) * 4 + 5 : h}px`,
                        }}
                        className={`w-0.5 rounded-full bg-white/85 transition-all duration-300 ${
                          isMusicPlaying ? 'animate-pulse' : 'opacity-65'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Prev / Play-Pause / Next Controls */}
                  <div className="flex items-center justify-center gap-5">
                    <button
                      type="button"
                      onClick={handlePrevTrack}
                      aria-label="Lagu sebelumnya"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 hover:bg-white/15 cursor-pointer"
                    >
                      <SkipBack className="h-4 w-4" />
                    </button>
                    <YouTubeBackgroundAudio
                      url={effectiveMusicUrl}
                      isPlaying={isMusicPlaying}
                      title={trackTitle}
                      onFallbackAudio={handleYouTubeFallback}
                    />
                    <button
                      type="button"
                      onClick={toggleMusic}
                      aria-label={isMusicPlaying ? 'Jeda musik' : 'Putar musik'}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1D3B6E] shadow transition-transform hover:scale-105 cursor-pointer"
                    >
                      {isMusicPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleNextTrack}
                      aria-label="Lagu berikutnya"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 hover:bg-white/15 cursor-pointer"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-[10px] font-medium tracking-wide text-[#CBD7EC]">
                    {isMusicPlaying ? `Memutar: ${trackTitle}` : `Lagu: ${trackTitle}`}
                  </p>
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 3. ORANG TUA TERCINTA (WATERCOLOR PERIWINKLE BAND + WHITE OVAL CARD) */}
            <div className="relative bg-[#8FA3C7]/45 px-5 py-9 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <div className="relative mx-auto max-w-[270px] rounded-[130px] border-2 border-[#1D3B6E]/25 bg-white px-5 py-10 shadow-md">
                  {/* Top Blue Bow Accent */}
                  <div className="mx-auto -mt-14 mb-4 flex h-8 w-14 items-center justify-center rounded-full border border-[#7D94BD] bg-[#E8EEF7] text-[10px] font-bold text-[#1D3B6E] shadow-sm">
                    ❖
                  </div>

                  <h4 className="font-display text-2xl italic text-[#1D3B6E]">
                    Orang Tua Tercinta
                  </h4>
                  <p className="mt-4 text-sm font-medium leading-relaxed text-[#2C4573]">
                    {formData.greetingOrRundown ||
                      'Ibu Kartika Sari & Bapak Hendro Wijaya'}
                  </p>
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 4. HARI ISTIMEWA & LOKASI RESEPSI */}
            <div className="bg-[#F5F8FC] px-5 py-9 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h4 className="font-display text-2xl italic text-[#1D3B6E]">
                  Hari Istimewa
                </h4>

                <div className="mx-auto mt-4 max-w-[280px] rounded-2xl border-2 border-[#7D94BD]/55 bg-white p-5 shadow-sm">
                  <p className="font-display text-xl italic text-[#1D3B6E]">
                    Resepsi Acara
                  </p>

                  <div className="mt-3 grid grid-cols-2 items-center gap-3">
                    <ReceptionTableLineArtSvg />
                    <div className="text-left">
                      <p className="text-xs font-bold text-[#1D3B6E] tabular-nums">
                        {formData.eventTime || '15.00 WIB'}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold uppercase text-[#3D5A8E]">
                        {formData.venueName || 'Ballroom Kristal'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowMapDrawer((prev) => !prev)}
                        className="mt-2 inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[#1D3B6E] px-3 py-1 text-[10px] font-semibold uppercase text-white transition-colors hover:bg-[#2A4C88] cursor-pointer"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>Lihat Peta</span>
                      </button>
                    </div>
                  </div>

                  {showMapDrawer && (
                    <div className="mt-4 rounded-xl border border-[#CBD7EC] bg-[#F5F8FC] p-3 text-left text-xs">
                      <p className="font-semibold text-[#1D3B6E]">
                        {formData.venueName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#3D5A8E]">
                        {formData.venueAddress}
                      </p>
                      <div className="mt-2.5 flex gap-2">
                        <button
                          type="button"
                          onClick={handleCopyMap}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-[#1D3B6E] bg-white px-2 py-1.5 text-[10px] font-semibold text-[#1D3B6E] cursor-pointer"
                        >
                          <Copy className="h-3 w-3" />
                          <span>{copiedMap ? 'Tersalin' : 'Salin Link'}</span>
                        </button>
                        {formData.mapsLink && (
                          <a
                            href={formData.mapsLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-[#1D3B6E] px-2 py-1.5 text-[10px] font-semibold text-white"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Google Maps</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 5. MEJA HADIAH / TANDA KASIH */}
            <div className="relative bg-[#8FA3C7]/45 px-5 py-9 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <div className="relative mx-auto max-w-[270px] rounded-t-[110px] rounded-b-xl border-2 border-[#1D3B6E]/35 bg-white px-5 pt-8 pb-6 shadow-md">
                  <h4 className="font-display text-2xl italic text-[#1D3B6E]">
                    Meja Hadiah
                  </h4>
                  <p className="mt-2.5 text-[11px] font-semibold tracking-wider uppercase text-[#3D5A8E]">
                    Terima Kasih Telah Menjadi Bagian Momen Ini
                  </p>
                  <p className="mx-auto mt-2 max-w-[225px] text-xs leading-relaxed text-[#475E88]">
                    Doa serta kehadiran Anda adalah hadiah yang paling berharga.
                    Apabila berkenan memberikan tanda kasih atau kado, kami
                    menerimanya dengan penuh rasa syukur.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowGiftDrawer((prev) => !prev)}
                    className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#1D3B6E] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2A4C88] cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    <span>Info Tanda Kasih</span>
                  </button>

                  {showGiftDrawer && (
                    <div className="mt-3 rounded-lg border border-[#CBD7EC] bg-[#F5F8FC] p-3 text-left text-xs">
                      <p className="font-semibold text-[#1D3B6E]">
                        Amplop Digital · BRI 0384-0102-9910
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#475E88]">
                        a.n. {formData.hostOrHonoree || 'Melani Putri'}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 6. HITUNG MUNDUR & KONFIRMASI KEHADIRAN (RSVP) OVER NAVY ENVELOPE */}
            <div className="relative bg-gradient-to-b from-[#EDF2FA] via-[#D8E2F2] to-[#1D3B6E] px-5 pt-8 pb-10 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <div className="relative mx-auto max-w-[265px] rounded-2xl border-2 border-dashed border-[#7D94BD] bg-white px-4 py-7 shadow-xl">
                  <p className="font-display text-base italic text-[#3D5A8E]">
                    Menuju Hari Acara:
                  </p>

                  {/* Live Countdown */}
                  <div className="mt-2 grid grid-cols-4 gap-1.5 text-[#1D3B6E] tabular-nums">
                    <div>
                      <p className="font-display text-xl font-bold">{pad2(days)}</p>
                      <p className="text-[9px] font-semibold uppercase text-[#5671A1]">
                        Hari
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-xl font-bold">{pad2(hours)}</p>
                      <p className="text-[9px] font-semibold uppercase text-[#5671A1]">
                        Jam
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-xl font-bold">{pad2(mins)}</p>
                      <p className="text-[9px] font-semibold uppercase text-[#5671A1]">
                        Menit
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-xl font-bold">{pad2(secs)}</p>
                      <p className="text-[9px] font-semibold uppercase text-[#5671A1]">
                        Detik
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 font-display text-sm italic text-[#3D5A8E]">
                    Kehadiran Anda adalah hal terindah bagi kami
                  </p>
                  <p className="mt-2 text-xs font-bold tracking-widest uppercase text-[#1D3B6E]">
                    Konfirmasi Kehadiran
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowRsvpDrawer((prev) => !prev)}
                    className="mt-3 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#B59D6C] to-[#987E4B] px-6 py-2 text-xs font-bold tracking-wider uppercase text-white shadow hover:opacity-95 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Konfirmasi</span>
                  </button>

                  {showRsvpDrawer && (
                    <div className="mt-4 rounded-xl border border-[#CBD7EC] bg-[#F5F8FC] p-3.5 text-left text-xs">
                      <form onSubmit={handleRsvpSubmit} className="space-y-2">
                        <input
                          type="text"
                          required
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Nama Lengkap Tamu"
                          className="w-full rounded border border-[#CBD7EC] bg-white px-2.5 py-2 text-xs text-[#1D3B6E] outline-none focus:border-[#1D3B6E]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={guestStatus}
                            onChange={(e) =>
                              setGuestStatus(
                                e.target.value as 'Hadir' | 'Berhalangan'
                              )
                            }
                            className="rounded border border-[#CBD7EC] bg-white px-2 py-2 text-xs text-[#1D3B6E] outline-none"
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
                            onChange={(e) =>
                              setGuestCount(Number(e.target.value) || 1)
                            }
                            className="rounded border border-[#CBD7EC] bg-white px-2.5 py-2 text-xs text-[#1D3B6E] tabular-nums outline-none"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={guestMessage}
                          onChange={(e) => setGuestMessage(e.target.value)}
                          placeholder="Tulis doa atau ucapan..."
                          className="w-full rounded border border-[#CBD7EC] bg-white px-2.5 py-2 text-xs text-[#1D3B6E] outline-none"
                        />
                        <button
                          type="submit"
                          className="flex w-full items-center justify-center gap-1.5 rounded bg-[#1D3B6E] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Send className="h-3 w-3" />
                          <span>Kirim Konfirmasi</span>
                        </button>
                      </form>

                      <div className="mt-3 space-y-2 border-t border-[#CBD7EC] pt-2.5">
                        {displayedRsvps.slice(0, fullPage ? 12 : 2).map((entry) => (
                          <div key={entry.id} className="text-[11px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#1D3B6E]">
                                {entry.guestName}
                              </span>
                              <span className="text-[10px] font-medium text-[#3D5A8E]">
                                {entry.status}
                              </span>
                            </div>
                            <p className="text-[#475E88]">{entry.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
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
