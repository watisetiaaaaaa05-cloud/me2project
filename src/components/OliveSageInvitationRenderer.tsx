import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarHeart,
  CheckCircle2,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageSquareHeart,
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
import { normalizeExternalUrl } from '../utils/countdown';

interface OliveSageInvitationRendererProps {
  template: InvitationTemplate;
  formData: InvitationFormData;
  compact?: boolean;
  wideView?: boolean;
  fullPage?: boolean;
  rsvpEntries?: RsvpEntry[];
  onSubmitRsvp?: (entry: RsvpEntry) => void;
}

/* Crisp SVG Botanical Leaf Flourish Divider */
const LeafFlourish: React.FC<{ color?: string }> = ({ color = '#FAF7F0' }) => (
  <svg
    viewBox="0 0 120 20"
    className="mx-auto my-2.5 h-3.5 w-24 opacity-85"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M8 10 Q32 4 50 10 Q32 16 8 10 Z"
      stroke={color}
      strokeWidth="1"
    />
    <path
      d="M112 10 Q88 4 70 10 Q88 16 112 10 Z"
      stroke={color}
      strokeWidth="1"
    />
    <circle cx="60" cy="10" r="2.2" fill={color} />
    <path
      d="M54 10 L48 6 M66 10 L72 6"
      stroke={color}
      strokeWidth="1"
      strokeLinecap="round"
    />
  </svg>
);

/* Arched Botanical Wreath Crown (Top or Bottom Mirror) */
const BotanicalArchWreath: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 320 96"
    className={`mx-auto w-full max-w-[290px] text-[#535E43] ${
      flip ? 'rotate-180' : ''
    }`}
    fill="none"
    aria-hidden="true"
  >
    {/* Curved Olive Stems */}
    <path
      d="M22 86 C58 24, 118 14, 152 24"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M298 86 C262 24, 202 14, 168 24"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    {/* Left Leaves & Blossoms */}
    <path
      d="M42 62 C30 50, 34 38, 48 44 C48 54, 45 58, 42 62 Z"
      fill="#8E997B"
      fillOpacity="0.45"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M66 44 C56 30, 64 20, 76 28 C74 37, 70 41, 66 44 Z"
      fill="#8E997B"
      fillOpacity="0.35"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M96 31 C88 18, 99 10, 109 20 C105 27, 101 30, 96 31 Z"
      fill="#8E997B"
      fillOpacity="0.45"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M126 23 C124 11, 136 8, 141 19 C136 22, 131 23, 126 23 Z"
      fill="#8E997B"
      fillOpacity="0.35"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M55 68 C67 66, 73 75, 62 80 C56 76, 55 72, 55 68 Z"
      fill="#8E997B"
      fillOpacity="0.3"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M84 48 C96 46, 100 56, 89 60 C85 56, 84 52, 84 48 Z"
      fill="#8E997B"
      fillOpacity="0.4"
      stroke="currentColor"
      strokeWidth="1"
    />

    {/* Right Leaves & Blossoms (Mirrored) */}
    <path
      d="M278 62 C290 50, 286 38, 272 44 C272 54, 275 58, 278 62 Z"
      fill="#8E997B"
      fillOpacity="0.45"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M254 44 C264 30, 256 20, 244 28 C246 37, 250 41, 254 44 Z"
      fill="#8E997B"
      fillOpacity="0.35"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M224 31 C232 18, 221 10, 211 20 C215 27, 219 30, 224 31 Z"
      fill="#8E997B"
      fillOpacity="0.45"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M194 23 C196 11, 184 8, 179 19 C184 22, 189 23, 194 23 Z"
      fill="#8E997B"
      fillOpacity="0.35"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M265 68 C253 66, 247 75, 258 80 C264 76, 265 72, 265 68 Z"
      fill="#8E997B"
      fillOpacity="0.3"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M236 48 C224 46, 220 56, 231 60 C235 56, 236 52, 236 48 Z"
      fill="#8E997B"
      fillOpacity="0.4"
      stroke="currentColor"
      strokeWidth="1"
    />

    {/* Subtle Tiny Dots */}
    <circle cx="160" cy="18" r="2.2" fill="currentColor" />
    <circle cx="114" cy="36" r="1.5" fill="currentColor" />
    <circle cx="206" cy="36" r="1.5" fill="currentColor" />
  </svg>
);

/* Architectural Classic Pavilion & Trees Line-Art SVG */
const VenueLineArtSvg: React.FC = () => (
  <svg
    viewBox="0 0 360 140"
    className="mx-auto w-full max-w-[330px] text-[#E8E2D2]"
    fill="none"
    aria-hidden="true"
  >
    {/* Ground & Steps */}
    <line x1="12" y1="128" x2="348" y2="128" stroke="currentColor" strokeWidth="1" />
    <line x1="40" y1="120" x2="320" y2="120" stroke="currentColor" strokeWidth="0.9" />

    {/* Left Botanical Foliage */}
    <path
      d="M28 120 C16 95, 18 68, 38 62 C36 45, 58 42, 64 58 C78 55, 86 76, 74 92 L74 120"
      stroke="currentColor"
      strokeWidth="0.95"
      strokeOpacity="0.8"
    />
    <path
      d="M46 120 V80 M46 92 L35 80 M46 86 L58 76"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeOpacity="0.65"
    />

    {/* Right Botanical Foliage */}
    <path
      d="M332 120 C344 95, 342 68, 322 62 C324 45, 302 42, 296 58 C282 55, 274 76, 286 92 L286 120"
      stroke="currentColor"
      strokeWidth="0.95"
      strokeOpacity="0.8"
    />
    <path
      d="M314 120 V80 M314 92 L325 80 M314 86 L302 76"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeOpacity="0.65"
    />

    {/* Main Classic Pavilion Roof & Facade */}
    <rect x="82" y="54" width="196" height="66" stroke="currentColor" strokeWidth="1.05" />
    <path d="M74 54 L112 34 L248 34 L286 54 Z" stroke="currentColor" strokeWidth="1.05" />
    {/* Center Pediment Arch */}
    <path d="M138 54 L180 24 L222 54" stroke="currentColor" strokeWidth="1.2" />
    <rect x="148" y="42" width="64" height="12" rx="6" stroke="currentColor" strokeWidth="0.9" />

    {/* Arched Windows Left */}
    <path d="M96 118 V80 A10 10 0 0 1 116 80 V118" stroke="currentColor" strokeWidth="0.9" />
    <path d="M124 118 V80 A10 10 0 0 1 144 80 V118" stroke="currentColor" strokeWidth="0.9" />
    <line x1="106" y1="70" x2="106" y2="118" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.6" />
    <line x1="134" y1="70" x2="134" y2="118" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.6" />

    {/* Grand Entrance Arch */}
    <path d="M160 120 V74 A20 20 0 0 1 200 74 V120" stroke="currentColor" strokeWidth="1.2" />
    <path d="M167 120 V78 A13 13 0 0 1 193 78 V120" stroke="currentColor" strokeWidth="0.8" />

    {/* Arched Windows Right */}
    <path d="M216 118 V80 A10 10 0 0 1 236 80 V118" stroke="currentColor" strokeWidth="0.9" />
    <path d="M244 118 V80 A10 10 0 0 1 264 80 V118" stroke="currentColor" strokeWidth="0.9" />
    <line x1="226" y1="70" x2="226" y2="118" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.6" />
    <line x1="254" y1="70" x2="254" y2="118" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.6" />

    {/* Courtyard Fountain Center */}
    <ellipse cx="180" cy="126" rx="22" ry="3.5" fill="#535E43" stroke="currentColor" strokeWidth="0.9" />
    <path d="M180 123 V111 M172 114 Q180 107 188 114" stroke="currentColor" strokeWidth="0.85" />
  </svg>
);

/* 4 Fine Line-Art Illustrations for Timeline */
const TimelineIllustration: React.FC<{ step: 1 | 2 | 3 | 4 }> = ({ step }) => {
  if (step === 1) {
    // Guests gathering line-art
    return (
      <svg viewBox="0 0 80 48" className="mx-auto h-11 w-20 text-[#535E43]" fill="none" aria-hidden="true">
        <circle cx="22" cy="13" r="4" stroke="currentColor" strokeWidth="1.1" />
        <path d="M16 42 V24 C16 20, 28 20, 28 24 V42" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="40" cy="11" r="4.2" stroke="currentColor" strokeWidth="1.1" />
        <path d="M33 42 V22 C33 18, 47 18, 47 22 V42" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="58" cy="13" r="4" stroke="currentColor" strokeWidth="1.1" />
        <path d="M52 42 V24 C52 20, 64 20, 64 24 V42" stroke="currentColor" strokeWidth="1.1" />
        <path d="M12 42 H68" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.5" />
      </svg>
    );
  }
  if (step === 2) {
    // Interlocked Wedding Rings + Tiny Leaves
    return (
      <svg viewBox="0 0 80 48" className="mx-auto h-11 w-20 text-[#535E43]" fill="none" aria-hidden="true">
        <circle cx="33" cy="25" r="10.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="47" cy="25" r="10.5" stroke="currentColor" strokeWidth="1.2" />
        <path d="M40 12 L43 8 L46 12 L43 15 Z" stroke="currentColor" strokeWidth="1" />
        <path d="M18 32 C12 27, 14 20, 20 23" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <path d="M62 32 C68 27, 66 20, 60 23" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }
  if (step === 3) {
    // Three-Tier Celebration Cake Line-Art
    return (
      <svg viewBox="0 0 80 48" className="mx-auto h-11 w-20 text-[#535E43]" fill="none" aria-hidden="true">
        <rect x="20" y="32" width="40" height="10" rx="2" stroke="currentColor" strokeWidth="1.1" />
        <rect x="25" y="23" width="30" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.1" />
        <rect x="31" y="14" width="18" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.1" />
        <path d="M37 14 V9 M43 14 V9" stroke="currentColor" strokeWidth="1" />
        <circle cx="37" cy="7.5" r="1.2" fill="currentColor" />
        <circle cx="43" cy="7.5" r="1.2" fill="currentColor" />
        <path d="M16 42 H64" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }
  // Sparkling Glasses + Ribbon Closing
  return (
    <svg viewBox="0 0 80 48" className="mx-auto h-11 w-20 text-[#535E43]" fill="none" aria-hidden="true">
      <path d="M29 12 L34 25 C34 28, 39 28, 39 25 L36 12 Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M51 12 L46 25 C46 28, 41 28, 41 25 L44 12 Z" stroke="currentColor" strokeWidth="1.1" />
      <line x1="35" y1="28" x2="33" y2="41" stroke="currentColor" strokeWidth="1.1" />
      <line x1="45" y1="28" x2="47" y2="41" stroke="currentColor" strokeWidth="1.1" />
      <line x1="28" y1="41" x2="38" y2="41" stroke="currentColor" strokeWidth="1.1" />
      <line x1="42" y1="41" x2="52" y2="41" stroke="currentColor" strokeWidth="1.1" />
      <path d="M40 5 V9 M36 7 L38 10 M44 7 L42 10" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
};

/* Scroll Reveal Wrapper anchored to invitation scroll root */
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
          if (entry.isIntersecting) {
            setVisible(true);
          }
        });
      },
      {
        root: isFullPage ? null : scrollRootRef.current,
        threshold: 0.08,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [scrollRootRef, isFullPage]);

  return (
    <div
      ref={blockRef}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const OliveSageInvitationRenderer: React.FC<
  OliveSageInvitationRendererProps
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
  const [showGalleryDrawer, setShowGalleryDrawer] = useState(false);
  const [showCoordinatorDrawer, setShowCoordinatorDrawer] = useState(false);
  const [showRsvpForm, setShowRsvpForm] = useState(() => fullPage);
  const [copiedMapLink, setCopiedMapLink] = useState(false);

  // RSVP State
  const [guestName, setGuestName] = useState(formData.guestName || '');
  const [guestStatus, setGuestStatus] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [guestMessage, setGuestMessage] = useState('');
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>([
    {
      id: 'zaitun-sample-1',
      guestName: 'Hendra & Keluarga',
      status: 'Hadir',
      guestCount: 2,
      message:
        'Selamat menempuh hidup baru Raka & Nadira! InsyaAllah kami hadir mendoakan yang terbaik.',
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
    const started = musicPlayerRef.current.start();
    setIsMusicPlaying(started);
  };

  const handleContainerScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setScrollY(el.scrollTop);
  };

  const scrollToInternalSection = (sectionId: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#${sectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyLocation = async () => {
    const target = formData.mapsLink || formData.venueAddress;
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target);
      setCopiedMapLink(true);
      setTimeout(() => setCopiedMapLink(false), 2000);
    } catch {
      setCopiedMapLink(true);
      setTimeout(() => setCopiedMapLink(false), 2000);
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
    const newEntry: RsvpEntry = {
      id: `rsvp-${Date.now()}`,
      guestName: guestName.trim(),
      status: guestStatus,
      guestCount: guestStatus === 'Hadir' ? guestCount : 0,
      message:
        guestMessage.trim() ||
        'Turut berbahagia dan mendoakan kelancaran hari bahagia.',
      submittedAt: 'Baru saja',
    };
    if (onSubmitRsvp) {
      onSubmitRsvp(newEntry);
    } else {
      setRsvpList((prev) => [newEntry, ...prev]);
    }
    setGuestName('');
    setGuestMessage('');
  };

  // Smooth scroll-linked values for Hero Envelope & Heart Card
  const heroProgress = Math.min(1, Math.max(0, scrollY / 190));
  const heartRisePx = Math.round(heroProgress * 28);
  const flapScaleY = 1 - heroProgress * 0.45;
  const backdropParallaxPx = Math.round(heroProgress * 22);

  const coupleTitle =
    formData.groomName && formData.brideName
      ? `${formData.groomName.split(',')[0]} & ${formData.brideName.split(',')[0]}`
      : formData.hostOrHonoree || 'Raka & Nadira';

  const initials = coupleTitle
    .split('&')
    .map((part) => part.trim().charAt(0).toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join(' & ');

  const timelineItems = [
    {
      step: 1 as const,
      time: formData.akadTime || '15.30 WIB',
      title: 'Penyambutan Tamu',
      desc: 'Berkumpul hangat di taman pendopo sambil menantikan dimulainya prosesi sakral.',
    },
    {
      step: 2 as const,
      time: '16.00 WIB',
      title: 'Prosesi Akad & Janji Suci',
      desc: 'Momen paling khidmat dan penuh haru saat ikrar pernikahan diucapkan.',
    },
    {
      step: 3 as const,
      time: formData.receptionTime || '17.00 WIB',
      title: 'Resepsi & Jamuan Malam',
      desc: 'Santap malam bersama, alunan musik lembut, serta sesi ramah tamah keluarga.',
    },
    {
      step: 4 as const,
      time: '21.30 WIB',
      title: 'Penutupan Acara',
      desc: 'Terima kasih telah menjadi bagian indah dari lembaran awal kami.',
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
          ? 'w-full min-h-screen bg-[#535E43]'
          : `mx-auto w-full ${outerFrameWidth} transition-all duration-200`
      }
    >
      {/* Device Bezel or Full-Page Centered Canvas */}
      <div
        className={
          fullPage
            ? 'mx-auto w-full max-w-[680px] min-h-screen shadow-none sm:shadow-[0_12px_48px_rgba(15,23,42,0.18)]'
            : 'rounded-[34px] border-[8px] border-[#1E293B] bg-[#1E293B] shadow-2xl'
        }
      >
        {!fullPage && (
          <div className="flex items-center justify-center py-2">
            <div className="h-1.5 w-16 rounded-full bg-[#334155]" />
          </div>
        )}

        {/* Invitation Viewport Container */}
        <div
          className={
            fullPage
              ? 'relative bg-[#535E43]'
              : 'relative overflow-hidden rounded-[26px] bg-[#535E43]'
          }
        >
          <YouTubeBackgroundAudio
            url={effectiveMusicUrl}
            isPlaying={isMusicPlaying}
            title={activeTrackTitle}
            onFallbackAudio={handleYouTubeFallback}
          />
          {/* Floating Music Play / Pause Pill */}
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isMusicPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
            className={`${
              fullPage ? 'fixed right-4 bottom-4 z-40' : 'absolute right-3 bottom-3 z-30'
            } inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#FAF7F0]/45 bg-[#3B432F]/90 px-3 py-1.5 text-[11px] font-semibold text-[#FAF7F0] shadow-lg backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer`}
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

          {/* Scrollable Content */}
          <div
            ref={scrollContainerRef}
            onScroll={fullPage ? undefined : handleContainerScroll}
            className={`relative bg-[#535E43] text-[#FAF7F0] ${
              fullPage
                ? 'min-h-screen'
                : `overflow-y-auto scroll-smooth ${viewportHeight}`
            }`}
          >
            {/* 1. HERO SECTION: Sunlit Garden + Interactive Envelope & Lace Heart Card */}
            <div className="relative overflow-hidden pb-10">
              {/* Atmospheric Sunlit Garden Backdrop with Parallax */}
              <img
                src="/assets/aistudio/zaitun_sage_cover_1795275620843.jpg"
                alt="Latar taman bunga zaitun"
                referrerPolicy="no-referrer"
                style={{
                  transform: `translateY(${backdropParallaxPx}px) scale(1.06)`,
                }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-150"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2F3724]/70 via-[#3F4931]/45 to-[#535E43]" />

              {/* Top Micro-Nav Bar (Translated cleanly to Indonesian) */}
              <nav
                aria-label="Navigasi dalam undangan"
                className="relative z-10 flex items-center justify-between gap-2 px-4 pt-4 pb-3 text-[11px] font-medium tracking-wide text-[#FAF7F0]/90"
              >
                <button
                  type="button"
                  onClick={() => scrollToInternalSection('olive-lokasi')}
                  className="hover:text-white cursor-pointer"
                >
                  Lokasi
                </button>
                <button
                  type="button"
                  onClick={() => scrollToInternalSection('olive-timeline')}
                  className="hover:text-white cursor-pointer"
                >
                  Susunan Acara
                </button>
                <button
                  type="button"
                  onClick={() => scrollToInternalSection('olive-detail')}
                  className="hover:text-white cursor-pointer"
                >
                  Detail
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRsvpForm(true);
                    scrollToInternalSection('olive-rsvp');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Konfirmasi
                </button>
              </nav>

              {/* Animated Envelope + Heart Card */}
              <div className="relative z-10 mx-auto mt-3 flex max-w-[270px] flex-col items-center px-3 pt-2">
                {/* Pop-Out Scalloped Lace Heart Card rising on scroll */}
                <div
                  style={{
                    transform: `translateY(-${heartRisePx}px)`,
                  }}
                  className="relative z-10 -mb-14 flex h-44 w-48 flex-col items-center justify-center transition-transform duration-200 ease-out"
                >
                  {/* Scalloped Heart Card SVG Background */}
                  <svg
                    viewBox="0 0 200 185"
                    className="absolute inset-0 h-full w-full drop-shadow-xl"
                    aria-hidden="true"
                  >
                    <path
                      d="M100 172 C55 142 12 108 12 62 C12 31 37 12 63 12 C81 12 94 22 100 35 C106 22 119 12 137 12 C163 12 188 31 188 62 C188 108 145 142 100 172 Z"
                      fill="#7D886B"
                      stroke="#F6F2E9"
                      strokeWidth="5"
                      strokeDasharray="6 3"
                    />
                    <path
                      d="M100 162 C61 135 22 104 22 63 C22 38 42 22 63 22 C79 22 92 31 100 44 C108 31 121 22 137 22 C158 22 178 38 178 63 C178 104 139 135 100 162 Z"
                      fill="#6D785B"
                      stroke="#FAF7F0"
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                    />
                  </svg>

                  <div className="relative z-10 -mt-3 px-4 text-center text-[#FAF7F0]">
                    <p className="font-display text-lg italic leading-tight">
                      Hari Pernikahan
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-[#F3EAD8]">
                      {coupleTitle}
                    </p>
                    <p className="mt-0.5 text-[9.5px] tracking-widest uppercase text-[#FAF7F0]/85 tabular-nums">
                      {formData.eventDate || '10 Oktober 2026'}
                    </p>
                  </div>
                </div>

                {/* Ivory Envelope Pocket */}
                <div className="relative z-20 flex h-32 w-56 flex-col items-center justify-end overflow-hidden rounded-b-xl rounded-t-sm border border-[#DED5C3] bg-[#F4EFE4] shadow-2xl">
                  {/* Top Envelope Flap */}
                  <div
                    style={{
                      transform: `scaleY(${flapScaleY})`,
                      transformOrigin: 'top center',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-16 transition-transform duration-200"
                  >
                    <svg viewBox="0 0 224 64" className="h-full w-full" fill="none">
                      <path
                        d="M0 0 L112 56 L224 0"
                        fill="#ECE5D6"
                        stroke="#D4C9B3"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </div>

                  {/* Envelope Bottom Creases */}
                  <svg
                    viewBox="0 0 224 128"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    fill="none"
                  >
                    <path
                      d="M0 128 L86 58 M224 128 L138 58"
                      stroke="#D8CEBA"
                      strokeWidth="1"
                    />
                  </svg>

                  {/* Monogram Wax Seal */}
                  <div className="relative z-20 mb-8 flex h-9 w-9 items-center justify-center rounded-full border border-[#C6BA9F] bg-[#EAE2D0] text-[9px] font-display font-semibold text-[#535E43] shadow-sm">
                    {initials || 'R&N'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToInternalSection('olive-greeting')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F0]/20 px-3.5 py-1 text-[10px] font-medium tracking-wider uppercase text-[#FAF7F0] backdrop-blur-xs transition-colors hover:bg-[#FAF7F0]/30 cursor-pointer"
                >
                  <span>Gulir ke Bawah untuk Membuka</span>
                </button>
              </div>
            </div>

            {/* 2. CREAM GREETING & SAVE THE DATE CARD (CURVED BOTTOM) */}
            <div id="olive-greeting" className="bg-[#535E43]">
              <div className="rounded-b-[180px] bg-[#FAF7F0] px-5 pt-6 pb-10 text-center text-[#3B432F] shadow-sm">
                <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                  <BotanicalArchWreath />

                  {/* Oval Cameo Couple Portrait */}
                  <div className="mx-auto -mt-4 h-32 w-24 overflow-hidden rounded-full border-2 border-[#C7BFA9] bg-[#E8E2D4] p-1 shadow-sm">
                    <img
                      src={
                        formData.photoUrl ||
                        '/assets/aistudio/wedding_ivory_editorial_1794875054663.jpg'
                      }
                      alt={coupleTitle}
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-medium italic text-[#475138]">
                    {formData.guestName?.trim()
                      ? `Kepada Yth. ${formData.guestName.trim()}`
                      : 'Kepada Keluarga & Sahabat!'}
                  </h3>
                  <p className="mx-auto mt-2.5 max-w-[260px] text-xs leading-relaxed text-[#5C664D]">
                    {formData.openingQuote ||
                      'Ini adalah undangan resmi pernikahan kami! Anda menerimanya karena kami sangat menantikan kehadiran dan doa restu Anda di hari istimewa bersama kami.'}
                  </p>

                  {/* Parents Info */}
                  {(formData.groomParents || formData.brideParents) && (
                    <div className="mx-auto mt-4 max-w-[265px] space-y-1 border-y border-[#E2DCCB] py-3 text-[11px] text-[#5C664D]">
                      <p className="font-semibold text-[#3B432F]">
                        {formData.groomName || 'Raka Pratama'}
                      </p>
                      {formData.groomParents && <p>{formData.groomParents}</p>}
                      <p className="font-display text-sm italic text-[#7D886B]">&amp;</p>
                      <p className="font-semibold text-[#3B432F]">
                        {formData.brideName || 'Nadira Kusuma'}
                      </p>
                      {formData.brideParents && <p>{formData.brideParents}</p>}
                    </div>
                  )}

                  <div className="mt-6">
                    <p className="font-display text-2xl italic text-[#475138]">
                      Simpan Tanggal
                    </p>
                    <p className="mt-1 text-[11px] text-[#5C664D]">
                      Di sinilah perjalanan abadi kami dimulai
                    </p>
                    <p className="mt-1 text-xs font-semibold tracking-widest uppercase text-[#3B432F] tabular-nums">
                      {formData.eventDate || '10 Oktober 2026'}
                    </p>
                  </div>

                  <div className="mt-2">
                    <BotanicalArchWreath flip />
                  </div>
                </ScrollRevealBlock>
              </div>
            </div>

            {/* 3. LOKASI ACARA + ARCHITECTURAL PAVILION LINE-ART */}
            <div
              id="olive-lokasi"
              className="scroll-mt-4 bg-[#535E43] px-5 py-10 text-center text-[#FAF7F0]"
            >
              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h3 className="font-display text-2xl italic text-[#FAF7F0]">
                  Lokasi Acara
                </h3>
                <p className="mt-2 text-xs tracking-widest uppercase text-[#E4DEC9] tabular-nums">
                  {formData.eventDate || '10 Oktober 2026'}
                </p>

                <LeafFlourish />

                <p className="mt-2 text-sm font-semibold tracking-wide text-white">
                  &ldquo;{formData.venueName || 'Pendopo Taman Asri'}&rdquo;
                </p>
                <p className="mx-auto mt-1 max-w-[260px] text-xs leading-relaxed text-[#E2DDD0]">
                  {formData.venueAddress ||
                    'Jl. Kemang Selatan Raya No. 38, Jakarta Selatan'}
                </p>

                <div className="mt-5">
                  <VenueLineArtSvg />
                </div>

                <button
                  type="button"
                  onClick={() => setShowMapDrawer((prev) => !prev)}
                  className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#FAF7F0] px-6 py-2 text-[11px] font-bold tracking-wider uppercase text-[#3B432F] shadow-sm transition-colors hover:bg-white cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Lihat di Peta</span>
                </button>

                {showMapDrawer && (
                  <div className="mx-auto mt-4 max-w-[280px] rounded-xl border border-[#FAF7F0]/25 bg-[#3F4931] p-3.5 text-left text-xs">
                    <p className="font-semibold text-white">
                      {formData.venueName}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#E2DDD0]">
                      {formData.venueAddress}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyLocation}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-[#FAF7F0]/40 px-2.5 py-1.5 text-[11px] font-semibold text-[#FAF7F0] cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedMapLink ? 'Tersalin' : 'Salin Link'}</span>
                      </button>
                      {normalizeExternalUrl(formData.mapsLink) && (
                        <a
                          href={normalizeExternalUrl(formData.mapsLink)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#FAF7F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#3B432F]"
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

            {/* 4. OVAL CREAM TIMELINE SECTION WITH 4 LINE-ART ILLUSTRATIONS */}
            <div id="olive-timeline" className="scroll-mt-4 bg-[#535E43] px-3 py-2">
              <div className="rounded-[170px] bg-[#FAF7F0] px-5 py-8 text-center text-[#3B432F] shadow-sm">
                <BotanicalArchWreath />

                <h3 className="mt-2 font-display text-2xl italic text-[#475138]">
                  Susunan Acara
                </h3>

                <div className="mt-6 space-y-6">
                  {timelineItems.map((item, idx) => (
                    <ScrollRevealBlock
                      key={item.step}
                      scrollRootRef={scrollContainerRef}
                      delayMs={idx * 90}
                    >
                      <TimelineIllustration step={item.step} />
                      <p className="mt-2 font-display text-xl font-medium text-[#3B432F] tabular-nums">
                        {item.time}
                      </p>
                      <p className="mt-1 text-[11px] font-bold tracking-wider uppercase text-[#475138]">
                        {item.title}
                      </p>
                      <p className="mx-auto mt-1 max-w-[230px] text-[11px] leading-relaxed text-[#5C664D]">
                        {item.desc}
                      </p>
                      {idx < timelineItems.length - 1 && (
                        <div className="mt-4">
                          <LeafFlourish color="#7D886B" />
                        </div>
                      )}
                    </ScrollRevealBlock>
                  ))}
                </div>

                <div className="mt-6">
                  <BotanicalArchWreath flip />
                </div>
              </div>
            </div>

            {/* 5. DRESS CODE & HARAPAN / DUKUNGAN ACARA */}
            <div
              id="olive-detail"
              className="relative scroll-mt-4 overflow-hidden bg-[#535E43] px-6 py-10 text-center text-[#FAF7F0]"
            >
              {/* Side Delicate Tulip Floral Line-Art Accent */}
              <svg
                viewBox="0 0 60 220"
                className="pointer-events-none absolute top-6 right-0 h-52 w-12 text-[#FAF7F0]/35"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M42 210 C32 160, 44 100, 28 36"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <path
                  d="M28 36 C16 24, 24 8, 36 16 C40 24, 34 32, 28 36 Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <path
                  d="M34 115 C16 105, 14 88, 28 95 C32 103, 34 109, 34 115 Z"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </svg>

              <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                <h3 className="font-display text-2xl italic text-[#FAF7F0]">
                  Kode Busana
                </h3>
                <p className="mx-auto mt-2.5 max-w-[270px] text-xs leading-relaxed text-[#E2DDD0]">
                  Kami tidak menetapkan aturan busana yang kaku—kenakan pakaian
                  yang paling nyaman dan menawan bagi Anda. Mohon berkenan
                  menghindari warna putih polos maupun merah menyala agar
                  nuansa foto tetap serasi.
                </p>

                <div className="my-6">
                  <LeafFlourish />
                </div>

                <h3 className="font-display text-2xl italic text-[#FAF7F0]">
                  Harapan Kami
                </h3>
                <p className="mx-auto mt-2.5 max-w-[270px] text-xs leading-relaxed text-[#E2DDD0]">
                  Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami.
                  Bila berencana mengirimkan tanda kasih, dukungan Anda akan
                  menjadi bagian hangat yang memperindah hari bahagia kami.
                </p>

                <button
                  type="button"
                  onClick={() => setShowGiftDrawer((prev) => !prev)}
                  className="mt-5 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#FAF7F0] px-6 py-2 text-[11px] font-bold tracking-wider uppercase text-[#3B432F] shadow-sm transition-colors hover:bg-white cursor-pointer"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>Kirim Tanda Kasih</span>
                </button>

                {showGiftDrawer && (
                  <div className="mx-auto mt-4 max-w-[275px] rounded-xl border border-[#FAF7F0]/30 bg-[#3F4931] p-4 text-left text-xs text-[#FAF7F0]">
                    <p className="font-semibold text-white">
                      Amplop Digital &amp; Tanda Kasih
                    </p>
                    <p className="mt-1 text-[11px] text-[#E2DDD0]">
                      Transfer Bank (BCA / Mandiri) a.n. {coupleTitle}
                    </p>
                    <div className="mt-2.5 rounded-lg bg-[#2E3623] p-2.5 font-mono text-[11px] text-[#F3EAD8] tabular-nums">
                      BCA · 5480-1122-8900
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <LeafFlourish />
                </div>
              </ScrollRevealBlock>
            </div>

            {/* 6. OVAL CREAM CARD: GALERI MOMEN, KONTAK HARI-H & FORMULIR TAMU */}
            <div id="olive-rsvp" className="scroll-mt-4 bg-[#535E43] px-3 pb-4">
              <div className="rounded-[170px] bg-[#FAF7F0] px-5 py-8 text-center text-[#3B432F] shadow-sm">
                <ScrollRevealBlock scrollRootRef={scrollContainerRef} isFullPage={fullPage}>
                  <BotanicalArchWreath />

                  {/* Galeri & Grup Momen */}
                  <div className="mt-2">
                    <h3 className="font-display text-2xl italic text-[#475138]">
                      Galeri Momen
                    </h3>
                    <p className="mx-auto mt-2 max-w-[260px] text-xs leading-relaxed text-[#5C664D]">
                      Kami menyiapkan ruang berbagi foto agar seluruh tamu dapat
                      mengenang momen hangat serta melihat hasil dokumentasi
                      resmi acara bersama kami.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowGalleryDrawer((prev) => !prev)}
                      className="mt-3.5 inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#535E43] px-5 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#FAF7F0] transition-colors hover:bg-[#3F4931] cursor-pointer"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>Buka Galeri Momen</span>
                    </button>

                    {showGalleryDrawer && (
                      <div className="mx-auto mt-3 grid max-w-[260px] grid-cols-2 gap-2 rounded-xl border border-[#DFD8C5] bg-white p-2.5">
                        <img
                          src="/assets/aistudio/zaitun_sage_cover_1795275620843.jpg"
                          alt="Pratinjau momen taman"
                          referrerPolicy="no-referrer"
                          className="h-20 w-full rounded-lg object-cover"
                        />
                        <img
                          src="/assets/aistudio/wedding_ivory_editorial_1794875054663.jpg"
                          alt="Pratinjau momen mempelai"
                          referrerPolicy="no-referrer"
                          className="h-20 w-full rounded-lg object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div className="my-4">
                    <LeafFlourish color="#7D886B" />
                  </div>

                  {/* Kontak Hari Acara */}
                  <div>
                    <h3 className="font-display text-2xl italic text-[#475138]">
                      Kontak Hari Acara
                    </h3>
                    <p className="mx-auto mt-2 max-w-[260px] text-xs leading-relaxed text-[#5C664D]">
                      Bila memiliki pertanyaan seputar arah lokasi atau jadwal
                      pada hari-H, Anda dapat menghubungi koordinator acara
                      kami — Nadia.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCoordinatorDrawer((prev) => !prev)}
                      className="mt-3.5 inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#535E43] px-5 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#FAF7F0] transition-colors hover:bg-[#3F4931] cursor-pointer"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Hubungi Koordinator</span>
                    </button>

                    {showCoordinatorDrawer && (
                      <div className="mx-auto mt-3 max-w-[260px] rounded-xl border border-[#DFD8C5] bg-white p-3 text-xs text-[#3B432F]">
                        <p className="font-semibold">Meja Penyambutan &amp; Koordinator</p>
                        <p className="mt-1 text-[11px] text-[#5C664D]">
                          Koordinator Lapangan: Nadia (Pintu Masuk Pendopo Utama,
                          mulai pukul 15.00 WIB).
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="my-4">
                    <LeafFlourish color="#7D886B" />
                  </div>

                  {/* Formulir Tamu / RSVP */}
                  <div>
                    <h3 className="font-display text-2xl italic text-[#475138]">
                      Formulir Tamu
                    </h3>
                    <p className="mx-auto mt-2 max-w-[260px] text-xs leading-relaxed text-[#5C664D]">
                      Mohon konfirmasikan kehadiran Anda sebelum tanggal acara
                      agar kami dapat mempersiapkan tempat dan jamuan dengan
                      sebaik-baiknya.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowRsvpForm((prev) => !prev)}
                      className="mt-3.5 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#535E43] px-6 py-2 text-[11px] font-semibold tracking-wider uppercase text-[#FAF7F0] transition-colors hover:bg-[#3F4931] cursor-pointer"
                    >
                      <MessageSquareHeart className="h-3.5 w-3.5" />
                      <span>Isi Formulir Tamu</span>
                    </button>

                    {showRsvpForm && (
                      <div className="mx-auto mt-4 max-w-[275px] rounded-xl border border-[#DFD8C5] bg-white p-3.5 text-left text-xs shadow-sm">
                        <p className="font-semibold text-[#3B432F]">
                          Konfirmasi Kehadiran &amp; Ucapan
                        </p>
                        <form onSubmit={handleRsvpSubmit} className="mt-2.5 space-y-2">
                          <input
                            type="text"
                            required
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            placeholder="Nama Lengkap Anda"
                            className="w-full rounded-md border border-[#D8CEBA] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#3B432F] outline-none focus:border-[#535E43]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={guestStatus}
                              onChange={(e) =>
                                setGuestStatus(
                                  e.target.value as 'Hadir' | 'Berhalangan'
                                )
                              }
                              className="rounded-md border border-[#D8CEBA] bg-[#FAF7F0] px-2 py-2 text-xs text-[#3B432F] outline-none focus:border-[#535E43]"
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
                              className="rounded-md border border-[#D8CEBA] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#3B432F] tabular-nums outline-none focus:border-[#535E43]"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={guestMessage}
                            onChange={(e) => setGuestMessage(e.target.value)}
                            placeholder="Tulis doa atau ucapan hangat..."
                            className="w-full rounded-md border border-[#D8CEBA] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#3B432F] outline-none focus:border-[#535E43]"
                          />
                          <button
                            type="submit"
                            className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#535E43] px-3 py-2 text-xs font-semibold text-[#FAF7F0] cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                            <span>Kirim Konfirmasi</span>
                          </button>
                        </form>

                        {/* Recent Wishes */}
                        <div className="mt-3 space-y-2 border-t border-[#E6DFCE] pt-2.5">
                          {displayedRsvps.slice(0, fullPage ? 12 : 3).map((entry) => (
                            <div key={entry.id} className="space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[#3B432F]">
                                  {entry.guestName}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#535E43]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {entry.status}
                                </span>
                              </div>
                              <p className="text-[11px] leading-snug text-[#5C664D]">
                                {entry.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <BotanicalArchWreath flip />
                  </div>
                </ScrollRevealBlock>
              </div>
            </div>

            {/* 7. CLOSING GARDEN FOOTER */}
            <div className="relative overflow-hidden px-5 py-10 text-center text-[#FAF7F0]">
              <img
                src="/assets/aistudio/zaitun_sage_cover_1795275620843.jpg"
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
              />
              <div className="pointer-events-none absolute inset-0 bg-[#2E3623]/75" />

              <div className="relative z-10 mx-auto max-w-[270px]">
                <CalendarHeart className="mx-auto h-5 w-5 text-[#E8DFC9]" />
                <p className="mt-3 text-xs leading-relaxed text-[#E8E2D2]">
                  Anda menerima undangan ini secara istimewa! Di hari penuh
                  makna bagi kami, kehadiran Anda di sisi kami adalah kebahagiaan
                  terbesar.
                </p>
                <p className="mt-3 font-display text-2xl italic text-white">
                  Kami Menantikan Anda!
                </p>
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#E2DDD0]/80">
                  <Heart className="h-3 w-3 text-[#DFC18A]" />
                  <span>{coupleTitle}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Home Bar + Quick Music Indicator */}
        {!fullPage && (
          <div className="flex items-center justify-between px-6 py-2">
            <span className="inline-flex items-center gap-1 text-[10px] text-[#94A3B8]">
              <Music className="h-3 w-3" />
              <span>{isMusicPlaying ? 'Musik Aktif' : 'Audio Siap'}</span>
            </span>
            <div className="h-1 w-20 rounded-full bg-[#334155]" />
            <span className="text-[10px] text-[#94A3B8]">{template.name.split(' ')[0]}</span>
          </div>
        )}
      </div>
    </div>
  );
};
