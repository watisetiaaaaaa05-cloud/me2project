import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Copy,
  Download,
  ExternalLink,
  Gift,
  MapPin,
  Music,
  Send,
  Share2,
  Users,
  X,
} from 'lucide-react';
import ivoryCoupleImg from '../assets/images/wedding_ivory_editorial_1794875054663.jpg';
import articleJudulImg from '../assets/images/article_judul_tautan_1796775765759.jpg';
import articleJadwalImg from '../assets/images/article_jadwal_peta_1796775765233.jpg';
import articleAngpaoImg from '../assets/images/article_angpao_gifts_1796775767669.jpg';
import { useSiteLanguage } from '../context/LanguageContext';

interface ArticleItem {
  id: string;
  dateLabel: string;
  authorId: string;
  authorEn: string;
  readTimeId: string;
  readTimeEn: string;
  titleId: string;
  titleEn: string;
  excerptId: string;
  excerptEn: string;
  topicId: string;
  topicEn: string;
  previewPhoto: string;
  paragraphsId: string[];
  paragraphsEn: string[];
}

interface ArticlesSectionProps {
  sectionId?: string;
}

const ARTICLES: ArticleItem[] = [
  {
    id: 'cara-atur-judul-dan-link',
    dateLabel: '18 Nov 2026',
    authorId: 'Tim me2project',
    authorEn: 'me2project Team',
    readTimeId: '3 menit baca',
    readTimeEn: '3 min read',
    titleId: 'Cara Mengatur Judul Undangan Supaya Link Rapi Dibagikan',
    titleEn: 'How to Title Your Invitation for a Clean, Shareable Link',
    excerptId:
      'Judul acara yang singkat dan jelas langsung membentuk alamat link yang mudah dibaca tamu saat dikirim lewat pesan.',
    excerptEn:
      'A concise, clear event title automatically generates an easy-to-read invitation link whenever you send it to guests.',
    topicId: 'Judul & Tautan Rapi',
    topicEn: 'Title & Clean Link',
    previewPhoto: articleJudulImg,
    paragraphsId: [
      'Saat mulai membuat undangan di me2project, kolom judul acara akan langsung diterjemahkan menjadi alamat link undangan yang rapi. Misalnya, judul "Pernikahan Raka & Nadira" otomatis menjadi tautan pernikahan-raka-dan-nadira.',
      'Kalau ingin lebih ringkas, Anda tetap bisa menyesuaikan bagian belakang link sebelum menyimpannya. Gunakan kata yang sederhana supaya keluarga dan rekan langsung mengenalinya.',
      'Setelah selesai disusun, Anda bisa mengecek tampilannya lewat pratinjau private terlebih dahulu sebelum menyelesaikan pembayaran Rp 25.999 untuk membuka akses publik dan tombol unduh.',
    ],
    paragraphsEn: [
      'When creating a new invitation in me2project, your event title automatically generates a clean URL slug. For instance, "Raka & Nadira Wedding" immediately becomes raka-and-nadira-wedding.',
      'If you prefer a shorter link, you can edit the custom slug before saving. Choose familiar words so relatives and friends instantly recognize your invitation.',
      'Once arranged, review the entire layout in private preview first before completing the $2.59 all-in payment to unlock public access and downloads.',
    ],
  },
  {
    id: 'tips-isi-jadwal-dan-peta',
    dateLabel: '14 Nov 2026',
    authorId: 'Tim me2project',
    authorEn: 'me2project Team',
    readTimeId: '3 menit baca',
    readTimeEn: '3 min read',
    titleId: 'Mengisi Susunan Acara dan Titik Peta Lokasi Tanpa Bingung',
    titleEn: 'Adding Event Schedules and Accurate Venue Maps Effortlessly',
    excerptId:
      'Pastikan jam acara utama, alamat gedung, dan titik koordinat peta terisi lengkap supaya tamu dari luar kota tidak nyasar.',
    excerptEn:
      'Make sure your ceremony times, venue address, and map coordinates are filled in clearly so out-of-town guests arrive smoothly.',
    topicId: 'Jadwal & Peta Lokasi',
    topicEn: 'Schedule & Venue Map',
    previewPhoto: articleJadwalImg,
    paragraphsId: [
      'Di halaman editor konten me2project, bagian Acara Utama dan Acara Perayaan dipisahkan secara jelas. Anda tinggal menuliskan hari, tanggal, jam mulai sampai selesai, serta alamat lengkap lokasi acara.',
      'Supaya tamu yang memakai aplikasi peta di ponsel lebih mudah menemukan lokasi, tempelkan tautan Google Maps atau pilih preset koordinat kota yang sudah tersedia.',
      'Semua perubahan jadwal masih bisa diedit kapan saja selama masa aktif 1 tahun (360 hari) tanpa biaya tambahan.',
    ],
    paragraphsEn: [
      'Inside the me2project content editor, Main Ceremony and Celebration Reception sections are clearly organized. Simply enter the day, date, start-to-end hours, and full venue address.',
      'To help guests navigate seamlessly on mobile map apps, paste your Google Maps link or pick from built-in city coordinates.',
      'Any schedule updates can still be edited anytime throughout your full 1-year (360-day) active period at zero extra charge.',
    ],
  },
  {
    id: 'panduan-kirim-angpao-dan-kado',
    dateLabel: '10 Nov 2026',
    authorId: 'Tim me2project',
    authorEn: 'me2project Team',
    readTimeId: '3 menit baca',
    readTimeEn: '3 min read',
    titleId: 'Format Praktis Menulis Rekening Angpao dan Alamat Kado',
    titleEn: 'Formatting Digital Gift Accounts & Shipping Addresses Clearly',
    excerptId:
      'Cukup apit nomor rekening maupun alamat pengiriman dengan tanda kurung siku agar tamu bisa menyalin dalam satu ketukan.',
    excerptEn:
      'Wrap bank account numbers or gift shipping addresses in square brackets so guests can copy them with a single tap.',
    topicId: 'Gifts & Tanda Kasih',
    topicEn: 'Digital Gifts & Accounts',
    previewPhoto: articleAngpaoImg,
    paragraphsId: [
      'Banyak tamu undangan ingin menyalin nomor rekening atau alamat pengiriman kado secara cepat dari layar HP tanpa salah ketik satu angka pun.',
      'Di editor me2project, cukup apit nomor rekening atau alamat lengkap dengan tanda kurung siku seperti [548011228900]. Sistem otomatis menampilkannya dengan tombol salin satu klik pada undangan.',
      'Jika Anda belum membutuhkan bagian catatan tertentu, kolom keterangan opsional juga boleh dikosongkan.',
    ],
    paragraphsEn: [
      'Guests often want to copy your bank account number or gift delivery address directly from their phone without mistyping a single digit.',
      'In the me2project editor, simply enclose your account number or address in square brackets like [548011228900]. The invitation automatically renders a one-tap copy button.',
      'If certain optional notes are not needed yet, feel free to leave those fields blank.',
    ],
  },
  {
    id: 'musik-latar-dan-bahasa-undangan',
    dateLabel: '05 Nov 2026',
    authorId: 'Tim me2project',
    authorEn: 'me2project Team',
    readTimeId: '3 menit baca',
    readTimeEn: '3 min read',
    titleId: 'Memilih Musik Latar dan Pengaturan Bahasa Sebelum Undangan Aktif',
    titleEn: 'Choosing Background Music & Language Before Publishing',
    excerptId:
      'Langkah terakhir di editor memungkinkan Anda menguji alunan musik latar, memilih bahasa, lalu mengaktifkan undangan.',
    excerptEn:
      'The final editor step lets you preview background music, pick the invitation language, and activate your link.',
    topicId: 'Musik Latar & Bahasa',
    topicEn: 'Music & Language',
    previewPhoto: ivoryCoupleImg,
    paragraphsId: [
      'Sebelum menyimpan proyek undangan, Anda dapat menguji musik latar bawaan atau menempelkan tautan file MP3 sendiri dan menekan tombol Uji Putar.',
      'Anda juga dapat menentukan bahasa utama antarmuka undangan antara Bahasa Indonesia atau English sesuai tamu yang diundang.',
      'Setelah pembayaran Rp 25.999 diselesaikan lewat transfer tujuan resmi, status private otomatis terbuka dan undangan siap diunduh serta dibagikan selama 360 hari penuh.',
    ],
    paragraphsEn: [
      'Before saving your invitation project, preview built-in acoustic music tracks or paste your own MP3 link and click Test Play.',
      'You can also select whether the invitation interface uses Indonesian or English to match your guest list.',
      'Once your $2.59 payment is completed via Visa/Mastercard, PayPal, or Indonesian bank/wallet transfer, private mode automatically unlocks for downloads and sharing for 360 full days.',
    ],
  },
];

const ArticleVisualCard: React.FC<{
  article: ArticleItem;
  isEn: boolean;
}> = ({ article, isEn }) => {
  const title = isEn ? article.titleEn : article.titleId;
  const topic = isEn ? article.topicEn : article.topicId;

  if (article.id === 'cara-atur-judul-dan-link') {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#D9CEBA] bg-white shadow-xs">
        <div className="flex h-full flex-col justify-between p-3 pb-10 sm:p-3.5 sm:pb-11">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-[#1B2A4A]">
              <Users className="h-3 w-3 shrink-0" />
              <span>
                {isEn
                  ? 'Tools · Guest Name & Clean Link'
                  : 'Tools · Nama Tamu & Tautan'}
              </span>
            </span>
            <span className="text-[8.5px] font-semibold text-emerald-700">
              {isEn ? 'Active 1 Year' : 'Aktif 1 Tahun'}
            </span>
          </div>

          <div className="mt-1 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-2">
            <div className="flex flex-wrap items-center gap-1">
              {['Rere', 'Gina', 'Nadia & Partner'].map((guest, idx) => (
                <span
                  key={guest}
                  className={`rounded border px-2 py-0.5 text-[8px] font-semibold ${
                    idx === 0
                      ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#111827]'
                  }`}
                >
                  {guest}
                </span>
              ))}
            </div>
            <p className="mt-1.5 truncate rounded border border-[#E2E8F0] bg-white px-2 py-1 font-mono text-[8px] font-semibold text-[#1B2A4A]">
              https://undanganby.vercel.app/?undangan=pernikahan-raka-nadira&amp;to=Rere
            </p>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-[8.5px] text-[#111827]">
            <span className="truncate font-medium">
              Kepada Yth. <strong>*Rere*</strong> · Ucapan siap kirim
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#1B2A4A] px-2 py-0.5 text-[8px] font-semibold text-white">
              <Share2 className="h-2.5 w-2.5" />
              <span>{isEn ? 'Share' : 'Sebar'}</span>
            </span>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#1B2A4A] px-3.5 py-2 text-white">
          <span className="truncate text-[11px] font-semibold tracking-wide uppercase text-white/95">
            {topic}
          </span>
          <span className="inline-flex shrink-0 items-baseline gap-1.5 rounded bg-black/35 px-2 py-0.5 text-[11px] tabular-nums">
            <span className="text-white/70 line-through">
              {isEn ? '$5.99' : 'Rp 59.000'}
            </span>
            <strong className="font-bold text-white">
              {isEn ? '$2.59' : 'Rp 25.999'}
            </strong>
          </span>
        </div>
      </div>
    );
  }

  if (article.id === 'tips-isi-jadwal-dan-peta') {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#D9CEBA] bg-white shadow-xs">
        <div className="flex h-full flex-col justify-between p-3 pb-10 sm:p-3.5 sm:pb-11">
          <div className="flex items-center justify-between gap-1.5 border-b border-[#E2E8F0] pb-1.5">
            <span className="inline-flex items-center gap-1 truncate font-display text-[10.5px] font-semibold text-[#1B2A4A]">
              <Calendar className="h-3 w-3 shrink-0" />
              <span>
                {isEn
                  ? 'Tools · Time, Music & Venue Map'
                  : 'Tools · Waktu Acara, Musik & Peta'}
              </span>
            </span>
            <span className="shrink-0 rounded border border-[#D9CEBA] bg-[#FAF6F0] px-1.5 py-0.5 text-[7.5px] font-semibold text-[#1B2A4A]">
              {isEn ? '360 Days' : '360 Hari'}
            </span>
          </div>

          <div className="mt-1 grid grid-cols-2 gap-1.5">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-1.5">
              <p className="text-[7.5px] font-semibold uppercase text-[#1B2A4A]">
                {isEn ? 'Start Time' : 'Mulai Acara'}
              </p>
              <p className="mt-0.5 font-mono text-[8.5px] font-semibold text-[#111827] tabular-nums">
                31/12/2026 · 08:00
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-1.5">
              <p className="text-[7.5px] font-semibold uppercase text-[#4A3525]">
                {isEn ? 'End Time' : 'Selesai Acara'}
              </p>
              <p className="mt-0.5 font-mono text-[8.5px] font-semibold text-[#111827] tabular-nums">
                31/12/2026 · 14:00
              </p>
            </div>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-[#CBD5E1] bg-[#EFF4FA] px-2.5 py-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1B2A4A] text-white">
                <MapPin className="h-2.5 w-2.5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[8px] font-semibold text-[#1B2A4A]">
                  Kediaman Mempelai · YouTube Aktif
                </p>
                <p className="truncate font-mono text-[7.5px] text-[#475569] tabular-nums">
                  Lat -6.2615 · Lng 106.8106
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-[#1B2A4A] bg-white px-1.5 py-0.5 text-[7.5px] font-semibold text-[#1B2A4A]">
              <ExternalLink className="h-2.5 w-2.5" />
              <span>{isEn ? 'Map' : 'Uji Peta'}</span>
            </span>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#1B2A4A] px-3.5 py-2 text-white">
          <span className="truncate text-[11px] font-semibold tracking-wide uppercase text-white/95">
            {topic}
          </span>
          <span className="inline-flex shrink-0 items-baseline gap-1.5 rounded bg-black/35 px-2 py-0.5 text-[11px] tabular-nums">
            <span className="text-white/70 line-through">
              {isEn ? '$5.99' : 'Rp 59.000'}
            </span>
            <strong className="font-bold text-white">
              {isEn ? '$2.59' : 'Rp 25.999'}
            </strong>
          </span>
        </div>
      </div>
    );
  }

  if (article.id === 'panduan-kirim-angpao-dan-kado') {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#D9CEBA] bg-white shadow-xs">
        <div className="flex h-full flex-col justify-between p-3 pb-10 sm:p-3.5 sm:pb-11">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-[#1B2A4A]">
              <Gift className="h-3 w-3 shrink-0" />
              <span>
                {isEn
                  ? 'Tools · Share, Download & Gifts'
                  : 'Tools · Kirim WA, Unduh & Gifts'}
              </span>
            </span>
            <span className="inline-flex items-center gap-0.5 text-[8px] font-semibold text-emerald-700">
              <Music className="h-2.5 w-2.5" />
              <span>All-In</span>
            </span>
          </div>

          <div className="mt-1 rounded-lg border border-emerald-200 bg-[#FAF9F6] p-2">
            <div className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-white px-2 py-1 text-[8px]">
              <span className="truncate font-medium text-[#111827]">
                Tamu: <strong className="text-[#1B2A4A]">Rere</strong> · Rekening{' '}
                <span className="font-mono font-bold">[548011228900]</span>
              </span>
              <Copy className="h-2.5 w-2.5 shrink-0 text-[#1B2A4A]" />
            </div>

            <div className="mt-1.5 grid grid-cols-3 gap-1">
              <span className="flex items-center justify-center gap-0.5 rounded bg-emerald-700 py-1 text-[7.5px] font-semibold text-white">
                <Send className="h-2.5 w-2.5" />
                <span>WhatsApp</span>
              </span>
              <span className="flex items-center justify-center gap-0.5 rounded border border-[#1B2A4A] bg-white py-1 text-[7.5px] font-semibold text-[#1B2A4A]">
                <Copy className="h-2.5 w-2.5" />
                <span>{isEn ? 'Copy Link' : 'Salin Link'}</span>
              </span>
              <span className="flex items-center justify-center gap-0.5 rounded bg-[#1B2A4A] py-1 text-[7.5px] font-semibold text-white">
                <Download className="h-2.5 w-2.5" />
                <span>(.HTML)</span>
              </span>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#1B2A4A] px-3.5 py-2 text-white">
          <span className="truncate text-[11px] font-semibold tracking-wide uppercase text-white/95">
            {topic}
          </span>
          <span className="inline-flex shrink-0 items-baseline gap-1.5 rounded bg-black/35 px-2 py-0.5 text-[11px] tabular-nums">
            <span className="text-white/70 line-through">
              {isEn ? '$5.99' : 'Rp 59.000'}
            </span>
            <strong className="font-bold text-white">
              {isEn ? '$2.59' : 'Rp 25.999'}
            </strong>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E6DEC8] bg-[#EFE8DA] shadow-xs">
      <img
        src={article.previewPhoto}
        alt={title}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/15 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3.5 py-3 text-white">
        <span className="truncate text-[11px] font-semibold tracking-wide uppercase text-white/95">
          {topic}
        </span>
        <span className="inline-flex shrink-0 items-baseline gap-1.5 rounded bg-black/55 px-2 py-0.5 text-[11px] tabular-nums backdrop-blur-xs">
          <span className="text-white/70 line-through">
            {isEn ? '$5.99' : 'Rp 59.000'}
          </span>
          <strong className="font-bold text-white">
            {isEn ? '$2.59' : 'Rp 25.999'}
          </strong>
        </span>
      </div>
    </div>
  );
};

export const ArticlesSection: React.FC<ArticlesSectionProps> = ({
  sectionId = 'artikel',
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(
    null
  );
  const [showAllModal, setShowAllModal] = useState(false);

  const featuredArticles = ARTICLES.slice(0, 3);

  return (
    <section
      id={sectionId}
      className="scroll-mt-20 border-b border-[#E6DEC8] bg-[#FAF6F0] py-12 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Title & Subtitle */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl lg:text-4xl">
            {isEn ? 'Latest Articles' : 'Artikel Terbaru'}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#111827] sm:text-base">
            {isEn
              ? 'Short, practical guides on writing, arranging schedules, and preparing your digital invitation in me2project.'
              : 'Panduan singkat seputar penulisan, pengaturan acara, dan cara menyiapkan undangan digital di me2project.'}
          </p>
        </div>

        {/* Clean 3-Card Grid with Realistic Editor Workspace Screenshots */}
        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-3 md:gap-6">
          {featuredArticles.map((article) => (
            <article key={article.id} className="group">
              <button
                type="button"
                onClick={() => setSelectedArticle(article)}
                className="flex w-full flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B2A4A]"
              >
                <ArticleVisualCard article={article} isEn={isEn} />

                <p className="mt-4 flex items-center gap-2 text-xs font-medium text-[#111827]">
                  <span>{article.dateLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isEn ? article.authorEn : article.authorId}</span>
                </p>

                <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#111827] transition-colors group-hover:text-[#1B2A4A] sm:text-xl">
                  {isEn ? article.titleEn : article.titleId}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#111827]">
                  {isEn ? article.excerptEn : article.excerptId}
                </p>
              </button>
            </article>
          ))}
        </div>

        {/* Centered "Lihat Semua Artikel" Action */}
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShowAllModal(true)}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-[#1B2A4A] bg-[#F7F2E9] px-5 py-2 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#EFE8DA] cursor-pointer"
          >
            <span>{isEn ? 'View All Articles' : 'Lihat Semua Artikel'}</span>
            <ArrowRight className="h-4 w-4 text-[#1B2A4A]" />
          </button>
        </div>
      </div>

      {/* All Articles Directory Modal */}
      {showAllModal && !selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-articles-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
        >
          <div className="relative my-auto w-full max-w-3xl rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <h3
                  id="all-articles-modal-title"
                  className="font-display text-2xl font-semibold text-[#111827]"
                >
                  {isEn ? 'All me2project Articles' : 'Semua Artikel me2project'}
                </h3>
                <p className="mt-1 text-sm text-[#0F172A]">
                  {isEn
                    ? 'Practical notes on filling content, picking themes, and publishing your digital invitation.'
                    : 'Catatan praktis seputar pengisian konten, tema, dan publikasi undangan digital.'}
                </p>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close articles list' : 'Tutup daftar artikel'}
                onClick={() => setShowAllModal(false)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#FAF9F6] text-[#111827] hover:bg-[#EFF4FA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid max-h-[65vh] grid-cols-1 gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
              {ARTICLES.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => {
                    setShowAllModal(false);
                    setSelectedArticle(article);
                  }}
                  className="group flex flex-col rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4 text-left transition-colors hover:border-[#1B2A4A] hover:bg-white cursor-pointer"
                >
                  <p className="flex items-center gap-2 text-xs font-medium text-[#0F172A]">
                    <span>{article.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {isEn ? article.readTimeEn : article.readTimeId}
                    </span>
                  </p>
                  <h4 className="mt-1.5 font-display text-base font-semibold leading-snug text-[#111827]">
                    {isEn ? article.titleEn : article.titleId}
                  </h4>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#0F172A]">
                    {isEn ? article.excerptEn : article.excerptId}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1B2A4A]">
                    <span>{isEn ? 'Read Article' : 'Baca Artikel'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Single Article Reader Modal */}
      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
        >
          <article className="relative my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl">
            <div className="relative p-4 pb-0 sm:p-6 sm:pb-0">
              <ArticleVisualCard article={selectedArticle} isEn={isEn} />
              <button
                type="button"
                aria-label={isEn ? 'Close article' : 'Tutup artikel'}
                onClick={() => setSelectedArticle(null)}
                className="absolute top-6 right-6 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 text-[#111827] shadow-md hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#0F172A]">
                <span>{selectedArticle.dateLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isEn ? selectedArticle.authorEn : selectedArticle.authorId}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isEn
                    ? selectedArticle.readTimeEn
                    : selectedArticle.readTimeId}
                </span>
              </p>

              <h3
                id="article-modal-title"
                className="mt-2 font-display text-2xl font-semibold leading-snug text-[#111827]"
              >
                {isEn ? selectedArticle.titleEn : selectedArticle.titleId}
              </h3>

              <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#0F172A] sm:text-base">
                {(isEn
                  ? selectedArticle.paragraphsEn
                  : selectedArticle.paragraphsId
                ).map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedArticle(null);
                    setShowAllModal(true);
                  }}
                  className="min-h-[42px] rounded-md border border-[#1B2A4A] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EFF4FA] sm:text-sm cursor-pointer"
                >
                  {isEn ? 'Browse Other Articles' : 'Lihat Artikel Lainnya'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="min-h-[42px] rounded-md bg-[#1B2A4A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#243B63] sm:text-sm cursor-pointer"
                >
                  {isEn ? 'Close' : 'Tutup Bacaan'}
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};
