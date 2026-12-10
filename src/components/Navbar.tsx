import React, { useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { useSiteLanguage } from '../context/LanguageContext';
import { AuthModalMode, NavTab, UserSession } from '../types/invitation';

interface NavbarProps {
  activeTab: NavTab;
  activeAuthMode: AuthModalMode | null;
  currentUser: UserSession | null;
  isDashboardView?: boolean;
  onSelectTab: (tab: NavTab) => void;
  onOpenAuth: (mode: AuthModalMode) => void;
  onOpenDashboard: () => void;
}

const NAV_ITEMS: { id: NavTab; labelId: string; labelEn: string }[] = [
  { id: 'home', labelId: 'Home', labelEn: 'Home' },
  { id: 'template', labelId: 'Template', labelEn: 'Templates' },
  { id: 'tools', labelId: 'Tools', labelEn: 'Tools' },
  { id: 'artikel', labelId: 'Artikel', labelEn: 'Articles' },
  { id: 'tentang', labelId: 'Tentang', labelEn: 'About' },
  { id: 'contact', labelId: 'Contact', labelEn: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  activeAuthMode,
  currentUser,
  isDashboardView = false,
  onSelectTab,
  onOpenAuth,
  onOpenDashboard,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang } = useSiteLanguage();
  const isEn = lang === 'en';

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const handleAuthClick = (mode: AuthModalMode) => {
    onOpenAuth(mode);
    setMobileMenuOpen(false);
  };

  const firstName =
    currentUser?.fullName?.trim().split(/\s+/)[0] ||
    currentUser?.email?.trim().split('@')[0] ||
    (isEn ? 'Account' : 'Akun');

  return (
    <header className="sticky top-0 z-50 border-b border-[#E6DEC8] bg-[#FAF6F0]/95 backdrop-blur-md">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 sm:h-[68px]">
          {/* Left: Official M2P Monogram Logo (Transparent PNG) + me2project Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            aria-label={
              isEn ? 'Back to me2project Home' : 'Kembali ke Home me2project'
            }
            className="inline-flex items-center gap-2 border-0 bg-transparent p-0 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B2A4A] cursor-pointer"
          >
            <img
              src="/assets/m2p_logo_transparent.png"
              alt="Logo M2P me2project"
              className="h-8 w-auto object-contain mix-blend-multiply sm:h-9"
            />
            <span className="font-display text-lg font-semibold tracking-tight text-[#111827] sm:text-xl">
              me2project
            </span>
          </button>

          {/* Desktop Single-Row Uniform Navigation: Home .. Registrasi, ID/EN, Login */}
          <nav
            aria-label={isEn ? 'Main Navigation' : 'Navigasi Utama'}
            className="hidden lg:flex lg:flex-1 lg:items-center lg:justify-between lg:pl-5 xl:pl-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id && activeAuthMode === null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-1.5 text-[13px] font-medium xl:text-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B2A4A] ${
                    isActive
                      ? 'text-[#0F172A] font-semibold'
                      : 'text-[#111827] hover:text-[#1B2A4A]'
                  }`}
                >
                  {isEn ? item.labelEn : item.labelId}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#1B2A4A] transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}

            {!currentUser ? (
              <button
                type="button"
                onClick={() => handleAuthClick('registrasi')}
                className={`relative py-1.5 text-[13px] font-medium xl:text-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B2A4A] ${
                  activeAuthMode === 'registrasi'
                    ? 'text-[#0F172A] font-semibold'
                    : 'text-[#111827] hover:text-[#1B2A4A]'
                }`}
              >
                {isEn ? 'Register' : 'Registrasi'}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#1B2A4A] transition-opacity duration-150 ${
                    activeAuthMode === 'registrasi'
                      ? 'opacity-100'
                      : 'opacity-0'
                  }`}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenDashboard();
                  setMobileMenuOpen(false);
                }}
                className={`relative py-1.5 text-[13px] font-medium xl:text-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B2A4A] ${
                  isDashboardView
                    ? 'text-[#0F172A] font-semibold'
                    : 'text-[#111827] hover:text-[#1B2A4A]'
                }`}
              >
                Dashboard
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#1B2A4A] transition-opacity duration-150 ${
                    isDashboardView ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            )}

            {/* Right Controls Group: ID / EN Switch + Brown Login Button */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div
                role="group"
                aria-label={isEn ? 'Select language' : 'Pilih bahasa'}
                className="inline-flex items-center rounded-md border border-[#D9CEBA] bg-[#F7F2E9] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLang('id')}
                  aria-pressed={lang === 'id'}
                  title="Bahasa Indonesia"
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    lang === 'id'
                      ? 'bg-[#1B2A4A] text-white'
                      : 'text-[#111827] hover:bg-[#EFE8DA]'
                  }`}
                >
                  <span aria-hidden="true">🇮🇩</span>
                  <span>ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  title="English"
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[#1B2A4A] text-white'
                      : 'text-[#111827] hover:bg-[#EFE8DA]'
                  }`}
                >
                  <span aria-hidden="true">🇬🇧</span>
                  <span>EN</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAuthClick('login')}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#4A3525] px-4 py-1.5 text-[13px] font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[#3A291C] xl:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A3525]"
              >
                {currentUser && (
                  <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{currentUser ? firstName : 'Login'}</span>
              </button>
            </div>
          </nav>

          {/* Mobile & Tablet Controls: ID/EN Switch + Login + Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <div
              role="group"
              aria-label={isEn ? 'Select language' : 'Pilih bahasa'}
              className="inline-flex items-center rounded-md border border-[#D9CEBA] bg-[#F7F2E9] p-0.5"
            >
              <button
                type="button"
                onClick={() => setLang('id')}
                aria-pressed={lang === 'id'}
                className={`inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  lang === 'id'
                    ? 'bg-[#1B2A4A] text-white'
                    : 'text-[#111827]'
                }`}
              >
                <span aria-hidden="true">🇮🇩</span>
                <span>ID</span>
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#1B2A4A] text-white'
                    : 'text-[#111827]'
                }`}
              >
                <span aria-hidden="true">🇬🇧</span>
                <span>EN</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleAuthClick('login')}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#4A3525] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3A291C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentUser && (
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{currentUser ? firstName : 'Login'}</span>
            </button>

            <button
              type="button"
              aria-label={
                mobileMenuOpen
                  ? isEn
                    ? 'Close menu'
                    : 'Tutup menu'
                  : isEn
                  ? 'Open menu'
                  : 'Buka menu'
              }
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1B2A4A]/25 bg-white text-[#1B2A4A] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B2A4A]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Clean Drawer (No Contoh item) */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E6DEC8] bg-[#FAF6F0] px-4 py-3 lg:hidden">
          <nav
            aria-label={isEn ? 'Mobile Navigation' : 'Navigasi Seluler'}
            className="flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id && activeAuthMode === null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex min-h-[44px] items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EFE8DA] text-[#111827] font-semibold border border-[#1B2A4A]/20'
                      : 'text-[#111827] hover:bg-[#F7F2E9] hover:text-[#1B2A4A]'
                  }`}
                >
                  <span>{isEn ? item.labelEn : item.labelId}</span>
                  {isActive && (
                    <span className="text-xs font-semibold text-[#1B2A4A]">
                      {isEn ? 'Active' : 'Aktif'}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#E2E8F0] pt-3">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    onOpenDashboard();
                    setMobileMenuOpen(false);
                  }}
                  className="flex min-h-[44px] items-center justify-center rounded-md border border-[#1B2A4A] bg-white px-3 py-2 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#EFF4FA] cursor-pointer"
                >
                  Dashboard
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleAuthClick('registrasi')}
                  className="flex min-h-[44px] items-center justify-center rounded-md border border-[#1B2A4A] bg-white px-3 py-2 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#EFF4FA] cursor-pointer"
                >
                  {isEn ? 'Register' : 'Registrasi'}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleAuthClick('login')}
                className="flex min-h-[44px] items-center justify-center rounded-full bg-[#4A3525] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3A291C] cursor-pointer"
              >
                {currentUser ? firstName : 'Login'}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
