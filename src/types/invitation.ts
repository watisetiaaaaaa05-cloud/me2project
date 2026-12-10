export type SiteLanguage = 'id' | 'en';

export type NavTab =
  | 'home'
  | 'template'
  | 'tools'
  | 'artikel'
  | 'tentang'
  | 'contact';

export type AuthModalMode = 'login' | 'registrasi';

export interface UserSession {
  fullName: string;
  email: string;
}

export type TemplateCategory =
  | 'Pernikahan'
  | 'Ulang Tahun'
  | 'Acara Bisnis'
  | 'Acara Keluarga';

export type FilterCategory = 'Semua Kategori' | TemplateCategory;

export type StyleFilter = 'Semua Gaya' | 'Sedang Tren' | 'New';

export type CategoryGroup = 'wedding' | 'social' | 'professional';

export type TemplateThemeVariant =
  | 'anggrek-floral'
  | 'ivory-gold'
  | 'olive-sage-garden'
  | 'espresso-wax-seal'
  | 'monochrome-swan'
  | 'porcelain-blue-lace'
  | 'adat-jawa-modern'
  | 'charcoal-heritage'
  | 'soiree-champagne'
  | 'botanical-cream'
  | 'nusantara-brass'
  | 'courtyard-linen'
  | 'executive-navy'
  | 'akademika-clean'
  | 'korporat-onyx';

export interface FloralColorPalette {
  primaryHex: string;
  primaryDeepHex: string;
  petalMidHex: string;
  petalLightHex: string;
  leafHex: string;
  goldAccentHex: string;
  surfaceHex: string;
  footerHex: string;
  ornamentStyle?: 'anggrek-biru' | 'botanical-coklat' | 'jawa-hitam';
  floralBorderUrl?: string;
  isDarkSurface?: boolean;
  textPrimaryHex?: string;
  textSecondaryHex?: string;
  cardSurfaceHex?: string;
  buttonTextHex?: string;
}

export interface CouplePhotoFocus {
  x: number;
  y: number;
  zoom: number;
}

export interface GiftAccountItem {
  id: string;
  provider: string;
  accountNumber: string;
  accountHolder: string;
}

export interface InvitationFormData {
  // Wedding fields
  groomName: string;
  brideName: string;
  groomParents: string;
  brideParents: string;
  akadTime: string;
  receptionTime: string;
  bridePhotoUrl?: string;
  groomPhotoUrl?: string;
  bridePhotoFocus?: CouplePhotoFocus;
  groomPhotoFocus?: CouplePhotoFocus;
  brideSocial?: string;
  groomSocial?: string;
  scheduleDisplayMode?: 'separate' | 'combined';
  akadDate?: string;
  receptionDate?: string;
  receptionVenueName?: string;
  receptionVenueAddress?: string;
  danaNumber?: string;
  bankAccountLine?: string;
  giftAccounts?: GiftAccountItem[];
  giftAddress?: string;
  giftWhatsapp?: string;
  closingPhotoUrl?: string;
  galleryPhotos?: string[];
  eventStartDate?: string;
  musicTrackIndex?: number;
  customMusicUrl?: string;

  // Social (Birthday / Family) fields
  eventTitle: string;
  hostOrHonoree: string;
  eventTime: string;
  greetingOrRundown: string;

  // Professional (Business / Seminar / Corporate) fields
  organizerOrSpeaker: string;
  speakerRoleOrTopic: string;
  eventFormat: 'Offline' | 'Online' | 'Hybrid';
  meetingLink: string;
  professionalDescription: string;

  // Shared fields
  guestName?: string;
  eventDate: string;
  venueName: string;
  venueAddress: string;
  mapsLink: string;
  openingQuote: string;
  photoUrl: string;
}

export interface InvitationTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  categoryGroup: CategoryGroup;
  themeVariant: TemplateThemeVariant;
  isTrending?: boolean;
  isNew?: boolean;
  isClassicAdat?: boolean;
  accentHex: string;
  surfaceHex: string;
  textHex: string;
  cardBgHex?: string;
  floralPalette?: FloralColorPalette;
  description: string;
  defaultImage: string;
  defaultData: InvitationFormData;
}

export interface RsvpEntry {
  id: string;
  guestName: string;
  status: 'Hadir' | 'Berhalangan';
  guestCount: number;
  message: string;
  submittedAt: string;
}

export type WizardEventCategory =
  | 'Pernikahan Umum'
  | "Pernikahan Syar'i"
  | 'Khitanan'
  | 'Aqiqah'
  | 'Ulang Tahun'
  | 'Tunangan'
  | 'Wisuda / Syukuran'
  | 'Acara Lainnya';

export type DashboardMenu =
  | 'undangan'
  | 'buat'
  | 'paket'
  | 'statistik'
  | 'bantuan';

export type PaymentStatus = 'Belum Dibayar' | 'Lunas';

export type PaymentMethodId =
  | 'bri'
  | 'blu'
  | 'gopay'
  | 'seabank'
  | 'bca'
  | 'qris'
  | 'briva'
  | 'alfamart'
  | 'ovo'
  | 'mandiri'
  | 'dana'
  | 'bnc'
  | 'intl-card'
  | 'paypal';

export interface CouplePersonData {
  photoUrl: string;
  photoFocus?: CouplePhotoFocus;
  nickname: string;
  fullName: string;
  parentsInfo: string;
  socialHandle?: string;
}

export interface EventScheduleBlock {
  title: string;
  dayDate: string;
  time: string;
  venueName: string;
  fullAddress: string;
}

export interface InvitationContentPayload {
  greetingTitle: string;
  openingText: string;
  swapCouplePosition: boolean;
  scheduleDisplayMode?: 'separate' | 'combined';
  bride: CouplePersonData;
  groom: CouplePersonData;
  mainEvent: EventScheduleBlock;
  celebrationEvent: EventScheduleBlock;
  mapsLink: string;
  latitude: string;
  longitude: string;
  closingText: string;
  angpaoNote: string;
  angpaoAccounts: string;
  giftAccountsList?: GiftAccountItem[];
  giftNote: string;
  giftAddress: string;
  giftWhatsapp?: string;
  openingPhotoUrl?: string;
  closingPhotoUrl?: string;
  galleryPhotos?: string[];
  additionalNotes: string;
}

export interface InvitationSettingsPayload {
  eventStartDate: string;
  eventStartTime: string;
  eventEndDate: string;
  eventEndTime: string;
  backsoundUrl: string;
  backsoundPresetIndex: number;
  backsoundEnabled: boolean;
  language: 'Indonesia' | 'English';
}

export interface InvitationProject {
  id: string;
  code: string;
  title: string;
  slug: string;
  wizardCategory: WizardEventCategory;
  templateId: string;
  status: 'Aktif' | 'Draf';
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethodId;
  paymentProofImage?: string;
  paymentProofFileName?: string;
  paymentProofVerified?: boolean;
  paidAt?: string;
  isPrivate: boolean;
  createdAt: string;
  viewsCount: number;
  content: InvitationContentPayload;
  settings: InvitationSettingsPayload;
  rsvpEntries: RsvpEntry[];
  guestbookNames: string[];
}

export type SediaServiceId =
  | 'sedia-paket-normal'
  | 'sedia-paket-promo-lengkap'
  | 'sedia-paket-foto-ai'
  | 'sedia-paket-undangan-cetak'
  | 'sedia-foto-background-biru'
  | 'sedia-foto-prewedding-studio'
  | 'sedia-template-undangan-cetak'
  | 'sedia-spreadsheet-pernikahan';

export interface SediaVariantOption {
  id: string;
  labelId: string;
  labelEn: string;
  priceAmountId: string;
  priceAmountEn: string;
}

export interface SediaServiceItem {
  id: SediaServiceId;
  titleId: string;
  titleEn: string;
  taglineId?: string;
  taglineEn?: string;
  priceAmountLabelId: string;
  priceAmountLabelEn: string;
  priceNoteId: string;
  priceNoteEn: string;
  captionId: string;
  captionEn: string;
  listItemsId?: string[];
  listItemsEn?: string[];
  image: string;
  beforeImage?: string;
  alt: string;
  beforeAlt?: string;
  requiresPhotoUpload?: boolean;
  variantsId: string[];
  variantsEn: string[];
  variantOptions: SediaVariantOption[];
}

export interface PaketKomplitFeatureItem {
  id: string;
  titleId: string;
  titleEn: string;
  shortId: string;
  shortEn: string;
  descriptionId: string;
  descriptionEn: string;
  partnerLogoSrc?: string;
  partnerLogoAlt?: string;
}

export interface SediaOrder {
  id: string;
  code: string;
  serviceId: SediaServiceId;
  serviceTitle: string;
  selectedVariant: string;
  customerTitle: string;
  notes: string;
  partnerBenefitsNote?: string;
  deliveryEmail: string;
  uploadedPhotoPreview?: string;
  priceLabel: string;
  status: 'Menunggu Pembayaran' | 'Lunas & Diproses';
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethodId;
  paidAt?: string;
  createdAt: string;
}
