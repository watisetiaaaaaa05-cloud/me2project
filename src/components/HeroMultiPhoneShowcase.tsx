import React, { useEffect, useState } from 'react';
import { Calendar, Heart, MapPin, MessageSquare } from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';

interface HeroThemePreset {
  id: string;
  label: string;
  dotColor: string;
  creamShell: string;
  creamSoft: string;
  creamHeader: string;
  darkPanel: string;
  darkHeader: string;
  accentBorder: string;
  accentText: string;
  darkText: string;
  mutedText: string;
  isDarkTheme?: boolean;
  ornamentStyle: 'anggrek-biru' | 'botanical-coklat' | 'jawa-hitam';
  floralBorderUrl?: string;
  archShape: string;
  crestShape: string;
  portraitFrameShape: string;
  cardCorner: string;
  coverLabel: string;
  coupleTag: string;
  photoLeft: string;
  photoCouple: string;
}

const HERO_THEMES: HeroThemePreset[] = [
  {
    id: 'biru-anggrek',
    label: 'Biru Anggrek & Lily',
    dotColor: '#2E4978',
    creamShell: '#FCFCFA',
    creamSoft: '#FFFFFF',
    creamHeader: '#EEF4FA',
    darkPanel: '#2E4978',
    darkHeader: '#1D335B',
    accentBorder: '#5072A7',
    accentText: '#E8D5A8',
    darkText: '#111827',
    mutedText: '#475569',
    ornamentStyle: 'anggrek-biru',
    floralBorderUrl: '/assets/aistudio/image_9d07e4c2.png',
    archShape: 'rounded-[26px]',
    crestShape: 'rounded-[24px]',
    portraitFrameShape: 'rounded-[999px]',
    cardCorner: 'rounded-2xl',
    coverLabel: 'Anggrek Biru & Lily',
    coupleTag: 'C & A',
    photoLeft: '/assets/aistudio/image_59a34fff.png',
    photoCouple: '/assets/aistudio/image_59a34fff.png',
  },
  {
    id: 'coklat-krem',
    label: 'Coklat Elegan & Krem',
    dotColor: '#5A3E2B',
    creamShell: '#FBF7F2',
    creamSoft: '#FFFFFF',
    creamHeader: '#F2E7D8',
    darkPanel: '#5A3E2B',
    darkHeader: '#3E291B',
    accentBorder: '#C7A56B',
    accentText: '#DFC18A',
    darkText: '#2F1F16',
    mutedText: '#5C4433',
    ornamentStyle: 'botanical-coklat',
    floralBorderUrl: '/assets/aistudio/brown_watercolor_border.jpg',
    archShape: 'rounded-t-[42px] rounded-b-lg',
    crestShape: 'rounded-t-[28px] rounded-b-xl',
    portraitFrameShape: 'rounded-[999px]',
    cardCorner: 'rounded-xl',
    coverLabel: 'Coklat Elegan',
    coupleTag: 'C & A',
    photoLeft: '/assets/aistudio/brown_couple_studio.jpg',
    photoCouple: '/assets/aistudio/brown_couple_studio.jpg',
  },
  {
    id: 'adat-jawa-hitam',
    label: 'Adat Jawa Hitam & Emas',
    dotColor: '#14120F',
    creamShell: '#0E0E11',
    creamSoft: '#181511',
    creamHeader: '#1A1610',
    darkPanel: '#181511',
    darkHeader: '#12100C',
    accentBorder: '#C7A563',
    accentText: '#E5C88B',
    darkText: '#F7F1E3',
    mutedText: '#D2C3A5',
    isDarkTheme: true,
    ornamentStyle: 'jawa-hitam',
    archShape: 'rounded-t-[42px] rounded-b-lg',
    crestShape: 'rounded-t-[28px] rounded-b-xl',
    portraitFrameShape: 'rounded-[999px]',
    cardCorner: 'rounded-xl',
    coverLabel: 'Adat Jawa Hitam',
    coupleTag: 'C & A',
    photoLeft: '/assets/aistudio/javanese_couple_black.jpg',
    photoCouple: '/assets/aistudio/javanese_couple_black.jpg',
  },
  {
    id: 'zaitun-krem',
    label: 'Hijau Zaitun & Krem',
    dotColor: '#535E43',
    creamShell: '#FAF7F0',
    creamSoft: '#FFFFFF',
    creamHeader: '#ECEFE4',
    darkPanel: '#535E43',
    darkHeader: '#3B432F',
    accentBorder: '#7A8767',
    accentText: '#DCE3CF',
    darkText: '#2E3624',
    mutedText: '#465239',
    ornamentStyle: 'botanical-coklat',
    floralBorderUrl: '/assets/aistudio/brown_watercolor_border.jpg',
    archShape: 'rounded-tl-[36px] rounded-br-[36px] rounded-tr-lg rounded-bl-lg',
    crestShape: 'rounded-tl-[26px] rounded-br-[26px] rounded-tr-md rounded-bl-md',
    portraitFrameShape: 'rounded-[999px]',
    cardCorner: 'rounded-xl',
    coverLabel: 'Zaitun Botanikal',
    coupleTag: 'C & A',
    photoLeft: '/assets/aistudio/zaitun_sage_cover.jpg',
    photoCouple: '/assets/aistudio/zaitun_sage_cover.jpg',
  },
];

const TOTAL_SLIDES = HERO_THEMES.length;

const HeroWatercolorBorder: React.FC<{
  theme: HeroThemePreset;
  position: 'top' | 'bottom';
  heightClass?: string;
}> = ({ theme, position, heightClass = 'h-10' }) => {
  const isBottom = position === 'bottom';

  if (theme.ornamentStyle === 'jawa-hitam' || theme.isDarkTheme) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 ${
          isBottom ? 'bottom-0 rotate-180' : 'top-0'
        } z-0 flex justify-center overflow-hidden opacity-90`}
      >
        <svg viewBox="0 0 180 42" className="h-9 w-full" fill="none">
          <path
            d="M10 8 H72 M108 8 H170"
            stroke="#C7A563"
            strokeOpacity="0.5"
            strokeWidth="0.9"
          />
          <path
            d="M10 8 C12 24, 18 32, 26 38 M170 8 C168 24, 162 32, 154 38"
            stroke="#E5C88B"
            strokeOpacity="0.7"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M90 4 L98 16 L90 26 L82 16 Z"
            stroke="#E5C88B"
            strokeWidth="1"
            fill="#C7A563"
            fillOpacity="0.18"
          />
        </svg>
      </div>
    );
  }

  if (!theme.floralBorderUrl) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 ${
        isBottom ? 'bottom-0' : 'top-0'
      } z-0 overflow-hidden ${heightClass}`}
      style={{
        maskImage: isBottom
          ? 'linear-gradient(to bottom, transparent 0%, black 28%, black 92%, transparent 100%)'
          : 'linear-gradient(to bottom, transparent 0%, black 10%, black 70%, transparent 100%)',
        WebkitMaskImage: isBottom
          ? 'linear-gradient(to bottom, transparent 0%, black 28%, black 92%, transparent 100%)'
          : 'linear-gradient(to bottom, transparent 0%, black 10%, black 70%, transparent 100%)',
      }}
    >
      <img
        src={theme.floralBorderUrl}
        alt=""
        style={{ transform: isBottom ? 'translateY(6%)' : 'translateY(-6%)' }}
        className={`absolute -left-[8%] h-auto w-[116%] max-w-none brightness-[1.03] contrast-[1.04] mix-blend-multiply ${
          isBottom ? 'bottom-0' : 'top-0'
        }`}
      />
    </div>
  );
};

export const HeroMultiPhoneShowcase: React.FC = () => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % TOTAL_SLIDES);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const theme = HERO_THEMES[slideIdx] || HERO_THEMES[0];

  const themeLabelEn: Record<string, string> = {
    'biru-anggrek': 'Blue Orchid & Lily',
    'coklat-krem': 'Warm Brown & Cream',
    'adat-jawa-hitam': 'Javanese Black & Gold',
    'zaitun-krem': 'Olive Green & Cream',
  };

  return (
    <div
      aria-label={
        isEn
          ? 'Preview of 5 digital invitation template screens across 4 themes on me2project'
          : 'Pratinjau 5 layar template undangan digital me2project'
      }
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="flex flex-col items-center"
    >
      <div className="relative flex h-[276px] w-full items-center justify-center overflow-hidden py-3 min-[400px]:h-[304px] sm:h-[354px] lg:h-[376px]">
        {/* Gentle 5-screen cascade synced with actual invitation template themes */}
        <div className="flex w-[508px] shrink-0 origin-center scale-[0.60] min-[390px]:scale-[0.67] min-[440px]:scale-[0.74] sm:scale-[0.92] md:scale-100 lg:scale-[0.96] xl:scale-[1.02] items-center justify-center">
          {/* 1. Far Left — Pembuka Oval */}
          <div
            style={{ backgroundColor: theme.creamShell }}
            className="animate-hero-phone-1 z-10 -mr-7 flex h-[242px] w-[112px] shrink-0 flex-col overflow-hidden rounded-[20px] border-[3px] border-[#111827] shadow-md transition-all duration-[1100ms] ease-in-out hover:-translate-y-1.5 hover:z-40"
          >
            <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-2.5 pt-7 pb-3 text-center">
              <HeroWatercolorBorder theme={theme} position="top" heightClass="h-9" />
              <HeroWatercolorBorder theme={theme} position="bottom" heightClass="h-7" />

              <div
                style={{ borderColor: theme.accentBorder }}
                className="relative z-10 h-24 w-[70px] overflow-hidden rounded-[999px] border shadow-xs transition-all duration-[1100ms] ease-in-out"
              >
                <img
                  src={theme.photoLeft}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="relative z-10">
                <p
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", Georgia, serif',
                    color: theme.isDarkTheme ? theme.accentText : theme.darkText,
                  }}
                  className="text-[16px] leading-tight transition-colors duration-[1100ms] ease-in-out"
                >
                  Cantika &amp; Akbar
                </p>
                <p
                  style={{ color: theme.mutedText }}
                  className="mt-1 text-[6.5px] font-medium tabular-nums tracking-wide transition-colors duration-[1100ms] ease-in-out"
                >
                  31 · 12 · 2026
                </p>
              </div>
            </div>
          </div>

          {/* 2. Mid Left — Profil Mempelai (Crop Bride & Groom Oval) */}
          <div
            style={{ backgroundColor: theme.creamShell }}
            className="animate-hero-phone-2 z-20 -mr-6 flex h-[274px] w-[124px] shrink-0 flex-col overflow-hidden rounded-[22px] border-[3.5px] border-[#111827] shadow-lg transition-all duration-[1100ms] ease-in-out hover:-translate-y-1.5 hover:z-40"
          >
            <div className="relative flex flex-1 flex-col justify-between overflow-hidden px-2.5 pt-7 pb-3 text-center">
              <HeroWatercolorBorder theme={theme} position="top" heightClass="h-9" />

              <div className="relative z-10 flex flex-col items-center">
                <div
                  style={{
                    borderColor: theme.accentBorder,
                    backgroundColor: theme.creamSoft,
                  }}
                  className="h-14 w-11 overflow-hidden rounded-[999px] border shadow-xs transition-all duration-[1100ms] ease-in-out"
                >
                  <img
                    src={theme.photoCouple}
                    alt=""
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: '64% 26%',
                      transformOrigin: '64% 26%',
                      transform: 'scale(1.65)',
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", Georgia, serif',
                    color: theme.isDarkTheme ? theme.accentText : theme.darkText,
                  }}
                  className="mt-1 text-[13px] leading-tight transition-colors duration-[1100ms] ease-in-out"
                >
                  Cantika Dewi
                </p>
                <p
                  style={{ color: theme.mutedText }}
                  className="text-[5.5px] transition-colors duration-[1100ms] ease-in-out"
                >
                  Putri Bpk. H. Kusuma
                </p>
              </div>

              <p
                style={{
                  fontFamily: '"Great Vibes", "Playfair Display", Georgia, serif',
                  color: theme.isDarkTheme ? theme.accentText : theme.darkPanel,
                }}
                className="relative z-10 text-sm leading-none"
              >
                &amp;
              </p>

              <div className="relative z-10 flex flex-col items-center">
                <div
                  style={{
                    borderColor: theme.accentBorder,
                    backgroundColor: theme.creamSoft,
                  }}
                  className="h-14 w-11 overflow-hidden rounded-[999px] border shadow-xs transition-all duration-[1100ms] ease-in-out"
                >
                  <img
                    src={theme.photoCouple}
                    alt=""
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: '36% 24%',
                      transformOrigin: '36% 24%',
                      transform: 'scale(1.65)',
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", Georgia, serif',
                    color: theme.isDarkTheme ? theme.accentText : theme.darkText,
                  }}
                  className="mt-1 text-[13px] leading-tight transition-colors duration-[1100ms] ease-in-out"
                >
                  Akbar Pratama
                </p>
                <p
                  style={{ color: theme.mutedText }}
                  className="text-[5.5px] transition-colors duration-[1100ms] ease-in-out"
                >
                  Putra Bpk. H. Darmawan
                </p>
              </div>
            </div>
          </div>

          {/* 3. Center Foreground — Sampul Utama Matching Active Template */}
          <div
            style={{ backgroundColor: theme.creamShell }}
            className="animate-hero-phone-3 relative z-30 flex h-[310px] w-[148px] shrink-0 flex-col overflow-hidden rounded-[26px] border-[4.5px] border-[#111827] shadow-2xl transition-all duration-[1100ms] ease-in-out"
          >
            <div className="relative flex flex-1 flex-col items-center justify-between overflow-hidden px-3 pt-2.5 pb-4 text-center">
              <div className="relative z-20 flex justify-center">
                <div className="h-1.5 w-10 rounded-full bg-[#111827]" />
              </div>

              <HeroWatercolorBorder theme={theme} position="top" heightClass="h-14" />
              <HeroWatercolorBorder theme={theme} position="bottom" heightClass="h-10" />

              {/* Monogram & Calligraphic Couple Title */}
              <div className="relative z-10 mt-5 flex flex-col items-center">
                <div
                  className="relative flex h-12 w-12 items-center justify-center select-none"
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", Georgia, serif',
                    color: theme.isDarkTheme ? theme.accentText : theme.darkText,
                  }}
                >
                  <span className="-translate-x-2 -translate-y-1.5 text-[28px] leading-none">
                    C
                  </span>
                  <span className="translate-x-1.5 translate-y-1.5 text-[28px] leading-none">
                    A
                  </span>
                </div>

                <p
                  style={{ color: theme.mutedText }}
                  className="mt-1 font-display text-[7px] tracking-wide"
                >
                  The Wedding Of
                </p>
                <p
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", Georgia, serif',
                    color: theme.isDarkTheme ? theme.accentText : theme.darkText,
                  }}
                  className="mt-0.5 text-[20px] leading-tight transition-colors duration-[1100ms] ease-in-out"
                >
                  Cantika &amp; Akbar
                </p>
              </div>

              <div className="relative z-10 w-full space-y-1.5 pb-1">
                <p
                  style={{ color: theme.mutedText }}
                  className="font-display text-[6.5px] transition-colors duration-[1100ms] ease-in-out"
                >
                  {isEn ? 'Dear Guest :' : 'Kepada, Yth :'}
                </p>
                <p
                  style={{ color: theme.darkText }}
                  className="font-display text-[11px] font-semibold transition-colors duration-[1100ms] ease-in-out"
                >
                  {isEn ? 'Guest Name' : 'Nama Tamu'}
                </p>
                <div
                  style={{
                    backgroundColor: theme.isDarkTheme
                      ? theme.accentBorder
                      : theme.darkPanel,
                    color: theme.isDarkTheme ? '#14120F' : '#FFFFFF',
                  }}
                  className="mx-auto inline-flex rounded-full px-4 py-1.5 text-[6.5px] font-semibold tracking-wider uppercase shadow-sm transition-all duration-[1100ms] ease-in-out"
                >
                  {isEn ? 'Open Invitation' : 'Buka Undangan'}
                </div>
              </div>
            </div>
          </div>

          {/* 4. Mid Right — Countdown & Arch Schedule Card */}
          <div
            style={{
              backgroundColor: theme.creamShell,
              color: theme.darkText,
            }}
            className="animate-hero-phone-4 z-20 -ml-6 flex h-[274px] w-[124px] shrink-0 flex-col overflow-hidden rounded-[22px] border-[3.5px] border-[#111827] shadow-lg transition-all duration-[1100ms] ease-in-out hover:-translate-y-1.5 hover:z-40"
          >
            <div className="flex flex-1 flex-col justify-between px-2.5 pt-4 pb-2.5">
              <div className="text-center">
                <p
                  style={{
                    fontFamily: '"Great Vibes", "Playfair Display", Georgia, serif',
                    color: theme.isDarkTheme ? theme.accentText : theme.darkText,
                  }}
                  className="text-[14px] leading-tight"
                >
                  Cantika &amp; Akbar
                </p>
                <p
                  style={{ color: theme.mutedText }}
                  className="text-[6px] font-medium"
                >
                  Kamis, 31 Desember 2026
                </p>
              </div>

              <div className="grid grid-cols-4 gap-1 text-center">
                {[
                  ['24', isEn ? 'Days' : 'Hari'],
                  ['12', isEn ? 'Hrs' : 'Jam'],
                  ['25', isEn ? 'Min' : 'Mnt'],
                  ['36', isEn ? 'Sec' : 'Dtk'],
                ].map(([val, unit]) => (
                  <div
                    key={unit}
                    style={{
                      backgroundColor: theme.isDarkTheme
                        ? '#181511'
                        : theme.darkPanel,
                      borderColor: theme.isDarkTheme
                        ? 'rgba(199,165,99,0.45)'
                        : 'transparent',
                    }}
                    className="rounded-lg border py-1 transition-colors duration-[1100ms] ease-in-out"
                  >
                    <p
                      style={{
                        color: theme.isDarkTheme ? theme.accentText : '#FFFFFF',
                      }}
                      className="text-[8px] font-semibold tabular-nums"
                    >
                      {val}
                    </p>
                    <p
                      style={{
                        color: theme.isDarkTheme
                          ? theme.mutedText
                          : 'rgba(255,255,255,0.88)',
                      }}
                      className="text-[5px]"
                    >
                      {unit}
                    </p>
                  </div>
                ))}
              </div>

              {/* Rounded Arch Schedule Pill */}
              <div
                style={{
                  backgroundColor: theme.isDarkTheme ? '#181511' : theme.darkPanel,
                  borderColor: theme.isDarkTheme
                    ? 'rgba(199,165,99,0.65)'
                    : 'rgba(255,255,255,0.9)',
                  color: '#FFFFFF',
                }}
                className="rounded-[34px] border-2 px-2.5 py-3.5 text-center shadow-sm transition-all duration-[1100ms] ease-in-out"
              >
                <p
                  style={{
                    color: theme.isDarkTheme ? theme.accentText : '#FFFFFF',
                  }}
                  className="font-display text-[8px] font-semibold"
                >
                  Akad &amp; Resepsi
                </p>
                <div className="my-1.5 flex items-center justify-center gap-1.5">
                  <span className="h-px w-4 bg-white/50" />
                  <Heart className="h-2 w-2 fill-current" />
                  <span className="h-px w-4 bg-white/50" />
                </div>
                <p className="text-[6px] tabular-nums opacity-90">
                  08.00 &amp; 10.00 WIB
                </p>
                <p className="mt-0.5 text-[5.5px] opacity-80">
                  Pendopo Dalem Ageng
                </p>
                <div className="mt-2 inline-flex items-center justify-center gap-0.5 rounded-full border border-white/75 bg-white/15 px-2 py-0.5 text-[5.5px] font-medium">
                  <MapPin className="h-2 w-2" />
                  <span>{isEn ? 'Location' : 'Lihat Lokasi'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Far Right — Ucapan & RSVP */}
          <div
            style={{ backgroundColor: theme.creamShell }}
            className="animate-hero-phone-5 z-10 -ml-7 flex h-[242px] w-[112px] shrink-0 flex-col overflow-hidden rounded-[20px] border-[3px] border-[#111827] shadow-md transition-all duration-[1100ms] ease-in-out hover:-translate-y-1.5 hover:z-40"
          >
            <div
              style={{
                backgroundColor: theme.creamSoft,
                borderColor: theme.isDarkTheme
                  ? 'rgba(199,165,99,0.4)'
                  : '#E2E8F0',
              }}
              className={`m-2 flex flex-1 flex-col justify-between border p-2 transition-all duration-[1100ms] ease-in-out ${theme.cardCorner}`}
            >
              <div
                style={{
                  borderColor: theme.isDarkTheme
                    ? 'rgba(199,165,99,0.28)'
                    : '#E2E8F0',
                }}
                className="border-b pb-1.5 text-center transition-colors duration-[1100ms] ease-in-out"
              >
                <MessageSquare
                  style={{
                    color: theme.isDarkTheme ? theme.accentText : theme.darkPanel,
                  }}
                  className="mx-auto h-3 w-3 transition-colors duration-[1100ms] ease-in-out"
                />
                <p
                  style={{ color: theme.darkText }}
                  className="mt-0.5 font-display text-[9px] font-semibold transition-colors duration-[1100ms] ease-in-out"
                >
                  {isEn ? 'Wishes & RSVP' : 'Doa & Ucapan'}
                </p>
              </div>

              <div className="space-y-1">
                <div
                  style={{
                    borderColor: theme.isDarkTheme
                      ? 'rgba(199,165,99,0.35)'
                      : '#CBD5E1',
                    color: theme.mutedText,
                    backgroundColor: theme.isDarkTheme ? '#100E0C' : '#FFFFFF',
                  }}
                  className="rounded border px-1.5 py-1 text-[6px]"
                >
                  {isEn ? 'Guest Name' : 'Nama Tamu'}
                </div>
                <div
                  style={{
                    borderColor: theme.isDarkTheme
                      ? 'rgba(199,165,99,0.35)'
                      : '#CBD5E1',
                    color: theme.mutedText,
                    backgroundColor: theme.isDarkTheme ? '#100E0C' : '#FFFFFF',
                  }}
                  className="rounded border px-1.5 py-1 text-[6px]"
                >
                  {isEn ? 'Confirm Attendance' : 'Konfirmasi Hadir'}
                </div>
                <div
                  style={{
                    backgroundColor: theme.isDarkTheme
                      ? theme.accentBorder
                      : theme.accentBorder,
                    color: theme.isDarkTheme ? '#14120F' : '#FFFFFF',
                  }}
                  className="rounded py-1 text-center text-[6px] font-semibold"
                >
                  {isEn ? 'Send' : 'Kirim'}
                </div>
              </div>

              <div
                style={{
                  borderColor: theme.isDarkTheme
                    ? 'rgba(199,165,99,0.28)'
                    : '#E2E8F0',
                  backgroundColor: theme.isDarkTheme ? '#100E0C' : '#F8FAFC',
                }}
                className="rounded border p-1.5"
              >
                <p
                  style={{ color: theme.darkText }}
                  className="text-[6px] font-semibold"
                >
                  Bpk. Hendra
                </p>
                <p
                  style={{ color: theme.mutedText }}
                  className="mt-0.5 text-[5.5px] leading-tight"
                >
                  Selamat menempuh hidup baru, semoga sakinah mawaddah.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Switcher Dots (4 Invitation Themes) */}
      <div
        role="tablist"
        aria-label={
          isEn
            ? 'Digital invitation template themes'
            : 'Slide pratinjau template undangan digital'
        }
        className="mt-1 flex items-center gap-2"
      >
        {HERO_THEMES.map((item, idx) => {
          const active = idx === slideIdx;
          const displayLabel = isEn
            ? themeLabelEn[item.id] || item.label
            : item.label;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={
                isEn ? `Show ${displayLabel}` : `Tampilkan template ${displayLabel}`
              }
              title={displayLabel}
              onClick={() => setSlideIdx(idx)}
              className={`h-2.5 rounded-full transition-all duration-500 ease-in-out cursor-pointer ${
                active ? 'w-7 opacity-100' : 'w-2.5 opacity-45 hover:opacity-80'
              }`}
              style={{ backgroundColor: item.dotColor }}
            />
          );
        })}
      </div>
    </div>
  );
};
