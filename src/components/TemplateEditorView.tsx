import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ImageIcon,
  Instagram,
  Music,
  Plus,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import {
  CouplePhotoFocus,
  GiftAccountItem,
  InvitationFormData,
  InvitationTemplate,
} from '../types/invitation';
import {
  AMBIENT_TRACKS,
  DEFAULT_YOUTUBE_MUSIC_URL,
  extractYouTubeVideoId,
} from '../utils/ambientMusic';
import {
  DEFAULT_BRIDE_COUPLE_FOCUS,
  DEFAULT_GROOM_COUPLE_FOCUS,
  DEFAULT_SOLO_FOCUS,
  extractIsoDateFromText,
  parseGiftAccountsFromText,
  serializeGiftAccountsToText,
} from '../utils/countdown';
import { MobileInvitationPreview } from './MobileInvitationPreview';

interface TemplateEditorViewProps {
  template: InvitationTemplate;
  onBack: () => void;
}

export const TemplateEditorView: React.FC<TemplateEditorViewProps> = ({
  template,
  onBack,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [formData, setFormData] = useState<InvitationFormData>({
    ...template.defaultData,
  });
  const [uploadedObjectUrl, setUploadedObjectUrl] = useState<string | null>(null);
  const [quickRevisionMode, setQuickRevisionMode] = useState(false);
  const [revisionCount, setRevisionCount] = useState(0);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [copiedOrderLink, setCopiedOrderLink] = useState(false);
  const [mobileViewMode, setMobileViewMode] = useState<'editor' | 'preview'>(
    'editor'
  );

  const formContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFormData({ ...template.defaultData });
    setQuickRevisionMode(false);
    setRevisionCount(0);
    setShowPublishModal(false);
    setMobileViewMode('editor');
  }, [template]);

  useEffect(() => {
    return () => {
      if (uploadedObjectUrl) {
        URL.revokeObjectURL(uploadedObjectUrl);
      }
    };
  }, [uploadedObjectUrl]);

  const updateField = <K extends keyof InvitationFormData>(
    key: K,
    value: InvitationFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (quickRevisionMode) {
      setRevisionCount((prev) => prev + 1);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedObjectUrl) {
      URL.revokeObjectURL(uploadedObjectUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setUploadedObjectUrl(nextUrl);
    updateField('photoUrl', nextUrl);
  };

  const handlePersonPhotoUpload = (
    role: 'bride' | 'groom',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const nextUrl = URL.createObjectURL(file);
    updateField(role === 'bride' ? 'bridePhotoUrl' : 'groomPhotoUrl', nextUrl);
    e.target.value = '';
  };

  const handleResetPersonPhoto = (role: 'bride' | 'groom') => {
    updateField(role === 'bride' ? 'bridePhotoUrl' : 'groomPhotoUrl', '');
  };

  const updatePersonFocus = (
    role: 'bride' | 'groom',
    patch: Partial<CouplePhotoFocus>
  ) => {
    const fieldKey = role === 'bride' ? 'bridePhotoFocus' : 'groomPhotoFocus';
    const hasSolo = Boolean(
      role === 'bride' ? formData.bridePhotoUrl : formData.groomPhotoUrl
    );
    const currentFocus =
      formData[fieldKey] ||
      (hasSolo
        ? DEFAULT_SOLO_FOCUS
        : role === 'bride'
        ? DEFAULT_BRIDE_COUPLE_FOCUS
        : DEFAULT_GROOM_COUPLE_FOCUS);
    updateField(fieldKey, { ...currentFocus, ...patch });
  };

  const handleResetPhoto = () => {
    if (uploadedObjectUrl) {
      URL.revokeObjectURL(uploadedObjectUrl);
      setUploadedObjectUrl(null);
    }
    updateField('photoUrl', template.defaultImage);
  };

  const handleToggleQuickRevision = () => {
    setQuickRevisionMode((prev) => !prev);
    setMobileViewMode('editor');
    if (!quickRevisionMode && formContainerRef.current) {
      formContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const generateSlug = () => {
    const raw =
      template.categoryGroup === 'wedding'
        ? `${formData.groomName.split(',')[0]}-${formData.brideName.split(',')[0]}`
        : formData.eventTitle;
    return (
      raw
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || template.id
    );
  };

  const shareableUrl = `https://me2project.id/u/${generateSlug()}`;

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopiedOrderLink(true);
      setTimeout(() => setCopiedOrderLink(false), 2000);
    } catch {
      setCopiedOrderLink(true);
      setTimeout(() => setCopiedOrderLink(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Editor Top Navigation & Status Bar */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] pb-4 md:flex-row md:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#EFF4FA] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Kembali ke Template</span>
        </button>

        <p className="text-xs font-medium leading-relaxed text-[#475569] sm:text-sm">
          <span className="font-semibold text-[#1E293B]">me2project Editor</span>
          <span aria-hidden="true"> · </span>
          <span>
            Template:{' '}
            <strong className="font-semibold text-[#8E6E3D]">
              {template.name}
            </strong>
          </span>
          <span aria-hidden="true"> · </span>
          <span>Proses 5 Menit</span>
          <span aria-hidden="true"> · </span>
          <span className="font-semibold text-[#1E293B]">
            Revisi Unlimited Aktif
          </span>
        </p>
      </div>

      {/* Mobile-Only Thumb Switch: Buka Editor vs Lihat Pratinjau HP */}
      <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg border border-[#E2E8F0] bg-white p-1 md:hidden">
        <button
          type="button"
          onClick={() => setMobileViewMode('editor')}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mobileViewMode === 'editor'
              ? 'bg-[#1B2A4A] text-white'
              : 'text-[#475569] hover:text-[#1B2A4A]'
          }`}
        >
          <Edit3 className="h-4 w-4 shrink-0" />
          <span>Buka Editor</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileViewMode('preview')}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mobileViewMode === 'preview'
              ? 'bg-[#1B2A4A] text-white'
              : 'text-[#475569] hover:text-[#1B2A4A]'
          }`}
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span>Lihat Pratinjau HP</span>
        </button>
      </div>

      {/* Quick Revision Mode Banner */}
      {quickRevisionMode && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-[#B08D57] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-start gap-2.5 text-sm text-[#1E293B] sm:items-center">
            <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6E3D] sm:mt-0" />
            <span>
              <strong>Mode Revisi Cepat Aktif:</strong> Setiap perubahan langsung
              memperbarui undangan secara instan tanpa batas jumlah revisi
              {revisionCount > 0 ? ` (${revisionCount} pembaruan tercatat)` : ''}.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setQuickRevisionMode(false)}
            className="min-h-[36px] self-start text-xs font-semibold text-[#8E6E3D] hover:text-[#1E293B] sm:self-center cursor-pointer"
          >
            Tutup Mode Revisi
          </button>
        </div>
      )}

      {/* Split-Screen Editor (Mobile: Toggle 1 Col | Tablet md: 2 Cols 6/6 | Desktop lg: 2 Cols 7/5) */}
      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
        {/* Left Column: Dynamic Form */}
        <div
          ref={formContainerRef}
          className={`${
            mobileViewMode === 'editor' ? 'block' : 'hidden md:block'
          } rounded-xl border bg-white p-5 sm:p-6 lg:p-8 md:col-span-6 lg:col-span-7 ${
            quickRevisionMode ? 'border-[#B08D57]' : 'border-[#E2E8F0]'
          }`}
        >
          <div className="border-b border-[#E2E8F0] pb-4">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#8E6E3D]">
              {template.category}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#1E293B] lg:text-3xl">
              Pengisian Data Undangan
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Ketik detail acara Anda di bawah ini. Tampilan pratinjau ponsel akan
              langsung berubah secara otomatis.
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {template.categoryGroup === 'wedding' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Nama Mempelai Pria
                    </label>
                    <input
                      type="text"
                      value={formData.groomName}
                      onChange={(e) => updateField('groomName', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Nama Mempelai Wanita
                    </label>
                    <input
                      type="text"
                      value={formData.brideName}
                      onChange={(e) => updateField('brideName', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Orang Tua Mempelai Pria
                    </label>
                    <input
                      type="text"
                      value={formData.groomParents}
                      onChange={(e) => updateField('groomParents', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Orang Tua Mempelai Wanita
                    </label>
                    <input
                      type="text"
                      value={formData.brideParents}
                      onChange={(e) => updateField('brideParents', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Instagram Mempelai Pria & Wanita (Kosongkan untuk menyembunyikan tombol) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-[#1E293B]">
                      <Instagram className="h-3.5 w-3.5 text-[#475569]" />
                      <span>Instagram Mempelai Pria</span>
                    </label>
                    <input
                      type="text"
                      value={formData.groomSocial || ''}
                      onChange={(e) => updateField('groomSocial', e.target.value)}
                      placeholder="@username atau link IG (kosongkan untuk sembunyi)"
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-[#1E293B]">
                      <Instagram className="h-3.5 w-3.5 text-[#475569]" />
                      <span>Instagram Mempelai Wanita</span>
                    </label>
                    <input
                      type="text"
                      value={formData.brideSocial || ''}
                      onChange={(e) => updateField('brideSocial', e.target.value)}
                      placeholder="@username atau link IG (kosongkan untuk sembunyi)"
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Foto Profil Mempelai (Mendukung Foto Sendiri atau Crop Otomatis dari Foto Berdua) */}
                <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                  <p className="text-sm font-semibold text-[#1E293B]">
                    Foto Profil Mempelai (Mendukung Crop dari Foto Berdua)
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    Unggah foto sendiri per mempelai, atau biarkan kosong untuk otomatis memotong (crop) dari Foto Pasangan.
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(['bride', 'groom'] as const).map((role) => {
                      const isBride = role === 'bride';
                      const soloUrl = isBride
                        ? formData.bridePhotoUrl
                        : formData.groomPhotoUrl;
                      const previewImg = soloUrl || formData.photoUrl || '';
                      const focus =
                        (isBride
                          ? formData.bridePhotoFocus
                          : formData.groomPhotoFocus) ||
                        (soloUrl
                          ? DEFAULT_SOLO_FOCUS
                          : isBride
                          ? DEFAULT_BRIDE_COUPLE_FOCUS
                          : DEFAULT_GROOM_COUPLE_FOCUS);

                      return (
                        <div
                          key={role}
                          className="rounded-lg border border-[#E2E8F0] bg-white p-3"
                        >
                          <p className="text-xs font-semibold text-[#1E293B]">
                            {isBride ? 'Mempelai Wanita' : 'Mempelai Pria'}
                          </p>
                          <div className="mt-2 flex items-center gap-2.5">
                            {previewImg ? (
                              <div className="h-14 w-10 shrink-0 overflow-hidden rounded-[999px] border border-[#CBD5E1] bg-[#FAF9F6]">
                                <img
                                  src={previewImg}
                                  alt={
                                    isBride
                                      ? 'Profil mempelai wanita'
                                      : 'Profil mempelai pria'
                                  }
                                  referrerPolicy="no-referrer"
                                  style={{
                                    objectPosition: `${focus.x}% ${focus.y}%`,
                                    transformOrigin: `${focus.x}% ${focus.y}%`,
                                    transform: `scale(${focus.zoom})`,
                                  }}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-[999px] border border-dashed border-[#CBD5E1] text-[#94A3B8]">
                                <User className="h-4 w-4" />
                              </div>
                            )}
                            <div className="flex flex-wrap gap-1.5">
                              <label className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#1B2A4A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer">
                                <Upload className="h-3 w-3" />
                                <span>{soloUrl ? 'Ganti' : 'Foto Sendiri'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handlePersonPhotoUpload(role, e)}
                                  className="sr-only"
                                />
                              </label>
                              {soloUrl && (
                                <button
                                  type="button"
                                  onClick={() => handleResetPersonPhoto(role)}
                                  className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-medium text-[#64748B] hover:text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Crop Berdua</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {previewImg && (
                            <div className="mt-2 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updatePersonFocus(role, {
                                      x: 34,
                                      y: 26,
                                      zoom: 1.65,
                                    })
                                  }
                                  className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:border-[#1B2A4A] cursor-pointer"
                                >
                                  Kiri
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updatePersonFocus(role, {
                                      x: 50,
                                      y: 20,
                                      zoom: 1.15,
                                    })
                                  }
                                  className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:border-[#1B2A4A] cursor-pointer"
                                >
                                  Tengah
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updatePersonFocus(role, {
                                      x: 66,
                                      y: 28,
                                      zoom: 1.65,
                                    })
                                  }
                                  className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:border-[#1B2A4A] cursor-pointer"
                                >
                                  Kanan
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-[10px] text-[#475569]">
                                <label className="block">
                                  <span>Geser X ({focus.x}%)</span>
                                  <input
                                    type="range"
                                    min={15}
                                    max={85}
                                    value={focus.x}
                                    onChange={(e) =>
                                      updatePersonFocus(role, {
                                        x: Number(e.target.value),
                                      })
                                    }
                                    className="w-full accent-[#1B2A4A]"
                                  />
                                </label>
                                <label className="block">
                                  <span>Zoom ({focus.zoom.toFixed(1)}x)</span>
                                  <input
                                    type="range"
                                    min={100}
                                    max={230}
                                    value={Math.round(focus.zoom * 100)}
                                    onChange={(e) =>
                                      updatePersonFocus(role, {
                                        zoom: Number(e.target.value) / 100,
                                      })
                                    }
                                    className="w-full accent-[#1B2A4A]"
                                  />
                                </label>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Tanggal, Jam & Mode Tampilan Jadwal (Jadi Satu Default) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Tanggal Acara
                    </label>
                    <input
                      type="text"
                      value={formData.eventDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        const parsedIso = extractIsoDateFromText(val);
                        setFormData((prev) => ({
                          ...prev,
                          eventDate: val,
                          akadDate: val,
                          receptionDate: val,
                          eventStartDate: parsedIso,
                        }));
                        if (quickRevisionMode) {
                          setRevisionCount((prev) => prev + 1);
                        }
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Jam Akad Nikah
                    </label>
                    <input
                      type="text"
                      value={formData.akadTime}
                      onChange={(e) => updateField('akadTime', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] tabular-nums outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Jam Resepsi
                    </label>
                    <input
                      type="text"
                      value={formData.receptionTime}
                      onChange={(e) => updateField('receptionTime', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] tabular-nums outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                </div>

              </>
            )}

            {template.categoryGroup === 'social' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Nama Acara
                    </label>
                    <input
                      type="text"
                      value={formData.eventTitle}
                      onChange={(e) => updateField('eventTitle', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Yang Berulang Tahun / Tuan Rumah
                    </label>
                    <input
                      type="text"
                      value={formData.hostOrHonoree}
                      onChange={(e) => updateField('hostOrHonoree', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Tanggal Acara
                    </label>
                    <input
                      type="text"
                      value={formData.eventDate}
                      onChange={(e) => updateField('eventDate', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Jam Acara
                    </label>
                    <input
                      type="text"
                      value={formData.eventTime}
                      onChange={(e) => updateField('eventTime', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] tabular-nums outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">
                    {template.themeVariant === 'porcelain-blue-lace'
                      ? 'Nama Orang Tua Tercinta'
                      : 'Sambutan / Doa / Rangkaian Acara'}
                  </label>
                  <textarea
                    rows={3}
                    value={formData.greetingOrRundown}
                    onChange={(e) =>
                      updateField('greetingOrRundown', e.target.value)
                    }
                    className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                  />
                </div>
              </>
            )}

            {template.categoryGroup === 'professional' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">
                    Judul Acara / Seminar / Konferensi
                  </label>
                  <input
                    type="text"
                    value={formData.eventTitle}
                    onChange={(e) => updateField('eventTitle', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Nama Penyelenggara / Instansi
                    </label>
                    <input
                      type="text"
                      value={formData.hostOrHonoree}
                      onChange={(e) => updateField('hostOrHonoree', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Nama Pembicara / Pimpinan
                    </label>
                    <input
                      type="text"
                      value={formData.organizerOrSpeaker}
                      onChange={(e) =>
                        updateField('organizerOrSpeaker', e.target.value)
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Tanggal Acara
                    </label>
                    <input
                      type="text"
                      value={formData.eventDate}
                      onChange={(e) => updateField('eventDate', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Jam Mulai – Selesai
                    </label>
                    <input
                      type="text"
                      value={formData.eventTime}
                      onChange={(e) => updateField('eventTime', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] tabular-nums outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Format Pelaksanaan
                    </label>
                    <select
                      value={formData.eventFormat}
                      onChange={(e) =>
                        updateField(
                          'eventFormat',
                          e.target.value as 'Offline' | 'Online' | 'Hybrid'
                        )
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    >
                      <option value="Offline">Offline (Gedung)</option>
                      <option value="Online">Online (Zoom / GMeet)</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">
                    Topik / Jabatan Pembicara
                  </label>
                  <input
                    type="text"
                    value={formData.speakerRoleOrTopic}
                    onChange={(e) =>
                      updateField('speakerRoleOrTopic', e.target.value)
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                  />
                </div>

                {formData.eventFormat !== 'Offline' && (
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B]">
                      Link Meeting Online (Zoom / Google Meet)
                    </label>
                    <input
                      type="url"
                      value={formData.meetingLink}
                      onChange={(e) => updateField('meetingLink', e.target.value)}
                      placeholder="https://zoom.us/j/..."
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">
                    Deskripsi Acara &amp; Agenda
                  </label>
                  <textarea
                    rows={3}
                    value={formData.professionalDescription}
                    onChange={(e) =>
                      updateField('professionalDescription', e.target.value)
                    }
                    className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-[#1E293B]">
                  {template.categoryGroup === 'professional' &&
                  formData.eventFormat === 'Online'
                    ? 'Platform Daring'
                    : 'Nama Gedung / Lokasi Acara'}
                </label>
                <input
                  type="text"
                  value={formData.venueName}
                  onChange={(e) => updateField('venueName', e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E293B]">
                  Link Google Maps / Lokasi
                </label>
                <input
                  type="url"
                  value={formData.mapsLink}
                  onChange={(e) => updateField('mapsLink', e.target.value)}
                  placeholder="https://maps.google.com/... (kosongkan untuk sembunyi)"
                  className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1E293B]">
                Alamat Lengkap / Detail Lokasi
              </label>
              <input
                type="text"
                value={formData.venueAddress}
                onChange={(e) => updateField('venueAddress', e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1E293B]">
                Kalimat Pembuka Undangan
              </label>
              <textarea
                rows={2}
                value={formData.openingQuote}
                onChange={(e) => updateField('openingQuote', e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#B08D57] focus:bg-white"
              />
            </div>

            {/* Musik Latar Undangan (Link YouTube & Alunan Bawaan) */}
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Music className="h-4 w-4 text-[#1B2A4A]" />
                  <p className="text-sm font-semibold text-[#1E293B]">
                    Musik Latar Undangan (Link YouTube)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateField('customMusicUrl', DEFAULT_YOUTUBE_MUSIC_URL);
                  }}
                  className="text-xs font-semibold text-[#1B2A4A] underline hover:opacity-80 cursor-pointer"
                >
                  Pakai Link YouTube Bawaan
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Tempel Link Lagu YouTube (atau URL MP3)
                </label>
                <input
                  type="url"
                  value={
                    formData.customMusicUrl !== undefined
                      ? formData.customMusicUrl
                      : DEFAULT_YOUTUBE_MUSIC_URL
                  }
                  onChange={(e) => updateField('customMusicUrl', e.target.value)}
                  placeholder={DEFAULT_YOUTUBE_MUSIC_URL}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 font-mono text-xs text-[#1E293B] outline-none focus:border-[#B08D57]"
                />
                {(() => {
                  const currentUrl =
                    formData.customMusicUrl !== undefined
                      ? formData.customMusicUrl
                      : DEFAULT_YOUTUBE_MUSIC_URL;
                  const ytId = extractYouTubeVideoId(currentUrl);
                  if (ytId) {
                    return (
                      <p className="mt-1 text-[11px] font-medium text-emerald-700">
                        Link YouTube valid terdeteksi (ID: {ytId}) — siap diputar di dalam undangan.
                      </p>
                    );
                  }
                  return null;
                })()}
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  Atau pilih alunan instrumen bawaan (tanpa link eksternal):
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {AMBIENT_TRACKS.map((track, idx) => {
                    const effectiveUrl =
                      formData.customMusicUrl !== undefined
                        ? formData.customMusicUrl.trim()
                        : DEFAULT_YOUTUBE_MUSIC_URL;
                    const active =
                      (formData.musicTrackIndex ?? 0) === idx && !effectiveUrl;
                    return (
                      <button
                        key={track.title}
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            musicTrackIndex: idx,
                            customMusicUrl: '',
                          }));
                          if (quickRevisionMode) {
                            setRevisionCount((prev) => prev + 1);
                          }
                        }}
                        className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#1B2A4A]'
                        }`}
                      >
                        {track.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Gifts Fleksibel (1 atau Banyak Rekening Bank & E-Wallet, tanpa Alamat Fisik / Salin Alamat) */}
            {template.categoryGroup === 'wedding' &&
              (() => {
                const giftRows: GiftAccountItem[] =
                  formData.giftAccounts !== undefined
                    ? formData.giftAccounts
                    : parseGiftAccountsFromText(formData.bankAccountLine);

                const commitGiftRows = (nextRows: GiftAccountItem[]) => {
                  setFormData((prev) => ({
                    ...prev,
                    giftAccounts: nextRows,
                    bankAccountLine: serializeGiftAccountsToText(nextRows),
                    giftAddress: '',
                  }));
                  if (quickRevisionMode) {
                    setRevisionCount((prev) => prev + 1);
                  }
                };

                return (
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4 text-[#8E6E3D]" />
                        <p className="text-sm font-semibold text-[#1E293B]">
                          Gifts (Rekening Bank &amp; E-Wallet)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          commitGiftRows([
                            ...giftRows,
                            {
                              id: `tpl-gift-${Date.now()}`,
                              provider: 'Bank BCA',
                              accountNumber: '',
                              accountHolder:
                                formData.brideName.split(',')[0].trim() || '',
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#1B2A4A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Tambah Bank / E-Wallet</span>
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Bisa tampil 1 rekening saja atau tambahkan beberapa bank/e-wallet.
                    </p>

                    <div className="mt-3 space-y-2.5">
                      {giftRows.map((row, idx) => (
                        <div
                          key={row.id || idx}
                          className="rounded-md border border-[#E2E8F0] bg-white p-2.5"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-[#475569]">
                              Rekening #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                commitGiftRows(
                                  giftRows.filter((_, i) => i !== idx)
                                )
                              }
                              className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Hapus</span>
                            </button>
                          </div>
                          <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <input
                              type="text"
                              value={row.provider}
                              onChange={(e) =>
                                commitGiftRows(
                                  giftRows.map((item, i) =>
                                    i === idx
                                      ? { ...item, provider: e.target.value }
                                      : item
                                  )
                                )
                              }
                              placeholder="Bank / E-Wallet"
                              className="min-h-[36px] rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 text-xs outline-none focus:border-[#B08D57] focus:bg-white"
                            />
                            <input
                              type="text"
                              value={row.accountNumber}
                              onChange={(e) =>
                                commitGiftRows(
                                  giftRows.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          accountNumber: e.target.value,
                                        }
                                      : item
                                  )
                                )
                              }
                              placeholder="Nomor Rekening"
                              className="min-h-[36px] rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs outline-none focus:border-[#B08D57] focus:bg-white"
                            />
                            <input
                              type="text"
                              value={row.accountHolder}
                              onChange={(e) =>
                                commitGiftRows(
                                  giftRows.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          accountHolder: e.target.value,
                                        }
                                      : item
                                  )
                                )
                              }
                              placeholder="Atas Nama"
                              className="min-h-[36px] rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 text-xs outline-none focus:border-[#B08D57] focus:bg-white"
                            />
                          </div>
                        </div>
                      ))}

                      <div>
                        <label className="block text-xs font-medium text-[#475569]">
                          Nomor WhatsApp Konfirmasi Gift (opsional)
                        </label>
                        <input
                          type="text"
                          value={formData.giftWhatsapp || ''}
                          onChange={(e) =>
                            updateField('giftWhatsapp', e.target.value)
                          }
                          placeholder="Contoh: 6281234567890 (kosongkan untuk sembunyi)"
                          className="mt-1 min-h-[38px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 font-mono text-xs outline-none focus:border-[#B08D57]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

            {/* Instant Photo Upload (URL.createObjectURL) */}
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[#E2E8F0] bg-white">
                    {formData.photoUrl ? (
                      <img
                        src={formData.photoUrl}
                        alt="Pratinjau foto unggahan"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-5 w-5 text-[#475569]" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1E293B]">
                      {template.categoryGroup === 'professional'
                        ? 'Upload Poster / Logo Acara'
                        : 'Upload Foto Pasangan Utama'}
                    </p>
                    <p className="text-xs text-[#475569]">
                      Gambar langsung tampil di preview ponsel secara seketika.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-xs font-semibold text-[#1B2A4A] transition-colors hover:bg-[#1B2A4A] hover:text-white cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Pilih Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                  {uploadedObjectUrl && (
                    <button
                      type="button"
                      onClick={handleResetPhoto}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#475569] hover:text-[#1E293B] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Quick Jump to Preview & Publish */}
            <div className="flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-4 md:hidden">
              <button
                type="button"
                onClick={() => {
                  setMobileViewMode('preview');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-[#1B2A4A] bg-white px-5 py-3 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#EFF4FA] cursor-pointer"
              >
                <Smartphone className="h-4 w-4" />
                <span>Lihat Hasil di Pratinjau HP</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPublishModal(true)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-md bg-[#1B2A4A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                {isEn ? 'Finish & Publish ($2.59)' : 'Selesai & Terbitkan (Rp 25.999)'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live 390px Smartphone Preview + Publish Actions */}
        <div
          className={`${
            mobileViewMode === 'preview' ? 'block' : 'hidden md:block'
          } md:sticky md:top-24 md:col-span-6 lg:col-span-5`}
        >
          <MobileInvitationPreview template={template} formData={formData} />

          <div className="mx-auto mt-5 flex max-w-[390px] flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setShowPublishModal(true)}
              className="flex min-h-[48px] w-full items-center justify-center rounded-md bg-[#1B2A4A] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#243B63] cursor-pointer"
            >
              {isEn ? 'Finish & Publish ($2.59)' : 'Selesai & Terbitkan (Rp 25.999)'}
            </button>

            <button
              type="button"
              onClick={handleToggleQuickRevision}
              className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border px-5 py-2.5 text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                quickRevisionMode
                  ? 'border-[#1B2A4A] bg-blue-50 text-[#1B2A4A]'
                  : 'border-[#1B2A4A] bg-white text-[#1B2A4A] hover:bg-[#EFF4FA]'
              }`}
            >
              <RefreshCw className="h-4 w-4" />
              <span>Mode Revisi Cepat</span>
            </button>
          </div>
        </div>
      </div>

      {/* Publish Summary Modal */}
      {showPublishModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-[#8E6E3D]" />
                <h3
                  id="publish-modal-title"
                  className="font-display text-2xl font-semibold text-[#1E293B]"
                >
                  Ringkasan Pesanan me2project
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup ringkasan"
                onClick={() => setShowPublishModal(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-sm text-[#475569]">
              Undangan digital Anda siap diterbitkan dalam sistem instan 5 menit dengan
              jaminan revisi unlimited.
            </p>

            <div className="mt-5 space-y-3 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#475569]">Template Terpilih</span>
                <span className="font-semibold text-[#1E293B]">
                  {template.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#475569]">Kategori Acara</span>
                <span className="font-medium text-[#1E293B]">
                  {template.category}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#475569]">Nama Acara / Mempelai</span>
                <span className="max-w-[210px] truncate text-right font-medium text-[#1E293B]">
                  {template.categoryGroup === 'wedding'
                    ? `${formData.groomName.split(',')[0]} & ${formData.brideName.split(',')[0]}`
                    : formData.eventTitle}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#475569]">Garansi Layanan</span>
                <span className="font-semibold text-[#8E6E3D]">
                  Revisi Unlimited (Gratis)
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[#E2E8F0] pt-3">
                <span className="font-semibold text-[#1E293B]">
                  Total Biaya Resmi (All-In)
                </span>
                <div className="flex flex-wrap items-baseline justify-end gap-x-2 tabular-nums">
                  <span className="text-sm font-medium text-[#64748B] line-through">
                    {isEn ? '$5.99' : 'Rp 59.000'}
                  </span>
                  <span className="font-display text-xl font-semibold text-[#1E293B]">
                    {isEn ? '$2.59' : 'Rp 25.999'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#475569]">
                Simulasi Tautan Undangan Siap Sebar
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  readOnly
                  value={shareableUrl}
                  aria-label="Tautan undangan siap sebar"
                  className="min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1E293B] outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#B08D57] bg-white px-4 py-2 text-xs font-semibold text-[#8E6E3D] hover:bg-[#FAF9F6] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedOrderLink ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowPublishModal(false);
                  setQuickRevisionMode(true);
                  setMobileViewMode('editor');
                }}
                className="min-h-[44px] rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#EFF4FA] cursor-pointer"
              >
                Lanjutkan Revisi Data
              </button>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="min-h-[44px] rounded-md bg-[#1B2A4A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                Selesai &amp; Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
