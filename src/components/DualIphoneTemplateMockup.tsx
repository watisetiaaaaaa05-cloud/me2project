import React from 'react';
import { Calendar, Clock, Heart, MapPin, Music } from 'lucide-react';
import { InvitationTemplate } from '../types/invitation';

interface DualIphoneTemplateMockupProps {
  template: InvitationTemplate;
  pastelBgHex: string;
}

export const DualIphoneTemplateMockup: React.FC<DualIphoneTemplateMockupProps> = ({
  template,
  pastelBgHex,
}) => {
  const isDarkFloral = Boolean(template.floralPalette?.isDarkSurface);
  const isDarkScreen =
    isDarkFloral ||
    template.themeVariant === 'monochrome-swan' ||
    template.themeVariant === 'charcoal-heritage' ||
    template.themeVariant === 'korporat-onyx' ||
    template.themeVariant === 'executive-navy';

  const isOlive = template.themeVariant === 'olive-sage-garden';
  const isEspresso = template.themeVariant === 'espresso-wax-seal';
  const isPorcelain = template.themeVariant === 'porcelain-blue-lace';
  const isJawa =
    template.themeVariant === 'adat-jawa-modern' ||
    template.floralPalette?.ornamentStyle === 'jawa-hitam';
  const isAnggrekFloral = template.themeVariant === 'anggrek-floral';
  const floralPrimary =
    template.floralPalette?.primaryHex || template.accentHex || '#2E4978';

  const screenBg = isDarkFloral
    ? template.floralPalette?.surfaceHex || '#0E0E11'
    : isDarkScreen
    ? template.themeVariant === 'korporat-onyx'
      ? '#17191E'
      : template.themeVariant === 'executive-navy'
      ? '#16233B'
      : '#18181B'
    : isOlive
    ? '#535E43'
    : isEspresso
    ? '#4A3525'
    : isAnggrekFloral
    ? template.floralPalette?.surfaceHex || template.surfaceHex || '#FCFCFA'
    : template.surfaceHex || '#FAF8F3';

  const innerCardBg = isDarkFloral
    ? template.floralPalette?.cardSurfaceHex || '#14120F'
    : isDarkScreen
    ? '#FFFFFF'
    : isOlive
    ? '#FAF7F0'
    : isEspresso
    ? '#FAF6EE'
    : '#FFFFFF';

  const coverTitle =
    template.defaultData.hostOrHonoree ||
    (template.defaultData.brideName && template.defaultData.groomName
      ? `${template.defaultData.brideName.split(' ')[0]} & ${template.defaultData.groomName.split(' ')[0]}`
      : template.name);

  const isKhitanan = template.id === 'nusantara-sakral';
  const isBirthday = template.category === 'Ulang Tahun';
  const isBusiness = template.category === 'Acara Bisnis';
  const isFamily = template.category === 'Acara Keluarga';

  const coverSubtitle =
    template.categoryGroup === 'wedding'
      ? 'The Wedding Of'
      : isKhitanan
      ? 'Walimatul Khitan'
      : isBirthday
      ? 'Ulang Tahun'
      : template.categoryGroup === 'professional'
      ? 'Undangan Resmi'
      : 'Acara Keluarga';

  const coverDate = template.defaultData.eventDate || 'Kamis, 31 Desember 2026';
  const coverTime =
    template.defaultData.akadTime ||
    template.defaultData.eventTime ||
    '08.00 WIB';
  const venueLabel = template.defaultData.venueName || 'Pendopo Utama';

  // Gate wedding floral border exclusively to light-surface wedding templates
  const resolvedBorderUrl =
    template.categoryGroup === 'wedding' && !isDarkFloral
      ? template.floralPalette?.floralBorderUrl || ''
      : '';
  const showMiniWatercolorCorners =
    template.categoryGroup === 'wedding' && !isDarkFloral && isAnggrekFloral;
  const miniPetalMid = template.floralPalette?.petalMidHex || floralPrimary;
  const miniPetalLight =
    template.floralPalette?.petalLightHex || `${floralPrimary}55`;
  const miniLeaf = template.floralPalette?.leafHex || '#8EA39D';

  const accentColor = isAnggrekFloral
    ? floralPrimary
    : template.accentHex || '#1B2A4A';
  const coverTextLight = isDarkScreen || isOlive || isEspresso;

  return (
    <div
      style={{ backgroundColor: pastelBgHex }}
      className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden px-4 py-4 select-none"
    >
      {/* Subtle Ambient Soft Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/45 via-transparent to-black/[0.04]"
      />

      {/* Dual Angled iPhone Showcase */}
      <div className="relative flex items-center justify-center gap-2 sm:gap-3 transition-transform duration-700 ease-in-out group-hover:-translate-y-1">
        {/* LEFT iPHONE — Halaman Sampul / Cover */}
        <div className="relative z-10 h-[184px] w-[96px] -rotate-[7deg] translate-y-1.5 rounded-[18px] border-[3.5px] border-[#111827] bg-[#111827] p-[2px] shadow-[0_14px_24px_-8px_rgba(15,23,42,0.32)] transition-transform duration-700 ease-in-out group-hover:-rotate-[5deg] sm:h-[196px] sm:w-[102px]">
          {/* Dynamic Island */}
          <div className="absolute top-[5px] left-1/2 z-20 h-[4.5px] w-[22px] -translate-x-1/2 rounded-full bg-[#090D16]" />

          {/* Screen 1 Viewport */}
          <div
            style={{ backgroundColor: screenBg }}
            className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[13px] px-2 pt-4 pb-2.5 text-center"
          >
            {isDarkFloral && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1 z-0 flex justify-center opacity-85"
              >
                <svg viewBox="0 0 100 22" className="h-5 w-full" fill="none">
                  <path d="M6 6 H38 M62 6 H94" stroke={accentColor} strokeOpacity="0.65" strokeWidth="0.9" />
                  <path d="M50 2 L57 11 L50 18 L43 11 Z" stroke="#E5C88B" strokeWidth="0.9" fill={accentColor} fillOpacity="0.25" />
                </svg>
              </div>
            )}

            {/* Birthday Festive Sparkle & Ribbon Ornament (No wedding flowers) */}
            {isBirthday && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-0 overflow-hidden"
              >
                <svg viewBox="0 0 100 32" className="h-6 w-full" fill="none">
                  <path
                    d="M4 6 Q25 18 50 10 Q75 18 96 6"
                    stroke={accentColor}
                    strokeOpacity="0.45"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <circle cx="16" cy="14" r="2" fill={accentColor} fillOpacity="0.65" />
                  <circle cx="84" cy="14" r="2" fill={accentColor} fillOpacity="0.65" />
                  <circle cx="28" cy="20" r="1.2" fill="#D4AF37" fillOpacity="0.8" />
                  <circle cx="72" cy="20" r="1.2" fill="#D4AF37" fillOpacity="0.8" />
                  <path d="M50 3 L51.8 7 L56 8.5 L51.8 10 L50 14 L48.2 10 L44 8.5 L48.2 7 Z" fill={accentColor} fillOpacity="0.6" />
                </svg>
              </div>
            )}

            {/* Business Architectural Corner Rule (No wedding flowers) */}
            {isBusiness && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 top-2.5 z-0"
              >
                <div
                  style={{ borderColor: `${accentColor}55` }}
                  className="h-[1px] w-full border-t"
                />
              </div>
            )}

            {/* Family Heritage Symmetrical Arch (No wedding flowers) */}
            {isFamily && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-0 flex justify-center"
              >
                <svg viewBox="0 0 100 22" className="h-5 w-full" fill="none">
                  <path d="M12 10 H40 M60 10 H88" stroke={accentColor} strokeOpacity="0.5" strokeWidth="0.9" />
                  <circle cx="50" cy="10" r="3" stroke={accentColor} strokeWidth="0.9" fill={accentColor} fillOpacity="0.16" />
                </svg>
              </div>
            )}

            {showMiniWatercolorCorners && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
              >
                {resolvedBorderUrl ? (
                  <>
                    <div
                      className="absolute inset-x-0 top-0 h-[36px] overflow-hidden opacity-85"
                      style={{
                        maskImage:
                          'linear-gradient(to bottom, transparent 0%, black 10%, black 70%, transparent 100%)',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, transparent 0%, black 10%, black 70%, transparent 100%)',
                      }}
                    >
                      <img
                        src={resolvedBorderUrl}
                        alt=""
                        style={{ transform: 'translateY(-5.8%)' }}
                        className="absolute top-0 -left-[8%] h-auto w-[116%] max-w-none brightness-[1.03] contrast-[1.04] mix-blend-multiply"
                      />
                    </div>
                    <div
                      className="absolute inset-x-0 bottom-0 h-[24px] overflow-hidden opacity-75"
                      style={{
                        maskImage:
                          'linear-gradient(to bottom, transparent 0%, black 28%, black 92%, transparent 100%)',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, transparent 0%, black 28%, black 92%, transparent 100%)',
                      }}
                    >
                      <img
                        src={resolvedBorderUrl}
                        alt=""
                        style={{ transform: 'translateY(5.8%)' }}
                        className="absolute bottom-0 -left-[8%] h-auto w-[116%] max-w-none brightness-[1.03] contrast-[1.04] mix-blend-multiply"
                      />
                    </div>
                  </>
                ) : (
                  <svg
                    viewBox="0 0 100 44"
                    className="absolute inset-x-0 top-0 h-8 w-full opacity-85 mix-blend-multiply"
                    fill="none"
                  >
                    <path d="M4 6 C14 14, 24 18, 30 28" stroke={miniLeaf} strokeWidth="1" />
                    <path d="M18 14 C24 8, 34 8, 36 14 C28 18, 22 18, 18 14 Z" fill={miniLeaf} fillOpacity="0.65" />
                    <circle cx="12" cy="12" r="7" fill={miniPetalMid} fillOpacity="0.72" />
                    <circle cx="17" cy="10" r="5" fill={miniPetalLight} fillOpacity="0.88" />
                    <circle cx="14" cy="11" r="1.8" fill="#FFFFFF" />
                    <path d="M96 6 C86 14, 76 18, 70 28" stroke={miniLeaf} strokeWidth="1" />
                    <path d="M82 14 C76 8, 66 8, 64 14 C72 18, 78 18, 82 14 Z" fill={miniLeaf} fillOpacity="0.65" />
                    <circle cx="88" cy="12" r="7" fill={miniPetalMid} fillOpacity="0.72" />
                    <circle cx="83" cy="10" r="5" fill={miniPetalLight} fillOpacity="0.88" />
                    <circle cx="86" cy="11" r="1.8" fill="#FFFFFF" />
                  </svg>
                )}
              </div>
            )}

            <p
              style={{
                color: coverTextLight ? '#E5C88B' : accentColor,
              }}
              className="relative z-10 text-[5.5px] font-semibold tracking-[0.16em] uppercase"
            >
              {coverSubtitle}
            </p>

            {/* Framed Photo Arch / Oval */}
            <div
              style={{
                borderColor: coverTextLight ? '#DFC18A' : accentColor,
              }}
              className={`relative z-10 h-[66px] w-[54px] overflow-hidden border-[1.5px] bg-white shadow-sm ${
                template.categoryGroup === 'wedding'
                  ? 'rounded-[999px]'
                  : isBirthday
                  ? 'rounded-2xl'
                  : 'rounded-lg'
              }`}
            >
              <img
                src={template.defaultImage}
                alt={template.name}
                loading="eager"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.opacity = '0';
                }}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="relative z-10 w-full space-y-0.5">
              <p
                style={{ color: coverTextLight ? '#F7F1E3' : '#111827' }}
                className="truncate font-display text-[9px] font-semibold leading-tight"
              >
                {coverTitle}
              </p>
              <p
                style={{
                  color: coverTextLight ? '#D2C3A5' : '#111827',
                }}
                className="truncate text-[5.5px] font-medium"
              >
                {coverDate}
              </p>
            </div>

            {/* Cover CTA */}
            <div
              style={{
                backgroundColor: isDarkFloral
                  ? accentColor
                  : coverTextLight
                  ? '#FAF6EE'
                  : accentColor,
                color: isDarkFloral || coverTextLight ? '#14120F' : '#FFFFFF',
              }}
              className="relative z-10 w-full rounded py-1 text-[5.5px] font-semibold tracking-wide"
            >
              Buka Undangan
            </div>
          </div>
        </div>

        {/* RIGHT iPHONE — Isi Acara, Lokasi & Galeri */}
        <div className="relative z-20 h-[192px] w-[100px] rotate-[6deg] -translate-y-1.5 rounded-[18px] border-[3.5px] border-[#111827] bg-[#111827] p-[2px] shadow-[0_18px_28px_-8px_rgba(15,23,42,0.36)] transition-transform duration-700 ease-in-out group-hover:rotate-[4deg] sm:h-[204px] sm:w-[106px]">
          {/* Dynamic Island */}
          <div className="absolute top-[5px] left-1/2 z-20 h-[4.5px] w-[22px] -translate-x-1/2 rounded-full bg-[#090D16]" />

          {/* Screen 2 Viewport */}
          <div
            style={{ backgroundColor: innerCardBg }}
            className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[13px] px-2 pt-3.5 pb-2 text-center"
          >
            {resolvedBorderUrl && !isDarkFloral && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[24px] overflow-hidden opacity-40"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 35%, black 92%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 35%, black 92%, transparent 100%)',
                }}
              >
                <img
                  src={resolvedBorderUrl}
                  alt=""
                  style={{ transform: 'translateY(5.8%)' }}
                  className="absolute bottom-0 -left-[8%] h-auto w-[116%] max-w-none brightness-[1.03] contrast-[1.04] mix-blend-multiply"
                />
              </div>
            )}
            {/* Header Bar */}
            <div
              style={{
                borderColor: isDarkFloral
                  ? 'rgba(199,165,99,0.35)'
                  : `${accentColor}33`,
              }}
              className="relative z-10 flex items-center justify-between border-b pb-1"
            >
              <span
                style={{ color: isDarkFloral ? '#E5C88B' : accentColor }}
                className="text-[5.5px] font-bold tracking-[0.14em] uppercase"
              >
                Detail Acara
              </span>
              <Music
                style={{ color: isDarkFloral ? '#E5C88B' : accentColor }}
                className="h-2.5 w-2.5 shrink-0"
              />
            </div>

            {/* Event Schedule Box */}
            <div
              style={{
                borderColor: isDarkFloral
                  ? 'rgba(199,165,99,0.4)'
                  : `${accentColor}40`,
                backgroundColor: isDarkFloral
                  ? '#1D1913'
                  : isPorcelain
                  ? '#F3F7FD'
                  : '#FAF6F0',
              }}
              className="relative z-10 rounded-md border p-1.5 text-left"
            >
              <div className="flex items-center gap-1">
                <Calendar
                  style={{ color: isDarkFloral ? '#E5C88B' : accentColor }}
                  className="h-2.5 w-2.5 shrink-0"
                />
                <span
                  style={{ color: isDarkFloral ? '#F7F1E3' : '#111827' }}
                  className="truncate text-[5.5px] font-semibold"
                >
                  {coverDate}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1">
                <Clock
                  style={{ color: isDarkFloral ? '#E5C88B' : accentColor }}
                  className="h-2.5 w-2.5 shrink-0"
                />
                <span
                  style={{ color: isDarkFloral ? '#D2C3A5' : '#111827' }}
                  className="truncate text-[5.5px] tabular-nums"
                >
                  {coverTime}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1">
                <MapPin
                  style={{ color: isDarkFloral ? '#E5C88B' : accentColor }}
                  className="h-2.5 w-2.5 shrink-0"
                />
                <span
                  style={{ color: isDarkFloral ? '#D2C3A5' : '#111827' }}
                  className="truncate text-[5.5px]"
                >
                  {venueLabel}
                </span>
              </div>
            </div>

            {/* Mini Photo Gallery Preview */}
            {(() => {
              const rawPhotos = [
                template.defaultData.photoUrl || template.defaultImage,
                template.defaultData.closingPhotoUrl || '',
                ...(template.defaultData.galleryPhotos || []),
              ].filter(Boolean);
              const uniquePhotos = Array.from(new Set(rawPhotos)).slice(0, 2);
              if (uniquePhotos.length === 0) return null;
              return (
                <div className="relative z-10">
                  <div className="mb-1 flex items-center justify-center gap-1">
                    <Heart
                      style={{ color: isDarkFloral ? '#E5C88B' : accentColor }}
                      className="h-2 w-2 shrink-0"
                    />
                    <span
                      style={{ color: isDarkFloral ? '#F7F1E3' : '#111827' }}
                      className="text-[5px] font-semibold tracking-wider uppercase"
                    >
                      Galeri &amp; RSVP
                    </span>
                  </div>
                  <div
                    className={`grid gap-1 ${
                      uniquePhotos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                    }`}
                  >
                    {uniquePhotos.map((photoSrc, idx) => (
                      <div
                        key={`${photoSrc}-${idx}`}
                        style={{
                          borderColor: isDarkFloral
                            ? 'rgba(199,165,99,0.4)'
                            : '#E6DEC8',
                        }}
                        className="h-[34px] overflow-hidden rounded border"
                      >
                        <img
                          src={photoSrc}
                          alt=""
                          loading="eager"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.opacity = '0';
                          }}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* RSVP Mini Button */}
            <div
              style={{
                backgroundColor: isDarkFloral ? '#C7A563' : accentColor,
                color: isDarkFloral ? '#14120F' : '#FFFFFF',
              }}
              className="relative z-10 w-full rounded py-1 text-[5.5px] font-semibold"
            >
              Konfirmasi Hadir
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
