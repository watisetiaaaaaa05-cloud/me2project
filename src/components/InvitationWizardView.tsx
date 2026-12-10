import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  Gift,
  Globe,
  Image as ImageIcon,
  Link2,
  MapPin,
  Music,
  Package,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import { INVITATION_TEMPLATES } from '../data/templates';
import {
  CouplePhotoFocus,
  GiftAccountItem,
  InvitationProject,
  InvitationTemplate,
  PaymentMethodId,
  WizardEventCategory,
} from '../types/invitation';
import {
  AMBIENT_TRACKS,
  DEFAULT_YOUTUBE_MUSIC_URL,
  extractYouTubeVideoId,
  GentleInvitationMusicPlayer,
  getMusicDisplayTitle,
  isDirectAudioUrl,
} from '../utils/ambientMusic';
import {
  DEFAULT_BRIDE_COUPLE_FOCUS,
  DEFAULT_GROOM_COUPLE_FOCUS,
  DEFAULT_SOLO_FOCUS,
  extractIsoDateFromText,
  normalizeExternalUrl,
  parseGiftAccountsFromText,
  serializeGiftAccountsToText,
} from '../utils/countdown';
import {
  applyCategoryPresetToProject,
  buildActiveInvitationUrl,
  createInitialProjectFromTemplate,
  downloadInvitationHtml,
  projectToFormData,
  slugifyInvitationTitle,
  WIZARD_EVENT_CATEGORIES,
} from '../utils/invitationProjects';
import { DualIphoneTemplateMockup } from './DualIphoneTemplateMockup';
import { MobileInvitationPreview } from './MobileInvitationPreview';
import {
  isSafeProofImageSrc,
  PaymentAndShareSlideFlow,
} from './PaymentAndShareSlideFlow';
import { YouTubeBackgroundAudio } from './YouTubeBackgroundAudio';

const WIZARD_PASTEL_BGS = [
  '#DCEEFF',
  '#F5EFE6',
  '#FCE7F3',
  '#E0F2FE',
  '#FAF3E0',
  '#FBE4EC',
];

export type WizardStepNumber = 1 | 2 | 3 | 4;

interface InvitationWizardViewProps {
  initialStep: WizardStepNumber;
  editingProject: InvitationProject | null;
  preselectedTemplate: InvitationTemplate | null;
  onSaveProject: (project: InvitationProject) => void;
  onCancelToDashboard: () => void;
}

const CITY_COORDINATES: { label: string; lat: string; lng: string }[] = [
  { label: 'Jakarta Selatan', lat: '-6.2615', lng: '106.8106' },
  { label: 'Bandung', lat: '-6.9175', lng: '107.6191' },
  { label: 'Yogyakarta', lat: '-7.7956', lng: '110.3695' },
  { label: 'Surabaya', lat: '-7.2575', lng: '112.7521' },
];

export const InvitationWizardView: React.FC<InvitationWizardViewProps> = ({
  initialStep,
  editingProject,
  preselectedTemplate,
  onSaveProject,
  onCancelToDashboard,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [step, setStep] = useState<WizardStepNumber>(initialStep);
  const [project, setProject] = useState<InvitationProject>(() => {
    if (editingProject) return editingProject;
    const baseTemplate = preselectedTemplate || INVITATION_TEMPLATES[0];
    return createInitialProjectFromTemplate(baseTemplate);
  });

  const [slugManuallyEdited, setSlugManuallyEdited] = useState<boolean>(
    Boolean(editingProject)
  );
  const [templateSearch, setTemplateSearch] = useState('');
  const [previewModalTemplate, setPreviewModalTemplate] =
    useState<InvitationTemplate | null>(null);
  const [copiedSlugUrl, setCopiedSlugUrl] = useState(false);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showStepPreviewModal, setShowStepPreviewModal] = useState(false);
  const [shareGuestName, setShareGuestName] = useState('Rere');

  // Step 4 Music Test Player
  const [isTestingMusic, setIsTestingMusic] = useState(false);
  const synthRef = useRef<GentleInvitationMusicPlayer | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setStep(initialStep);
    if (editingProject) {
      setProject(editingProject);
      setSlugManuallyEdited(true);
    } else {
      const baseTemplate = preselectedTemplate || INVITATION_TEMPLATES[0];
      setProject(createInitialProjectFromTemplate(baseTemplate));
      setSlugManuallyEdited(false);
    }
  }, [initialStep, editingProject, preselectedTemplate]);

  useEffect(() => {
    synthRef.current = new GentleInvitationMusicPlayer();
    return () => {
      synthRef.current?.dispose();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const stopTestMusic = () => {
    synthRef.current?.stop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsTestingMusic(false);
  };

  const handleToggleTestMusic = () => {
    if (isTestingMusic) {
      stopTestMusic();
      return;
    }
    const rawUrl = project.settings.backsoundUrl.trim();
    if (extractYouTubeVideoId(rawUrl)) {
      synthRef.current?.stop();
      audioRef.current?.pause();
      setIsTestingMusic(true);
      return;
    }
    if (isDirectAudioUrl(rawUrl)) {
      try {
        const audio = new Audio(rawUrl);
        audio.loop = true;
        audioRef.current = audio;
        void audio.play().catch(() => {
          synthRef.current?.start();
        });
        setIsTestingMusic(true);
        return;
      } catch {
        // Fallback below
      }
    }
    if (synthRef.current) {
      const targetPreset = project.settings.backsoundPresetIndex || 0;
      synthRef.current.setTrackIndex(targetPreset);
      setIsTestingMusic(synthRef.current.start());
    }
  };

  const activeTemplate =
    INVITATION_TEMPLATES.find((t) => t.id === project.templateId) ||
    INVITATION_TEMPLATES[0];

  const handleSelectTemplateInStep1 = (template: InvitationTemplate) => {
    const isCustomUpload = (u?: string) => Boolean(u && u.startsWith('blob:'));
    const d = template.defaultData;
    setProject((prev) => {
      const isKhitanan = prev.wizardCategory === 'Khitanan';
      const khitananCover =
        template.categoryGroup !== 'wedding' && d.photoUrl
          ? d.photoUrl
          : '/assets/aistudio/islamic_adat_lantern_1794875056048.jpg';

      return {
        ...prev,
        templateId: template.id,
        content: {
          ...prev.content,
          bride: {
            ...prev.content.bride,
            photoUrl: isCustomUpload(prev.content.bride.photoUrl)
              ? prev.content.bride.photoUrl
              : isKhitanan
              ? prev.content.bride.photoUrl
              : d.bridePhotoUrl || '',
          },
          groom: {
            ...prev.content.groom,
            photoUrl: isCustomUpload(prev.content.groom.photoUrl)
              ? prev.content.groom.photoUrl
              : isKhitanan
              ? ''
              : d.groomPhotoUrl || '',
          },
          openingPhotoUrl: isCustomUpload(prev.content.openingPhotoUrl)
            ? prev.content.openingPhotoUrl
            : isKhitanan
            ? khitananCover
            : d.photoUrl || template.defaultImage,
          closingPhotoUrl: isCustomUpload(prev.content.closingPhotoUrl)
            ? prev.content.closingPhotoUrl
            : isKhitanan
            ? ''
            : d.closingPhotoUrl || '',
          galleryPhotos: (prev.content.galleryPhotos || []).some(isCustomUpload)
            ? prev.content.galleryPhotos
            : isKhitanan
            ? [
                '/assets/aistudio/islamic_adat_lantern_1794875056048.jpg',
                '/assets/aistudio/family_garden_gathering_1794875056407.jpg',
              ]
            : d.galleryPhotos,
        },
      };
    });
  };

  const handleTitleChange = (newTitle: string) => {
    setProject((prev) => ({
      ...prev,
      title: newTitle,
      slug: slugManuallyEdited
        ? prev.slug
        : slugifyInvitationTitle(newTitle) || 'undangan-me2project',
    }));
  };

  const handleSlugChange = (rawSlug: string) => {
    setSlugManuallyEdited(true);
    setProject((prev) => ({
      ...prev,
      slug: slugifyInvitationTitle(rawSlug),
    }));
  };

  const handlePhotoFileChange = (
    role: 'bride' | 'groom',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setProject((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [role]: {
          ...prev.content[role],
          photoUrl: objectUrl,
        },
      },
    }));
    e.target.value = '';
  };

  const handleClearSoloPhoto = (role: 'bride' | 'groom') => {
    setProject((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [role]: {
          ...prev.content[role],
          photoUrl: '',
        },
      },
    }));
  };

  const handleCoupleSlotFileChange = (
    slot: 'openingPhotoUrl' | 'closingPhotoUrl',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setProject((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [slot]: objectUrl,
      },
    }));
    e.target.value = '';
  };

  const handleClearCoupleSlot = (slot: 'openingPhotoUrl' | 'closingPhotoUrl') => {
    setProject((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [slot]: '',
      },
    }));
  };

  const handleGalleryFilesAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const urls = files.map((file) => URL.createObjectURL(file));
    setProject((prev) => {
      const current = (prev.content.galleryPhotos || []).filter(Boolean);
      const merged = Array.from(new Set([...current, ...urls])).slice(0, 6);
      return {
        ...prev,
        content: {
          ...prev.content,
          galleryPhotos: merged,
          openingPhotoUrl: prev.content.openingPhotoUrl || merged[0] || '',
        },
      };
    });
    e.target.value = '';
  };

  const handleGalleryPromoteFirst = (idx: number) => {
    setProject((prev) => {
      const current = [...(prev.content.galleryPhotos || []).filter(Boolean)];
      const chosen = current[idx];
      if (!chosen) return prev;
      const reordered = [chosen, ...current.filter((_, i) => i !== idx)].slice(
        0,
        6
      );
      return {
        ...prev,
        content: {
          ...prev.content,
          openingPhotoUrl: chosen,
          galleryPhotos: reordered,
        },
      };
    });
  };

  const handleGalleryRemove = (idx: number) => {
    setProject((prev) => {
      const current = [...(prev.content.galleryPhotos || []).filter(Boolean)];
      const removed = current[idx];
      const nextGallery = current.filter((_, i) => i !== idx);
      return {
        ...prev,
        content: {
          ...prev.content,
          galleryPhotos: nextGallery,
          openingPhotoUrl:
            prev.content.openingPhotoUrl === removed
              ? nextGallery[0] || ''
              : prev.content.openingPhotoUrl,
        },
      };
    });
  };

  const handleSwapCouple = () => {
    setProject((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        swapCouplePosition: !prev.content.swapCouplePosition,
      },
    }));
  };

  const handleCopyFullUrl = async (customUrl?: string) => {
    const url =
      customUrl ||
      buildActiveInvitationUrl(
        project.slug || 'undangan-me2project',
        shareGuestName
      );
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Safe fallback
    }
    setCopiedSlugUrl(true);
    setTimeout(() => setCopiedSlugUrl(false), 2000);
  };

  const hasValidProof = (p: InvitationProject) =>
    isSafeProofImageSrc(p.paymentProofImage) ||
    Boolean(p.paymentProofVerified && p.paymentProofFileName);

  const handleUploadPaymentProof = (
    imageDataUrl: string,
    fileName: string,
    syncSave = false
  ) => {
    setProject((prev) => {
      const next: InvitationProject = {
        ...prev,
        paymentProofImage: imageDataUrl,
        paymentProofFileName: fileName,
        paymentProofVerified: true,
      };
      if (syncSave) {
        onSaveProject(next);
      }
      return next;
    });
  };

  const handleRemovePaymentProof = (syncSave = false) => {
    setProject((prev) => {
      const next: InvitationProject = {
        ...prev,
        paymentProofImage: undefined,
        paymentProofFileName: undefined,
        paymentProofVerified: false,
        status: 'Draf',
        paymentStatus: 'Belum Dibayar',
        isPrivate: true,
      };
      if (syncSave) {
        onSaveProject(next);
      }
      return next;
    });
  };

  const handleConfirmPayment = () => {
    if (!hasValidProof(project)) {
      return;
    }
    const cleanedSlug =
      slugifyInvitationTitle(project.slug || project.title) ||
      'undangan-me2project';
    const paidDate = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const unlocked: InvitationProject = {
      ...project,
      title: project.title.trim() || 'Undangan Spesial me2project',
      slug: cleanedSlug,
      status: 'Aktif',
      paymentStatus: 'Lunas',
      paymentProofVerified: true,
      paymentMethod: project.paymentMethod || 'bri',
      paidAt: paidDate,
      isPrivate: false,
    };
    setProject(unlocked);
    onSaveProject(unlocked);
  };

  const handleFinalSave = () => {
    stopTestMusic();
    const cleanedSlug =
      slugifyInvitationTitle(project.slug || project.title) ||
      'undangan-me2project';
    const isPaid =
      project.paymentStatus === 'Lunas' &&
      hasValidProof(project);
    const finalized: InvitationProject = {
      ...project,
      title: project.title.trim() || 'Undangan Spesial me2project',
      slug: cleanedSlug,
      status: isPaid ? 'Aktif' : 'Draf',
      paymentStatus: isPaid ? 'Lunas' : 'Belum Dibayar',
      paymentProofVerified: hasValidProof(project),
      isPrivate: !isPaid,
    };
    setProject(finalized);
    onSaveProject(finalized);
    setShowSavedModal(true);
  };

  const handleProceedToPaymentCheckout = () => {
    stopTestMusic();
    const cleanedSlug =
      slugifyInvitationTitle(project.slug || project.title) ||
      'undangan-me2project';
    const isPaid =
      project.paymentStatus === 'Lunas' &&
      !project.isPrivate &&
      hasValidProof(project);
    const savedDraft: InvitationProject = {
      ...project,
      title: project.title.trim() || 'Undangan Spesial me2project',
      slug: cleanedSlug,
      status: isPaid ? 'Aktif' : 'Draf',
      paymentStatus: isPaid ? 'Lunas' : 'Belum Dibayar',
      paymentProofVerified: hasValidProof(project),
      isPrivate: !isPaid,
    };
    setProject(savedDraft);
    onSaveProject(savedDraft);
    setStep(4);
    setShowSavedModal(true);
  };

  const filteredTemplates = INVITATION_TEMPLATES.filter((t) => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  });

  const stepMeta: { num: WizardStepNumber; label: string }[] = [
    { num: 1, label: 'Kategori & Template' },
    { num: 2, label: 'Judul & URL' },
    { num: 3, label: 'Konten Lengkap' },
    { num: 4, label: 'Waktu, Musik & Bahasa' },
  ];

  const updatePersonFocus = (
    role: 'bride' | 'groom',
    patch: Partial<CouplePhotoFocus>
  ) => {
    setProject((p) => {
      const hasSolo = Boolean(p.content[role].photoUrl);
      const base =
        p.content[role].photoFocus ||
        (hasSolo
          ? DEFAULT_SOLO_FOCUS
          : role === 'bride'
          ? DEFAULT_BRIDE_COUPLE_FOCUS
          : DEFAULT_GROOM_COUPLE_FOCUS);
      return {
        ...p,
        content: {
          ...p.content,
          [role]: {
            ...p.content[role],
            photoFocus: { ...base, ...patch },
          },
        },
      };
    });
  };

  const isKhitananCategory = project.wizardCategory === 'Khitanan';

  const renderPersonCard = (role: 'bride' | 'groom') => {
    const isBride = role === 'bride';
    const isKhitananHonoree = isKhitananCategory && isBride;
    const person = project.content[role];
    const hasSolo = Boolean(person.photoUrl);
    const coupleFallback = project.content.openingPhotoUrl || activeTemplate.defaultImage || '';
    const previewImg = isKhitananHonoree
      ? person.photoUrl || coupleFallback
      : person.photoUrl || coupleFallback;
    const focus =
      person.photoFocus ||
      (hasSolo || isKhitananHonoree
        ? DEFAULT_SOLO_FOCUS
        : isBride
        ? DEFAULT_BRIDE_COUPLE_FOCUS
        : DEFAULT_GROOM_COUPLE_FOCUS);

    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
        <p
          className={`text-xs font-semibold uppercase tracking-wider ${
            isBride ? 'text-[#4A3525]' : 'text-[#1B2A4A]'
          }`}
        >
          {isKhitananHonoree
            ? 'Data Putra yang Dikhitan (Ananda)'
            : isBride
            ? 'Data Mempelai Wanita / Pihak 1'
            : 'Data Mempelai Pria / Pihak 2'}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {previewImg ? (
            <div className="h-16 w-12 shrink-0 overflow-hidden rounded-[999px] border border-[#CBD5E1] bg-white shadow-xs">
              <img
                src={previewImg}
                alt={isBride ? 'Pratinjau foto mempelai wanita' : 'Pratinjau foto mempelai pria'}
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
            <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-[999px] border border-dashed border-[#CBD5E1] bg-white text-[#94A3B8]">
              <User className="h-5 w-5" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>
                {hasSolo ? 'Ganti Foto Sendiri' : 'Unggah Foto Sendiri'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoFileChange(role, e)}
                className="sr-only"
              />
            </label>
            {hasSolo && (
              <button
                type="button"
                onClick={() => handleClearSoloPhoto(role)}
                title="Hapus foto individu dan gunakan crop foto pasangan"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:border-rose-300 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Pakai Crop Pasangan</span>
              </button>
            )}
          </div>
        </div>

        <p className="mt-1.5 text-[11px] text-[#64748B]">
          {hasSolo
            ? 'Menggunakan foto individu terpisah. Anda tetap dapat mengatur posisi fokus di bawah.'
            : 'Otomatis memotong (crop) dari Foto Pasangan. Pilih fokus kiri/kanan atau geser titik fokus:'}
        </p>

        {previewImg && (
          <div className="mt-2.5 rounded-lg border border-[#E2E8F0] bg-white p-2.5 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-[#475569]">
                Preset Crop:
              </span>
              <button
                type="button"
                onClick={() =>
                  updatePersonFocus(role, { x: 34, y: 26, zoom: 1.65 })
                }
                className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:border-[#1B2A4A] cursor-pointer"
              >
                Fokus Kiri
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePersonFocus(role, { x: 50, y: 20, zoom: 1.15 })
                }
                className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:border-[#1B2A4A] cursor-pointer"
              >
                Tengah
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePersonFocus(role, { x: 66, y: 28, zoom: 1.65 })
                }
                className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#1E293B] hover:border-[#1B2A4A] cursor-pointer"
              >
                Fokus Kanan
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] text-[#475569]">
              <label className="block">
                <span>Geser X ({focus.x}%)</span>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={focus.x}
                  onChange={(e) =>
                    updatePersonFocus(role, { x: Number(e.target.value) })
                  }
                  className="mt-0.5 w-full accent-[#1B2A4A]"
                />
              </label>
              <label className="block">
                <span>Geser Y ({focus.y}%)</span>
                <input
                  type="range"
                  min={10}
                  max={70}
                  value={focus.y}
                  onChange={(e) =>
                    updatePersonFocus(role, { y: Number(e.target.value) })
                  }
                  className="mt-0.5 w-full accent-[#1B2A4A]"
                />
              </label>
              <label className="block">
                <span>Zoom ({focus.zoom.toFixed(2)}x)</span>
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
                  className="mt-0.5 w-full accent-[#1B2A4A]"
                />
              </label>
            </div>
          </div>
        )}

        <div className="mt-3 space-y-2.5">
          <div>
            <label className="block text-xs font-medium text-[#1E293B]">
              {isKhitananHonoree ? 'Nama Panggilan Ananda' : 'Nama Panggilan'}
            </label>
            <input
              type="text"
              value={person.nickname}
              onChange={(e) =>
                setProject((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    [role]: { ...p.content[role], nickname: e.target.value },
                  },
                }))
              }
              placeholder={
                isKhitananHonoree
                  ? 'Contoh: Rayyan'
                  : isBride
                  ? 'Contoh: Cantika'
                  : 'Contoh: Akbar'
              }
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1E293B]">
              {isKhitananHonoree
                ? 'Nama Lengkap Ananda'
                : 'Nama Lengkap & Gelar'}
            </label>
            <input
              type="text"
              value={person.fullName}
              onChange={(e) =>
                setProject((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    [role]: { ...p.content[role], fullName: e.target.value },
                  },
                }))
              }
              placeholder={
                isKhitananHonoree
                  ? 'Contoh: Ananda Muhammad Rayyan Al-Fatih'
                  : isBride
                  ? 'Contoh: Cantika Dewi'
                  : 'Contoh: Akbar Pratama'
              }
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1E293B]">
              {isKhitananHonoree
                ? 'Putra dari (Nama Orang Tua)'
                : 'Keterangan Orang Tua / Keluarga'}
            </label>
            <input
              type="text"
              value={person.parentsInfo}
              onChange={(e) =>
                setProject((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    [role]: { ...p.content[role], parentsInfo: e.target.value },
                  },
                }))
              }
              placeholder={
                isKhitananHonoree
                  ? 'Contoh: Putra dari Bpk. Hendro Wijaya & Ibu Kartika Sari'
                  : isBride
                  ? 'Contoh: Putri dari Bpk. H. Kusuma & Ibu Hj. Rahmawati'
                  : 'Contoh: Putra dari Bpk. H. Darmawan & Ibu Siti Aminah'
              }
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1E293B]">
              Link / Username Instagram (opsional)
            </label>
            <input
              type="text"
              value={person.socialHandle || ''}
              onChange={(e) =>
                setProject((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    [role]: { ...p.content[role], socialHandle: e.target.value },
                  },
                }))
              }
              placeholder="@username atau https://instagram.com/username (kosongkan jika tidak ada)"
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
            />
          </div>
        </div>
      </div>
    );
  };

  const brideCard = renderPersonCard('bride');
  const groomCard = renderPersonCard('groom');

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Top Bar & Step Indicator */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 md:flex-row md:items-center md:justify-between">
        <div>
          <button
            type="button"
            onClick={() => {
              stopTestMusic();
              onCancelToDashboard();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Dashboard Undangan</span>
          </button>
          <h1 className="mt-3 font-display text-2xl font-semibold text-[#1B2A4A] sm:text-3xl">
            {editingProject ? `Edit Undangan: ${project.title}` : 'Buat Undangan Baru'}
          </h1>
          <p className="mt-1 text-xs text-[#475569] sm:text-sm">
            {isEn ? (
              <>
                me2project 4-step guided flow · Ready in 5 minutes ·{' '}
                <span className="line-through text-[#64748B]">$5.99</span>{' '}
                <strong className="font-semibold text-[#1B2A4A]">
                  $2.59 Package (All-In)
                </strong>
              </>
            ) : (
              <>
                Alur 4 langkah praktis me2project · Selesai dalam 5 menit · Paket{' '}
                <span className="line-through text-[#64748B]">Rp 59.000</span>{' '}
                <strong className="font-semibold text-[#1B2A4A]">
                  Rp 25.999 (All-In)
                </strong>
              </>
            )}
          </p>
        </div>

        {/* Interactive 4-Step Progress Bar */}
        <nav
          aria-label="Langkah pembuatan undangan"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {stepMeta.map((s) => {
            const isCurrent = step === s.num;
            const isDone = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                    : isDone
                    ? 'border-[#4A3525]/40 bg-[#FAF7F0] text-[#4A3525]'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#1B2A4A]/40'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                    isCurrent
                      ? 'bg-white text-[#1B2A4A]'
                      : isDone
                      ? 'bg-[#4A3525] text-white'
                      : 'bg-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {s.num}
                </span>
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* LANGKAH 1: PILIH KATEGORI ACARA & TEMPLATE */}
      {step === 1 && (
        <div className="mt-6 space-y-6">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-end">
              <div>
                <label
                  htmlFor="wizard-category-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
                >
                  Langkah 1A · Pilih Kategori Acara
                </label>
                <select
                  id="wizard-category-select"
                  value={project.wizardCategory}
                  onChange={(e) =>
                    setProject((prev) =>
                      applyCategoryPresetToProject(
                        prev,
                        e.target.value as WizardEventCategory,
                        slugManuallyEdited
                      )
                    )
                  }
                  className="mt-2 min-h-[46px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#1E293B] outline-none focus:border-[#1B2A4A] focus:bg-white cursor-pointer"
                >
                  {WIZARD_EVENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="wizard-template-search"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
                >
                  Cari Tema / Template Desain me2project
                </label>
                <div className="relative mt-2">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="wizard-template-search"
                    type="text"
                    value={templateSearch}
                    onChange={(e) => setTemplateSearch(e.target.value)}
                    placeholder="Cari misal: Zaitun, Espresso, Angsa, Biru..."
                    className="min-h-[46px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] pr-4 pl-10 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#1B2A4A] focus:bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Template Grid (NO trend/price badges on cards!) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template, idx) => {
              const isSelected = project.templateId === template.id;
              const pastelBgHex =
                template.cardBgHex ||
                WIZARD_PASTEL_BGS[idx % WIZARD_PASTEL_BGS.length];
              return (
                <article
                  key={template.id}
                  className={`group flex flex-col justify-between overflow-hidden rounded-xl border bg-white transition-colors ${
                    isSelected
                      ? 'border-2 border-[#1B2A4A] shadow-md'
                      : 'border-[#E2E8F0] hover:border-[#B08D57]'
                  }`}
                >
                  <div>
                    <DualIphoneTemplateMockup
                      template={template}
                      pastelBgHex={pastelBgHex}
                    />
                    <div className="px-5 py-4">
                      <h3 className="font-display text-lg font-semibold text-[#1E293B]">
                        {template.name}
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 border-t border-[#E2E8F0] px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setPreviewModalTemplate(template)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3 py-2 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectTemplateInStep1(template)}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#4A3525] text-white'
                          : 'bg-[#1B2A4A] text-white hover:bg-[#243B63]'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      <span>{isSelected ? 'Terpilih' : 'Pilih Tema'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5">
            <p className="text-sm text-[#475569]">
              Tema aktif:{' '}
              <strong className="font-semibold text-[#1B2A4A]">
                {activeTemplate.name}
              </strong>{' '}
              ({project.wizardCategory})
            </p>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#1B2A4A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
            >
              <span>Langkah Selanjutnya</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* LANGKAH 2: JUDUL UNDANGAN & AUTO-GENERATE URL SLUG */}
      {step === 2 && (
        <div className="mx-auto mt-6 max-w-3xl rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="border-b border-[#E2E8F0] pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6E3D]">
              Langkah 2 · Judul &amp; Link Undangan
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A]">
              Tentukan Judul &amp; URL Undangan Anda
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Ketik judul acara Anda—URL undangan akan terisi otomatis dalam
              format huruf kecil dan tanda hubung, serta tetap dapat diubah
              sesuai keinginan.
            </p>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="wizard-title-input"
                className="block text-sm font-semibold text-[#1E293B]"
              >
                Judul Undangan
              </label>
              <input
                id="wizard-title-input"
                type="text"
                value={project.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Contoh: Pernikahan Cantika & Akbar"
                className="mt-1.5 min-h-[48px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#1B2A4A] focus:bg-white"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="wizard-slug-input"
                  className="block text-sm font-semibold text-[#1E293B]"
                >
                  URL / Link Undangan
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSlugManuallyEdited(false);
                    setProject((p) => ({
                      ...p,
                      slug:
                        slugifyInvitationTitle(p.title) ||
                        'undangan-me2project',
                    }));
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B2A4A] hover:underline cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Buat Otomatis dari Judul</span>
                </button>
              </div>
              <div className="mt-1.5 flex items-stretch overflow-hidden rounded-md border border-[#E2E8F0] bg-[#FAF9F6] focus-within:border-[#1B2A4A] focus-within:bg-white">
                <span className="inline-flex items-center border-r border-[#E2E8F0] bg-[#EFF4FA] px-3 text-xs font-semibold text-[#1B2A4A] sm:text-sm">
                  https://undanganby.vercel.app/?undangan=
                </span>
                <input
                  id="wizard-slug-input"
                  type="text"
                  value={project.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="wedding-cantika-dan-akbar"
                  className="min-h-[46px] w-full bg-transparent px-3.5 py-2 font-mono text-xs text-[#1E293B] outline-none sm:text-sm"
                />
              </div>
            </div>

            {/* Live URL Preview Card */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#1B2A4A]/20 bg-[#EFF4FA]/60 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                  Pratinjau Link Undangan Aktif
                </p>
                <p className="mt-0.5 truncate font-mono text-xs font-semibold text-[#1B2A4A] sm:text-sm">
                  {buildActiveInvitationUrl(
                    project.slug || 'undangan-me2project'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void handleCopyFullUrl(
                    buildActiveInvitationUrl(
                      project.slug || 'undangan-me2project'
                    )
                  )
                }
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
              >
                {copiedSlugUrl ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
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

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#1B2A4A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
            >
              <span>Langkah Selanjutnya</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* LANGKAH 3: EDITOR KONTEN LENGKAP + GIFTS */}
      {step === 3 && (
        <div className="mt-6 space-y-6">
          {/* 2-Column Structured Form on Desktop, Stacked on Mobile */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
            {/* LEFT COLUMN: Salam, Pembuka, Data Mempelai (Tukar Posisi), Data Acara & Peta */}
            <div className="space-y-6">
              {/* 3.1 Salam & Teks Pembuka */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                  1. Salam &amp; Teks Pembuka
                </h3>
                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B]">
                      Salam Pembuka
                    </label>
                    <input
                      type="text"
                      value={project.content.greetingTitle}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            greetingTitle: e.target.value,
                          },
                        }))
                      }
                      placeholder="Assalamualaikum Wr. Wb."
                      className="mt-1 min-h-[42px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm outline-none focus:border-[#1B2A4A] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B]">
                      Teks Pembuka / Kutipan / Doa
                    </label>
                    <textarea
                      rows={3}
                      value={project.content.openingText}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          content: { ...p.content, openingText: e.target.value },
                        }))
                      }
                      placeholder="Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa..."
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm outline-none focus:border-[#1B2A4A] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* 3.2 Data Mempelai / Ananda Khitanan + Tukar Posisi */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                    {isKhitananCategory
                      ? '2. Data Putra yang Dikhitan (Ananda)'
                      : '2. Data Mempelai / Tuan Rumah'}
                  </h3>
                  {!isKhitananCategory && (
                    <button
                      type="button"
                      onClick={handleSwapCouple}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        project.content.swapCouplePosition
                          ? 'border-[#4A3525] bg-[#4A3525] text-white'
                          : 'border-[#1B2A4A] bg-white text-[#1B2A4A] hover:bg-[#EFF4FA]'
                      }`}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      <span>
                        Tukar Posisi (
                        {project.content.swapCouplePosition
                          ? 'Wanita Dulu'
                          : 'Pria Dulu'}
                        )
                      </span>
                    </button>
                  )}
                </div>

                {isKhitananCategory ? (
                  <div className="mt-4">{brideCard}</div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {project.content.swapCouplePosition ? (
                      <>
                        {brideCard}
                        {groomCard}
                      </>
                    ) : (
                      <>
                        {groomCard}
                        {brideCard}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* 3.2b Foto Acara (Awal, Penutup & Galeri Adaptif) */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-[#1B2A4A]" />
                  <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                    {isKhitananCategory
                      ? '2b. Foto Acara Khitanan (Awal, Penutup & Galeri)'
                      : '2b. Foto Pasangan (Awal, Penutup & Galeri)'}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#475569]">
                  Foto pasangan terbaik otomatis tampil di bagian pembuka &amp; urutan terdepan galeri. Slot yang dikosongkan tidak meninggalkan kotak kosong di undangan.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Foto Pembuka Terbaik */}
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1B2A4A]">
                      Foto Terbaik (Pembuka &amp; Galeri #1)
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      {project.content.openingPhotoUrl ? (
                        <img
                          src={project.content.openingPhotoUrl}
                          alt="Foto pembuka terbaik"
                          referrerPolicy="no-referrer"
                          className="h-16 w-12 shrink-0 rounded-lg border border-[#E2E8F0] object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-white text-[#94A3B8]">
                          <ImageIcon className="h-4 w-4" />
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        <label className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#1B2A4A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer">
                          <Upload className="h-3 w-3" />
                          <span>
                            {project.content.openingPhotoUrl ? 'Ganti' : 'Unggah'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleCoupleSlotFileChange('openingPhotoUrl', e)
                            }
                            className="sr-only"
                          />
                        </label>
                        {project.content.openingPhotoUrl && (
                          <button
                            type="button"
                            onClick={() => handleClearCoupleSlot('openingPhotoUrl')}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-medium text-[#64748B] hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Foto Penutup */}
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A3525]">
                      Foto Bagian Penutup
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      {project.content.closingPhotoUrl ? (
                        <img
                          src={project.content.closingPhotoUrl}
                          alt="Foto penutup undangan"
                          referrerPolicy="no-referrer"
                          className="h-16 w-12 shrink-0 rounded-lg border border-[#E2E8F0] object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-white text-[#94A3B8]">
                          <ImageIcon className="h-4 w-4" />
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        <label className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#1B2A4A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer">
                          <Upload className="h-3 w-3" />
                          <span>
                            {project.content.closingPhotoUrl ? 'Ganti' : 'Unggah'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleCoupleSlotFileChange('closingPhotoUrl', e)
                            }
                            className="sr-only"
                          />
                        </label>
                        {project.content.closingPhotoUrl && (
                          <button
                            type="button"
                            onClick={() => handleClearCoupleSlot('closingPhotoUrl')}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-medium text-[#64748B] hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Galeri Pasangan (Adaptif 0 - 6 foto) */}
                <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1B2A4A]">
                      Galeri Foto ({(project.content.galleryPhotos || []).length}/6)
                    </p>
                    {(project.content.galleryPhotos || []).length < 6 && (
                      <label className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#1B2A4A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer">
                        <Plus className="h-3 w-3" />
                        <span>Tambah Foto Galeri</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleGalleryFilesAdd}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>

                  {(project.content.galleryPhotos || []).length > 0 ? (
                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {(project.content.galleryPhotos || []).map((photoUrl, idx) => (
                        <div
                          key={`${photoUrl}-${idx}`}
                          className="group relative overflow-hidden rounded-lg border border-[#E2E8F0] bg-white"
                        >
                          <div className="aspect-[3/4]">
                            <img
                              src={photoUrl}
                              alt={`Galeri ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-1 border-t border-[#E2E8F0] px-1.5 py-1">
                            {idx === 0 ? (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#1B2A4A]">
                                <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-500" />
                                #1
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleGalleryPromoteFirst(idx)}
                                title="Jadikan foto terbaik (#1 di depan & pembuka)"
                                className="text-[9px] font-semibold text-[#1B2A4A] hover:underline cursor-pointer"
                              >
                                Jadi #1
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleGalleryRemove(idx)}
                              aria-label={`Hapus foto galeri ${idx + 1}`}
                              className="text-[#64748B] hover:text-rose-700 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#64748B]">
                      Belum ada foto galeri tambahan. Anda dapat mengunggah 1 hingga 6 foto, atau biarkan kosong agar bagian galeri otomatis menyesuaikan.
                    </p>
                  )}
                </div>
              </div>

              {/* 3.3 Data Acara Utama & Acara Perayaan */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                    {isKhitananCategory
                      ? '3. Data Acara Khitanan'
                      : '3. Data Acara Utama & Acara Perayaan'}
                  </h3>
                </div>

                <div className="mt-4 space-y-5">
                  {/* Acara Utama */}
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4A3525]">
                      {isKhitananCategory
                        ? 'Acara Utama (Walimatul Khitan)'
                        : 'Acara Utama (Akad / Prosesi)'}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={project.content.mainEvent.title}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              mainEvent: {
                                ...p.content.mainEvent,
                                title: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Nama Acara (mis: Akad Nikah)"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                      />
                      <input
                        type="text"
                        value={project.content.mainEvent.dayDate}
                        onChange={(e) => {
                          const nextDateText = e.target.value;
                          const parsedIso = extractIsoDateFromText(nextDateText);
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              mainEvent: {
                                ...p.content.mainEvent,
                                dayDate: nextDateText,
                              },
                            },
                            settings: {
                              ...p.settings,
                              eventStartDate: parsedIso,
                            },
                          }));
                        }}
                        placeholder="Hari & Tanggal (mis: Kamis, 31 Desember 2026)"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                      />
                      <input
                        type="text"
                        value={project.content.mainEvent.time}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              mainEvent: {
                                ...p.content.mainEvent,
                                time: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Jam (mis: 08.00 – 10.00 WIB)"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm tabular-nums outline-none focus:border-[#1B2A4A]"
                      />
                      <input
                        type="text"
                        value={project.content.mainEvent.venueName}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              mainEvent: {
                                ...p.content.mainEvent,
                                venueName: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Nama Tempat / Gedung"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                      />
                    </div>
                    <input
                      type="text"
                      value={project.content.mainEvent.fullAddress}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            mainEvent: {
                              ...p.content.mainEvent,
                              fullAddress: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="Alamat Lengkap Acara Utama"
                      className="mt-3 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                    />
                  </div>

                  {/* Acara Perayaan */}
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1B2A4A]">
                      {isKhitananCategory
                        ? 'Acara Tambahan (Ramah Tamah / Tasyakuran)'
                        : 'Acara Perayaan (Resepsi / Syukuran)'}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={project.content.celebrationEvent.title}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              celebrationEvent: {
                                ...p.content.celebrationEvent,
                                title: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Nama Acara (mis: Resepsi)"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                      />
                      <input
                        type="text"
                        value={project.content.celebrationEvent.dayDate}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              celebrationEvent: {
                                ...p.content.celebrationEvent,
                                dayDate: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Hari & Tanggal"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                      />
                      <input
                        type="text"
                        value={project.content.celebrationEvent.time}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              celebrationEvent: {
                                ...p.content.celebrationEvent,
                                time: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Jam (mis: 11.00 – 14.00 WIB)"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm tabular-nums outline-none focus:border-[#1B2A4A]"
                      />
                      <input
                        type="text"
                        value={project.content.celebrationEvent.venueName}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              celebrationEvent: {
                                ...p.content.celebrationEvent,
                                venueName: e.target.value,
                              },
                            },
                          }))
                        }
                        placeholder="Nama Tempat / Gedung"
                        className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                      />
                    </div>
                    <input
                      type="text"
                      value={project.content.celebrationEvent.fullAddress}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            celebrationEvent: {
                              ...p.content.celebrationEvent,
                              fullAddress: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="Alamat Lengkap Acara Perayaan"
                      className="mt-3 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Peta Lokasi (Lat/Lng + Peta Interaktif), Teks Penutup, Kirim Angpao, Kirim Kado & Lampiran */}
            <div className="space-y-6">
              {/* 3.4 Peta Lokasi (Link + Lat/Lng + Visual Map Pin Preview) */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#1B2A4A]" />
                  <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                    4. Peta Lokasi (Link &amp; Koordinat)
                  </h3>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B]">
                      Link Google Maps
                    </label>
                    <input
                      type="url"
                      value={project.content.mapsLink}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          content: { ...p.content, mapsLink: e.target.value },
                        }))
                      }
                      placeholder="https://maps.google.com/?q=... (kosongkan untuk menyembunyikan tombol Lokasi)"
                      className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Latitude
                      </label>
                      <input
                        type="text"
                        value={project.content.latitude}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: { ...p.content, latitude: e.target.value },
                          }))
                        }
                        placeholder="-6.2615"
                        className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs tabular-nums outline-none focus:border-[#1B2A4A] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Longitude
                      </label>
                      <input
                        type="text"
                        value={project.content.longitude}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              longitude: e.target.value,
                            },
                          }))
                        }
                        placeholder="106.8106"
                        className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs tabular-nums outline-none focus:border-[#1B2A4A] focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Quick Coordinate Presets + Interactive Coordinate Pin Card */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {CITY_COORDINATES.map((city) => (
                      <button
                        key={city.label}
                        type="button"
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              latitude: city.lat,
                              longitude: city.lng,
                              mapsLink: `https://maps.google.com/?q=${city.lat},${city.lng}`,
                            },
                          }))
                        }
                        className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:border-[#1B2A4A] hover:text-[#1B2A4A] cursor-pointer"
                      >
                        {city.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#EFF4FA] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B2A4A] text-white">
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div className="text-xs">
                          <p className="font-semibold text-[#1B2A4A]">
                            {project.content.mainEvent.venueName ||
                              'Titik Lokasi Undangan'}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#475569] tabular-nums">
                            Lat {project.content.latitude || '-6.2615'} · Lng{' '}
                            {project.content.longitude || '106.8106'}
                          </p>
                        </div>
                      </div>
                      {normalizeExternalUrl(project.content.mapsLink) ? (
                        <a
                          href={normalizeExternalUrl(project.content.mapsLink)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#1B2A4A] bg-white px-3 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Uji Peta</span>
                        </a>
                      ) : (
                        <span className="text-[11px] font-medium text-[#64748B]">
                          Tombol Lokasi Disembunyikan
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3.5 Teks Penutup */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                  5. Teks Penutup
                </h3>
                <textarea
                  rows={3}
                  value={project.content.closingText}
                  onChange={(e) =>
                    setProject((p) => ({
                      ...p,
                      content: { ...p.content, closingText: e.target.value },
                    }))
                  }
                  placeholder="Pesan atau doa penutup untuk tamu undangan..."
                  className="mt-3 w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm outline-none focus:border-[#1B2A4A] focus:bg-white"
                />
              </div>

              {/* 3.6 Gifts / Rekening Bank & E-Wallet Fleksibel */}
              {(() => {
                const giftRows: GiftAccountItem[] =
                  project.content.giftAccountsList !== undefined
                    ? project.content.giftAccountsList
                    : parseGiftAccountsFromText(project.content.angpaoAccounts);

                const commitGiftRows = (nextRows: GiftAccountItem[]) => {
                  setProject((p) => ({
                    ...p,
                    content: {
                      ...p.content,
                      giftAccountsList: nextRows,
                      angpaoAccounts: serializeGiftAccountsToText(nextRows),
                    },
                  }));
                };

                return (
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4 text-[#8E6E3D]" />
                        <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                          6. Gifts (Rekening Bank &amp; E-Wallet)
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          commitGiftRows([
                            ...giftRows,
                            {
                              id: `gift-${Date.now()}`,
                              provider: 'Bank BCA',
                              accountNumber: '',
                              accountHolder:
                                project.content.bride.nickname || '',
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#1B2A4A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Tambah Bank / E-Wallet</span>
                      </button>
                    </div>

                    <p className="mt-1.5 text-xs text-[#64748B]">
                      Anda bebas menampilkan 1 rekening bank saja atau beberapa rekening/e-wallet sekaligus.
                    </p>

                    <div className="mt-3 space-y-3">
                      {giftRows.map((row, rIdx) => (
                        <div
                          key={row.id || rIdx}
                          className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#475569]">
                              Rekening / E-Wallet #{rIdx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                commitGiftRows(
                                  giftRows.filter((_, i) => i !== rIdx)
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Hapus</span>
                            </button>
                          </div>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <input
                              type="text"
                              value={row.provider}
                              onChange={(e) =>
                                commitGiftRows(
                                  giftRows.map((item, i) =>
                                    i === rIdx
                                      ? { ...item, provider: e.target.value }
                                      : item
                                  )
                                )
                              }
                              placeholder="Bank / E-Wallet (cth: BCA / DANA)"
                              className="min-h-[38px] rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs outline-none focus:border-[#1B2A4A]"
                            />
                            <input
                              type="text"
                              value={row.accountNumber}
                              onChange={(e) =>
                                commitGiftRows(
                                  giftRows.map((item, i) =>
                                    i === rIdx
                                      ? {
                                          ...item,
                                          accountNumber: e.target.value,
                                        }
                                      : item
                                  )
                                )
                              }
                              placeholder="Nomor Rekening / No. HP"
                              className="min-h-[38px] rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 font-mono text-xs outline-none focus:border-[#1B2A4A]"
                            />
                            <input
                              type="text"
                              value={row.accountHolder}
                              onChange={(e) =>
                                commitGiftRows(
                                  giftRows.map((item, i) =>
                                    i === rIdx
                                      ? {
                                          ...item,
                                          accountHolder: e.target.value,
                                        }
                                      : item
                                  )
                                )
                              }
                              placeholder="Atas Nama"
                              className="min-h-[38px] rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs outline-none focus:border-[#1B2A4A]"
                            />
                          </div>
                        </div>
                      ))}

                      <div>
                        <label className="block text-xs font-medium text-[#475569]">
                          Catatan Gifts (opsional, boleh dikosongkan)
                        </label>
                        <input
                          type="text"
                          value={project.content.angpaoNote}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              content: {
                                ...p.content,
                                angpaoNote: e.target.value,
                              },
                            }))
                          }
                          placeholder="Boleh dikosongkan jika tidak perlu catatan tambahan"
                          className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-sm outline-none focus:border-[#1B2A4A] focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 3.7 Konfirmasi Gift via WhatsApp (Tanpa Alamat Fisik / Salin Alamat) */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-[#8E6E3D]" />
                  <h3 className="font-display text-lg font-semibold text-[#1B2A4A]">
                    7. Konfirmasi Gift (WhatsApp)
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Opsional: isi nomor WhatsApp jika ingin menampilkan tombol Konfirmasi Whatsapp di bawah daftar rekening Gifts.
                </p>

                <div className="mt-3">
                  <label className="block text-xs font-semibold text-[#1E293B]">
                    Nomor WhatsApp Konfirmasi Gift
                  </label>
                  <input
                    type="text"
                    value={project.content.giftWhatsapp || ''}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          giftWhatsapp: e.target.value,
                          giftAddress: '',
                        },
                      }))
                    }
                    placeholder="Contoh: 6281234567890 (kosongkan untuk menyembunyikan tombol)"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 font-mono text-sm outline-none focus:border-[#1B2A4A] focus:bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Judul &amp; URL</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowStepPreviewModal(true)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-[#1B2A4A] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>Preview Undangan</span>
              </button>

              <button
                type="button"
                onClick={handleProceedToPaymentCheckout}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#4A3525] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A291C] cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Unduh / Pembayaran</span>
              </button>

              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
              >
                <span>Langkah Selanjutnya</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LANGKAH 4: PENGATURAN WAKTU, MUSIK LATAR & BAHASA + SIMPAN */}
      {step === 4 && (
        <div className="mx-auto mt-6 max-w-3xl rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="border-b border-[#E2E8F0] pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6E3D]">
                  Langkah 4 · Pengaturan Waktu, Musik &amp; Bahasa
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A]">
                  {project.title || 'Undangan Baru'}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#475569]">
                  {buildActiveInvitationUrl(project.slug || 'undangan-me2project')}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-[#1B2A4A]">
                <Calendar className="h-4 w-4 shrink-0 text-[#4A3525]" />
                <span>
                  {isEn
                    ? 'Active 1 Year (360 Days) · Free to Edit Anytime'
                    : 'Aktif 1 Tahun (360 Hari) · Bebas Edit Kapan Saja'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {/* Waktu Dimulainya & Selesainya Acara */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B2A4A]">
                  <Calendar className="h-4 w-4" />
                  <span>Waktu Dimulainya Acara (Hitung Mundur Real-Time)</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#475569]">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      value={project.settings.eventStartDate}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            eventStartDate: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs tabular-nums outline-none focus:border-[#1B2A4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#475569]">
                      Jam
                    </label>
                    <input
                      type="time"
                      value={project.settings.eventStartTime}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            eventStartTime: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs tabular-nums outline-none focus:border-[#1B2A4A]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4A3525]">
                  <Calendar className="h-4 w-4" />
                  <span>Waktu Selesainya Acara</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#475569]">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      value={project.settings.eventEndDate}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            eventEndDate: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs tabular-nums outline-none focus:border-[#1B2A4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#475569]">
                      Jam
                    </label>
                    <input
                      type="time"
                      value={project.settings.eventEndTime}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            eventEndTime: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs tabular-nums outline-none focus:border-[#1B2A4A]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Backsound / Musik Latar Berbasis Tautan YouTube */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5">
              <YouTubeBackgroundAudio
                url={project.settings.backsoundUrl}
                isPlaying={isTestingMusic}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Music className="h-4 w-4 text-[#1B2A4A]" />
                  <h3 className="text-sm font-semibold text-[#1E293B]">
                    Musik Latar Undangan (Link YouTube / Audio)
                  </h3>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={project.settings.backsoundEnabled}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        settings: {
                          ...p.settings,
                          backsoundEnabled: e.target.checked,
                        },
                      }))
                    }
                    className="h-4 w-4 accent-[#1B2A4A]"
                  />
                  <span>Aktifkan Musik Latar</span>
                </label>
              </div>

              <div className="mt-3 space-y-3">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-[#1E293B]">
                      Tautan Lagu YouTube (Bawaan atau Ganti dengan Link Anda)
                    </label>
                    {extractYouTubeVideoId(project.settings.backsoundUrl) && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                        YouTube Aktif ·{' '}
                        {getMusicDisplayTitle(
                          project.settings.backsoundUrl,
                          project.settings.backsoundPresetIndex
                        )}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                      <input
                        type="url"
                        value={project.settings.backsoundUrl}
                        onChange={(e) => {
                          stopTestMusic();
                          setProject((p) => ({
                            ...p,
                            settings: {
                              ...p.settings,
                              backsoundUrl: e.target.value,
                              backsoundEnabled: true,
                            },
                          }));
                        }}
                        placeholder={DEFAULT_YOUTUBE_MUSIC_URL}
                        className="min-h-[42px] w-full rounded-md border border-[#E2E8F0] bg-white pr-3 pl-9 py-2 text-xs outline-none focus:border-[#1B2A4A]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        stopTestMusic();
                        setProject((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            backsoundUrl: DEFAULT_YOUTUBE_MUSIC_URL,
                            backsoundEnabled: true,
                            backsoundPresetIndex: 0,
                          },
                        }));
                      }}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] hover:text-[#1E293B] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Pakai YouTube Bawaan</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleTestMusic}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#4A3525] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3A291C] cursor-pointer"
                    >
                      {isTestingMusic ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Hentikan</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>Uji Putar</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Mendukung tautan YouTube (`youtu.be/...` atau `youtube.com/watch?v=...`) maupun URL audio MP3 langsung.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569]">
                    Atau Pilih Alunan Instrumental Bawaan Tanpa Tautan YouTube
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {AMBIENT_TRACKS.map((track, idx) => {
                      const active =
                        project.settings.backsoundEnabled &&
                        project.settings.backsoundPresetIndex === idx &&
                        !project.settings.backsoundUrl;
                      return (
                        <button
                          key={track.title}
                          type="button"
                          onClick={() => {
                            stopTestMusic();
                            setProject((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                backsoundEnabled: true,
                                backsoundPresetIndex: idx,
                                backsoundUrl: '',
                              },
                            }));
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
            </div>

            {/* Pilihan Bahasa Berbasis Bendera Negara */}
            <div className="rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] p-5">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#1B2A4A]" />
                <span className="text-sm font-semibold text-[#111827]">
                  Bahasa Undangan
                </span>
              </div>
              <p className="mt-1 text-xs text-[#111827]">
                Pilih bahasa utama yang tampil di halaman undangan tamu (bawaan
                Bahasa Indonesia).
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {[
                  {
                    value: 'Indonesia' as const,
                    flag: '🇮🇩',
                    label: 'Indonesia (Utama)',
                    hint: 'Bahasa Indonesia alami & mudah dipahami',
                  },
                  {
                    value: 'English' as const,
                    flag: '🇬🇧',
                    label: 'English',
                    hint: 'International guest mode',
                  },
                ].map((opt) => {
                  const selected = project.settings.language === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            language: opt.value,
                          },
                        }))
                      }
                      className={`flex min-w-[210px] items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-2 border-[#1B2A4A] bg-white shadow-xs'
                          : 'border-[#D9CEBA] bg-white/80 hover:border-[#1B2A4A]/50'
                      }`}
                    >
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {opt.flag}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#111827]">
                          {opt.label}
                        </span>
                        <span className="block text-[11px] text-[#475569]">
                          {opt.hint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Alur Bertahap 3 Slide: Pembayaran & Bukti Screenshot -> Nama Tamu & Ucapan -> Link Aktif & WA */}
            <PaymentAndShareSlideFlow
              project={project}
              templateName={activeTemplate.name}
              isEn={isEn}
              guestName={shareGuestName}
              onGuestNameChange={setShareGuestName}
              onSelectPaymentMethod={(method) =>
                setProject((p) => ({ ...p, paymentMethod: method }))
              }
              onUploadPaymentProof={(img, fileName) =>
                handleUploadPaymentProof(img, fileName, false)
              }
              onRemovePaymentProof={() => handleRemovePaymentProof(false)}
              onConfirmPayment={handleConfirmPayment}
              onDownloadHtml={() =>
                void downloadInvitationHtml(project, activeTemplate.name)
              }
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
            <button
              type="button"
              onClick={() => {
                stopTestMusic();
                setStep(3);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Konten</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowStepPreviewModal(true)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-[#1B2A4A] bg-white px-5 py-3 text-sm font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>Preview Undangan</span>
              </button>

              <button
                type="button"
                onClick={handleFinalSave}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#1B2A4A] px-6 py-3 text-sm font-semibold tracking-wider uppercase text-white shadow-sm transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>SIMPAN &amp; BAYAR</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal inside Step 1 */}
      {previewModalTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
        >
          <div className="relative my-auto w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6E3D]">
                  Pratinjau Template
                </p>
                <h3 className="font-display text-xl font-semibold text-[#1B2A4A]">
                  {previewModalTemplate.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup pratinjau"
                onClick={() => setPreviewModalTemplate(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4">
              <MobileInvitationPreview
                template={previewModalTemplate}
                formData={
                  previewModalTemplate.id === project.templateId
                    ? projectToFormData(project)
                    : previewModalTemplate.defaultData
                }
                compact
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewModalTemplate(null)}
                className="min-h-[42px] rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-xs font-semibold text-[#1B2A4A] cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSelectTemplateInStep1(previewModalTemplate);
                  setPreviewModalTemplate(null);
                  setStep(2);
                }}
                className="min-h-[42px] rounded-md bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Gunakan Tema Ini
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Checkout Pembayaran & Alur 3 Slide Bertahap */}
      {showSavedModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-success-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
        >
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#FAF6F0] p-5 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-start justify-between border-b border-[#E6DEC8] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A3525]">
                  {isEn
                    ? 'me2project Checkout & Share'
                    : 'Checkout & Pengiriman Undangan me2project'}
                </p>
                <h3
                  id="save-success-title"
                  className="mt-0.5 font-display text-xl font-semibold text-[#111827]"
                >
                  {project.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close checkout modal' : 'Tutup modal checkout'}
                onClick={() => {
                  setShowSavedModal(false);
                  onCancelToDashboard();
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D9CEBA] bg-white text-[#111827] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <PaymentAndShareSlideFlow
              project={project}
              templateName={activeTemplate.name}
              isEn={isEn}
              guestName={shareGuestName}
              onGuestNameChange={setShareGuestName}
              onSelectPaymentMethod={(method) =>
                setProject((p) => {
                  const next = { ...p, paymentMethod: method };
                  onSaveProject(next);
                  return next;
                })
              }
              onUploadPaymentProof={(img, fileName) =>
                handleUploadPaymentProof(img, fileName, true)
              }
              onRemovePaymentProof={() => handleRemovePaymentProof(true)}
              onConfirmPayment={handleConfirmPayment}
              onDownloadHtml={() =>
                void downloadInvitationHtml(project, activeTemplate.name)
              }
              secondaryActionLabel={
                isEn ? 'Open Dashboard' : 'Simpan & Buka Dashboard'
              }
              onSecondaryAction={() => {
                setShowSavedModal(false);
                onCancelToDashboard();
              }}
            />
          </div>
        </div>
      )}

      {/* Live Preview Modal from Step 3 / Step 4 (Editable Guest Name e.g. Rere) */}
      {showStepPreviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4"
        >
          <div className="relative my-auto w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6] p-5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6E3D]">
                  Preview Undangan · {activeTemplate.name}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#1B2A4A]">
                  {project.title || 'Pratinjau Undangan Anda'}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup pratinjau"
                onClick={() => setShowStepPreviewModal(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
              <label className="block text-xs font-semibold text-[#111827]">
                Ubah Nama Tamu di Sampul Undangan (contoh: Rere)
              </label>
              <input
                type="text"
                value={shareGuestName}
                onChange={(e) => setShareGuestName(e.target.value)}
                placeholder="Contoh: Rere"
                className="mt-1 min-h-[38px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1.5 text-sm font-medium text-[#111827] outline-none focus:border-[#1B2A4A]"
              />
            </div>

            <div className="mt-4">
              <MobileInvitationPreview
                template={activeTemplate}
                formData={projectToFormData(project, shareGuestName)}
                compact
              />
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={() => setShowStepPreviewModal(false)}
                className="min-h-[42px] rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-xs font-semibold text-[#1B2A4A] cursor-pointer"
              >
                Tutup Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowStepPreviewModal(false);
                  handleProceedToPaymentCheckout();
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-[#4A3525] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3A291C] cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Lanjut ke Unduh / Pembayaran</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
