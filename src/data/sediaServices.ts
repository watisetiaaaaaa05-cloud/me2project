import {
  PaketKomplitFeatureItem,
  SediaOrder,
  SediaServiceItem,
} from '../types/invitation';

export const PAKET_NORMAL_ITEMS_ID: string[] = [
  'Dapatkan Undangan Digital Free 1 Tahun',
  'Dapatkan Planning Spreadsheet',
  'Dapatkan Foto Prewedding yang Keren',
  'Bonus Foto Background Biru',
];

export const PAKET_NORMAL_ITEMS_EN: string[] = [
  'Get a 1-Year Free Digital Invitation',
  'Get Wedding Planning Spreadsheet',
  'Get Stunning Prewedding Studio Photos',
  'Bonus Blue Background Portrait',
];

export const PAKET_BIASA_DIAMBIL_ITEMS_ID: string[] = [
  'Dapatkan Diskon 5% Planning Spreadsheet',
  'Dapatkan Undangan Digital Free 1 Tahun',
  'Dapatkan Foto Prewedding yang Keren',
  'Dapatkan Diskon 15% dari masing-masing JBS dan WM atas kerja sama kami',
];

export const PAKET_BIASA_DIAMBIL_ITEMS_EN: string[] = [
  'Get 5% Off Planning Spreadsheet',
  'Get a 1-Year Free Digital Invitation',
  'Get Stunning Prewedding Studio Photos',
  'Get 15% Off from both JBS and WM via our official partnership',
];

export const PAKET_KOMPLIT_ITEMS: PaketKomplitFeatureItem[] =
  PAKET_BIASA_DIAMBIL_ITEMS_ID.map((titleId, idx) => ({
    id: `paket-item-${idx + 1}`,
    titleId,
    titleEn: PAKET_BIASA_DIAMBIL_ITEMS_EN[idx] || titleId,
    shortId: titleId,
    shortEn: PAKET_BIASA_DIAMBIL_ITEMS_EN[idx] || titleId,
    descriptionId: '',
    descriptionEn: '',
  }));

export const PAKET_KOMPLIT_PARTNER_DISCOUNT_SUMMARY_ID =
  'Dapatkan Diskon 15% dari masing-masing JBS dan WM atas kerja sama kami.';

export const PAKET_KOMPLIT_PARTNER_DISCOUNT_SUMMARY_EN =
  'Get 15% Off from both JBS and WM via our official partnership.';

export const PAKET_NORMAL_SERVICE: SediaServiceItem = {
  id: 'sedia-paket-normal',
  titleId: '1. Paket Normal',
  titleEn: '1. Normal Package',
  taglineId: '',
  taglineEn: '',
  priceAmountLabelId: 'Rp 149.000',
  priceAmountLabelEn: '$12.99',
  priceNoteId: 'Rp 149.000',
  priceNoteEn: '$12.99',
  captionId: '',
  captionEn: '',
  listItemsId: PAKET_NORMAL_ITEMS_ID,
  listItemsEn: PAKET_NORMAL_ITEMS_EN,
  image: '',
  alt: 'Paket Normal me2project',
  requiresPhotoUpload: true,
  variantsId: [
    'Paket Normal (4 Benefit Praktis Siap Pakai) — Rp 149.000',
    'Paket Normal + Request Tema Adat / Modern — Rp 149.000',
  ],
  variantsEn: [
    'Normal Package (4 Practical Ready-to-Use Benefits) — $12.99',
    'Normal Package + Custom Traditional / Modern Theme — $12.99',
  ],
  variantOptions: [
    {
      id: 'paket-normal-standar',
      labelId: 'Paket Normal (4 Benefit Praktis Siap Pakai) — Rp 149.000',
      labelEn: 'Normal Package (4 Practical Ready-to-Use Benefits) — $12.99',
      priceAmountId: 'Rp 149.000',
      priceAmountEn: '$12.99',
    },
    {
      id: 'paket-normal-request',
      labelId: 'Paket Normal + Request Tema Adat / Modern — Rp 149.000',
      labelEn: 'Normal Package + Custom Traditional / Modern Theme — $12.99',
      priceAmountId: 'Rp 149.000',
      priceAmountEn: '$12.99',
    },
  ],
};

export const PROMO_BUNDLE_SERVICE: SediaServiceItem = {
  id: 'sedia-paket-promo-lengkap',
  titleId: '2. Paket Medium',
  titleEn: '2. Medium Package',
  taglineId: '',
  taglineEn: '',
  priceAmountLabelId: 'Rp 249.000',
  priceAmountLabelEn: '$19.99',
  priceNoteId: 'Rp 249.000',
  priceNoteEn: '$19.99',
  captionId: '',
  captionEn: '',
  listItemsId: PAKET_BIASA_DIAMBIL_ITEMS_ID,
  listItemsEn: PAKET_BIASA_DIAMBIL_ITEMS_EN,
  image: '',
  alt: 'Paket Medium me2project',
  requiresPhotoUpload: true,
  variantsId: [
    'Paket Medium (4 Benefit + Diskon 15% JBS & WM) — Rp 249.000',
    'Paket Medium + Request Tema Khusus — Rp 249.000',
  ],
  variantsEn: [
    'Medium Package (4 Benefits + 15% JBS & WM Discounts) — $19.99',
    'Medium Package + Custom Theme Request — $19.99',
  ],
  variantOptions: [
    {
      id: 'promo-lengkap-standar',
      labelId:
        'Paket Medium (4 Benefit + Diskon 15% JBS & WM) — Rp 249.000',
      labelEn:
        'Medium Package (4 Benefits + 15% JBS & WM Discounts) — $19.99',
      priceAmountId: 'Rp 249.000',
      priceAmountEn: '$19.99',
    },
    {
      id: 'promo-lengkap-request',
      labelId:
        'Paket Medium + Request Tema Khusus — Rp 249.000',
      labelEn:
        'Medium Package + Custom Theme Request — $19.99',
      priceAmountId: 'Rp 249.000',
      priceAmountEn: '$19.99',
    },
  ],
};

export const SEDIA_SERVICES: SediaServiceItem[] = [
  PAKET_NORMAL_SERVICE,
  PROMO_BUNDLE_SERVICE,
];

export const ALL_SEDIA_AND_PROMO_SERVICES: SediaServiceItem[] = SEDIA_SERVICES;

const LEGACY_PRICE_MAP: Record<string, { id: string; en: string }> = {
  'sedia-paket-normal': { id: 'Rp 149.000', en: '$12.99' },
  'sedia-paket-foto-ai': { id: 'Rp 34.999', en: '$3.99' },
  'sedia-paket-undangan-cetak': { id: 'Rp 32.999', en: '$3.79' },
  'sedia-foto-background-biru': { id: 'Rp 25.999', en: '$1.99' },
  'sedia-foto-prewedding-studio': { id: 'Rp 31.999', en: '$2.49' },
  'sedia-template-undangan-cetak': { id: 'Rp 25.999', en: '$1.49' },
  'sedia-spreadsheet-pernikahan': { id: 'Rp 49.999', en: '$4.99' },
};

export function getLocalizedSediaOrderPrice(
  order: SediaOrder,
  isEn: boolean
): string {
  const svc = ALL_SEDIA_AND_PROMO_SERVICES.find((s) => s.id === order.serviceId);
  if (svc) {
    const matchedVariant = svc.variantOptions.find(
      (opt) =>
        opt.labelId === order.selectedVariant ||
        opt.labelEn === order.selectedVariant ||
        opt.priceAmountId === order.priceLabel ||
        opt.priceAmountEn === order.priceLabel
    );
    if (matchedVariant) {
      return isEn
        ? matchedVariant.priceAmountEn
        : matchedVariant.priceAmountId;
    }
    return isEn ? svc.priceAmountLabelEn : svc.priceAmountLabelId;
  }
  const legacy = LEGACY_PRICE_MAP[order.serviceId];
  if (legacy) {
    return isEn ? legacy.en : legacy.id;
  }
  return order.priceLabel;
}

const SEDIA_ORDER_PREFIX = 'me2project_sedia_orders_';

export function loadUserSediaOrders(email: string): SediaOrder[] {
  try {
    const raw = window.localStorage.getItem(
      `${SEDIA_ORDER_PREFIX}${email.toLowerCase()}`
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SediaOrder[]) : [];
  } catch {
    return [];
  }
}

export function saveUserSediaOrders(email: string, orders: SediaOrder[]): void {
  try {
    window.localStorage.setItem(
      `${SEDIA_ORDER_PREFIX}${email.toLowerCase()}`,
      JSON.stringify(orders)
    );
  } catch {
    // Safe fallback when storage is restricted
  }
}

export function downloadSediaStarterFile(order: SediaOrder): void {
  if (
    order.serviceId === 'sedia-spreadsheet-pernikahan' ||
    order.serviceId === 'sedia-paket-promo-lengkap' ||
    order.serviceId === 'sedia-paket-normal'
  ) {
    const csvRows = [
      ['ME2PROJECT - TEMPLATE PLANNING PERNIKAHAN (EXCEL)'],
      ['Nama Acara', order.customerTitle || 'Persiapan Pernikahan'],
      ['Kode Pesanan', order.code],
      [''],
      [
        'Kategori Pos',
        'Item Kebutuhan',
        'Estimasi Anggaran (Rp)',
        'Realisasi Bayar (Rp)',
        'Selisih (Rp)',
        'Status',
        'Catatan',
      ],
      ['Venue & Katering', 'Sewa Gedung & Dekorasi Utama', '25000000', '0', '25000000', 'Terjadwal', 'DP sesuai jadwal'],
      ['Busana & Rias', 'Kebaya / Gaun & Jas Pengantin', '8500000', '0', '8500000', 'Proses', 'Fitting H-30'],
      ['Dokumentasi', 'Foto & Video Liputan Hari-H', '7000000', '0', '7000000', 'Belum', 'Bisa dilengkapi foto prewedding AI'],
      ['Undangan & Souvenir', 'Undangan Digital me2project (Aktif 1 Tahun / 360 Hari) & Cetak', '1500000', '0', '1500000', 'Aktif', 'Bebas disesuaikan sesuai request'],
      ['Administrasi KUA / Catatan Sipil', 'Pasfoto Background Biru (Wajah Fresh & Jernih) & Berkas', '500000', '0', '500000', 'Proses', 'Termasuk olahan foto prewedding studio'],
      ['Diskon Kerja Sama JBS', 'Antar Besan & Angkut Barang Calon Pengantin Perempuan', '0', '0', '0', 'Diskon Aktif', `Kode Klaim: ${order.code} (Mitra JBS)`],
      ['Diskon WM (Warung Ibu)', 'Prasmanan Menu Dimsum Hari H Pernikahan (Terjamin Enak)', '0', '0', '0', 'Diskon Aktif', `Kode Klaim: ${order.code} (WM Warung Ibu)`],
    ];
    const csvContent = csvRows.map((row) => row.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: 'application/vnd.ms-excel;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `me2project-wedding-planner-${order.code.toLowerCase()}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return;
  }

  const summary = [
    `RINGKASAN PESANAN ME2PROJECT - PAKET HEMAT`,
    `Kode Pesanan   : ${order.code}`,
    `Paket          : ${order.serviceTitle}`,
    `Pilihan Varian : ${order.selectedVariant}`,
    `Judul / Nama   : ${order.customerTitle}`,
    `Email Pengirim : ${order.deliveryEmail}`,
    `Harga          : ${order.priceLabel}`,
    `Status         : ${order.status}`,
    `Catatan Request: ${order.notes || '-'}`,
    ``,
    `Terima kasih telah menggunakan layanan me2project (undanganbymy@gmail.com).`,
  ].join('\n');

  const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `me2project-order-${order.code.toLowerCase()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
