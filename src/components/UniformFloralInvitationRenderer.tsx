import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  Copy,
  Gift,
  Heart,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Music,
  Pause,
} from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import {
  FloralColorPalette,
  GiftAccountItem,
  InvitationFormData,
  InvitationTemplate,
  RsvpEntry,
} from '../types/invitation';
import {
  AMBIENT_TRACKS,
  DEFAULT_YOUTUBE_MUSIC_URL,
  extractYouTubeVideoId,
  GentleInvitationMusicPlayer,
  getMusicDisplayTitle,
  isDirectAudioUrl,
} from '../utils/ambientMusic';
import { YouTubeBackgroundAudio } from './YouTubeBackgroundAudio';
import {
  DEFAULT_BRIDE_COUPLE_FOCUS,
  DEFAULT_GROOM_COUPLE_FOCUS,
  DEFAULT_SOLO_FOCUS,
  normalizeExternalUrl,
  normalizeInstagramLink,
  parseGiftAccountsFromText,
  useLiveCountdown,
} from '../utils/countdown';

interface UniformFloralInvitationRendererProps {
  template: InvitationTemplate;
  formData: InvitationFormData;
  compact?: boolean;
  wideView?: boolean;
  fullPage?: boolean;
  rsvpEntries?: RsvpEntry[];
  onSubmitRsvp?: (entry: RsvpEntry) => void;
}

const DEFAULT_BLUE_PALETTE: FloralColorPalette = {
  primaryHex: '#2E4978',
  primaryDeepHex: '#1D335B',
  petalMidHex: '#5072A7',
  petalLightHex: '#A2B8DC',
  leafHex: '#8EA39D',
  goldAccentHex: '#C7A96D',
  surfaceHex: '#FCFCFA',
  footerHex: '#2C513D',
};

const SCRIPT_FONT_FAMILY = '"Great Vibes", "Playfair Display", Georgia, serif';

const extractFirstName = (fullName: string, fallback: string): string => {
  const cleaned = (fullName || '').split(',')[0].trim();
  if (!cleaned) return fallback;
  return cleaned.split(/\s+/)[0] || fallback;
};

const WATERCOLOR_FLORAL_FRAME_URL = '/assets/aistudio/image_9d07e4c2.png';

const isBlueWatercolorTheme = (palette: FloralColorPalette): boolean => {
  if (palette.ornamentStyle === 'anggrek-biru') return true;
  if (palette.ornamentStyle) return false;
  const hex = palette.primaryHex.toLowerCase();
  return hex === '#2e4978' || hex === '#1d335b';
};

/* Refined Javanese Gunungan & Gold Filigree Border for Adat Jawa Hitam Elegan (zero mix-blend-multiply) */
const JavaneseGoldArchBorder: React.FC<{
  goldHex: string;
  goldSoftHex: string;
  position: 'top' | 'bottom';
}> = ({ goldHex, goldSoftHex, position }) => {
  const isBottom = position === 'bottom';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative z-0 w-full overflow-hidden select-none ${
        isBottom ? 'pt-2 pb-1' : 'pt-1 pb-2'
      }`}
    >
      <svg
        viewBox="0 0 360 92"
        className={`mx-auto w-full ${isBottom ? 'h-[72px] rotate-180' : 'h-[86px]'}`}
        fill="none"
      >
        {/* Soft horizontal gold hairline & subtle corner brackets */}
        <path
          d="M16 14 H142 M218 14 H344"
          stroke={goldHex}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M22 20 H126 M234 20 H338"
          stroke={goldSoftHex}
          strokeOpacity="0.25"
          strokeWidth="0.7"
        />
        {/* Left Javanese Lung-Lungan Scrollwork */}
        <g stroke={goldHex} strokeOpacity="0.82" strokeWidth="1.25" strokeLinecap="round">
          <path d="M16 14 C16 44, 24 62, 40 76" />
          <path d="M16 26 C38 22, 54 32, 48 48 C43 58, 30 56, 30 46 C30 39, 38 38, 42 42" />
          <path d="M44 14 C64 20, 76 32, 72 45 C68 52, 59 50, 60 42" />
          <path d="M74 14 C92 16, 108 24, 114 34" strokeOpacity="0.55" />
          <circle cx="48" cy="48" r="1.8" fill={goldSoftHex} />
          <circle cx="26" cy="60" r="1.5" fill={goldSoftHex} />
        </g>
        {/* Right Javanese Lung-Lungan Scrollwork */}
        <g stroke={goldHex} strokeOpacity="0.82" strokeWidth="1.25" strokeLinecap="round">
          <path d="M344 14 C344 44, 336 62, 320 76" />
          <path d="M344 26 C322 22, 306 32, 312 48 C317 58, 330 56, 330 46 C330 39, 322 38, 318 42" />
          <path d="M316 14 C296 20, 284 32, 288 45 C292 52, 301 50, 300 42" />
          <path d="M286 14 C268 16, 252 24, 246 34" strokeOpacity="0.55" />
          <circle cx="312" cy="48" r="1.8" fill={goldSoftHex} />
          <circle cx="334" cy="60" r="1.5" fill={goldSoftHex} />
        </g>
        {/* Center Gunungan Crest */}
        <g transform="translate(180, 12)">
          <path
            d="M0 2 C10 14, 18 24, 22 36 C12 34, 6 38, 0 42 C-6 38, -12 34, -22 36 C-18 24, -10 14, 0 2 Z"
            stroke={goldSoftHex}
            strokeOpacity="0.88"
            strokeWidth="1.2"
            fill={goldHex}
            fillOpacity="0.14"
          />
          <path
            d="M0 10 L0 36 M-8 24 L8 24"
            stroke={goldSoftHex}
            strokeOpacity="0.7"
            strokeWidth="0.9"
          />
          <circle cx="0" cy="24" r="2.2" fill={goldSoftHex} />
        </g>
      </svg>
    </div>
  );
};

/* Rich Watercolor Anggrek Mutiara & Lily Muda Cluster SVG (multi-stop radial gradients + soft bleed + pearl center) */
const OrchidLilyWatercolorCluster: React.FC<{
  palette: FloralColorPalette;
  flipX?: boolean;
  className?: string;
}> = ({ palette, flipX = false, className = '' }) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <svg
      viewBox="0 0 240 160"
      className={`${flipX ? '-scale-x-100' : ''} ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter id={`wc-soft-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
        <filter id={`wc-edge-${uid}`} x="-12%" y="-12%" width="124%" height="124%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>

        {/* Watercolor background wash */}
        <radialGradient id={`wash-blue-${uid}`} cx="42%" cy="42%" r="58%">
          <stop offset="0%" stopColor={palette.petalMidHex} stopOpacity="0.34" />
          <stop offset="55%" stopColor={palette.petalLightHex} stopOpacity="0.22" />
          <stop offset="100%" stopColor={palette.surfaceHex} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`wash-leaf-${uid}`} cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor={palette.leafHex} stopOpacity="0.32" />
          <stop offset="65%" stopColor={palette.petalLightHex} stopOpacity="0.14" />
          <stop offset="100%" stopColor={palette.surfaceHex} stopOpacity="0" />
        </radialGradient>

        {/* Orchid petal watercolor radial washes */}
        <radialGradient id={`orchid-petal-deep-${uid}`} cx="70%" cy="55%" r="72%">
          <stop offset="0%" stopColor={palette.primaryDeepHex} stopOpacity="0.92" />
          <stop offset="45%" stopColor={palette.primaryHex} stopOpacity="0.82" />
          <stop offset="82%" stopColor={palette.petalMidHex} stopOpacity="0.68" />
          <stop offset="100%" stopColor={palette.petalLightHex} stopOpacity="0.58" />
        </radialGradient>
        <radialGradient id={`orchid-petal-mid-${uid}`} cx="50%" cy="68%" r="70%">
          <stop offset="0%" stopColor={palette.primaryHex} stopOpacity="0.86" />
          <stop offset="50%" stopColor={palette.petalMidHex} stopOpacity="0.72" />
          <stop offset="88%" stopColor={palette.petalLightHex} stopOpacity="0.62" />
          <stop offset="100%" stopColor={palette.primaryHex} stopOpacity="0.48" />
        </radialGradient>
        <radialGradient id={`orchid-petal-light-${uid}`} cx="35%" cy="35%" r="75%">
          <stop offset="0%" stopColor={palette.petalLightHex} stopOpacity="0.85" />
          <stop offset="55%" stopColor={palette.petalMidHex} stopOpacity="0.66" />
          <stop offset="100%" stopColor={palette.primaryHex} stopOpacity="0.52" />
        </radialGradient>

        {/* Soft Lily Muda watercolor gradient */}
        <linearGradient id={`lily-wash-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="42%" stopColor={palette.petalLightHex} stopOpacity="0.78" />
          <stop offset="85%" stopColor={palette.petalMidHex} stopOpacity="0.62" />
          <stop offset="100%" stopColor={palette.primaryHex} stopOpacity="0.46" />
        </linearGradient>

        {/* Tapered eucalyptus leaf gradient */}
        <linearGradient id={`leaf-grad-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.primaryDeepHex} stopOpacity="0.55" />
          <stop offset="45%" stopColor={palette.leafHex} stopOpacity="0.78" />
          <stop offset="100%" stopColor={palette.leafHex} stopOpacity="0.45" />
        </linearGradient>

        {/* Glossy Pearl Center Gradient */}
        <radialGradient id={`pearl-${uid}`} cx="34%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#EDF2FA" />
          <stop offset="82%" stopColor="#B8C7DC" />
          <stop offset="100%" stopColor="#7C92B0" />
        </radialGradient>
      </defs>

      {/* Soft wet-on-wet watercolor background blooms */}
      <ellipse
        cx="66"
        cy="54"
        rx="60"
        ry="44"
        fill={`url(#wash-blue-${uid})`}
        filter={`url(#wc-soft-${uid})`}
      />
      <ellipse
        cx="144"
        cy="34"
        rx="48"
        ry="32"
        fill={`url(#wash-leaf-${uid})`}
        filter={`url(#wc-soft-${uid})`}
      />

      {/* Organic curved eucalyptus stems & foliage */}
      <g>
        <path
          d="M6 10 C38 34, 72 58, 108 112"
          stroke={palette.leafHex}
          strokeOpacity="0.7"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M118 14 C140 28, 162 34, 194 26"
          stroke={palette.leafHex}
          strokeOpacity="0.65"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Tapered watercolor leaves (organic curves instead of rigid ellipses) */}
        <path
          d="M84 74 C93 62, 111 60, 116 68 C108 77, 94 79, 84 74 Z"
          fill={`url(#leaf-grad-${uid})`}
        />
        <path
          d="M86 73 C96 70, 106 68, 113 68"
          stroke={palette.surfaceHex}
          strokeOpacity="0.5"
          strokeWidth="0.7"
        />
        <path
          d="M104 54 C109 36, 124 27, 134 32 C131 46, 117 55, 104 54 Z"
          fill={`url(#leaf-grad-${uid})`}
          opacity="0.82"
        />
        <path
          d="M132 39 C143 29, 160 28, 166 36 C157 44, 142 46, 132 39 Z"
          fill={`url(#leaf-grad-${uid})`}
          opacity="0.75"
        />
        <path
          d="M58 98 C50 112, 54 126, 65 128 C70 116, 66 104, 58 98 Z"
          fill={`url(#leaf-grad-${uid})`}
          opacity="0.72"
        />
        <path
          d="M24 94 C14 106, 15 122, 24 126 C32 116, 31 102, 24 94 Z"
          fill={`url(#leaf-grad-${uid})`}
          opacity="0.78"
        />
      </g>

      {/* Delicate berry & botanical twigs */}
      <g stroke={palette.primaryDeepHex} strokeOpacity="0.52" strokeWidth="0.9">
        <path d="M124 24 C146 34, 168 41, 194 34" fill="none" />
        <path d="M152 36 C160 44, 170 48, 178 48" fill="none" />
        <path d="M90 92 C94 110, 96 124, 88 139" fill="none" />
        <circle cx="152" cy="36" r="2.7" fill={palette.primaryDeepHex} fillOpacity="0.75" />
        <circle cx="166" cy="34" r="2.4" fill={palette.primaryHex} fillOpacity="0.8" />
        <circle cx="180" cy="48" r="2.5" fill={palette.primaryDeepHex} fillOpacity="0.7" />
        <circle cx="194" cy="34" r="2.2" fill={palette.goldAccentHex} fillOpacity="0.88" />
        <circle cx="94" cy="116" r="2.6" fill={palette.primaryDeepHex} fillOpacity="0.72" />
        <circle cx="88" cy="132" r="2.1" fill={palette.goldAccentHex} fillOpacity="0.86" />
      </g>

      {/* HERO WATERCOLOR ORCHID (ANGGREK MUTIARA) */}
      <g transform="translate(56, 48)">
        {/* Soft watercolor bleed edge under orchid */}
        <circle
          cx="0"
          cy="2"
          r="30"
          fill={palette.petalMidHex}
          opacity="0.22"
          filter={`url(#wc-edge-${uid})`}
        />
        {/* Upper dorsal sepal (organic ruffled orchid shape) */}
        <path
          d="M0 0 C-14 -12, -16 -34, 0 -38 C16 -34, 14 -12, 0 0 Z"
          fill={`url(#orchid-petal-mid-${uid})`}
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.25"
          strokeWidth="0.65"
        />
        {/* Left & Right broad ruffled lateral petals */}
        <path
          d="M-2 2 C-16 -14, -42 -12, -40 4 C-38 18, -16 18, -2 2 Z"
          fill={`url(#orchid-petal-deep-${uid})`}
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.28"
          strokeWidth="0.65"
        />
        <path
          d="M2 2 C16 -14, 42 -12, 40 4 C38 18, 16 18, 2 2 Z"
          fill={`url(#orchid-petal-deep-${uid})`}
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.28"
          strokeWidth="0.65"
        />
        {/* Lower sepals */}
        <path
          d="M-3 4 C-22 10, -28 32, -12 36 C-2 36, 2 20, -3 4 Z"
          fill={`url(#orchid-petal-light-${uid})`}
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.22"
          strokeWidth="0.6"
        />
        <path
          d="M3 4 C22 10, 28 32, 12 36 C2 36, -2 20, 3 4 Z"
          fill={`url(#orchid-petal-light-${uid})`}
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.22"
          strokeWidth="0.6"
        />

        {/* Subtle translucent watercolor petal veining */}
        <g stroke={palette.primaryDeepHex} strokeOpacity="0.22" strokeWidth="0.6" strokeLinecap="round">
          <path d="M0 -4 Q-3 -18 0 -30" />
          <path d="M-5 -2 Q-20 -5 -32 0" />
          <path d="M-5 3 Q-18 8 -28 10" />
          <path d="M5 -2 Q20 -5 32 0" />
          <path d="M5 3 Q18 8 28 10" />
          <path d="M-4 8 Q-10 20 -12 29" />
          <path d="M4 8 Q10 20 12 29" />
        </g>

        {/* Orchid speckled labellum (lip) */}
        <path
          d="M0 -8 C9 -7, 13 3, 7 13 C4 18, -4 18, -7 13 C-13 3, -9 -7, 0 -8 Z"
          fill={palette.petalLightHex}
          fillOpacity="0.92"
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.45"
          strokeWidth="0.7"
        />
        <circle cx="-3" cy="6.5" r="0.9" fill={palette.primaryDeepHex} fillOpacity="0.8" />
        <circle cx="3" cy="6.5" r="0.9" fill={palette.primaryDeepHex} fillOpacity="0.8" />
        <circle cx="-1.5" cy="10.5" r="0.85" fill={palette.primaryDeepHex} fillOpacity="0.75" />
        <circle cx="1.8" cy="10.5" r="0.85" fill={palette.primaryDeepHex} fillOpacity="0.75" />
        <circle cx="0" cy="13" r="0.9" fill={palette.goldAccentHex} />

        {/* Glossy 3D Pearl Accent in Orchid Throat */}
        <circle
          cx="0"
          cy="1.5"
          r="5"
          fill={`url(#pearl-${uid})`}
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.18"
          strokeWidth="0.5"
        />
        <circle cx="-1.6" cy="-0.3" r="1.4" fill="#FFFFFF" fillOpacity="0.95" />
      </g>

      {/* COMPANION WATERCOLOR LILY (LILY MUDA) */}
      <g transform="translate(148, 26) scale(0.9)">
        <circle
          cx="0"
          cy="0"
          r="20"
          fill={palette.petalLightHex}
          opacity="0.25"
          filter={`url(#wc-edge-${uid})`}
        />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path
            key={deg}
            d="M0 0 C-7 -10, -6 -24, 0 -29 C6 -24, 7 -10, 0 0 Z"
            transform={`rotate(${deg})`}
            fill={`url(#lily-wash-${uid})`}
            stroke={palette.primaryHex}
            strokeOpacity="0.24"
            strokeWidth="0.55"
          />
        ))}
        {/* Delicate stamens & pollen anthers */}
        <g stroke={palette.goldAccentHex} strokeWidth="0.85" strokeLinecap="round">
          <line x1="0" y1="0" x2="-6" y2="-10" />
          <line x1="0" y1="0" x2="6" y2="-10" />
          <line x1="0" y1="0" x2="0" y2="-12" />
          <line x1="0" y1="0" x2="-9" y2="-3" />
          <line x1="0" y1="0" x2="9" y2="-3" />
        </g>
        <circle cx="-6" cy="-10" r="1.3" fill={palette.goldAccentHex} />
        <circle cx="6" cy="-10" r="1.3" fill={palette.goldAccentHex} />
        <circle cx="0" cy="-12" r="1.4" fill={palette.goldAccentHex} />
        <circle cx="0" cy="0" r="3" fill={`url(#pearl-${uid})`} />
      </g>

      {/* Delicate Watercolor Bud & Wispy Pampas Accent */}
      <g transform="translate(194, 18) rotate(24)">
        <path
          d="M0 -12 C6 -6, 6 6, 0 11 C-6 6, -6 -6, 0 -12 Z"
          fill={`url(#orchid-petal-mid-${uid})`}
          stroke={palette.primaryDeepHex}
          strokeOpacity="0.28"
          strokeWidth="0.6"
        />
        <path d="M-1 -9 C0 -3, 0 3, 0 9" stroke={palette.petalLightHex} strokeWidth="0.8" />
      </g>
    </svg>
  );
};

/* Center Watercolor Garland for non-blue palettes (e.g. Dusty Rose & Cream) */
const WatercolorCenterGarland: React.FC<{ palette: FloralColorPalette }> = ({
  palette,
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <svg
      viewBox="0 0 220 74"
      className="mx-auto h-16 w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`cg-petal-${uid}`} cx="45%" cy="45%" r="65%">
          <stop offset="0%" stopColor={palette.petalLightHex} stopOpacity="0.92" />
          <stop offset="65%" stopColor={palette.petalMidHex} stopOpacity="0.72" />
          <stop offset="100%" stopColor={palette.primaryHex} stopOpacity="0.54" />
        </radialGradient>
        <radialGradient id={`cg-pearl-${uid}`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#E6EDF7" />
          <stop offset="100%" stopColor="#94A8C4" />
        </radialGradient>
      </defs>
      {/* Cream pampas wisps */}
      <g stroke={palette.goldAccentHex} strokeOpacity="0.45" strokeWidth="0.9" strokeLinecap="round">
        <path d="M110 8 C92 14, 72 22, 54 32" />
        <path d="M110 8 C128 14, 148 22, 166 32" />
        <path d="M84 16 C78 10, 68 8, 58 10" />
        <path d="M136 16 C142 10, 152 8, 162 10" />
      </g>
      {/* Soft sage foliage */}
      <path
        d="M52 24 C62 15, 76 14, 80 22 C70 28, 58 29, 52 24 Z"
        fill={palette.leafHex}
        fillOpacity="0.58"
      />
      <path
        d="M168 24 C158 15, 144 14, 140 22 C150 28, 162 29, 168 24 Z"
        fill={palette.leafHex}
        fillOpacity="0.58"
      />
      {/* Left watercolor blossom */}
      <g transform="translate(88, 18)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 0 C-6 -8, -5 -16, 0 -18 C5 -16, 6 -8, 0 0 Z"
            transform={`rotate(${deg})`}
            fill={`url(#cg-petal-${uid})`}
          />
        ))}
        <circle cx="0" cy="0" r="2.6" fill={`url(#cg-pearl-${uid})`} />
      </g>
      {/* Right watercolor blossom */}
      <g transform="translate(132, 18)">
        {[18, 90, 162, 234, 306].map((deg) => (
          <path
            key={deg}
            d="M0 0 C-5 -7, -4 -14, 0 -16 C4 -14, 5 -7, 0 0 Z"
            transform={`rotate(${deg})`}
            fill={`url(#cg-petal-${uid})`}
          />
        ))}
        <circle cx="0" cy="0" r="2.4" fill={`url(#cg-pearl-${uid})`} />
      </g>
    </svg>
  );
};

const FloralArchBorder: React.FC<{
  palette: FloralColorPalette;
  position: 'top' | 'bottom';
}> = ({ palette, position }) => {
  const isBottom = position === 'bottom';

  if (palette.ornamentStyle === 'jawa-hitam' || palette.isDarkSurface) {
    return (
      <JavaneseGoldArchBorder
        goldHex={palette.primaryHex}
        goldSoftHex={palette.goldAccentHex}
        position={position}
      />
    );
  }

  const resolvedBorderUrl =
    palette.floralBorderUrl ||
    (isBlueWatercolorTheme(palette) ? WATERCOLOR_FLORAL_FRAME_URL : '');

  if (resolvedBorderUrl) {
    const isBlueOverlay = isBlueWatercolorTheme(palette);
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none relative z-0 w-full overflow-hidden select-none ${
          isBottom ? 'h-[82px] sm:h-[90px]' : 'h-[124px] sm:h-[136px]'
        }`}
      >
        {/* Real Watercolor Floral Frame Asset blended cleanly with horizontal & vertical radial feathering */}
        <div
          className="absolute inset-0"
          style={{
            maskImage: isBottom
              ? 'radial-gradient(125% 95% at 50% 96%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.82) 78%, rgba(0,0,0,0) 100%)'
              : 'radial-gradient(125% 95% at 50% 6%, rgba(0,0,0,1) 56%, rgba(0,0,0,0.82) 82%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: isBottom
              ? 'radial-gradient(125% 95% at 50% 96%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.82) 78%, rgba(0,0,0,0) 100%)'
              : 'radial-gradient(125% 95% at 50% 6%, rgba(0,0,0,1) 56%, rgba(0,0,0,0.82) 82%, rgba(0,0,0,0) 100%)',
          }}
        >
          <img
            src={resolvedBorderUrl}
            alt=""
            aria-hidden="true"
            style={{
              transform: isBottom ? 'translateY(6.2%)' : 'translateY(-6.2%)',
            }}
            className={`pointer-events-none absolute -left-[8%] h-auto w-[116%] max-w-none brightness-[1.04] contrast-[1.02] saturate-[1.06] mix-blend-multiply select-none ${
              isBottom ? 'bottom-0' : 'top-0'
            }`}
          />
        </div>

        {/* Layered Watercolor Anggrek Biru Mutiara & Lily Biru Muda accents in corners for Blue theme */}
        {isBlueOverlay &&
          (!isBottom ? (
            <div className="relative flex items-start justify-between">
              <OrchidLilyWatercolorCluster
                palette={palette}
                className="h-24 w-36 shrink-0 opacity-[0.84] mix-blend-multiply sm:h-28 sm:w-40"
              />
              <OrchidLilyWatercolorCluster
                palette={palette}
                flipX
                className="h-24 w-36 shrink-0 opacity-[0.84] mix-blend-multiply sm:h-28 sm:w-40"
              />
            </div>
          ) : (
            <div className="relative flex h-full items-end justify-between">
              <OrchidLilyWatercolorCluster
                palette={palette}
                className="h-16 w-28 shrink-0 -scale-y-100 opacity-[0.62] mix-blend-multiply sm:h-18 sm:w-32"
              />
              <OrchidLilyWatercolorCluster
                palette={palette}
                flipX
                className="h-16 w-28 shrink-0 -scale-y-100 opacity-[0.62] mix-blend-multiply sm:h-18 sm:w-32"
              />
            </div>
          ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative z-0 w-full overflow-hidden select-none ${
        isBottom ? 'pt-2' : ''
      }`}
    >
      <div
        className={`flex items-start justify-between ${
          isBottom ? 'rotate-180' : ''
        }`}
      >
        <OrchidLilyWatercolorCluster
          palette={palette}
          className="h-26 w-40 shrink-0 mix-blend-multiply sm:h-30 sm:w-44"
        />
        <div className="-mx-10 flex-1 pt-0.5 opacity-95 mix-blend-multiply">
          <WatercolorCenterGarland palette={palette} />
        </div>
        <OrchidLilyWatercolorCluster
          palette={palette}
          flipX
          className="h-26 w-40 shrink-0 mix-blend-multiply sm:h-30 sm:w-44"
        />
      </div>
    </div>
  );
};

/* Subtle botanical line-art watermark inside schedule ovals & gallery band */
const FloralLineArtOverlay: React.FC<{ strokeHex?: string }> = ({
  strokeHex = '#FFFFFF',
}) => (
  <svg
    viewBox="0 0 120 120"
    className="pointer-events-none h-24 w-24 opacity-[0.15]"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M22 92 C36 62, 60 42, 92 24"
      stroke={strokeHex}
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <path
      d="M72 34 C66 18, 76 12, 86 24 C78 32, 74 34, 72 34 Z"
      stroke={strokeHex}
      strokeWidth="0.95"
    />
    <path
      d="M54 54 C42 40, 52 28, 66 40 C60 48, 56 52, 54 54 Z"
      stroke={strokeHex}
      strokeWidth="0.95"
    />
    <path
      d="M84 56 C78 44, 92 38, 98 50 C92 56, 86 56, 84 56 Z"
      stroke={strokeHex}
      strokeWidth="0.95"
    />
    <circle cx="72" cy="46" r="3.8" stroke={strokeHex} strokeWidth="0.95" />
    <circle cx="92" cy="24" r="1.8" fill={strokeHex} fillOpacity="0.6" />
  </svg>
);

const CalligraphicMonogram: React.FC<{
  firstInitial: string;
  secondInitial: string;
  color?: string;
}> = ({ firstInitial, secondInitial, color = '#111827' }) => (
  <div
    className="relative mx-auto flex h-28 w-28 items-center justify-center select-none"
    aria-hidden="true"
  >
    <span
      style={{ fontFamily: SCRIPT_FONT_FAMILY, color }}
      className="-translate-x-5 -translate-y-4 text-[64px] leading-none"
    >
      {firstInitial}
    </span>
    <span
      style={{ fontFamily: SCRIPT_FONT_FAMILY, color }}
      className="translate-x-4 translate-y-4 text-[64px] leading-none"
    >
      {secondInitial}
    </span>
  </div>
);

export const UniformFloralInvitationRenderer: React.FC<
  UniformFloralInvitationRendererProps
> = ({
  template,
  formData,
  compact = false,
  wideView = false,
  fullPage = false,
  rsvpEntries,
  onSubmitRsvp,
}) => {
  const palette = template.floralPalette || DEFAULT_BLUE_PALETTE;
  const isDark = Boolean(palette.isDarkSurface);
  const textPrimary = palette.textPrimaryHex || (isDark ? '#F7F1E3' : '#111827');
  const textSecondary =
    palette.textSecondaryHex || (isDark ? '#D2C3A5' : '#475569');
  const headingColor = isDark ? palette.goldAccentHex : '#111827';
  const cardBg = palette.cardSurfaceHex || (isDark ? '#181511' : '#FFFFFF');
  const buttonText = palette.buttonTextHex || '#FFFFFF';
  const borderDivider = isDark
    ? 'rgba(199, 165, 99, 0.24)'
    : 'rgba(15, 23, 42, 0.06)';
  const photoBorder = isDark
    ? 'rgba(216, 184, 120, 0.55)'
    : 'rgba(15, 23, 42, 0.15)';
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const openingSectionRef = useRef<HTMLDivElement | null>(null);
  const musicPlayerRef = useRef<GentleInvitationMusicPlayer | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  const [isOpened, setIsOpened] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [showMusicBar, setShowMusicBar] = useState(false);
  const [trackIndex, setTrackIndex] = useState<number>(
    formData.musicTrackIndex ?? 0
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const nextIdx = formData.musicTrackIndex ?? 0;
    setTrackIndex(nextIdx);
    musicPlayerRef.current?.setTrackIndex(nextIdx);
  }, [formData.musicTrackIndex]);

  useEffect(() => {
    musicPlayerRef.current = new GentleInvitationMusicPlayer();
    musicPlayerRef.current.setTrackIndex(formData.musicTrackIndex ?? 0);
    return () => {
      musicPlayerRef.current?.dispose();
      if (customAudioRef.current) {
        customAudioRef.current.pause();
        customAudioRef.current = null;
      }
    };
  }, []);

  // Live real-time countdown derived from event date/time
  const akadDateText =
    formData.akadDate || formData.eventDate || 'Kamis, 31 Desember 2026';
  const { days, hours, minutes, seconds } = useLiveCountdown(
    akadDateText,
    formData.akadTime || '08.00 WIB',
    formData.eventStartDate
  );

  // RSVP / Wishes state
  const [guestName, setGuestName] = useState(formData.guestName || '');
  const [guestStatus, setGuestStatus] = useState<'Hadir' | 'Berhalangan'>(
    'Hadir'
  );
  const [guestMessage, setGuestMessage] = useState('');
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>([]);
  const displayedRsvps = rsvpEntries !== undefined ? rsvpEntries : rsvpList;

  useEffect(() => {
    if (formData.guestName?.trim()) {
      setGuestName(formData.guestName.trim());
    }
  }, [formData.guestName]);

  const pad2 = (n: number) => String(n).padStart(2, '0');

  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  const isKhitanan =
    formData.speakerRoleOrTopic === 'Khitanan' ||
    /khitan/i.test(formData.eventTitle || '');

  const firstPersonName =
    formData.brideName || (isKhitanan ? 'Ananda Muhammad Rayyan Al-Fatih' : 'Cantika Dewi');
  const secondPersonName = formData.groomName || 'Akbar Pratama';
  const firstShort = isKhitanan
    ? (firstPersonName.replace(/^Ananda\s+/i, '').split(',')[0].trim() || 'Rayyan')
    : extractFirstName(firstPersonName, 'Cantika');
  const secondShort = extractFirstName(secondPersonName, 'Akbar');
  const firstInitial = firstShort.charAt(0).toUpperCase() || (isKhitanan ? 'R' : 'C');
  const secondInitial = secondShort.charAt(0).toUpperCase() || 'A';
  const displayPairTitle = isKhitanan
    ? firstShort
    : `${firstShort} & ${secondShort}`;

  // Smart adaptive photo placement:
  // 1) Couple/opening portrait goes at Pembuka & index 0 of Our Gallery.
  const openingPhoto =
    (formData.photoUrl || '').trim() ||
    (formData.galleryPhotos || []).map((p) => (p || '').trim()).find(Boolean) ||
    '';

  // 2) Individual profile frames: use uploaded solo photo if present, otherwise gracefully crop from couple photo.
  const soloBridePhoto = (formData.bridePhotoUrl || '').trim();
  const soloGroomPhoto = (formData.groomPhotoUrl || '').trim();
  const resolvedBridePhoto = soloBridePhoto || openingPhoto;
  const resolvedGroomPhoto = soloGroomPhoto || openingPhoto;

  const brideFocus =
    formData.bridePhotoFocus ||
    (soloBridePhoto ? DEFAULT_SOLO_FOCUS : DEFAULT_BRIDE_COUPLE_FOCUS);
  const groomFocus =
    formData.groomPhotoFocus ||
    (soloGroomPhoto ? DEFAULT_SOLO_FOCUS : DEFAULT_GROOM_COUPLE_FOCUS);

  // 3) Gallery strictly uses real uploaded/template photos with best photo first (zero filler stock photos).
  const rawGallery = [
    ...(openingPhoto ? [openingPhoto] : []),
    ...(formData.galleryPhotos || [])
      .map((p) => (p || '').trim())
      .filter(Boolean),
  ];
  const galleryPhotos = Array.from(new Set(rawGallery)).slice(0, 6);

  // 4) Closing section uses explicit closingPhotoUrl or complementary secondary couple photo (no blank box if absent).
  const explicitClosing = (formData.closingPhotoUrl || '').trim();
  const complementaryClosing =
    galleryPhotos.find(
      (u) =>
        u &&
        u !== openingPhoto &&
        u !== soloBridePhoto &&
        u !== soloGroomPhoto
    ) ||
    galleryPhotos.find((u) => u && u !== openingPhoto) ||
    '';
  const closingPhoto = explicitClosing || complementaryClosing;

  const effectiveMusicUrl =
    formData.customMusicUrl !== undefined
      ? formData.customMusicUrl.trim()
      : DEFAULT_YOUTUBE_MUSIC_URL;
  const youtubeVideoId = extractYouTubeVideoId(effectiveMusicUrl);
  const hasExternalMusicUrl = Boolean(
    youtubeVideoId || isDirectAudioUrl(effectiveMusicUrl)
  );
  const activeTrackTitle = getMusicDisplayTitle(
    effectiveMusicUrl,
    trackIndex,
    isEn
  );

  const startMusicPlayback = () => {
    if (youtubeVideoId) {
      musicPlayerRef.current?.stop();
      customAudioRef.current?.pause();
      setIsMusicPlaying(true);
      return;
    }
    if (isDirectAudioUrl(effectiveMusicUrl)) {
      try {
        if (
          !customAudioRef.current ||
          customAudioRef.current.src !== effectiveMusicUrl
        ) {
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
        // Fallback to gentle synth
      }
    }
    if (musicPlayerRef.current) {
      setIsMusicPlaying(musicPlayerRef.current.start());
    }
  };

  const stopMusicPlayback = () => {
    musicPlayerRef.current?.stop();
    if (customAudioRef.current) {
      customAudioRef.current.pause();
    }
    setIsMusicPlaying(false);
  };

  const handleYouTubeFallback = () => {
    if (!musicPlayerRef.current) {
      musicPlayerRef.current = new GentleInvitationMusicPlayer();
    }
    musicPlayerRef.current.setTrackIndex(trackIndex);
    musicPlayerRef.current.start();
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      stopMusicPlayback();
    } else {
      startMusicPlayback();
    }
  };

  const handleCycleTrack = (delta: number) => {
    if (hasExternalMusicUrl || !musicPlayerRef.current) return;
    const nextIdx =
      (trackIndex + delta + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
    setTrackIndex(nextIdx);
    musicPlayerRef.current.setTrackIndex(nextIdx);
  };

  const handleOpenInvitation = () => {
    setIsOpened(true);
    setShowMusicBar(true);
    if (!isMusicPlaying) {
      startMusicPlayback();
    }
    setTimeout(() => {
      openingSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleCopyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Safe fallback
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const entry: RsvpEntry = {
      id: `floral-rsvp-${Date.now()}`,
      guestName: guestName.trim(),
      status: guestStatus,
      guestCount: guestStatus === 'Hadir' ? 1 : 0,
      message:
        guestMessage.trim() ||
        'Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.',
      submittedAt: 'Baru saja',
    };
    if (onSubmitRsvp) {
      onSubmitRsvp(entry);
    } else {
      setRsvpList((prev) => [entry, ...prev]);
    }
    setGuestName('');
    setGuestMessage('');
  };

  const akadVenueName = formData.venueName || 'Kediaman Mempelai Wanita';
  const akadVenueAddress =
    formData.venueAddress ||
    'RT 12 RW 02 Dusun Krandon Desa Kerjo, Kec. Karangan, Kab. Trenggalek';

  // Real clickable links strictly from user input (hidden when empty)
  const brideIg = normalizeInstagramLink(formData.brideSocial);
  const groomIg = normalizeInstagramLink(formData.groomSocial);
  const mapsHref = normalizeExternalUrl(formData.mapsLink);

  // Flexible Gift accounts (supports 1 or any number of banks/e-wallets)
  const resolvedGiftAccounts: GiftAccountItem[] = (() => {
    if (formData.giftAccounts !== undefined) {
      return formData.giftAccounts.filter(
        (acc) => acc.provider.trim() || acc.accountNumber.trim()
      );
    }
    const derived: GiftAccountItem[] = [];
    if ((formData.danaNumber || '').trim()) {
      derived.push({
        id: 'legacy-dana',
        provider: 'DANA',
        accountNumber: (formData.danaNumber || '').trim(),
        accountHolder: firstPersonName,
      });
    }
    if ((formData.bankAccountLine || '').trim()) {
      const parsed = parseGiftAccountsFromText(formData.bankAccountLine);
      if (parsed.length > 0) {
        derived.push(...parsed);
      } else {
        const line = (formData.bankAccountLine || '').trim();
        const match = line.match(/(\d[\d\s-]{4,}\d)/);
        derived.push({
          id: 'legacy-bank',
          provider: 'Rekening Bank',
          accountNumber: match ? match[1].trim() : line,
          accountHolder: match ? '' : '',
        });
      }
    }
    if (derived.length === 0) {
      derived.push({
        id: 'default-bri',
        provider: 'Bank BRI',
        accountNumber: '3719 0100 2889 509',
        accountHolder: secondPersonName,
      });
    }
    return derived;
  })();

  const giftWaDigits = (formData.giftWhatsapp ?? '').replace(/[^\d]/g, '');
  const waConfirmHref = giftWaDigits
    ? `https://wa.me/${giftWaDigits}?text=${encodeURIComponent(
        isKhitanan
          ? isEn
            ? `Hello, I would like to confirm sending a gift for ${firstShort}'s Walimatul Khitan.`
            : `Halo, saya ingin mengonfirmasi pengiriman tanda kasih / gift Walimatul Khitan ${firstShort}.`
          : isEn
          ? `Hello ${firstShort} & ${secondShort}, I would like to confirm sending a wedding gift.`
          : `Halo ${firstShort} & ${secondShort}, saya ingin mengonfirmasi pengiriman gift / tanda kasih pernikahan.`
      )}`
    : '';

  return (
    <div
      style={fullPage ? { backgroundColor: palette.surfaceHex } : undefined}
      className={
        fullPage
          ? 'w-full min-h-screen'
          : `mx-auto w-full transition-all duration-300 ${
              wideView ? 'max-w-[540px]' : 'max-w-[390px]'
            }`
      }
    >
      {/* Outer Frame: Full Page Centered Web Shell or Mobile Bezel */}
      <div
        className={
          fullPage
            ? 'mx-auto w-full max-w-[680px] min-h-screen shadow-none sm:shadow-[0_12px_48px_rgba(15,23,42,0.08)]'
            : 'rounded-[34px] border-[8px] border-[#1E293B] bg-[#1E293B] shadow-xl'
        }
      >
        {!fullPage && (
          <div className="flex items-center justify-center py-1.5">
            <div className="h-1.5 w-16 rounded-full bg-[#334155]" />
          </div>
        )}

        {/* Scrollable Invitation Content */}
        <div
          ref={scrollContainerRef}
          style={{ backgroundColor: palette.surfaceHex, color: textPrimary }}
          className={
            fullPage
              ? 'relative min-h-screen'
              : `relative overflow-y-auto scroll-smooth rounded-[26px] ${
                  compact ? 'max-h-[560px]' : 'h-[660px]'
                }`
          }
        >
          {/* Floating Romantic Music Player Bar (Clean track title only, YouTube audio supported) */}
          <YouTubeBackgroundAudio
            url={effectiveMusicUrl}
            isPlaying={isMusicPlaying}
            title={activeTrackTitle}
            onFallbackAudio={handleYouTubeFallback}
          />
          <div
            className={
              fullPage
                ? 'fixed right-4 bottom-4 z-40 flex justify-end pointer-events-none'
                : 'sticky top-[87%] z-30 flex justify-end px-3 -mb-10 pointer-events-none'
            }
          >
            <div
              style={{
                backgroundColor: isDark
                  ? 'rgba(24, 21, 17, 0.94)'
                  : 'rgba(255, 255, 255, 0.94)',
                borderColor: isDark
                  ? 'rgba(199, 165, 99, 0.45)'
                  : 'rgba(255, 255, 255, 0.85)',
              }}
              className="pointer-events-auto flex items-center gap-1.5 rounded-full border p-1 shadow-lg backdrop-blur-xs"
            >
              {(showMusicBar || isMusicPlaying) && (
                <div className="flex items-center gap-1 pl-2 pr-1">
                  {!hasExternalMusicUrl && (
                    <button
                      type="button"
                      onClick={() => handleCycleTrack(-1)}
                      aria-label="Lagu sebelumnya"
                      style={{ color: textSecondary }}
                      className="flex h-5 w-5 items-center justify-center rounded-full hover:opacity-75 cursor-pointer"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                  )}
                  <span
                    className="max-w-[145px] truncate text-[10px] font-semibold"
                    style={{
                      color: isDark ? palette.goldAccentHex : palette.primaryDeepHex,
                    }}
                    title={activeTrackTitle}
                  >
                    {activeTrackTitle}
                  </span>
                  {!hasExternalMusicUrl && (
                    <button
                      type="button"
                      onClick={() => handleCycleTrack(1)}
                      aria-label="Lagu berikutnya"
                      style={{ color: textSecondary }}
                      className="flex h-5 w-5 items-center justify-center rounded-full hover:opacity-75 cursor-pointer"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowMusicBar(true);
                  toggleMusic();
                }}
                aria-label={isMusicPlaying ? 'Jeda musik' : 'Putar musik'}
                style={{
                  backgroundColor: palette.primaryHex,
                  color: buttonText,
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 cursor-pointer"
              >
                {isMusicPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Music className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* 1. COVER SECTION (Monogram + The Wedding Of + Nama Tamu + Buka Undangan) */}
          <section className="relative flex min-h-[530px] flex-col justify-between text-center">
            <FloralArchBorder palette={palette} position="top" />

            <div className="relative z-10 px-6 py-4">
              {isKhitanan ? (
                <div
                  className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border select-none"
                  style={{
                    borderColor: isDark
                      ? 'rgba(229, 200, 139, 0.55)'
                      : `${palette.primaryHex}33`,
                  }}
                  aria-hidden="true"
                >
                  <span
                    style={{ fontFamily: SCRIPT_FONT_FAMILY, color: headingColor }}
                    className="text-[60px] leading-none"
                  >
                    {firstInitial}
                  </span>
                </div>
              ) : (
                <CalligraphicMonogram
                  firstInitial={firstInitial}
                  secondInitial={secondInitial}
                  color={headingColor}
                />
              )}

              <p
                style={{ color: textSecondary }}
                className="mt-4 font-display text-xs tracking-wide"
              >
                {isKhitanan ? 'Walimatul Khitan' : 'The Wedding Of'}
              </p>

              <h3
                style={{ fontFamily: SCRIPT_FONT_FAMILY, color: headingColor }}
                className="mt-2 text-4xl leading-tight sm:text-[42px]"
              >
                {displayPairTitle}
              </h3>

              <div className="mt-6 space-y-1">
                <p
                  style={{ color: textSecondary }}
                  className="font-display text-xs"
                >
                  {isEn ? 'Dear Guest :' : 'Kepada, Yth :'}
                </p>
                <p
                  style={{ color: textPrimary }}
                  className="font-display text-lg font-medium"
                >
                  {(() => {
                    const explicitGuest = (formData.guestName || '').trim();
                    if (explicitGuest) return explicitGuest;
                    if (typeof window !== 'undefined') {
                      const urlTo = new URLSearchParams(
                        window.location.search
                      )
                        .get('to')
                        ?.trim();
                      if (urlTo) return urlTo;
                    }
                    return isEn ? 'Honored Guest' : 'Nama Tamu';
                  })()}
                </p>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleOpenInvitation}
                  style={{
                    backgroundColor: palette.primaryHex,
                    color: buttonText,
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full px-6 py-2 text-xs font-semibold tracking-wider uppercase shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>
                    {isOpened
                      ? isEn
                        ? 'INVITATION OPENED'
                        : 'UNDANGAN DIBUKA'
                      : isEn
                      ? 'OPEN INVITATION'
                      : 'BUKA UNDANGAN'}
                  </span>
                </button>
              </div>
            </div>

            <FloralArchBorder palette={palette} position="bottom" />
          </section>

          {/* 2. PEMBUKA & COUNTDOWN SECTION */}
          <section
            ref={openingSectionRef}
            style={{ borderTop: `1px solid ${borderDivider}` }}
            className="relative text-center"
          >
            <FloralArchBorder palette={palette} position="top" />

            <div className="relative z-10 px-6 pb-4">
              {/* Tall Oval Best Couple Opening Portrait (hidden cleanly if no photo exists) */}
              {openingPhoto && (
                <div
                  style={{ borderColor: photoBorder, backgroundColor: cardBg }}
                  className="mx-auto mt-1 h-64 w-44 overflow-hidden rounded-[999px] border shadow-sm"
                >
                  <img
                    src={openingPhoto}
                    alt={displayPairTitle}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              )}

              <h4
                style={{ fontFamily: SCRIPT_FONT_FAMILY, color: headingColor }}
                className="mt-4 text-3xl sm:text-4xl"
              >
                {displayPairTitle}
              </h4>

              <p
                style={{ color: textSecondary }}
                className="mt-1 font-display text-xs"
              >
                {akadDateText}
              </p>

              {/* 4 Countdown Boxes */}
              <div className="mx-auto mt-4 grid max-w-[290px] grid-cols-4 gap-2">
                {[
                  { value: pad2(days), label: isEn ? 'Days' : 'Hari' },
                  { value: pad2(hours), label: isEn ? 'Hours' : 'Jam' },
                  { value: pad2(minutes), label: isEn ? 'Mins' : 'Menit' },
                  { value: pad2(seconds), label: isEn ? 'Secs' : 'Detik' },
                ].map((box) => (
                  <div
                    key={box.label}
                    style={{
                      backgroundColor: isDark ? '#181511' : palette.primaryHex,
                      color: isDark ? palette.goldAccentHex : '#FFFFFF',
                      borderColor: isDark
                        ? 'rgba(199, 165, 99, 0.55)'
                        : 'transparent',
                    }}
                    className="rounded-xl border px-2 py-2.5 shadow-sm"
                  >
                    <p className="text-lg font-semibold leading-none tabular-nums">
                      {box.value}
                    </p>
                    <p
                      style={{
                        color: isDark ? textPrimary : 'rgba(255,255,255,0.9)',
                      }}
                      className="mt-1 text-[10px] font-medium"
                    >
                      {box.label}
                    </p>
                  </div>
                ))}
              </div>

              <div
                style={{ color: textSecondary }}
                className="mt-5 flex flex-col items-center gap-0.5"
              >
                <ChevronsUp className="h-3.5 w-3.5 animate-bounce" />
                <span className="text-[11px] font-medium">Swipe up</span>
              </div>
            </div>

            <FloralArchBorder palette={palette} position="bottom" />
          </section>

          {/* 3. KUTIPAN / DOA SECTION */}
          <section
            style={{ borderTop: `1px solid ${borderDivider}` }}
            className="relative pt-8 text-center"
          >
            <div className="relative z-10 px-7 pb-6">
              {isKhitanan ? (
                <div
                  className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border select-none"
                  style={{
                    borderColor: isDark
                      ? 'rgba(229, 200, 139, 0.55)'
                      : `${palette.primaryHex}33`,
                  }}
                  aria-hidden="true"
                >
                  <span
                    style={{ fontFamily: SCRIPT_FONT_FAMILY, color: headingColor }}
                    className="text-[56px] leading-none"
                  >
                    {firstInitial}
                  </span>
                </div>
              ) : (
                <CalligraphicMonogram
                  firstInitial={firstInitial}
                  secondInitial={secondInitial}
                  color={headingColor}
                />
              )}

              <p
                style={{ color: textSecondary }}
                className="mt-6 font-display text-xs leading-relaxed"
              >
                &ldquo;
                {formData.openingQuote ||
                  (isKhitanan
                    ? 'Ya Allah, karuniakanlah kesehatan, kesholehan, dan keberkahan bagi putra kami agar kelak menjadi anak yang berbakti kepada orang tua serta bermanfaat bagi agama dan sesama.'
                    : 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.')}
                &rdquo;
              </p>
            </div>

            <FloralArchBorder palette={palette} position="bottom" />
          </section>

          {/* 4. PROFIL MEMPELAI / ANANDA KHITANAN DALAM BINGKAI OVAL */}
          <section
            style={{ borderTop: `1px solid ${borderDivider}` }}
            className="relative pt-6 text-center"
          >
            <div className="relative z-10 px-6">
              <p
                style={{ color: textSecondary }}
                className="font-display text-[11px] leading-relaxed"
              >
                {isKhitanan
                  ? 'Assalamu’alaikum Warahmatullahi Wabarakatuh. Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri Walimatul Khitan putra tercinta kami:'
                  : 'Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah semoga ridho-Mu tercurah mengiringi pernikahan kami.'}
              </p>

              {/* Mempelai 1 — foto sendiri atau crop otomatis dari foto pasangan */}
              <div className="mt-6">
                {resolvedBridePhoto && (
                  <div
                    style={{ borderColor: photoBorder, backgroundColor: cardBg }}
                    className="mx-auto h-56 w-40 overflow-hidden rounded-[999px] border shadow-sm"
                  >
                    <img
                      src={resolvedBridePhoto}
                      alt={firstPersonName}
                      referrerPolicy="no-referrer"
                      style={{
                        objectPosition: `${brideFocus.x}% ${brideFocus.y}%`,
                        transformOrigin: `${brideFocus.x}% ${brideFocus.y}%`,
                        transform: `scale(${brideFocus.zoom})`,
                      }}
                      className="h-full w-full object-cover transition-transform duration-300"
                    />
                  </div>
                )}
                <h4
                  style={{
                    fontFamily: SCRIPT_FONT_FAMILY,
                    color: headingColor,
                  }}
                  className={`${resolvedBridePhoto ? 'mt-4' : 'mt-1'} text-3xl`}
                >
                  {firstPersonName}
                </h4>
                <p
                  style={{ color: textSecondary }}
                  className="mt-1 font-display text-[11px]"
                >
                  {formData.brideParents ||
                    'Putri dari Bpk. H. Kusuma & Ibu Hj. Rahmawati'}
                </p>
                {brideIg && (
                  <div className="mt-2.5 flex justify-center">
                    <a
                      href={brideIg.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: isDark
                          ? 'rgba(199, 165, 99, 0.16)'
                          : palette.petalLightHex,
                        color: isDark ? palette.goldAccentHex : '#1E293B',
                        border: isDark
                          ? '1px solid rgba(199, 165, 99, 0.45)'
                          : 'none',
                      }}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium transition-opacity hover:opacity-85"
                    >
                      <Instagram className="h-3 w-3" />
                      <span>{brideIg.label}</span>
                    </a>
                  </div>
                )}
              </div>

              {!isKhitanan && (
                <>
                  {/* Calligraphic & Divider */}
                  <div
                    style={{ fontFamily: SCRIPT_FONT_FAMILY, color: headingColor }}
                    className="my-5 text-4xl"
                  >
                    &amp;
                  </div>

                  {/* Mempelai 2 — foto sendiri atau crop otomatis dari foto pasangan */}
                  <div>
                    {resolvedGroomPhoto && (
                      <div
                        style={{ borderColor: photoBorder, backgroundColor: cardBg }}
                        className="mx-auto h-56 w-40 overflow-hidden rounded-[999px] border shadow-sm"
                      >
                        <img
                          src={resolvedGroomPhoto}
                          alt={secondPersonName}
                          referrerPolicy="no-referrer"
                          style={{
                            objectPosition: `${groomFocus.x}% ${groomFocus.y}%`,
                            transformOrigin: `${groomFocus.x}% ${groomFocus.y}%`,
                            transform: `scale(${groomFocus.zoom})`,
                          }}
                          className="h-full w-full object-cover transition-transform duration-300"
                        />
                      </div>
                    )}
                    <h4
                      style={{
                        fontFamily: SCRIPT_FONT_FAMILY,
                        color: headingColor,
                      }}
                      className={`${resolvedGroomPhoto ? 'mt-4' : 'mt-1'} text-3xl`}
                    >
                      {secondPersonName}
                    </h4>
                    <p
                      style={{ color: textSecondary }}
                      className="mt-1 font-display text-[11px]"
                    >
                      {formData.groomParents ||
                        'Putra dari Bpk. H. Darmawan & Ibu Siti Aminah'}
                    </p>
                    {groomIg && (
                      <div className="mt-2.5 flex justify-center">
                        <a
                          href={groomIg.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            backgroundColor: isDark
                              ? palette.primaryHex
                              : palette.petalMidHex,
                            color: buttonText,
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium transition-opacity hover:opacity-85"
                        >
                          <Instagram className="h-3 w-3" />
                          <span>{groomIg.label}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <FloralArchBorder palette={palette} position="bottom" />
          </section>

          {/* 5. JADWAL AKAD & RESEPSI (MENYATU LANGSUNG DALAM SATU BAGIAN) */}
          <section className="relative px-5 py-6 text-center">
            <div
              style={{
                backgroundColor: isDark ? '#181511' : palette.primaryHex,
                color: isDark ? textPrimary : '#FFFFFF',
                borderColor: isDark
                  ? 'rgba(199, 165, 99, 0.55)'
                  : 'rgba(255, 255, 255, 0.9)',
              }}
                className="relative mx-auto max-w-[310px] overflow-hidden rounded-[120px] border-2 px-6 py-10 shadow-[0_8px_24px_rgba(15,23,42,0.18)]"
              >
                <div className="pointer-events-none absolute top-4 left-0">
                  <FloralLineArtOverlay
                    strokeHex={isDark ? palette.goldAccentHex : '#FFFFFF'}
                  />
                </div>
                <div className="pointer-events-none absolute right-0 bottom-6">
                  <FloralLineArtOverlay
                    strokeHex={isDark ? palette.goldAccentHex : '#FFFFFF'}
                  />
                </div>

                <h4
                  style={{ color: isDark ? palette.goldAccentHex : '#FFFFFF' }}
                  className="relative font-display text-lg font-semibold"
                >
                  {isKhitanan
                    ? isEn
                      ? 'Walimatul Khitan & Reception'
                      : 'Walimatul Khitan & Tasyakuran'
                    : isEn
                    ? 'Ceremony & Reception'
                    : 'Akad & Resepsi'}
                </h4>

                <div className="relative my-3.5 flex items-center justify-center gap-2.5">
                  <span
                    style={{
                      backgroundColor: isDark
                        ? 'rgba(229, 200, 139, 0.65)'
                        : 'rgba(255,255,255,0.75)',
                    }}
                    className="h-[1px] w-16"
                  />
                  <Heart
                    style={{
                      color: isDark ? palette.goldAccentHex : '#FFFFFF',
                      fill: isDark ? palette.goldAccentHex : '#FFFFFF',
                    }}
                    className="h-3.5 w-3.5"
                  />
                  <span
                    style={{
                      backgroundColor: isDark
                        ? 'rgba(229, 200, 139, 0.65)'
                        : 'rgba(255,255,255,0.75)',
                    }}
                    className="h-[1px] w-16"
                  />
                </div>

                <div className="relative space-y-2 text-xs leading-relaxed">
                  <p className="font-semibold">{akadDateText}</p>
                  <p>
                    {isKhitanan
                      ? isEn
                        ? 'Khitan Ceremony:'
                        : 'Walimatul Khitan:'
                      : isEn
                      ? 'Ceremony:'
                      : 'Akad:'}{' '}
                    {isEn ? 'At' : 'Pukul'} {formData.akadTime || '08.00 WIB'}
                    <br />
                    {isKhitanan
                      ? isEn
                        ? 'Thanksgiving:'
                        : 'Tasyakuran:'
                      : isEn
                      ? 'Reception:'
                      : 'Resepsi:'}{' '}
                    {isEn ? 'At' : 'Pukul'}{' '}
                    {formData.receptionTime || '10.00 WIB - Selesai'}
                  </p>
                  <p className="font-medium">{akadVenueName}</p>
                  <p
                    style={{
                      color: isDark ? textSecondary : 'rgba(255,255,255,0.85)',
                    }}
                    className="text-[11px]"
                  >
                    {akadVenueAddress}
                  </p>
                </div>

                {mapsHref && (
                  <div className="relative mt-5">
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={
                        isDark
                          ? {
                              borderColor: 'rgba(216, 184, 120, 0.7)',
                              backgroundColor: 'rgba(199, 165, 99, 0.16)',
                              color: '#F7F1E3',
                            }
                          : undefined
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/15 px-4 py-1.5 text-[11px] font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/25"
                    >
                      <MapPin className="h-3 w-3" />
                      <span>{isEn ? 'View Location' : 'Lihat Lokasi'}</span>
                    </a>
                  </div>
                )}
              </div>
          </section>

          <FloralArchBorder palette={palette} position="bottom" />

          {/* 6 & 7. OUR GALLERY + GIFTS (FULL BAND) */}
          <section
            style={{
              backgroundColor: isDark ? '#15120E' : palette.primaryHex,
              color: isDark ? textPrimary : '#FFFFFF',
              borderTop: isDark ? `1px solid ${borderDivider}` : 'none',
              borderBottom: isDark ? `1px solid ${borderDivider}` : 'none',
            }}
            className="relative overflow-hidden px-4 pt-7 pb-9 text-center"
          >
            <div className="pointer-events-none absolute top-2 right-0">
              <FloralLineArtOverlay
                strokeHex={isDark ? palette.goldAccentHex : '#FFFFFF'}
              />
            </div>

            {/* 6. Our Gallery (Adaptif sesuai jumlah foto asli tanpa kotak kosong) */}
            {galleryPhotos.length > 0 && (
              <>
                <h4
                  style={{ color: isDark ? palette.goldAccentHex : '#FFFFFF' }}
                  className="relative font-display text-lg tracking-[0.2em] italic"
                >
                  Our Gallery
                </h4>

                {galleryPhotos.length === 1 ? (
                  <div className="relative mx-auto mt-5 max-w-[200px]">
                    <div className="aspect-[3/4] overflow-hidden bg-white/10">
                      <img
                        src={galleryPhotos[0]}
                        alt="Galeri pasangan 1"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                ) : galleryPhotos.length === 5 ? (
                  <div className="relative mt-5 grid grid-cols-6 gap-1.5">
                    {galleryPhotos.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        className={`overflow-hidden bg-white/10 ${
                          idx < 2
                            ? 'col-span-3 aspect-[4/5]'
                            : 'col-span-2 aspect-[3/4]'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Galeri pasangan ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`relative mt-5 grid gap-1.5 ${
                      galleryPhotos.length === 2 || galleryPhotos.length === 4
                        ? 'grid-cols-2'
                        : 'grid-cols-3'
                    }`}
                  >
                    {galleryPhotos.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        className="aspect-[3/4] overflow-hidden bg-white/10"
                      >
                        <img
                          src={src}
                          alt={`Galeri pasangan ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* 7. Gifts (Fleksibel 1 atau Banyak Bank/E-Wallet + Tanpa Alamat Fisik / Salin Alamat) */}
            {(resolvedGiftAccounts.length > 0 || waConfirmHref) && (
              <div className={`relative ${galleryPhotos.length > 0 ? 'mt-9' : ''}`}>
                <h4
                  style={{ color: isDark ? palette.goldAccentHex : '#FFFFFF' }}
                  className="font-display text-lg tracking-[0.2em] italic"
                >
                  Gifts
                </h4>
                <p
                  style={{
                    color: isDark ? textSecondary : 'rgba(255,255,255,0.95)',
                  }}
                  className="mx-auto mt-2.5 max-w-[300px] font-display text-[11px] leading-relaxed"
                >
                  {isEn
                    ? 'Your prayers and presence mean the world to us. Should you wish to send a wedding gift, you may use the details below.'
                    : 'Doa Restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih Anda, Anda dapat memberi gift'}
                </p>

                {/* Gift Accounts Card */}
                {resolvedGiftAccounts.length > 0 && (
                  <div
                    style={{
                      backgroundColor: isDark ? '#1D1913' : '#FFFFFF',
                      color: isDark ? textPrimary : '#111827',
                      borderColor: isDark
                        ? 'rgba(199, 165, 99, 0.35)'
                        : 'transparent',
                    }}
                    className="mx-auto mt-5 max-w-[310px] rounded-2xl border p-5 shadow-lg"
                  >
                    <div className="flex justify-center">
                      <Gift
                        className="h-8 w-8"
                        style={{ color: palette.primaryHex }}
                      />
                    </div>

                    <div className="mt-4 space-y-2.5 text-left">
                      {resolvedGiftAccounts.map((acc) => {
                        const copyTarget =
                          acc.accountNumber.trim() || acc.provider.trim();
                        return (
                          <div
                            key={acc.id}
                            style={{
                              backgroundColor: isDark ? '#12100C' : '#F8FAFC',
                              borderColor: isDark
                                ? 'rgba(199, 165, 99, 0.25)'
                                : '#E2E8F0',
                            }}
                            className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p
                                className="truncate text-[10px] font-bold uppercase tracking-wider"
                                style={{
                                  color: isDark
                                    ? palette.goldAccentHex
                                    : palette.primaryHex,
                                }}
                              >
                                {acc.provider}
                                {acc.accountHolder.trim()
                                  ? ` · a.n. ${acc.accountHolder.trim()}`
                                  : ''}
                              </p>
                              <p
                                style={{ color: isDark ? textPrimary : '#111827' }}
                                className="truncate font-mono text-xs font-semibold tabular-nums"
                              >
                                {acc.accountNumber}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyText(acc.id, copyTarget)
                              }
                              style={{
                                backgroundColor: isDark
                                  ? palette.primaryHex
                                  : palette.primaryDeepHex,
                                color: buttonText,
                              }}
                              className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold cursor-pointer"
                            >
                              {copiedId === acc.id ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>{isEn ? 'Copied' : 'Tersalin'}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>{isEn ? 'Copy' : 'Salin'}</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Konfirmasi Whatsapp Button */}
                {waConfirmHref && (
                  <div className="mt-5">
                    <a
                      href={waConfirmHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={
                        isDark
                          ? {
                              borderColor: 'rgba(216, 184, 120, 0.7)',
                              backgroundColor: 'rgba(199, 165, 99, 0.16)',
                              color: '#F7F1E3',
                            }
                          : undefined
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/25"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>
                        {isEn ? 'Confirm on WhatsApp' : 'Konfirmasi Whatsapp'}
                      </span>
                    </a>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 8. UCAPAN & KONFIRMASI KEHADIRAN */}
          <section className="relative px-4 pt-6 pb-2">
            <div
              style={{
                backgroundColor: cardBg,
                borderColor: isDark ? 'rgba(199, 165, 99, 0.35)' : '#E2E8F0',
              }}
              className={`mx-auto rounded-xl border shadow-xs ${
                fullPage ? 'max-w-[500px]' : 'max-w-[320px]'
              }`}
            >
              <div
                style={{
                  color: isDark ? palette.goldAccentHex : palette.primaryHex,
                  borderColor: isDark ? 'rgba(199, 165, 99, 0.25)' : '#E2E8F0',
                }}
                className="flex items-center justify-center gap-1.5 border-b py-3 text-xs font-semibold"
              >
                <MessageSquare className="h-3.5 w-3.5 fill-current" />
                <span>
                  {displayedRsvps.length} {isEn ? 'Wishes' : 'Ucapan'}
                </span>
              </div>

              <form onSubmit={handleRsvpSubmit} className="space-y-2.5 p-4">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={isEn ? 'Guest Name' : 'Nama Tamu'}
                  style={
                    isDark
                      ? {
                          backgroundColor: '#100E0C',
                          borderColor: 'rgba(199, 165, 99, 0.3)',
                          color: textPrimary,
                        }
                      : undefined
                  }
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-slate-400 outline-none focus:border-slate-500"
                />
                <select
                  value={guestStatus}
                  onChange={(e) =>
                    setGuestStatus(e.target.value as 'Hadir' | 'Berhalangan')
                  }
                  aria-label={isEn ? 'Attendance Confirmation' : 'Konfirmasi Kehadiran'}
                  style={
                    isDark
                      ? {
                          backgroundColor: '#100E0C',
                          borderColor: 'rgba(199, 165, 99, 0.3)',
                          color: textPrimary,
                        }
                      : undefined
                  }
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-[#111827] outline-none focus:border-slate-500"
                >
                  <option value="Hadir">
                    {isEn
                      ? 'Attendance: Attending'
                      : 'Konfirmasi Kehadiran: Hadir'}
                  </option>
                  <option value="Berhalangan">
                    {isEn
                      ? 'Attendance: Unable to Attend'
                      : 'Konfirmasi Kehadiran: Berhalangan'}
                  </option>
                </select>
                <textarea
                  rows={3}
                  value={guestMessage}
                  onChange={(e) => setGuestMessage(e.target.value)}
                  placeholder={isEn ? 'Write your wishes' : 'Tulis ucapan'}
                  style={
                    isDark
                      ? {
                          backgroundColor: '#100E0C',
                          borderColor: 'rgba(199, 165, 99, 0.3)',
                          color: textPrimary,
                        }
                      : undefined
                  }
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-slate-400 outline-none focus:border-slate-500"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    style={{
                      backgroundColor: isDark
                        ? palette.primaryHex
                        : palette.petalMidHex,
                      color: buttonText,
                    }}
                    className="rounded px-4 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    {isEn ? 'Send' : 'Kirim'}
                  </button>
                </div>
              </form>

              {displayedRsvps.length > 0 && (
                <div
                  style={{
                    borderColor: isDark
                      ? 'rgba(199, 165, 99, 0.25)'
                      : '#E2E8F0',
                  }}
                  className="max-h-60 space-y-2 overflow-y-auto border-t px-4 py-3 text-left text-xs"
                >
                  {displayedRsvps.map((entry) => (
                    <div
                      key={entry.id}
                      style={
                        isDark
                          ? { backgroundColor: '#100E0C' }
                          : undefined
                      }
                      className="rounded-lg bg-slate-50 px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{ color: isDark ? textPrimary : '#111827' }}
                          className="font-semibold"
                        >
                          {entry.guestName}
                        </span>
                        <span
                          className="text-[10px] font-semibold"
                          style={{
                            color: isDark
                              ? palette.goldAccentHex
                              : palette.primaryHex,
                          }}
                        >
                          {entry.status}
                        </span>
                      </div>
                      <p
                        style={{ color: isDark ? textSecondary : '#475569' }}
                        className="mt-0.5 text-[11px]"
                      >
                        {entry.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 9. PENUTUP UNDANGAN BERSIH (TANPA FOOTER ME2PROJECT) */}
          <section className="relative pb-5 text-center">
            <FloralArchBorder palette={palette} position="top" />

            <div className="relative z-10 px-6 py-2">
              {closingPhoto && (
                <div
                  style={{ borderColor: photoBorder, backgroundColor: cardBg }}
                  className="mx-auto h-60 w-42 overflow-hidden rounded-[999px] border shadow-sm"
                >
                  <img
                    src={closingPhoto}
                    alt={displayPairTitle}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              )}

              <p
                style={{ color: textSecondary }}
                className={`${
                  closingPhoto ? 'mt-5' : 'mt-2'
                } font-display text-[11px] leading-relaxed`}
              >
                {isEn
                  ? 'Thank you sincerely for your presence, prayers, and blessings.'
                  : 'Atas kehadiran dan doa restunya kami ucapkan terimakasih.'}
              </p>

              <h4
                style={{ fontFamily: SCRIPT_FONT_FAMILY, color: headingColor }}
                className="mt-4 text-3xl sm:text-4xl"
              >
                {displayPairTitle}
              </h4>

              <p
                style={{ color: textSecondary }}
                className="mt-1 font-display text-xs"
              >
                {akadDateText}
              </p>
            </div>

            <FloralArchBorder palette={palette} position="bottom" />
          </section>
        </div>

        {/* Bottom Home Indicator */}
        {!fullPage && (
          <div className="flex items-center justify-center py-1.5">
            <div className="h-1 w-24 rounded-full bg-[#334155]" />
          </div>
        )}
      </div>
    </div>
  );
};
