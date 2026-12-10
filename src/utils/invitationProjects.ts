import { INVITATION_TEMPLATES } from '../data/templates';
import { normalizePaymentMethodId } from '../components/PaymentBrandLogos';
import {
  InvitationFormData,
  InvitationProject,
  InvitationTemplate,
  WizardEventCategory,
} from '../types/invitation';
import {
  DEFAULT_BRIDE_COUPLE_FOCUS,
  DEFAULT_GROOM_COUPLE_FOCUS,
  DEFAULT_SOLO_FOCUS,
  parseGiftAccountsFromText,
  parseInvitationTargetMs,
  serializeGiftAccountsToText,
} from './countdown';
import {
  DEFAULT_YOUTUBE_MUSIC_URL,
  extractYouTubeVideoId,
  getYouTubeEmbedSrc,
  isDirectAudioUrl,
} from './ambientMusic';

const PROJECTS_STORAGE_PREFIX = 'me2project_invitations_';
const PUBLIC_INVITATIONS_STORAGE_KEY = 'me2project_public_invitations';

export const PUBLIC_INVITATION_BASE_URL = 'https://undanganby.vercel.app';

export const buildActiveInvitationUrl = (
  slug: string,
  guestName?: string
): string => {
  const cleanSlug =
    slugifyInvitationTitle(slug) || 'undangan-me2project';
  const params = new URLSearchParams();
  params.set('undangan', cleanSlug);
  const cleanGuest = (guestName || '').trim();
  if (cleanGuest) {
    params.set('to', cleanGuest);
  }
  return `${PUBLIC_INVITATION_BASE_URL}/?${params.toString()}`;
};

export const buildWhatsAppInvitationMessage = ({
  title,
  eventDate,
  url,
  guestName,
  isEn = false,
}: {
  title: string;
  eventDate?: string;
  url: string;
  guestName?: string;
  isEn?: boolean;
}): string => {
  const targetGuest = (guestName || '').trim() || (isEn ? 'Valued Guest' : 'Rere');
  const dateInfo = (eventDate || '').trim();
  if (isEn) {
    return `Dear *${targetGuest}*,\n\nWith warmest regards and gratitude, we cordially invite *${targetGuest}* to attend *"${title}"*${
      dateInfo ? ` on ${dateInfo}` : ''
    }.\n\nYour presence and warm wishes would truly mean the world to us.\n\nOpen the full digital invitation at the link below:\n${url}`;
  }
  return `Kepada Yth.\n*${targetGuest}*\n\nAssalamu'alaikum Wr. Wb.\nDengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang *${targetGuest}* untuk menghadiri acara *"${title}"*${
    dateInfo ? ` pada ${dateInfo}` : ''
  }.\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.\n\nSilakan buka undangan digital lengkap melalui tautan di bawah ini:\n${url}`;
};

export const buildWhatsAppShareHref = (message: string): string =>
  `https://wa.me/?text=${encodeURIComponent(message)}`;

export const WIZARD_EVENT_CATEGORIES: WizardEventCategory[] = [
  'Pernikahan Umum',
  "Pernikahan Syar'i",
  'Khitanan',
  'Aqiqah',
  'Ulang Tahun',
  'Tunangan',
  'Wisuda / Syukuran',
  'Acara Lainnya',
];

export const slugifyInvitationTitle = (input: string): string => {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
};

export const generateInvitationCode = (): string => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  const tailDigits = Math.floor(100 + Math.random() * 900);
  return `M2P-${randomDigits}-${tailDigits}`;
};

export interface BracketToken {
  type: 'text' | 'copy';
  value: string;
}

export const parseBracketCopyTokens = (raw: string): BracketToken[] => {
  if (!raw) return [];
  const tokens: BracketToken[] = [];
  const regex = /\[([^\]]+)\]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: raw.slice(lastIndex, match.index) });
    }
    tokens.push({ type: 'copy', value: match[1].trim() });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    tokens.push({ type: 'text', value: raw.slice(lastIndex) });
  }

  return tokens;
};

export const mapTemplateCategoryToWizardCategory = (
  template: InvitationTemplate
): WizardEventCategory => {
  if (template.categoryGroup === 'wedding' || template.category === 'Pernikahan') {
    return 'Pernikahan Umum';
  }
  if (template.category === 'Ulang Tahun') return 'Ulang Tahun';
  if (template.id === 'nusantara-sakral') return 'Khitanan';
  if (template.category === 'Acara Keluarga') return 'Wisuda / Syukuran';
  return 'Acara Lainnya';
};

const toIsoDateString = (dateText?: string, isoFallback = '2026-12-31'): string => {
  if (!dateText) return isoFallback;
  const ms = parseInvitationTargetMs(dateText, '08:00');
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const WEDDING_DEFAULT_COVER_IMAGES = new Set([
  '/assets/aistudio/image_59a34fff.png',
  '/assets/aistudio/image_0388bb28.png',
  '/assets/aistudio/image_a52ad91e.png',
  '/assets/aistudio/image_6b79681c.png',
  '/assets/aistudio/image_ef6f3ece.png',
  '/assets/aistudio/brown_couple_studio.jpg',
  '/assets/aistudio/javanese_couple_black.jpg',
  '/assets/aistudio/zaitun_sage_cover.jpg',
  '/assets/aistudio/monochrome_swans_lake.jpg',
  '/assets/aistudio/porcelain_blue_portrait_1795278767474.jpg',
]);

const KHITANAN_DEFAULT_COVER =
  '/assets/aistudio/islamic_adat_lantern_1794875056048.jpg';
const KHITANAN_DEFAULT_GALLERY = [
  '/assets/aistudio/islamic_adat_lantern_1794875056048.jpg',
  '/assets/aistudio/family_garden_gathering_1794875056407.jpg',
];

export const applyCategoryPresetToProject = (
  prev: InvitationProject,
  nextCategory: WizardEventCategory,
  slugManuallyEdited: boolean
): InvitationProject => {
  const isNextKhitanan = nextCategory === 'Khitanan';
  const isNextWedding =
    nextCategory === 'Pernikahan Umum' ||
    nextCategory === "Pernikahan Syar'i" ||
    nextCategory === 'Tunangan';
  const matchedTemplate =
    INVITATION_TEMPLATES.find((t) => t.id === prev.templateId) ||
    INVITATION_TEMPLATES[0];

  if (isNextKhitanan) {
    const looksWeddingTitle =
      /pernikahan|wedding|tunangan|cantika|akbar/i.test(prev.title) ||
      !prev.title.trim();
    const nextTitle = looksWeddingTitle
      ? 'Walimatul Khitan Ananda Rayyan Al-Fatih'
      : prev.title;
    const isWeddingBride =
      /cantika/i.test(prev.content.bride.fullName) ||
      !prev.content.bride.fullName.trim();
    const currentOpening = prev.content.openingPhotoUrl || '';
    const shouldSwapCover =
      !currentOpening ||
      (!currentOpening.startsWith('blob:') &&
        WEDDING_DEFAULT_COVER_IMAGES.has(currentOpening));
    const currentGallery = prev.content.galleryPhotos || [];
    const hasCustomGallery = currentGallery.some((u) => u.startsWith('blob:'));

    return {
      ...prev,
      wizardCategory: nextCategory,
      title: nextTitle,
      slug: slugManuallyEdited
        ? prev.slug
        : slugifyInvitationTitle(nextTitle) || prev.slug,
      content: {
        ...prev.content,
        greetingTitle: 'Assalamualaikum Wr. Wb.',
        openingText:
          'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara tasyakuran khitanan putra kami tercinta.',
        swapCouplePosition: false,
        bride: isWeddingBride
          ? {
              photoUrl: '',
              photoFocus: DEFAULT_SOLO_FOCUS,
              nickname: 'Rayyan',
              fullName: 'Ananda Muhammad Rayyan Al-Fatih',
              parentsInfo: 'Putra dari Bpk. Hendro Wijaya & Ibu Kartika Sari',
              socialHandle: '',
            }
          : prev.content.bride,
        mainEvent: {
          ...prev.content.mainEvent,
          title:
            /akad|pemberkatan/i.test(prev.content.mainEvent.title) ||
            !prev.content.mainEvent.title.trim()
              ? 'Walimatul Khitan'
              : prev.content.mainEvent.title,
        },
        celebrationEvent: {
          ...prev.content.celebrationEvent,
          title:
            /resepsi/i.test(prev.content.celebrationEvent.title) ||
            !prev.content.celebrationEvent.title.trim()
              ? 'Ramah Tamah & Tasyakuran'
              : prev.content.celebrationEvent.title,
        },
        openingPhotoUrl: shouldSwapCover ? KHITANAN_DEFAULT_COVER : currentOpening,
        closingPhotoUrl:
          prev.content.closingPhotoUrl &&
          !prev.content.closingPhotoUrl.startsWith('blob:') &&
          WEDDING_DEFAULT_COVER_IMAGES.has(prev.content.closingPhotoUrl)
            ? ''
            : prev.content.closingPhotoUrl,
        galleryPhotos: hasCustomGallery ? currentGallery : KHITANAN_DEFAULT_GALLERY,
        additionalNotes: '',
      },
    };
  }

  if (isNextWedding && prev.wizardCategory === 'Khitanan') {
    const d = matchedTemplate.defaultData;
    const brideFull = d.brideName || 'Cantika Dewi';
    const groomFull = d.groomName || 'Akbar Pratama';
    const weddingTitle = `Pernikahan ${brideFull.split(',')[0].split(' ')[0]} & ${groomFull.split(',')[0].split(' ')[0]}`;
    const isKhitanTitle = /khitan|rayyan/i.test(prev.title);
    const nextTitle = isKhitanTitle ? weddingTitle : prev.title;
    const currentOpening = prev.content.openingPhotoUrl || '';
    const isKhitanCover =
      currentOpening === KHITANAN_DEFAULT_COVER || !currentOpening;

    return {
      ...prev,
      wizardCategory: nextCategory,
      title: nextTitle,
      slug: slugManuallyEdited
        ? prev.slug
        : slugifyInvitationTitle(nextTitle) || prev.slug,
      content: {
        ...prev.content,
        greetingTitle:
          nextCategory === "Pernikahan Syar'i"
            ? 'Assalamualaikum Wr. Wb.'
            : 'Assalamualaikum Wr. Wb. / Salam Sejahtera',
        openingText:
          d.openingQuote ||
          'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri hari bahagia kami.',
        bride: /rayyan/i.test(prev.content.bride.fullName)
          ? {
              photoUrl: d.bridePhotoUrl || '',
              photoFocus: d.bridePhotoFocus || DEFAULT_BRIDE_COUPLE_FOCUS,
              nickname: brideFull.split(',')[0].split(' ')[0] || 'Cantika',
              fullName: brideFull,
              parentsInfo:
                d.brideParents ||
                'Putri dari Bpk. H. Kusuma & Ibu Hj. Rahmawati',
              socialHandle: d.brideSocial || '',
            }
          : prev.content.bride,
        groom: !prev.content.groom.fullName.trim()
          ? {
              photoUrl: d.groomPhotoUrl || '',
              photoFocus: d.groomPhotoFocus || DEFAULT_GROOM_COUPLE_FOCUS,
              nickname: groomFull.split(',')[0].split(' ')[0] || 'Akbar',
              fullName: groomFull,
              parentsInfo:
                d.groomParents ||
                'Putra dari Bpk. H. Darmawan & Ibu Siti Aminah',
              socialHandle: d.groomSocial || '',
            }
          : prev.content.groom,
        mainEvent: {
          ...prev.content.mainEvent,
          title: /khitan/i.test(prev.content.mainEvent.title)
            ? 'Akad Nikah / Pemberkatan'
            : prev.content.mainEvent.title,
        },
        celebrationEvent: {
          ...prev.content.celebrationEvent,
          title: /tasyakuran/i.test(prev.content.celebrationEvent.title)
            ? 'Resepsi Pernikahan'
            : prev.content.celebrationEvent.title,
        },
        openingPhotoUrl: isKhitanCover
          ? d.photoUrl || matchedTemplate.defaultImage
          : currentOpening,
        closingPhotoUrl:
          prev.content.closingPhotoUrl || d.closingPhotoUrl || '',
        galleryPhotos:
          (prev.content.galleryPhotos || []).some((u) => u.startsWith('blob:'))
            ? prev.content.galleryPhotos
            : d.galleryPhotos,
      },
    };
  }

  return {
    ...prev,
    wizardCategory: nextCategory,
  };
};

export const createInitialProjectFromTemplate = (
  template: InvitationTemplate,
  wizardCategory?: WizardEventCategory
): InvitationProject => {
  const resolvedCategory =
    wizardCategory ?? mapTemplateCategoryToWizardCategory(template);
  const d = template.defaultData;

  const isKhitanan = resolvedCategory === 'Khitanan';
  const isWedding =
    !isKhitanan &&
    (resolvedCategory === 'Pernikahan Umum' ||
      resolvedCategory === "Pernikahan Syar'i" ||
      resolvedCategory === 'Tunangan' ||
      template.categoryGroup === 'wedding');

  const brideFull = isKhitanan
    ? 'Ananda Muhammad Rayyan Al-Fatih'
    : d.brideName ||
      (isWedding ? 'Cantika Dewi, S.E.' : d.hostOrHonoree || 'Cantika Dewi');
  const groomFull = isKhitanan
    ? ''
    : d.groomName || (isWedding ? 'Akbar Pratama, S.T.' : 'Keluarga Besar');

  const defaultTitle = isKhitanan
    ? 'Walimatul Khitan Ananda Rayyan Al-Fatih'
    : isWedding
    ? `Pernikahan ${brideFull.split(',')[0].split(' ')[0]} & ${groomFull.split(',')[0].split(' ')[0]}`
    : d.eventTitle || `${resolvedCategory} ${d.hostOrHonoree || 'Keluarga'}`;

  const now = new Date();
  const formattedCreated = now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const initialGiftList =
    d.giftAccounts && d.giftAccounts.length > 0
      ? d.giftAccounts
      : d.bankAccountLine || d.danaNumber
      ? parseGiftAccountsFromText(
          `${d.danaNumber ? `DANA a.n. ${brideFull.split(',')[0]} [${d.danaNumber}]\n` : ''}${d.bankAccountLine || ''}`
        )
      : [
          {
            id: 'default-gift-1',
            provider: 'Bank BRI',
            accountNumber: '3719 0100 2889 509',
            accountHolder: isKhitanan
              ? 'Hendro Wijaya'
              : groomFull.split(',')[0] || 'Akbar Pratama',
          },
        ];

  const serializedGiftText = serializeGiftAccountsToText(initialGiftList);
  const resolvedIsoStart =
    d.eventStartDate || toIsoDateString(d.akadDate || d.eventDate, '2026-12-31');

  const khitanOpeningPhoto =
    template.categoryGroup !== 'wedding' && d.photoUrl
      ? d.photoUrl
      : KHITANAN_DEFAULT_COVER;

  return {
    id: `inv-${Date.now()}`,
    code: generateInvitationCode(),
    title: defaultTitle,
    slug: slugifyInvitationTitle(defaultTitle) || 'undangan-me2project',
    wizardCategory: resolvedCategory,
    templateId: template.id,
    status: 'Draf',
    paymentStatus: 'Belum Dibayar',
    paymentMethod: 'bri',
    isPrivate: true,
    createdAt: formattedCreated,
    viewsCount: 1,
    content: {
      greetingTitle:
        resolvedCategory === "Pernikahan Syar'i" ||
        resolvedCategory === 'Khitanan' ||
        resolvedCategory === 'Aqiqah'
          ? 'Assalamualaikum Wr. Wb.'
          : 'Assalamualaikum Wr. Wb. / Salam Sejahtera',
      openingText: isKhitanan
        ? 'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara tasyakuran khitanan putra kami tercinta.'
        : d.openingQuote ||
          'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara istimewa kami.',
      swapCouplePosition: false,
      scheduleDisplayMode: d.scheduleDisplayMode || 'combined',
      bride: {
        photoUrl: isKhitanan ? '' : d.bridePhotoUrl || '',
        photoFocus: isKhitanan
          ? DEFAULT_SOLO_FOCUS
          : d.bridePhotoFocus || DEFAULT_BRIDE_COUPLE_FOCUS,
        nickname: isKhitanan
          ? 'Rayyan'
          : brideFull.split(',')[0].split(' ')[0] || 'Cantika',
        fullName: brideFull,
        parentsInfo: isKhitanan
          ? 'Putra dari Bpk. Hendro Wijaya & Ibu Kartika Sari'
          : d.brideParents ||
            (isWedding
              ? 'Putri dari Bpk. H. Kusuma & Ibu Hj. Rahmawati'
              : d.greetingOrRundown || 'Putri dari Bpk. Hendro & Ibu Kartika'),
        socialHandle: isKhitanan ? '' : d.brideSocial || '',
      },
      groom: {
        photoUrl: isKhitanan ? '' : d.groomPhotoUrl || '',
        photoFocus: isKhitanan
          ? DEFAULT_SOLO_FOCUS
          : d.groomPhotoFocus || DEFAULT_GROOM_COUPLE_FOCUS,
        nickname: isKhitanan
          ? ''
          : groomFull.split(',')[0].split(' ')[0] || 'Akbar',
        fullName: groomFull,
        parentsInfo: isKhitanan
          ? ''
          : d.groomParents || 'Putra dari Bpk. H. Darmawan & Ibu Siti Aminah',
        socialHandle: isKhitanan ? '' : d.groomSocial || '',
      },
      mainEvent: {
        title: isKhitanan
          ? 'Walimatul Khitan'
          : isWedding
          ? 'Akad Nikah / Pemberkatan'
          : 'Acara Utama',
        dayDate: d.akadDate || d.eventDate || 'Kamis, 31 Desember 2026',
        time: d.akadTime || d.eventTime || '08.00 – 10.00 WIB',
        venueName: d.venueName || 'Pendopo Agung Dharmawangsa',
        fullAddress:
          d.venueAddress || 'Jl. Dharmawangsa Raya No. 28, Jakarta Selatan',
      },
      celebrationEvent: {
        title: isKhitanan
          ? 'Ramah Tamah & Tasyakuran'
          : isWedding
          ? 'Resepsi Pernikahan'
          : 'Ramah Tamah & Jamuan',
        dayDate: d.receptionDate || d.eventDate || 'Kamis, 31 Desember 2026',
        time: d.receptionTime || d.eventTime || '11.00 – 14.00 WIB',
        venueName:
          d.receptionVenueName || d.venueName || 'Pendopo Agung Dharmawangsa',
        fullAddress:
          d.receptionVenueAddress ||
          d.venueAddress ||
          'Jl. Dharmawangsa Raya No. 28, Jakarta Selatan',
      },
      mapsLink: d.mapsLink || 'https://maps.google.com/?q=Jakarta+Selatan',
      latitude: '-6.2615',
      longitude: '106.8106',
      closingText:
        'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu. Terima kasih.',
      angpaoNote:
        'Doa restu Anda adalah hadiah terindah. Bila ingin mengirimkan tanda kasih secara digital, silakan gunakan rekening berikut:',
      angpaoAccounts: serializedGiftText,
      giftAccountsList: initialGiftList,
      giftNote: '',
      giftAddress: '',
      giftWhatsapp: d.giftWhatsapp || '6281234567890',
      openingPhotoUrl: isKhitanan
        ? khitanOpeningPhoto
        : d.photoUrl || template.defaultImage,
      closingPhotoUrl: isKhitanan ? '' : d.closingPhotoUrl || '',
      galleryPhotos: isKhitanan ? KHITANAN_DEFAULT_GALLERY : d.galleryPhotos,
      additionalNotes: '',
    },
    settings: {
      eventStartDate: resolvedIsoStart,
      eventStartTime: '08:00',
      eventEndDate: resolvedIsoStart,
      eventEndTime: '14:00',
      backsoundUrl: d.customMusicUrl ?? DEFAULT_YOUTUBE_MUSIC_URL,
      backsoundPresetIndex: d.musicTrackIndex ?? 0,
      backsoundEnabled: true,
      language: 'Indonesia',
    },
    rsvpEntries: [
      {
        id: 'sample-rsvp-1',
        guestName: 'Hendra Wijaya & Keluarga',
        status: 'Hadir',
        guestCount: 2,
        message: isKhitanan
          ? 'Selamat atas khitanan ananda tercinta, semoga menjadi anak sholeh yang berbakti kepada orang tua.'
          : 'Selamat menempuh hidup baru! InsyaAllah kami hadir mendoakan keberkahan acara.',
        submittedAt: 'Hari ini, 09.15',
      },
      {
        id: 'sample-rsvp-2',
        guestName: 'Nadia Larasati',
        status: 'Hadir',
        guestCount: 1,
        message: 'Bahagia sekali mendengar kabar ini, semoga lancar sampai hari-H.',
        submittedAt: 'Kemarin',
      },
    ],
    guestbookNames: [
      'Hendra Wijaya & Keluarga',
      'Nadia Larasati',
      'Bapak Agus Salim',
      'Ibu Dewi Anggraini',
    ],
  };
};

export const projectToFormData = (
  project: InvitationProject,
  guestNameOverride?: string
): InvitationFormData => {
  const firstPerson = project.content.swapCouplePosition
    ? project.content.bride
    : project.content.groom;
  const secondPerson = project.content.swapCouplePosition
    ? project.content.groom
    : project.content.bride;

  const resolvedGiftAccounts =
    project.content.giftAccountsList !== undefined
      ? project.content.giftAccountsList
      : parseGiftAccountsFromText(project.content.angpaoAccounts);

  const accountLines = (project.content.angpaoAccounts || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const danaLine = accountLines.find((l) => /dana/i.test(l));
  const danaToken = danaLine?.match(/\[([^\]]+)\]/)?.[1];
  const bankLineRaw =
    accountLines.find((l) => !/dana/i.test(l)) || accountLines[0];

  const matchedTemplate = INVITATION_TEMPLATES.find(
    (t) => t.id === project.templateId
  );
  const resolvedOpeningPhoto =
    project.content.openingPhotoUrl !== undefined
      ? project.content.openingPhotoUrl
      : project.content.galleryPhotos?.find(Boolean) ||
        matchedTemplate?.defaultData.photoUrl ||
        matchedTemplate?.defaultImage ||
        '';
  const resolvedClosingPhoto =
    project.content.closingPhotoUrl !== undefined
      ? project.content.closingPhotoUrl
      : matchedTemplate?.defaultData.closingPhotoUrl || '';

  const isKhitanan = project.wizardCategory === 'Khitanan';

  return {
    groomName: isKhitanan ? '' : firstPerson.fullName,
    brideName: isKhitanan ? project.content.bride.fullName : secondPerson.fullName,
    groomParents: isKhitanan ? '' : firstPerson.parentsInfo,
    brideParents: isKhitanan
      ? project.content.bride.parentsInfo
      : secondPerson.parentsInfo,
    bridePhotoUrl: isKhitanan
      ? project.content.bride.photoUrl || ''
      : secondPerson.photoUrl || '',
    groomPhotoUrl: isKhitanan ? '' : firstPerson.photoUrl || '',
    bridePhotoFocus: isKhitanan
      ? project.content.bride.photoFocus
      : secondPerson.photoFocus,
    groomPhotoFocus: firstPerson.photoFocus,
    brideSocial: isKhitanan
      ? project.content.bride.socialHandle || ''
      : secondPerson.socialHandle || '',
    groomSocial: isKhitanan ? '' : firstPerson.socialHandle || '',
    scheduleDisplayMode: project.content.scheduleDisplayMode || 'combined',
    akadTime: project.content.mainEvent.time,
    receptionTime: project.content.celebrationEvent.time,
    akadDate: project.content.mainEvent.dayDate,
    receptionDate: project.content.celebrationEvent.dayDate,
    receptionVenueName: project.content.celebrationEvent.venueName,
    receptionVenueAddress: project.content.celebrationEvent.fullAddress,
    danaNumber: danaToken || '',
    bankAccountLine: bankLineRaw?.replace(/[\[\]]/g, '') || '',
    giftAccounts: resolvedGiftAccounts,
    giftAddress: '',
    giftWhatsapp: project.content.giftWhatsapp ?? '',
    closingPhotoUrl: resolvedClosingPhoto,
    galleryPhotos: project.content.galleryPhotos,
    eventStartDate: project.settings.eventStartDate,
    musicTrackIndex: project.settings.backsoundPresetIndex ?? 0,
    customMusicUrl: project.settings.backsoundUrl ?? DEFAULT_YOUTUBE_MUSIC_URL,
    eventTitle: project.title,
    hostOrHonoree: isKhitanan
      ? project.content.bride.fullName || project.content.bride.nickname
      : `${project.content.bride.nickname} & ${project.content.groom.nickname}`,
    eventTime: `${project.settings.eventStartTime || '08:00'} – ${
      project.settings.eventEndTime || '14:00'
    } WIB`,
    greetingOrRundown: `${project.content.greetingTitle} — ${project.content.bride.parentsInfo}`,
    organizerOrSpeaker: project.content.bride.fullName,
    speakerRoleOrTopic: project.wizardCategory,
    eventFormat: 'Offline',
    meetingLink: '',
    professionalDescription: '',
    guestName: guestNameOverride?.trim() || undefined,
    eventDate: project.content.mainEvent.dayDate,
    venueName: project.content.mainEvent.venueName,
    venueAddress: project.content.mainEvent.fullAddress,
    mapsLink: (project.content.mapsLink || '').trim(),
    openingQuote: project.content.openingText,
    photoUrl: resolvedOpeningPhoto,
  };
};

export const loadUserProjects = (userEmail: string): InvitationProject[] => {
  const key = `${PROJECTS_STORAGE_PREFIX}${userEmail.toLowerCase()}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as InvitationProject[];
      if (Array.isArray(parsed)) {
        return parsed.map((item) => {
          const resolvedPaymentStatus =
            item.paymentStatus ??
            (item.status === 'Aktif' ? 'Lunas' : 'Belum Dibayar');
          return {
            ...item,
            paymentMethod: normalizePaymentMethodId(item.paymentMethod),
            paymentStatus: resolvedPaymentStatus,
            isPrivate:
              typeof item.isPrivate === 'boolean'
                ? item.isPrivate
                : resolvedPaymentStatus !== 'Lunas',
          };
        });
      }
    }
  } catch {
    // Fallback to clean empty list
  }

  return [];
};

export const syncPublicInvitationsIndex = (
  projects: InvitationProject[]
): void => {
  try {
    const raw = window.localStorage.getItem(PUBLIC_INVITATIONS_STORAGE_KEY);
    const currentMap: Record<string, InvitationProject> = raw
      ? (JSON.parse(raw) as Record<string, InvitationProject>)
      : {};
    for (const proj of projects) {
      if (proj.slug) {
        currentMap[proj.slug] = proj;
      }
    }
    window.localStorage.setItem(
      PUBLIC_INVITATIONS_STORAGE_KEY,
      JSON.stringify(currentMap)
    );
  } catch {
    // Safe fallback if localStorage quota exceeded
  }

  if (typeof fetch !== 'undefined') {
    for (const proj of projects) {
      if (!proj.slug) continue;
      if (proj.paymentStatus === 'Lunas' && !proj.isPrivate && proj.paymentProofVerified) {
        const { paymentProofImage: _omitProof, ...lightweight } = proj;
        void fetch('/api/public-invitations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lightweight),
        }).catch(() => {});
      }
    }
  }
};

export const findPublicInvitationBySlug = (
  slug: string
): InvitationProject | null => {
  const normalizedSlug = slugifyInvitationTitle(slug) || slug.trim().toLowerCase();
  if (!normalizedSlug || typeof window === 'undefined') return null;

  try {
    const rawIndex = window.localStorage.getItem(PUBLIC_INVITATIONS_STORAGE_KEY);
    if (rawIndex) {
      const map = JSON.parse(rawIndex) as Record<string, InvitationProject>;
      if (map[normalizedSlug]) return map[normalizedSlug];
    }

    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PROJECTS_STORAGE_PREFIX)) {
        const rawList = window.localStorage.getItem(k);
        if (!rawList) continue;
        const parsed = JSON.parse(rawList) as InvitationProject[];
        if (Array.isArray(parsed)) {
          const found = parsed.find((p) => p.slug === normalizedSlug);
          if (found) return found;
        }
      }
    }
  } catch {
    return null;
  }
  return null;
};

export const addRsvpToPublicInvitation = (
  slug: string,
  entry: {
    id: string;
    guestName: string;
    status: 'Hadir' | 'Berhalangan';
    guestCount: number;
    message: string;
    submittedAt: string;
  }
): InvitationProject | null => {
  const normalizedSlug = slugifyInvitationTitle(slug) || slug.trim().toLowerCase();
  if (!normalizedSlug || typeof window === 'undefined') return null;
  let updated: InvitationProject | null = null;
  try {
    const rawIndex = window.localStorage.getItem(PUBLIC_INVITATIONS_STORAGE_KEY);
    if (rawIndex) {
      const map = JSON.parse(rawIndex) as Record<string, InvitationProject>;
      if (map[normalizedSlug]) {
        const target = map[normalizedSlug];
        updated = {
          ...target,
          rsvpEntries: [entry, ...target.rsvpEntries],
          guestbookNames: target.guestbookNames.includes(entry.guestName)
            ? target.guestbookNames
            : [entry.guestName, ...target.guestbookNames],
        };
        map[normalizedSlug] = updated;
        window.localStorage.setItem(
          PUBLIC_INVITATIONS_STORAGE_KEY,
          JSON.stringify(map)
        );
      }
    }

    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PROJECTS_STORAGE_PREFIX)) {
        const rawList = window.localStorage.getItem(k);
        if (!rawList) continue;
        const parsed = JSON.parse(rawList) as InvitationProject[];
        if (Array.isArray(parsed) && parsed.some((p) => p.slug === normalizedSlug)) {
          const nextList = parsed.map((p) =>
            p.slug === normalizedSlug
              ? {
                  ...p,
                  rsvpEntries: [entry, ...p.rsvpEntries],
                  guestbookNames: p.guestbookNames.includes(entry.guestName)
                    ? p.guestbookNames
                    : [entry.guestName, ...p.guestbookNames],
                }
              : p
          );
          window.localStorage.setItem(k, JSON.stringify(nextList));
          if (!updated) {
            updated = nextList.find((p) => p.slug === normalizedSlug) || null;
          }
        }
      }
    }
  } catch {
    // Safe fallback
  }
  return updated;
};

export const saveUserProjects = (
  userEmail: string,
  projects: InvitationProject[]
): void => {
  const key = `${PROJECTS_STORAGE_PREFIX}${userEmail.toLowerCase()}`;
  try {
    window.localStorage.setItem(key, JSON.stringify(projects));
  } catch {
    // Safe fallback if localStorage quota exceeded
  }
  syncPublicInvitationsIndex(projects);
};

const inlineImageToDataUri = async (url?: string): Promise<string> => {
  if (!url || !url.trim()) return '';
  if (url.startsWith('data:')) return url;
  try {
    const resolvedUrl =
      url.startsWith('/') && typeof window !== 'undefined'
        ? `${window.location.origin}${url}`
        : url;
    const response = await fetch(resolvedUrl);
    if (!response.ok) return url;
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
};

export const downloadInvitationHtml = async (
  project: InvitationProject,
  templateName: string
): Promise<boolean> => {
  if (project.paymentStatus !== 'Lunas' || project.isPrivate) {
    return false;
  }

  const escapeHtml = (val: string) =>
    (val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const template =
    INVITATION_TEMPLATES.find((t) => t.id === project.templateId) ||
    INVITATION_TEMPLATES[0];
  const palette = template.floralPalette || {
    primaryHex: template.accentHex || '#2E4978',
    primaryDeepHex: '#1D335B',
    petalMidHex: '#5072A7',
    petalLightHex: '#A2B8DC',
    leafHex: '#8EA39D',
    goldAccentHex: '#C7A96D',
    surfaceHex: template.surfaceHex || '#FCFCFA',
    footerHex: '#1D335B',
  };

  const isDarkTheme = Boolean(palette.isDarkSurface);
  const bgSurface = palette.surfaceHex || '#FCFCFA';
  const cardBg = palette.cardSurfaceHex || (isDarkTheme ? '#181818' : '#FFFFFF');
  const inkColor = palette.textPrimaryHex || (isDarkTheme ? '#F5F0E6' : '#1E293B');
  const mutedColor = palette.textSecondaryHex || (isDarkTheme ? '#D6CCB8' : '#475569');
  const primaryHex = palette.primaryHex || '#2E4978';
  const deepHex = palette.primaryDeepHex || primaryHex;
  const softHex = palette.petalLightHex || '#A2B8DC';
  const goldHex = palette.goldAccentHex || '#C7A96D';
  const borderColor = isDarkTheme ? 'rgba(212,175,55,0.28)' : `${primaryHex}26`;

  const isKhitanan = project.wizardCategory === 'Khitanan';
  const isEn = project.settings.language === 'English';

  const firstPerson = project.content.swapCouplePosition
    ? project.content.bride
    : project.content.groom;
  const secondPerson = project.content.swapCouplePosition
    ? project.content.groom
    : project.content.bride;

  const [
    openingPhotoSrc,
    closingPhotoSrc,
    bridePhotoSrc,
    groomPhotoSrc,
    floralBorderSrc,
    ...galleryInlined
  ] = await Promise.all([
    inlineImageToDataUri(project.content.openingPhotoUrl || template.defaultImage),
    inlineImageToDataUri(project.content.closingPhotoUrl || ''),
    inlineImageToDataUri(
      isKhitanan
        ? project.content.bride.photoUrl || project.content.openingPhotoUrl
        : secondPerson.photoUrl || project.content.openingPhotoUrl || template.defaultImage
    ),
    inlineImageToDataUri(
      isKhitanan
        ? ''
        : firstPerson.photoUrl || project.content.openingPhotoUrl || template.defaultImage
    ),
    inlineImageToDataUri(palette.floralBorderUrl || '/assets/aistudio/image_9d07e4c2.png'),
    ...(project.content.galleryPhotos || []).filter(Boolean).slice(0, 6).map(inlineImageToDataUri),
  ]);

  const targetMs = parseInvitationTargetMs(
    project.content.mainEvent.dayDate,
    project.settings.eventStartTime || project.content.mainEvent.time,
    project.settings.eventStartDate
  );

  const giftAccounts =
    project.content.giftAccountsList !== undefined
      ? project.content.giftAccountsList
      : parseGiftAccountsFromText(project.content.angpaoAccounts);

  const brideNick =
    (isKhitanan ? project.content.bride.nickname : secondPerson.nickname) ||
    (isKhitanan ? 'Rayyan' : 'Cantika');
  const groomNick = firstPerson.nickname || 'Akbar';
  const displayHeadline = isKhitanan
    ? project.content.bride.fullName || brideNick
    : `${brideNick} & ${groomNick}`;
  const monogramText = isKhitanan
    ? `${brideNick.charAt(0).toUpperCase()}`
    : `${brideNick.charAt(0).toUpperCase()} & ${groomNick.charAt(0).toUpperCase()}`;

  const showSeparateCelebration = false;

  const mapsUrl = (project.content.mapsLink || '').trim();
  const safeMapsUrl =
    mapsUrl && /^https?:\/\//i.test(mapsUrl) ? escapeHtml(mapsUrl) : '';

  const giftWaDigits = (project.content.giftWhatsapp || '').replace(/[^0-9]/g, '');
  const safeGiftWa = giftWaDigits ? `https://wa.me/${giftWaDigits}` : '';

  const borderArtworkHtml = isDarkTheme
    ? `<svg viewBox="0 0 360 72" style="width:100%;max-width:360px;height:64px;display:block;margin:0 auto" fill="none" aria-hidden="true">
        <path d="M16 14 H140 M220 14 H344" stroke="${escapeHtml(goldHex)}" stroke-opacity="0.55" stroke-width="1"/>
        <path d="M16 14 C16 40 24 54 40 64 M344 14 C344 40 336 54 320 64" stroke="${escapeHtml(goldHex)}" stroke-opacity="0.82" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M180 8 C190 20 198 30 202 42 C192 40 186 44 180 48 C174 44 168 40 158 42 C162 30 170 20 180 8 Z" stroke="${escapeHtml(goldHex)}" stroke-width="1.2" fill="${escapeHtml(goldHex)}" fill-opacity="0.16"/>
      </svg>`
    : floralBorderSrc
    ? `<div style="width:100%;max-height:130px;overflow:hidden;opacity:0.9;-webkit-mask-image:radial-gradient(ellipse 88% 82% at 50% 45%,#000 58%,transparent 100%);mask-image:radial-gradient(ellipse 88% 82% at 50% 45%,#000 58%,transparent 100%)"><img src="${floralBorderSrc}" alt="" style="width:100%;height:124px;object-fit:cover;mix-blend-mode:multiply;display:block"/></div>`
    : '';

  const serializedInitialRsvps = JSON.stringify(project.rsvpEntries || []).replace(/</g, '\\u003c');
  const resolvedExportMusicUrl =
    project.settings.backsoundUrl !== undefined
      ? project.settings.backsoundUrl.trim()
      : DEFAULT_YOUTUBE_MUSIC_URL;
  const exportYtId = extractYouTubeVideoId(resolvedExportMusicUrl);
  const serializedYoutubeEmbed = JSON.stringify(
    exportYtId ? getYouTubeEmbedSrc(exportYtId) : ''
  ).replace(/</g, '\\u003c');
  const serializedTrackUrl = JSON.stringify(
    isDirectAudioUrl(resolvedExportMusicUrl) ? resolvedExportMusicUrl : ''
  ).replace(/</g, '\\u003c');

  const html = `<!doctype html>
<html lang="${isEn ? 'en' : 'id'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(project.title)} · ${escapeHtml(templateName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: ${bgSurface};
      --card: ${cardBg};
      --ink: ${inkColor};
      --muted: ${mutedColor};
      --primary: ${primaryHex};
      --deep: ${deepHex};
      --soft: ${softHex};
      --gold: ${goldHex};
      --border: ${borderColor};
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      background: ${isDarkTheme ? '#0A0A0A' : '#EFECE6'};
      color: var(--ink);
      line-height: 1.65;
    }
    .page-shell {
      max-width: 520px;
      margin: 0 auto;
      background: var(--bg);
      min-height: 100vh;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.14);
      position: relative;
      overflow-x: hidden;
    }
    .section {
      padding: 28px 24px;
      text-align: center;
      border-bottom: 1px solid var(--border);
      position: relative;
    }
    .section:last-of-type { border-bottom: none; }
    .script {
      font-family: "Great Vibes", "Playfair Display", Georgia, serif;
      font-weight: 400;
      line-height: 1.2;
    }
    .serif { font-family: "Playfair Display", Georgia, serif; }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: ${isDarkTheme ? goldHex : primaryHex};
      margin: 0 0 8px;
    }
    .monogram {
      width: 68px;
      height: 68px;
      margin: 0 auto 14px;
      border-radius: 999px;
      border: 1.5px solid var(--gold);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: "Playfair Display", Georgia, serif;
      font-size: 20px;
      font-weight: 600;
      color: ${isDarkTheme ? goldHex : deepHex};
      background: ${isDarkTheme ? 'rgba(212,175,55,0.08)' : 'rgba(255,255,255,0.75)'};
    }
    .oval-frame {
      width: 210px;
      height: 270px;
      margin: 14px auto;
      border-radius: 999px;
      padding: 6px;
      border: 1.5px solid var(--gold);
      background: var(--card);
      overflow: hidden;
      box-shadow: 0 12px 28px rgba(15,23,42,0.12);
    }
    .oval-frame img {
      width: 100%;
      height: 100%;
      border-radius: 999px;
      object-fit: cover;
      object-position: center top;
      display: block;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 11px 22px;
      border-radius: 999px;
      border: none;
      background: ${isDarkTheme ? goldHex : primaryHex};
      color: ${isDarkTheme ? '#111111' : '#FFFFFF'};
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      transition: opacity 0.2s;
    }
    .btn:hover { opacity: 0.9; }
    .btn-outline {
      background: transparent;
      border: 1.25px solid ${isDarkTheme ? goldHex : primaryHex};
      color: ${isDarkTheme ? goldHex : deepHex};
    }
    .countdown-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-top: 16px;
    }
    .cd-box {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 10px 4px;
    }
    .cd-num {
      display: block;
      font-size: 20px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: ${isDarkTheme ? goldHex : deepHex};
    }
    .cd-lbl {
      display: block;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
    }
    .profiles-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 20px;
      margin-top: 16px;
    }
    .profile-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 20px 16px;
    }
    .profile-oval {
      width: 132px;
      height: 168px;
      margin: 0 auto 12px;
      border-radius: 999px;
      border: 1.5px solid var(--gold);
      overflow: hidden;
      background: var(--bg);
    }
    .profile-oval img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .arch-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 140px 140px 24px 24px;
      padding: 34px 20px 24px;
      margin-top: 14px;
    }
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-top: 16px;
    }
    .gallery-grid img {
      width: 100%;
      aspect-ratio: 3/4;
      object-fit: cover;
      object-position: top;
      border-radius: 12px;
      border: 1px solid var(--border);
      display: block;
    }
    .gift-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px;
      margin-top: 10px;
      text-align: left;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .rsvp-form {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px;
      text-align: left;
      margin-top: 14px;
    }
    .input {
      width: 100%;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--ink);
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 13px;
      font-family: inherit;
      margin-bottom: 10px;
    }
    .wish-item {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px;
      margin-top: 10px;
      text-align: left;
    }
    .music-fab {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 40;
      padding: 10px 16px;
      border-radius: 999px;
      background: ${isDarkTheme ? goldHex : deepHex};
      color: ${isDarkTheme ? '#111111' : '#FFFFFF'};
      border: none;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 10px 26px rgba(15,23,42,0.28);
    }
  </style>
</head>
<body>
  <main class="page-shell">
    <!-- 1. COVER -->
    <section class="section" style="padding-top:10px">
      ${borderArtworkHtml}
      <div class="monogram">${escapeHtml(monogramText)}</div>
      <p class="eyebrow">${escapeHtml(
        isKhitanan
          ? 'Walimatul Khitan'
          : isEn
          ? 'The Celebration Of'
          : project.wizardCategory
      )}</p>
      <h1 class="script" style="font-size:40px;margin:6px 0;color:${escapeHtml(
        isDarkTheme ? goldHex : deepHex
      )}">${escapeHtml(displayHeadline)}</h1>
      <p style="margin:0;font-size:13px;color:var(--muted)">${escapeHtml(
        project.content.mainEvent.dayDate
      )}</p>
      ${
        openingPhotoSrc
          ? `<div class="oval-frame"><img src="${openingPhotoSrc}" alt="${escapeHtml(
              displayHeadline
            )}" /></div>`
          : ''
      }
      <p style="font-size:12px;color:var(--muted);margin:10px 0 4px">${
        isEn ? 'Dear Honorable Guest,' : 'Kepada Yth. Bapak/Ibu/Saudara/i'
      }</p>
      <p id="guest-name-banner" style="font-size:15px;font-weight:700;margin:0 0 14px">${
        isEn ? 'Honored Guest' : 'Tamu Undangan'
      }</p>
      <a href="#opening-section" class="btn">${
        isEn ? 'Open Invitation' : 'Buka Undangan'
      }</a>

      <div class="countdown-grid" aria-live="polite">
        <div class="cd-box"><span id="cd-days" class="cd-num">00</span><span class="cd-lbl">${
          isEn ? 'Days' : 'Hari'
        }</span></div>
        <div class="cd-box"><span id="cd-hours" class="cd-num">00</span><span class="cd-lbl">${
          isEn ? 'Hours' : 'Jam'
        }</span></div>
        <div class="cd-box"><span id="cd-mins" class="cd-num">00</span><span class="cd-lbl">${
          isEn ? 'Mins' : 'Menit'
        }</span></div>
        <div class="cd-box"><span id="cd-secs" class="cd-num">00</span><span class="cd-lbl">${
          isEn ? 'Secs' : 'Detik'
        }</span></div>
      </div>
    </section>

    <!-- 2. SALAM & DOA PEMBUKA -->
    <section id="opening-section" class="section">
      <p class="eyebrow">${escapeHtml(project.content.greetingTitle)}</p>
      <p style="font-size:13px;color:var(--muted);margin:8px 0 0">${escapeHtml(
        project.content.openingText
      )}</p>
    </section>

    <!-- 3. PROFIL -->
    <section class="section">
      <p class="eyebrow">${
        isKhitanan
          ? 'Putra Tercinta'
          : isEn
          ? 'Profile'
          : 'Profil Mempelai / Tuan Rumah'
      }</p>
      <div class="profiles-grid">
        ${
          isKhitanan
            ? `<div class="profile-card">
                ${
                  bridePhotoSrc
                    ? `<div class="profile-oval"><img src="${bridePhotoSrc}" style="object-position:${
                        project.content.bride.photoFocus?.x ?? 50
                      }% ${
                        project.content.bride.photoFocus?.y ?? 20
                      }%" alt="${escapeHtml(
                        project.content.bride.fullName
                      )}" /></div>`
                    : ''
                }
                <h2 class="script" style="font-size:32px;margin:4px 0;color:${escapeHtml(
                  isDarkTheme ? goldHex : deepHex
                )}">${escapeHtml(project.content.bride.fullName)}</h2>
                <p style="font-size:12px;color:var(--muted);margin:4px 0 0">${escapeHtml(
                  project.content.bride.parentsInfo
                )}</p>
              </div>`
            : `<div class="profile-card">
                ${
                  groomPhotoSrc
                    ? `<div class="profile-oval"><img src="${groomPhotoSrc}" style="object-position:${
                        firstPerson.photoFocus?.x ?? 36
                      }% ${
                        firstPerson.photoFocus?.y ?? 28
                      }%" alt="${escapeHtml(firstPerson.fullName)}" /></div>`
                    : ''
                }
                <h2 class="script" style="font-size:30px;margin:4px 0;color:${escapeHtml(
                  isDarkTheme ? goldHex : deepHex
                )}">${escapeHtml(firstPerson.fullName)}</h2>
                <p style="font-size:12px;color:var(--muted);margin:4px 0 0">${escapeHtml(
                  firstPerson.parentsInfo
                )}</p>
              </div>
              <div class="profile-card">
                ${
                  bridePhotoSrc
                    ? `<div class="profile-oval"><img src="${bridePhotoSrc}" style="object-position:${
                        secondPerson.photoFocus?.x ?? 64
                      }% ${
                        secondPerson.photoFocus?.y ?? 28
                      }%" alt="${escapeHtml(secondPerson.fullName)}" /></div>`
                    : ''
                }
                <h2 class="script" style="font-size:30px;margin:4px 0;color:${escapeHtml(
                  isDarkTheme ? goldHex : deepHex
                )}">${escapeHtml(secondPerson.fullName)}</h2>
                <p style="font-size:12px;color:var(--muted);margin:4px 0 0">${escapeHtml(
                  secondPerson.parentsInfo
                )}</p>
              </div>`
        }
      </div>
    </section>

    <!-- 4. JADWAL & LOKASI -->
    <section class="section">
      <p class="eyebrow">${isEn ? 'Event Schedule' : 'Rangkaian Acara'}</p>
      <div class="arch-card">
        <h3 class="serif" style="font-size:20px;margin:0;color:${escapeHtml(
          isDarkTheme ? goldHex : deepHex
        )}">${escapeHtml(project.content.mainEvent.title)}</h3>
        <p style="font-size:13px;font-weight:700;margin:10px 0 2px">${escapeHtml(
          project.content.mainEvent.dayDate
        )}</p>
        <p style="font-size:12px;color:var(--muted);margin:0 0 12px">${escapeHtml(
          project.content.mainEvent.time
        )}</p>
        <p style="font-size:13px;font-weight:600;margin:0">${escapeHtml(
          project.content.mainEvent.venueName
        )}</p>
        <p style="font-size:12px;color:var(--muted);margin:4px 0 0">${escapeHtml(
          project.content.mainEvent.fullAddress
        )}</p>
        ${
          !showSeparateCelebration && project.content.celebrationEvent.title
            ? `<div style="margin-top:16px;padding-top:14px;border-top:1px dashed var(--border)">
                <h4 class="serif" style="font-size:17px;margin:0;color:${escapeHtml(
                  isDarkTheme ? goldHex : deepHex
                )}">${escapeHtml(project.content.celebrationEvent.title)}</h4>
                <p style="font-size:12px;color:var(--muted);margin:4px 0 0">${escapeHtml(
                  project.content.celebrationEvent.time
                )}</p>
              </div>`
            : ''
        }
      </div>
      ${
        showSeparateCelebration
          ? `<div class="arch-card">
              <h3 class="serif" style="font-size:20px;margin:0;color:${escapeHtml(
                isDarkTheme ? goldHex : deepHex
              )}">${escapeHtml(project.content.celebrationEvent.title)}</h3>
              <p style="font-size:13px;font-weight:700;margin:10px 0 2px">${escapeHtml(
                project.content.celebrationEvent.dayDate
              )}</p>
              <p style="font-size:12px;color:var(--muted);margin:0 0 12px">${escapeHtml(
                project.content.celebrationEvent.time
              )}</p>
              <p style="font-size:13px;font-weight:600;margin:0">${escapeHtml(
                project.content.celebrationEvent.venueName
              )}</p>
              <p style="font-size:12px;color:var(--muted);margin:4px 0 0">${escapeHtml(
                project.content.celebrationEvent.fullAddress
              )}</p>
            </div>`
          : ''
      }
      ${
        safeMapsUrl
          ? `<div style="margin-top:16px"><a href="${safeMapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${
              isEn ? 'Open Google Maps' : 'Lihat Lokasi (Google Maps)'
            }</a></div>`
          : ''
      }
    </section>

    <!-- 5. GALERI -->
    ${
      galleryInlined.length > 0
        ? `<section class="section">
            <p class="eyebrow">${isEn ? 'Gallery' : 'Galeri Momen'}</p>
            <div class="gallery-grid">
              ${galleryInlined
                .map((src) => `<img src="${src}" alt="" />`)
                .join('')}
            </div>
          </section>`
        : ''
    }

    <!-- 6. GIFTS -->
    ${
      giftAccounts.length > 0 || project.content.angpaoNote
        ? `<section class="section">
            <p class="eyebrow">${isEn ? 'Digital Gift' : 'Tanda Kasih / Gifts'}</p>
            ${
              project.content.angpaoNote
                ? `<p style="font-size:12px;color:var(--muted);margin:0 0 12px">${escapeHtml(
                    project.content.angpaoNote
                  )}</p>`
                : ''
            }
            ${giftAccounts
              .map(
                (acc) => `<div class="gift-card">
                  <div>
                    <div style="font-size:11px;font-weight:700;color:${escapeHtml(
                      isDarkTheme ? goldHex : primaryHex
                    )}">${escapeHtml(acc.provider)}</div>
                    <div style="font-family:monospace;font-size:14px;font-weight:700">${escapeHtml(
                      acc.accountNumber
                    )}</div>
                    <div style="font-size:11px;color:var(--muted)">a.n. ${escapeHtml(
                      acc.accountHolder
                    )}</div>
                  </div>
                  <button type="button" class="btn btn-outline" style="padding:7px 14px;font-size:11px" onclick="copyText('${escapeHtml(
                    acc.accountNumber
                  )}', this)">${isEn ? 'Copy' : 'Salin'}</button>
                </div>`
              )
              .join('')}
            ${
              safeGiftWa
                ? `<div style="margin-top:14px"><a href="${safeGiftWa}" target="_blank" rel="noopener noreferrer" class="btn">${
                    isEn ? 'Confirm via WhatsApp' : 'Konfirmasi Gift via WhatsApp'
                  }</a></div>`
                : ''
            }
          </section>`
        : ''
    }

    <!-- 7. RSVP & UCAPAN -->
    <section class="section">
      <p class="eyebrow">${
        isEn ? 'RSVP & Wishes' : 'Konfirmasi Kehadiran & Ucapan'
      }</p>
      <form id="rsvp-form" class="rsvp-form">
        <input id="rsvp-name" class="input" type="text" required placeholder="${
          isEn ? 'Your Full Name' : 'Nama Lengkap Anda'
        }" />
        <select id="rsvp-status" class="input">
          <option value="Hadir">${isEn ? 'Attending' : 'Hadir'}</option>
          <option value="Berhalangan">${
            isEn ? 'Unable to Attend' : 'Berhalangan'
          }</option>
        </select>
        <textarea id="rsvp-msg" class="input" rows="2" placeholder="${
          isEn ? 'Write your wishes...' : 'Tulis ucapan dan doa...'
        }"></textarea>
        <button type="submit" class="btn" style="width:100%">${
          isEn ? 'Send Wish' : 'Kirim Ucapan'
        }</button>
      </form>
      <div id="wish-list"></div>
    </section>

    <!-- 8. PENUTUP -->
    <section class="section">
      ${
        closingPhotoSrc
          ? `<div class="oval-frame" style="width:168px;height:210px"><img src="${closingPhotoSrc}" alt="" /></div>`
          : ''
      }
      <p style="font-size:13px;color:var(--muted);margin:10px 0">${escapeHtml(
        project.content.closingText
      )}</p>
      <h2 class="script" style="font-size:32px;margin:8px 0 0;color:${escapeHtml(
        isDarkTheme ? goldHex : deepHex
      )}">${escapeHtml(displayHeadline)}</h2>
      ${borderArtworkHtml}
    </section>
  </main>

  ${
    project.settings.backsoundEnabled
      ? `<button type="button" id="music-toggle" class="music-fab">🎵 ${
          isEn ? 'Play Music' : 'Putar Musik'
        }</button>`
      : ''
  }

  <script>
    (function () {
      var params = new URLSearchParams(window.location.search);
      var toGuest = params.get('to');
      if (toGuest) {
        var el = document.getElementById('guest-name-banner');
        if (el) el.textContent = toGuest;
      }

      var targetMs = ${targetMs};
      function updateCountdown() {
        var diff = Math.max(0, targetMs - Date.now());
        var d = Math.floor(diff / 86400000);
        var h = Math.floor((diff % 86400000) / 3600000);
        var m = Math.floor((diff % 3600000) / 60000);
        var s = Math.floor((diff % 60000) / 1000);
        document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
      }
      updateCountdown();
      setInterval(updateCountdown, 1000);

      window.copyText = function (val, btn) {
        if (navigator.clipboard) navigator.clipboard.writeText(val);
        var orig = btn.textContent;
        btn.textContent = '${isEn ? 'Copied' : 'Tersalin'}';
        setTimeout(function () { btn.textContent = orig; }, 1600);
      };

      var storageKey = 'rsvp_' + ${JSON.stringify(project.code)};
      var initialWishes = ${serializedInitialRsvps};
      var savedWishes = [];
      try {
        savedWishes = JSON.parse(localStorage.getItem(storageKey) || '[]');
      } catch (e) {}
      var allWishes = savedWishes.concat(initialWishes);

      function renderWishes() {
        var list = document.getElementById('wish-list');
        if (!list) return;
        list.innerHTML = allWishes.map(function (w) {
          var div = document.createElement('div');
          div.className = 'wish-item';
          var head = document.createElement('div');
          head.style.cssText = 'display:flex;justify-content:space-between;font-size:12px;font-weight:700';
          var nm = document.createElement('span');
          nm.textContent = w.guestName + ' (' + w.status + ')';
          var dt = document.createElement('span');
          dt.style.fontWeight = '400';
          dt.textContent = w.submittedAt || '';
          head.appendChild(nm);
          head.appendChild(dt);
          var msg = document.createElement('p');
          msg.style.cssText = 'margin:4px 0 0;font-size:12px;color:var(--muted)';
          msg.textContent = w.message || '';
          div.appendChild(head);
          div.appendChild(msg);
          return div.outerHTML;
        }).join('');
      }
      renderWishes();

      var form = document.getElementById('rsvp-form');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var nameInput = document.getElementById('rsvp-name');
          var statusInput = document.getElementById('rsvp-status');
          var msgInput = document.getElementById('rsvp-msg');
          if (!nameInput.value.trim()) return;
          var entry = {
            guestName: nameInput.value.trim(),
            status: statusInput.value,
            message: msgInput.value.trim() || '${
              isEn ? 'Best wishes!' : 'Turut berbahagia & mendoakan kelancaran.'
            }',
            submittedAt: '${isEn ? 'Just now' : 'Baru saja'}'
          };
          savedWishes.unshift(entry);
          allWishes = savedWishes.concat(initialWishes);
          try { localStorage.setItem(storageKey, JSON.stringify(savedWishes)); } catch (err) {}
          nameInput.value = '';
          msgInput.value = '';
          renderWishes();
        });
      }

      var youtubeEmbedUrl = ${serializedYoutubeEmbed};
      var customUrl = ${serializedTrackUrl};
      var musicBtn = document.getElementById('music-toggle');
      if (musicBtn) {
        var playing = false;
        var ytIframe = null;
        var audioEl = null;
        var ctx = null;
        var timer = null;
        var notes = [329.63, 392.0, 440.0, 523.25, 493.88, 392.0, 329.63, 293.66];
        var step = 0;

        function playTone() {
          if (!ctx) return;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = notes[step % notes.length];
          step++;
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.6);
        }

        musicBtn.addEventListener('click', function () {
          if (playing) {
            playing = false;
            if (ytIframe && ytIframe.parentNode) {
              ytIframe.parentNode.removeChild(ytIframe);
              ytIframe = null;
            }
            if (audioEl) audioEl.pause();
            if (timer) clearInterval(timer);
            musicBtn.textContent = '🎵 ${isEn ? 'Play Music' : 'Putar Musik'}';
            return;
          }
          playing = true;
          musicBtn.textContent = '⏸ ${isEn ? 'Pause Music' : 'Jeda Musik'}';
          if (youtubeEmbedUrl) {
            ytIframe = document.createElement('iframe');
            ytIframe.src = youtubeEmbedUrl;
            ytIframe.allow = 'autoplay; encrypted-media';
            ytIframe.style.cssText = 'position:fixed;right:0;bottom:0;width:200px;height:200px;clip-path:inset(100%);pointer-events:none;border:0;';
            document.body.appendChild(ytIframe);
          } else if (customUrl) {
            audioEl = new Audio(customUrl);
            audioEl.loop = true;
            audioEl.play().catch(function () {});
          } else {
            var AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
              if (!ctx) ctx = new AC();
              if (ctx.state === 'suspended') ctx.resume();
              playTone();
              timer = setInterval(playTone, 600);
            }
          }
        });
      }
    })();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `undangan-${project.slug || 'undangan'}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};
