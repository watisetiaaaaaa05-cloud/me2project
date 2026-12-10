import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Camera,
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
  Sparkles,
  Utensils,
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
import { normalizeExternalUrl } from '../utils/countdown';

interface EspressoWaxInvitationRendererProps {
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

/* Botanical Monogram Emblem (R | N) */
const BotanicalMonogramBadge: React.FC<{
  leftInitial: string;
  rightInitial: string;
  dark?: boolean;
}> = ({ leftInitial, rightInitial, dark = false }) => (
  <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
    <svg
      viewBox="0 0 64 64"
      className={`h-full w-full ${dark ? 'text-[#EAE1D5]' : 'text-[#4A3525]'}`}
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <line
        x1="32"
        y1="14"
        x2="32"
        y2="50"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeOpacity="0.55"
      />
      {/* Delicate olive twig accent */}
      <path
        d="M42 48 C48 44, 52 38, 53 31"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.7"
      />
      <path
        d="M48 42 C52 41, 55 43, 52 46 C49 46, 48 44, 48 42 Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
      <path
        d="M51 35 C55 34, 57 37, 54 39 C51 39, 51 37, 51 35 Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
    </svg>
    <span
      className={`absolute top-2.5 left-3.5 font-display text-sm font-medium ${
        dark ? 'text-[#FAF7F0]' : 'text-[#3B281E]'
      }`}
    >
      {leftInitial}
    </span>
    <span
      className={`absolute right-3.5 bottom-2.5 font-display text-sm font-medium ${
        dark ? 'text-[#FAF7F0]' : 'text-[#3B281E]'
      }`}
    >
      {rightInitial}
    </span>
  </div>
);

/* Fine Leaf Sprig Flourish */
const EspressoSprig: React.FC<{ light?: boolean }> = ({ light = false }) => (
  <svg
    viewBox="0 0 64 16"
    className={`mx-auto my-2 h-3.5 w-14 ${
      light ? 'text-[#E7DAC8]/75' : 'text-[#7C634E]/80'
    }`}
    fill="none"
    aria-hidden="true"
  >
    <path d="M10 8 H54" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.5" />
    <path d="M26 8 C29 4, 34 4, 32 8 C34 12, 29 12, 26 8 Z" fill="currentColor" fillOpacity="0.45" />
    <path d="M38 8 C35 4, 30 4, 32 8 C30 12, 35 12, 38 8 Z" fill="currentColor" fillOpacity="0.45" />
  </svg>
);

export const EspressoWaxInvitationRenderer: React.FC<
  EspressoWaxInvitationRendererProps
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
  const [showAllGallery, setShowAllGallery] = useState(false);
  const [copiedMap, setCopiedMap] = useState(false);

  // RSVP State
  const [guestName, setGuestName] = useState(formData.guestName || '');
  const [guestStatus, setGuestStatus] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState(2);
  const [guestMessage, setGuestMessage] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>([
    {
      id: 'exp-1',
      guestName: 'Bapak Hendrawan & Keluarga',
      status: 'Hadir',
      guestCount: 2,
      message: 'Selamat menempuh hidup baru, semoga langgeng dan penuh berkah.',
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
    return () => {
      musicPlayerRef.current?.dispose();
      customAudioRef.current?.pause();
    };
  }, []);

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
    musicPlayerRef.current.setTrackIndex(formData.musicTrackIndex ?? 0);
    setIsMusicPlaying(musicPlayerRef.current.start());
  };

  const scrollToSection = (id: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const el = container.querySelector<HTMLElement>(`#${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      id: `exp-rsvp-${Date.now()}`,
      guestName: guestName.trim(),
      status: guestStatus,
      guestCount: guestStatus === 'Hadir' ? guestCount : 0,
      message:
        guestMessage.trim() || 'Turut berbahagia dan mendoakan hari istimewa Anda.',
      submittedAt: 'Baru saja',
    };
    if (onSubmitRsvp) {
      onSubmitRsvp(nextEntry);
    } else {
      setRsvpList((prev) => [nextEntry, ...prev]);
    }
    setGuestName('');
    setGuestMessage('');
    setRsvpSubmitted(true);
    setTimeout(() => setRsvpSubmitted(false), 3500);
  };

  const groomFirst = (formData.groomName || 'Bagas').split(',')[0].trim();
  const brideFirst = (formData.brideName || 'Sinta').split(',')[0].trim();
  const leftInitial = groomFirst.charAt(0).toUpperCase() || 'B';
  const rightInitial = brideFirst.charAt(0).toUpperCase() || 'S';

  // Scroll-driven motion for Hero Floral & Wax Envelope Reveal
  const heroProgress = Math.min(1, Math.max(0, scrollY / 240));
  const sealLift = Math.min(1, Math.max(0, (scrollY - 380) / 260));

  const customGallerySources = Array.from(
    new Set(
      [
        (formData.photoUrl || '').trim(),
        ...(formData.galleryPhotos || []).map((u) => (u || '').trim()),
      ].filter(Boolean)
    )
  ).slice(0, 6);

  const galleryImages =
    customGallerySources.length > 0
      ? customGallerySources.map((src, idx) => ({
          src,
          alt: `Galeri momen ${idx + 1}`,
        }))
      : [
          {
            src: '/assets/aistudio/brown_couple_studio.jpg',
            alt: 'Potret mempelai utama',
          },
          {
            src: '/assets/aistudio/brown_couple_closing.jpg',
            alt: 'Potret mempelai bersama',
          },
          {
            src: '/assets/aistudio/espresso_couple_sunset.jpg',
            alt: 'Momen prewedding studio',
          },
          {
            src: '/assets/aistudio/wedding_ivory_editorial.jpg',
            alt: 'Kebersamaan mempelai',
          },
        ];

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
          ? 'w-full min-h-screen bg-[#F7F3EC]'
          : `mx-auto w-full ${outerFrameWidth} transition-all duration-200`
      }
    >
      <div
        className={
          fullPage
            ? 'mx-auto w-full max-w-[680px] min-h-screen shadow-none sm:shadow-[0_12px_48px_rgba(15,23,42,0.1)]'
            : 'rounded-[34px] border-[8px] border-[#1E293B] bg-[#1E293B] shadow-2xl'
        }
      >
        {/* Speaker Bar */}
        {!fullPage && (
          <div className="flex items-center justify-center py-2">
            <div className="h-1.5 w-16 rounded-full bg-[#334155]" />
          </div>
        )}

        <div
          className={
            fullPage
              ? 'relative bg-[#F7F3EC]'
              : 'relative overflow-hidden rounded-[26px] bg-[#F7F3EC]'
          }
        >
          <YouTubeBackgroundAudio
            url={effectiveMusicUrl}
            isPlaying={isMusicPlaying}
            title={activeTrackTitle}
            onFallbackAudio={handleYouTubeFallback}
          />
          {/* Floating Music Toggle */}
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isMusicPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
            className={`${
              fullPage ? 'fixed right-4 bottom-4 z-40' : 'absolute right-3 bottom-3 z-30'
            } inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#D4C3A3]/70 bg-[#3B281E]/90 px-3 py-1.5 text-[11px] font-semibold text-[#FAF7F0] shadow-lg backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer`}
          >
            {isMusicPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#DFC18A]" />
                <span>Jeda Musik</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#DFC18A]" />
                <span>Putar Musik</span>
              </>
            )}
          </button>

          {/* Scrollable Invitation Canvas */}
          <div
            ref={scrollContainerRef}
            onScroll={(e) => {
              if (!fullPage) setScrollY(e.currentTarget.scrollTop);
            }}
            className={`relative bg-[#F7F3EC] text-[#3B281E] ${
              fullPage
                ? 'min-h-screen'
                : `overflow-y-auto scroll-smooth ${viewportHeight}`
            }`}
          >
            {/* 1. HERO EDITORIAL IVORY & ESPRESSO COVER */}
            <div className="relative overflow-hidden bg-[#F7F3EC] px-5 pt-4 pb-8 text-center">
              {/* Top Indonesian Micro-Nav */}
              <nav
                aria-label="Navigasi undangan espresso"
                className="flex items-center justify-between gap-2 border-b border-[#E3D9CA] pb-3 text-[10px] font-semibold tracking-widest uppercase text-[#5C4433]"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection('exp-welcome')}
                  className="hover:text-[#3B281E] cursor-pointer"
                >
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('exp-story')}
                  className="hover:text-[#3B281E] cursor-pointer"
                >
                  Kisah Kami
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('exp-details')}
                  className="hover:text-[#3B281E] cursor-pointer"
                >
                  Detail
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('exp-rsvp')}
                  className="hover:text-[#3B281E] cursor-pointer"
                >
                  RSVP
                </button>
              </nav>

              <div className="mt-5">
                <BotanicalMonogramBadge
                  leftInitial={leftInitial}
                  rightInitial={rightInitial}
                />
              </div>

              <h3 className="mt-4 font-display text-3xl font-medium italic leading-tight text-[#3B281E]">
                {groomFirst}
                <span className="my-0.5 block text-lg not-italic text-[#8C7055]">
                  &amp;
                </span>
                {brideFirst}
              </h3>

              <p className="mt-3 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C4433] tabular-nums">
                {formData.eventDate || '23 Agustus 2026'}
              </p>
              <p className="mt-0.5 text-[10px] tracking-[0.18em] uppercase text-[#7C634E]">
                {formData.venueName || 'Jakarta Selatan'}
              </p>
              {formData.guestName?.trim() && (
                <p className="mt-2 inline-block rounded-full border border-[#D4C3AE] bg-white/80 px-3 py-0.5 text-[10px] font-semibold text-[#3B281E]">
                  Kepada Yth: {formData.guestName.trim()}
                </p>
              )}

              {/* Soft Botanical Rose Floral Strip with Parallax */}
              <div
                style={{
                  transform: `translateY(${Math.round(heroProgress * 10)}px)`,
                }}
                className="mt-5 overflow-hidden rounded-xl border border-[#E3D9CA] transition-transform duration-150"
              >
                <img
                  src="/assets/aistudio/espresso_wax_envelope_1795278766862.jpg"
                  alt="Amplop bersegel lilin dan bunga mawar gading"
                  referrerPolicy="no-referrer"
                  className="h-44 w-full object-cover"
                />
              </div>
            </div>

            {/* 2. SELAMAT DATANG (WARM SAND SECTION) */}
            <div
              id="exp-welcome"
              className="scroll-mt-4 bg-[#EAE1D5] px-6 py-8 text-center text-[#3B281E]"
            >
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h4 className="font-display text-2xl italic text-[#3B281E]">
                  Selamat Datang!
                </h4>
                <EspressoSprig />
                <p className="mx-auto mt-2 max-w-[270px] text-xs leading-relaxed text-[#5C4433]">
                  {formData.openingQuote ||
                    'Kami sangat berbahagia dapat berbagi salah satu hari paling bermakna dalam hidup kami bersama Anda. Dengan penuh hormat kami mengundang Anda menghadiri pernikahan kami.'}
                </p>
              </ScrollRevealBlock>
            </div>

            {/* 3. KISAH KAMI (IVORY SECTION) */}
            <div
              id="exp-story"
              className="scroll-mt-4 bg-[#F7F3EC] px-6 py-9 text-center"
            >
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#4A3525]">
                  Kisah Kami
                </p>
                <EspressoSprig />

                <div className="mx-auto mt-3 max-w-[265px] overflow-hidden rounded-lg border border-[#E3D9CA] bg-white p-1.5 shadow-sm">
                  <img
                    src={
                      formData.photoUrl ||
                      '/assets/aistudio/espresso_couple_sunset_1795278767969.jpg'
                    }
                    alt={`${groomFirst} dan ${brideFirst}`}
                    referrerPolicy="no-referrer"
                    className="h-44 w-full rounded object-cover"
                  />
                </div>

                <p className="mt-4 font-display text-base italic text-[#3B281E]">
                  Setiap momen memiliki maknanya tersendiri
                </p>
                <p className="mx-auto mt-2 max-w-[265px] text-xs leading-relaxed text-[#5C4433]">
                  Kisah kami berawal dari persahabatan sederhana, tumbuh menjadi
                  kasih yang saling menguatkan, dan kini mengantarkan kami pada
                  janji suci seumur hidup.
                </p>

                {/* Parents Summary */}
                {(formData.groomParents || formData.brideParents) && (
                  <div className="mx-auto mt-4 max-w-[270px] border-t border-[#E3D9CA] pt-3 text-[11px] text-[#5C4433]">
                    <p className="font-semibold text-[#3B281E]">{formData.groomName}</p>
                    {formData.groomParents && <p>{formData.groomParents}</p>}
                    <p className="my-1 font-display italic text-[#8C7055]">&amp;</p>
                    <p className="font-semibold text-[#3B281E]">{formData.brideName}</p>
                    {formData.brideParents && <p>{formData.brideParents}</p>}
                  </div>
                )}
              </ScrollRevealBlock>
            </div>

            {/* 4. DETAIL ACARA (DEEP ESPRESSO #3B281E) */}
            <div
              id="exp-details"
              className="scroll-mt-4 bg-[#3B281E] px-6 py-9 text-center text-[#FAF7F0]"
            >
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#EAE1D5]">
                  Detail Acara
                </p>
                <EspressoSprig light />

                <div className="mx-auto mt-5 max-w-[260px] space-y-4 text-left text-xs">
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#D4C3A3]" />
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider uppercase text-[#D4C3A3]">
                        Tanggal
                      </p>
                      <p className="mt-0.5 text-[#FAF7F0] tabular-nums">
                        {formData.eventDate || '23 Agustus 2026'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Heart className="mt-0.5 h-4 w-4 shrink-0 text-[#D4C3A3]" />
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider uppercase text-[#D4C3A3]">
                        Akad / Pemberkatan
                      </p>
                      <p className="mt-0.5 text-[#FAF7F0] tabular-nums">
                        {formData.akadTime || '16.00 WIB'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-[#D4C3A3]" />
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider uppercase text-[#D4C3A3]">
                        Resepsi
                      </p>
                      <p className="mt-0.5 text-[#FAF7F0] tabular-nums">
                        {formData.receptionTime || '18.00 WIB'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4C3A3]" />
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider uppercase text-[#D4C3A3]">
                        Lokasi
                      </p>
                      <p className="mt-0.5 font-semibold text-[#FAF7F0]">
                        {formData.venueName || 'Pendopo Dharmawangsa'}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#E3D9CA]">
                        {formData.venueAddress || 'Jakarta Selatan'}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMapDrawer((prev) => !prev)}
                  className="mt-6 inline-flex min-h-[38px] items-center gap-1.5 border border-[#D4C3A3]/70 px-5 py-2 text-[11px] font-semibold tracking-wider uppercase text-[#FAF7F0] transition-colors hover:bg-[#4A3525] cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Cara Menuju Lokasi</span>
                </button>

                {showMapDrawer && (
                  <div className="mx-auto mt-4 max-w-[270px] rounded-lg border border-[#D4C3A3]/35 bg-[#2D1E16] p-3.5 text-left text-xs">
                    <p className="font-semibold text-[#FAF7F0]">
                      {formData.venueName}
                    </p>
                    <p className="mt-1 text-[11px] text-[#E3D9CA]">
                      {formData.venueAddress}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={handleCopyMap}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-[#D4C3A3]/50 px-2.5 py-1.5 text-[11px] font-semibold text-[#FAF7F0] cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedMap ? 'Tersalin' : 'Salin Link'}</span>
                      </button>
                      {normalizeExternalUrl(formData.mapsLink) && (
                        <a
                          href={normalizeExternalUrl(formData.mapsLink)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-[#D4C3A3] px-2.5 py-1.5 text-[11px] font-semibold text-[#3B281E]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Google Maps</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </ScrollRevealBlock>
            </div>

            {/* 5. AMPLOP SEGEL LILIN INTERAKTIF + SUSUNAN ACARA HARIAN */}
            <div className="bg-[#F7F3EC] px-6 py-9 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                {/* Scroll-linked Wax Seal Envelope visual */}
                <div className="relative mx-auto max-w-[240px]">
                  <div
                    style={{
                      transform: `translateY(-${Math.round(sealLift * 14)}px)`,
                    }}
                    className="overflow-hidden rounded-xl border border-[#DFD4C2] bg-white p-2 shadow-md transition-transform duration-200"
                  >
                    <img
                      src="/assets/aistudio/espresso_wax_envelope_1795278766862.jpg"
                      alt="Amplop segel lilin"
                      referrerPolicy="no-referrer"
                      className="h-36 w-full rounded-lg object-cover"
                    />
                  </div>
                </div>

                <p className="mt-7 text-xs font-semibold tracking-[0.22em] uppercase text-[#4A3525]">
                  Susunan Acara Harian
                </p>
                <EspressoSprig />

                <div className="mx-auto mt-4 max-w-[240px] space-y-3 text-left text-xs">
                  {[
                    {
                      icon: Sparkles,
                      time: formData.akadTime || '16.00',
                      label: 'Prosesi Akad / Pemberkatan',
                    },
                    {
                      icon: Camera,
                      time: '17.00',
                      label: 'Sesi Foto Bersama',
                    },
                    {
                      icon: Utensils,
                      time: formData.receptionTime || '18.00',
                      label: 'Jamuan Resepsi',
                    },
                    {
                      icon: Music,
                      time: '21.00',
                      label: 'Ramah Tamah & Penutup',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-3 border-b border-[#E7DED0] pb-2.5 last:border-b-0"
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#7C634E]" />
                        <span className="w-14 shrink-0 font-semibold text-[#3B281E] tabular-nums">
                          {item.time}
                        </span>
                        <span className="text-[#5C4433]">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 6. KODE BUSANA (CIRCULAR PALETTE SWATCHES) */}
            <div className="bg-[#EAE1D5] px-6 py-8 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#3B281E]">
                  Kode Busana
                </p>
                <EspressoSprig />

                <div className="mt-4 flex items-center justify-center gap-3">
                  {['#F7F3EC', '#D4C3A3', '#9C8D73', '#4A3525', '#5E5C3E'].map(
                    (hex) => (
                      <span
                        key={hex}
                        aria-hidden="true"
                        style={{ backgroundColor: hex }}
                        className="h-7 w-7 rounded-full border border-[#3B281E]/20 shadow-sm"
                      />
                    )
                  )}
                </div>

                <p className="mx-auto mt-4 max-w-[250px] text-xs leading-relaxed text-[#5C4433]">
                  Kami akan sangat berbahagia apabila Anda berkenan memadukan
                  busana sesuai palet warna hangat pernikahan kami.
                </p>
              </ScrollRevealBlock>
            </div>

            {/* 7. KUTIPAN CINTA & TANDA KASIH */}
            <div className="bg-[#F7F3EC] px-6 py-8 text-center">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <div className="mx-auto max-w-[270px] rounded-lg border border-[#E3D9CA] bg-gradient-to-br from-[#F3ECE2] via-[#EAE1D5] to-[#DFD3C3] p-5 shadow-inner">
                  <div className="rounded bg-[#FAF7F0]/85 px-4 py-5 backdrop-blur-xs">
                    <p className="font-display text-sm italic leading-relaxed text-[#3B281E]">
                      &ldquo;Cinta adalah saat kebahagiaan orang yang kita kasihi
                      menjadi lebih utama daripada kebahagiaan diri sendiri.&rdquo;
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <Gift className="mx-auto h-5 w-5 text-[#7C634E]" />
                  <p className="mt-2 text-xs font-semibold tracking-[0.22em] uppercase text-[#3B281E]">
                    Tanda Kasih &amp; Kado
                  </p>
                  <p className="mx-auto mt-2 max-w-[250px] text-xs leading-relaxed text-[#5C4433]">
                    Doa restu dan kata-kata hangat Anda adalah hadiah terindah
                    bagi kami. Bila ingin memberikan tanda kasih, dapat disalurkan
                    melalui detail berikut.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowGiftDrawer((prev) => !prev)}
                    className="mt-4 inline-flex min-h-[36px] items-center justify-center border border-[#8C7055] px-5 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#4A3525] hover:bg-[#EAE1D5] cursor-pointer"
                  >
                    Selengkapnya
                  </button>

                  {showGiftDrawer && (
                    <div className="mx-auto mt-3 max-w-[260px] rounded-lg border border-[#D4C3A3] bg-white p-3.5 text-left text-xs shadow-sm">
                      <p className="font-semibold text-[#3B281E]">
                        Rekening Tanda Kasih
                      </p>
                      <p className="mt-1 text-[11px] text-[#5C4433]">
                        Bank Mandiri · 1240-0088-7712 a.n. {groomFirst} &amp;{' '}
                        {brideFirst}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 8. GALERI FOTO GRID */}
            {galleryImages.length > 0 && (
              <div className="bg-[#F7F3EC] px-6 pt-2 pb-9 text-center">
                <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                  <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#3B281E]">
                    Galeri
                  </p>
                  <EspressoSprig />

                  <div
                    className={`mt-4 grid gap-2 ${
                      galleryImages.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                    }`}
                  >
                    {(showAllGallery
                      ? galleryImages
                      : galleryImages.slice(0, 4)
                    ).map((img, i) => (
                      <div
                        key={`${img.src}-${i}`}
                        className={`overflow-hidden rounded border border-[#E3D9CA] bg-white p-1 ${
                          i === 1 && galleryImages.length >= 3 ? 'row-span-2' : ''
                        }`}
                      >
                        <img
                          src={img.src}
                          alt={img.alt}
                          referrerPolicy="no-referrer"
                          className={`w-full rounded-xs object-cover object-top ${
                            i === 1 && galleryImages.length >= 3
                              ? 'h-full min-h-[150px]'
                              : 'h-24'
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  {galleryImages.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllGallery((prev) => !prev)}
                      className="mt-4 inline-flex min-h-[36px] items-center justify-center border border-[#8C7055] px-5 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#4A3525] hover:bg-[#EAE1D5] cursor-pointer"
                    >
                      {showAllGallery ? 'Tampilkan Ringkas' : 'Lihat Semua'}
                    </button>
                  )}
                </ScrollRevealBlock>
              </div>
            )}

            {/* 9. RSVP (DEEP ESPRESSO + GOLD WAX SEAL) */}
            <div
              id="exp-rsvp"
              className="relative scroll-mt-4 overflow-hidden bg-[#3B281E] px-6 py-9 text-center text-[#FAF7F0]"
            >
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <p className="text-sm font-semibold tracking-[0.24em] uppercase text-[#FAF7F0]">
                  RSVP
                </p>
                <p className="mx-auto mt-2 max-w-[240px] text-[11px] leading-relaxed text-[#E3D9CA]">
                  Mohon konfirmasikan kehadiran Anda agar kami dapat menyiapkan
                  penyambutan terbaik.
                </p>

                <form
                  onSubmit={handleRsvpSubmit}
                  className="mx-auto mt-5 max-w-[260px] space-y-2.5 text-left"
                >
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Nama Lengkap Anda"
                    className="w-full border border-[#D4C3A3]/45 bg-transparent px-3 py-2 text-xs text-[#FAF7F0] placeholder:text-[#D4C3A3]/65 outline-none focus:border-[#D4C3A3]"
                  />
                  <select
                    value={guestStatus}
                    onChange={(e) =>
                      setGuestStatus(e.target.value as 'Hadir' | 'Berhalangan')
                    }
                    className="w-full border border-[#D4C3A3]/45 bg-[#3B281E] px-3 py-2 text-xs text-[#FAF7F0] outline-none focus:border-[#D4C3A3]"
                  >
                    <option value="Hadir">Saya akan hadir</option>
                    <option value="Berhalangan">Maaf, berhalangan hadir</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    disabled={guestStatus === 'Berhalangan'}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value) || 1)}
                    placeholder="Jumlah Tamu"
                    className="w-full border border-[#D4C3A3]/45 bg-transparent px-3 py-2 text-xs text-[#FAF7F0] tabular-nums outline-none focus:border-[#D4C3A3]"
                  />
                  <textarea
                    rows={2}
                    value={guestMessage}
                    onChange={(e) => setGuestMessage(e.target.value)}
                    placeholder="Ucapan & doa untuk mempelai..."
                    className="w-full border border-[#D4C3A3]/45 bg-transparent px-3 py-2 text-xs text-[#FAF7F0] placeholder:text-[#D4C3A3]/65 outline-none focus:border-[#D4C3A3]"
                  />
                  <button
                    type="submit"
                    className="flex min-h-[38px] w-full items-center justify-center gap-1.5 bg-[#8C7055] px-4 py-2 text-xs font-semibold tracking-widest uppercase text-white transition-colors hover:bg-[#9E8063] cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    <span>Kirim</span>
                  </button>
                </form>

                {rsvpSubmitted && (
                  <p className="mt-2.5 text-[11px] font-medium text-[#DFC18A]">
                    Terima kasih, konfirmasi kehadiran Anda tercatat.
                  </p>
                )}

                {/* Recent RSVP entries */}
                <div className="mx-auto mt-5 max-w-[260px] space-y-2 border-t border-[#D4C3A3]/25 pt-3 text-left">
                  {displayedRsvps.slice(0, fullPage ? 12 : 2).map((entry) => (
                    <div key={entry.id} className="text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#FAF7F0]">
                          {entry.guestName}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#DFC18A]">
                          <CheckCircle2 className="h-3 w-3" />
                          {entry.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#E3D9CA]">{entry.message}</p>
                    </div>
                  ))}
                </div>

                {/* Embossed Bronze Wax Seal Stamp */}
                <div className="mt-6 flex justify-end">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#B39367] bg-gradient-to-br from-[#A68459] to-[#6E5333] shadow-lg">
                    <span className="font-display text-xs font-semibold tracking-wider text-[#FAF7F0]">
                      {leftInitial}|{rightInitial}
                    </span>
                  </div>
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 10. CLOSING THANK YOU SCENIC FOOTER */}
            <div className="bg-[#F7F3EC] pt-8 text-center text-[#3B281E]">
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h4 className="font-display text-2xl italic text-[#3B281E]">
                  Kami Menantikan Anda!
                </h4>
                <Heart className="mx-auto my-2 h-3.5 w-3.5 fill-[#4A3525] text-[#4A3525]" />
                <p className="text-xs text-[#5C4433]">
                  Dengan cinta, {groomFirst} &amp; {brideFirst}
                </p>
                <div className="relative mt-5 h-36 overflow-hidden">
                  <img
                    src="/assets/aistudio/zaitun_sage_cover_1795275620843.jpg"
                    alt="Pemandangan taman acara"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3B281E]/60 via-transparent to-[#F7F3EC]/50" />
                </div>
              </ScrollRevealBlock>
            </div>
          </div>
        </div>

        {/* Bottom Home Indicator */}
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
