import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  Copy,
  CreditCard,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileEdit,
  HelpCircle,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Palette,
  Plus,
  Search,
  Settings,
  Share2,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { INVITATION_TEMPLATES } from '../data/templates';
import {
  DashboardMenu,
  InvitationProject,
  PaymentMethodId,
  RsvpEntry,
  SediaOrder,
  UserSession,
} from '../types/invitation';
import {
  downloadSediaStarterFile,
  getLocalizedSediaOrderPrice,
} from '../data/sediaServices';
import {
  buildActiveInvitationUrl,
  downloadInvitationHtml,
} from '../utils/invitationProjects';
import { WizardStepNumber } from './InvitationWizardView';
import { LiveInvitationModal } from './LiveInvitationModal';
import { getPaymentMethodById } from './PaymentBrandLogos';
import {
  isSafeProofImageSrc,
  PaymentAndShareSlideFlow,
  PaymentSlideNumber,
} from './PaymentAndShareSlideFlow';
import { hasVerifiedPaymentProof } from '../services/firestoreService';
import { useSiteLanguage } from '../context/LanguageContext';

interface DashboardViewProps {
  currentUser: UserSession;
  projects: InvitationProject[];
  sediaOrders?: SediaOrder[];
  onStartNewWizard: () => void;
  onEditProjectAtStep: (
    project: InvitationProject,
    step: WizardStepNumber
  ) => void;
  onDeleteProject: (projectId: string) => void;
  onMarkProjectPaid: (
    projectId: string,
    method: PaymentMethodId,
    proofImage?: string,
    proofFileName?: string
  ) => void;
  onUpdateProjectPaymentDetails?: (
    projectId: string,
    patch: {
      paymentMethod?: PaymentMethodId;
      paymentProofImage?: string;
      paymentProofFileName?: string;
    }
  ) => void;
  onIncrementViews: (projectId: string) => void;
  onAddRsvpToProject: (projectId: string, entry: RsvpEntry) => void;
  onEditSediaOrder?: (order: SediaOrder) => void;
  onDeleteSediaOrder?: (orderId: string) => void;
  onLogout: () => void;
  onBackToHome: () => void;
  onOpenSarahChat: () => void;
  initialShareProjectId?: string | null;
  initialShareSlide?: PaymentSlideNumber;
  onClearInitialShare?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  projects,
  sediaOrders = [],
  onStartNewWizard,
  onEditProjectAtStep,
  onDeleteProject,
  onMarkProjectPaid,
  onUpdateProjectPaymentDetails,
  onIncrementViews,
  onAddRsvpToProject,
  onEditSediaOrder,
  onDeleteSediaOrder,
  onLogout,
  onBackToHome,
  onOpenSarahChat,
  initialShareProjectId,
  initialShareSlide = 2,
  onClearInitialShare,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [activeMenu, setActiveMenu] = useState<DashboardMenu>('undangan');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Aktif' | 'Draf'>(
    'Semua'
  );

  // Interactive Card Modals
  const [liveProjectId, setLiveProjectId] = useState<string | null>(null);
  const [shareProject, setShareProject] = useState<InvitationProject | null>(
    null
  );
  const [paymentModalProject, setPaymentModalProject] =
    useState<InvitationProject | null>(null);
  const [shareGuestName, setShareGuestName] = useState('Rere');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmProject, setDeleteConfirmProject] =
    useState<InvitationProject | null>(null);
  const [detailModal, setDetailModal] = useState<{
    type: 'ucapan' | 'bukutamu' | 'rsvp';
    project: InvitationProject;
  } | null>(null);

  const liveProject =
    projects.find((p) => p.id === liveProjectId) || null;

  useEffect(() => {
    if (!initialShareProjectId || projects.length === 0) return;
    const found =
      projects.find((p) => p.id === initialShareProjectId) || projects[0];
    if (found.paymentStatus === 'Lunas' && hasVerifiedPaymentProof(found)) {
      setShareProject(found);
    } else {
      setPaymentModalProject(found);
    }
    onClearInitialShare?.();
  }, [initialShareProjectId, projects, onClearInitialShare]);

  const totalViews = projects.reduce((sum, p) => sum + p.viewsCount, 0);
  const totalRsvp = projects.reduce((sum, p) => sum + p.rsvpEntries.length, 0);
  const totalAttending = projects.reduce(
    (sum, p) =>
      sum +
      p.rsvpEntries
        .filter((r) => r.status === 'Hadir')
        .reduce((acc, r) => acc + r.guestCount, 0),
    0
  );

  const filteredProjects = projects.filter((p) => {
    const matchesStatus =
      statusFilter === 'Semua' || p.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.wizardCategory.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Safe fallback
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const displayUserName =
    currentUser.fullName?.trim() ||
    currentUser.email?.trim().split('@')[0] ||
    (isEn ? 'User' : 'Pengguna');
  const displayUserEmail = currentUser.email?.trim() || '';

  const initials = displayUserName
    .split(/\s+/)
    .map((s) => s.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');

  const sidebarItems: {
    id: DashboardMenu;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'undangan',
      label: isEn ? 'My Invitations' : 'Undangan Saya',
      icon: LayoutGrid,
    },
    {
      id: 'buat',
      label: isEn ? 'Create New Invitation' : 'Buat Undangan Baru',
      icon: Plus,
    },
    {
      id: 'paket',
      label: isEn ? 'Plans & Billing' : 'Paket & Pembayaran',
      icon: CreditCard,
    },
    {
      id: 'statistik',
      label: isEn ? 'Analytics & RSVP' : 'Statistik & RSVP',
      icon: BarChart3,
    },
    {
      id: 'bantuan',
      label: isEn ? 'Help Center' : 'Bantuan',
      icon: HelpCircle,
    },
  ];

  const handleSidebarSelect = (menuId: DashboardMenu) => {
    setMobileSidebarOpen(false);
    if (menuId === 'buat') {
      onStartNewWizard();
      return;
    }
    setActiveMenu(menuId);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Mobile Sidebar Toggle Bar */}
      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1B2A4A] text-xs font-bold text-white">
            {initials || 'U'}
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1B2A4A]">
              {isEn ? 'Manager Dashboard' : 'Dashboard Pengelola'}
            </p>
            <p className="text-xs text-[#475569]">{displayUserName}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E8F0] text-[#1B2A4A] cursor-pointer"
        >
          {mobileSidebarOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT SIDEBAR NAVIGATION (260px on Desktop, Collapsible on Mobile) */}
        <aside
          className={`${
            mobileSidebarOpen ? 'block' : 'hidden lg:block'
          } rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-3`}
        >
          {/* User Profile */}
          <div className="border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1B2A4A] font-display text-sm font-semibold text-white">
                {initials || 'U'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#1E293B]">
                  {displayUserName}
                </p>
                {displayUserEmail && (
                  <p className="truncate text-xs text-[#64748B]">
                    {displayUserEmail}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Nav Menu */}
          <nav aria-label="Menu Dashboard" className="mt-4 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSidebarSelect(item.id)}
                  className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1B2A4A] text-white'
                      : 'text-[#475569] hover:bg-[#FAF9F6] hover:text-[#1B2A4A]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Back to Public Home & Logout */}
          <div className="mt-6 space-y-2 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onBackToHome}
              className="flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>
                {isEn ? 'Back to Home Page' : 'Kembali ke Halaman Utama'}
              </span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isEn ? 'Sign Out / Logout' : 'Keluar / Logout'}</span>
            </button>
          </div>
        </aside>

        {/* MAIN DASHBOARD WORKSPACE */}
        <section className="space-y-6 lg:col-span-9">
          {activeMenu === 'undangan' && (
            <>
              {/* Hero Action Header */}
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6E3D]">
                    {isEn
                      ? 'me2project Invitation Dashboard'
                      : 'Dashboard Pengelola Undangan me2project'}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A]">
                    {isEn ? 'My Invitations' : 'Undangan Saya'}
                  </h1>
                  <p className="mt-1 text-xs text-[#475569] sm:text-sm">
                    {isEn
                      ? 'Manage invitation links, update content, set background music & track guest RSVPs in one simple panel.'
                      : 'Kelola link undangan, ubah konten, atur musik & pantau RSVP tamu dalam satu panel praktis.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartNewWizard}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    {isEn
                      ? 'Create New Invitation (Ready in 5 Mins)'
                      : 'Buat Undangan Baru (Selesai dalam 5 Menit)'}
                  </span>
                </button>
              </div>

              {/* Clean Summary Metrics Strip */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <p className="text-xs text-[#64748B]">
                    {isEn ? 'Active Invitations' : 'Undangan Aktif'}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A] tabular-nums">
                    {projects.filter((p) => p.status === 'Aktif').length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <p className="text-xs text-[#64748B]">
                    {isEn ? 'Total Views' : 'Total Dilihat'}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A] tabular-nums">
                    {totalViews}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <p className="text-xs text-[#64748B]">
                    {isEn ? 'Wishes / RSVP' : 'Ucapan / RSVP'}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A] tabular-nums">
                    {totalRsvp}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <p className="text-xs text-[#64748B]">
                    {isEn ? 'Plan Validity' : 'Masa Aktif Paket'}
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-[#4A3525] tabular-nums">
                    {isEn ? '360 Days' : '360 Hari'}
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-1.5 text-[11px] tabular-nums">
                    <span className="text-[#64748B] line-through">
                      {isEn ? '$5.99' : 'Rp 59.000'}
                    </span>
                    <span className="font-bold text-[#1B2A4A]">
                      {isEn ? '$2.59 All-In' : 'Rp 25.999 All-In'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Search & Status Filter */}
              <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Search invitation title, M2P code, or link...'
                        : 'Cari judul undangan, kode M2P, atau link...'
                    }
                    className="min-h-[42px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] pr-3.5 pl-10 py-2 text-sm outline-none focus:border-[#1B2A4A] focus:bg-white"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {(['Semua', 'Aktif', 'Draf'] as const).map((st) => {
                    const labelMap = {
                      Semua: isEn ? 'All' : 'Semua',
                      Aktif: isEn ? 'Active' : 'Aktif',
                      Draf: isEn ? 'Draft' : 'Draf',
                    };
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          statusFilter === st
                            ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                            : 'border-[#E2E8F0] bg-[#FAF9F6] text-[#475569] hover:text-[#1B2A4A]'
                        }`}
                      >
                        {labelMap[st]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* KARTU DAFTAR UNDANGAN */}
              {filteredProjects.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
                  <p className="font-display text-xl font-semibold text-[#1B2A4A]">
                    {isEn
                      ? 'No matching invitations found'
                      : 'Belum ada undangan yang cocok'}
                  </p>
                  <p className="mt-1.5 text-sm text-[#475569]">
                    {isEn
                      ? 'Create a new invitation in 5 minutes or adjust your search keyword.'
                      : 'Silakan buat undangan baru dalam 5 menit atau ubah kata kunci pencarian.'}
                  </p>
                  <button
                    type="button"
                    onClick={onStartNewWizard}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {isEn ? 'Create New Invitation' : 'Buat Undangan Baru'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredProjects.map((project) => {
                    const tpl =
                      INVITATION_TEMPLATES.find(
                        (t) => t.id === project.templateId
                      ) || INVITATION_TEMPLATES[0];
                    const fullUrl = buildActiveInvitationUrl(project.slug);
                    const hasValidProof =
                      isSafeProofImageSrc(project.paymentProofImage) ||
                      Boolean(
                        project.paymentProofVerified &&
                          project.paymentProofFileName
                      );
                    const isPaid =
                      project.paymentStatus === 'Lunas' &&
                      !project.isPrivate &&
                      hasValidProof;

                    return (
                      <article
                        key={project.id}
                        className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs"
                      >
                        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-12">
                          {/* Theme Thumbnail */}
                          <div className="md:col-span-4">
                            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#EAE6DC]">
                              <img
                                src={tpl.defaultImage}
                                alt={project.title}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>

                          {/* Invitation Info & Primary Actions */}
                          <div className="flex flex-col justify-between md:col-span-8">
                            <div>
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <p className="text-xs font-medium text-[#111827]">
                                    {project.wizardCategory} ·{' '}
                                    {isPaid ? (
                                      <span className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-emerald-700">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                          <Check className="h-3 w-3" />
                                          {isEn
                                            ? `Paid / Settled · via ${getPaymentMethodById(project.paymentMethod).shortName}`
                                            : `Lunas / Masuk · via ${getPaymentMethodById(project.paymentMethod).shortName}`}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                          <Unlock className="h-3 w-3" />
                                          <span>
                                            {isEn
                                              ? '🌐 Public (No Private) — Active 1 Year (360 Days)'
                                              : '🌐 Publik (No Private) — Aktif 1 Tahun (360 Hari)'}
                                          </span>
                                        </span>
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                                        <Lock className="h-3 w-3" />
                                        <span>
                                          {isEn
                                            ? '🔒 Private (Inactive)'
                                            : '🔒 Private (Belum Aktif)'}
                                        </span>
                                      </span>
                                    )}
                                  </p>
                                  <h2 className="mt-0.5 font-display text-xl font-semibold text-[#111827] sm:text-2xl">
                                    {project.title}
                                  </h2>
                                </div>

                                <div className="flex flex-wrap items-baseline justify-end gap-x-1.5 text-xs font-semibold text-[#4A3525] tabular-nums">
                                  <span className="text-[11px] font-normal text-[#64748B] line-through">
                                    {isEn ? '$5.99' : 'Rp 59.000'}
                                  </span>
                                  <span className="font-bold text-[#1B2A4A]">
                                    {isEn ? '$2.59' : 'Rp 25.999'}
                                  </span>
                                  <span>
                                    {isEn
                                      ? '(All-In) · 360 Days'
                                      : '(All-In) · 360 Hari'}
                                  </span>
                                </div>
                              </div>

                              {!isPaid && (
                                <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-[#111827]">
                                  {isEn
                                    ? 'Transfer $2.59 (via BRI, blu, GoPay, SeaBank, or USD) and upload your screenshot proof to unlock public access & WhatsApp sharing for 1 year.'
                                    : 'Transfer Rp 25.999 ke BRI, blu, GoPay, atau SeaBank lalu wajib unggah gambar screenshot bukti bayar untuk membuka akses publik & kirim ke WhatsApp selama 1 tahun.'}
                                </p>
                              )}

                              {/* Shareable URL */}
                              <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2">
                                <span className="min-w-0 flex-1 truncate font-mono text-xs font-semibold text-[#1B2A4A]">
                                  {fullUrl}
                                </span>
                                <div className="ml-auto flex flex-wrap items-center gap-1.5">
                                  <a
                                    href={fullUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => onIncrementViews(project.id)}
                                    className="inline-flex items-center gap-1 rounded border border-[#1B2A4A]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA]"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    <span>
                                      {isEn ? 'Open Link' : 'Buka Link'}
                                    </span>
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy(`url-${project.id}`, fullUrl)
                                    }
                                    className="inline-flex items-center gap-1 rounded border border-[#1B2A4A]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
                                  >
                                    {copiedId === `url-${project.id}` ? (
                                      <>
                                        <Check className="h-3 w-3 text-emerald-700" />
                                        <span>{isEn ? 'Copied' : 'Tersalin'}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3 w-3" />
                                        <span>
                                          {isEn ? 'Copy Link' : 'Salin Link'}
                                        </span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>

                              {/* Structured Metadata Details */}
                              <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                                <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0]/70 pb-1.5">
                                  <span className="text-[#64748B]">
                                    {isEn ? 'Invite Code' : 'Kode Undangan'}
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1E293B]">
                                    {project.code}
                                    <button
                                      type="button"
                                      aria-label={
                                        isEn
                                          ? 'Copy invite code'
                                          : 'Salin kode undangan'
                                      }
                                      onClick={() =>
                                        handleCopy(
                                          `code-${project.id}`,
                                          project.code
                                        )
                                      }
                                      className="text-[#1B2A4A] hover:opacity-75 cursor-pointer"
                                    >
                                      {copiedId === `code-${project.id}` ? (
                                        <Check className="h-3 w-3 text-emerald-700" />
                                      ) : (
                                        <Copy className="h-3 w-3" />
                                      )}
                                    </button>
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0]/70 pb-1.5">
                                  <span className="text-[#64748B]">
                                    {isEn ? 'Design Theme' : 'Template Desain'}
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B2A4A]">
                                    <span>{tpl.name}</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onEditProjectAtStep(project, 1)
                                      }
                                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#8E6E3D] underline hover:text-[#4A3525] cursor-pointer"
                                    >
                                      <Palette className="h-3 w-3" />
                                      <span>
                                        {isEn ? 'Change Theme' : 'Ganti Tema'}
                                      </span>
                                    </button>
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0]/70 pb-1.5">
                                  <span className="text-[#64748B]">
                                    {isEn ? 'Event Schedule' : 'Waktu Acara'}
                                  </span>
                                  <span className="font-medium text-[#1E293B] tabular-nums">
                                    {project.settings.eventStartDate}{' '}
                                    {project.settings.eventStartTime}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0]/70 pb-1.5">
                                  <span className="text-[#64748B]">
                                    {isEn ? 'Views & Created' : 'Dilihat & Dibuat'}
                                  </span>
                                  <span className="font-medium text-[#1E293B] tabular-nums">
                                    {project.viewsCount}{' '}
                                    {isEn ? 'views' : 'kali'} ·{' '}
                                    {project.createdAt}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons Row */}
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onIncrementViews(project.id);
                                  setLiveProjectId(project.id);
                                }}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1B2A4A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>
                                  {isEn ? 'View Invitation' : 'Lihat Undangan'}
                                </span>
                              </button>

                              {!isPaid && (
                                <button
                                  type="button"
                                  onClick={() => setPaymentModalProject(project)}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#4A3525] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3A291C] cursor-pointer"
                                >
                                  <CreditCard className="h-3.5 w-3.5" />
                                  <span>
                                    {isEn
                                      ? 'Pay & Upload Proof'
                                      : 'Bayar & Upload Bukti'}
                                  </span>
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={!isPaid}
                                title={
                                  isPaid
                                    ? isEn
                                      ? 'Download HTML invitation file'
                                      : 'Unduh berkas undangan HTML'
                                    : isEn
                                    ? 'Locked — complete $2.59 payment first'
                                    : 'Terkunci — selesaikan pembayaran Rp 25.999 terlebih dahulu'
                                }
                                onClick={() =>
                                  downloadInvitationHtml(project, tpl.name)
                                }
                                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  isPaid
                                    ? 'border border-[#1B2A4A] bg-white text-[#111111] hover:bg-[#EFF4FA] cursor-pointer'
                                    : 'border border-[#D1D5DB] bg-[#F3F4F6] text-[#6B7280] cursor-not-allowed'
                                }`}
                              >
                                {isPaid ? (
                                  <Download className="h-3.5 w-3.5" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5" />
                                )}
                                <span>
                                  {isPaid
                                    ? isEn
                                      ? 'Download'
                                      : 'Unduh'
                                    : isEn
                                    ? 'Download (Locked)'
                                    : 'Unduh (Terkunci)'}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={!isPaid}
                                title={
                                  isPaid
                                    ? isEn
                                      ? 'Share invitation link to guests'
                                      : 'Sebarkan tautan undangan ke tamu'
                                    : isEn
                                    ? 'Still Private — complete payment to share'
                                    : 'Status masih Private — selesaikan pembayaran untuk menyebarkan'
                                }
                                onClick={() => setShareProject(project)}
                                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  isPaid
                                    ? 'bg-[#4A3525] text-white hover:bg-[#3A291C] cursor-pointer'
                                    : 'border border-[#D1D5DB] bg-[#F3F4F6] text-[#6B7280] cursor-not-allowed'
                                }`}
                              >
                                <Share2 className="h-3.5 w-3.5" />
                                <span>
                                  {isPaid
                                    ? isEn
                                      ? 'Share'
                                      : 'Sebarkan'
                                    : isEn
                                    ? 'Share (Private)'
                                    : 'Sebar (Private)'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onEditProjectAtStep(project, 4)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#1B2A4A] cursor-pointer"
                              >
                                <Settings className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Settings' : 'Setting'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onEditProjectAtStep(project, 3)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#1B2A4A] cursor-pointer"
                              >
                                <FileEdit className="h-3.5 w-3.5" />
                                <span>
                                  {isEn ? 'Edit Content' : 'Edit Konten'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onEditProjectAtStep(project, 2)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#1B2A4A] cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>
                                  {isEn ? 'Edit Title' : 'Edit Judul'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setDeleteConfirmProject(project)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Delete' : 'Hapus'}</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Quick Access Footer Bar: Komentar / Ucapan, Buku Tamu, RSVP / Reservasi */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#FAF9F6] px-5 py-3 text-xs">
                          <span className="font-medium text-[#475569]">
                            {isEn
                              ? 'Quick Guest Interactions:'
                              : 'Akses Cepat Interaksi Tamu:'}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setDetailModal({ type: 'ucapan', project })
                              }
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#1B2A4A] hover:border-[#1B2A4A] cursor-pointer"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              <span>
                                {isEn ? 'Wishes / Comments' : 'Komentar / Ucapan'}{' '}
                                ({project.rsvpEntries.length})
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDetailModal({ type: 'bukutamu', project })
                              }
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#1B2A4A] hover:border-[#1B2A4A] cursor-pointer"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>
                                {isEn ? 'Guestbook' : 'Buku Tamu'} (
                                {project.guestbookNames.length})
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDetailModal({ type: 'rsvp', project })
                              }
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#1B2A4A] hover:border-[#1B2A4A] cursor-pointer"
                            >
                              <Users className="h-3.5 w-3.5" />
                              <span>
                                {isEn
                                  ? 'RSVP / Reservations'
                                  : 'RSVP / Reservasi'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Saved Sedia Service Orders */}
              {sediaOrders.length > 0 && (
                <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6E3D]">
                      {isEn ? 'me2project Value Bundle Orders' : 'Pesanan Paket Hemat Sedia'}
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-semibold text-[#1B2A4A]">
                      {isEn
                        ? 'Complete Wedding Bundle Orders'
                        : 'Pesanan Undangan Paket Komplit'}
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {sediaOrders.map((order) => {
                      const orderPaid = order.paymentStatus === 'Lunas';
                      return (
                        <article
                          key={order.id}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-[#1B2A4A] px-2 py-0.5 text-[11px] font-mono font-semibold text-white">
                                {order.code}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                                  orderPaid
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {orderPaid ? (
                                  <Unlock className="h-3 w-3" />
                                ) : (
                                  <Lock className="h-3 w-3" />
                                )}
                                <span>{order.status}</span>
                              </span>
                              <span className="text-xs font-semibold text-[#4A3525] tabular-nums">
                                {getLocalizedSediaOrderPrice(order, isEn)}
                              </span>
                            </div>
                            <h3 className="font-display text-base font-semibold text-[#111827]">
                              {order.customerTitle} — {order.serviceTitle}
                            </h3>
                            <p className="text-xs text-[#475569]">
                              {order.selectedVariant} · {order.deliveryEmail}
                            </p>
                            {order.partnerBenefitsNote && (
                              <p className="text-xs font-medium text-[#111827]">
                                {order.partnerBenefitsNote}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {onEditSediaOrder && (
                              <button
                                type="button"
                                onClick={() => onEditSediaOrder(order)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1B2A4A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>
                                  {orderPaid
                                    ? isEn
                                      ? 'Edit / Revision'
                                      : 'Edit / Revisi'
                                    : isEn
                                    ? 'Details & Pay'
                                    : 'Detail & Bayar'}
                                </span>
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={!orderPaid}
                              onClick={() => downloadSediaStarterFile(order)}
                              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                orderPaid
                                  ? 'border border-[#1B2A4A] bg-white text-[#111827] hover:bg-[#EFF4FA] cursor-pointer'
                                  : 'border border-[#D1D5DB] bg-[#F3F4F6] text-[#6B7280] cursor-not-allowed'
                              }`}
                            >
                              {orderPaid ? (
                                <Download className="h-3.5 w-3.5" />
                              ) : (
                                <Lock className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {orderPaid
                                  ? isEn
                                    ? 'Download'
                                    : 'Unduh'
                                  : isEn
                                  ? 'Locked'
                                  : 'Terkunci'}
                              </span>
                            </button>

                            {onDeleteSediaOrder && (
                              <button
                                type="button"
                                onClick={() => onDeleteSediaOrder(order.id)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Delete' : 'Hapus'}</span>
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* PAKET & PEMBAYARAN */}
          {activeMenu === 'paket' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6E3D]">
                {isEn
                  ? 'me2project Transparent Pricing'
                  : 'Transparansi Harga me2project'}
              </p>
              <h2 className="mt-1 flex flex-wrap items-baseline gap-x-2 font-display text-2xl font-semibold text-[#1B2A4A] tabular-nums">
                <span>{isEn ? 'All-In Plan' : 'Paket'}</span>
                <span className="text-base font-medium text-[#64748B] line-through">
                  {isEn ? '$5.99' : 'Rp 59.000'}
                </span>
                <span className="font-bold text-[#1B2A4A]">
                  {isEn ? '$2.59' : 'Rp 25.999'}
                </span>
                <span className="text-lg font-medium text-[#4A3525]">
                  {isEn
                    ? '(All-In) · Active 1 Year (360 Days)'
                    : '(All-In) · Aktif 1 Tahun (360 Hari)'}
                </span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {isEn
                  ? 'One transparent rate with no hidden fees covering every me2project digital invitation feature, complete with unlimited anytime edits.'
                  : 'Satu tarif transparan tanpa biaya tersembunyi untuk seluruh fitur undangan digital me2project, lengkap dengan garansi revisi unlimited kapan saja.'}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#1B2A4A]/20 bg-[#EFF4FA]/60 p-5">
                  <p className="text-xs font-semibold uppercase text-[#1B2A4A]">
                    {isEn ? 'All-In Features Included' : 'Cakupan Fitur All-In'}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-[#111111]">
                    <li>
                      •{' '}
                      {isEn
                        ? 'Full 1-year (360 days) active status after payment'
                        : 'Aktif penuh selama 1 tahun (360 hari) setelah lunas'}
                    </li>
                    <li>
                      •{' '}
                      {isEn
                        ? 'Private mode unlocks & HTML invitation downloadable'
                        : 'Status private terbuka & undangan bisa diunduh'}
                    </li>
                    <li>
                      •{' '}
                      {isEn
                        ? 'Unlimited content & theme revisions'
                        : 'Garansi revisi konten & tema unlimited'}
                    </li>
                    <li>
                      •{' '}
                      {isEn
                        ? 'Digital Gift, Physical Gift & Custom Attachments'
                        : 'Kirim Angpao, Kirim Kado & Lampiran Lengkap'}
                    </li>
                    <li>
                      •{' '}
                      {isEn
                        ? 'Background Music, Venue Maps & RSVP Guestbook'
                        : 'Musik Latar, Peta Lokasi & Buku Tamu RSVP'}
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5">
                  <p className="text-xs font-semibold uppercase text-[#4A3525]">
                    {isEn
                      ? 'Activation & Payment Options'
                      : 'Informasi Aktivasi & Pembayaran'}
                  </p>
                  <p className="mt-2 text-sm text-[#475569]">
                    {isEn
                      ? 'Supported by International USD methods (Visa / Mastercard & PayPal) as well as Indonesian destinations (BRI, blu, GoPay, and SeaBank), or direct confirmation via '
                      : 'Pembayaran didukung rekening & dompet tujuan resmi me2project (BRI, blu, GoPay, dan SeaBank) hingga berstatus Lunas / Masuk, maupun konfirmasi ke '}
                    <span className="font-semibold text-[#1B2A4A]">
                      undanganbymy@gmail.com
                    </span>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={onStartNewWizard}
                    className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {isEn
                        ? 'Create Invitation Now'
                        : 'Buat Undangan Sekarang'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STATISTIK & RSVP */}
          {activeMenu === 'statistik' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6E3D]">
                {isEn
                  ? 'Invitation Performance Summary'
                  : 'Ringkasan Kinerja Undangan'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A]">
                {isEn
                  ? 'Visitor Analytics & Guest Wishes / RSVP'
                  : 'Statistik Pengunjung & Ucapan / RSVP'}
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                  <p className="text-xs text-[#64748B]">
                    {isEn ? 'Total Visits' : 'Total Kunjungan'}
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold text-[#1B2A4A] tabular-nums">
                    {totalViews}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                  <p className="text-xs text-[#64748B]">
                    {isEn ? 'Total RSVP Responses' : 'Total Respon RSVP'}
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold text-[#1B2A4A] tabular-nums">
                    {totalRsvp}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                  <p className="text-xs text-[#64748B]">
                    {isEn ? 'Estimated Attending' : 'Estimasi Tamu Hadir'}
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold text-[#4A3525] tabular-nums">
                    {totalAttending} {isEn ? 'Guests' : 'Orang'}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <h3 className="text-sm font-semibold text-[#1E293B]">
                  {isEn
                    ? 'Latest Wishes & Confirmations'
                    : 'Ucapan & Konfirmasi Terbaru'}
                </h3>
                {projects.flatMap((p) =>
                  p.rsvpEntries.map((r) => (
                    <div
                      key={`${p.id}-${r.id}`}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#1B2A4A]">
                          {r.guestName}{' '}
                          <span className="text-xs font-normal text-[#64748B]">
                            · {p.title}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          {r.message}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-emerald-700 tabular-nums">
                        {r.status} ({r.guestCount} {isEn ? 'guests' : 'tamu'})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* BANTUAN (ZERO WHATSAPP!) */}
          {activeMenu === 'bantuan' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6E3D]">
                {isEn ? 'Official Help Center' : 'Pusat Bantuan Resmi'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#1B2A4A]">
                {isEn
                  ? 'me2project Manager Help Center'
                  : 'Bantuan Pengelola Undangan me2project'}
              </h2>
              <p className="mt-2 text-sm text-[#475569]">
                {isEn ? (
                  <>
                    Need help drafting wording, changing themes, or activating
                    your plan? Chat with our assistant <strong>Sarah</strong> or
                    email our team anytime.
                  </>
                ) : (
                  <>
                    Butuh bantuan menyusun teks, mengganti tema, atau
                    mengaktifkan paket? Anda bisa langsung bertanya kepada
                    asisten virtual <strong>Sarah</strong> atau mengirim email ke
                    tim kami.
                  </>
                )}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5">
                  <p className="font-display text-lg font-semibold text-[#1B2A4A]">
                    {isEn
                      ? 'Ask Sarah (24/7 Support)'
                      : 'Tanya Sarah (Asisten AI 24/7)'}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                    {isEn
                      ? 'Instant step-by-step guidance for the 5-minute builder, quote ideas, and live troubleshooting.'
                      : 'Panduan instan pembuatan undangan 5 menit, saran kata mutiara, dan bantuan teknis langsung di layar.'}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenSarahChat}
                    className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#243B63] cursor-pointer"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{isEn ? 'Open Sarah Chat' : 'Buka Chat Sarah'}</span>
                  </button>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5">
                  <p className="font-display text-lg font-semibold text-[#4A3525]">
                    {isEn
                      ? 'Official Email Support'
                      : 'Dukungan Resmi via Email'}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                    {isEn
                      ? 'Send order inquiries or custom revision requests directly to our official me2project inbox.'
                      : 'Kirim pertanyaan pesanan atau permintaan revisi khusus ke email resmi tim me2project.'}
                  </p>
                  <a
                    href="mailto:undanganbymy@gmail.com?subject=Bantuan%20Dashboard%20me2project"
                    className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#4A3525] bg-white px-4 py-2 text-xs font-semibold text-[#4A3525] hover:bg-[#FAF7F0]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>undanganbymy@gmail.com</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* LIVE INVITATION VIEW MODAL */}
      <LiveInvitationModal
        project={liveProject}
        onClose={() => setLiveProjectId(null)}
        onAddRsvp={onAddRsvpToProject}
        onOpenCheckout={(proj) => {
          setLiveProjectId(null);
          setPaymentModalProject(proj);
        }}
      />

      {/* SHARE / SEBARKAN MODAL (Alur Slide Bertahap: Nama Tamu & Ucapan -> Link Aktif & Kirim WA) */}
      {shareProject &&
        (() => {
          const activeShareProject =
            projects.find((p) => p.id === shareProject.id) || shareProject;
          const activeShareTpl =
            INVITATION_TEMPLATES.find(
              (t) => t.id === activeShareProject.templateId
            ) || INVITATION_TEMPLATES[0];

          return (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
            >
              <div className="my-auto w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#FAF6F0] p-5 shadow-2xl sm:p-6">
                <div className="mb-4 flex items-center justify-between border-b border-[#E6DEC8] pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A3525]">
                      {isEn
                        ? 'Step-by-Step Invitation Sharing'
                        : 'Kirim Undangan Bertahap (Per Slide)'}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#111827]">
                      {activeShareProject.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label={isEn ? 'Close' : 'Tutup'}
                    onClick={() => setShareProject(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D9CEBA] bg-white text-[#111827] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <PaymentAndShareSlideFlow
                  project={activeShareProject}
                  templateName={activeShareTpl.name}
                  isEn={isEn}
                  guestName={shareGuestName}
                  initialSlide={initialShareSlide}
                  onGuestNameChange={setShareGuestName}
                  onSelectPaymentMethod={(method) =>
                    onUpdateProjectPaymentDetails?.(activeShareProject.id, {
                      paymentMethod: method,
                    })
                  }
                  onUploadPaymentProof={(img, fileName) =>
                    onUpdateProjectPaymentDetails?.(activeShareProject.id, {
                      paymentProofImage: img,
                      paymentProofFileName: fileName,
                    })
                  }
                  onRemovePaymentProof={() =>
                    onUpdateProjectPaymentDetails?.(activeShareProject.id, {
                      paymentProofImage: '',
                      paymentProofFileName: '',
                    })
                  }
                  onConfirmPayment={() =>
                    onMarkProjectPaid(
                      activeShareProject.id,
                      activeShareProject.paymentMethod || 'bri',
                      activeShareProject.paymentProofImage,
                      activeShareProject.paymentProofFileName
                    )
                  }
                  onDownloadHtml={() =>
                    void downloadInvitationHtml(
                      activeShareProject,
                      activeShareTpl.name
                    )
                  }
                  secondaryActionLabel={isEn ? 'Done' : 'Selesai'}
                  onSecondaryAction={() => setShareProject(null)}
                />
              </div>
            </div>
          );
        })()}

      {/* QUICK ACCESS DETAIL MODAL (Ucapan / Buku Tamu / RSVP) */}
      {detailModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6E3D]">
                  {detailModal.project.title}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#1B2A4A]">
                  {detailModal.type === 'ucapan'
                    ? isEn
                      ? 'Guest Wishes & Comments'
                      : 'Komentar & Ucapan Tamu'
                    : detailModal.type === 'bukutamu'
                    ? isEn
                      ? 'Invitation Guestbook'
                      : 'Buku Tamu Undangan'
                    : isEn
                    ? 'RSVP & Attendance Reservations'
                    : 'RSVP & Reservasi Kehadiran'}
                </h3>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={() => setDetailModal(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-[360px] space-y-2.5 overflow-y-auto">
              {detailModal.type === 'bukutamu'
                ? detailModal.project.guestbookNames.map((name, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-medium text-[#1E293B]">
                        {idx + 1}. {name}
                      </span>
                      <span className="text-xs text-[#64748B]">
                        {isEn ? 'Recorded' : 'Tercatat'}
                      </span>
                    </div>
                  ))
                : detailModal.project.rsvpEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1B2A4A]">
                          {entry.guestName}
                        </span>
                        <span className="font-semibold text-emerald-700 tabular-nums">
                          {entry.status} · {entry.guestCount}{' '}
                          {isEn ? 'guests' : 'tamu'}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-[#475569]">
                        {entry.message}
                      </p>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT CHECKOUT & UNLOCK MODAL (3-Slide Step-by-Step) */}
      {paymentModalProject &&
        (() => {
          const activePayProject =
            projects.find((p) => p.id === paymentModalProject.id) ||
            paymentModalProject;
          const activeTpl =
            INVITATION_TEMPLATES.find(
              (t) => t.id === activePayProject.templateId
            ) || INVITATION_TEMPLATES[0];

          return (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
            >
              <div className="my-auto w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#FAF6F0] p-5 shadow-2xl sm:p-6">
                <div className="mb-4 flex items-start justify-between border-b border-[#E6DEC8] pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A3525]">
                      {isEn
                        ? 'Payment Checkout · Active 1 Year (360 Days)'
                        : 'Checkout Pembayaran · Aktif 1 Tahun (360 Hari)'}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#111827]">
                      {activePayProject.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label={isEn ? 'Close' : 'Tutup'}
                    onClick={() => setPaymentModalProject(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D9CEBA] bg-white text-[#111827] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <PaymentAndShareSlideFlow
                  project={activePayProject}
                  templateName={activeTpl.name}
                  isEn={isEn}
                  guestName={shareGuestName}
                  onGuestNameChange={setShareGuestName}
                  onSelectPaymentMethod={(method) =>
                    onUpdateProjectPaymentDetails?.(activePayProject.id, {
                      paymentMethod: method,
                    })
                  }
                  onUploadPaymentProof={(img, fileName) =>
                    onUpdateProjectPaymentDetails?.(activePayProject.id, {
                      paymentProofImage: img,
                      paymentProofFileName: fileName,
                    })
                  }
                  onRemovePaymentProof={() =>
                    onUpdateProjectPaymentDetails?.(activePayProject.id, {
                      paymentProofImage: '',
                      paymentProofFileName: '',
                    })
                  }
                  onConfirmPayment={() =>
                    onMarkProjectPaid(
                      activePayProject.id,
                      activePayProject.paymentMethod || 'bri',
                      activePayProject.paymentProofImage,
                      activePayProject.paymentProofFileName
                    )
                  }
                  onDownloadHtml={() =>
                    void downloadInvitationHtml(
                      activePayProject,
                      activeTpl.name
                    )
                  }
                  secondaryActionLabel={
                    isEn ? 'Later (Keep Private)' : 'Tutup'
                  }
                  onSecondaryAction={() => setPaymentModalProject(null)}
                />
              </div>
            </div>
          );
        })()}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <h3 className="font-display text-xl font-semibold text-[#1E293B]">
              {isEn ? 'Delete Invitation?' : 'Hapus Undangan?'}
            </h3>
            <p className="mt-2 text-sm text-[#475569]">
              {isEn ? 'Invitation ' : 'Undangan '}
              <strong className="text-[#1B2A4A]">
                {deleteConfirmProject.title}
              </strong>{' '}
              {isEn
                ? 'will be removed from your dashboard list.'
                : 'akan dihapus dari daftar dashboard Anda.'}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirmProject(null)}
                className="min-h-[40px] rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#475569] cursor-pointer"
              >
                {isEn ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProject(deleteConfirmProject.id);
                  setDeleteConfirmProject(null);
                }}
                className="min-h-[40px] rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                {isEn ? 'Yes, Delete' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
