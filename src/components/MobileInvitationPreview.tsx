import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  ImageIcon,
  MapPin,
  Music,
  Pause,
  Play,
  Send,
  Users,
  Video,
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
import {
  DEFAULT_BRIDE_COUPLE_FOCUS,
  DEFAULT_GROOM_COUPLE_FOCUS,
  DEFAULT_SOLO_FOCUS,
  normalizeExternalUrl,
  normalizeInstagramLink,
} from '../utils/countdown';
import { EspressoWaxInvitationRenderer } from './EspressoWaxInvitationRenderer';
import { MonochromeSwanInvitationRenderer } from './MonochromeSwanInvitationRenderer';
import { OliveSageInvitationRenderer } from './OliveSageInvitationRenderer';
import { PorcelainBlueInvitationRenderer } from './PorcelainBlueInvitationRenderer';
import { UniformFloralInvitationRenderer } from './UniformFloralInvitationRenderer';

interface MobileInvitationPreviewProps {
  template: InvitationTemplate;
  formData: InvitationFormData;
  compact?: boolean;
  wideView?: boolean;
  fullPage?: boolean;
  rsvpEntries?: RsvpEntry[];
  onSubmitRsvp?: (entry: RsvpEntry) => void;
}

export const MobileInvitationPreview: React.FC<MobileInvitationPreviewProps> = ({
  template,
  formData,
  compact = false,
  wideView = false,
  fullPage = false,
  rsvpEntries,
  onSubmitRsvp,
}) => {
  const [imageError, setImageError] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'location' | 'rsvp'>(
    () => (fullPage ? 'rsvp' : 'none')
  );
  const [guestName, setGuestName] = useState(formData.guestName || '');
  const [guestStatus, setGuestStatus] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [guestMessage, setGuestMessage] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const musicPlayerRef = useRef<GentleInvitationMusicPlayer | null>(null);
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>([
    {
      id: 'sample-1',
      guestName: 'Hendra & Keluarga',
      status: 'Hadir',
      guestCount: 2,
      message: 'InsyaAllah kami hadir. Semoga acara berjalan lancar dan penuh berkah.',
      submittedAt: 'Baru saja',
    },
  ]);

  useEffect(() => {
    if (formData.guestName?.trim()) {
      setGuestName(formData.guestName.trim());
    }
  }, [formData.guestName]);

  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setImageError(false);
  }, [formData.photoUrl]);

  useEffect(() => {
    return () => {
      musicPlayerRef.current?.dispose();
      customAudioRef.current?.pause();
      customAudioRef.current = null;
    };
  }, []);

  const effectiveMusicUrl =
    formData.customMusicUrl !== undefined
      ? formData.customMusicUrl.trim()
      : DEFAULT_YOUTUBE_MUSIC_URL;
  const ytVideoId = extractYouTubeVideoId(effectiveMusicUrl);
  const activeTrackTitle = getMusicDisplayTitle(
    effectiveMusicUrl,
    formData.musicTrackIndex ?? 0
  );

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
        // Fallback below
      }
    }

    if (!musicPlayerRef.current) {
      musicPlayerRef.current = new GentleInvitationMusicPlayer();
    }
    musicPlayerRef.current.setTrackIndex(formData.musicTrackIndex ?? 0);
    const started = musicPlayerRef.current.start();
    setIsMusicPlaying(started);
  };

  const handleYouTubeFallback = () => {
    if (!musicPlayerRef.current) {
      musicPlayerRef.current = new GentleInvitationMusicPlayer();
    }
    musicPlayerRef.current.setTrackIndex(formData.musicTrackIndex ?? 0);
    musicPlayerRef.current.start();
  };

  if (template.themeVariant === 'olive-sage-garden') {
    return (
      <OliveSageInvitationRenderer
        template={template}
        formData={formData}
        compact={compact}
        wideView={wideView}
        fullPage={fullPage}
        rsvpEntries={rsvpEntries}
        onSubmitRsvp={onSubmitRsvp}
      />
    );
  }

  if (template.themeVariant === 'espresso-wax-seal') {
    return (
      <EspressoWaxInvitationRenderer
        template={template}
        formData={formData}
        compact={compact}
        wideView={wideView}
        fullPage={fullPage}
        rsvpEntries={rsvpEntries}
        onSubmitRsvp={onSubmitRsvp}
      />
    );
  }

  if (template.themeVariant === 'monochrome-swan') {
    return (
      <MonochromeSwanInvitationRenderer
        template={template}
        formData={formData}
        compact={compact}
        wideView={wideView}
        fullPage={fullPage}
        rsvpEntries={rsvpEntries}
        onSubmitRsvp={onSubmitRsvp}
      />
    );
  }

  if (template.themeVariant === 'anggrek-floral') {
    return (
      <UniformFloralInvitationRenderer
        template={template}
        formData={formData}
        compact={compact}
        wideView={wideView}
        fullPage={fullPage}
        rsvpEntries={rsvpEntries}
        onSubmitRsvp={onSubmitRsvp}
      />
    );
  }

  if (template.themeVariant === 'porcelain-blue-lace') {
    return (
      <PorcelainBlueInvitationRenderer
        template={template}
        formData={formData}
        compact={compact}
        wideView={wideView}
        fullPage={fullPage}
        rsvpEntries={rsvpEntries}
        onSubmitRsvp={onSubmitRsvp}
      />
    );
  }

  const isDarkTheme =
    template.themeVariant === 'charcoal-heritage' ||
    template.themeVariant === 'korporat-onyx';
  const isJavaneseTheme = template.themeVariant === 'adat-jawa-modern';

  const bgSurface = isDarkTheme
    ? 'bg-[#1E293B]'
    : isJavaneseTheme
    ? 'bg-[#FAF5EE]'
    : 'bg-[#FAF6F0]';
  const cardSurface = isDarkTheme
    ? 'bg-[#263449] border-[#3B4C66]'
    : isJavaneseTheme
    ? 'bg-[#F7F2E9] border-[#D9C6A5]'
    : 'bg-[#F7F2E9] border-[#E6DEC8]';
  const primaryText = isDarkTheme
    ? 'text-[#F8FAFC]'
    : isJavaneseTheme
    ? 'text-[#3B281B]'
    : 'text-[#111827]';
  const secondaryText = isDarkTheme
    ? 'text-[#CBD5E1]'
    : isJavaneseTheme
    ? 'text-[#4A3525]'
    : 'text-[#111827]';
  const accentColor = isDarkTheme ? 'text-[#DFC18A]' : 'text-[#8E6E3D]';
  const dividerBorder = isDarkTheme
    ? 'border-[#3B4C66]'
    : isJavaneseTheme
    ? 'border-[#D9C6A5]'
    : 'border-[#E6DEC8]';

  const soloBride = (formData.bridePhotoUrl || '').trim();
  const soloGroom = (formData.groomPhotoUrl || '').trim();
  const fallbackOpening = (formData.photoUrl || '').trim();
  const brideImg = soloBride || fallbackOpening;
  const groomImg = soloGroom || fallbackOpening;
  const brideFocus =
    formData.bridePhotoFocus ||
    (soloBride ? DEFAULT_SOLO_FOCUS : DEFAULT_BRIDE_COUPLE_FOCUS);
  const groomFocus =
    formData.groomPhotoFocus ||
    (soloGroom ? DEFAULT_SOLO_FOCUS : DEFAULT_GROOM_COUPLE_FOCUS);
  const brideIg = normalizeInstagramLink(formData.brideSocial);
  const groomIg = normalizeInstagramLink(formData.groomSocial);
  const normalizedMapsLink = normalizeExternalUrl(formData.mapsLink);

  const displayedRsvpList = rsvpEntries !== undefined ? rsvpEntries : rsvpList;

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const newEntry: RsvpEntry = {
      id: `rsvp-${Date.now()}`,
      guestName: guestName.trim(),
      status: guestStatus,
      guestCount: guestStatus === 'Hadir' ? guestCount : 0,
      message: guestMessage.trim() || 'Turut berbahagia dan mendoakan kelancaran acara.',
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

  const handleCopyLocation = async () => {
    const targetUrl =
      template.categoryGroup === 'professional' &&
      formData.eventFormat !== 'Offline' &&
      formData.meetingLink
        ? formData.meetingLink
        : normalizedMapsLink || formData.venueAddress;
    if (!targetUrl) return;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const primaryActionLabel =
    template.categoryGroup === 'professional' && formData.eventFormat === 'Online'
      ? 'Buka Link Online'
      : 'Lihat Lokasi';

  return (
    <div
      className={
        fullPage
          ? `w-full min-h-screen ${bgSurface}`
          : 'mx-auto w-full max-w-[390px]'
      }
    >
      {/* Outer Bezel (Mobile Frame in Preview Mode, Seamless Page Wrapper in FullPage Mode) */}
      <div
        className={
          fullPage
            ? 'mx-auto w-full max-w-[680px] min-h-screen shadow-none sm:shadow-[0_12px_48px_rgba(15,23,42,0.08)]'
            : 'rounded-[36px] border-[8px] border-[#1E293B] bg-[#1E293B] shadow-xl'
        }
      >
        {!fullPage && (
          <div className="flex items-center justify-center py-2">
            <div className="h-1.5 w-16 rounded-full bg-[#334155]" />
          </div>
        )}

        {/* Invitation Content Surface */}
        <div
          className={`relative ${bgSurface} ${primaryText} ${
            fullPage
              ? 'min-h-screen'
              : `overflow-y-auto scroll-smooth rounded-[28px] ${
                  compact ? 'max-h-[540px]' : 'h-[650px]'
                }`
          }`}
        >
          {/* Interactive Music Control Strip */}
          <YouTubeBackgroundAudio
            url={effectiveMusicUrl}
            isPlaying={isMusicPlaying}
            title={activeTrackTitle}
            onFallbackAudio={handleYouTubeFallback}
          />
          <div
            className={
              fullPage
                ? 'fixed right-4 bottom-4 z-40 flex justify-end'
                : 'sticky top-2.5 z-30 flex justify-end px-3'
            }
          >
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
              className="inline-flex max-w-[230px] items-center gap-1.5 rounded-full border border-white/35 bg-[#111827]/85 px-3.5 py-2 text-[11px] font-semibold text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-[#111827] cursor-pointer"
            >
              <Music className="h-3.5 w-3.5 shrink-0 text-[#DFC18A]" />
              {isMusicPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{activeTrackTitle}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{activeTrackTitle}</span>
                </>
              )}
            </button>
          </div>

          {/* Cover Photo Frame */}
          <div
            className={`relative w-full overflow-hidden bg-[#EFE8DA] ${
              fullPage ? 'h-72 sm:h-96' : '-mt-8 h-52'
            }`}
          >
            {formData.photoUrl && !imageError ? (
              <img
                src={formData.photoUrl}
                alt={template.name}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#EAE6DC] px-4 text-center">
                <ImageIcon className="mb-2 h-8 w-8 text-[#8E6E3D]" />
                <p className="font-display text-sm font-medium text-[#111827]">
                  {template.name}
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#F3E5C8]">
                {template.category}
              </p>
              {template.categoryGroup === 'wedding' ? (
                <h4 className="mt-1 font-display text-2xl font-semibold leading-tight text-white">
                  {formData.groomName || 'Mempelai Pria'} &amp;{' '}
                  {formData.brideName || 'Mempelai Wanita'}
                </h4>
              ) : (
                <h4 className="mt-1 font-display text-xl font-semibold leading-snug text-white">
                  {formData.eventTitle || 'Judul Acara Resmi'}
                </h4>
              )}
              {formData.guestName?.trim() && (
                <p className="mt-2 inline-block rounded-full border border-white/30 bg-black/40 px-2.5 py-0.5 text-[10px] font-medium text-[#FAF6F0]">
                  Kepada Yth: {formData.guestName.trim()}
                </p>
              )}
            </div>
          </div>

          {/* Main Invitation Body */}
          <div className="space-y-4 p-5">
            {/* Opening Quote */}
            <div className={`border-b ${dividerBorder} pb-4 text-center`}>
              <p className={`text-xs leading-relaxed ${secondaryText}`}>
                {formData.openingQuote ||
                  'Dengan hormat kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara kami.'}
              </p>
            </div>

            {/* Category-Specific Main Section */}
            {template.categoryGroup === 'wedding' && (
              <div className={`rounded-xl border p-4 text-center ${cardSurface}`}>
                <p className={`text-[11px] font-semibold tracking-wider uppercase ${accentColor}`}>
                  Kedua Mempelai
                </p>
                <div className="mt-3 space-y-4">
                  <div>
                    {groomImg && (
                      <div className="mx-auto mb-2.5 h-28 w-22 overflow-hidden rounded-[999px] border border-[#D9C6A5] bg-white shadow-xs">
                        <img
                          src={groomImg}
                          alt={formData.groomName || 'Mempelai Pria'}
                          referrerPolicy="no-referrer"
                          style={{
                            objectPosition: `${groomFocus.x}% ${groomFocus.y}%`,
                            transformOrigin: `${groomFocus.x}% ${groomFocus.y}%`,
                            transform: `scale(${groomFocus.zoom})`,
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="font-display text-lg font-semibold">
                      {formData.groomName || 'Nama Mempelai Pria'}
                    </p>
                    <p className={`mt-0.5 text-xs ${secondaryText}`}>
                      {formData.groomParents || 'Putra dari Bpk. ... & Ibu ...'}
                    </p>
                    {groomIg && (
                      <a
                        href={groomIg.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#D9C6A5] bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:bg-white"
                      >
                        {groomIg.label}
                      </a>
                    )}
                  </div>
                  <div className={`font-display text-base italic ${accentColor}`}>&amp;</div>
                  <div>
                    {brideImg && (
                      <div className="mx-auto mb-2.5 h-28 w-22 overflow-hidden rounded-[999px] border border-[#D9C6A5] bg-white shadow-xs">
                        <img
                          src={brideImg}
                          alt={formData.brideName || 'Mempelai Wanita'}
                          referrerPolicy="no-referrer"
                          style={{
                            objectPosition: `${brideFocus.x}% ${brideFocus.y}%`,
                            transformOrigin: `${brideFocus.x}% ${brideFocus.y}%`,
                            transform: `scale(${brideFocus.zoom})`,
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="font-display text-lg font-semibold">
                      {formData.brideName || 'Nama Mempelai Wanita'}
                    </p>
                    <p className={`mt-0.5 text-xs ${secondaryText}`}>
                      {formData.brideParents || 'Putri dari Bpk. ... & Ibu ...'}
                    </p>
                    {brideIg && (
                      <a
                        href={brideIg.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#D9C6A5] bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:bg-white"
                      >
                        {brideIg.label}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {template.categoryGroup === 'social' && (
              <div className={`rounded-xl border p-4 text-center ${cardSurface}`}>
                <p className={`text-[11px] font-semibold tracking-wider uppercase ${accentColor}`}>
                  Tuan Rumah / Yang Berbahagia
                </p>
                <p className="mt-1.5 font-display text-lg font-semibold">
                  {formData.hostOrHonoree || 'Nama Tuan Rumah / Tokoh Acara'}
                </p>
                {formData.greetingOrRundown && (
                  <p className={`mt-2.5 text-xs leading-relaxed ${secondaryText}`}>
                    {formData.greetingOrRundown}
                  </p>
                )}
              </div>
            )}

            {template.categoryGroup === 'professional' && (
              <div className={`rounded-xl border p-4 ${cardSurface}`}>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className={`font-semibold tracking-wider uppercase ${accentColor}`}>
                    Penyelenggara &amp; Narasumber
                  </span>
                  <span className={`font-medium ${secondaryText}`}>
                    Format: {formData.eventFormat}
                  </span>
                </div>
                <p className="mt-2 font-display text-base font-semibold">
                  {formData.hostOrHonoree || 'Nama Penyelenggara'}
                </p>
                {formData.organizerOrSpeaker && (
                  <p className="mt-1 text-xs font-medium">
                    Pembicara: {formData.organizerOrSpeaker}
                  </p>
                )}
                {formData.speakerRoleOrTopic && (
                  <p className={`mt-1 text-xs ${secondaryText}`}>
                    Topik: {formData.speakerRoleOrTopic}
                  </p>
                )}
                {formData.professionalDescription && (
                  <p className={`mt-2.5 border-t ${dividerBorder} pt-2.5 text-xs leading-relaxed ${secondaryText}`}>
                    {formData.professionalDescription}
                  </p>
                )}
              </div>
            )}

            {/* Schedule & Location Card */}
            <div className={`rounded-xl border p-4 ${cardSurface}`}>
              <p className={`text-[11px] font-semibold tracking-wider uppercase ${accentColor}`}>
                Waktu &amp; Tempat Pelaksanaan
              </p>

              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <Calendar className={`mt-0.5 h-4 w-4 shrink-0 ${accentColor}`} />
                  <div>
                    <p className="font-semibold">
                      {formData.eventDate || 'Tanggal Acara'}
                    </p>
                  </div>
                </div>

                {template.categoryGroup === 'wedding' ? (
                  <div className="flex items-start gap-2.5">
                    <Clock className={`mt-0.5 h-4 w-4 shrink-0 ${accentColor}`} />
                    <div className="space-y-1">
                      <p>
                        <span className="font-medium">Akad Nikah:</span>{' '}
                        <span className="tabular-nums">{formData.akadTime || '08.00 WIB'}</span>
                      </p>
                      <p>
                        <span className="font-medium">Resepsi:</span>{' '}
                        <span className="tabular-nums">{formData.receptionTime || '11.00 WIB'}</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5">
                    <Clock className={`mt-0.5 h-4 w-4 shrink-0 ${accentColor}`} />
                    <p className="tabular-nums">{formData.eventTime || '09.00 – Selesai'}</p>
                  </div>
                )}

                <div className="flex items-start gap-2.5">
                  {template.categoryGroup === 'professional' &&
                  formData.eventFormat === 'Online' ? (
                    <Video className={`mt-0.5 h-4 w-4 shrink-0 ${accentColor}`} />
                  ) : (
                    <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${accentColor}`} />
                  )}
                  <div>
                    <p className="font-semibold">
                      {formData.venueName || 'Nama Gedung / Platform'}
                    </p>
                    <p className={`mt-0.5 leading-relaxed ${secondaryText}`}>
                      {formData.venueAddress || 'Alamat lengkap lokasi acara'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons inside Mobile Preview */}
            <div className="grid grid-cols-1 gap-2.5">
              {(normalizedMapsLink || formData.meetingLink) && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveDrawer((prev) => (prev === 'location' ? 'none' : 'location'))
                  }
                  className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    activeDrawer === 'location'
                      ? 'border-[#B08D57] bg-[#B08D57] text-white'
                      : isDarkTheme
                      ? 'border-[#475569] bg-[#334155] text-white hover:bg-[#3E4E68]'
                      : 'border-[#CBD5E1] bg-white text-[#1E293B] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{primaryActionLabel}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  setActiveDrawer((prev) => (prev === 'rsvp' ? 'none' : 'rsvp'))
                }
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#B08D57] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9A7843] cursor-pointer"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Konfirmasi Kehadiran / RSVP</span>
              </button>
            </div>

            {/* Interactive Map / Meeting Drawer inside Phone */}
            {activeDrawer === 'location' && (normalizedMapsLink || formData.meetingLink) && (
              <div className={`rounded-xl border p-3.5 text-xs ${cardSurface}`}>
                <p className="font-semibold">Akses Lokasi &amp; Tautan Acara</p>
                <p className={`mt-1 leading-relaxed ${secondaryText}`}>
                  {formData.venueName} — {formData.venueAddress}
                </p>
                {template.categoryGroup === 'professional' && formData.meetingLink && (
                  <p className="mt-2 break-all rounded border border-[#E2E8F0]/40 bg-black/5 p-2 font-mono text-[11px]">
                    {formData.meetingLink}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLocation}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#B08D57] px-2.5 py-2 text-[11px] font-semibold text-[#B08D57] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    <span>{copiedLink ? 'Tautan Disalin' : 'Salin Tautan'}</span>
                  </button>
                  <a
                    href={
                      template.categoryGroup === 'professional' &&
                      formData.eventFormat === 'Online' &&
                      formData.meetingLink
                        ? formData.meetingLink
                        : normalizedMapsLink || formData.meetingLink
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1B2A4A] px-2.5 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#243B63]"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Buka Tautan</span>
                  </a>
                </div>
              </div>
            )}

            {/* Interactive RSVP Form & Guestbook inside Phone */}
            {activeDrawer === 'rsvp' && (
              <div className={`rounded-xl border p-3.5 text-xs ${cardSurface}`}>
                <p className="font-semibold">Buku Tamu &amp; Konfirmasi Kehadiran</p>
                <form onSubmit={handleRsvpSubmit} className="mt-2.5 space-y-2.5">
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Nama Lengkap Tamu"
                    required
                    className={`w-full rounded-md border px-2.5 py-2 text-xs outline-none focus:border-[#B08D57] ${
                      isDarkTheme
                        ? 'border-[#475569] bg-[#1E293B] text-white placeholder:text-[#94A3B8]'
                        : 'border-[#E2E8F0] bg-[#FAF9F6] text-[#1E293B]'
                    }`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={guestStatus}
                      onChange={(e) =>
                        setGuestStatus(e.target.value as 'Hadir' | 'Berhalangan')
                      }
                      className={`rounded-md border px-2 py-2 text-xs outline-none focus:border-[#B08D57] ${
                        isDarkTheme
                          ? 'border-[#475569] bg-[#1E293B] text-white'
                          : 'border-[#E2E8F0] bg-[#FAF9F6] text-[#1E293B]'
                      }`}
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
                      className={`rounded-md border px-2.5 py-2 text-xs tabular-nums outline-none focus:border-[#B08D57] ${
                        isDarkTheme
                          ? 'border-[#475569] bg-[#1E293B] text-white'
                          : 'border-[#E2E8F0] bg-[#FAF9F6] text-[#1E293B]'
                      }`}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={guestMessage}
                    onChange={(e) => setGuestMessage(e.target.value)}
                    placeholder="Tulis doa atau ucapan..."
                    className={`w-full rounded-md border px-2.5 py-2 text-xs outline-none focus:border-[#B08D57] ${
                      isDarkTheme
                        ? 'border-[#475569] bg-[#1E293B] text-white placeholder:text-[#94A3B8]'
                        : 'border-[#E2E8F0] bg-[#FAF9F6] text-[#1E293B]'
                    }`}
                  />
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#B08D57] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    <span>Kirim Konfirmasi</span>
                  </button>
                </form>

                {/* Live Guest Entries */}
                <div className={`mt-3 space-y-2 border-t ${dividerBorder} pt-3`}>
                  {displayedRsvpList.slice(0, fullPage ? 12 : 3).map((entry) => (
                    <div key={entry.id} className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{entry.guestName}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] ${accentColor}`}>
                          <CheckCircle2 className="h-3 w-3" />
                          {entry.status}
                        </span>
                      </div>
                      <p className={`text-[11px] leading-snug ${secondaryText}`}>
                        {entry.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Clean Invitation Closing Strip */}
            <div className={`border-t ${dividerBorder} pt-3 text-center`}>
              <p className={`text-[10px] tracking-wide ${secondaryText}`}>
                {formData.eventDate || 'Kamis, 31 Desember 2026'}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Home Indicator */}
        {!fullPage && (
          <div className="flex items-center justify-center py-2">
            <div className="h-1 w-24 rounded-full bg-[#334155]" />
          </div>
        )}
      </div>
    </div>
  );
};
