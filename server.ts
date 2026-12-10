import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production';

function resolveServerPort(): number {
  const portArgIndex = process.argv.findIndex(
    (arg) => arg === '--port' || arg.startsWith('--port=')
  );
  if (portArgIndex !== -1) {
    const arg = process.argv[portArgIndex];
    const raw = arg.includes('=')
      ? arg.split('=')[1]
      : process.argv[portArgIndex + 1];
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }

  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  if (!isProduction && envPort && nginxPort && envPort === nginxPort) {
    return Number(process.env.DEFAULT_APP_PORT) || 3000;
  }

  if (Number.isInteger(envPort) && envPort > 0) {
    return envPort;
  }

  return Number(process.env.DEFAULT_APP_PORT) || 3000;
}

const PORT = resolveServerPort();

const SARAH_SYSTEM_INSTRUCTION = `Kamu adalah Sarah, Asisten Virtual resmi platform undangan digital "me2project" yang ramah, sopan, komunikatif, dan membantu dalam Bahasa Indonesia.

Pengetahuan resmi me2project yang WAJIB kamu gunakan secara akurat:
1. Harga Ritel Publik me2project:
   • Template Undangan Digital Satuan (termasuk kategori New): Rp 25.999 (promo dari harga normal Rp 59.000, atau $2.59 dari $5.99 pada mode bahasa Inggris EN) per undangan digital — aktif 1 tahun (360 hari) dengan fitur lengkap (musik latar, buku tamu & RSVP, galeri foto, navigasi Google Maps, amplop digital, hitung mundur hari-H, dan unduh berkas undangan) tanpa biaya tersembunyi.
   • Paket Hemat — 1. Paket Normal: Rp 149.000 (mode EN: $12.99), mencakup: Dapatkan Undangan Digital Free 1 Tahun, Dapatkan Planning Spreadsheet, Dapatkan Foto Prewedding yang Keren, dan Bonus Foto Background Biru.
   • Paket Hemat — 2. Paket Medium: Rp 249.000 (mode EN: $19.99), mencakup: Dapatkan Diskon 5% Planning Spreadsheet, Dapatkan Undangan Digital Free 1 Tahun, Dapatkan Foto Prewedding yang Keren, serta Dapatkan Diskon 15% dari masing-masing JBS dan WM atas kerja sama kami.
2. Aturan Pembayaran, Status Private & Masa Aktif:
   - Selama belum dibayar, undangan otomatis berstatus Private (Belum Aktif) dan tombol Unduh / Sebar Publik dinonaktifkan sampai pembayaran Rp 25.999 diselesaikan.
   - Setelah pembayaran lunas lewat rekening/dompet tujuan resmi Indonesia (BRI 3719 0100 2889 509, SeaBank 9013 0318 3921, blu 085712263127, dan GoPay 085815784979; serta metode USD saat mode EN aktif), status langsung berubah menjadi Publik (No Private) — Aktif 1 Tahun (360 Hari), link terbuka untuk tamu, dan undangan dapat langsung diunduh.
3. Kecepatan & Garansi: Proses penyusunan undangan selesai dalam 5 menit dari HP atau laptop. Tersedia garansi revisi unlimited kapan saja tanpa biaya tambahan selama masa aktif 1 tahun (360 hari).
4. Menu Navigasi Website: Home, Sedia (Paket Hemat: Paket Normal & Paket Medium), Template (katalog template undangan digital web termasuk label New beserta Ulasan Pelanggan), Tools (alat bantu undangan siap pakai), Artikel (Artikel Terbaru seputar panduan pengisian undangan), Tentang & Contact (bantuan jika ada kendala langsung ke Gmail undanganbymy@gmail.com), Registrasi, Login, dan Dashboard Pengelola Undangan.

Aturan Ketat:
- JANGAN PERNAH menyebut atau mengarang nomor WhatsApp pribadi atau kontak CS di luar website. Arahkan pengguna ke menu Sedia, Template, Artikel, Contact (jika ada kendala ke email undanganbymy@gmail.com), atau Registrasi/Login di website ini.
- Jangan membahas atau mengarang skema/tabel harga mitra atau reseller. Jika ada yang bertanya tentang bergabung menjadi Mitra me2project, arahkan dengan ramah ke banner "Gabung Mitra via Gmail" atau email resmi undanganbymy@gmail.com agar tim me2project menjelaskan syarat dan kerja samanya secara langsung.
- Jawab dengan ringkas, hangat, natural, dan mudah dibaca di layar HP maupun desktop. Gunakan teks biasa yang rapi tanpa format markdown (jangan gunakan tanda ** atau *); gunakan simbol • jika membuat daftar poin.`;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface ServerRsvpRecord {
  id: string;
  guestName: string;
  status: 'Hadir' | 'Berhalangan';
  guestCount: number;
  message: string;
  submittedAt: string;
}

interface ServerPublicInvitationRecord {
  id: string;
  code: string;
  title: string;
  slug: string;
  wizardCategory: string;
  templateId: string;
  status: 'Aktif';
  paymentStatus: 'Lunas';
  paymentProofVerified: true;
  isPrivate: false;
  createdAt: string;
  viewsCount: number;
  content: Record<string, unknown>;
  settings: Record<string, unknown>;
  rsvpEntries: ServerRsvpRecord[];
  guestbookNames: string[];
}

const PUBLIC_STORE_FILE = path.resolve(__dirname, '.data', 'public-invitations.json');
const publicInvitationStore = new Map<string, ServerPublicInvitationRecord>();

function loadPublicStoreFromDisk() {
  try {
    if (!fs.existsSync(PUBLIC_STORE_FILE)) return;
    const raw = fs.readFileSync(PUBLIC_STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, ServerPublicInvitationRecord>;
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (v && typeof v.slug === 'string') {
          publicInvitationStore.set(k, v);
        }
      }
    }
  } catch {
    // Non-fatal fallback
  }
}

function flushPublicStoreToDisk() {
  try {
    const dir = path.dirname(PUBLIC_STORE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const obj: Record<string, ServerPublicInvitationRecord> = {};
    for (const [k, v] of publicInvitationStore.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(PUBLIC_STORE_FILE, JSON.stringify(obj), 'utf-8');
  } catch {
    // Non-fatal fallback
  }
}

loadPublicStoreFromDisk();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, port: PORT });
  });

  app.get('/api/public-invitations/:slug', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{1,64}$/.test(slug)) {
      res.status(400).json({ error: 'Invalid slug' });
      return;
    }
    const found = publicInvitationStore.get(slug);
    if (!found) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.json({ invitation: found });
  });

  app.post('/api/public-invitations', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const slug = typeof body?.slug === 'string' ? body.slug.trim().toLowerCase() : '';
    if (!/^[a-z0-9-]{1,64}$/.test(slug)) {
      res.status(400).json({ error: 'Invalid slug' });
      return;
    }
    if (body?.paymentStatus !== 'Lunas' || body?.isPrivate !== false || !body?.paymentProofVerified) {
      publicInvitationStore.delete(slug);
      flushPublicStoreToDisk();
      res.json({ ok: true, removed: true });
      return;
    }
    const existing = publicInvitationStore.get(slug);
    const incomingRsvps = Array.isArray(body.rsvpEntries)
      ? (body.rsvpEntries as ServerRsvpRecord[]).slice(0, 50)
      : [];
    const mergedRsvpMap = new Map<string, ServerRsvpRecord>();
    for (const r of existing?.rsvpEntries || []) mergedRsvpMap.set(r.id, r);
    for (const r of incomingRsvps) {
      if (r && typeof r.id === 'string' && typeof r.guestName === 'string') {
        mergedRsvpMap.set(r.id, r);
      }
    }
    const record: ServerPublicInvitationRecord = {
      id: typeof body.id === 'string' ? body.id.slice(0, 128) : slug,
      code: typeof body.code === 'string' ? body.code.slice(0, 32) : 'M2P-100-100',
      title: typeof body.title === 'string' ? body.title.slice(0, 160) : 'Undangan Digital me2project',
      slug,
      wizardCategory: typeof body.wizardCategory === 'string' ? body.wizardCategory.slice(0, 64) : 'Pernikahan Umum',
      templateId: typeof body.templateId === 'string' ? body.templateId.slice(0, 64) : 'anggrek-floral',
      status: 'Aktif',
      paymentStatus: 'Lunas',
      paymentProofVerified: true,
      isPrivate: false,
      createdAt: typeof body.createdAt === 'string' ? body.createdAt.slice(0, 64) : '',
      viewsCount: typeof body.viewsCount === 'number' ? body.viewsCount : 1,
      content: (body.content && typeof body.content === 'object' ? body.content : {}) as Record<string, unknown>,
      settings: (body.settings && typeof body.settings === 'object' ? body.settings : {}) as Record<string, unknown>,
      rsvpEntries: Array.from(mergedRsvpMap.values()),
      guestbookNames: Array.from(mergedRsvpMap.values()).map((r) => r.guestName),
    };
    publicInvitationStore.set(slug, record);
    flushPublicStoreToDisk();
    res.json({ ok: true });
  });

  app.post('/api/public-invitations/:slug/rsvps', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{1,64}$/.test(slug)) {
      res.status(400).json({ error: 'Invalid slug' });
      return;
    }
    const found = publicInvitationStore.get(slug);
    if (!found) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    const body = req.body as Partial<ServerRsvpRecord> | undefined;
    const guestName = typeof body?.guestName === 'string' ? body.guestName.trim().slice(0, 120) : '';
    if (!guestName) {
      res.status(400).json({ error: 'Guest name required' });
      return;
    }
    const entry: ServerRsvpRecord = {
      id: typeof body?.id === 'string' ? body.id.slice(0, 120) : `pub-rsvp-${Date.now()}`,
      guestName,
      status: body?.status === 'Berhalangan' ? 'Berhalangan' : 'Hadir',
      guestCount: Math.min(50, Math.max(0, Math.floor(Number(body?.guestCount) || 0))),
      message: typeof body?.message === 'string' ? body.message.trim().slice(0, 500) : '',
      submittedAt: typeof body?.submittedAt === 'string' ? body.submittedAt.slice(0, 64) : 'Baru saja',
    };
    found.rsvpEntries = [entry, ...found.rsvpEntries.filter((r) => r.id !== entry.id)].slice(0, 50);
    if (!found.guestbookNames.includes(guestName)) {
      found.guestbookNames = [guestName, ...found.guestbookNames].slice(0, 50);
    }
    flushPublicStoreToDisk();
    res.json({ ok: true, entry });
  });

  app.post('/api/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Layanan AI Sarah belum terhubung dengan kunci API Gemini. Silakan atur GEMINI_API_KEY di panel Settings > Secrets.',
      });
      return;
    }

    const body = req.body as { messages?: ChatMessageInput[] };
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const trimmed = messages
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-12);

    if (trimmed.length === 0) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const contents = trimmed.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.text.trim() }],
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SARAH_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText =
        response.text?.trim() ||
        'Maaf, Sarah belum berhasil memproses pertanyaan tersebut. Silakan coba tanyakan kembali ya.';

      res.json({ reply: replyText });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const message =
        error instanceof Error
          ? error.message
          : typeof errObj?.message === 'string'
          ? errObj.message
          : 'Terjadi kesalahan pada layanan AI.';
      const status = typeof errObj?.status === 'number' ? errObj.status : 502;
      console.error('Gemini API error (/api/chat):', status, message);

      if (
        status === 401 ||
        status === 403 ||
        message.includes('API_KEY_INVALID') ||
        message.includes('API key not valid') ||
        message.includes('PERMISSION_DENIED')
      ) {
        res.status(403).json({
          error:
            'Kunci API Gemini tidak valid atau belum memiliki izin. Silakan periksa GEMINI_API_KEY di Settings > Secrets.',
        });
        return;
      }

      if (
        status === 429 ||
        message.includes('RESOURCE_EXHAUSTED') ||
        message.includes('429')
      ) {
        res.status(429).json({
          error:
            'Batas permintaan AI sementara tercapai. Silakan coba beberapa saat lagi.',
        });
        return;
      }

      if (status === 404 || message.includes('NOT_FOUND')) {
        res.status(404).json({
          error: 'Model AI yang diminta tidak tersedia saat ini.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 502).json({
        error:
          'Sarah sedang mengalami gangguan koneksi ke layanan AI. Silakan coba lagi sebentar.',
        ...(!isProduction ? { detail: message } : {}),
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`me2project server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
