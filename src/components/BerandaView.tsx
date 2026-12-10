import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import {
  FilterCategory,
  InvitationTemplate,
  SediaServiceItem,
} from '../types/invitation';
import { ArticlesSection } from './ArticlesSection';
import { BrandPartnersSection } from './BrandPartnersSection';
import { CatalogGallerySection } from './CatalogGallerySection';
import { CustomerReviewsSection } from './CustomerReviewsSection';
import { ExamplesShowcaseSection } from './ExamplesShowcaseSection';
import { FaqSection } from './FaqSection';
import { GabungMitraBanner } from './GabungMitraBanner';
import { HeroMultiPhoneShowcase } from './HeroMultiPhoneShowcase';
import { TentangContactSection } from './TentangContactSection';
import { ToolsSection } from './ToolsSection';

interface BerandaViewProps {
  selectedCatalogCategory: FilterCategory;
  onSelectTemplate: (template: InvitationTemplate) => void;
  onSelectSediaService: (service: SediaServiceItem) => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenSarahChat: () => void;
  onOpenShareFlow: (targetSlide?: 2 | 3) => void;
  onOpenStep4Flow?: () => void;
}

export const BerandaView: React.FC<BerandaViewProps> = ({
  selectedCatalogCategory,
  onSelectTemplate,
  onSelectSediaService,
  onScrollToSection,
  onOpenSarahChat,
  onOpenShareFlow,
  onOpenStep4Flow,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  return (
    <div>
      {/* 1. HOME / HERO SECTION */}
      <section
        id="home"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-6 pb-12 sm:px-6 sm:pt-10 sm:pb-14 lg:px-8 lg:pt-14 lg:pb-16"
      >
        <div className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Mobile TOP (order-1) / Desktop RIGHT (lg:order-2) */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <HeroMultiPhoneShowcase />
          </div>

          {/* Mobile BELOW (order-2) / Desktop LEFT (lg:order-1) */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <h1 className="font-display text-2xl font-semibold leading-[1.28] tracking-tight text-[#111827] text-balance sm:text-4xl lg:text-[38px]">
              {isEn ? (
                <>
                  Event Getting Closer, Invitation Not Ready Yet? Create yours
                  on me2project ready{' '}
                  <span className="mt-1 inline-block rounded-lg bg-blue-100 px-3 py-1 text-blue-900">
                    in 5 minutes.
                  </span>
                </>
              ) : (
                <>
                  Acara Makin Dekat, Undangan Belum Siap? Ayo bikin di
                  me2project selesai{' '}
                  <span className="mt-1 inline-block rounded-lg bg-blue-100 px-3 py-1 text-blue-900">
                    dalam 5 menit.
                  </span>
                </>
              )}
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-[#111827] sm:text-base">
              {isEn ? (
                <>
                  Create neat, practical digital invitations straight from your
                  phone, on me2project starting from{' '}
                  <span className="inline-flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                    <span className="text-xs font-medium text-[#64748B] line-through sm:text-sm">
                      $5.99
                    </span>
                    <strong className="font-bold text-[#111827]">$2.59</strong>
                  </span>
                  .
                </>
              ) : (
                <>
                  Buat undangan digital rapi dan praktis langsung dari HP, di
                  me2project harga mulai dari{' '}
                  <span className="inline-flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                    <span className="text-xs font-medium text-[#64748B] line-through sm:text-sm">
                      Rp 59.000
                    </span>
                    <strong className="font-bold text-[#111827]">
                      Rp 25.999
                    </strong>
                  </span>
                  .
                </>
              )}
            </p>

            {/* Touch-Friendly Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={() => onScrollToSection('template')}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#243B63] sm:w-auto cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
              >
                <span>{isEn ? 'Choose Template' : 'Pilih Template'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onScrollToSection('sedia')}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-md border border-[#1B2A4A] bg-[#FAF6F0] px-5 py-3 text-sm font-semibold text-[#111827] transition-colors duration-150 hover:bg-[#EFE8DA] sm:w-auto cursor-pointer"
              >
                {isEn ? 'View Available' : 'Lihat Sedia'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BEKERJA SAMA */}
      <BrandPartnersSection sectionId="bekerja-sama" />

      {/* 3. SEDIA KHUSUS PAKET HEMAT */}
      <ExamplesShowcaseSection
        sectionId="sedia"
        onSelectService={onSelectSediaService}
      />

      {/* 4. TEMPLATE */}
      <div className="bg-[#FAF6F0]">
        <CatalogGallerySection
          sectionId="template"
          initialCategory={selectedCatalogCategory}
          onSelectTemplate={onSelectTemplate}
        />
      </div>

      {/* 4B. ULASAN PELANGGAN ME2PROJECT */}
      <CustomerReviewsSection sectionId="ulasan" />

      {/* 5. TOOLS */}
      <ToolsSection
        sectionId="tools"
        onStartCreate={() => onScrollToSection('template')}
        onOpenShareFlow={onOpenShareFlow}
        onOpenStep4Flow={onOpenStep4Flow}
      />

      {/* 6. ARTIKEL */}
      <ArticlesSection sectionId="artikel" />

      {/* 7. BANNER AJAKAN GABUNG MITRA */}
      <GabungMitraBanner sectionId="gabung-mitra" />

      {/* 8. TENTANG & CONTACT TERPADU */}
      <TentangContactSection
        sectionId="tentang"
        onOpenSarahChat={onOpenSarahChat}
      />

      {/* 9. FAQ */}
      <FaqSection sectionId="faq-section" onOpenSarahChat={onOpenSarahChat} />
    </div>
  );
};
