import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { AuthModalMode, UserSession } from '../types/invitation';
import { useSiteLanguage } from '../context/LanguageContext';
import { useFirebase } from '../context/FirebaseContext';

interface StoredUser {
  fullName: string;
  email: string;
  password?: string;
  passwordSalt?: string;
  passwordHash?: string;
}

interface AuthModalProps {
  isOpen: boolean;
  initialMode: AuthModalMode;
  currentUser: UserSession | null;
  pendingTemplateName?: string | null;
  onClose: () => void;
  onAuthSuccess: (user: UserSession) => void;
  onLogout: () => void;
  onOpenDashboard: () => void;
}

const USERS_STORAGE_KEY = 'me2project_registered_users';

const readStoredUsers = (): StoredUser[] => {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredUser[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeStoredUsers = (users: StoredUser[]): boolean => {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    return true;
  } catch {
    return false;
  }
};

const createRandomSalt = (): string => {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
};

const hashPasswordWithSalt = async (
  rawPassword: string,
  salt: string
): Promise<string> => {
  const input = `${salt}:${rawPassword}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0')
    ).join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
};

const verifyUserPassword = async (
  user: StoredUser,
  candidatePassword: string
): Promise<boolean> => {
  if (!candidatePassword) return false;
  if (user.passwordHash && user.passwordSalt) {
    const computed = await hashPasswordWithSalt(
      candidatePassword,
      user.passwordSalt
    );
    return computed === user.passwordHash;
  }
  if (typeof user.password === 'string' && user.password.length > 0) {
    return user.password === candidatePassword;
  }
  return false;
};

const formatDisplayNameFromEmail = (rawEmail: string) =>
  rawEmail
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  currentUser,
  pendingTemplateName,
  onClose,
  onAuthSuccess,
  onLogout,
  onOpenDashboard,
}) => {
  const { lang } = useSiteLanguage();
  const isEn = lang === 'en';
  const {
    signInWithGoogle,
    authBusy,
    authError,
    clearAuthError,
  } = useFirebase();
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setFullName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowForgotHelp(false);
    setError(null);
    setNotice(null);
    clearAuthError();
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleGoogleSignInClick = async () => {
    setError(null);
    setNotice(null);
    const user = await signInWithGoogle();
    if (user && user.email) {
      onAuthSuccess({
        fullName:
          user.displayName?.trim() || formatDisplayNameFromEmail(user.email),
        email: user.email.trim().toLowerCase(),
      });
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(
        isEn
          ? 'Please enter a valid registered email address.'
          : 'Mohon masukkan alamat email terdaftar yang valid.'
      );
      return;
    }

    if (!password || password.length < 6) {
      setError(
        isEn
          ? 'Please enter the exact password (minimum 6 characters) created during registration.'
          : 'Mohon masukkan kata sandi asli (minimal 6 karakter) sesuai saat pendaftaran.'
      );
      return;
    }

    const users = readStoredUsers();
    const matched = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (!matched) {
      setError(
        isEn
          ? 'This email is not registered yet. Please create a new account on the Create Account tab first.'
          : 'Email ini belum terdaftar. Silakan buat akun terlebih dahulu di tab Daftar Akun Baru.'
      );
      return;
    }

    const isPasswordValid = await verifyUserPassword(matched, password);
    if (!isPasswordValid) {
      setShowForgotHelp(true);
      setError(
        isEn
          ? `Incorrect password for ${normalizedEmail}. Login requires the exact password saved during registration. If you forgot your password, please follow the official Google/email reset instruction below.`
          : `Kata sandi tidak cocok dengan kata sandi asli akun ${normalizedEmail}. Login wajib menggunakan kata sandi saat pendaftaran. Jika lupa kata sandi, silakan ikuti arahan reset resmi lewat Google/email di bawah.`
      );
      return;
    }

    // Upgrade legacy plaintext user record to salted SHA-256 hash upon verified login
    if (!matched.passwordHash && matched.password) {
      const salt = createRandomSalt();
      const hash = await hashPasswordWithSalt(password, salt);
      writeStoredUsers(
        users.map((u) =>
          u.email.toLowerCase() === normalizedEmail
            ? { fullName: u.fullName, email: u.email, passwordSalt: salt, passwordHash: hash }
            : u
        )
      );
    }

    onAuthSuccess({
      fullName:
        matched.fullName.trim() || formatDisplayNameFromEmail(matched.email),
      email: matched.email.trim().toLowerCase(),
    });
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError(
        isEn
          ? 'Please enter your full name.'
          : 'Mohon masukkan nama lengkap Anda.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(
        isEn
          ? 'Please enter a valid email address.'
          : 'Mohon masukkan alamat email yang valid.'
      );
      return;
    }

    if (password.length < 6) {
      setError(
        isEn
          ? 'Password must be at least 6 characters.'
          : 'Kata sandi minimal harus 6 karakter.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        isEn
          ? 'Password confirmation does not match.'
          : 'Konfirmasi kata sandi belum cocok.'
      );
      return;
    }

    const users = readStoredUsers();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setError(
        isEn
          ? 'This email is already registered. Please sign in on the Login tab using your registered password.'
          : 'Email ini sudah terdaftar. Silakan masuk melalui tab Login menggunakan kata sandi asli akun Anda.'
      );
      return;
    }

    const passwordSalt = createRandomSalt();
    const passwordHash = await hashPasswordWithSalt(password, passwordSalt);
    const updatedUsers: StoredUser[] = [
      ...users,
      { fullName: trimmedName, email: normalizedEmail, passwordSalt, passwordHash },
    ];
    if (!writeStoredUsers(updatedUsers)) {
      setError(
        isEn
          ? 'Unable to save registration data in this browser.'
          : 'Gagal menyimpan data pendaftaran di browser ini.'
      );
      return;
    }

    setMode('login');
    setEmail(normalizedEmail);
    setPassword('');
    setConfirmPassword('');
    setShowForgotHelp(false);
    setError(null);
    setNotice(
      isEn
        ? `Account for ${trimmedName} (${normalizedEmail}) is registered! Please sign in with your registered password.`
        : `Pendaftaran untuk ${trimmedName} (${normalizedEmail}) berhasil disimpan! Silakan Login dengan kata sandi yang baru Anda daftarkan.`
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
    >
      <div className="relative my-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Top Navy + Brown Branded Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#FAF9F6] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/m2p_logo_transparent.png"
              alt="Logo M2P me2project"
              className="h-8 w-auto object-contain mix-blend-multiply"
            />
            <div>
              <h2
                id="auth-modal-title"
                className="font-display text-xl font-semibold text-[#1B2A4A]"
              >
                {currentUser
                  ? isEn
                    ? 'me2project Account'
                    : 'Akun me2project'
                  : mode === 'login'
                  ? isEn
                    ? 'Sign in to me2project'
                    : 'Login me2project'
                  : isEn
                  ? 'Create New Account'
                  : 'Daftar Akun Baru'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            aria-label={isEn ? 'Close account modal' : 'Tutup jendela akun'}
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#1E293B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {currentUser ? (
          <div className="p-6">
            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
              <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1B2A4A]" />
              <div className="min-w-0">
                <p className="text-xs text-[#475569]">
                  {isEn ? 'Signed in as' : 'Masuk sebagai'}
                </p>
                <p className="truncate font-display text-lg font-semibold text-[#1E293B]">
                  {currentUser.fullName}
                </p>
                <p className="truncate text-xs text-[#475569]">
                  {currentUser.email}
                </p>
              </div>
            </div>

            {notice && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>{notice}</span>
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDashboard();
                }}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#1B2A4A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>
                  {isEn
                    ? 'Open Invitation Dashboard'
                    : 'Buka Dashboard Pengelola Undangan'}
                </span>
              </button>
            </div>

            <div className="mt-5 border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>{isEn ? 'Sign Out / Logout' : 'Keluar / Logout'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            {pendingTemplateName && (
              <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#B08D57]/40 bg-[#FAF7F0] px-3.5 py-2.5 text-xs text-[#4A3525]">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6E3D]" />
                <span>
                  {isEn
                    ? 'Sign in or register to immediately customize the title & URL for '
                    : 'Masuk atau daftar akun untuk langsung mengisi judul & URL template '}
                  <strong className="font-semibold text-[#1B2A4A]">
                    {pendingTemplateName}
                  </strong>
                  .
                </span>
              </div>
            )}

            {/* Google Cloud Sign-In */}
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleGoogleSignInClick()}
              className="mb-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#1E293B] shadow-2xs transition-colors hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.56-5.15 3.56-8.66z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1C6.23 6.88 8.88 4.77 12 4.77z"
                />
              </svg>
              <span>
                {authBusy
                  ? isEn
                    ? 'Connecting with Google...'
                    : 'Menghubungkan Google...'
                  : isEn
                  ? 'Continue with Google'
                  : 'Masuk Cepat dengan Google'}
              </span>
            </button>

            <div className="mb-4 flex items-center gap-3 text-[11px] font-medium text-[#64748B]">
              <span className="h-px flex-1 bg-[#E2E8F0]" />
              <span>{isEn ? 'or with email' : 'atau dengan email'}</span>
              <span className="h-px flex-1 bg-[#E2E8F0]" />
            </div>

            {/* Switch Tabs: Login vs Daftar Akun Baru */}
            <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
                className={`min-h-[40px] rounded-md text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  mode === 'login'
                    ? 'bg-[#4A3525] text-white'
                    : 'text-[#475569] hover:text-[#1E293B]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('registrasi');
                  setError(null);
                  setNotice(null);
                }}
                className={`min-h-[40px] rounded-md text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  mode === 'registrasi'
                    ? 'bg-[#1B2A4A] text-white'
                    : 'text-[#475569] hover:text-[#1E293B]'
                }`}
              >
                {isEn ? 'Create Account' : 'Daftar Akun Baru'}
              </button>
            </div>

                {notice && (
                  <div
                    role="status"
                    className="mt-4 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900 sm:text-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{notice}</span>
                  </div>
                )}

                {(error || authError) && (
                  <div
                    role="alert"
                    className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 sm:text-sm"
                  >
                    {error || authError}
                  </div>
                )}

                {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} noValidate className="mt-4 space-y-3.5">
                <div>
                  <label
                    htmlFor="auth-login-email"
                    className="block text-sm font-medium text-[#1E293B]"
                  >
                    Email
                  </label>
                  <input
                    id="auth-login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'name@email.com' : 'nama@email.com'}
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4A3525] focus:bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="auth-login-password"
                      className="block text-sm font-medium text-[#1E293B]"
                    >
                      {isEn ? 'Password' : 'Kata Sandi'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotHelp((prev) => !prev)}
                      className="text-xs font-semibold text-[#1B2A4A] hover:underline cursor-pointer"
                    >
                      {isEn ? 'Forgot password?' : 'Lupa kata sandi?'}
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="auth-login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Enter registered password'
                          : 'Masukkan kata sandi asli akun'
                      }
                      className="min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] pr-10 pl-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4A3525] focus:bg-white"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? isEn
                            ? 'Hide password'
                            : 'Sembunyikan kata sandi'
                          : isEn
                          ? 'Show password'
                          : 'Lihat kata sandi'
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#475569] hover:text-[#1E293B] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {showForgotHelp && (
                  <div className="rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#1E293B]">
                    <p className="font-semibold text-[#1B2A4A]">
                      {isEn
                        ? 'Official Password Reset via Google / Email'
                        : 'Arahan Reset Kata Sandi Resmi via Akun Google / Email'}
                    </p>
                    <p className="mt-1 text-[#475569]">
                      {isEn
                        ? 'For account security, login strictly verifies your registered password. To reset or recover access, please send a verification request from your registered Google/email account to '
                        : 'Demi keamanan akun, login hanya menerima kata sandi asli yang terdaftar. Bila perlu mengatur ulang kata sandi, silakan kirim permintaan verifikasi dari akun Google / email terdaftar Anda ke '}
                      <a
                        href={`mailto:undanganbymy@gmail.com?subject=${encodeURIComponent(
                          'Permintaan Reset Kata Sandi Akun me2project'
                        )}&body=${encodeURIComponent(
                          `Halo Tim me2project,\n\nSaya mengajukan pengaturan ulang kata sandi untuk akun email terdaftar: ${
                            email.trim() || '(isi alamat email terdaftar Anda)'
                          }\n\nTerima kasih.`
                        )}`}
                        className="font-semibold text-[#1B2A4A] underline"
                      >
                        undanganbymy@gmail.com
                      </a>
                      .
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  className="min-h-[46px] w-full rounded-md bg-[#4A3525] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3A291C] cursor-pointer"
                >
                  {isEn ? 'Sign In to Dashboard' : 'Masuk ke Dashboard'}
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleRegisterSubmit}
                noValidate
                className="mt-4 space-y-3.5"
              >
                <div>
                  <label
                    htmlFor="auth-reg-name"
                    className="block text-sm font-medium text-[#1E293B]"
                  >
                    {isEn ? 'Full Name' : 'Nama Lengkap'}
                  </label>
                  <input
                    id="auth-reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      isEn ? 'Your full name' : 'Masukkan nama lengkap Anda'
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#1B2A4A] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-reg-email"
                    className="block text-sm font-medium text-[#1E293B]"
                  >
                    Email
                  </label>
                  <input
                    id="auth-reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'name@email.com' : 'nama@email.com'}
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#1B2A4A] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-reg-password"
                    className="block text-sm font-medium text-[#1E293B]"
                  >
                    {isEn ? 'Password' : 'Kata Sandi'}
                  </label>
                  <input
                    id="auth-reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isEn ? 'Minimum 6 characters' : 'Minimal 6 karakter'
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#1B2A4A] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-reg-confirm"
                    className="block text-sm font-medium text-[#1E293B]"
                  >
                    {isEn ? 'Confirm Password' : 'Konfirmasi Kata Sandi'}
                  </label>
                  <input
                    id="auth-reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={
                      isEn ? 'Re-enter your password' : 'Ketik ulang kata sandi'
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#1B2A4A] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="min-h-[46px] w-full rounded-md bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243B63] cursor-pointer"
                >
                  {isEn
                    ? 'Save & Register Account'
                    : 'Simpan & Daftar Akun'}
                </button>
              </form>
                )}
          </div>
        )}
      </div>
    </div>
  );
};
