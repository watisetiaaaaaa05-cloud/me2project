import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, X } from 'lucide-react';
import sarahAvatar from '../assets/images/sarah_cs_avatar_1794989971179.jpg';
import { useSiteLanguage } from '../context/LanguageContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface SarahChatWidgetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const WELCOME_ID =
  'Halo! Saya Sarah dari layanan pelanggan me2project. Ada yang ingin ditanyakan seputar pembuatan undangan Rp 25.999 (harga normal Rp 59.000, aktif 1 tahun / 360 hari), Paket Hemat, cara bayar, atau ada kendala?';
const WELCOME_EN =
  'Hello! I am Sarah from me2project customer support. Do you have any questions about creating an invitation for $2.59 (regularly $5.99, active 1 year / 360 days), Value Bundles, payment options, or need any help?';

const QUICK_PROMPTS_ID = [
  'Apa saja fitur dalam harga Rp 25.999?',
  'Apa beda Paket Normal Rp 149.000 & Paket Medium Rp 249.000?',
  'Bagaimana status undangan sebelum & sesudah dibayar?',
  'Ke mana harus hubungi jika ada kendala?',
];

const QUICK_PROMPTS_EN = [
  'What is included in the $2.59 template?',
  'What is inside the $12.99 & $19.99 Value Bundles?',
  'What changes before vs after payment?',
  'How can I reach customer support?',
];

export const SarahChatWidget: React.FC<SarahChatWidgetProps> = ({
  isOpen,
  onOpenChange,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const [showGreetingBubble, setShowGreetingBubble] = useState(false);
  const [greetingDismissed, setGreetingDismissed] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'sarah-welcome', role: 'assistant', text: isEn ? WELCOME_EN : WELCOME_ID },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'sarah-welcome'
        ? [{ id: 'sarah-welcome', role: 'assistant', text: isEn ? WELCOME_EN : WELCOME_ID }]
        : prev
    );
  }, [isEn]);

  useEffect(() => {
    if (greetingDismissed || isOpen) {
      setShowGreetingBubble(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowGreetingBubble(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [greetingDismissed, isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => !m.isError)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text:
              data.error ||
              (isEn
                ? 'Sorry, there was an issue reaching Sarah. Please try again.'
                : 'Maaf, terjadi kendala saat menghubungi layanan Sarah. Silakan coba lagi.'),
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `sarah-${Date.now()}`,
          role: 'assistant',
          text: data.reply as string,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: isEn
            ? 'Connection to the server was interrupted. Please send your message again.'
            : 'Koneksi ke server sedang terganggu. Silakan coba kirim pesan kembali.',
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleOpenChat = () => {
    setGreetingDismissed(true);
    setShowGreetingBubble(false);
    onOpenChange(true);
  };

  const quickPrompts = isEn ? QUICK_PROMPTS_EN : QUICK_PROMPTS_ID;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {/* Interactive Live Chat Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Live Chat Sarah Customer Service me2project"
          className="flex h-[480px] max-h-[78vh] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl"
        >
          {/* Navy Blue Live Chat Header with Professional CS Avatar */}
          <div className="flex items-center justify-between gap-3 bg-[#1B2A4A] px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 shrink-0">
                <img
                  src={sarahAvatar}
                  alt="Sarah — Customer Service me2project"
                  className="h-10 w-10 rounded-full border border-[#D4AF37]/70 object-cover object-top"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#1B2A4A]"
                />
              </div>
              <div>
                <p className="font-display text-base font-semibold leading-tight text-white">
                  Sarah
                </p>
                <p className="text-[11px] text-blue-100/90">
                  {isEn
                    ? 'me2project Customer Support · Online'
                    : 'Layanan Pelanggan me2project · Online'}
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label={isEn ? 'Close Sarah chat' : 'Tutup jendela obrolan Sarah'}
              onClick={() => onOpenChange(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF9F6] p-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line sm:text-sm ${
                      isUser
                        ? 'rounded-br-sm bg-[#1B2A4A] text-white'
                        : msg.isError
                        ? 'rounded-bl-sm border border-amber-300 bg-amber-50 text-amber-900'
                        : 'rounded-bl-sm border border-[#E2E8F0] bg-white text-[#1E293B]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs text-[#475569]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B2A4A]" />
                  <span>
                    {isEn ? 'Sarah is typing...' : 'Sarah sedang mengetik...'}
                  </span>
                </div>
              </div>
            )}

            {/* Starter Quick Prompts shown when only initial greeting is present */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-medium text-[#475569]">
                  {isEn ? 'Quick questions:' : 'Pertanyaan cepat:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-lg border border-[#1B2A4A]/25 bg-white px-2.5 py-1.5 text-left text-[11px] font-medium text-[#1B2A4A] transition-colors hover:border-[#1B2A4A] hover:bg-blue-50 cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-3"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                isEn ? 'Ask about me2project...' : 'Tanyakan seputar me2project...'
              }
              disabled={isLoading}
              aria-label={isEn ? 'Type question for Sarah' : 'Ketik pertanyaan untuk Sarah'}
              className="min-h-[42px] flex-1 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1E293B] outline-none transition-colors focus:border-[#1B2A4A] focus:bg-white sm:text-sm"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label={isEn ? 'Send message to Sarah' : 'Kirim pesan ke Sarah'}
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-[#1B2A4A] text-white transition-colors hover:bg-[#243B63] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Auto Floating Greeting Bubble */}
      {showGreetingBubble && !isOpen && (
        <div className="relative max-w-[290px] rounded-2xl border border-[#CBD5E1] bg-white p-3.5 pr-8 text-xs leading-relaxed text-[#1E293B] shadow-xl sm:max-w-[310px]">
          <button
            type="button"
            aria-label={isEn ? 'Close Sarah greeting' : 'Tutup sapaan Sarah'}
            onClick={(e) => {
              e.stopPropagation();
              setGreetingDismissed(true);
              setShowGreetingBubble(false);
            }}
            className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleOpenChat}
            className="text-left cursor-pointer"
          >
            <span>
              {isEn
                ? 'Hi! Need any help creating your me2project digital invitation? Ask Sarah right here!'
                : 'Halo! Ada yang bisa Sarah bantu seputar undangan digital me2project? Tanyakan di sini ya! 😊'}
            </span>
          </button>
        </div>
      )}

      {/* Floating Customer Service Button with Circular Photo Avatar + Green Online Dot */}
      <button
        type="button"
        onClick={() => (isOpen ? onOpenChange(false) : handleOpenChat())}
        aria-label={
          isOpen
            ? isEn
              ? 'Close Sarah chat'
              : 'Tutup live chat Sarah'
            : 'Live Chat Sarah — me2project Support'
        }
        aria-expanded={isOpen}
        className="inline-flex min-h-[50px] items-center gap-2.5 rounded-full border border-[#243B63] bg-[#1B2A4A] py-1.5 pr-4 pl-2 text-xs font-semibold text-white shadow-xl transition-transform duration-150 hover:scale-[1.03] hover:bg-[#243B63] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] sm:pr-5 sm:text-sm cursor-pointer"
      >
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
          <img
            src={sarahAvatar}
            alt="Sarah"
            className="h-9 w-9 rounded-full border border-[#D4AF37]/75 object-cover object-top"
          />
          <span
            aria-hidden="true"
            className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#1B2A4A]"
          />
        </span>
        <span className="whitespace-nowrap">Sarah</span>
      </button>
    </div>
  );
};
