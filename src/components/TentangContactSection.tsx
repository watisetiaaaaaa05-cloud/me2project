import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';

interface TentangContactSectionProps {
  sectionId?: string;
  onOpenSarahChat: () => void;
}

const SUPPORT_SCOPE_ID = [
  'Kendala teknis saat mengisi teks, foto, atau denah lokasi',
  'Bantuan konfirmasi pembayaran Rp 25.999 & buka status private',
  'Pertanyaan revisi konten selama masa aktif 1 tahun (360 hari)',
  'Konsultasi pemilihan tema acara sebelum undangan dibagikan',
];

const SUPPORT_SCOPE_EN = [
  'Technical help when filling in text, photos, or location maps',
  'Payment confirmation support ($2.59) & unlocking private status',
  'Content revision assistance throughout the 1-year (360-day) active period',
  'Guidance on picking the right theme before sharing with guests',
];

export const TentangContactSection: React.FC<TentangContactSectionProps> = ({
  sectionId = 'tentang',
  onOpenSarahChat,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(
    'Kendala Pembuatan Undangan me2project'
  );
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preparedGmailUrl, setPreparedGmailUrl] = useState<string | null>(null);

  const buildGmailComposeUrl = () => {
    const cleanSubject =
      subject.trim() ||
      (isEn
        ? 'me2project User Support Inquiry'
        : 'Bantuan Kendala Pengguna me2project');
    const bodyText = isEn
      ? [
          `Hello me2project Team,`,
          ``,
          `Name: ${name.trim()}`,
          `Sender Email: ${email.trim()}`,
          `Subject: ${cleanSubject}`,
          ``,
          `Issue / Question details:`,
          message.trim(),
        ].join('\n')
      : [
          `Halo Tim me2project,`,
          ``,
          `Nama: ${name.trim()}`,
          `Email Pengirim: ${email.trim()}`,
          `Perihal: ${cleanSubject}`,
          ``,
          `Detail kendala / pertanyaan:`,
          message.trim(),
        ].join('\n');

    return `https://mail.google.com/mail/?view=cm&fs=1&to=undanganbymy@gmail.com&su=${encodeURIComponent(
      cleanSubject
    )}&body=${encodeURIComponent(bodyText)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError(
        isEn
          ? 'Please enter your name first.'
          : 'Mohon masukkan nama Anda terlebih dahulu.'
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(
        isEn
          ? 'Please enter a valid active email address.'
          : 'Mohon masukkan alamat email aktif Anda yang valid.'
      );
      return;
    }

    if (!subject.trim()) {
      setError(
        isEn
          ? 'Please enter a subject or issue.'
          : 'Mohon isi subjek atau kendala yang sedang dialami.'
      );
      return;
    }

    if (!message.trim()) {
      setError(
        isEn
          ? 'Please describe your issue or question.'
          : 'Mohon tuliskan detail kendala atau pertanyaan Anda.'
      );
      return;
    }

    const gmailUrl = buildGmailComposeUrl();
    setPreparedGmailUrl(gmailUrl);

    const anchor = document.createElement('a');
    anchor.href = gmailUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const supportScope = isEn ? SUPPORT_SCOPE_EN : SUPPORT_SCOPE_ID;

  return (
    <section
      id={sectionId}
      className="scroll-mt-20 border-b border-[#E6DEC8] bg-[#FAF6F0] py-12 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] text-balance sm:text-3xl lg:text-4xl">
            {isEn
              ? 'Need Help With Your Invitation? Contact Us'
              : 'Ada Kendala Saat Membuat Undangan? Hubungi Kami'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#111827] sm:text-base">
            {isEn
              ? 'We built me2project so anyone can prepare a digital invitation in 5 minutes. If you run into any issue while editing, paying, or sharing, our team is ready to help directly via Gmail.'
              : 'Kami membuat me2project supaya siapa pun bisa menyiapkan undangan digital dalam 5 menit. Jika menemui kendala saat mengedit, membayar, atau membagikan undangan, tim kami siap membantu langsung lewat Gmail.'}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="rounded-2xl border border-[#E6DEC8] bg-[#F7F2E9] p-6 sm:p-8 lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#4A3525]">
              {isEn ? 'User Assistance' : 'Bantuan Pengguna'}
            </p>
            <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[#111827] sm:text-2xl">
              {isEn
                ? 'About Service & Issue Support'
                : 'Tentang Layanan & Penanganan Kendala'}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#111827]">
              {isEn ? (
                <>
                  Every invitation on me2project costs{' '}
                  <span className="inline-flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                    <span className="text-xs font-medium text-[#64748B] line-through">
                      $5.99
                    </span>
                    <strong className="font-bold text-[#111827]">
                      $2.59 (All-In)
                    </strong>
                  </span>{' '}
                  with 1 full year (360 days) active access and unlimited
                  revisions. Reach out anytime if you get stuck.
                </>
              ) : (
                <>
                  Setiap undangan di me2project berharga{' '}
                  <span className="inline-flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                    <span className="text-xs font-medium text-[#64748B] line-through">
                      Rp 59.000
                    </span>
                    <strong className="font-bold text-[#111827]">
                      Rp 25.999 (All-In)
                    </strong>
                  </span>{' '}
                  dengan masa aktif 1 tahun (360 hari) dan revisi kapan saja.
                  Kalau ada langkah yang terasa bingung, langsung sampaikan ke
                  tim kami.
                </>
              )}
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-[#E6DEC8] pt-5 text-sm text-[#111827]">
              {supportScope.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B2A4A]" />
                  <span className="tabular-nums">{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DEC8] pt-5">
              <div className="flex items-center gap-2 text-xs text-[#111827]">
                <Mail className="h-4 w-4 shrink-0 text-[#1B2A4A]" />
                <span className="font-semibold text-[#111827]">
                  undanganbymy@gmail.com
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenSarahChat}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#1B2A4A] bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EFE8DA] cursor-pointer"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#1B2A4A]" />
                <span>{isEn ? 'Ask Sarah' : 'Tanya Sarah'}</span>
              </button>
            </div>
          </div>

          <div
            id="contact"
            className="scroll-mt-24 rounded-2xl border border-[#E6DEC8] bg-[#F7F2E9] p-6 sm:p-8 lg:col-span-7"
          >
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#4A3525]">
              {isEn ? 'Send Support Message' : 'Kirim Pesan Bantuan'}
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#111827]">
              {isEn
                ? 'Send a Message to me2project Gmail'
                : 'Kirim Pesan ke Gmail me2project'}
            </h3>
            <p className="mt-1.5 text-sm text-[#111827]">
              {isEn ? (
                <>
                  Write your issue or question below to send directly to{' '}
                  <span className="font-semibold text-[#111827]">
                    undanganbymy@gmail.com
                  </span>
                  .
                </>
              ) : (
                <>
                  Tuliskan kendala atau pertanyaan Anda di bawah agar langsung
                  terarah ke{' '}
                  <span className="font-semibold text-[#111827]">
                    undanganbymy@gmail.com
                  </span>
                  .
                </>
              )}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            {preparedGmailUrl && (
              <div className="mt-4 rounded-xl border border-[#1B2A4A]/30 bg-[#FAF6F0] p-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B2A4A]" />
                  <div className="text-xs leading-relaxed text-[#111827] sm:text-sm">
                    <p className="font-semibold text-[#111827]">
                      {isEn
                        ? 'Gmail draft ready to send to undanganbymy@gmail.com'
                        : 'Draf Gmail siap dikirim ke undanganbymy@gmail.com'}
                    </p>
                    <p className="mt-1">
                      {isEn
                        ? 'If the Gmail compose window did not open automatically, click below:'
                        : 'Jika jendela compose Gmail belum terbuka otomatis, klik tautan langsung di bawah ini:'}
                    </p>
                    <a
                      href={preparedGmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#1B2A4A] underline underline-offset-2 hover:text-[#243B63]"
                    >
                      <span>
                        {isEn
                          ? 'Open Gmail Compose Window'
                          : 'Buka Jendela Compose Gmail'}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-[#111827]"
                  >
                    {isEn ? 'Name' : 'Nama'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      isEn ? 'e.g. Nadia Larasati' : 'Contoh: Nadia Larasati'
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-[#FFFDF9]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-[#111827]"
                  >
                    {isEn ? 'Your Email' : 'Email Anda'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@gmail.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-[#FFFDF9]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-sm font-semibold text-[#111827]"
                >
                  {isEn ? 'Subject / Issue' : 'Subjek / Kendala'}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={
                    isEn
                      ? 'e.g. Photo upload or payment confirmation help'
                      : 'Contoh: Kendala unggah foto / konfirmasi pembayaran'
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-[#FFFDF9]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-[#111827]"
                >
                  {isEn
                    ? 'Issue Details or Question'
                    : 'Detail Kendala atau Pertanyaan'}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Tell us which step you need help with so our team can assist right away...'
                      : 'Ceritakan bagian mana yang mengalami kendala supaya kami bisa langsung bantu...'
                  }
                  className="mt-1.5 w-full rounded-md border border-[#D9CEBA] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B2A4A] focus:bg-[#FFFDF9]"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] sm:w-auto cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {isEn ? 'Send via Gmail' : 'Kirim Pesan via Gmail'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
