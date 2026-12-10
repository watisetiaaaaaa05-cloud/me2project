import React from 'react';
import { useSiteLanguage } from '../context/LanguageContext';

interface BrandPartnersSectionProps {
  sectionId?: string;
}

const PARTNER_LOGOS = [
  {
    id: 'partner-1',
    src: '/assets/partner_jbs.png',
    alt: 'Logo Brand Partner JBS',
  },
  {
    id: 'partner-2',
    src: '/assets/partner_warung_ibu.png',
    alt: 'Logo Brand Partner Warung Ibu',
  },
  {
    id: 'partner-3',
    src: '/assets/partner_ope.png',
    alt: 'Logo Brand Partner OPE',
  },
  {
    id: 'partner-4',
    src: '/assets/partner_op_sales.png',
    alt: 'Logo Brand Partner OP Sales',
  },
];

export const BrandPartnersSection: React.FC<BrandPartnersSectionProps> = ({
  sectionId,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  return (
    <section id={sectionId} className="bg-[#FAF6F0] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-2xl bg-[#1B2A4A] px-6 py-6 text-center text-white shadow-sm sm:px-10 sm:py-7">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-wide text-white sm:text-xl">
            {isEn ? 'Our Partners' : 'Bekerja Sama'}
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto mt-2 h-0.5 w-10 rounded-full bg-[#D4AF37]"
          />
        </div>

        <div className="mt-5 grid grid-cols-2 items-center justify-items-center gap-6 sm:mt-6 sm:grid-cols-4 sm:gap-8">
          {PARTNER_LOGOS.map((logo) => (
            <img
              key={logo.id}
              src={logo.src}
              alt={logo.alt}
              loading="lazy"
              className="h-10 w-auto max-w-[140px] object-contain drop-shadow-[0_0_1px_rgba(255,255,255,0.75)] transition-transform duration-150 hover:scale-105 sm:h-12 sm:max-w-[165px]"
            />
          ))}
        </div>
      </div>
    </section>
  );
};
