/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BerandaView } from './components/BerandaView';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import {
  InvitationWizardView,
  WizardStepNumber,
} from './components/InvitationWizardView';
import { Navbar } from './components/Navbar';
import { PublicInvitationView } from './components/PublicInvitationView';
import { SarahChatWidget } from './components/SarahChatWidget';
import { SediaOrderWizardView } from './components/SediaOrderWizardView';
import { LanguageProvider } from './context/LanguageContext';
import { useFirebase } from './context/FirebaseContext';
import {
  ALL_SEDIA_AND_PROMO_SERVICES,
  loadUserSediaOrders,
  saveUserSediaOrders,
  SEDIA_SERVICES,
} from './data/sediaServices';
import {
  deleteInvitationFromFirestore,
  deleteSediaOrderFromFirestore,
  hasVerifiedPaymentProof,
  saveInvitationRsvpDoc,
  saveInvitationToFirestore,
  saveSediaOrderToFirestore,
  subscribeUserInvitations,
  subscribeUserSediaOrders,
} from './services/firestoreService';
import {
  AuthModalMode,
  FilterCategory,
  InvitationProject,
  InvitationTemplate,
  NavTab,
  PaymentMethodId,
  RsvpEntry,
  SediaOrder,
  SediaServiceItem,
  UserSession,
} from './types/invitation';
import { loadUserProjects, saveUserProjects } from './utils/invitationProjects';

const SESSION_STORAGE_KEY = 'me2project_current_session';

const SECTION_TAB_ORDER: { id: string; tab: NavTab }[] = [
  { id: 'home', tab: 'home' },
  { id: 'template', tab: 'template' },
  { id: 'tools', tab: 'tools' },
  { id: 'artikel', tab: 'artikel' },
  { id: 'tentang', tab: 'tentang' },
  { id: 'contact', tab: 'contact' },
];

type AppViewMode = 'beranda' | 'dashboard' | 'wizard' | 'sedia-wizard';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>('Semua Kategori');
  const [viewMode, setViewMode] = useState<AppViewMode>('beranda');
  const [sarahOpen, setSarahOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode | null>(
    null
  );
  const [pendingTemplate, setPendingTemplate] =
    useState<InvitationTemplate | null>(null);
  const [pendingSediaService, setPendingSediaService] =
    useState<SediaServiceItem | null>(null);
  const [pendingShareFlow, setPendingShareFlow] = useState(false);
  const pendingShareFlowRef = useRef(false);
  const pendingShareSlideRef = useRef<2 | 3>(2);
  const [initialShareProjectId, setInitialShareProjectId] = useState<string | null>(null);
  const [initialShareSlide, setInitialShareSlide] = useState<1 | 2 | 3>(2);
  const [publicInvitationParams, setPublicInvitationParams] = useState<{
    slug: string;
    guestName?: string;
  } | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('undangan')?.trim();
    if (!slug) return null;
    return {
      slug,
      guestName: params.get('to')?.trim() || undefined,
    };
  });

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get('undangan')?.trim();
      if (slug) {
        setPublicInvitationParams({
          slug,
          guestName: params.get('to')?.trim() || undefined,
        });
      } else {
        setPublicInvitationParams(null);
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const [wizardState, setWizardState] = useState<{
    initialStep: WizardStepNumber;
    editingProject: InvitationProject | null;
    preselectedTemplate: InvitationTemplate | null;
  }>({
    initialStep: 1,
    editingProject: null,
    preselectedTemplate: null,
  });

  const [sediaWizardState, setSediaWizardState] = useState<{
    preselectedService: SediaServiceItem;
    editingOrder: SediaOrder | null;
  }>({
    preselectedService: SEDIA_SERVICES[0],
    editingOrder: null,
  });

  const { firebaseUser, authReady, signOutFirebase } = useFirebase();

  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    try {
      const saved = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as UserSession;
      if (
        !parsed ||
        !parsed.email ||
        parsed.fullName?.trim().toLowerCase() === 'cantika & akbar'
      ) {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [projects, setProjects] = useState<InvitationProject[]>(() => {
    if (!currentUser) return [];
    return loadUserProjects(currentUser.email);
  });

  const [sediaOrders, setSediaOrders] = useState<SediaOrder[]>(() => {
    if (!currentUser) return [];
    return loadUserSediaOrders(currentUser.email);
  });

  useEffect(() => {
    if (currentUser) {
      setProjects(loadUserProjects(currentUser.email));
      setSediaOrders(loadUserSediaOrders(currentUser.email));
    } else {
      setProjects([]);
      setSediaOrders([]);
    }
  }, [currentUser]);

  // Keep currentUser and Firestore subscriptions synced when signed in with verified Google Auth
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.email || !firebaseUser.emailVerified) {
      return;
    }

    const googleEmail = firebaseUser.email.trim().toLowerCase();
    const googleName = (
      firebaseUser.displayName?.trim() ||
      googleEmail.split('@')[0].replace(/[._-]+/g, ' ')
    ).trim();

    setCurrentUser((prev) => {
      if (prev && prev.email.toLowerCase() === googleEmail && prev.fullName === googleName) {
        return prev;
      }
      const nextSession: UserSession = { fullName: googleName, email: googleEmail };
      try {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      } catch {
        // Safe fallback
      }
      return nextSession;
    });

    let migratedInvitations = false;
    const unsubInv = subscribeUserInvitations(firebaseUser.uid, (cloudProjects) => {
      const localCached = loadUserProjects(googleEmail);
      if (cloudProjects.length === 0 && localCached.length > 0 && !migratedInvitations) {
        migratedInvitations = true;
        localCached.forEach((localProj) => {
          void saveInvitationToFirestore(firebaseUser.uid, localProj).catch((err) => {
            console.error('Migration save invitation failed:', err);
          });
        });
        setProjects(localCached);
        if (pendingShareFlowRef.current) {
          pendingShareFlowRef.current = false;
          setPendingShareFlow(false);
          setAuthModalMode(null);
          if (localCached.length > 0) {
            setInitialShareSlide(pendingShareSlideRef.current);
            setInitialShareProjectId(localCached[0].id);
            setViewMode('dashboard');
          } else {
            setWizardState({
              initialStep: 1,
              editingProject: null,
              preselectedTemplate: null,
            });
            setViewMode('wizard');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const localById = new Map(localCached.map((p) => [p.id, p]));
      const merged = cloudProjects.map((cp) => {
        const lp = localById.get(cp.id);
        if (!lp) return cp;
        return {
          ...cp,
          paymentProofImage: lp.paymentProofImage || cp.paymentProofImage,
          paymentProofVerified: cp.paymentProofVerified || lp.paymentProofVerified,
          rsvpEntries: cp.rsvpEntries.length > 0 ? cp.rsvpEntries : lp.rsvpEntries,
        };
      });
      saveUserProjects(googleEmail, merged);
      setProjects(merged);
      if (pendingShareFlowRef.current) {
        pendingShareFlowRef.current = false;
        setPendingShareFlow(false);
        setAuthModalMode(null);
        if (merged.length > 0) {
          setInitialShareSlide(pendingShareSlideRef.current);
          setInitialShareProjectId(merged[0].id);
          setViewMode('dashboard');
        } else {
          setWizardState({
            initialStep: 1,
            editingProject: null,
            preselectedTemplate: null,
          });
          setViewMode('wizard');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    let migratedOrders = false;
    const unsubOrders = subscribeUserSediaOrders(firebaseUser.uid, (cloudOrders) => {
      const localCached = loadUserSediaOrders(googleEmail);
      if (cloudOrders.length === 0 && localCached.length > 0 && !migratedOrders) {
        migratedOrders = true;
        localCached.forEach((localOrd) => {
          void saveSediaOrderToFirestore(firebaseUser.uid, localOrd).catch((err) => {
            console.error('Migration save sedia order failed:', err);
          });
        });
        setSediaOrders(localCached);
        return;
      }

      const localById = new Map(localCached.map((o) => [o.id, o]));
      const mergedOrders = cloudOrders.map((co) => {
        const lo = localById.get(co.id);
        return lo?.uploadedPhotoPreview
          ? { ...co, uploadedPhotoPreview: lo.uploadedPhotoPreview }
          : co;
      });
      saveUserSediaOrders(googleEmail, mergedOrders);
      setSediaOrders(mergedOrders);
    });

    return () => {
      unsubInv();
      unsubOrders();
    };
  }, [authReady, firebaseUser]);

  // Scroll-Spy synced with Sticky Navbar when on Beranda
  useEffect(() => {
    if (viewMode !== 'beranda') {
      return;
    }

    let rafId: number | null = null;

    const updateActiveSection = () => {
      const triggerOffset = 180;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;

      if (nearBottom) {
        setActiveTab('contact');
        return;
      }

      let current: NavTab = 'home';
      for (const item of SECTION_TAB_ORDER) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerOffset) {
          current = item.tab;
        }
      }
      setActiveTab(current);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateActiveSection();
        rafId = null;
      });
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [viewMode]);

  const scrollToSection = (sectionId: string) => {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setAuthModalMode(null);
    setViewMode('beranda');

    if (tab === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (tab === 'template') {
      setSelectedCategory('Semua Kategori');
    }

    if (tab === 'contact' && window.innerWidth >= 1024) {
      scrollToSection('tentang');
      return;
    }

    scrollToSection(tab);
  };

  const handleUseTemplateFromCatalog = (template: InvitationTemplate) => {
    if (!currentUser) {
      pendingShareFlowRef.current = false;
      setPendingShareFlow(false);
      setPendingSediaService(null);
      setPendingTemplate(template);
      setAuthModalMode('login');
      return;
    }

    setWizardState({
      initialStep: 2,
      editingProject: null,
      preselectedTemplate: template,
    });
    setViewMode('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseSediaService = (service: SediaServiceItem) => {
    if (!currentUser) {
      pendingShareFlowRef.current = false;
      setPendingShareFlow(false);
      setPendingTemplate(null);
      setPendingSediaService(service);
      setAuthModalMode('login');
      return;
    }

    setSediaWizardState({
      preselectedService: service,
      editingOrder: null,
    });
    setViewMode('sedia-wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenShareFlow = (targetSlide: 2 | 3 = 2) => {
    if (!currentUser) {
      setPendingTemplate(null);
      setPendingSediaService(null);
      pendingShareSlideRef.current = targetSlide;
      pendingShareFlowRef.current = true;
      setPendingShareFlow(true);
      setAuthModalMode('login');
      return;
    }

    if (projects.length > 0) {
      setInitialShareSlide(targetSlide);
      setInitialShareProjectId(projects[0].id);
      setViewMode('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setWizardState({
      initialStep: 1,
      editingProject: null,
      preselectedTemplate: null,
    });
    setViewMode('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStep4Flow = () => {
    if (currentUser && projects.length > 0) {
      setWizardState({
        initialStep: 4,
        editingProject: projects[0],
        preselectedTemplate: null,
      });
      setViewMode('wizard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    scrollToSection('template');
  };

  const handleAuthSuccess = (user: UserSession) => {
    const cleanUser: UserSession = {
      fullName: user.fullName.trim(),
      email: user.email.trim().toLowerCase(),
    };
    const loadedProjects = loadUserProjects(cleanUser.email);
    setProjects(loadedProjects);
    setSediaOrders(loadUserSediaOrders(cleanUser.email));
    setCurrentUser(cleanUser);
    try {
      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(cleanUser)
      );
    } catch {
      // Safe fallback
    }

    setAuthModalMode(null);

    if (pendingTemplate) {
      const chosen = pendingTemplate;
      setPendingTemplate(null);
      setWizardState({
        initialStep: 2,
        editingProject: null,
        preselectedTemplate: chosen,
      });
      setViewMode('wizard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (pendingSediaService) {
      const chosenService = pendingSediaService;
      setPendingSediaService(null);
      setSediaWizardState({
        preselectedService: chosenService,
        editingOrder: null,
      });
      setViewMode('sedia-wizard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (pendingShareFlowRef.current || pendingShareFlow) {
      pendingShareFlowRef.current = false;
      setPendingShareFlow(false);
      if (loadedProjects.length > 0) {
        setInitialShareSlide(pendingShareSlideRef.current);
        setInitialShareProjectId(loadedProjects[0].id);
        setViewMode('dashboard');
      } else {
        setWizardState({
          initialStep: 1,
          editingProject: null,
          preselectedTemplate: null,
        });
        setViewMode('wizard');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setViewMode('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setProjects([]);
    setSediaOrders([]);
    setPendingTemplate(null);
    setPendingSediaService(null);
    pendingShareFlowRef.current = false;
    setPendingShareFlow(false);
    setViewMode('beranda');
    setActiveTab('home');
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Safe fallback
    }
    void signOutFirebase();
  };

  const persistProjects = (nextProjects: InvitationProject[]) => {
    setProjects(nextProjects);
    if (currentUser) {
      saveUserProjects(currentUser.email, nextProjects);
    }
  };

  const persistSediaOrders = (nextOrders: SediaOrder[]) => {
    setSediaOrders(nextOrders);
    if (currentUser) {
      saveUserSediaOrders(currentUser.email, nextOrders);
    }
  };

  const handleSaveProject = (saved: InvitationProject) => {
    const exists = projects.some((p) => p.id === saved.id);
    const next = exists
      ? projects.map((p) => (p.id === saved.id ? saved : p))
      : [saved, ...projects];
    persistProjects(next);
    if (firebaseUser?.emailVerified) {
      void saveInvitationToFirestore(firebaseUser.uid, saved).catch((err) => {
        console.error('Failed saving invitation to Firestore:', err);
      });
    }
  };

  const handleDeleteProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    persistProjects(projects.filter((p) => p.id !== projectId));
    if (firebaseUser?.emailVerified) {
      void deleteInvitationFromFirestore(projectId, target?.slug).catch((err) => {
        console.error('Failed deleting invitation from Firestore:', err);
      });
    }
  };

  const handleSaveSediaOrder = (saved: SediaOrder) => {
    const exists = sediaOrders.some((o) => o.id === saved.id);
    const next = exists
      ? sediaOrders.map((o) => (o.id === saved.id ? saved : o))
      : [saved, ...sediaOrders];
    persistSediaOrders(next);
    if (firebaseUser?.emailVerified) {
      void saveSediaOrderToFirestore(firebaseUser.uid, saved).catch((err) => {
        console.error('Failed saving Sedia order to Firestore:', err);
      });
    }
  };

  const handleDeleteSediaOrder = (orderId: string) => {
    persistSediaOrders(sediaOrders.filter((o) => o.id !== orderId));
    if (firebaseUser?.emailVerified) {
      void deleteSediaOrderFromFirestore(orderId).catch((err) => {
        console.error('Failed deleting Sedia order from Firestore:', err);
      });
    }
  };

  const handleUpdateProjectPaymentDetails = (
    projectId: string,
    patch: {
      paymentMethod?: PaymentMethodId;
      paymentProofImage?: string;
      paymentProofFileName?: string;
    }
  ) => {
    let updatedTarget: InvitationProject | null = null;
    const next = projects.map((p) => {
      if (p.id !== projectId) return p;
      const nextProof =
        patch.paymentProofImage !== undefined
          ? patch.paymentProofImage
          : p.paymentProofImage;
      const nextFileName =
        patch.paymentProofFileName !== undefined
          ? patch.paymentProofFileName
          : p.paymentProofFileName;
      const nextProjectCandidate: InvitationProject = {
        ...p,
        paymentProofImage: nextProof || undefined,
        paymentProofFileName: nextFileName || undefined,
        paymentProofVerified:
          patch.paymentProofImage === ''
            ? false
            : p.paymentProofVerified,
      };
      const hasProof = hasVerifiedPaymentProof(nextProjectCandidate);
      const stillPaid = p.paymentStatus === 'Lunas' && hasProof;
      updatedTarget = {
        ...nextProjectCandidate,
        paymentMethod: patch.paymentMethod ?? p.paymentMethod,
        paymentProofVerified: hasProof,
        paymentStatus: stillPaid ? 'Lunas' : 'Belum Dibayar',
        status: stillPaid ? 'Aktif' : 'Draf',
        isPrivate: !stillPaid,
      };
      return updatedTarget;
    });
    persistProjects(next);
    if (firebaseUser?.emailVerified && updatedTarget) {
      void saveInvitationToFirestore(firebaseUser.uid, updatedTarget).catch((err) => {
        console.error('Failed updating payment details in Firestore:', err);
      });
    }
  };

  const handleMarkProjectPaid = (
    projectId: string,
    method: PaymentMethodId,
    proofImage?: string,
    proofFileName?: string
  ) => {
    const paidDate = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    let updatedTarget: InvitationProject | null = null;
    const next = projects.map((p) => {
      if (p.id !== projectId) return p;
      const finalProof = proofImage ?? p.paymentProofImage;
      const finalFileName = proofFileName ?? p.paymentProofFileName;
      const candidate: InvitationProject = {
        ...p,
        paymentProofImage: finalProof,
        paymentProofFileName: finalFileName,
      };
      const hasProof = hasVerifiedPaymentProof(candidate);
      updatedTarget = {
        ...candidate,
        status: hasProof ? 'Aktif' : 'Draf',
        paymentStatus: hasProof ? 'Lunas' : 'Belum Dibayar',
        paymentMethod: method,
        paymentProofVerified: hasProof,
        paidAt: hasProof ? paidDate : undefined,
        isPrivate: !hasProof,
      };
      return updatedTarget;
    });
    persistProjects(next);
    if (firebaseUser?.emailVerified && updatedTarget) {
      void saveInvitationToFirestore(firebaseUser.uid, updatedTarget).catch((err) => {
        console.error('Failed marking invitation paid in Firestore:', err);
      });
    }
  };

  const handleIncrementViews = (projectId: string) => {
    let updatedTarget: InvitationProject | null = null;
    const next = projects.map((p) => {
      if (p.id !== projectId) return p;
      updatedTarget = { ...p, viewsCount: p.viewsCount + 1 };
      return updatedTarget;
    });
    persistProjects(next);
    if (firebaseUser?.emailVerified && updatedTarget) {
      void saveInvitationToFirestore(firebaseUser.uid, updatedTarget).catch((err) => {
        console.error('Failed incrementing views in Firestore:', err);
      });
    }
  };

  const handleAddRsvpToProject = (projectId: string, entry: RsvpEntry) => {
    let updatedTarget: InvitationProject | null = null;
    const next = projects.map((p) => {
      if (p.id !== projectId) return p;
      updatedTarget = {
        ...p,
        rsvpEntries: [entry, ...p.rsvpEntries],
        guestbookNames: p.guestbookNames.includes(entry.guestName)
          ? p.guestbookNames
          : [entry.guestName, ...p.guestbookNames],
      };
      return updatedTarget;
    });
    persistProjects(next);
    if (firebaseUser?.emailVerified && updatedTarget) {
      void saveInvitationRsvpDoc(projectId, entry).catch((err) => {
        console.error('Failed saving RSVP to Firestore:', err);
      });
      void saveInvitationToFirestore(firebaseUser.uid, updatedTarget).catch((err) => {
        console.error('Failed syncing guestbook names to Firestore:', err);
      });
    }
  };

  if (publicInvitationParams) {
    return (
      <LanguageProvider>
        <PublicInvitationView
          slug={publicInvitationParams.slug}
          guestNameFromQuery={publicInvitationParams.guestName}
          localProjects={projects}
          onAddRsvpToLocalProject={handleAddRsvpToProject}
          onExitToHome={() => {
            setPublicInvitationParams(null);
            try {
              const url = new URL(window.location.href);
              url.searchParams.delete('undangan');
              url.searchParams.delete('to');
              window.history.replaceState({}, '', url.pathname + url.hash);
            } catch {
              // Safe fallback
            }
          }}
        />
      </LanguageProvider>
    );
  }

  return (
    <LanguageProvider>
      <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF6F0] text-[#111827]">
      <Navbar
        activeTab={activeTab}
        activeAuthMode={authModalMode}
        currentUser={currentUser}
        isDashboardView={viewMode !== 'beranda'}
        onSelectTab={handleSelectTab}
        onOpenAuth={(mode) => {
          pendingShareFlowRef.current = false;
          setPendingShareFlow(false);
          setPendingTemplate(null);
          setPendingSediaService(null);
          setAuthModalMode(mode);
        }}
        onOpenDashboard={() => {
          setAuthModalMode(null);
          setViewMode('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {viewMode === 'sedia-wizard' && currentUser ? (
          <SediaOrderWizardView
            currentUser={currentUser}
            preselectedService={sediaWizardState.preselectedService}
            editingOrder={sediaWizardState.editingOrder}
            onSaveOrder={handleSaveSediaOrder}
            onCancelToDashboard={() => {
              setViewMode('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : viewMode === 'wizard' && currentUser ? (
          <InvitationWizardView
            initialStep={wizardState.initialStep}
            editingProject={wizardState.editingProject}
            preselectedTemplate={wizardState.preselectedTemplate}
            onSaveProject={handleSaveProject}
            onCancelToDashboard={() => {
              setViewMode('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : viewMode === 'dashboard' && currentUser ? (
          <DashboardView
            currentUser={currentUser}
            projects={projects}
            sediaOrders={sediaOrders}
            onStartNewWizard={() => {
              setWizardState({
                initialStep: 1,
                editingProject: null,
                preselectedTemplate: null,
              });
              setViewMode('wizard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onEditProjectAtStep={(project, step) => {
              setWizardState({
                initialStep: step,
                editingProject: project,
                preselectedTemplate: null,
              });
              setViewMode('wizard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteProject={handleDeleteProject}
            onMarkProjectPaid={handleMarkProjectPaid}
            onUpdateProjectPaymentDetails={handleUpdateProjectPaymentDetails}
            onIncrementViews={handleIncrementViews}
            onAddRsvpToProject={handleAddRsvpToProject}
            onEditSediaOrder={(order) => {
              const matchedService =
                ALL_SEDIA_AND_PROMO_SERVICES.find(
                  (s) => s.id === order.serviceId
                ) || SEDIA_SERVICES[0];
              setSediaWizardState({
                preselectedService: matchedService,
                editingOrder: order,
              });
              setViewMode('sedia-wizard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteSediaOrder={handleDeleteSediaOrder}
            onLogout={handleLogout}
            onBackToHome={() => {
              setViewMode('beranda');
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSarahChat={() => setSarahOpen(true)}
            initialShareProjectId={initialShareProjectId}
            initialShareSlide={initialShareSlide}
            onClearInitialShare={() => setInitialShareProjectId(null)}
          />
        ) : (
          <BerandaView
            selectedCatalogCategory={selectedCategory}
            onSelectTemplate={handleUseTemplateFromCatalog}
            onSelectSediaService={handleUseSediaService}
            onScrollToSection={(sectionId) => {
              const found = SECTION_TAB_ORDER.find((s) => s.id === sectionId);
              if (found) setActiveTab(found.tab);
              scrollToSection(sectionId);
            }}
            onOpenSarahChat={() => setSarahOpen(true)}
            onOpenShareFlow={handleOpenShareFlow}
            onOpenStep4Flow={handleOpenStep4Flow}
          />
        )}
      </main>

      <Footer onSelectTab={handleSelectTab} />

      <AuthModal
        isOpen={authModalMode !== null}
        initialMode={authModalMode ?? 'login'}
        currentUser={currentUser}
        pendingTemplateName={
          pendingTemplate?.name ?? pendingSediaService?.titleId ?? null
        }
        onClose={() => {
          setAuthModalMode(null);
          pendingShareFlowRef.current = false;
          setPendingShareFlow(false);
          setPendingTemplate(null);
          setPendingSediaService(null);
        }}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onOpenDashboard={() => {
          setViewMode('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <SarahChatWidget isOpen={sarahOpen} onOpenChange={setSarahOpen} />
      </div>
    </LanguageProvider>
  );
}
