import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, Eye, Monitor, Smartphone, X } from 'lucide-react';
import {
  FILTER_CATEGORIES,
  INVITATION_TEMPLATES,
  STYLE_FILTERS,
} from '../data/templates';
import {
  FilterCategory,
  InvitationTemplate,
  StyleFilter,
} from '../types/invitation';
import { DualIphoneTemplateMockup } from './DualIphoneTemplateMockup';
import { MobileInvitationPreview } from './MobileInvitationPreview';
import { useSiteLanguage } from '../context/LanguageContext';

const TEMPLATE_CARD_PASTEL_BGS = [
  '#DCE8FA',
  '#D7ECEA',
  '#EFE3D5',
  '#E7E0D4',
  '#F7DCE4',
  '#F6E2D5',
  '#DCEADF',
  '#E4E6EB',
  '#E1EAFA',
  '#F3EAD8',
  '#EADAD6',
  '#E6F2E8',
  '#E5EFE6',
  '#F2E9DF',
  '#DFE6F2',
  '#E3EEF2',
  '#E5E3E0',
];

interface CatalogGallerySectionProps {
  initialCategory?: FilterCategory;
  onSelectTemplate: (template: InvitationTemplate) => void;
  sectionId?: string;
}

export const CatalogGallerySection: React.FC<CatalogGallerySectionProps> = ({
  initialCategory = 'Semua Kategori',
  onSelectTemplate,
  sectionId,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>(initialCategory);
  const [selectedStyle, setSelectedStyle] = useState<StyleFilter>('Semua Gaya');
  const [previewTemplate, setPreviewTemplate] =
    useState<InvitationTemplate | null>(null);
  const [previewWideView, setPreviewWideView] = useState(false);

  const categoryLabel = (cat: FilterCategory): string => {
    if (!isEn) return cat;
    const map: Record<FilterCategory, string> = {
      'Semua Kategori': 'All Categories',
      Pernikahan: 'Wedding',
      'Ulang Tahun': 'Birthday',
      'Acara Bisnis': 'Business Event',
      'Acara Keluarga': 'Family Event',
    };
    return map[cat] || cat;
  };

  const styleLabel = (style: StyleFilter): string => {
    if (!isEn) return style;
    const map: Record<StyleFilter, string> = {
      'Semua Gaya': 'All Styles',
      'Sedang Tren': 'Trending',
      New: 'New',
    };
    return map[style] || style;
  };

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const filteredTemplates = INVITATION_TEMPLATES.filter((template) => {
    const matchesCategory =
      selectedCategory === 'Semua Kategori' ||
      template.category === selectedCategory;

    const matchesStyle =
      selectedStyle === 'Semua Gaya' ||
      (selectedStyle === 'Sedang Tren' && Boolean(template.isTrending)) ||
      (selectedStyle === 'New' && Boolean(template.isNew));

    return matchesCategory && matchesStyle;
  });

  return (
    <section
      id={sectionId}
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-18"
    >
      {/* Centered Clean Catalog Header */}
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl lg:text-4xl">
          {isEn ? 'Templates' : 'Template'}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#111827] sm:mt-3 sm:text-base">
          {isEn ? (
            <>
              Try a live preview of each invitation or click{' '}
              <strong className="font-semibold text-[#111827]">
                Use Template
              </strong>{' '}
              to start filling in your event details.
            </>
          ) : (
            <>
              Coba pratinjau langsung tampilan undangan atau klik{' '}
              <strong className="font-semibold text-[#111827]">
                Gunakan Template
              </strong>{' '}
              untuk mulai mengisi data undangan Anda.
            </>
          )}
        </p>
      </div>

      {/* Side-by-Side Filter Bar */}
      <div className="mt-7 flex flex-col gap-4 rounded-xl border border-[#E6DEC8] bg-[#F7F2E9] p-4 sm:p-5 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="w-full md:max-w-xs">
          <label
            htmlFor="catalog-category-select"
            className="block text-xs font-semibold tracking-wider uppercase text-[#111827]"
          >
            {isEn ? 'Event Category' : 'Kategori Acara'}
          </label>
          <div className="relative mt-2">
            <select
              id="catalog-category-select"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as FilterCategory)
              }
              className="min-h-[44px] w-full appearance-none rounded-md border border-[#D9CEBA] bg-[#FAF6F0] pr-10 pl-3.5 py-2.5 text-sm font-medium text-[#111827] outline-none transition-colors focus:border-[#B08D57] focus:bg-[#FFFDF9] cursor-pointer"
            >
              {FILTER_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {categoryLabel(category)}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#111827]"
            />
          </div>
        </div>

        <div className="w-full md:w-auto">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#111827]">
            {isEn ? 'Design Style' : 'Pilihan Gaya Desain'}
          </p>
          <div
            role="tablist"
            aria-label={isEn ? 'Design style filter' : 'Filter Pilihan Gaya Desain'}
            className="mt-2 flex flex-wrap items-center gap-2"
          >
            {STYLE_FILTERS.map((styleOption) => {
              const isSelected = selectedStyle === styleOption;
              return (
                <button
                  key={styleOption}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setSelectedStyle(styleOption)}
                  className={`min-h-[44px] flex-1 rounded-md border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:flex-none ${
                    isSelected
                      ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                      : 'border-[#D9CEBA] bg-[#FAF6F0] text-[#111827] hover:border-[#1B2A4A] hover:bg-[#FFFDF9] hover:text-[#1B2A4A]'
                  }`}
                >
                  {styleLabel(styleOption)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Template Cards Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E6DEC8] bg-[#F7F2E9] p-8 text-center">
          <p className="font-display text-lg font-semibold text-[#111827]">
            {isEn
              ? 'No templates match this filter combination'
              : 'Belum ada template pada kombinasi filter ini'}
          </p>
          <p className="mt-1.5 text-sm text-[#111827]">
            {isEn
              ? 'Show all styles or select another event category.'
              : 'Silakan tampilkan semua gaya atau pilih kategori acara lainnya.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua Kategori');
              setSelectedStyle('Semua Gaya');
            }}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
          >
            {isEn ? 'Show All Templates' : 'Tampilkan Semua Template'}
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {filteredTemplates.map((template, idx) => {
            const pastelBgHex =
              template.cardBgHex ||
              TEMPLATE_CARD_PASTEL_BGS[idx % TEMPLATE_CARD_PASTEL_BGS.length];
            return (
              <article
                key={template.id}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E6DEC8] bg-[#F7F2E9] transition-colors duration-150 hover:border-[#B08D57]"
              >
                <div>
                  {/* Dual Angled iPhone Mockup with Distinct Card Backdrop */}
                  <DualIphoneTemplateMockup
                    template={template}
                    pastelBgHex={pastelBgHex}
                  />

                {/* Clean Card Content: Label/Price + Concise Title Only */}
                <div className="px-5 py-4">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="uppercase tracking-wider text-[#4A3525]">
                      {template.isNew
                        ? 'New'
                        : categoryLabel(template.category)}
                    </span>
                    <div className="flex flex-wrap items-baseline justify-end gap-x-1.5 tabular-nums">
                      <span className="text-[11px] font-medium text-[#64748B] line-through">
                        {isEn ? '$5.99' : 'Rp 59.000'}
                      </span>
                      <span className="text-sm font-bold text-[#1B2A4A]">
                        {isEn ? '$2.59' : 'Rp 25.999'}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#111827]">
                    {template.name}
                  </h3>
                </div>
              </div>

              {/* Two Side-by-Side Action Buttons: Preview & Gunakan Template */}
              <div className="grid grid-cols-2 gap-2.5 border-t border-[#E6DEC8] px-5 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewWideView(false);
                    setPreviewTemplate(template);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#1B2A4A] bg-[#FAF6F0] px-3 py-2 text-xs font-semibold text-[#111827] transition-colors duration-150 hover:bg-[#EFE8DA] sm:text-sm cursor-pointer"
                >
                  <Eye className="h-4 w-4 shrink-0 text-[#1B2A4A]" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTemplate(template)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#1B2A4A] px-3 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#243B63] sm:text-sm whitespace-nowrap cursor-pointer"
                >
                  {isEn ? 'Use Template' : 'Gunakan Template'}
                </button>
              </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Interactive Preview Popup Modal */}
      {previewTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-preview-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
        >
          <div
            className={`relative my-auto w-full rounded-2xl border border-[#E6DEC8] bg-[#FAF6F0] p-5 shadow-2xl transition-all duration-300 ease-in-out sm:p-6 ${
              previewWideView ? 'max-w-2xl' : 'max-w-lg'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6DEC8] pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#4A3525]">
                  {isEn
                    ? previewWideView
                      ? 'Widescreen Preview'
                      : 'Mobile Screen Preview'
                    : previewWideView
                    ? 'Pratinjau Layar Lebar'
                    : 'Pratinjau Layar Ponsel'}{' '}
                  · {categoryLabel(previewTemplate.category)}
                </p>
                <h3
                  id="template-preview-modal-title"
                  className="mt-0.5 font-display text-xl font-semibold text-[#111827] sm:text-2xl"
                >
                  {previewTemplate.name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {(previewTemplate.themeVariant === 'anggrek-floral' ||
                  previewTemplate.themeVariant === 'olive-sage-garden' ||
                  previewTemplate.themeVariant === 'espresso-wax-seal' ||
                  previewTemplate.themeVariant === 'monochrome-swan' ||
                  previewTemplate.themeVariant === 'porcelain-blue-lace') && (
                  <div
                    role="group"
                    aria-label="Pilih ukuran tampilan pratinjau"
                    className="inline-flex items-center rounded-md border border-[#E6DEC8] bg-[#F7F2E9] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewWideView(false)}
                      className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        !previewWideView
                          ? 'bg-[#1B2A4A] text-white'
                          : 'text-[#111827] hover:text-[#1B2A4A]'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>HP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewWideView(true)}
                      className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        previewWideView
                          ? 'bg-[#1B2A4A] text-white'
                          : 'text-[#111827] hover:text-[#1B2A4A]'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      <span>Desktop</span>
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  aria-label="Tutup pratinjau template"
                  onClick={() => setPreviewTemplate(null)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E6DEC8] bg-[#F7F2E9] text-[#111827] hover:bg-[#EFE8DA] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4">
              <MobileInvitationPreview
                template={previewTemplate}
                formData={previewTemplate.defaultData}
                compact
                wideView={previewWideView}
              />
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="min-h-[44px] rounded-md border border-[#1B2A4A] bg-[#F7F2E9] px-4 py-2 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#EFE8DA] cursor-pointer"
              >
                {isEn ? 'Close Preview' : 'Tutup Pratinjau'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = previewTemplate;
                  setPreviewTemplate(null);
                  onSelectTemplate(chosen);
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                <span>
                  {isEn ? 'Use This Template' : 'Gunakan Template Ini'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
