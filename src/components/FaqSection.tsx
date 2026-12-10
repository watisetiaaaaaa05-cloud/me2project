import React, { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';

interface FaqItem {
  questionId: string;
  questionEn: string;
  answerId: string;
  answerEn: string;
  hasSarahCta?: boolean;
}

interface FaqSectionProps {
  sectionId?: string;
  onOpenSarahChat?: () => void;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    questionId: 'Apa benar undangan bisa selesai dibuat dalam 5 menit?',
    questionEn: 'Can an invitation really be created in 5 minutes?',
    answerId:
      'Iya, alur pengisiannya ringkas. Setelah memilih tema di bagian Template dan melengkapi data acara serta foto, tampilan undangan langsung terbentuk dan bisa dicek hasilnya saat itu juga.',
    answerEn:
      'Yes, the flow is streamlined. Once you choose a theme under Templates and fill in your event details and photos, the live invitation is generated immediately.',
  },
  {
    questionId:
      'Bagaimana status undangan sebelum dan sesudah pembayaran Rp 25.999?',
    questionEn:
      'How does the invitation status work before and after the $2.59 payment?',
    answerId:
      'Selama belum dibayar, undangan otomatis berstatus Private (Belum Aktif) dan tombol unduh masih terkunci. Begitu Anda menyelesaikan pembayaran Rp 25.999 (All-In) lewat rekening/dompet tujuan resmi BRI, blu, GoPay, atau SeaBank, statusnya langsung berubah menjadi Publik (No Private) — Aktif 1 Tahun (360 Hari) dan undangan bisa langsung diunduh.',
    answerEn:
      'Before payment, your invitation stays Private (Inactive) with Download locked. Once $2.59 (All-In) is paid via International Card (Visa / Mastercard), PayPal (USD), or Indonesian methods (BRI, blu, GoPay, SeaBank), it turns Public (No Private) — Active 1 Year (360 Days) and Download unlocks instantly.',
  },
  {
    questionId: 'Apa saja yang bisa diubah lewat garansi revisi unlimited?',
    questionEn: 'What can be edited under the unlimited revision guarantee?',
    answerId:
      'Selama masa aktif 1 tahun (360 hari), Anda bebas mengubah tulisan nama, tanggal atau jam acara, titik Google Maps, foto, rekening angpao, hingga mengganti tema kapan saja tanpa biaya tambahan.',
    answerEn:
      'Throughout the 1-year (360-day) active period, you can update names, dates, times, Google Maps pins, photos, gift accounts, or even switch themes anytime at zero extra cost.',
  },
  {
    questionId: 'Metode pembayaran apa saja yang bisa digunakan?',
    questionEn: 'Which payment methods are supported?',
    answerId:
      'Anda bisa membayar melalui tujuan transfer resmi me2project: BRI (3719 0100 2889 509), SeaBank (9013 0318 3921), blu (085712263127), dan GoPay (085815784979).',
    answerEn:
      'You can pay via International USD options (Visa / Mastercard & PayPal) as well as official Indonesian transfer destinations: BRI, SeaBank, blu, and GoPay.',
  },
  {
    questionId: 'Ke mana saya harus menghubungi jika ada kendala?',
    questionEn: 'Where should I reach out if I encounter any issues?',
    answerId:
      'Jika ada kendala teknis, pertanyaan pengisian data, atau konfirmasi pembayaran, silakan kirim pesan lewat formulir di bagian Contact ke undanganbymy@gmail.com atau tanya langsung ke Sarah di pojok kanan bawah.',
    answerEn:
      'If you experience technical issues or need payment confirmation help, send us a message via the Contact form to undanganbymy@gmail.com or chat directly with Sarah at the bottom right.',
    hasSarahCta: true,
  },
];

export const FaqSection: React.FC<FaqSectionProps> = ({
  sectionId,
  onOpenSarahChat,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id={sectionId}
      className="scroll-mt-20 bg-[#FAF6F0] py-14 lg:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl lg:text-4xl">
            FAQ
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#111827] sm:text-base">
            {isEn
              ? 'Frequently asked questions about creating invitations, payment status, and 1-year (360-day) active access.'
              : 'Pertanyaan yang sering ditanyakan seputar pembuatan undangan, status pembayaran, dan masa aktif 1 tahun (360 hari).'}
          </p>
        </div>

        <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-4">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;
            const question = isEn ? item.questionEn : item.questionId;
            const answer = isEn ? item.answerEn : item.answerId;

            return (
              <div
                key={item.questionId}
                className={`overflow-hidden rounded-xl border bg-[#F7F2E9] transition-colors duration-150 ${
                  isOpen
                    ? 'border-[#1B2A4A]'
                    : 'border-[#E6DEC8] hover:border-[#1B2A4A]/50'
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(index)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#EFE8DA]/60 sm:px-6 sm:py-5 cursor-pointer"
                  >
                    <span className="font-display text-base font-semibold leading-snug text-[#111827] sm:text-lg">
                      {question}
                    </span>
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                          : 'border-[#D9CEBA] bg-[#FAF6F0] text-[#111827]'
                      }`}
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="border-t border-[#E6DEC8] bg-[#FAF6F0] px-5 pt-3.5 pb-5 sm:px-6 sm:pb-6"
                  >
                    <p className="text-sm leading-relaxed text-[#111827] sm:text-base">
                      {answer}
                    </p>
                    {item.hasSarahCta && onOpenSarahChat && (
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={onOpenSarahChat}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#243B63] sm:text-sm cursor-pointer"
                        >
                          <MessageCircle className="h-4 w-4 shrink-0 text-blue-200" />
                          <span>
                            {isEn ? 'Ask Sarah Now' : 'Tanya Sarah Sekarang'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
