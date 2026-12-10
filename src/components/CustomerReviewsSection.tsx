import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';

interface CustomerReview {
  id: string;
  name: string;
  city: string;
  eventTypeId: string;
  eventTypeEn: string;
  quoteId: string;
  quoteEn: string;
}

const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'review-bagas',
    name: 'Bagas Prasetyo',
    city: 'Yogyakarta',
    eventTypeId: 'Undangan Pernikahan',
    eventTypeEn: 'Wedding Invitation',
    quoteId:
      'Bikin undangannya beneran cepet banget, nggak sampai 5 menit link langsung jadi. Tampilannya rapi dibuka di iPhone maupun Android keluarga.',
    quoteEn:
      'Creating the invitation was genuinely super fast—under 5 minutes the link was live and looked clean on both iPhone and Android.',
  },
  {
    id: 'review-nisa',
    name: 'Nisa Rahmawati',
    city: 'Purwokerto',
    eventTypeId: 'Undangan Pernikahan',
    eventTypeEn: 'Wedding Invitation',
    quoteId:
      'Suka banget sama pilihan temanya yang kalem dan elegan. Fitur denah, musik latar, sama RSVP-nya gampang diatur sendiri dari HP.',
    quoteEn:
      'Loved the calm, elegant themes. Setting up the location map, background music, and RSVP straight from my phone was effortless.',
  },
  {
    id: 'review-dimas',
    name: 'Dimas Wahyu Saputra',
    city: 'Semarang',
    eventTypeId: 'Undangan Adat Jawa',
    eventTypeEn: 'Javanese Traditional Wedding',
    quoteId:
      'Harganya terjangkau banget udah dapet masa aktif setahun penuh dan bebas revisi. Tamu-tamu banyak yang muji desain undangannya.',
    quoteEn:
      'Very affordable with a full 1-year active duration and unlimited revisions. So many guests complimented our invitation design.',
  },
  {
    id: 'review-rina',
    name: 'Rina Kusumawardani',
    city: 'Solo',
    eventTypeId: 'Undangan Pernikahan',
    eventTypeEn: 'Wedding Invitation',
    quoteId:
      'Awalnya bingung mau pakai tema apa, tapi pas coba preview langsung cocok sama yang nuansa krem-emas. Praktis banget!',
    quoteEn:
      'At first I was unsure which theme to pick, but after trying the live preview the cream-gold theme felt just right. Super practical!',
  },
  {
    id: 'review-fajar',
    name: 'Fajar Nugroho',
    city: 'Surabaya',
    eventTypeId: 'Syukuran Keluarga',
    eventTypeEn: 'Family Gathering',
    quoteId:
      'Fitur kirim angpao sama alamat kado pakai tombol salin otomatis memudahkan tamu dari luar kota. Nggak perlu repot balas satu-satu lagi.',
    quoteEn:
      'The digital gift & shipping address copy buttons made everything easy for out-of-town guests—no need to reply one by one.',
  },
  {
    id: 'review-ratna',
    name: 'Ratna Dewi Lestari',
    city: 'Malang',
    eventTypeId: 'Perayaan Ulang Tahun',
    eventTypeEn: 'Birthday Celebration',
    quoteId:
      'Dari daftar akun sampai ganti judul langsung jadi URL undangan sendiri semuanya lancar. Asisten Sarah juga membantu pas mau cek cara revisi.',
    quoteEn:
      'From signing up to turning our title into a custom invitation link, everything went smoothly. Assistant Sarah also helped with revision tips.',
  },
];

interface CustomerReviewsSectionProps {
  sectionId?: string;
}

export const CustomerReviewsSection: React.FC<CustomerReviewsSectionProps> = ({
  sectionId,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 3;
  const totalPages = Math.ceil(CUSTOMER_REVIEWS.length / pageSize);
  const visibleReviews = CUSTOMER_REVIEWS.slice(
    pageIndex * pageSize,
    pageIndex * pageSize + pageSize
  );

  const handlePrev = () => {
    setPageIndex((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev === totalPages - 1 ? 0 : prev + 1));
  };

  return (
    <section
      id={sectionId}
      className="border-t border-[#E6DEC8] bg-[#FAF6F0] scroll-mt-20 py-14 lg:py-18"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] text-balance sm:text-3xl lg:text-4xl">
            {isEn ? 'me2project Customer Reviews' : 'Ulasan Pelanggan me2project'}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#111827] sm:mt-3 sm:text-base">
            {isEn
              ? 'Real stories from couples and event hosts who shared their digital invitations with us.'
              : 'Cerita nyata dari pasangan dan penyelenggara acara yang telah membagikan undangan digital mereka bersama kami.'}
          </p>

          <div className="mt-5 inline-flex items-center justify-center gap-2.5 border-y border-[#E6DEC8] px-4 py-2.5 text-sm text-[#111827]">
            <span className="font-display text-lg font-bold tabular-nums text-[#111827]">
              {isEn ? '5.0' : '5,0'}
            </span>
            <div
              className="flex items-center gap-0.5 text-[#D97706]"
              aria-label={isEn ? 'Rated 5 out of 5 stars' : 'Rating 5 dari 5 bintang'}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className="h-4 w-4 fill-[#D97706] text-[#D97706]"
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-3 md:gap-6">
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-xl border border-[#E6DEC8] bg-[#F7F2E9] p-6 transition-colors duration-150 hover:border-[#B08D57]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5 text-[#D97706]"
                    aria-label={isEn ? '5 stars' : '5 bintang'}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <Quote
                    className="h-4 w-4 shrink-0 text-[#B08D57]/60"
                    aria-hidden="true"
                  />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#111827]">
                  “{isEn ? review.quoteEn : review.quoteId}”
                </p>
              </div>

              <div className="mt-5 border-t border-[#E6DEC8] pt-4">
                <p className="font-display text-base font-semibold text-[#111827]">
                  {review.name}
                </p>
                <p className="mt-0.5 text-xs text-[#111827]">
                  <span>{review.city}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{isEn ? review.eventTypeEn : review.eventTypeId}</span>
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-7 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={isEn ? 'Previous reviews' : 'Ulasan sebelumnya'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E6DEC8] bg-[#F7F2E9] text-[#111827] transition-colors hover:border-[#1B2A4A] hover:bg-[#EFE8DA] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            role="tablist"
            aria-label={isEn ? 'Customer review pages' : 'Halaman ulasan pelanggan'}
            className="flex items-center gap-2"
          >
            {Array.from({ length: totalPages }).map((_, idx) => {
              const isActive = idx === pageIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={
                    isEn ? `Review page ${idx + 1}` : `Halaman ulasan ${idx + 1}`
                  }
                  onClick={() => setPageIndex(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'w-7 bg-[#1B2A4A]'
                      : 'w-2.5 bg-[#D9CEBA] hover:bg-[#94A3B8]'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label={isEn ? 'Next reviews' : 'Ulasan berikutnya'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E6DEC8] bg-[#F7F2E9] text-[#111827] transition-colors hover:border-[#1B2A4A] hover:bg-[#EFE8DA] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
