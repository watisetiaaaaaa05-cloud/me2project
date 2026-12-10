import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  InvitationContentPayload,
  InvitationProject,
  InvitationSettingsPayload,
  PaymentMethodId,
  RsvpEntry,
  SediaOrder,
  SediaServiceId,
  WizardEventCategory,
} from '../types/invitation';
import { slugifyInvitationTitle } from '../utils/invitationProjects';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const VALID_CODE_REGEX = /^M2P-[0-9]{3}-[0-9]{3}$/;

const sanitizeDocId = (raw: string, prefix = 'item'): string => {
  const cleaned = (raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
  if (cleaned && SAFE_ID_REGEX.test(cleaned)) return cleaned;
  return `${prefix}-${Date.now()}`;
};

const sanitizeSlug = (raw: string): string => {
  const s = slugifyInvitationTitle(raw || 'undangan-me2project');
  return s && /^[a-z0-9-]+$/.test(s) ? s.slice(0, 64) : 'undangan-me2project';
};

const sanitizeMediaUrl = (url?: string): string => {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('blob:')) return '';
  if (trimmed.startsWith('data:') && trimmed.length > 90_000) return '';
  return trimmed.slice(0, 2000);
};

const sanitizeContentForCloud = (
  content: InvitationContentPayload
): InvitationContentPayload => {
  const safeGallery = (content.galleryPhotos || [])
    .map((u) => sanitizeMediaUrl(u))
    .filter(Boolean)
    .slice(0, 8);

  return {
    greetingTitle: (content.greetingTitle || '').slice(0, 200),
    openingText: (content.openingText || '').slice(0, 1200),
    swapCouplePosition: Boolean(content.swapCouplePosition),
    scheduleDisplayMode: content.scheduleDisplayMode || 'combined',
    bride: {
      photoUrl: sanitizeMediaUrl(content.bride?.photoUrl),
      photoFocus: content.bride?.photoFocus,
      nickname: (content.bride?.nickname || '').slice(0, 80),
      fullName: (content.bride?.fullName || '').slice(0, 140),
      parentsInfo: (content.bride?.parentsInfo || '').slice(0, 240),
      socialHandle: (content.bride?.socialHandle || '').slice(0, 100),
    },
    groom: {
      photoUrl: sanitizeMediaUrl(content.groom?.photoUrl),
      photoFocus: content.groom?.photoFocus,
      nickname: (content.groom?.nickname || '').slice(0, 80),
      fullName: (content.groom?.fullName || '').slice(0, 140),
      parentsInfo: (content.groom?.parentsInfo || '').slice(0, 240),
      socialHandle: (content.groom?.socialHandle || '').slice(0, 100),
    },
    mainEvent: {
      title: (content.mainEvent?.title || '').slice(0, 120),
      dayDate: (content.mainEvent?.dayDate || '').slice(0, 120),
      time: (content.mainEvent?.time || '').slice(0, 120),
      venueName: (content.mainEvent?.venueName || '').slice(0, 180),
      fullAddress: (content.mainEvent?.fullAddress || '').slice(0, 320),
    },
    celebrationEvent: {
      title: (content.celebrationEvent?.title || '').slice(0, 120),
      dayDate: (content.celebrationEvent?.dayDate || '').slice(0, 120),
      time: (content.celebrationEvent?.time || '').slice(0, 120),
      venueName: (content.celebrationEvent?.venueName || '').slice(0, 180),
      fullAddress: (content.celebrationEvent?.fullAddress || '').slice(0, 320),
    },
    mapsLink: (content.mapsLink || '').slice(0, 400),
    latitude: (content.latitude || '-6.2615').slice(0, 32),
    longitude: (content.longitude || '106.8106').slice(0, 32),
    closingText: (content.closingText || '').slice(0, 1000),
    angpaoNote: (content.angpaoNote || '').slice(0, 600),
    angpaoAccounts: (content.angpaoAccounts || '').slice(0, 800),
    giftAccountsList: (content.giftAccountsList || []).slice(0, 6).map((g) => ({
      id: sanitizeDocId(g.id, 'gift'),
      provider: (g.provider || '').slice(0, 60),
      accountNumber: (g.accountNumber || '').slice(0, 60),
      accountHolder: (g.accountHolder || '').slice(0, 100),
    })),
    giftNote: (content.giftNote || '').slice(0, 400),
    giftAddress: (content.giftAddress || '').slice(0, 300),
    giftWhatsapp: (content.giftWhatsapp || '').slice(0, 40),
    openingPhotoUrl: sanitizeMediaUrl(content.openingPhotoUrl),
    closingPhotoUrl: sanitizeMediaUrl(content.closingPhotoUrl),
    galleryPhotos: safeGallery,
    additionalNotes: (content.additionalNotes || '').slice(0, 500),
  };
};

const sanitizeSettingsForCloud = (
  settings: InvitationSettingsPayload
): InvitationSettingsPayload => ({
  eventStartDate: (settings.eventStartDate || '2026-12-31').slice(0, 32),
  eventStartTime: (settings.eventStartTime || '08:00').slice(0, 16),
  eventEndDate: (settings.eventEndDate || '2026-12-31').slice(0, 32),
  eventEndTime: (settings.eventEndTime || '14:00').slice(0, 16),
  backsoundUrl: (settings.backsoundUrl || '').slice(0, 300),
  backsoundPresetIndex: Math.max(
    0,
    Math.floor(Number(settings.backsoundPresetIndex) || 0)
  ),
  backsoundEnabled: Boolean(settings.backsoundEnabled),
  language: settings.language === 'English' ? 'English' : 'Indonesia',
});

export const hasVerifiedPaymentProof = (project: InvitationProject): boolean => {
  if (project.paymentProofVerified) return true;
  if (
    project.paymentProofImage &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(
      project.paymentProofImage.trim()
    )
  ) {
    return true;
  }
  return false;
};

const serializeInvitationFields = (project: InvitationProject) => {
  const safeCode = VALID_CODE_REGEX.test(project.code)
    ? project.code
    : 'M2P-100-100';
  const safeSlug = sanitizeSlug(project.slug || project.title);
  const safeTemplateId = sanitizeDocId(project.templateId, 'tpl');
  const verifiedProof = hasVerifiedPaymentProof(project);
  const isPaidPublic =
    project.paymentStatus === 'Lunas' && verifiedProof && !project.isPrivate;

  const guestbookNames = (project.guestbookNames || [])
    .filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
    .map((n) => n.trim().slice(0, 120))
    .slice(0, 50);

  const updatable: Record<string, unknown> = {
    title: (project.title || 'Undangan Digital me2project').trim().slice(0, 160),
    slug: safeSlug,
    wizardCategory: project.wizardCategory,
    templateId: safeTemplateId,
    status: isPaidPublic ? 'Aktif' : 'Draf',
    paymentStatus: isPaidPublic ? 'Lunas' : 'Belum Dibayar',
    isPrivate: !isPaidPublic,
    viewsCount: Math.max(0, Math.floor(Number(project.viewsCount) || 0)),
    content: sanitizeContentForCloud(project.content),
    settings: sanitizeSettingsForCloud(project.settings),
    guestbookNames,
  };

  if (project.paymentMethod) {
    updatable.paymentMethod = project.paymentMethod;
  }
  if (verifiedProof) {
    updatable.paymentProofVerified = true;
    updatable.paymentProofFileName = (
      project.paymentProofFileName || 'bukti-transfer.png'
    ).slice(0, 160);
  } else {
    updatable.paymentProofVerified = false;
  }
  if (isPaidPublic && project.paidAt) {
    updatable.paidAt = project.paidAt.slice(0, 64);
  }

  return { updatable, safeSlug, safeCode, isPaidPublic };
};

const docToInvitationProject = (
  data: Record<string, unknown>
): InvitationProject => {
  const paymentProofVerified = Boolean(data.paymentProofVerified);
  const paymentStatus =
    data.paymentStatus === 'Lunas' && paymentProofVerified
      ? 'Lunas'
      : 'Belum Dibayar';
  const isPrivate =
    typeof data.isPrivate === 'boolean'
      ? data.isPrivate
      : paymentStatus !== 'Lunas';

  return {
    id: String(data.id || ''),
    code: String(data.code || 'M2P-100-100'),
    title: String(data.title || 'Undangan Digital me2project'),
    slug: String(data.slug || 'undangan-me2project'),
    wizardCategory: (data.wizardCategory as WizardEventCategory) || 'Pernikahan Umum',
    templateId: String(data.templateId || 'anggrek-floral'),
    status: data.status === 'Aktif' && paymentStatus === 'Lunas' ? 'Aktif' : 'Draf',
    paymentStatus,
    paymentMethod: (data.paymentMethod as PaymentMethodId) || 'bri',
    paymentProofFileName:
      typeof data.paymentProofFileName === 'string'
        ? data.paymentProofFileName
        : undefined,
    paymentProofVerified,
    paidAt: typeof data.paidAt === 'string' ? data.paidAt : undefined,
    isPrivate,
    createdAt: String(data.createdAtLabel || ''),
    viewsCount: Number(data.viewsCount) || 0,
    content: data.content as InvitationContentPayload,
    settings: data.settings as InvitationSettingsPayload,
    rsvpEntries: [],
    guestbookNames: Array.isArray(data.guestbookNames)
      ? data.guestbookNames.map((g) => String(g))
      : [],
  };
};

export function subscribeUserInvitations(
  uid: string,
  onData: (projects: InvitationProject[]) => void
): () => void {
  const q = query(
    collection(db, 'invitations'),
    where('ownerUid', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    async (snapshot) => {
      const items = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const base = docToInvitationProject(
            docSnap.data() as Record<string, unknown>
          );
          try {
            const [privateRsvpSnap, publicRsvpSnap] = await Promise.all([
              getDocs(
                query(collection(db, 'invitations', base.id, 'rsvps'), limit(50))
              ),
              base.paymentStatus === 'Lunas' && !base.isPrivate
                ? getDocs(
                    query(
                      collection(db, 'publicInvitations', base.slug, 'rsvps'),
                      limit(50)
                    )
                  ).catch(() => null)
                : Promise.resolve(null),
            ]);
            const mergedMap = new Map<string, RsvpEntry>();
            const ingestDoc = (r: { id: string; data: () => Record<string, unknown> }) => {
              const rd = r.data();
              const id = String(rd.id || r.id);
              mergedMap.set(id, {
                id,
                guestName: String(rd.guestName || ''),
                status: rd.status === 'Berhalangan' ? 'Berhalangan' : 'Hadir',
                guestCount: Number(rd.guestCount) || 0,
                message: String(rd.message || ''),
                submittedAt: String(rd.submittedAt || ''),
              });
            };
            privateRsvpSnap.docs.forEach(ingestDoc);
            publicRsvpSnap?.docs.forEach(ingestDoc);
            base.rsvpEntries = Array.from(mergedMap.values());
          } catch {
            // Keep empty rsvps on subcollection fallback
          }
          return base;
        })
      );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'invitations');
    }
  );
}

export async function saveInvitationToFirestore(
  uid: string,
  project: InvitationProject
): Promise<void> {
  const safeId = sanitizeDocId(project.id, 'inv');
  const invRef = doc(db, 'invitations', safeId);
  const { updatable, safeSlug, safeCode, isPaidPublic } =
    serializeInvitationFields(project);

  try {
    const existingSnap = await getDoc(invRef);
    if (!existingSnap.exists()) {
      await setDoc(invRef, {
        ...updatable,
        id: safeId,
        ownerUid: uid,
        code: safeCode,
        createdAtLabel: (project.createdAt || '').slice(0, 64),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(invRef, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }

    // Sync sample or newly created RSVPs if subcollection is empty on create
    if (!existingSnap.exists() && project.rsvpEntries.length > 0) {
      await Promise.all(
        project.rsvpEntries.slice(0, 20).map((entry) =>
          saveInvitationRsvpDoc(safeId, entry)
        )
      );
    }

    // Sync public invitation snapshot only when paid & verified
    const pubRef = doc(db, 'publicInvitations', safeSlug);
    if (isPaidPublic) {
      const pubSnap = await getDoc(pubRef);
      const pubCommon = {
        code: safeCode,
        title: updatable.title,
        wizardCategory: updatable.wizardCategory,
        templateId: updatable.templateId,
        isPublic: true,
        createdAtLabel: (project.createdAt || '').slice(0, 64),
        content: updatable.content,
        settings: updatable.settings,
      };
      if (!pubSnap.exists()) {
        await setDoc(pubRef, {
          ...pubCommon,
          slug: safeSlug,
          invitationId: safeId,
          ownerUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (pubSnap.data()?.ownerUid === uid) {
        await updateDoc(pubRef, {
          ...pubCommon,
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      const pubSnap = await getDoc(pubRef);
      if (pubSnap.exists() && pubSnap.data()?.ownerUid === uid) {
        await deleteDoc(pubRef);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `invitations/${safeId}`);
  }
}

export async function deleteInvitationFromFirestore(
  invitationId: string,
  slug?: string
): Promise<void> {
  const safeId = sanitizeDocId(invitationId, 'inv');
  try {
    await deleteDoc(doc(db, 'invitations', safeId));
    if (slug) {
      const safeSlug = sanitizeSlug(slug);
      const pubRef = doc(db, 'publicInvitations', safeSlug);
      const pubSnap = await getDoc(pubRef);
      if (pubSnap.exists()) {
        await deleteDoc(pubRef);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `invitations/${safeId}`);
  }
}

export async function saveInvitationRsvpDoc(
  invitationId: string,
  entry: RsvpEntry
): Promise<void> {
  const safeInvId = sanitizeDocId(invitationId, 'inv');
  const safeRsvpId = sanitizeDocId(entry.id, 'rsvp');
  const path = `invitations/${safeInvId}/rsvps/${safeRsvpId}`;
  try {
    await setDoc(doc(db, 'invitations', safeInvId, 'rsvps', safeRsvpId), {
      id: safeRsvpId,
      invitationId: safeInvId,
      guestName: (entry.guestName || 'Tamu Undangan').trim().slice(0, 120),
      status: entry.status === 'Berhalangan' ? 'Berhalangan' : 'Hadir',
      guestCount: Math.min(
        50,
        Math.max(0, Math.floor(Number(entry.guestCount) || 0))
      ),
      message: (entry.message || '').trim().slice(0, 500),
      submittedAt: (entry.submittedAt || 'Baru saja').slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function savePublicRsvpToFirestore(
  slug: string,
  entry: RsvpEntry
): Promise<void> {
  const safeSlug = sanitizeSlug(slug);
  const safeRsvpId = sanitizeDocId(entry.id, 'rsvp');
  const path = `publicInvitations/${safeSlug}/rsvps/${safeRsvpId}`;
  try {
    await setDoc(doc(db, 'publicInvitations', safeSlug, 'rsvps', safeRsvpId), {
      id: safeRsvpId,
      invitationId: safeSlug,
      guestName: (entry.guestName || 'Tamu Undangan').trim().slice(0, 120),
      status: entry.status === 'Berhalangan' ? 'Berhalangan' : 'Hadir',
      guestCount: Math.min(
        50,
        Math.max(0, Math.floor(Number(entry.guestCount) || 0))
      ),
      message: (entry.message || '').trim().slice(0, 500),
      submittedAt: (entry.submittedAt || 'Baru saja').slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchPublicInvitationBySlug(
  slug: string
): Promise<InvitationProject | null> {
  const safeSlug = sanitizeSlug(slug);
  try {
    const pubSnap = await getDoc(doc(db, 'publicInvitations', safeSlug));
    if (!pubSnap.exists()) return null;
    const data = pubSnap.data();
    if (!data || data.isPublic !== true) return null;

    let rsvps: RsvpEntry[] = [];
    try {
      const rsvpSnap = await getDocs(
        query(collection(db, 'publicInvitations', safeSlug, 'rsvps'), limit(50))
      );
      rsvps = rsvpSnap.docs.map((d) => {
        const rd = d.data();
        return {
          id: String(rd.id || d.id),
          guestName: String(rd.guestName || ''),
          status: rd.status === 'Berhalangan' ? 'Berhalangan' : 'Hadir',
          guestCount: Number(rd.guestCount) || 1,
          message: String(rd.message || ''),
          submittedAt: String(rd.submittedAt || ''),
        };
      });
    } catch {
      rsvps = [];
    }

    return {
      id: String(data.invitationId || safeSlug),
      code: String(data.code || 'M2P-100-100'),
      title: String(data.title || 'Undangan Digital me2project'),
      slug: safeSlug,
      wizardCategory:
        (data.wizardCategory as WizardEventCategory) || 'Pernikahan Umum',
      templateId: String(data.templateId || 'anggrek-floral'),
      status: 'Aktif',
      paymentStatus: 'Lunas',
      paymentProofVerified: true,
      isPrivate: false,
      createdAt: String(data.createdAtLabel || ''),
      viewsCount: 1,
      content: data.content as InvitationContentPayload,
      settings: data.settings as InvitationSettingsPayload,
      rsvpEntries: rsvps,
      guestbookNames: rsvps.map((r) => r.guestName),
    };
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.GET,
      `publicInvitations/${safeSlug}`
    );
  }
}

export function subscribeUserSediaOrders(
  uid: string,
  onData: (orders: SediaOrder[]) => void
): () => void {
  const q = query(
    collection(db, 'sediaOrders'),
    where('ownerUid', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const orders: SediaOrder[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          code: String(d.code || 'SD-100000'),
          serviceId: d.serviceId as SediaServiceId,
          serviceTitle: String(d.serviceTitle || ''),
          selectedVariant: String(d.selectedVariant || ''),
          customerTitle: String(d.customerTitle || ''),
          notes: String(d.notes || ''),
          partnerBenefitsNote:
            typeof d.partnerBenefitsNote === 'string'
              ? d.partnerBenefitsNote
              : undefined,
          deliveryEmail: String(d.deliveryEmail || ''),
          priceLabel: String(d.priceLabel || ''),
          status:
            d.status === 'Lunas & Diproses'
              ? 'Lunas & Diproses'
              : 'Menunggu Pembayaran',
          paymentStatus: d.paymentStatus === 'Lunas' ? 'Lunas' : 'Belum Dibayar',
          paymentMethod: (d.paymentMethod as PaymentMethodId) || 'bri',
          paidAt: typeof d.paidAt === 'string' ? d.paidAt : undefined,
          createdAt: String(d.createdAtLabel || ''),
        };
      });
      onData(orders);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'sediaOrders');
    }
  );
}

export async function saveSediaOrderToFirestore(
  uid: string,
  order: SediaOrder
): Promise<void> {
  const safeId = sanitizeDocId(order.id, 'sedia');
  const safeCode = (order.code || 'SD-100000')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 32);
  const orderRef = doc(db, 'sediaOrders', safeId);

  const updatable: Record<string, unknown> = {
    selectedVariant: (order.selectedVariant || '-').slice(0, 200),
    customerTitle: (order.customerTitle || 'Pesanan me2project').slice(0, 160),
    notes: (order.notes || '').slice(0, 1000),
    deliveryEmail: (order.deliveryEmail || 'undanganbymy@gmail.com').slice(0, 180),
    status:
      order.status === 'Lunas & Diproses'
        ? 'Lunas & Diproses'
        : 'Menunggu Pembayaran',
    paymentStatus: order.paymentStatus === 'Lunas' ? 'Lunas' : 'Belum Dibayar',
  };
  if (order.partnerBenefitsNote) {
    updatable.partnerBenefitsNote = order.partnerBenefitsNote.slice(0, 400);
  }
  if (order.paymentMethod) {
    updatable.paymentMethod = order.paymentMethod.slice(0, 32);
  }
  if (order.paidAt) {
    updatable.paidAt = order.paidAt.slice(0, 64);
  }

  try {
    const snap = await getDoc(orderRef);
    if (!snap.exists()) {
      await setDoc(orderRef, {
        ...updatable,
        id: safeId,
        ownerUid: uid,
        code: safeCode,
        serviceId: order.serviceId.slice(0, 64),
        serviceTitle: order.serviceTitle.slice(0, 160),
        priceLabel: order.priceLabel.slice(0, 64),
        createdAtLabel: (order.createdAt || '').slice(0, 64),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(orderRef, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sediaOrders/${safeId}`);
  }
}

export async function deleteSediaOrderFromFirestore(
  orderId: string
): Promise<void> {
  const safeId = sanitizeDocId(orderId, 'sedia');
  try {
    await deleteDoc(doc(db, 'sediaOrders', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `sediaOrders/${safeId}`);
  }
}
