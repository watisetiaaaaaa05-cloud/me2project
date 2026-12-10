import React from 'react';
import { ArrowRight, Handshake, Rocket, Smartphone } from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';

interface GabungMitraBannerProps {
  sectionId?: string;
}

const GMAIL_MITRA_COMPOSE_URL =
  'https://mail.google.com/mail/?view=cm&fs=1&to=undanganbymy@gmail.com&su=Pendaftaran%20%26%20Kerja%20Sama%20Mitra%20me2project&body=Halo%20tim%20me2project%2C%0A%0ASaya%20tertarik%20untuk%20bergabung%20menjadi%20Mitra%20undangan%20digital%20me2project%20dan%20ingin%20tahu%20informasi%20kerja%20samanya.%0A%0ANama%20%3A%20%0AKota%2FDomisili%20%3A%20%0A%0ATerima%20kasih.';

const SparkleFourPoint: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    style={style}
    className={className}
  >
    <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z" />
  </svg>
);

export const GabungMitraBanner: React.FC<GabungMitraBannerProps> = ({
  sectionId = 'gabung-mitra',
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  return (
    <section
      id={sectionId}
      className="bg-[#FAF6F0] px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      <div className="group relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#1B2A4A] px-6 py-8 text-white shadow-lg sm:px-10 sm:py-10 lg:px-12 lg:py-11">
        {/* Subtle Decorative Gold Rings & Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#D4AF37]/12 blur-2xl transition-transform duration-500 group-hover:scale-110"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-[#2E487D]/50 blur-2xl"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Persuasive Copy & Gmail CTA */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#243B63]/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#F6E7BE] shadow-sm transition-transform duration-300 group-hover:scale-[1.03]">
              <span aria-hidden="true" className="animate-twinkle-sparkle inline-block">
                ✨
              </span>
              <span>
                {isEn ? 'Partner Collaboration Program' : 'Program Kerja Sama Mitra'}
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-semibold leading-[1.28] tracking-tight text-white text-balance sm:text-3xl lg:text-[34px]">
              {isEn ? (
                <>
                  Looking to Earn Extra Income from Digital Invitations?{' '}
                  <span className="text-[#F6E7BE]">
                    Join as a me2project Partner
                  </span>
                </>
              ) : (
                <>
                  Ingin Menambah Penghasilan dari Layanan Undangan Digital?{' '}
                  <span className="text-[#F6E7BE]">
                    Gabung Jadi Mitra me2project
                  </span>
                </>
              )}
            </h2>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
              {isEn
                ? 'Help clients prepare practical digital invitations right from your phone. Send us an email to learn more about our partnership details.'
                : 'Anda bisa ikut membantu klien menyiapkan undangan digital praktis cukup dari HP. Silakan kirim email ke tim kami untuk menanyakan informasi lengkap dan cara bergabungnya.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={GMAIL_MITRA_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group/cta relative inline-flex min-h-[48px] items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#1B2A4A] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-[#E2C04D] hover:shadow-[0_12px_28px_-6px_rgba(212,175,55,0.55)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6E7BE] sm:text-base"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-500 ease-out group-hover/cta:translate-x-[340%]"
                />
                <span className="relative">
                  {isEn ? 'Join Partner via Gmail' : 'Gabung Mitra via Gmail'}
                </span>
                <ArrowRight className="relative h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
              </a>
            </div>
          </div>

          {/* Right Column: Visual */}
          <div
            aria-hidden="true"
            className="relative mx-auto flex h-60 w-full max-w-[340px] select-none items-center justify-center sm:h-64 lg:col-span-5"
          >
            <div className="absolute h-48 w-48 rounded-full border border-[#D4AF37]/25 bg-[#243B63]/65 shadow-inner transition-transform duration-300 group-hover:scale-105" />

            <SparkleFourPoint className="animate-twinkle-sparkle absolute top-4 left-8 h-5 w-5 text-[#F6E7BE]" />
            <SparkleFourPoint
              className="animate-twinkle-sparkle absolute top-10 right-6 h-4 w-4 text-[#D4AF37]"
              style={{ animationDelay: '0.9s' }}
            />
            <SparkleFourPoint
              className="animate-twinkle-sparkle absolute bottom-7 left-10 h-3.5 w-3.5 text-[#D4AF37]"
              style={{ animationDelay: '1.5s' }}
            />
            <SparkleFourPoint
              className="animate-twinkle-sparkle absolute right-11 bottom-6 h-5 w-5 text-[#F6E7BE]"
              style={{ animationDelay: '0.4s' }}
            />

            <div className="animate-coin-float-a absolute top-10 left-3 z-20 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FFF3C4] bg-gradient-to-br from-[#F6E7BE] via-[#D4AF37] to-[#B08D57] text-[#1B2A4A] shadow-lg transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-110">
              <span className="font-display text-sm font-bold tracking-tight tabular-nums">
                {isEn ? '$' : 'Rp'}
              </span>
            </div>

            <div className="animate-rocket-nudge absolute top-5 right-2 z-20 flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-white px-3 py-1.5 text-[#1B2A4A] shadow-lg transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1.5 group-hover:rotate-2">
              <Rocket className="h-4 w-4 text-[#D4AF37]" />
              <span className="text-[11px] font-bold whitespace-nowrap">
                {isEn ? 'Partnership' : 'Kerja Sama'}
              </span>
            </div>

            <div className="animate-float-gentle relative z-10 mt-4 flex flex-col items-center">
              <div className="relative z-10 -mb-7 w-36 rounded-xl border border-[#D4AF37]/70 bg-[#FAF9F6] p-3 text-center text-[#1B2A4A] shadow-xl transition-transform duration-300 group-hover:-translate-y-3 group-hover:rotate-1">
                <div className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-[#1B2A4A] text-[#F6E7BE]">
                  <Smartphone className="h-3.5 w-3.5" />
                </div>
                <p className="mt-1.5 text-[8px] font-semibold tracking-[0.14em] uppercase text-[#8E6E3D]">
                  {isEn ? 'Digital Invite' : 'Undangan Digital'}
                </p>
                <p className="mt-0.5 font-display text-xs font-bold text-[#1B2A4A]">
                  {isEn ? '5-Min Setup' : '5 Menit Jadi'}
                </p>
                <div className="mt-1.5 flex items-center justify-center gap-1">
                  <span className="h-1 w-6 rounded-full bg-[#D4AF37]/70" />
                  <span className="h-1 w-3 rounded-full bg-[#1B2A4A]/25" />
                </div>
              </div>

              <div className="relative z-20 flex h-24 w-44 flex-col items-center justify-end overflow-hidden rounded-b-2xl rounded-t-md border-2 border-[#FFF3C4]/80 bg-gradient-to-b from-[#E5C45A] to-[#C29B32] pb-3 shadow-2xl transition-transform duration-300 group-hover:scale-[1.03]">
                <svg
                  viewBox="0 0 176 96"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  fill="none"
                >
                  <path
                    d="M0 0 L88 52 L176 0"
                    stroke="#FFF7DA"
                    strokeOpacity="0.65"
                    strokeWidth="2"
                  />
                  <path
                    d="M0 96 L64 42 M176 96 L112 42"
                    stroke="#9F7B1E"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFF7DA] bg-[#1B2A4A] text-[#F6E7BE] shadow-md transition-transform duration-300 group-hover:rotate-12">
                  <Handshake className="h-4 w-4" />
                </div>
              </div>
            </div>

            <div className="animate-coin-float-b absolute right-3 bottom-4 z-30 flex items-center gap-1.5 rounded-full border border-[#FFF3C4]/80 bg-[#243B63] px-3 py-1.5 text-white shadow-lg transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D4AF37] text-[10px] font-bold text-[#1B2A4A]">
                +
              </span>
              <span className="text-[11px] font-semibold text-[#F6E7BE] whitespace-nowrap">
                {isEn ? 'Official Partner' : 'Partner Resmi'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
