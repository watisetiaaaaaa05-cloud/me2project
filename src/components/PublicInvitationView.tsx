import React, { useEffect, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { INVITATION_TEMPLATES } from '../data/templates';
import { InvitationProject, RsvpEntry } from '../types/invitation';
import {
  addRsvpToPublicInvitation,
  findPublicInvitationBySlug,
  projectToFormData,
} from '../utils/invitationProjects';
import {
  fetchPublicInvitationBySlug,
  savePublicRsvpToFirestore,
} from '../services/firestoreService';
import { MobileInvitationPreview } from './MobileInvitationPreview';
import { isSafeProofImageSrc } from './PaymentAndShareSlideFlow';

interface PublicInvitationViewProps {
  slug: string;
  guestNameFromQuery?: string;
  localProjects: InvitationProject[];
  onAddRsvpToLocalProject?: (projectId: string, entry: RsvpEntry) => void;
  onExitToHome: () => void;
}

const mergeRsvps = (primary: RsvpEntry[], secondary: RsvpEntry[]): RsvpEntry[] => {
  const map = new Map<string, RsvpEntry>();
  for (const r of secondary) map.set(r.id, r);
  for (const r of primary) map.set(r.id, r);
  return Array.from(map.values());
};

const fetchFromExpressFallback = async (
  slug: string
): Promise<InvitationProject | null> => {
  try {
    const res = await fetch(`/api/public-invitations/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { invitation?: InvitationProject };
    return data?.invitation || null;
  } catch {
    return null;
  }
};

export const PublicInvitationView: React.FC<PublicInvitationViewProps> = ({
  slug,
  guestNameFromQuery,
  localProjects,
  onAddRsvpToLocalProject,
  onExitToHome,
}) => {
  const [resolvedProject, setResolvedProject] =
    useState<InvitationProject | null>(null);
  const [isLoadingCloud, setIsLoadingCloud] = useState(true);

  useEffect(() => {
    let active = true;
    const matchedLocal = localProjects.find((p) => p.slug === slug);
    const localStorageFound = findPublicInvitationBySlug(slug);
    const localCandidate = matchedLocal || localStorageFound;
    const localIsPaid = Boolean(
      localCandidate &&
        localCandidate.paymentStatus === 'Lunas' &&
        !localCandidate.isPrivate &&
        (Boolean(localCandidate.paymentProofVerified) ||
          isSafeProofImageSrc(localCandidate.paymentProofImage))
    );

    if (localCandidate && localIsPaid) {
      setResolvedProject(localCandidate);
      setIsLoadingCloud(false);
    } else {
      setIsLoadingCloud(true);
    }

    const loadCloud = async () => {
      let cloudFound: InvitationProject | null = null;
      try {
        cloudFound = await fetchPublicInvitationBySlug(slug);
      } catch (err) {
        console.error('Failed loading public invitation from Firestore:', err);
      }
      if (!cloudFound) {
        cloudFound = await fetchFromExpressFallback(slug);
      }
      if (!active) return;

      if (cloudFound) {
        setResolvedProject((prev) => {
          const base = prev && localIsPaid ? prev : cloudFound;
          const mergedRsvps = mergeRsvps(
            cloudFound?.rsvpEntries || [],
            base?.rsvpEntries || []
          );
          return {
            ...base,
            rsvpEntries: mergedRsvps,
            guestbookNames: Array.from(
              new Set(mergedRsvps.map((r) => r.guestName).filter(Boolean))
            ),
          };
        });
      } else if (localCandidate && !localIsPaid) {
        setResolvedProject(localCandidate);
      }
      setIsLoadingCloud(false);
    };

    void loadCloud();

    return () => {
      active = false;
    };
  }, [slug, localProjects]);

  if (isLoadingCloud) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-lg items-center justify-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#1B2A4A] border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-[#475569]">
            Memuat undangan digital...
          </p>
        </div>
      </div>
    );
  }

  if (!resolvedProject) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-lg items-center justify-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-semibold text-[#1B2A4A]">
            Undangan Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Link undangan <span className="font-mono font-semibold">{slug}</span>{' '}
            belum dipublikasikan atau sudah dihapus oleh pemiliknya.
          </p>
          <button
            type="button"
            onClick={onExitToHome}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke me2project</span>
          </button>
        </div>
      </div>
    );
  }

  const isPaid =
    resolvedProject.paymentStatus === 'Lunas' &&
    !resolvedProject.isPrivate &&
    (Boolean(resolvedProject.paymentProofVerified) ||
      isSafeProofImageSrc(resolvedProject.paymentProofImage));

  if (!isPaid) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-lg items-center justify-center px-4 py-16">
        <div className="w-full rounded-2xl border border-amber-300 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-900">
            <Lock className="h-6 w-6" />
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#4A3525]">
            Private (Belum Aktif)
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#111827]">
            {resolvedProject.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Undangan ini masih berstatus Private dan akan tampil penuh secara
            publik setelah pemilik menyelesaikan pembayaran.
          </p>
          <button
            type="button"
            onClick={onExitToHome}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B63] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke me2project</span>
          </button>
        </div>
      </div>
    );
  }

  const template =
    INVITATION_TEMPLATES.find((t) => t.id === resolvedProject.templateId) ||
    INVITATION_TEMPLATES[0];
  const isEn = resolvedProject.settings.language === 'English';
  const formData = projectToFormData(resolvedProject, guestNameFromQuery);

  const handlePublicRsvpEntry = (entry: RsvpEntry) => {
    const updated = addRsvpToPublicInvitation(resolvedProject.slug, entry);
    if (updated) {
      setResolvedProject(updated);
    } else {
      setResolvedProject((prev) =>
        prev
          ? {
              ...prev,
              rsvpEntries: [entry, ...prev.rsvpEntries],
              guestbookNames: prev.guestbookNames.includes(entry.guestName)
                ? prev.guestbookNames
                : [entry.guestName, ...prev.guestbookNames],
            }
          : prev
      );
    }

    void savePublicRsvpToFirestore(resolvedProject.slug, entry).catch((err) => {
      console.error('Failed saving public RSVP to Firestore:', err);
    });
    void fetch(`/api/public-invitations/${encodeURIComponent(resolvedProject.slug)}/rsvps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => {});

    onAddRsvpToLocalProject?.(resolvedProject.id, entry);
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      {/* Minimal Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E6DEC8] bg-[#FAF6F0]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onExitToHome}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-white px-3 py-1.5 text-xs font-semibold text-[#1B2A4A] hover:bg-[#EFF4FA] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>me2project</span>
            </button>
            <p className="truncate font-display text-sm font-semibold text-[#111827] sm:text-base">
              {resolvedProject.title}
            </p>
          </div>
          {guestNameFromQuery && (
            <p className="shrink-0 truncate text-[11px] font-semibold text-[#4A3525] sm:text-xs">
              {isEn ? 'Dear' : 'Kepada Yth.'} {guestNameFromQuery}
            </p>
          )}
        </div>
      </header>

      {/* Complete Edge-to-Edge Full-Page Invitation */}
      <main className="w-full">
        <MobileInvitationPreview
          template={template}
          formData={formData}
          compact={false}
          wideView={true}
          fullPage={true}
          rsvpEntries={resolvedProject.rsvpEntries}
          onSubmitRsvp={handlePublicRsvpEntry}
        />
      </main>
    </div>
  );
};
